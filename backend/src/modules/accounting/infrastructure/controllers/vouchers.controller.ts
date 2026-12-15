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
import {
  CorrelativityReportItem,
  VouchersService,
} from '../../application/services/vouchers.service';
import {
  CreateOperationTemplateDto,
  CreateVoucherDto,
  UpdateOperationTemplateDto,
  UpdateVoucherDto,
  VoidVoucherDto,
  VoucherQueryDto,
} from '../../application/dtos/voucher.dto';
import { AccountingVoucher } from '../../domain/entities/accounting-voucher.entity';
import { AccountingOperationTemplate } from '../../domain/entities/accounting-operation-template.entity';
import { PaginatedResponseDto } from '../../../../common/dtos/paginated-response.dto';
import { JwtAuthGuard } from '../../../administration/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../administration/auth/guards/permissions.guard';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../../administration/auth/services/auth.service';

@ApiTags('Accounting - Vouchers & Templates')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('accounting')
export class VouchersController {
  constructor(private readonly vouchersService: VouchersService) {}

  @Get('vouchers')
  @RequirePermissions('contabilidad:view')
  @ApiOperation({ summary: 'Listar comprobantes contables con filtros y paginación' })
  async findAll(@Query() query: VoucherQueryDto): Promise<PaginatedResponseDto<AccountingVoucher>> {
    return this.vouchersService.findAll(query);
  }

  @Get('vouchers/correlativity')
  @RequirePermissions('contabilidad:view')
  @ApiOperation({ summary: 'Control de correlatividad de comprobantes por tipo y período' })
  async getCorrelativityCheck(): Promise<CorrelativityReportItem[]> {
    return this.vouchersService.getCorrelativityCheck();
  }

  @Get('vouchers/:id')
  @RequirePermissions('contabilidad:view')
  @ApiOperation({ summary: 'Obtener comprobante contable con detalle de líneas' })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<AccountingVoucher> {
    return this.vouchersService.findOne(id);
  }

  @Post('vouchers')
  @RequirePermissions('contabilidad:create_voucher')
  @ApiOperation({ summary: 'Crear comprobante contable (borrador o contabilizar inmediato)' })
  async create(
    @Body() dto: CreateVoucherDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<AccountingVoucher> {
    return this.vouchersService.create(dto, user.sub, user.email);
  }

  @Patch('vouchers/:id')
  @RequirePermissions('contabilidad:create_voucher')
  @ApiOperation({ summary: 'Editar comprobante contable en estado BORRADOR' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateVoucherDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<AccountingVoucher> {
    return this.vouchersService.update(id, dto, user.sub, user.email);
  }

  @Patch('vouchers/:id/post')
  @RequirePermissions('contabilidad:post_voucher')
  @ApiOperation({ summary: 'Contabilizar comprobante (aplica partida doble y control Maker-Checker)' })
  async postVoucher(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<AccountingVoucher> {
    return this.vouchersService.postVoucher(id, user.sub, user.email);
  }

  @Patch('vouchers/:id/void')
  @RequirePermissions('contabilidad:void_voucher')
  @ApiOperation({ summary: 'Anular comprobante y generar contra-asiento de reversión si estaba contabilizado' })
  async voidVoucher(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: VoidVoucherDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<AccountingVoucher> {
    return this.vouchersService.voidVoucher(id, dto, user.sub, user.email);
  }

  // --- Plantillas de Asientos Automáticos ---
  @Get('operation-templates')
  @RequirePermissions('contabilidad:view')
  @ApiOperation({ summary: 'Listar plantillas de contabilización automática para Cajas y Créditos' })
  async findAllTemplates(): Promise<AccountingOperationTemplate[]> {
    return this.vouchersService.findAllTemplates();
  }

  @Post('operation-templates')
  @RequirePermissions('contabilidad:manage_parameters')
  @ApiOperation({ summary: 'Crear plantilla de asiento automático' })
  async createTemplate(
    @Body() dto: CreateOperationTemplateDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<AccountingOperationTemplate> {
    return this.vouchersService.createTemplate(dto, user.sub, user.email);
  }

  @Patch('operation-templates/:id')
  @RequirePermissions('contabilidad:manage_parameters')
  @ApiOperation({ summary: 'Actualizar plantilla de asiento automático' })
  async updateTemplate(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateOperationTemplateDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<AccountingOperationTemplate> {
    return this.vouchersService.updateTemplate(id, dto, user.sub, user.email);
  }
}
