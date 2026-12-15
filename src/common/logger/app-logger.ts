import { ConsoleLogger, LogLevel } from '@nestjs/common';
import { appendFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const LEVELS: LogLevel[] = ['error', 'warn', 'log', 'debug'];

/** Logger de la aplicación: escribe en consola y en un archivo. */
export class AppLogger extends ConsoleLogger {
  /**
   * @param filePath Archivo de salida.
   * @param level Nivel mínimo a registrar (`error`, `warn`, `log`, `debug`).
   */
  constructor(
    private readonly filePath = process.env.LOG_FILE ?? 'logs/app.log',
    level = process.env.LOG_LEVEL ?? 'log',
  ) {
    const index = LEVELS.indexOf(level as LogLevel);
    super({ logLevels: LEVELS.slice(0, (index < 0 ? 2 : index) + 1) });
    mkdirSync(dirname(filePath), { recursive: true });
  }

  log(message: unknown, context?: string): void {
    super.log(message, context ?? this.context);
    this.writeToFile('log', message, context);
  }

  warn(message: unknown, context?: string): void {
    super.warn(message, context ?? this.context);
    this.writeToFile('warn', message, context);
  }

  debug(message: unknown, context?: string): void {
    super.debug(message, context ?? this.context);
    this.writeToFile('debug', message, context);
  }

  error(message: unknown, stack?: string, context?: string): void {
    super.error(message, stack, context ?? this.context);
    this.writeToFile('error', stack ? `${message}\n${stack}` : message, context);
  }

  /** Agrega una línea al archivo de logs si el nivel está habilitado. */
  private writeToFile(level: LogLevel, message: unknown, context?: string): void {
    if (!this.isLevelEnabled(level)) return;
    const text = typeof message === 'string' ? message : JSON.stringify(message);
    const line = `${new Date().toISOString()} ${level.toUpperCase()} [${context ?? this.context ?? 'App'}] ${text}\n`;
    appendFileSync(this.filePath, line);
  }
}
