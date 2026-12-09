import {
  Controller,
  Get,
  Post,
  Param,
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
import { JwtAuthGuard } from '../../../administration/auth/guards/jwt-auth.guard';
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

  @Post('admin/:userId/revoke-all')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Admin: revoke all sessions for a user' })
  @ApiResponse({ status: 200, description: 'All sessions revoked for user' })
  async adminRevokeAllSessions(
    @Param('userId', ParseUUIDPipe) userId: string,
  ): Promise<{ message: string }> {
    await this.sessionsService.adminRevokeAllSessions(userId);
    return { message: 'All sessions revoked for user' };
  }
}

