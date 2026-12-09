import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Permission } from '../entities/permission.entity';
import { CreatePermissionDto } from '../dtos/create-permission.dto';
import { UpdatePermissionDto } from '../dtos/update-permission.dto';
import { PaginationDto } from '../../../../common/dtos/pagination.dto';
import { PaginatedResponseDto } from '../../../../common/dtos/paginated-response.dto';
import { AuditService } from '../../audit/services/audit.service';
import { AuditAction } from '../../audit/entities/audit-log.entity';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
    private readonly auditService: AuditService,
  ) {}

  async create(
    createPermissionDto: CreatePermissionDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<Permission> {
    const existing = await this.permissionRepository.findOne({
      where: { name: createPermissionDto.name },
    });

    if (existing) {
      throw new ConflictException(
        `Permission "${createPermissionDto.name}" already exists`,
      );
    }

    const permission = this.permissionRepository.create({
      ...createPermissionDto,
      createdBy: currentUserEmail || currentUserId || null,
    });

    const savedPermission = await this.permissionRepository.save(permission);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'permissions',
      metadata: { permissionId: savedPermission.id, name: savedPermission.name },
    });

    return savedPermission;
  }

  async findAll(
    paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<Permission>> {
    const { page, limit, search, sortBy, sortOrder } = paginationDto;
    const skip = (page - 1) * limit;

    const where: any = [];
    if (search) {
      where.push({ name: ILike(`%${search}%`) });
      where.push({ resource: ILike(`%${search}%`) });
      where.push({ action: ILike(`%${search}%`) });
      where.push({ description: ILike(`%${search}%`) });
    }

    const [permissions, total] = await this.permissionRepository.findAndCount({
      where: where.length > 0 ? where : undefined,
      skip,
      take: limit,
      order: { [sortBy || 'resource']: sortOrder || 'ASC' },
    });

    return new PaginatedResponseDto(permissions, total, page, limit);
  }

  async findOne(id: string): Promise<Permission> {
    const permission = await this.permissionRepository.findOne({
      where: { id },
    });

    if (!permission) {
      throw new NotFoundException(`Permiso con ID "${id}" no encontrado`);
    }

    return permission;
  }

  async update(
    id: string,
    updatePermissionDto: UpdatePermissionDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<Permission> {
    const permission = await this.findOne(id);

    if (
      updatePermissionDto.name &&
      updatePermissionDto.name !== permission.name
    ) {
      const existing = await this.permissionRepository.findOne({
        where: { name: updatePermissionDto.name },
      });
      if (existing) {
        throw new ConflictException(
          `Permission "${updatePermissionDto.name}" already exists`,
        );
      }
    }

    Object.assign(permission, updatePermissionDto);
    permission.updatedBy = currentUserEmail || currentUserId || null;

    const savedPermission = await this.permissionRepository.save(permission);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'permissions',
      metadata: {
        permissionId: savedPermission.id,
        name: savedPermission.name,
        data: updatePermissionDto,
      },
    });

    return savedPermission;
  }

  async remove(id: string, currentUserId?: string, currentUserEmail?: string): Promise<void> {
    const permission = await this.findOne(id);
    permission.deletedBy = currentUserEmail || currentUserId || null;
    await this.permissionRepository.save(permission);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.DELETE,
      resource: 'permissions',
      metadata: { permissionId: permission.id, name: permission.name },
    });

    await this.permissionRepository.softDelete(id);
  }
}
