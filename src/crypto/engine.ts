import crypto from 'crypto';
import {
  CIPHER_ALGORITHM,
  IV_LENGTH,
  AUTH_TAG_LENGTH,
  formatCiphertext,
  parseCiphertext,
} from '../utils/constants';

/**
 * Core AES-256-GCM Encryption Engine
 *
 * Provides authenticated encryption with associated data (AEAD).
 * Each encryption generates a unique random IV.
 * The auth tag ensures both confidentiality and integrity.
 */
export class CryptoEngine {
  /**
   * Encrypts plaintext using AES-256-GCM.
   *
   * @param plaintext - The string data to encrypt
   * @param key - 32-byte (256-bit) encryption key
   * @param context - Optional AAD (Additional Authenticated Data) to bind ciphertext to a purpose
   * @returns Formatted ciphertext string: EE.v1.aes256gcm.<base64>
   */
  static encrypt(plaintext: string, key: Buffer, context?: string): string {
    // Generate a unique random IV for every encryption operation
    const iv = crypto.randomBytes(IV_LENGTH);

    // Create cipher with AES-256-GCM
    const cipher = crypto.createCipheriv(CIPHER_ALGORITHM, key, iv, {
      authTagLength: AUTH_TAG_LENGTH,
    });

    // Set Additional Authenticated Data if provided
    // This binds the ciphertext to a context (e.g., "users.email")
    // Decryption will fail if a different context is used
    if (context) {
      cipher.setAAD(Buffer.from(context, 'utf-8'));
    }

    // Encrypt the plaintext
    const encrypted = Buffer.concat([
      cipher.update(plaintext, 'utf-8'),
      cipher.final(),
    ]);

    // Get the authentication tag
    const authTag = cipher.getAuthTag();

    // Combine: IV + Ciphertext + AuthTag
    const combined = Buffer.concat([iv, encrypted, authTag]);

    // Return formatted ciphertext string
    return formatCiphertext(combined.toString('base64'));
  }

  /**
   * Decrypts ciphertext using AES-256-GCM.
   *
   * @param ciphertext - Formatted ciphertext string from encrypt()
   * @param key - 32-byte (256-bit) encryption key (must be the same key used for encryption)
   * @param context - Optional AAD (must match what was used during encryption)
   * @returns The original plaintext string
   * @throws Error if decryption fails (wrong key, tampered data, wrong context)
   */
  static decrypt(ciphertext: string, key: Buffer, context?: string): string {
    // Parse the formatted ciphertext
    const { data } = parseCiphertext(ciphertext);

    // Decode the base64 data
    const combined = Buffer.from(data, 'base64');

    // Extract IV, encrypted data, and auth tag
    const iv = combined.subarray(0, IV_LENGTH);
    const authTag = combined.subarray(combined.length - AUTH_TAG_LENGTH);
    const encrypted = combined.subarray(IV_LENGTH, combined.length - AUTH_TAG_LENGTH);

    // Create decipher
    const decipher = crypto.createDecipheriv(CIPHER_ALGORITHM, key, iv, {
      authTagLength: AUTH_TAG_LENGTH,
    });

    // Set the auth tag for verification
    decipher.setAuthTag(authTag);

    // Set AAD if provided (must match encryption)
    if (context) {
      decipher.setAAD(Buffer.from(context, 'utf-8'));
    }

    // Decrypt and return
    try {
      const decrypted = Buffer.concat([
        decipher.update(encrypted),
        decipher.final(),
      ]);
      return decrypted.toString('utf-8');
    } catch (error) {
      throw new Error('Decryption failed: invalid key, tampered data, or context mismatch');
    }
  }
}
