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
import { MenusService } from '../services/menus.service';
import { CreateMenuDto } from '../dtos/create-menu.dto';
import { UpdateMenuDto } from '../dtos/update-menu.dto';
import { AssignMenuRolesDto } from '../dtos/assign-menu-roles.dto';
import { Menu } from '../entities/menu.entity';

import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import type { JwtPayload } from '../../auth/services/auth.service';

@ApiTags('Menus')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('menus')
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  @Post()
  @RequirePermissions('menus:manage')
  @ApiOperation({ summary: 'Create a new menu' })
  @ApiResponse({ status: 201, description: 'Menu created', type: Menu })
  async create(
    @Body() createMenuDto: CreateMenuDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<Menu> {
    return this.menusService.create(createMenuDto, user.sub, user.email);
  }

  @Get()
  @RequirePermissions('menus:view', 'roles:assign_menus')
  @ApiOperation({ summary: 'List all menus' })
  @ApiResponse({ status: 200, description: 'List of menus' })
  async findAll(): Promise<Menu[]> {
    return this.menusService.findAll();
  }

  @Get('user')
  @ApiOperation({ summary: 'Get visible menus for current user' })
  @ApiResponse({ status: 200, description: 'User menu tree' })
  async getUserMenus(
    @CurrentUser('sub') userId: string,
    @Query('roleId') roleId?: string,
  ): Promise<Menu[]> {
    return this.menusService.getMenusForUser(userId, roleId);
  }

  @Get(':id')
  @RequirePermissions('menus:view')
  @ApiOperation({ summary: 'Get menu by ID' })
  @ApiResponse({ status: 200, description: 'Menu found', type: Menu })
  @ApiResponse({ status: 404, description: 'Menu not found' })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Menu> {
    return this.menusService.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions('menus:manage')
  @ApiOperation({ summary: 'Update menu' })
  @ApiResponse({ status: 200, description: 'Menu updated', type: Menu })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateMenuDto: UpdateMenuDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<Menu> {
    return this.menusService.update(id, updateMenuDto, user.sub, user.email);
  }

  @Delete(':id')
  @RequirePermissions('menus:manage')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Soft delete menu' })
  @ApiResponse({ status: 204, description: 'Menu deleted' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<void> {
    return this.menusService.remove(id, user.sub, user.email);
  }

  @Post(':id/roles')
  @RequirePermissions('menus:manage')
  @ApiOperation({ summary: 'Assign roles to menu' })
  @ApiResponse({ status: 200, description: 'Roles assigned', type: Menu })
  async assignRoles(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() assignMenuRolesDto: AssignMenuRolesDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<Menu> {
    return this.menusService.assignRoles(id, assignMenuRolesDto, user.sub, user.email);
  }
}
