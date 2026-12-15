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
import { CashParametersService } from '../../application/services/cash-parameters.service';
import {
  CreateCashCurrencyParamDto,
  CreateCashMovementTypeDto,
  CreateCurrencyDenominationDto,
  UpdateCashCurrencyParamDto,
  UpdateCashMovementTypeDto,
  UpdateCurrencyDenominationDto,
} from '../../application/dtos/cash-parameters.dto';
import { CashMovementType } from '../../domain/entities/cash-movement-type.entity';
import { CashCurrencyParam } from '../../domain/entities/cash-currency-param.entity';
import { CurrencyDenomination } from '../../domain/entities/currency-denomination.entity';
import { JwtAuthGuard } from '../../../administration/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../administration/auth/guards/permissions.guard';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../../administration/auth/services/auth.service';

@ApiTags('Cash - Parameters & Denominations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('cash')
export class CashParametersController {
  constructor(private readonly parametersService: CashParametersService) {}

  // --- Tipos de Movimiento / Conceptos ---
  @Get('movement-types')
  @RequirePermissions('cajas:view')
  @ApiOperation({ summary: 'Listar tipos de movimiento y conceptos de caja' })
  async findAllMovementTypes(
    @Query('category') category?: string,
  ): Promise<CashMovementType[]> {
    return this.parametersService.findAllMovementTypes(category);
  }

  @Post('movement-types')
  @RequirePermissions('cajas:manage_params')
  @ApiOperation({ summary: 'Crear tipo de movimiento de caja' })
  async createMovementType(
    @Body() dto: CreateCashMovementTypeDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<CashMovementType> {
    return this.parametersService.createMovementType(dto, user.sub, user.email);
  }

  @Patch('movement-types/:id')
  @RequirePermissions('cajas:manage_params')
  @ApiOperation({ summary: 'Actualizar tipo de movimiento de caja' })
  async updateMovementType(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCashMovementTypeDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<CashMovementType> {
    return this.parametersService.updateMovementType(id, dto, user.sub, user.email);
  }

  @Delete('movement-types/:id')
  @RequirePermissions('cajas:manage_params')
  @ApiOperation({ summary: 'Eliminar lógicamente tipo de movimiento de caja' })
  async removeMovementType(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<{ deleted: boolean }> {
    return this.parametersService.removeMovementType(id, user.sub, user.email);
  }

  // --- Parámetros Contables por Moneda ---
  @Get('currency-params')
  @RequirePermissions('cajas:view')
  @ApiOperation({ summary: 'Listar parámetros contables de monedas en cajas' })
  async findAllCurrencyParams(): Promise<CashCurrencyParam[]> {
    return this.parametersService.findAllCurrencyParams();
  }

  @Post('currency-params')
  @RequirePermissions('cajas:manage_params')
  @ApiOperation({ summary: 'Crear parámetro contable de moneda para caja' })
  async createCurrencyParam(
    @Body() dto: CreateCashCurrencyParamDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<CashCurrencyParam> {
    return this.parametersService.createCurrencyParam(dto, user.sub, user.email);
  }

  @Patch('currency-params/:id')
  @RequirePermissions('cajas:manage_params')
  @ApiOperation({ summary: 'Actualizar parámetro contable de moneda para caja' })
  async updateCurrencyParam(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCashCurrencyParamDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<CashCurrencyParam> {
    return this.parametersService.updateCurrencyParam(id, dto, user.sub, user.email);
  }

  @Delete('currency-params/:id')
  @RequirePermissions('cajas:manage_params')
  @ApiOperation({ summary: 'Eliminar parámetro contable de moneda para caja' })
  async removeCurrencyParam(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<{ deleted: boolean }> {
    return this.parametersService.removeCurrencyParam(id, user.sub, user.email);
  }

  // --- Cortes de Billetes y Monedas ---
  @Get('denominations')
  @RequirePermissions('cajas:view')
  @ApiOperation({ summary: 'Listar cortes de billetes y monedas por divisa' })
  async findAllDenominations(
    @Query('currencyCode') currencyCode?: string,
  ): Promise<CurrencyDenomination[]> {
    return this.parametersService.findAllDenominations(currencyCode);
  }

  @Post('denominations')
  @RequirePermissions('cajas:manage_params')
  @ApiOperation({ summary: 'Crear corte de billete o moneda' })
  async createDenomination(
    @Body() dto: CreateCurrencyDenominationDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<CurrencyDenomination> {
    return this.parametersService.createDenomination(dto, user.sub, user.email);
  }

  @Patch('denominations/:id')
  @RequirePermissions('cajas:manage_params')
  @ApiOperation({ summary: 'Actualizar corte de billete o moneda' })
  async updateDenomination(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCurrencyDenominationDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<CurrencyDenomination> {
    return this.parametersService.updateDenomination(id, dto, user.sub, user.email);
  }

  @Delete('denominations/:id')
  @RequirePermissions('cajas:manage_params')
  @ApiOperation({ summary: 'Eliminar lógicamente corte de billete o moneda' })
  async removeDenomination(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<{ deleted: boolean }> {
    return this.parametersService.removeDenomination(id, user.sub, user.email);
  }
}
