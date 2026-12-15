import { randomUUID } from 'node:crypto';
import { NextFunction, Request, Response } from 'express';

/** Petición HTTP con un identificador para correlacionar sus logs. */
export type TracedRequest = Request & { requestId?: string };

/** Asigna un id a cada petición y lo devuelve en la cabecera `X-Request-Id`. */
export function requestIdMiddleware(
  request: TracedRequest,
  response: Response,
  next: NextFunction,
): void {
  request.requestId = randomUUID();
  response.setHeader('X-Request-Id', request.requestId);
  next();
}
