import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthService } from '../services/auth.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import { Setup2FADto, Authenticate2FADto, Resend2FADto } from '../dtos/two-factor.dto';
import { AuthResponseDto } from '../dtos/auth-response.dto';
import type { Request } from 'express';

@ApiTags('Auth / 2FA')
@Controller('auth/2fa')
export class TwoFactorController {
  constructor(private readonly authService: AuthService) {}

  @Get('generate')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Generar secreto y QR para configurar 2FA' })
  async generate(@CurrentUser('sub') userId: string) {
    return this.authService.generate2FASecret(userId);
  }

  @Post('turn-on')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Habilitar 2FA tras verificar el primer código' })
  async turnOn(
    @CurrentUser('sub') userId: string,
    @Body() dto: Setup2FADto,
  ) {
    return this.authService.turnOn2FA(userId, dto.code, dto.secret);
  }

  @Post('turn-off')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Deshabilitar 2FA' })
  async turnOff(@CurrentUser('sub') userId: string) {
    await this.authService.turnOff2FA(userId);
    return { message: '2FA desactivado correctamente' };
  }

  @Post('authenticate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Autenticar usando código 2FA o respaldo tras el login inicial' })
  @ApiResponse({ status: 200, type: AuthResponseDto })
  async authenticate(
    @Body() dto: Authenticate2FADto,
    @Req() req: Request,
  ) {
    const ipAddress = req.ip || req.socket.remoteAddress;
    const userAgent = (req.headers['user-agent'] as string) || '';
    return this.authService.authenticate2FA(dto.tempToken, dto.code, ipAddress, userAgent);
  }

  @Post('resend')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reenviar código de verificación 2FA al correo' })
  @ApiResponse({ status: 200, description: 'Código reenviado exitosamente al correo' })
  async resend(
    @Body() dto: Resend2FADto,
  ) {
    return this.authService.resend2FACode(dto.tempToken);
  }
}
