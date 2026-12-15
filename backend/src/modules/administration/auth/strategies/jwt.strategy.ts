import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import {
  AuthService,
  JwtPayload,
} from '../services/auth.service';
import { UsersService } from '../../users/services/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    configService: ConfigService,
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: JwtPayload): Promise<JwtPayload> {
    const isValid = await this.authService.validateSession(payload.sessionId);

    if (!isValid) {
      throw new UnauthorizedException('La sesión ha sido revocada o expiro');
    }

    const user = await this.usersService.findByIdWithRolesAndPermissions(
      payload.sub,
    );
    if (!user || !user.isActive || user.isLocked) {
      throw new UnauthorizedException('Usuario no válido, desactivado o bloqueado');
    }

    return {
      ...payload,
      forcePasswordChange: user.forcePasswordChange,
    };
  }
}
