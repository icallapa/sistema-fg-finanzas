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
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  BusinessDayCheckResult,
  HolidaysService,
} from '../../application/services/holidays.service';
import { CreateHolidayDto } from '../../application/dtos/create-holiday.dto';
import { UpdateHolidayDto } from '../../application/dtos/update-holiday.dto';
import { HolidayResponseDto } from '../../application/dtos/holiday-response.dto';
import { PaginationDto } from '../../../../../common/dtos/pagination.dto';
import { PaginatedResponseDto } from '../../../../../common/dtos/paginated-response.dto';
import { JwtAuthGuard } from '../../../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../auth/guards/permissions.guard';
import { RequirePermissions } from '../../../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../../auth/services/auth.service';

@ApiTags('Holidays')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('holidays')
export class HolidaysController {
  constructor(private readonly holidaysService: HolidaysService) {}

  @Post()
  @RequirePermissions('feriados:create')
  @ApiOperation({ summary: 'Registrar un nuevo feriado' })
  @ApiResponse({ status: 201, type: HolidayResponseDto })
  async create(
    @Body() dto: CreateHolidayDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<HolidayResponseDto> {
    return this.holidaysService.create(dto, user.sub, user.email);
  }

  @Get('check-business-day')
  @ApiOperation({ summary: 'Verificar si una fecha es día hábil y obtener el siguiente día hábil' })
  @ApiQuery({ name: 'date', example: '2026-08-06', required: true })
  @ApiQuery({ name: 'branchId', required: false })
  async checkBusinessDay(
    @Query('date') date: string,
    @Query('branchId') branchId?: string,
  ): Promise<BusinessDayCheckResult> {
    return this.holidaysService.checkBusinessDay(date, branchId);
  }

  @Get()
  @RequirePermissions('feriados:view')
  @ApiOperation({ summary: 'Listar feriados paginados' })
  async findAll(
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<HolidayResponseDto>> {
    return this.holidaysService.findAll(paginationDto);
  }

  @Get(':id')
  @RequirePermissions('feriados:view')
  @ApiOperation({ summary: 'Obtener feriado por ID' })
  @ApiResponse({ status: 200, type: HolidayResponseDto })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<HolidayResponseDto> {
    return this.holidaysService.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions('feriados:update')
  @ApiOperation({ summary: 'Actualizar feriado' })
  @ApiResponse({ status: 200, type: HolidayResponseDto })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateHolidayDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<HolidayResponseDto> {
    return this.holidaysService.update(id, dto, user.sub, user.email);
  }

  @Delete(':id')
  @RequirePermissions('feriados:delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar lógicamente un feriado' })
  @ApiResponse({ status: 204, description: 'Feriado eliminado' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<void> {
    return this.holidaysService.remove(id, user.sub, user.email);
  }
}
