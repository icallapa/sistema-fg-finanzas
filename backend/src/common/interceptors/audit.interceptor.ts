import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuditService } from '../../modules/administration/audit/services/audit.service';
import { AuditAction } from '../../modules/administration/audit/entities/audit-log.entity';


@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly auditService: AuditService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, ip, user, body } = request;

    // Solo auditamos métodos que modifican datos o el login
    const isAuditMethod = ['POST', 'PUT', 'DELETE', 'PATCH'].includes(method);
    
    // Evitamos auditar campos sensibles como la contraseña
    const sanitizedBody = { ...body };
    if (sanitizedBody.password) sanitizedBody.password = '********';
    if (sanitizedBody.oldPassword) sanitizedBody.oldPassword = '********';
    if (sanitizedBody.newPassword) sanitizedBody.newPassword = '********';

    return next.handle().pipe(
      tap(async () => {
        if (!isAuditMethod || url.includes('/auth/') || url.includes('/sessions') || url.includes('/users') || url.includes('/roles') || url.includes('/permissions')) return;

        let action = AuditAction.ACCESS;
        if (method === 'POST') action = AuditAction.CREATE;
        if (['PUT', 'PATCH'].includes(method)) action = AuditAction.UPDATE;
        if (method === 'DELETE') action = AuditAction.DELETE;
        
        // Caso especial para login satisfactorio
        if (url.includes('auth/login') && method === 'POST') {
          action = AuditAction.LOGIN;
        }

        try {
          await this.auditService.log({
            userId: user?.sub || user?.id,
            userEmail: user?.email,
            action,
            resource: url,
            ipAddress: ip,
            userAgent: request.headers['user-agent'],
            metadata: {
              method,
              body: sanitizedBody,
            },
          });
        } catch (error) {
          console.error('Error al guardar log de auditoría:', error);
        }
      }),
    );
  }
}
