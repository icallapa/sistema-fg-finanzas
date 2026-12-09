import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, ILike } from 'typeorm';
import { Role } from '../entities/role.entity';
import { Permission } from '../../permissions/entities/permission.entity';
import { Menu } from '../../menus/entities/menu.entity';
import { CreateRoleDto } from '../dtos/create-role.dto';
import { UpdateRoleDto } from '../dtos/update-role.dto';
import { AssignPermissionsDto } from '../dtos/assign-permissions.dto';
import { AssignMenusDto } from '../dtos/assign-menus.dto';
import { PaginationDto } from '../../../../common/dtos/pagination.dto';
import { PaginatedResponseDto } from '../../../../common/dtos/paginated-response.dto';

import { plainToInstance } from 'class-transformer';
import { RoleResponseDto } from '../dtos/role-response.dto';

import { AuditService } from '../../audit/services/audit.service';
import { AuditAction } from '../../audit/entities/audit-log.entity';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
    @InjectRepository(Menu)
    private readonly menuRepository: Repository<Menu>,
    private readonly auditService: AuditService,
  ) {}

  async create(
    createRoleDto: CreateRoleDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<RoleResponseDto> {
    const existing = await this.roleRepository.findOne({
      where: { name: createRoleDto.name },
    });

    if (existing) {
      throw new ConflictException(`El rol "${createRoleDto.name}" ya existe`);
    }

    const role = this.roleRepository.create({
      ...createRoleDto,
      createdBy: currentUserEmail || currentUserId || null,
    });

    const savedRole = await this.roleRepository.save(role);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'roles',
      metadata: { roleId: savedRole.id, name: savedRole.name },
    });

    return plainToInstance(RoleResponseDto, savedRole);
  }

  async findAll(
    paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<RoleResponseDto>> {
    const { page, limit, search, sortBy, sortOrder } = paginationDto;
    const skip = (page - 1) * limit;

    const where: any = [];
    if (search) {
      where.push({ name: ILike(`%${search}%`) });
      where.push({ description: ILike(`%${search}%`) });
    }

    const [roles, total] = await this.roleRepository.findAndCount({
      where: where.length > 0 ? where : undefined,
      relations: ['permissions', 'menus'],
      skip,
      take: limit,
      order: { [sortBy || 'createdAt']: sortOrder || 'DESC' },
    });

    const data = roles.map((role) => plainToInstance(RoleResponseDto, role));
    return new PaginatedResponseDto(data, total, page, limit);
  }

  async findOne(id: string): Promise<RoleResponseDto> {
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: ['permissions', 'menus'],
    });

    if (!role) {
      throw new NotFoundException(`El rol con ID "${id}" no existe`);
    }

    return plainToInstance(RoleResponseDto, role);
  }

  async update(
    id: string,
    updateRoleDto: UpdateRoleDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<RoleResponseDto> {
    const role = await this.roleRepository.findOne({ where: { id } });

    if (!role) {
      throw new NotFoundException(`El rol con ID "${id}" no existe`);
    }

    if (updateRoleDto.name && updateRoleDto.name !== role.name) {
      const existing = await this.roleRepository.findOne({
        where: { name: updateRoleDto.name },
      });
      if (existing) {
        throw new ConflictException(
          `Role "${updateRoleDto.name}" already exists`,
        );
      }
    }

    Object.assign(role, updateRoleDto);
    role.updatedBy = currentUserEmail || currentUserId || null;

    const savedRole = await this.roleRepository.save(role);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'roles',
      metadata: { roleId: savedRole.id, name: savedRole.name, data: updateRoleDto },
    });

    return plainToInstance(RoleResponseDto, savedRole);
  }

  async remove(id: string, currentUserId?: string, currentUserEmail?: string): Promise<void> {
    const role = await this.roleRepository.findOne({ where: { id } });

    if (!role) {
      throw new NotFoundException(`El rol con ID "${id}" no existe`);
    }

    role.deletedBy = currentUserEmail || currentUserId || null;
    await this.roleRepository.save(role);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.DELETE,
      resource: 'roles',
      metadata: { roleId: role.id, name: role.name },
    });

    await this.roleRepository.softDelete(id);
  }

  async assignPermissions(
    id: string,
    assignPermissionsDto: AssignPermissionsDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<RoleResponseDto> {
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: ['permissions'],
    });

    if (!role) {
      throw new NotFoundException(`El rol con ID "${id}" no existe`);
    }

    const permissions = await this.permissionRepository.findBy({
      id: In(assignPermissionsDto.permissionIds),
    });

    if (permissions.length !== assignPermissionsDto.permissionIds.length) {
      throw new NotFoundException('Uno o más permisos no encontrados');
    }

    role.permissions = permissions;
    role.updatedBy = currentUserEmail || currentUserId || null;

    const savedRole = await this.roleRepository.save(role);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'roles',
      metadata: {
        roleId: savedRole.id,
        name: savedRole.name,
        permissions: permissions.map((p) => p.name),
        action: 'assign_permissions',
      },
    });

    return plainToInstance(RoleResponseDto, savedRole);
  }

  async assignMenus(
    id: string,
    assignMenusDto: AssignMenusDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<RoleResponseDto> {
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: ['menus'],
    });

    if (!role) {
      throw new NotFoundException(`El rol con ID "${id}" no existe`);
    }

    const menus = await this.menuRepository.findBy({
      id: In(assignMenusDto.menuIds),
    });

    if (menus.length !== assignMenusDto.menuIds.length) {
      throw new NotFoundException('Uno o más menús no encontrados');
    }

    role.menus = menus;
    role.updatedBy = currentUserEmail || currentUserId || null;

    const savedRole = await this.roleRepository.save(role);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'roles',
      metadata: {
        roleId: savedRole.id,
        name: savedRole.name,
        menus: menus.map((m) => m.label),
        action: 'assign_menus',
      },
    });

    return plainToInstance(RoleResponseDto, savedRole);
  }
}
