import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

/**
 * Request logging middleware.
 * Logs method, URL, status code, and response time.
 * Sensitive data is redacted by the pino logger configuration.
 */
export function requestLogger(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const start = Date.now();

  // Log after response is sent
  res.on('finish', () => {
    const duration = Date.now() - start;
    const level = res.statusCode >= 400 ? 'warn' : 'info';

    logger[level]({
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      apiKeyPrefix: req.apiKey?.key_prefix || 'none',
    }, `${req.method} ${req.url} ${res.statusCode} ${duration}ms`);
  });

  next();
}
