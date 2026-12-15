import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, ILike } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { plainToInstance } from 'class-transformer';
import { User } from '../entities/user.entity';
import { UserPasswordHistory } from '../entities/user-password-history.entity';
import { UserStatusHistory } from '../entities/user-status-history.entity';
import { Role } from '../../roles/entities/role.entity';
import { Branch } from '../../branches/domain/entities/branch.entity';
import { CreateUserDto } from '../dtos/create-user.dto';
import { UpdateUserDto } from '../dtos/update-user.dto';
import { AssignRolesDto } from '../dtos/assign-roles.dto';
import { AssignBranchesDto } from '../dtos/assign-branches.dto';
import { UpdateStatusDto } from '../dtos/update-status.dto';
import { UserResponseDto } from '../dtos/user-response.dto';
import { EnableForcePasswordChangeDto } from '../dtos/enable-force-password-change.dto';

import { PaginationDto } from '../../../../common/dtos/pagination.dto';
import { PaginatedResponseDto } from '../../../../common/dtos/paginated-response.dto';
import { AuditService } from '../../audit/services/audit.service';
import { AuditAction } from '../../audit/entities/audit-log.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(UserPasswordHistory)
    private readonly passwordHistoryRepository: Repository<UserPasswordHistory>,
    @InjectRepository(UserStatusHistory)
    private readonly statusHistoryRepository: Repository<UserStatusHistory>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(Branch)
    private readonly branchRepository: Repository<Branch>,
    private readonly auditService: AuditService,
  ) {}

  async create(
    createUserDto: CreateUserDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<UserResponseDto> {
    const normalizedEmail = createUserDto.email.trim().toLowerCase();
    const normalizedUsername = createUserDto.username.trim().toLowerCase();

    const existingEmail = await this.userRepository.findOne({
      where: { email: ILike(normalizedEmail) },
    });

    if (existingEmail) {
      throw new ConflictException('El correo electrónico ya está registrado');
    }

    const existingUsername = await this.userRepository.findOne({
      where: { username: ILike(normalizedUsername) },
    });

    if (existingUsername) {
      throw new ConflictException('El nombre de usuario ya está registrado');
    }

    const passwordHash = await bcrypt.hash(createUserDto.password, 10);

    const user = this.userRepository.create({
      username: normalizedUsername,
      email: normalizedEmail,
      passwordHash,
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      avatarUrl: createUserDto.avatarUrl || undefined,
      allowedIp: createUserDto.allowedIp ?? null,
      code: createUserDto.code ?? null,
      birthDate: createUserDto.birthDate ?? null,
      address: createUserDto.address ?? null,
      phone: createUserDto.phone ?? null,
      internalPhone: createUserDto.internalPhone ?? null,
      userType: createUserDto.userType ?? 'OPERATOR',
      branchId: createUserDto.branchId ?? null,
      cashRegisterNumber: createUserDto.cashRegisterNumber ?? null,
      depositLimit: createUserDto.depositLimit ?? 0,
      withdrawalLimit: createUserDto.withdrawalLimit ?? 0,
      maxApprovalAmount: createUserDto.maxApprovalAmount ?? 0,
      createdBy: currentUserEmail || currentUserId || null,
    });

    const savedUser = await this.userRepository.save(user);

    await this.passwordHistoryRepository.save(
      this.passwordHistoryRepository.create({
        userId: savedUser.id,
        passwordHash,
        createdBy: currentUserEmail || currentUserId || 'system',
      }),
    );

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.CREATE,
      resource: 'users',
      metadata: {
        targetUserId: savedUser.id,
        username: savedUser.username,
        email: savedUser.email,
        allowedIp: savedUser.allowedIp ?? null,
      },
    });

    return plainToInstance(UserResponseDto, savedUser);
  }

  async findAll(
    paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<UserResponseDto>> {
    const { page, limit, search, sortBy, sortOrder } = paginationDto;
    const skip = (page - 1) * limit;

    const where: any = [];
    if (search) {
      where.push({ username: ILike(`%${search}%`) });
      where.push({ email: ILike(`%${search}%`) });
      where.push({ firstName: ILike(`%${search}%`) });
      where.push({ lastName: ILike(`%${search}%`) });
      where.push({ allowedIp: ILike(`%${search}%`) });
      where.push({ code: ILike(`%${search}%`) });
      where.push({ cashRegisterNumber: ILike(`%${search}%`) });
    }

    const [users, total] = await this.userRepository.findAndCount({
      where: where.length > 0 ? where : undefined,
      relations: ['roles', 'branch', 'authorizedBranches'],
      skip,
      take: limit,
      order: { [sortBy || 'createdAt']: sortOrder || 'DESC' },
    });

    const data = users.map((user) => plainToInstance(UserResponseDto, user));
    return new PaginatedResponseDto(data, total, page, limit);
  }

  async findOne(id: string): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['roles', 'branch', 'authorizedBranches'],
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID "${id}" no encontrado`);
    }

    return plainToInstance(UserResponseDto, user);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email: ILike(email.trim()) },
      relations: ['roles', 'roles.permissions'],
    });
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { username: ILike(username.trim()) },
      relations: ['roles', 'roles.permissions'],
    });
  }

  async findByEmailOrUsername(identifier: string): Promise<User | null> {
    const clean = identifier.trim();
    return this.userRepository.findOne({
      where: [{ email: ILike(clean) }, { username: ILike(clean) }],
      relations: ['roles', 'roles.permissions'],
    });
  }

  async findByIdWithRolesAndPermissions(id: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { id },
      relations: ['roles', 'roles.permissions'],
    });
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['roles'],
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID "${id}" no encontrado`);
    }

    if (updateUserDto.email && updateUserDto.email.trim().toLowerCase() !== user.email.toLowerCase()) {
      const normalizedEmail = updateUserDto.email.trim().toLowerCase();
      const existingUser = await this.userRepository.findOne({
        where: { email: ILike(normalizedEmail) },
      });
      if (existingUser && existingUser.id !== id) {
        throw new ConflictException('El correo electrónico ya está registrado');
      }
      updateUserDto.email = normalizedEmail;
    }

    if (
      updateUserDto.username &&
      updateUserDto.username.trim().toLowerCase() !== user.username.toLowerCase()
    ) {
      const normalizedUsername = updateUserDto.username.trim().toLowerCase();
      const existingUsername = await this.userRepository.findOne({
        where: { username: ILike(normalizedUsername) },
      });
      if (existingUsername && existingUsername.id !== id) {
        throw new ConflictException('El nombre de usuario ya está registrado');
      }
      updateUserDto.username = normalizedUsername;
    }

    Object.assign(user, updateUserDto);
    user.updatedBy = currentUserEmail || currentUserId || null;

    const savedUser = await this.userRepository.save(user);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'users',
      metadata: { targetUserId: savedUser.id, email: savedUser.email, data: updateUserDto },
    });

    return plainToInstance(UserResponseDto, savedUser);
  }

  async remove(id: string, currentUserId?: string, currentUserEmail?: string): Promise<void> {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException(`Usuario con ID "${id}" no encontrado`);
    }

    user.deletedBy = currentUserEmail || currentUserId || null;
    await this.userRepository.save(user);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.DELETE,
      resource: 'users',
      metadata: { targetUserId: user.id, email: user.email },
    });

    await this.userRepository.softDelete(id);
  }

  async updateStatus(
    id: string,
    updateStatusDto: UpdateStatusDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['roles'],
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID "${id}" no encontrado`);
    }

    const previousStatus = user.isLocked ? 'LOCKED' : user.isActive ? 'ACTIVE' : 'INACTIVE';
    user.isActive = updateStatusDto.isActive;
    user.updatedBy = currentUserEmail || currentUserId || null;

    const savedUser = await this.userRepository.save(user);
    const newStatus = savedUser.isActive ? 'ACTIVE' : 'INACTIVE';

    await this.statusHistoryRepository.save(
      this.statusHistoryRepository.create({
        userId: savedUser.id,
        previousStatus,
        newStatus,
        reason:
          updateStatusDto.reason ||
          (savedUser.isActive ? 'Activación manual' : 'Desactivación manual'),
        changedByUserId: currentUserId || null,
        createdBy: currentUserEmail || currentUserId || null,
      }),
    );

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'users',
      metadata: {
        targetUserId: savedUser.id,
        active: savedUser.isActive,
        reason: updateStatusDto.reason || null,
      },
    });

    return plainToInstance(UserResponseDto, savedUser);
  }

  async unlockUser(
    id: string,
    reason?: string,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['roles'],
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID "${id}" no encontrado`);
    }

    const previousStatus = user.isLocked ? 'LOCKED' : user.isActive ? 'ACTIVE' : 'INACTIVE';
    user.isLocked = false;
    user.failedLoginAttempts = 0;
    user.lockedAt = null;
    user.lockedReason = null;
    user.updatedBy = currentUserEmail || currentUserId || null;

    const savedUser = await this.userRepository.save(user);

    await this.statusHistoryRepository.save(
      this.statusHistoryRepository.create({
        userId: savedUser.id,
        previousStatus,
        newStatus: savedUser.isActive ? 'ACTIVE' : 'INACTIVE',
        reason: reason || 'Desbloqueo administrativo de cuenta',
        changedByUserId: currentUserId || null,
        createdBy: currentUserEmail || currentUserId || null,
      }),
    );

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'users',
      metadata: {
        targetUserId: savedUser.id,
        action: 'unlock_user',
        reason: reason || 'Desbloqueo administrativo de cuenta',
      },
    });

    return plainToInstance(UserResponseDto, savedUser);
  }

  async getStatusHistory(id: string): Promise<UserStatusHistory[]> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`Usuario con ID "${id}" no encontrado`);
    }

    return this.statusHistoryRepository.find({
      where: { userId: id },
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }

  async assignRoles(
    id: string,
    assignRolesDto: AssignRolesDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['roles'],
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID "${id}" no encontrado`);
    }

    const roles = await this.roleRepository.findBy({
      id: In(assignRolesDto.roleIds),
    });

    if (roles.length !== assignRolesDto.roleIds.length) {
      throw new NotFoundException('Uno o más roles no encontrados');
    }

    user.roles = roles;
    user.updatedBy = currentUserEmail || currentUserId || null;

    const savedUser = await this.userRepository.save(user);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'users',
      metadata: {
        targetUserId: savedUser.id,
        roles: roles.map((r) => r.name),
        action: 'assign_roles',
      },
    });

    return plainToInstance(UserResponseDto, savedUser);
  }

  async assignBranches(
    id: string,
    dto: AssignBranchesDto,
    currentUserId?: string,
    currentUserEmail?: string,
  ): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['roles', 'branch', 'authorizedBranches'],
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID "${id}" no encontrado`);
    }

    const branches = dto.branchIds.length
      ? await this.branchRepository.findBy({ id: In(dto.branchIds) })
      : [];

    if (branches.length !== dto.branchIds.length) {
      throw new NotFoundException('Una o más agencias no fueron encontradas');
    }

    user.authorizedBranches = branches;
    user.updatedBy = currentUserEmail || currentUserId || null;

    const savedUser = await this.userRepository.save(user);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'users',
      metadata: {
        targetUserId: savedUser.id,
        action: 'assign_branches',
        branches: branches.map((b) => `${b.code}-${b.name}`),
      },
    });

    return plainToInstance(UserResponseDto, savedUser);
  }

  async enableForcePasswordChange(
    id: string,
    enableForcePasswordChangeDto: EnableForcePasswordChangeDto,
    currentUserId: string,
    currentUserEmail?: string,
  ): Promise<UserResponseDto> {

    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['roles'],
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID "${id}" no encontrado`);
    }

    const passwordHash = await bcrypt.hash(
      enableForcePasswordChangeDto.tempPassword,
      10,
    );

    user.passwordHash = passwordHash;
    user.forcePasswordChange = true;
    user.updatedBy = currentUserEmail || currentUserId;

    const savedUser = await this.userRepository.save(user);

    await this.auditService.log({
      userId: currentUserId,
      action: AuditAction.UPDATE,
      resource: 'users',
      metadata: {
        targetUserId: savedUser.id,
        action: 'enable_force_password_change',
        reason: 'Administrador activó cambio de contraseña obligatorio',
      },
    });

    return plainToInstance(UserResponseDto, savedUser);
  }
}
