import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as ExcelJS from 'exceljs';
import { Account } from '../../domain/entities/account.entity';
import { AccountStructureLevel } from '../../domain/entities/account-structure-level.entity';
import {
  ACCOUNT_LEVEL_LENGTHS,
  resolveGroupFromDigit,
  type AccountType,
} from '../../domain/enums/accounting.enums';
import {
  AccountQueryDto,
  CreateAccountDto,
  UpdateAccountDto,
} from '../dtos/account.dto';
import { AuditService } from '../../../administration/audit/services/audit.service';
import { AuditAction } from '../../../administration/audit/entities/audit-log.entity';

export interface AccountImportResult {
  created: number;
  updated: number;
  errors: string[];
}

@Injectable()
export class AccountsService {
  constructor(
    @InjectRepository(Account)
    private readonly accountRepository: Repository<Account>,
    @InjectRepository(AccountStructureLevel)
    private readonly structureRepository: Repository<AccountStructureLevel>,
    private readonly auditService: AuditService,
  ) {}

  private async getActiveStructureLengths(): Promise<{
    lengths: number[];
    pattern: string;
    levels: AccountStructureLevel[];
  }> {
    const levels = await this.structureRepository.find({ order: { level: 'ASC' } });
    if (levels.length === 0) {
      return {
        lengths: [...ACCOUNT_LEVEL_LENGTHS],
        pattern: '1-1-1-2-2',
        levels: [],
      };
    }
    return {
      lengths: levels.map((l) => l.cumulativeLength),
      pattern: levels.map((l) => l.segmentDigits).join('-'),
      levels,
    };
  }

  async findAll(query: AccountQueryDto): Promise<Account[]> {
    const qb = this.accountRepository
      .createQueryBuilder('acc')
      .leftJoinAndSelect('acc.analysisType', 'analysisType')
      .orderBy('acc.code', 'ASC');

    if (query.accountGroup) {
      qb.andWhere('acc.accountGroup = :group', { group: query.accountGroup });
    }
    if (query.accountType) {
      qb.andWhere('acc.accountType = :type', { type: query.accountType });
    }
    if (query.search && query.search.trim()) {
      qb.andWhere('(acc.code ILIKE :search OR acc.name ILIKE :search)', {
        search: `%${query.search.trim()}%`,
      });
    }

    return qb.getMany();
  }

  async findOne(id: string): Promise<Account> {
    const account = await this.accountRepository.findOne({
      where: { id },
      relations: ['parent', 'analysisType'],
    });
    if (!account) {
      throw new NotFoundException(`Cuenta contable "${id}" no encontrada`);
    }
    return account;
  }

  async create(
    dto: CreateAccountDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<Account> {
    const code = dto.code.trim();
    const { lengths, pattern, levels } = await this.getActiveStructureLengths();
    const levelIdx = lengths.indexOf(code.length);
    const level = levelIdx === -1 ? null : levelIdx + 1;
    if (!level) {
      throw new BadRequestException(
        `Longitud de código inválida (${code.length} dígitos). La estructura configurada (${pattern}) permite exactamente ${lengths.join(', ')} dígitos.`,
      );
    }

    const existing = await this.accountRepository.findOne({ where: { code } });
    if (existing) {
      throw new ConflictException(`Ya existe una cuenta con el código "${code}"`);
    }

    let parent: Account | null = null;
    if (level > 1) {
      const parentCode = code.slice(0, lengths[level - 2]);
      parent = parentCode
        ? await this.accountRepository.findOne({ where: { code: parentCode } })
        : null;
      if (!parent) {
        throw new BadRequestException(
          `No existe la cuenta padre "${parentCode}" requerida para crear la cuenta "${code}".`,
        );
      }
      if (parent.accountType === 'MOVEMENT') {
        throw new BadRequestException(
          `La cuenta padre "${parent.code} - ${parent.name}" es de MOVIMIENTO y no puede tener subcuentas.`,
        );
      }
    }

    const inferred = resolveGroupFromDigit(code[0]);
    const configuredDefault = levels[level - 1]?.defaultType;
    const accountType: AccountType =
      dto.accountType ??
      configuredDefault ??
      (level === lengths.length ? 'MOVEMENT' : 'TITLE');

    const currencyCode = (dto.currencyCode || (accountType === 'TITLE' ? 'MULTI' : 'BOB')).toUpperCase();

    const entity = this.accountRepository.create({
      code,
      name: dto.name.trim(),
      parentId: parent?.id ?? null,
      level,
      accountType,
      accountGroup: dto.accountGroup ?? parent?.accountGroup ?? inferred.group,
      nature: dto.nature ?? parent?.nature ?? inferred.nature,
      currencyCode,
      requiresAnalysis: dto.requiresAnalysis ?? false,
      analysisTypeId: dto.requiresAnalysis ? dto.analysisTypeId || null : null,
      isRevaluable: dto.isRevaluable ?? (currencyCode === 'USD' || currencyCode === 'UFV'),
      isActive: dto.isActive ?? true,
      createdBy: currentUserEmail || currentUserId || null,
    });

    const saved = await this.accountRepository.save(entity);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'accounts',
      metadata: { accountId: saved.id, code: saved.code, name: saved.name, level: saved.level },
    });

