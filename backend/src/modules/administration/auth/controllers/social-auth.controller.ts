import { Controller, Get, UseGuards, Req, Res } from '@nestjs/common';
import type { Response, Request } from 'express';
import { GoogleAuthGuard } from '../guards/google-auth.guard';
import { AuthService } from '../services/auth.service';
import { ConfigService } from '@nestjs/config';

@Controller('auth/google')
export class SocialAuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  @UseGuards(GoogleAuthGuard)
  async googleAuth(@Req() _req: Request) {
    // Inicia el flujo de Google
  }

  @Get('callback')
  @UseGuards(GoogleAuthGuard)
  async googleAuthRedirect(@Req() req: Request, @Res() res: Response) {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL') || 'http://localhost:9000';
    
    try {
      const ipAddress = req.ip || req.socket.remoteAddress || '';
      const userAgent = (req.headers['user-agent'] as string) || '';
      
      const authResponse = await this.authService.validateGoogleUser(
        req.user,
        ipAddress,
        userAgent,
      );

      // Redirigir al frontend con los tokens (adaptado a history mode del router)
      const queryParams = new URLSearchParams();
      queryParams.append('accessToken', authResponse.accessToken || '');
      queryParams.append('refreshToken', authResponse.refreshToken || '');
      queryParams.append('user', JSON.stringify(authResponse.user));
      
      const redirectUrl = `${frontendUrl}/login?${queryParams.toString()}`;
      return res.redirect(redirectUrl);
    } catch (error: any) {
      // Si falla (p.ej. usuario no registrado), redirigir con error
      const message = error.response?.message || 'Error en la autenticación social';
      const queryParams = new URLSearchParams();
      queryParams.append('error', message);
      
      const redirectUrl = `${frontendUrl}/login?${queryParams.toString()}`;
      return res.redirect(redirectUrl);
    }
  }
}
