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
import { RolesService } from '../services/roles.service';
import { CreateRoleDto } from '../dtos/create-role.dto';
import { UpdateRoleDto } from '../dtos/update-role.dto';
import { AssignPermissionsDto } from '../dtos/assign-permissions.dto';
import { AssignMenusDto } from '../dtos/assign-menus.dto';
import { RoleResponseDto } from '../dtos/role-response.dto';
import { PaginationDto } from '../../../../common/dtos/pagination.dto';
import { PaginatedResponseDto } from '../../../../common/dtos/paginated-response.dto';

import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import type { JwtPayload } from '../../auth/services/auth.service';

@ApiTags('Roles')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  @RequirePermissions('roles:create')
  @ApiOperation({ summary: 'Create a new role' })
  @ApiResponse({
    status: 201,
    description: 'Role created',
    type: RoleResponseDto,
  })
  async create(
    @Body() createRoleDto: CreateRoleDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<RoleResponseDto> {
    return this.rolesService.create(createRoleDto, user.sub, user.email);
  }

  @Get()
  @RequirePermissions('roles:view')
  @ApiOperation({ summary: 'List all roles (paginated)' })
  @ApiResponse({ status: 200, description: 'Paginated list of roles' })
  async findAll(
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<RoleResponseDto>> {
    return this.rolesService.findAll(paginationDto);
  }

  @Get(':id')
  @RequirePermissions('roles:view')
  @ApiOperation({ summary: 'Get role by ID' })
  @ApiResponse({ status: 200, description: 'Role found', type: RoleResponseDto })
  @ApiResponse({ status: 404, description: 'Role not found' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<RoleResponseDto> {
    return this.rolesService.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions('roles:update')
  @ApiOperation({ summary: 'Update role' })
  @ApiResponse({
    status: 200,
    description: 'Role updated',
    type: RoleResponseDto,
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateRoleDto: UpdateRoleDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<RoleResponseDto> {
    return this.rolesService.update(id, updateRoleDto, user.sub, user.email);
  }

  @Delete(':id')
  @RequirePermissions('roles:delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Soft delete role' })
  @ApiResponse({ status: 204, description: 'Role deleted' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<void> {
    return this.rolesService.remove(id, user.sub, user.email);
  }

  @Post(':id/permissions')
  @RequirePermissions('roles:assign_permissions')
  @ApiOperation({ summary: 'Assign permissions to role' })
  @ApiResponse({
    status: 200,
    description: 'Permissions assigned',
    type: RoleResponseDto,
  })
  async assignPermissions(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() assignPermissionsDto: AssignPermissionsDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<RoleResponseDto> {
    return this.rolesService.assignPermissions(
      id,
      assignPermissionsDto,
      user.sub,
      user.email,
    );
  }

  @Post(':id/menus')
  @RequirePermissions('roles:assign_menus')
  @ApiOperation({ summary: 'Assign menus to role' })
  @ApiResponse({
    status: 200,
    description: 'Menus assigned',
    type: RoleResponseDto,
  })
  async assignMenus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() assignMenusDto: AssignMenusDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<RoleResponseDto> {
    return this.rolesService.assignMenus(id, assignMenusDto, user.sub, user.email);
  }
}
