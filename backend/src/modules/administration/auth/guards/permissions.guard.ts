import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PERMISSIONS_KEY } from '../../../../common/decorators/require-permissions.decorator';
import { User } from '../../users/entities/user.entity';
import { JwtPayload } from '../services/auth.service';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const jwtPayload = request.user as JwtPayload;

    if (!jwtPayload?.sub) {
      throw new ForbiddenException('No hay usuario en la petición');
    }

    const user = await this.userRepository.findOne({
      where: { id: jwtPayload.sub },
      relations: ['roles', 'roles.permissions'],
    });

    if (!user) {
      throw new ForbiddenException('Usuario no encontrado');
    }

    const userPermissions = new Set(
      user.roles.flatMap((role: any) =>
        role.permissions.map((permission: any) => permission.name),
      ),
    );


    const hasPermission = requiredPermissions.some((permission) =>
      userPermissions.has(permission),
    );

    if (!hasPermission) {
      throw new ForbiddenException('Permisos insuficientes');
    }

    return true;
  }
}
