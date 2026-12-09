import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SKIP_FORCE_PASSWORD_CHECK_KEY } from '../../../../common/decorators/skip-force-password-check.decorator';
import { JwtPayload } from '../services/auth.service';

@Injectable()
export class ForcePasswordGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const skipCheck = this.reflector.getAllAndOverride<boolean>(
      SKIP_FORCE_PASSWORD_CHECK_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (skipCheck) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user as JwtPayload;

    if (user && user.forcePasswordChange) {
      throw new ForbiddenException('Debe cambiar su contraseña para continuar');
    }

    return true;
  }
}
