import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CashRegistersService } from '../../application/services/cash-registers.service';
import {
  CreateCashRegisterDto,
  CreateUserCurrencyLimitDto,
  UpdateCashRegisterDto,
  UpdateCashRegisterStatusDto,
  UpdateUserCurrencyLimitDto,
} from '../../application/dtos/cash-registers.dto';
import { CashRegister } from '../../domain/entities/cash-register.entity';
import { UserCurrencyLimit } from '../../domain/entities/user-currency-limit.entity';
import { JwtAuthGuard } from '../../../administration/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../administration/auth/guards/permissions.guard';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../../administration/auth/services/auth.service';

@ApiTags('Cash - Registers & User Limits')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('cash')
export class CashRegistersController {
  constructor(private readonly registersService: CashRegistersService) {}

  // --- Cajas y Bóvedas ---
  @Get('registers')
  @RequirePermissions('cajas:view')
  @ApiOperation({ summary: 'Listar cajas y bóvedas con sus saldos por moneda' })
  async findAllRegisters(@Query('branchId') branchId?: string): Promise<CashRegister[]> {
    return this.registersService.findAllRegisters(branchId);
  }

  @Get('registers/:id')
  @RequirePermissions('cajas:view')
  @ApiOperation({ summary: 'Obtener detalle de caja y saldos por moneda' })
  async findOneRegister(@Param('id', ParseUUIDPipe) id: string): Promise<CashRegister> {
    return this.registersService.findOneRegister(id);
  }

  @Post('registers')
  @RequirePermissions('cajas:manage_registers')
  @ApiOperation({ summary: 'Crear nueva caja o bóveda' })
  async createRegister(
    @Body() dto: CreateCashRegisterDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<CashRegister> {
    return this.registersService.createRegister(dto, user.sub, user.email);
  }

  @Patch('registers/:id')
  @RequirePermissions('cajas:manage_registers')
  @ApiOperation({ summary: 'Actualizar caja o bóveda' })
  async updateRegister(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCashRegisterDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<CashRegister> {
    return this.registersService.updateRegister(id, dto, user.sub, user.email);
  }

  @Patch('registers/:id/status')
  @RequirePermissions('cajas:manage_registers')
  @ApiOperation({ summary: 'Cambiar estado operativo de caja (OPEN, CLOSED, SUSPENDED)' })
  async updateRegisterStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCashRegisterStatusDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<CashRegister> {
    return this.registersService.updateRegisterStatus(id, dto, user.sub, user.email);
  }

  @Delete('registers/:id')
  @RequirePermissions('cajas:manage_registers')
  @ApiOperation({ summary: 'Eliminar lógicamente una caja sin saldo' })
  async removeRegister(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<{ deleted: boolean }> {
    return this.registersService.removeRegister(id, user.sub, user.email);
  }

  // --- Límites por Usuario y Moneda ---
  @Get('user-limits')
  @RequirePermissions('cajas:view')
  @ApiOperation({ summary: 'Listar límites operativos por usuario y moneda' })
  async findAllUserLimits(@Query('userId') userId?: string): Promise<UserCurrencyLimit[]> {
    return this.registersService.findAllUserLimits(userId);
  }

  @Post('user-limits')
  @RequirePermissions('cajas:manage_registers')
  @ApiOperation({ summary: 'Asignar límite por usuario y moneda' })
  async createUserLimit(
    @Body() dto: CreateUserCurrencyLimitDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<UserCurrencyLimit> {
    return this.registersService.createUserLimit(dto, user.sub, user.email);
  }

  @Patch('user-limits/:id')
  @RequirePermissions('cajas:manage_registers')
  @ApiOperation({ summary: 'Actualizar límite por usuario y moneda' })
  async updateUserLimit(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserCurrencyLimitDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<UserCurrencyLimit> {
    return this.registersService.updateUserLimit(id, dto, user.sub, user.email);
  }

  @Delete('user-limits/:id')
  @RequirePermissions('cajas:manage_registers')
  @ApiOperation({ summary: 'Eliminar límite por usuario y moneda' })
  async removeUserLimit(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<{ deleted: boolean }> {
    return this.registersService.removeUserLimit(id, user.sub, user.email);
  }
}
