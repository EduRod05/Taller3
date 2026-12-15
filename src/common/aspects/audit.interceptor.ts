import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, tap } from 'rxjs';
import { AUDIT_ACTION_KEY, AuditAction } from './audit.decorator';
import { describeOperation } from './execution-context.util';

/**
 * Aspecto de auditoría (consejo "after returning"): solo se ejecuta si la
 * operación marcada con `@Audit` terminó con éxito.
 */
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Audit');

  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const action = this.reflector.get<AuditAction>(
      AUDIT_ACTION_KEY,
      context.getHandler(),
    );
    const { protocol, requestId, targetId } = describeOperation(context);

    return next.handle().pipe(
      tap((result: { id?: string } | undefined) => {
        const sampleId = result?.id ?? targetId;
        this.logger.log(
          `${action} sample=${sampleId} via ${protocol} req=${requestId}`,
        );
      }),
    );
  }
}
