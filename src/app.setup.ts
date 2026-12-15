import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'node:path';
import { requestIdMiddleware } from './common/middleware/request-id.middleware';

/**
 * Configuración HTTP compartida por el servidor y las pruebas.
 * @param app Aplicación Nest ya creada.
 */
export function configureApp(app: NestExpressApplication): void {
  app.use(requestIdMiddleware);
  app.useStaticAssets(join(__dirname, '..', 'public'));
}
