import { ExecutionContext } from '@nestjs/common';
import { GqlContextType, GqlExecutionContext } from '@nestjs/graphql';
import { TracedRequest } from '../middleware/request-id.middleware';

/** Información de la operación en curso, común a REST y GraphQL. */
export interface OperationInfo {
  protocol: 'REST' | 'GraphQL';
  operation: string;
  requestId: string;
  /** Id de la muestra recibido por el cliente, si lo hay. */
  targetId?: string;
}

/**
 * Punto de unión entre los aspectos y el protocolo: extrae los datos
 * de la petición sin que cada aspecto distinga entre REST y GraphQL.
 */
export function describeOperation(context: ExecutionContext): OperationInfo {
  if (context.getType<GqlContextType>() === 'graphql') {
    const gql = GqlExecutionContext.create(context);
    const info = gql.getInfo();
    return {
      protocol: 'GraphQL',
      operation: `${info.parentType.name}.${info.fieldName}`,
      requestId: gql.getContext().req?.requestId ?? '-',
      targetId: gql.getArgs().id,
    };
  }

  const request = context.switchToHttp().getRequest<TracedRequest>();
  return {
    protocol: 'REST',
    operation: `${request.method} ${request.originalUrl}`,
    requestId: request.requestId ?? '-',
    targetId: request.params?.id as string | undefined,
  };
}
