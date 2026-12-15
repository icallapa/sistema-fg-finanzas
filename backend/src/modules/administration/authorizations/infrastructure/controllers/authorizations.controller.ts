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
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  AuthorizationsService,
  SupervisorOption,
} from '../../application/services/authorizations.service';
import { CreateAuthorizationRequestDto } from '../../application/dtos/create-authorization-request.dto';
import { DecideAuthorizationDto } from '../../application/dtos/decide-authorization.dto';
import { ReassignAuthorizerDto } from '../../application/dtos/reassign-authorizer.dto';
import { AuthorizationQueryDto } from '../../application/dtos/authorization-query.dto';
import { AuthorizationResponseDto } from '../../application/dtos/authorization-response.dto';
import { PaginatedResponseDto } from '../../../../../common/dtos/paginated-response.dto';
import { JwtAuthGuard } from '../../../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../auth/guards/permissions.guard';
import { RequirePermissions } from '../../../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../../auth/services/auth.service';

@ApiTags('Authorizations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('authorizations')
export class AuthorizationsController {
  constructor(private readonly authorizationsService: AuthorizationsService) {}

  @Post()
  @RequirePermissions('autorizaciones:create')
  @ApiOperation({ summary: 'Crear solicitud de autorización para supervisor (Maker-Checker)' })
  @ApiResponse({ status: 201, type: AuthorizationResponseDto })
  async create(
    @Body() dto: CreateAuthorizationRequestDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<AuthorizationResponseDto> {
    return this.authorizationsService.create(dto, user.sub, user.email);
  }

  @Get('supervisors')
  @RequirePermissions('autorizaciones:view')
  @ApiOperation({ summary: 'Listar usuarios supervisores habilitados para autorizar' })
  async findSupervisors(): Promise<SupervisorOption[]> {
    return this.authorizationsService.findSupervisors();
  }

  @Get()
  @RequirePermissions('autorizaciones:view')
  @ApiOperation({ summary: 'Listar solicitudes de autorización con filtros y paginación' })
  async findAll(
    @Query() query: AuthorizationQueryDto,
  ): Promise<PaginatedResponseDto<AuthorizationResponseDto>> {
    return this.authorizationsService.findAll(query);
  }

  @Get(':id')
  @RequirePermissions('autorizaciones:view')
  @ApiOperation({ summary: 'Obtener detalle de una solicitud de autorización' })
  @ApiResponse({ status: 200, type: AuthorizationResponseDto })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<AuthorizationResponseDto> {
    return this.authorizationsService.findOne(id);
  }

  @Patch(':id/decide')
  @RequirePermissions('autorizaciones:approve')
  @ApiOperation({ summary: 'Aprobar o rechazar una solicitud con re-autenticación de supervisor' })
  @ApiResponse({ status: 200, type: AuthorizationResponseDto })
  async decide(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: DecideAuthorizationDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<AuthorizationResponseDto> {
    return this.authorizationsService.decide(id, dto, user.sub, user.email);
  }

  @Patch(':id/reassign')
  @RequirePermissions('autorizaciones:reassign')
  @ApiOperation({ summary: 'Reasignar el supervisor autorizador de una solicitud pendiente' })
  @ApiResponse({ status: 200, type: AuthorizationResponseDto })
  async reassign(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReassignAuthorizerDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<AuthorizationResponseDto> {
    return this.authorizationsService.reassign(id, dto, user.sub, user.email);
  }
}
