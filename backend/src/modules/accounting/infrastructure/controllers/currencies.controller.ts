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
import { CurrenciesService } from '../../application/services/currencies.service';
import {
  CreateCurrencyDto,
  CreateExchangeRateDto,
  UpdateCurrencyDto,
} from '../../application/dtos/currency.dto';
import { Currency } from '../../domain/entities/currency.entity';
import { ExchangeRate } from '../../domain/entities/exchange-rate.entity';
import { JwtAuthGuard } from '../../../administration/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../administration/auth/guards/permissions.guard';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../../administration/auth/services/auth.service';

@ApiTags('Accounting - Currencies & Exchange Rates')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('accounting')
export class CurrenciesController {
  constructor(private readonly currenciesService: CurrenciesService) {}

  @Get('currencies')
  @RequirePermissions('contabilidad:view')
  @ApiOperation({ summary: 'Listar monedas del sistema' })
  async findAllCurrencies(): Promise<Currency[]> {
    return this.currenciesService.findAllCurrencies();
  }

  @Post('currencies')
  @RequirePermissions('contabilidad:manage_currencies')
  @ApiOperation({ summary: 'Crear nueva moneda' })
  async createCurrency(
    @Body() dto: CreateCurrencyDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<Currency> {
    return this.currenciesService.createCurrency(dto, user.sub, user.email);
  }

  @Patch('currencies/:id')
  @RequirePermissions('contabilidad:manage_currencies')
  @ApiOperation({ summary: 'Actualizar moneda' })
  async updateCurrency(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCurrencyDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<Currency> {
    return this.currenciesService.updateCurrency(id, dto, user.sub, user.email);
  }

  @Delete('currencies/:id')
  @RequirePermissions('contabilidad:manage_currencies')
  @ApiOperation({ summary: 'Eliminar lógicamente una moneda sin cotizaciones' })
  async removeCurrency(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<{ deleted: boolean }> {
    return this.currenciesService.removeCurrency(id, user.sub, user.email);
  }

  @Get('exchange-rates')
  @RequirePermissions('contabilidad:view')
  @ApiOperation({ summary: 'Listar histórico de tipos de cambio' })
  async findExchangeRates(@Query('currencyId') currencyId?: string): Promise<ExchangeRate[]> {
    return this.currenciesService.findExchangeRates(currencyId);
  }

  @Post('exchange-rates')
  @RequirePermissions('contabilidad:manage_currencies')
  @ApiOperation({ summary: 'Registrar o actualizar cotización de tipo de cambio para una fecha' })
  async upsertExchangeRate(
    @Body() dto: CreateExchangeRateDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<ExchangeRate> {
    return this.currenciesService.upsertExchangeRate(dto, user.sub, user.email);
  }

  @Delete('exchange-rates/:id')
  @RequirePermissions('contabilidad:manage_currencies')
  @ApiOperation({ summary: 'Eliminar lógicamente una cotización de tipo de cambio' })
  async removeExchangeRate(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<{ deleted: boolean }> {
    return this.currenciesService.removeExchangeRate(id, user.sub, user.email);
  }
}
