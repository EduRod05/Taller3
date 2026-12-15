import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { GqlArgumentsHost, GqlContextType } from '@nestjs/graphql';
import { Response } from 'express';
import { TracedRequest } from '../middleware/request-id.middleware';

/**
 * Aspecto de manejo de errores (consejo "after throwing"): registra cada
 * fallo y entrega una respuesta segura, sin exponer detalles internos.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exception');

  catch(exception: unknown, host: ArgumentsHost) {
    const error = this.toHttpException(exception);
    const isGraphql = host.getType<GqlContextType>() === 'graphql';
    const http = host.switchToHttp();
    const request: TracedRequest | undefined = isGraphql
      ? GqlArgumentsHost.create(host).getContext().req
      : http.getRequest<TracedRequest>();
    this.report(exception, error, request?.requestId ?? '-');

    // En GraphQL se devuelve el error y Apollo construye la respuesta.
    if (isGraphql) return error;

    const body = error.getResponse();
    http
      .getResponse<Response>()
      .status(error.getStatus())
      .json({
        ...(typeof body === 'string' ? { message: body } : body),
        statusCode: error.getStatus(),
        path: request?.originalUrl,
        requestId: request?.requestId,
        timestamp: new Date().toISOString(),
      });
  }

  /** Convierte cualquier error en una excepción HTTP. */
  private toHttpException(exception: unknown): HttpException {
    if (exception instanceof HttpException) return exception;

    // Errores del parser de Express (p. ej. JSON mal formado).
    const { status, message } = exception as { status?: number; message: string };
    if (status && status < 500) return new HttpException(message, status);

    return new InternalServerErrorException('Error interno del servidor');
  }

  /** Errores del cliente como advertencia; del servidor con su traza. */
  private report(
    original: unknown,
    error: HttpException,
    requestId: string,
  ): void {
    const detail = `req=${requestId} ${JSON.stringify(error.getResponse())}`;
    if (error.getStatus() < 500) {
      this.logger.warn(`${error.getStatus()} ${detail}`);
      return;
    }
    const stack = original instanceof Error ? original.stack : String(original);
    this.logger.error(detail, stack);
  }
}
