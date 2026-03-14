// src/utils/logger.ts
import winston from 'winston';
import { ENV } from '../config/env.config';

const { combine, timestamp, colorize, printf } = winston.format;

const logFormat = printf(({ level, message, timestamp: ts }) => {
  return `${ts} [${level}]: ${message}`;
});

export const logger = winston.createLogger({
  level: ENV.LOG_LEVEL,
  format: combine(timestamp({ format: 'HH:mm:ss' }), colorize(), logFormat),
  transports: [new winston.transports.Console()],
});

/** Create a child logger scoped to a module or page */
export function createLogger(scope: string) {
  return {
    info: (msg: string) => logger.info(`[${scope}] ${msg}`),
    warn: (msg: string) => logger.warn(`[${scope}] ${msg}`),
    error: (msg: string) => logger.error(`[${scope}] ${msg}`),
    debug: (msg: string) => logger.debug(`[${scope}] ${msg}`),
  };
}
