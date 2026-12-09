import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  UseGuards,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { AuthService } from '../services/auth.service';
import type { JwtPayload } from '../services/auth.service';
import { LoginDto } from '../dtos/login.dto';
import { RefreshTokenDto } from '../dtos/refresh-token.dto';
import { ForceChangePasswordDto } from '../dtos/force-change-password.dto';
import { AuthResponseDto } from '../dtos/auth-response.dto';
import { ForgotPasswordDto } from '../dtos/forgot-password.dto';
import { ResetPasswordDto } from '../dtos/reset-password.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import { SkipForcePasswordCheck } from '../../../../common/decorators/skip-force-password-check.decorator';
import { UsersService } from '../../users/services/users.service';

import { ChangePasswordDto } from '../dtos/change-password.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  @Post('login')
  @SkipForcePasswordCheck()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login with email and password' })
  @ApiResponse({
    status: 200,
    description: 'Login successful',
    type: AuthResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  @ApiResponse({ status: 403, description: 'Account deactivated' })
  async login(
    @Body() loginDto: LoginDto,
    @Req() req: Request,
  ): Promise<AuthResponseDto> {
    const ipAddress = req.ip || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];
    return this.authService.login(loginDto, ipAddress, userAgent);
  }

  @Post('refresh')
  @SkipForcePasswordCheck()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({
    status: 200,
    description: 'Tokens refreshed',
    type: AuthResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Invalid refresh token' })
  async refresh(
    @Body() refreshTokenDto: RefreshTokenDto,
    @Req() req: Request,
  ): Promise<AuthResponseDto> {
    const ipAddress = req.ip || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];
    return this.authService.refreshToken(
      refreshTokenDto.refreshToken,
      ipAddress,
      userAgent,
    );
  }

  @Post('logout')
  @SkipForcePasswordCheck()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Logout and invalidate session' })
  @ApiResponse({ status: 200, description: 'Logged out successfully' })
  async logout(@CurrentUser() user: JwtPayload): Promise<{ message: string }> {
    await this.authService.logout(user.sessionId);
    return { message: 'Logged out successfully' };
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'User profile' })
  async getProfile(@CurrentUser('sub') userId: string) {
    const user =
      await this.usersService.findByIdWithRolesAndPermissions(userId);

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    const roles = user.roles?.map((r: any) => ({ id: r.id, name: r.name })) || [];
    const permissions = [
      ...new Set(
        user.roles?.flatMap((r: any) => r.permissions?.map((p: any) => p.name) || []) ||
          [],
      ),
    ];

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      roles,
      permissions,
      forcePasswordChange: user.forcePasswordChange,
      avatarUrl: user.avatarUrl,
      isTwoFactorEnabled: user.isTwoFactorEnabled,
      passwordUpdatedAt: user.passwordUpdatedAt,
    };
  }

  @Post('change-password')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Change password from user profile' })
  @ApiResponse({ status: 200, description: 'Password changed successfully' })
  @ApiResponse({ status: 401, description: 'Invalid current password' })
  async changePassword(
    @CurrentUser('sub') userId: string,
    @Body() dto: ChangePasswordDto,
    @Req() req: Request,
  ): Promise<{ message: string }> {
    const ipAddress = req.ip || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];
    await this.authService.changePassword(
      userId,
      dto.currentPassword,
      dto.newPassword,
      ipAddress,
      userAgent,
    );
    return { message: 'Contraseña actualizada correctamente.' };
  }

  @Post('force-change-password')
  @SkipForcePasswordCheck()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Change password (forced by admin or policy)' })
  @ApiResponse({
    status: 200,
    description: 'Password changed successfully',
    type: AuthResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async forceChangePassword(
    @CurrentUser('sub') userId: string,
    @Body() dto: ForceChangePasswordDto,
    @Req() req: Request,
  ): Promise<AuthResponseDto> {
    const ipAddress = req.ip || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];
    return this.authService.forceChangePassword(
      userId,
      dto.newPassword,
      ipAddress,
      userAgent,
    );
  }

  @Post('forgot-password')
  @SkipForcePasswordCheck()
  @Throttle({ default: { limit: 3, ttl: 60000 } }) // Muy restrictivo por seguridad
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request password recovery email' })
  @ApiResponse({ status: 200, description: 'If user exists, recovery instructions sent' })
  async forgotPassword(
    @Body() forgotPasswordDto: ForgotPasswordDto,
    @Req() req: Request,
  ): Promise<{ message: string }> {
    const ipAddress = req.ip || req.socket.remoteAddress;
    const userAgent = (req.headers['user-agent'] as string) || '';
    await this.authService.forgotPassword(forgotPasswordDto, ipAddress, userAgent);
    return { message: 'Si el correo está registrado, recibirás instrucciones brevemente.' };
  }

  @Post('reset-password')
  @SkipForcePasswordCheck()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset password using token' })
  @ApiResponse({ status: 200, description: 'Password reset successful' })
  @ApiResponse({ status: 401, description: 'Invalid or expired token' })
  async resetPassword(
    @Body() resetPasswordDto: ResetPasswordDto,
    @Req() req: Request,
  ): Promise<{ message: string }> {
    const ipAddress = req.ip || req.socket.remoteAddress;
    const userAgent = (req.headers['user-agent'] as string) || '';
    await this.authService.resetPassword(resetPasswordDto, ipAddress, userAgent);
    return { message: 'Contraseña actualizada correctamente.' };
  }

  @Post('qr/generate-session')
  @SkipForcePasswordCheck()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate a new QR login session token' })
  @ApiResponse({ status: 200, description: 'Session QR token generated' })
  async generateQrSession(): Promise<{ token: string }> {
    return this.authService.generateQrSession();
  }

  @Get('qr/status/:token')
  @SkipForcePasswordCheck()
  @ApiOperation({ summary: 'Check status of a QR login session' })
  @ApiResponse({ status: 200, description: 'Current status or final JWT session tokens' })
  async checkQrStatus(
    @Param('token') token: string,
    @Req() req: Request,
  ): Promise<any> {
    const ipAddress = req.ip || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];
    return this.authService.checkQrSessionStatus(token, ipAddress, userAgent);
  }

  @Post('qr/authorize')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Authorize a QR session' })
  @ApiResponse({ status: 200, description: 'QR session authorized successfully' })
  async authorizeQr(
    @Body('token') token: string,
    @CurrentUser('sub') userId: string,
  ): Promise<{ success: boolean }> {
    return this.authService.authorizeQrSession(token, userId);
  }
}
