import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  AccountImportResult,
  AccountsService,
} from '../../application/services/accounts.service';
import {
  AccountQueryDto,
  CreateAccountDto,
  UpdateAccountDto,
} from '../../application/dtos/account.dto';
import { Account } from '../../domain/entities/account.entity';
import { JwtAuthGuard } from '../../../administration/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../administration/auth/guards/permissions.guard';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../../administration/auth/services/auth.service';

@ApiTags('Accounting - Accounts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('accounting/accounts')
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Get()
  @RequirePermissions('contabilidad:view')
  @ApiOperation({ summary: 'Listar cuentas del Plan de Cuentas ordenadas jerárquicamente' })
  async findAll(@Query() query: AccountQueryDto): Promise<Account[]> {
    return this.accountsService.findAll(query);
  }

  @Get('export/excel')
  @RequirePermissions('contabilidad:view')
  @ApiOperation({ summary: 'Exportar Plan de Cuentas a Excel (.xlsx)' })
  async exportExcel(@Res() res: Response): Promise<void> {
    const workbook = await this.accountsService.exportExcel();
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader('Content-Disposition', 'attachment; filename=plan_de_cuentas.xlsx');
    await workbook.xlsx.write(res);
    res.end();
  }

  @Post('import/excel')
  @RequirePermissions('contabilidad:manage_accounts')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Importar masivamente cuentas desde archivo Excel (.xlsx)' })
  async importExcel(
    @UploadedFile() file: { buffer: Buffer } | undefined,
    @CurrentUser() user: JwtPayload,
  ): Promise<AccountImportResult> {
    if (!file?.buffer) {
      throw new BadRequestException('Debe adjuntar un archivo Excel (.xlsx)');
    }
    return this.accountsService.importExcel(file.buffer, user.sub, user.email);
  }

  @Get(':id')
  @RequirePermissions('contabilidad:view')
  @ApiOperation({ summary: 'Obtener detalle de cuenta contable' })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Account> {
    return this.accountsService.findOne(id);
  }

  @Post()
  @RequirePermissions('contabilidad:manage_accounts')
  @ApiOperation({ summary: 'Crear cuenta contable (estructura 1-1-1-2-2)' })
  async create(
    @Body() dto: CreateAccountDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<Account> {
    return this.accountsService.create(dto, user.sub, user.email);
  }

  @Patch(':id')
  @RequirePermissions('contabilidad:manage_accounts')
  @ApiOperation({ summary: 'Actualizar cuenta contable' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAccountDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<Account> {
    return this.accountsService.update(id, dto, user.sub, user.email);
  }

  @Delete(':id')
  @RequirePermissions('contabilidad:manage_accounts')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar lógicamente una cuenta sin subcuentas' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<void> {
    return this.accountsService.remove(id, user.sub, user.email);
  }
}
