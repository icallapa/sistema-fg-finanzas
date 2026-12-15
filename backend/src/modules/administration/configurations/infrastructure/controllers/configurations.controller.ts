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
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ConfigurationsService } from '../../application/services/configurations.service';
import { ConfigurationResponseDto } from '../../application/dtos/configuration-response.dto';
import { PublicConfigurationResponseDto } from '../../application/dtos/public-configuration-response.dto';
import { CreateConfigurationDto } from '../../application/dtos/create-configuration.dto';
import { UpdateConfigurationDto } from '../../application/dtos/update-configuration.dto';
import { BulkUpdateConfigurationDto } from '../../application/dtos/bulk-update-configuration.dto';
import { ConfigurationQueryDto } from '../../application/dtos/configuration-query.dto';
import { TestMailDto } from '../../application/dtos/test-mail.dto';
import { MailService } from '../../../auth/services/mail.service';
import { JwtAuthGuard } from '../../../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../auth/guards/permissions.guard';
import { RequirePermissions } from '../../../../../common/decorators/require-permissions.decorator';
import { SkipForcePasswordCheck } from '../../../../../common/decorators/skip-force-password-check.decorator';
import { CurrentUser } from '../../../../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../../auth/services/auth.service';

@ApiTags('Configurations')
@Controller('configurations')
export class ConfigurationsController {
  constructor(
    private readonly configurationsService: ConfigurationsService,
    private readonly mailService: MailService,
  ) {}

  @Get('public')
  @SkipForcePasswordCheck()
  @ApiOperation({ summary: 'Obtener parámetros públicos del sistema para login y branding' })
  @ApiResponse({ status: 200, type: PublicConfigurationResponseDto })
  async getPublicConfiguration(): Promise<PublicConfigurationResponseDto> {
    return this.configurationsService.getPublicConfiguration();
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('configuracion:view')
  @ApiOperation({ summary: 'Listar todos los parámetros de configuración por fila' })
  @ApiResponse({ status: 200, type: [ConfigurationResponseDto] })
  async findAll(@Query() query: ConfigurationQueryDto): Promise<ConfigurationResponseDto[]> {
    return this.configurationsService.findAll(query.category);
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('configuracion:update')
  @ApiOperation({ summary: 'Crear un nuevo parámetro dinámico de configuración' })
  @ApiResponse({ status: 201, type: ConfigurationResponseDto })
  async create(
    @Body() dto: CreateConfigurationDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<ConfigurationResponseDto> {
    return this.configurationsService.create(dto, user.sub, user.email);
  }

  @Post('test-mail')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('configuracion:update')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Enviar un correo de prueba con la configuración SMTP actual' })
  @ApiResponse({ status: 200, description: 'Correo de prueba enviado correctamente' })
  async sendTestMail(@Body() dto: TestMailDto): Promise<{ message: string }> {
    await this.mailService.sendTestEmail(dto.toEmail);
    return { message: `Correo de prueba enviado correctamente a ${dto.toEmail}` };
  }

  @Patch('bulk')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('configuracion:update')
  @ApiOperation({ summary: 'Actualizar múltiples parámetros de configuración en lote' })
  @ApiResponse({ status: 200, type: [ConfigurationResponseDto] })
  async bulkUpdate(
    @Body() dto: BulkUpdateConfigurationDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<ConfigurationResponseDto[]> {
    return this.configurationsService.bulkUpdate(dto, user.sub, user.email);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('configuracion:update')
  @ApiOperation({ summary: 'Actualizar un parámetro individual de configuración por ID' })
  @ApiResponse({ status: 200, type: ConfigurationResponseDto })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateConfigurationDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<ConfigurationResponseDto> {
    return this.configurationsService.update(id, dto, user.sub, user.email);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('configuracion:update')
  @ApiOperation({ summary: 'Eliminar lógicamente un parámetro personalizado de configuración' })
  @ApiResponse({ status: 204, description: 'Parámetro eliminado lógicamente' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<void> {
    return this.configurationsService.remove(id, user.sub, user.email);
  }
}
