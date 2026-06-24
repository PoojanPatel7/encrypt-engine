import { Request, Response, NextFunction } from 'express';
import { KeyGenerator } from '../crypto/key-generator';
import { Hasher } from '../crypto/hasher';
import { EnvelopeEncryption } from '../crypto/envelope';
import { ApiKeysRepo } from '../storage/api-keys.repo';
import { AuditRepo } from '../storage/audit.repo';
import { config } from '../config';
import { createApiKeySchema } from '../middleware/validators';
import { logger } from '../utils/logger';

/**
 * Handles admin operations: API key management.
 */
export class AdminHandler {
  /**
   * POST /admin/api-keys
   * Creates a new API key for a project.
   *
   * This is the ONLY time the full API key is returned.
   * After this, only the prefix is stored (hash is stored for verification).
   */
  static async createApiKey(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { projectName, permissions } = createApiKeySchema.parse(req.body);

      // Generate a unique ID
      const id = KeyGenerator.generateId();

      // Generate a new API key
      const { key, prefix } = KeyGenerator.generateApiKey();

      // Hash the API key (bcrypt — irreversible)
      const keyHash = await Hasher.hashApiKey(key);

      // Generate a new DEK for this project
      const dek = KeyGenerator.generateDek();

      // Wrap (encrypt) the DEK with the Master Key
      const encryptedDek = EnvelopeEncryption.wrapKey(dek, config.masterKey);

      // Zero the plaintext DEK from memory immediately
      dek.fill(0);

      // Store in database
      ApiKeysRepo.create({
        id,
        keyPrefix: prefix,
        keyHash,
        projectName,
        encryptedDek,
      });

      logger.info({ id, prefix, projectName }, 'New API key created');

      // Return the full API key — this is the ONLY time it's visible
      res.status(201).json({
        success: true,
        message: 'API key created. Save this key securely — it will not be shown again.',
        data: {
          id,
          apiKey: key,
          prefix,
          projectName,
          permissions: permissions || ['encrypt', 'decrypt'],
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /admin/api-keys
   * Lists all API keys (metadata only).
   */
  static async listApiKeys(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const keys = ApiKeysRepo.listAll();

      res.status(200).json({
        success: true,
        data: keys.map((k) => ({
          id: k.id,
          prefix: k.key_prefix,
          projectName: k.project_name,
          dekVersion: k.dek_version,
          permissions: JSON.parse(k.permissions),
          isActive: !!k.is_active,
          createdAt: k.created_at,
          lastUsedAt: k.last_used_at,
          requestCount: k.request_count,
        })),
        total: keys.length,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /admin/api-keys/:keyId
   * Revokes (deactivates) an API key.
   */
  static async revokeApiKey(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const keyId = req.params.keyId as string;

      const success = ApiKeysRepo.deactivate(keyId);

      if (!success) {
        res.status(404).json({
          success: false,
          error: 'API key not found.',
        });
        return;
      }

      logger.info({ keyId }, 'API key revoked');

      res.status(200).json({
        success: true,
        message: 'API key has been revoked.',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /admin/api-keys/:keyId/unblock
   * Unblocks (reactivates) an API key.
   */
  static async unrevokeApiKey(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const keyId = req.params.keyId as string;

      const success = ApiKeysRepo.activate(keyId);

      if (!success) {
        res.status(404).json({
          success: false,
          error: 'API key not found.',
        });
        return;
      }

      logger.info({ keyId }, 'API key unblocked');

      res.status(200).json({
        success: true,
        message: 'API key has been unblocked.',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /admin/audit-logs
   * Retrieves global audit logs for all API keys.
   */
  static async listAuditLogs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const logs = AuditRepo.getAll(200);

      res.status(200).json({
        success: true,
        data: logs.map(l => ({
          id: l.id,
          apiKeyId: l.api_key_id,
          projectName: l.project_name,
          keyPrefix: l.key_prefix,
          action: l.action,
          context: l.context,
          ipAddress: l.ip_address,
          timestamp: l.timestamp
        })),
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /admin/rotate-key/:keyId
   * Rotates the DEK for an API key.
   * Note: Existing ciphertext encrypted with the old DEK will need re-encryption.
   */
  static async rotateKey(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const keyId = req.params.keyId as string;

      const existing = ApiKeysRepo.findById(keyId);
      if (!existing) {
        res.status(404).json({ success: false, error: 'API key not found.' });
        return;
      }

      // Generate new DEK
      const newDek = KeyGenerator.generateDek();
      const newEncryptedDek = EnvelopeEncryption.wrapKey(newDek, config.masterKey);
      newDek.fill(0);

      const newVersion = existing.dek_version + 1;
      ApiKeysRepo.updateDek(keyId, newEncryptedDek, newVersion);

      logger.info({ keyId, newVersion }, 'DEK rotated');

      res.status(200).json({
        success: true,
        message: `DEK rotated to version ${newVersion}. Re-encrypt existing data if needed.`,
        data: { keyId, dekVersion: newVersion },
      });
    } catch (error) {
      next(error);
    }
  }
}
