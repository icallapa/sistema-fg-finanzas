import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  ParseUUIDPipe,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { SessionsService } from '../../application/services/sessions.service';
import { SessionResponseDto } from '../../application/dtos/session-response.dto';
import { AdminSessionResponseDto } from '../../application/dtos/admin-session-response.dto';
import { PaginationDto } from '../../../../common/dtos/pagination.dto';
import { PaginatedResponseDto } from '../../../../common/dtos/paginated-response.dto';
import { JwtAuthGuard } from '../../../administration/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../administration/auth/guards/permissions.guard';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../../administration/auth/services/auth.service';

@ApiTags('Sessions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('sessions')
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Get()
  @ApiOperation({ summary: 'List active sessions for current user' })
  @ApiResponse({
    status: 200,
    description: 'Active sessions',
    type: [SessionResponseDto],
  })
  async findMySessions(
    @CurrentUser() user: JwtPayload,
  ): Promise<SessionResponseDto[]> {
    const sessions = await this.sessionsService.findByUser(user.sub);
    return sessions.map((s) => ({
      ...s,
      isCurrent: s.id === user.sessionId,
    })) as unknown as SessionResponseDto[];
  }

  @Post(':id/revoke')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke a specific session' })
  @ApiResponse({ status: 200, description: 'Session revoked' })
  @ApiResponse({ status: 404, description: 'Session not found' })
  @ApiResponse({
    status: 403,
    description: 'Cannot revoke another user session',
  })
  async revokeSession(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<{ message: string }> {
    await this.sessionsService.revokeSession(id, user.sub);
    return { message: 'Session revoked successfully' };
  }

  @Post('revoke-all')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke all sessions for current user' })
  @ApiResponse({ status: 200, description: 'All sessions revoked' })
  async revokeAllMySessions(
    @CurrentUser() user: JwtPayload,
  ): Promise<{ message: string }> {
    await this.sessionsService.revokeAllSessions(user.sub);
    return { message: 'All sessions revoked successfully' };
  }

  @Get('admin')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('sesiones:view')
  @ApiOperation({ summary: 'Admin: listar todas las sesiones activas del sistema' })
  async findAllActiveAdmin(
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginatedResponseDto<AdminSessionResponseDto>> {
    return this.sessionsService.findAllActiveAdmin(paginationDto);
  }

  @Post('admin/session/:id/revoke')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('sesiones:revoke')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Admin: expulsar/revocar una sesión específica' })
  async adminRevokeSession(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<{ message: string }> {
    await this.sessionsService.adminRevokeSession(id, user.sub);
    return { message: 'Sesión revocada correctamente' };
  }

  @Post('admin/:userId/revoke-all')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('sesiones:revoke')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Admin: revoke all sessions for a user' })
  @ApiResponse({ status: 200, description: 'All sessions revoked for user' })
  async adminRevokeAllSessions(
    @Param('userId', ParseUUIDPipe) userId: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<{ message: string }> {
    await this.sessionsService.adminRevokeAllSessions(userId, user.sub);
    return { message: 'All sessions revoked for user' };
  }
}