    return this.findOne(saved.id);
  }

  async update(
    id: string,
    dto: UpdateAccountDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<Account> {
    const account = await this.accountRepository.findOne({ where: { id } });
    if (!account) {
      throw new NotFoundException(`Cuenta contable "${id}" no encontrada`);
    }

    if (dto.accountType === 'MOVEMENT' && account.accountType === 'TITLE') {
      const childCount = await this.accountRepository.count({ where: { parentId: id } });
      if (childCount > 0) {
        throw new BadRequestException(
          'No puede cambiar esta cuenta a MOVIMIENTO porque ya tiene subcuentas asociadas.',
        );
      }
    }

    if (dto.name !== undefined) account.name = dto.name.trim();
    if (dto.accountType !== undefined) account.accountType = dto.accountType;
    if (dto.accountGroup !== undefined) account.accountGroup = dto.accountGroup;
    if (dto.nature !== undefined) account.nature = dto.nature;
    if (dto.currencyCode !== undefined) account.currencyCode = dto.currencyCode.toUpperCase();
    if (dto.requiresAnalysis !== undefined) account.requiresAnalysis = dto.requiresAnalysis;
    if (dto.analysisTypeId !== undefined) {
      account.analysisTypeId = account.requiresAnalysis ? dto.analysisTypeId || null : null;
    }
    if (dto.isRevaluable !== undefined) account.isRevaluable = dto.isRevaluable;
    if (dto.isActive !== undefined) account.isActive = dto.isActive;
    account.updatedBy = currentUserEmail || currentUserId || null;

    await this.accountRepository.save(account);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'accounts',
      metadata: { accountId: account.id, code: account.code, data: dto },
    });

    return this.findOne(account.id);
  }

  async remove(
    id: string,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<void> {
    const account = await this.accountRepository.findOne({ where: { id } });
    if (!account) {
      throw new NotFoundException(`Cuenta contable "${id}" no encontrada`);
    }

    const childCount = await this.accountRepository.count({ where: { parentId: id } });
    if (childCount > 0) {
      throw new BadRequestException(
        `No se puede eliminar la cuenta "${account.code}" porque tiene ${childCount} subcuenta(s) activa(s).`,
      );
    }

    account.deletedBy = currentUserEmail || currentUserId || null;
    await this.accountRepository.save(account);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.DELETE,
      resource: 'accounts',
      metadata: { accountId: account.id, code: account.code, name: account.name },
    });

    await this.accountRepository.softDelete(id);
  }

  async exportExcel(): Promise<ExcelJS.Workbook> {
    const accounts = await this.accountRepository.find({ order: { code: 'ASC' } });
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Plan de Cuentas');

    sheet.columns = [
      { header: 'codigo', key: 'code', width: 16 },
      { header: 'nombre', key: 'name', width: 45 },
      { header: 'nivel', key: 'level', width: 8 },
      { header: 'tipo', key: 'accountType', width: 14 },
      { header: 'grupo', key: 'accountGroup', width: 20 },
      { header: 'naturaleza', key: 'nature', width: 12 },
      { header: 'moneda', key: 'currencyCode', width: 10 },
      { header: 'revaluable', key: 'isRevaluable', width: 12 },
    ];

    sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    sheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF029686' },
    };

    for (const acc of accounts) {
      sheet.addRow({
        code: acc.code,
        name: acc.name,
        level: acc.level,
        accountType: acc.accountType,
        accountGroup: acc.accountGroup,
        nature: acc.nature,
        currencyCode: acc.currencyCode,
        isRevaluable: acc.isRevaluable ? 'SI' : 'NO',
      });
    }

    return workbook;
  }

  async importExcel(
    buffer: Buffer,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<AccountImportResult> {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer as unknown as ArrayBuffer);
    const sheet = workbook.worksheets[0];
    if (!sheet) {
      throw new BadRequestException('El archivo Excel no contiene hojas.');
    }

    const rows: Array<{
      rowNumber: number;
      code: string;
      name: string;
      accountType?: AccountType;
      currencyCode?: string;
      isRevaluable?: boolean;
    }> = [];

    sheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return;
      const rawCode = String(row.getCell(1).value ?? '').replace(/\D/g, '').trim();
      const rawName = String(row.getCell(2).value ?? '').trim();
      if (!rawCode || !rawName) return;

      const rawType = String(row.getCell(4).value ?? '').trim().toUpperCase();
      const rawCurr = String(row.getCell(7).value ?? '').trim().toUpperCase();
      const rawRev = String(row.getCell(8).value ?? '').trim().toUpperCase();

      rows.push({
        rowNumber,
        code: rawCode,
        name: rawName,
        accountType:
          rawType === 'TITLE' || rawType === 'MOVEMENT' ? (rawType as AccountType) : undefined,
        currencyCode: rawCurr || undefined,
        isRevaluable: rawRev === 'SI' || rawRev === 'TRUE' || rawRev === '1' ? true : undefined,
      });
    });

    // Ordenar por longitud de código para garantizar creación de padres antes que hijos
    rows.sort((a, b) => a.code.length - b.code.length || a.code.localeCompare(b.code));

    let created = 0;
    let updated = 0;
    const errors: string[] = [];

    for (const item of rows) {
      try {
        const existing = await this.accountRepository.findOne({ where: { code: item.code } });
        if (existing) {
          await this.update(
            existing.id,
            {
              name: item.name,
              ...(item.currencyCode ? { currencyCode: item.currencyCode } : {}),
              ...(item.isRevaluable !== undefined ? { isRevaluable: item.isRevaluable } : {}),
            },
            currentUserId,
            currentUserEmail,
          );
          updated += 1;
        } else {
          await this.create(
            {
              code: item.code,
              name: item.name,
              accountType: item.accountType,
              currencyCode: item.currencyCode,
              isRevaluable: item.isRevaluable,
            },
            currentUserId,
            currentUserEmail,
          );
          created += 1;
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error desconocido';
        errors.push(`Fila ${item.rowNumber} (${item.code}): ${msg}`);
      }
    }

    return { created, updated, errors };
  }
}
