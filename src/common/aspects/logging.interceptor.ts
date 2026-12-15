import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { describeOperation } from './execution-context.util';

/**
 * Aspecto global de trazabilidad (consejo "around"): registra el inicio,
 * el final y la duración de cada operación REST o GraphQL.
 * Los fallos los registra {@link AllExceptionsFilter}.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Operation');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const { protocol, operation, requestId } = describeOperation(context);
    const label = `${protocol} ${operation} req=${requestId}`;
    const startedAt = Date.now();

    this.logger.log(`Inicio ${label}`);
    return next
      .handle()
      .pipe(
        tap(() =>
          this.logger.log(`Fin ${label} (${Date.now() - startedAt} ms)`),
        ),
      );
  }
}
