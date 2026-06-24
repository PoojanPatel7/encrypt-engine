import { Request, Response, NextFunction } from 'express';
import { config } from '../config';
import crypto from 'crypto';

/**
 * Middleware to authenticate admin requests.
 * Uses a constant-time comparison to prevent timing attacks.
 */
export function adminAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const adminSecret = req.headers['x-admin-secret'] as string;

  if (!adminSecret) {
    res.status(401).json({
      success: false,
      error: 'Missing admin secret. Include X-Admin-Secret header.',
    });
    return;
  }

  // Constant-time comparison to prevent timing attacks
  const expected = Buffer.from(config.adminSecret, 'utf-8');
  const provided = Buffer.from(adminSecret, 'utf-8');

  if (expected.length !== provided.length || !crypto.timingSafeEqual(expected, provided)) {
    res.status(403).json({
      success: false,
      error: 'Invalid admin secret.',
    });
    return;
  }

  next();
}
