import rateLimit from 'express-rate-limit';
import { config } from '../config';

/**
 * Rate limiter for API endpoints.
 * Prevents brute-force attacks and abuse.
 */
export const apiRateLimiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many requests. Please try again later.',
  },
  keyGenerator: (req) => {
    // Rate limit by API key if present, otherwise by IP
    return (req.headers['x-api-key'] as string) || req.ip || 'unknown';
  },
});

/**
 * Stricter rate limiter for admin endpoints.
 */
export const adminRateLimiter = rateLimit({
  windowMs: 60000, // 1 minute
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many admin requests. Please try again later.',
  },
});
