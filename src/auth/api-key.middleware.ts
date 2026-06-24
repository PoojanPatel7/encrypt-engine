import { Request, Response, NextFunction } from 'express';
import { ApiKeysRepo, ApiKeyRecord } from '../storage/api-keys.repo';
import { Hasher } from '../crypto/hasher';
import { API_KEY_PREFIX } from '../utils/constants';
import { logger } from '../utils/logger';

// Extend Express Request to include authenticated API key info
declare global {
  namespace Express {
    interface Request {
      apiKey?: ApiKeyRecord;
    }
  }
}

/**
 * Middleware to authenticate requests using API keys.
 *
 * Extracts the API key from the X-API-Key header,
 * looks it up by prefix for a fast DB query,
 * then verifies using bcrypt.
 */
export async function apiKeyAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const apiKey = req.headers['x-api-key'] as string;

    if (!apiKey) {
      res.status(401).json({
        success: false,
        error: 'Missing API key. Include X-API-Key header.',
      });
      return;
    }

    // Validate prefix format
    if (!apiKey.startsWith(API_KEY_PREFIX)) {
      res.status(401).json({
        success: false,
        error: 'Invalid API key format.',
      });
      return;
    }

    // Extract prefix for fast DB lookup
    const prefix = apiKey.substring(0, API_KEY_PREFIX.length + 8);
    const candidates = ApiKeysRepo.findByPrefix(prefix);

    if (candidates.length === 0) {
      res.status(401).json({
        success: false,
        error: 'Invalid API key.',
      });
      return;
    }

    // Verify against bcrypt hash
    let matchedKey: ApiKeyRecord | null = null;
    for (const candidate of candidates) {
      const isValid = await Hasher.verifyApiKey(apiKey, candidate.key_hash);
      if (isValid) {
        matchedKey = candidate;
        break;
      }
    }

    if (!matchedKey) {
      res.status(401).json({
        success: false,
        error: 'Invalid API key.',
      });
      return;
    }

    // Check if the key is active
    if (!matchedKey.is_active) {
      res.status(403).json({
        success: false,
        error: 'API key has been revoked.',
      });
      return;
    }

    // Record usage (fire-and-forget, don't block the request)
    try {
      ApiKeysRepo.recordUsage(matchedKey.id);
    } catch (err) {
      logger.warn({ err }, 'Failed to record API key usage');
    }

    // Attach the matched key record to the request
    req.apiKey = matchedKey;
    next();
  } catch (error) {
    logger.error({ error }, 'API key authentication error');
    res.status(500).json({
      success: false,
      error: 'Authentication error.',
    });
  }
}
