import { applyDecorators, SetMetadata, UseInterceptors } from '@nestjs/common';
import { AuditInterceptor } from './audit.interceptor';

/** Clave de metadatos que indica la acción auditada. */
export const AUDIT_ACTION_KEY = 'audit:action';

/** Acciones que modifican el catálogo. */
export enum AuditAction {
  Create = 'CREATE',
  Update = 'UPDATE',
  Delete = 'DELETE',
}

/**
 * Punto de corte declarativo: marca un handler para dejar
 * constancia de la modificación que realiza.
 * @param action Tipo de modificación.
 */
export const Audit = (action: AuditAction) =>
  applyDecorators(
    SetMetadata(AUDIT_ACTION_KEY, action),
    UseInterceptors(AuditInterceptor),
  );
