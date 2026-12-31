import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AccountingParametersService } from '../../application/services/accounting-parameters.service';
import {
  CreateAnalysisConceptDto,
  CreateAnalysisTypeDto,
  CreateVoucherTypeDto,
  UpdateAccountStructureDto,
  UpdateAnalysisConceptDto,
  UpdateAnalysisTypeDto,
  UpdateVoucherTypeDto,
} from '../../application/dtos/parameters.dto';
import { VoucherType } from '../../domain/entities/voucher-type.entity';
import { AnalysisType } from '../../domain/entities/analysis-type.entity';
import { AnalysisConcept } from '../../domain/entities/analysis-concept.entity';
import { AccountStructureLevel } from '../../domain/entities/account-structure-level.entity';
import { JwtAuthGuard } from '../../../administration/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../administration/auth/guards/permissions.guard';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../../administration/auth/services/auth.service';

@ApiTags('Accounting - Parameters')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('accounting')
export class AccountingParametersController {
  constructor(private readonly parametersService: AccountingParametersService) {}

  @Get('voucher-types')
  @RequirePermissions('contabilidad:view')
  @ApiOperation({ summary: 'Listar tipos de comprobante contable' })
  async findAllVoucherTypes(): Promise<VoucherType[]> {
    return this.parametersService.findAllVoucherTypes();
  }

  @Post('voucher-types')
  @RequirePermissions('contabilidad:manage_parameters')
  @ApiOperation({ summary: 'Crear tipo de comprobante contable' })
  async createVoucherType(
    @Body() dto: CreateVoucherTypeDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<VoucherType> {
    return this.parametersService.createVoucherType(dto, user.sub, user.email);
  }

  @Patch('voucher-types/:id')
  @RequirePermissions('contabilidad:manage_parameters')
  @ApiOperation({ summary: 'Actualizar tipo de comprobante contable' })
  async updateVoucherType(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateVoucherTypeDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<VoucherType> {
    return this.parametersService.updateVoucherType(id, dto, user.sub, user.email);
  }

  @Delete('voucher-types/:id')
  @RequirePermissions('contabilidad:manage_parameters')
  @ApiOperation({ summary: 'Eliminar lógicamente tipo de comprobante contable' })
  async removeVoucherType(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<{ deleted: boolean }> {
    return this.parametersService.removeVoucherType(id, user.sub, user.email);
  }

  @Get('analysis-types')
  @RequirePermissions('contabilidad:view')
  @ApiOperation({ summary: 'Listar tipos de Análisis Adicional y sus conceptos' })
  async findAllAnalysisTypes(): Promise<AnalysisType[]> {
    return this.parametersService.findAllAnalysisTypes();
  }

  @Post('analysis-types')
  @RequirePermissions('contabilidad:manage_parameters')
  @ApiOperation({ summary: 'Crear tipo de Análisis Adicional' })
  async createAnalysisType(
    @Body() dto: CreateAnalysisTypeDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<AnalysisType> {
    return this.parametersService.createAnalysisType(dto, user.sub, user.email);
  }

  @Patch('analysis-types/:id')
  @RequirePermissions('contabilidad:manage_parameters')
  @ApiOperation({ summary: 'Actualizar tipo de Análisis Adicional' })
  async updateAnalysisType(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAnalysisTypeDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<AnalysisType> {
    return this.parametersService.updateAnalysisType(id, dto, user.sub, user.email);
  }

  @Delete('analysis-types/:id')
  @RequirePermissions('contabilidad:manage_parameters')
  @ApiOperation({ summary: 'Eliminar lógicamente tipo de Análisis Adicional' })
  async removeAnalysisType(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<{ deleted: boolean }> {
    return this.parametersService.removeAnalysisType(id, user.sub, user.email);
  }

  @Post('analysis-concepts')
  @RequirePermissions('contabilidad:manage_parameters')
  @ApiOperation({ summary: 'Crear concepto dentro de un tipo de Análisis Adicional' })
  async createAnalysisConcept(
    @Body() dto: CreateAnalysisConceptDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<AnalysisConcept> {
    return this.parametersService.createAnalysisConcept(dto, user.sub, user.email);
  }

  @Patch('analysis-concepts/:id')
  @RequirePermissions('contabilidad:manage_parameters')
  @ApiOperation({ summary: 'Actualizar concepto de Análisis Adicional' })
  async updateAnalysisConcept(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAnalysisConceptDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<AnalysisConcept> {
    return this.parametersService.updateAnalysisConcept(id, dto, user.sub, user.email);
  }

  @Delete('analysis-concepts/:id')
  @RequirePermissions('contabilidad:manage_parameters')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar lógicamente un concepto de Análisis Adicional' })
  async removeAnalysisConcept(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<void> {
    return this.parametersService.removeAnalysisConcept(id, user.sub, user.email);
  }

  @Get('account-structure')
  @RequirePermissions('contabilidad:view')
  @ApiOperation({ summary: 'Obtener la estructura oficial configurada para el Plan de Cuentas' })
  async getAccountStructure(): Promise<AccountStructureLevel[]> {
    return this.parametersService.getAccountStructure();
  }

  @Put('account-structure')
  @RequirePermissions('contabilidad:manage_parameters')
  @ApiOperation({ summary: 'Actualizar la estructura de niveles y dígitos del Plan de Cuentas' })
  async updateAccountStructure(
    @Body() dto: UpdateAccountStructureDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<AccountStructureLevel[]> {
    return this.parametersService.updateAccountStructure(dto, user.sub, user.email);
  }
}
