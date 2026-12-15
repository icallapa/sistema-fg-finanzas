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
import { BranchesService } from '../../application/services/branches.service';
import { CreateBranchDto } from '../../application/dtos/create-branch.dto';
import { UpdateBranchDto } from '../../application/dtos/update-branch.dto';
import { BranchResponseDto } from '../../application/dtos/branch-response.dto';
import { PaginationDto } from '../../../../../common/dtos/pagination.dto';
import { PaginatedResponseDto } from '../../../../../common/dtos/paginated-response.dto';
import { JwtAuthGuard } from '../../../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../auth/guards/permissions.guard';
import { RequirePermissions } from '../../../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../../auth/services/auth.service';

@ApiTags('Branches')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('branches')
export class BranchesController {
  constructor(private readonly branchesService: BranchesService) {}

  @Post()
  @RequirePermissions('agencias:create')
  @ApiOperation({ summary: 'Crear una nueva agencia/sucursal' })
  @ApiResponse({ status: 201, type: BranchResponseDto })
  async create(
    @Body() dto: CreateBranchDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<BranchResponseDto> {
    return this.branchesService.create(dto, user.sub, user.email);
  }

  @Get('active')
  @ApiOperation({ summary: 'Listar agencias activas para selectores' })
  @ApiResponse({ status: 200, type: [BranchResponseDto] })
  async findActive(): Promise<BranchResponseDto[]> {
    return this.branchesService.findActive();
  }

  @Get()
  @RequirePermissions('agencias:view')
  @ApiOperation({ summary: 'Listar agencias paginadas' })
  @ApiResponse({ status: 200, description: 'Listado paginado de agencias' })
  async findAll(
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<BranchResponseDto>> {
    return this.branchesService.findAll(paginationDto);
  }

  @Get(':id')
  @RequirePermissions('agencias:view')
  @ApiOperation({ summary: 'Obtener agencia por ID' })
  @ApiResponse({ status: 200, type: BranchResponseDto })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<BranchResponseDto> {
    return this.branchesService.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions('agencias:update')
  @ApiOperation({ summary: 'Actualizar agencia' })
  @ApiResponse({ status: 200, type: BranchResponseDto })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBranchDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<BranchResponseDto> {
    return this.branchesService.update(id, dto, user.sub, user.email);
  }

  @Delete(':id')
  @RequirePermissions('agencias:delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar lógicamente una agencia' })
  @ApiResponse({ status: 204, description: 'Agencia eliminada' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<void> {
    return this.branchesService.remove(id, user.sub, user.email);
  }
}
