import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { UsersService } from '../services/users.service';
import { CreateUserDto } from '../dtos/create-user.dto';
import { UpdateUserDto } from '../dtos/update-user.dto';
import { AssignRolesDto } from '../dtos/assign-roles.dto';
import { AssignBranchesDto } from '../dtos/assign-branches.dto';
import { UpdateStatusDto } from '../dtos/update-status.dto';
import { UnlockUserDto } from '../dtos/unlock-user.dto';
import { UserResponseDto } from '../dtos/user-response.dto';
import type { UserStatusHistory } from '../entities/user-status-history.entity';
import { EnableForcePasswordChangeDto } from '../dtos/enable-force-password-change.dto';
import { PaginationDto } from '../../../../common/dtos/pagination.dto';
import { PaginatedResponseDto } from '../../../../common/dtos/paginated-response.dto';

import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import type { JwtPayload } from '../../auth/services/auth.service';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @RequirePermissions('usuarios:create')
  @ApiOperation({ summary: 'Create a new user' })
  @ApiResponse({
    status: 201,
    description: 'User created',
    type: UserResponseDto,
  })
  @ApiResponse({ status: 409, description: 'Email already registered' })
  async create(
    @Body() createUserDto: CreateUserDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<UserResponseDto> {
    return this.usersService.create(createUserDto, user.sub, user.email);
  }

  @Get()
  @RequirePermissions('usuarios:view')
  @ApiOperation({ summary: 'List all users (paginated)' })
  @ApiResponse({ status: 200, description: 'Paginated list of users' })
  async findAll(
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<UserResponseDto>> {
    return this.usersService.findAll(paginationDto);
  }

  @Get(':id')
  @RequirePermissions('usuarios:view')
  @ApiOperation({ summary: 'Get user by ID' })
  @ApiResponse({
    status: 200,
    description: 'User found',
    type: UserResponseDto,
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<UserResponseDto> {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions('usuarios:update')
  @ApiOperation({ summary: 'Update user' })
  @ApiResponse({
    status: 200,
    description: 'User updated',
    type: UserResponseDto,
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<UserResponseDto> {
    return this.usersService.update(id, updateUserDto, user.sub, user.email);
  }

  @Delete(':id')
  @RequirePermissions('usuarios:delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Soft delete user' })
  @ApiResponse({ status: 204, description: 'User deleted' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<void> {
    return this.usersService.remove(id, user.sub, user.email);
  }

  @Patch(':id/status')
  @RequirePermissions('usuarios:update')
  @ApiOperation({ summary: 'Activate/deactivate user' })
  @ApiResponse({
    status: 200,
    description: 'Status updated',
    type: UserResponseDto,
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateStatusDto: UpdateStatusDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<UserResponseDto> {
    return this.usersService.updateStatus(id, updateStatusDto, user.sub, user.email);
  }

  @Patch(':id/unlock')
  @RequirePermissions('usuarios:update')
  @ApiOperation({ summary: 'Desbloquear cuenta de usuario bloqueada por intentos fallidos' })
  @ApiResponse({
    status: 200,
    description: 'Usuario desbloqueado correctamente',
    type: UserResponseDto,
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async unlockUser(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UnlockUserDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<UserResponseDto> {
    return this.usersService.unlockUser(id, dto.reason, user.sub, user.email);
  }

  @Get(':id/status-history')
  @RequirePermissions('usuarios:view')
  @ApiOperation({ summary: 'Consultar historial de cambios de estado y bloqueos del usuario' })
  @ApiResponse({ status: 200, description: 'Historial de cambios de estado' })
  async getStatusHistory(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<UserStatusHistory[]> {
    return this.usersService.getStatusHistory(id);
  }

  @Post(':id/roles')
  @RequirePermissions('usuarios:manage_roles')
  @ApiOperation({ summary: 'Assign roles to user' })
  @ApiResponse({
    status: 200,
    description: 'Roles assigned',
    type: UserResponseDto,
  })
  @ApiResponse({ status: 404, description: 'User or roles not found' })
  async assignRoles(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() assignRolesDto: AssignRolesDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<UserResponseDto> {
    return this.usersService.assignRoles(id, assignRolesDto, user.sub, user.email);
  }

  @Post(':id/branches')
  @RequirePermissions('usuarios:update')
  @ApiOperation({ summary: 'Asignar agencias autorizadas para consulta y reportes al usuario' })
  @ApiResponse({
    status: 200,
    description: 'Agencias autorizadas actualizadas',
    type: UserResponseDto,
  })
  async assignBranches(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() assignBranchesDto: AssignBranchesDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<UserResponseDto> {
    return this.usersService.assignBranches(id, assignBranchesDto, user.sub, user.email);
  }

  @Patch(':id/force-password-change')
  @ApiOperation({ summary: 'Force user to change password on next login' })
  @ApiResponse({
    status: 200,
    description: 'User flagged for password change',
    type: UserResponseDto,
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async forcePasswordChange(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() enableForcePasswordChangeDto: EnableForcePasswordChangeDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<UserResponseDto> {
    return this.usersService.enableForcePasswordChange(
      id,
      enableForcePasswordChangeDto,
      user.sub,
      user.email,
    );
  }
}
