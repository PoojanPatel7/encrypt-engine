import { Request, Response, NextFunction } from 'express';
import { CryptoEngine } from '../crypto/engine';
import { EnvelopeEncryption } from '../crypto/envelope';
import { Hasher } from '../crypto/hasher';
import { AuditRepo } from '../storage/audit.repo';
import { config } from '../config';
import {
  encryptSchema,
  decryptSchema,
  batchEncryptSchema,
  batchDecryptSchema,
  hashSchema,
} from '../middleware/validators';

/**
 * Handles encryption and decryption requests.
 *
 * Flow:
 * 1. Validate input using Zod
 * 2. Unwrap the project's DEK using the Master Key (Envelope Encryption)
 * 3. Encrypt/decrypt data using AES-256-GCM with the DEK
 * 4. Zero the DEK from memory
 * 5. Return result
 */
export class EncryptHandler {
  /**
   * POST /api/v1/encrypt
   */
  static async encrypt(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Validate input
      const { plaintext, context } = encryptSchema.parse(req.body);

      // Check permission
      const permissions = JSON.parse(req.apiKey!.permissions);
      if (!permissions.includes('encrypt')) {
        res.status(403).json({ success: false, error: 'API key lacks encrypt permission.' });
        return;
      }

      // Unwrap the DEK using the Master Key
      const dek = EnvelopeEncryption.unwrapKey(req.apiKey!.encrypted_dek, config.masterKey);

      // Encrypt the data
      const ciphertext = CryptoEngine.encrypt(plaintext, dek, context);

      // Zero the DEK from memory
      dek.fill(0);

      // Audit log
      AuditRepo.log({
        apiKeyId: req.apiKey!.id,
        action: 'encrypt',
        context,
        ipAddress: req.ip,
      });

      res.status(200).json({
        success: true,
        ciphertext,
        context: context || null,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/decrypt
   */
  static async decrypt(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Validate input
      const { ciphertext, context } = decryptSchema.parse(req.body);

      // Check permission
      const permissions = JSON.parse(req.apiKey!.permissions);
      if (!permissions.includes('decrypt')) {
        res.status(403).json({ success: false, error: 'API key lacks decrypt permission.' });
        return;
      }

      // Unwrap the DEK
      const dek = EnvelopeEncryption.unwrapKey(req.apiKey!.encrypted_dek, config.masterKey);

      // Decrypt the data
      const plaintext = CryptoEngine.decrypt(ciphertext, dek, context);

      // Zero the DEK from memory
      dek.fill(0);

      // Audit log
      AuditRepo.log({
        apiKeyId: req.apiKey!.id,
        action: 'decrypt',
        context,
        ipAddress: req.ip,
      });

      res.status(200).json({
        success: true,
        plaintext,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/encrypt/batch
   */
  static async batchEncrypt(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { items } = batchEncryptSchema.parse(req.body);

      const permissions = JSON.parse(req.apiKey!.permissions);
      if (!permissions.includes('encrypt')) {
        res.status(403).json({ success: false, error: 'API key lacks encrypt permission.' });
        return;
      }

      const dek = EnvelopeEncryption.unwrapKey(req.apiKey!.encrypted_dek, config.masterKey);

      const results = items.map((item) => ({
        field: item.field,
        ciphertext: CryptoEngine.encrypt(item.plaintext, dek, item.context),
      }));

      dek.fill(0);

      AuditRepo.log({
        apiKeyId: req.apiKey!.id,
        action: 'batch_encrypt',
        context: `${items.length} items`,
        ipAddress: req.ip,
      });

      res.status(200).json({
        success: true,
        items: results,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/decrypt/batch
   */
  static async batchDecrypt(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { items } = batchDecryptSchema.parse(req.body);

      const permissions = JSON.parse(req.apiKey!.permissions);
      if (!permissions.includes('decrypt')) {
        res.status(403).json({ success: false, error: 'API key lacks decrypt permission.' });
        return;
      }

      const dek = EnvelopeEncryption.unwrapKey(req.apiKey!.encrypted_dek, config.masterKey);

      const results = items.map((item) => {
        try {
          return {
            field: item.field,
            plaintext: CryptoEngine.decrypt(item.ciphertext, dek, item.context),
            success: true,
          };
        } catch {
          return {
            field: item.field,
            plaintext: null,
            success: false,
            error: 'Decryption failed for this field',
          };
        }
      });

      dek.fill(0);

      AuditRepo.log({
        apiKeyId: req.apiKey!.id,
        action: 'batch_decrypt',
        context: `${items.length} items`,
        ipAddress: req.ip,
      });

      res.status(200).json({
        success: true,
        items: results,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/hash
   * Creates a deterministic HMAC hash for searchable encryption.
   */
  static async hash(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { data } = hashSchema.parse(req.body);

      const permissions = JSON.parse(req.apiKey!.permissions);
      if (!permissions.includes('hash') && !permissions.includes('encrypt')) {
        res.status(403).json({ success: false, error: 'API key lacks hash permission.' });
        return;
      }

      const dek = EnvelopeEncryption.unwrapKey(req.apiKey!.encrypted_dek, config.masterKey);
      const hash = Hasher.hmacHash(data, dek);
      dek.fill(0);

      AuditRepo.log({
        apiKeyId: req.apiKey!.id,
        action: 'hash',
        ipAddress: req.ip,
      });

      res.status(200).json({
        success: true,
        hash,
      });
    } catch (error) {
      next(error);
    }
  }
}
