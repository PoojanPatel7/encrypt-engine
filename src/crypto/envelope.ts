import crypto from 'crypto';
import { CIPHER_ALGORITHM, IV_LENGTH, AUTH_TAG_LENGTH } from '../utils/constants';

/**
 * Envelope Encryption Module
 *
 * Wraps (encrypts) and unwraps (decrypts) Data Encryption Keys (DEKs)
 * using the Master Key (KEK - Key Encryption Key).
 *
 * This is the core of the security model:
 * - DEKs are never stored in plaintext
 * - The Master Key never touches the database
 * - Even if the database is leaked, DEKs remain encrypted
 */
export class EnvelopeEncryption {
  /**
   * Wraps (encrypts) a DEK using the Master Key.
   * The encrypted DEK is safe to store in the database.
   *
   * @param dek - The plaintext Data Encryption Key to wrap
   * @param masterKey - The Master Key (KEK) - must be 32 bytes
   * @returns Base64-encoded encrypted DEK (IV + ciphertext + authTag)
   */
  static wrapKey(dek: Buffer, masterKey: Buffer): string {
    const iv = crypto.randomBytes(IV_LENGTH);

    const cipher = crypto.createCipheriv(CIPHER_ALGORITHM, masterKey, iv, {
      authTagLength: AUTH_TAG_LENGTH,
    });

    // Use 'dek-wrap' as AAD to ensure this ciphertext can only be used for key unwrapping
    cipher.setAAD(Buffer.from('dek-wrap', 'utf-8'));

    const encrypted = Buffer.concat([cipher.update(dek), cipher.final()]);
    const authTag = cipher.getAuthTag();

    // Combine: IV + encrypted DEK + auth tag
    const combined = Buffer.concat([iv, encrypted, authTag]);
    return combined.toString('base64');
  }

  /**
   * Unwraps (decrypts) an encrypted DEK using the Master Key.
   *
   * @param encryptedDek - Base64-encoded encrypted DEK from wrapKey()
   * @param masterKey - The Master Key (KEK) - must be 32 bytes
   * @returns The plaintext DEK as a Buffer
   * @throws Error if unwrapping fails (wrong master key or tampered data)
   */
  static unwrapKey(encryptedDek: string, masterKey: Buffer): Buffer {
    const combined = Buffer.from(encryptedDek, 'base64');

    const iv = combined.subarray(0, IV_LENGTH);
    const authTag = combined.subarray(combined.length - AUTH_TAG_LENGTH);
    const encrypted = combined.subarray(IV_LENGTH, combined.length - AUTH_TAG_LENGTH);

    const decipher = crypto.createDecipheriv(CIPHER_ALGORITHM, masterKey, iv, {
      authTagLength: AUTH_TAG_LENGTH,
    });

    decipher.setAuthTag(authTag);
    decipher.setAAD(Buffer.from('dek-wrap', 'utf-8'));

    try {
      const dek = Buffer.concat([decipher.update(encrypted), decipher.final()]);
      return dek;
    } catch (error) {
      throw new Error('Failed to unwrap DEK: invalid master key or tampered data');
    }
  }
}
