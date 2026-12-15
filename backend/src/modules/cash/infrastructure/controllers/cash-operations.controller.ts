import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CashOperationsService } from '../../application/services/cash-operations.service';
import {
  CashTransactionQueryDto,
  CreateCashIncomeExpenseDto,
  CreateCashTransferDto,
  CreateFxAuthorizationDto,
  CreateFxExchangeDto,
  RejectCashTransferDto,
  ReverseCashTransactionDto,
} from '../../application/dtos/cash-operations.dto';
import { CashTransaction } from '../../domain/entities/cash-transaction.entity';
import { CashTransfer } from '../../domain/entities/cash-transfer.entity';
import { FxAuthorization } from '../../domain/entities/fx-authorization.entity';
import { JwtAuthGuard } from '../../../administration/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../administration/auth/guards/permissions.guard';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../../administration/auth/services/auth.service';

@ApiTags('Cash - Daily Operations, FX & Transfers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('cash')
export class CashOperationsController {
  constructor(private readonly operationsService: CashOperationsService) {}

  @Get('transactions')
  @RequirePermissions('cajas:view')
  @ApiOperation({ summary: 'Consultar transacciones de caja con filtros' })
  async findTransactions(@Query() query: CashTransactionQueryDto): Promise<CashTransaction[]> {
    return this.operationsService.findTransactions(query);
  }

  @Post('transactions/income')
  @RequirePermissions('cajas:operate')
  @ApiOperation({ summary: 'Registrar Ingreso Varios o Ingreso con Facturación a Caja' })
  async registerIncome(
    @Body() dto: CreateCashIncomeExpenseDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<CashTransaction> {
    return this.operationsService.registerIncome(dto, user.sub, user.email);
  }

  @Post('transactions/expense')
  @RequirePermissions('cajas:operate')
  @ApiOperation({ summary: 'Registrar Egreso Varios de Caja' })
  async registerExpense(
    @Body() dto: CreateCashIncomeExpenseDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<CashTransaction> {
    return this.operationsService.registerExpense(dto, user.sub, user.email);
  }

  @Post('transactions/fx-exchange')
  @RequirePermissions('cajas:operate')
  @ApiOperation({ summary: 'Ejecutar Compra / Venta de Divisas en Caja' })
  async executeFxExchange(
    @Body() dto: CreateFxExchangeDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<CashTransaction> {
    return this.operationsService.executeFxExchange(dto, user.sub, user.email);
  }

  @Patch('transactions/:id/reverse')
  @RequirePermissions('cajas:authorize')
  @ApiOperation({ summary: 'Revertir transacción de caja (inmutable, requiere supervisión)' })
  async reverseTransaction(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReverseCashTransactionDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<CashTransaction> {
    return this.operationsService.reverseTransaction(id, dto, user.sub, user.email);
  }

  // --- Autorizaciones de T/C Preferencial ---
  @Get('fx-authorizations')
  @RequirePermissions('cajas:view')
  @ApiOperation({ summary: 'Listar autorizaciones de tipo de cambio preferencial' })
  async findFxAuthorizations(@Query('status') status?: string): Promise<FxAuthorization[]> {
    return this.operationsService.findFxAuthorizations(status);
  }

  @Post('fx-authorizations')
  @RequirePermissions('cajas:authorize')
  @ApiOperation({ summary: 'Emitir autorización de T/C preferencial para compra/venta de divisas' })
  async createFxAuthorization(
    @Body() dto: CreateFxAuthorizationDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<FxAuthorization> {
    return this.operationsService.createFxAuthorization(dto, user.sub, user.email);
  }

  // --- Traspasos entre Cajas / Bóveda ---
  @Get('transfers')
  @RequirePermissions('cajas:view')
  @ApiOperation({ summary: 'Listar traspasos entre cajas y bóveda' })
  async findTransfers(@Query('status') status?: string): Promise<CashTransfer[]> {
    return this.operationsService.findTransfers(status);
  }

  @Post('transfers')
  @RequirePermissions('cajas:operate')
  @ApiOperation({ summary: 'Iniciar traspaso de efectivo (paso 1: envío desde caja origen)' })
  async initiateTransfer(
    @Body() dto: CreateCashTransferDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<CashTransfer> {
    return this.operationsService.initiateTransfer(dto, user.sub, user.email);
  }

  @Patch('transfers/:id/accept')
  @RequirePermissions('cajas:operate')
  @ApiOperation({ summary: 'Aceptar recepción de traspaso en caja destino (paso 2)' })
  async acceptTransfer(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<CashTransfer> {
    return this.operationsService.acceptTransfer(id, user.sub, user.email);
  }

  @Patch('transfers/:id/reject')
  @RequirePermissions('cajas:operate')
  @ApiOperation({ summary: 'Rechazar traspaso y devolver efectivo a caja origen' })
  async rejectTransfer(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RejectCashTransferDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<CashTransfer> {
    return this.operationsService.rejectTransfer(id, dto, user.sub, user.email);
  }
}
