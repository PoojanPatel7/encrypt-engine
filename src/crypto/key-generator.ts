import crypto from 'crypto';
import { DEK_LENGTH, API_KEY_PREFIX, API_KEY_LENGTH } from '../utils/constants';

/**
 * Secure Key Generator
 *
 * Generates cryptographically secure API keys and Data Encryption Keys.
 * All randomness comes from crypto.randomBytes() (CSPRNG).
 */
export class KeyGenerator {
  /**
   * Generates a new Data Encryption Key (DEK).
   * This is a 256-bit (32 byte) random key used for AES-256-GCM.
   *
   * @returns A 32-byte Buffer containing the DEK
   */
  static generateDek(): Buffer {
    return crypto.randomBytes(DEK_LENGTH);
  }

  /**
   * Generates a new API key for a project.
   * Format: ee_<random-hex-string>
   *
   * @returns Object with the full key, its prefix (first 8 chars after ee_), and the key ID
   */
  static generateApiKey(): { key: string; prefix: string } {
    const randomPart = crypto.randomBytes(API_KEY_LENGTH).toString('hex');
    const key = `${API_KEY_PREFIX}${randomPart}`;
    const prefix = key.substring(0, API_KEY_PREFIX.length + 8); // ee_ + first 8 hex chars
    return { key, prefix };
  }

  /**
   * Generates a cryptographically random UUID v4.
   */
  static generateId(): string {
    return crypto.randomUUID();
  }
}
