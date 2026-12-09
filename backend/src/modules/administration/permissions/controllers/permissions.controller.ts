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
import { PermissionsService } from '../services/permissions.service';
import { CreatePermissionDto } from '../dtos/create-permission.dto';
import { UpdatePermissionDto } from '../dtos/update-permission.dto';
import { Permission } from '../entities/permission.entity';
import { PaginationDto } from '../../../../common/dtos/pagination.dto';
import { PaginatedResponseDto } from '../../../../common/dtos/paginated-response.dto';

import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import type { JwtPayload } from '../../auth/services/auth.service';

@ApiTags('Permissions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('permissions')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Post()
  @RequirePermissions('permisos:manage')
  @ApiOperation({ summary: 'Create a new permission' })
  @ApiResponse({ status: 201, description: 'Permission created', type: Permission })
  async create(
    @Body() createPermissionDto: CreatePermissionDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<Permission> {
    return this.permissionsService.create(createPermissionDto, user.sub, user.email);
  }

  @Get()
  @RequirePermissions('permisos:view', 'roles:assign_permissions')
  @ApiOperation({ summary: 'List all permissions (paginated)' })
  @ApiResponse({ status: 200, description: 'Paginated list of permissions' })
  async findAll(
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<Permission>> {
    return this.permissionsService.findAll(paginationDto);
  }

  @Get(':id')
  @RequirePermissions('permisos:view')
  @ApiOperation({ summary: 'Get permission by ID' })
  @ApiResponse({ status: 200, description: 'Permission found', type: Permission })
  @ApiResponse({ status: 404, description: 'Permission not found' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Permission> {
    return this.permissionsService.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions('permisos:manage')
  @ApiOperation({ summary: 'Update permission' })
  @ApiResponse({ status: 200, description: 'Permission updated', type: Permission })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updatePermissionDto: UpdatePermissionDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<Permission> {
    return this.permissionsService.update(id, updatePermissionDto, user.sub, user.email);
  }

  @Delete(':id')
  @RequirePermissions('permisos:manage')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Soft delete permission' })
  @ApiResponse({ status: 204, description: 'Permission deleted' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<void> {
    return this.permissionsService.remove(id, user.sub, user.email);
  }
}
