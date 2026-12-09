import {
  Controller,
  Get,
  Param,
  Query,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuditService } from '../services/audit.service';
import { AuditLog, AuditAction } from '../entities/audit-log.entity';
import { PaginationDto } from '../../../../common/dtos/pagination.dto';
import { PaginatedResponseDto } from '../../../../common/dtos/paginated-response.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';

@ApiTags('Audit Logs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('audit')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @RequirePermissions('audit:view')
  @ApiOperation({ summary: 'List all audit logs (paginated)' })
  @ApiResponse({ status: 200, description: 'Paginated list of logs' })
  async findAll(@Query() paginationDto: PaginationDto) {
    return this.auditService.findAll(paginationDto);
  }

  @Get('user/:userId')
  @RequirePermissions('audit:view')
  @ApiOperation({ summary: 'Get audit logs by user' })
  @ApiResponse({ status: 200, description: 'Logs for specific user' })
  async findByUser(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.auditService.findByUser(userId, paginationDto);
  }

  @Get('actions')
  @ApiOperation({ summary: 'Get list of available audit actions' })
  async getActions() {
    return Object.values(AuditAction);
  }
}
