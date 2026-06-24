import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { logger } from '../utils/logger';

/**
 * Global error handler middleware.
 * Catches all unhandled errors and returns appropriate responses.
 * NEVER exposes internal error details in production.
 */
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Log the full error internally
  logger.error({
    err,
    method: req.method,
    url: req.url,
    ip: req.ip,
  }, 'Unhandled error');

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: 'Validation error',
      details: err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  // Handle known error types
  if (err.message.includes('Decryption failed')) {
    res.status(400).json({
      success: false,
      error: 'Decryption failed: invalid ciphertext, wrong key, or context mismatch.',
    });
    return;
  }

  if (err.message.includes('Invalid ciphertext format')) {
    res.status(400).json({
      success: false,
      error: 'Invalid ciphertext format.',
    });
    return;
  }

  // Generic server error (don't expose internals in production)
  res.status(500).json({
    success: false,
    error: 'Internal server error.',
  });
}
