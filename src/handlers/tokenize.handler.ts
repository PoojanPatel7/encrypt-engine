import { Request, Response, NextFunction } from 'express';
import { CryptoEngine } from '../crypto/engine';
import { EnvelopeEncryption } from '../crypto/envelope';
import { KeyGenerator } from '../crypto/key-generator';
import { TokensRepo } from '../storage/tokens.repo';
import { AuditRepo } from '../storage/audit.repo';
import { config } from '../config';
import { tokenizeSchema, detokenizeSchema } from '../middleware/validators';

/**
 * Handles tokenization requests.
 *
 * Tokenization replaces sensitive data with a non-sensitive token.
 * The mapping token → encrypted data is stored in the engine's vault.
 */
export class TokenizeHandler {
  /**
   * POST /api/v1/tokenize
   * Replaces sensitive data with a token.
   */
  static async tokenize(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { plaintext, context, ttlSeconds } = tokenizeSchema.parse(req.body);

      const permissions = JSON.parse(req.apiKey!.permissions);
      if (!permissions.includes('tokenize') && !permissions.includes('encrypt')) {
        res.status(403).json({ success: false, error: 'API key lacks tokenize permission.' });
        return;
      }

      // Generate a unique token ID
      const tokenId = `tok_${KeyGenerator.generateId()}`;

      // Encrypt the plaintext with the project's DEK
      const dek = EnvelopeEncryption.unwrapKey(req.apiKey!.encrypted_dek, config.masterKey);
      const encryptedValue = CryptoEngine.encrypt(plaintext, dek, context);
      dek.fill(0);

      // Calculate expiration
      let expiresAt: string | undefined;
      if (ttlSeconds) {
        const expDate = new Date(Date.now() + ttlSeconds * 1000);
        expiresAt = expDate.toISOString();
      }

      // Store in token vault
      TokensRepo.create({
        tokenId,
        apiKeyId: req.apiKey!.id,
        encryptedValue,
        context,
        expiresAt,
      });

      AuditRepo.log({
        apiKeyId: req.apiKey!.id,
        action: 'tokenize',
        context,
        ipAddress: req.ip,
      });

      res.status(200).json({
        success: true,
        token: tokenId,
        expiresAt: expiresAt || null,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/detokenize
   * Retrieves original data from a token.
   */
  static async detokenize(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token } = detokenizeSchema.parse(req.body);

      const permissions = JSON.parse(req.apiKey!.permissions);
      if (!permissions.includes('detokenize') && !permissions.includes('decrypt')) {
        res.status(403).json({ success: false, error: 'API key lacks detokenize permission.' });
        return;
      }

      // Look up token
      const record = TokensRepo.findById(token);
      if (!record) {
        res.status(404).json({ success: false, error: 'Token not found.' });
        return;
      }

      // Check ownership
      if (record.api_key_id !== req.apiKey!.id) {
        res.status(403).json({ success: false, error: 'Token does not belong to this API key.' });
        return;
      }

      // Check expiration
      if (record.expires_at && new Date(record.expires_at) < new Date()) {
        TokensRepo.delete(token);
        res.status(410).json({ success: false, error: 'Token has expired.' });
        return;
      }

      // Decrypt
      const dek = EnvelopeEncryption.unwrapKey(req.apiKey!.encrypted_dek, config.masterKey);
      const plaintext = CryptoEngine.decrypt(record.encrypted_value, dek, record.context || undefined);
      dek.fill(0);

      AuditRepo.log({
        apiKeyId: req.apiKey!.id,
        action: 'detokenize',
        context: record.context || undefined,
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
}
