import bcrypt from 'bcrypt';
import crypto from 'crypto';

const BCRYPT_ROUNDS = 12;

/**
 * Hashing utilities for the Encrypt Engine.
 *
 * - bcrypt: For irreversibly hashing API keys (like password hashing)
 * - HMAC-SHA256: For creating searchable, deterministic hashes of data
 */
export class Hasher {
  /**
   * Hashes an API key using bcrypt.
   * This is a one-way operation — the original API key cannot be recovered.
   *
   * @param apiKey - The plaintext API key
   * @returns The bcrypt hash string
   */
  static async hashApiKey(apiKey: string): Promise<string> {
    return bcrypt.hash(apiKey, BCRYPT_ROUNDS);
  }

  /**
   * Verifies an API key against its bcrypt hash.
   *
   * @param apiKey - The plaintext API key to verify
   * @param hash - The stored bcrypt hash
   * @returns True if the API key matches the hash
   */
  static async verifyApiKey(apiKey: string, hash: string): Promise<boolean> {
    return bcrypt.compare(apiKey, hash);
  }

  /**
   * Creates an HMAC-SHA256 hash of data.
   * This is deterministic — same input + key = same output.
   * Useful for searchable encryption (hash a field to search on it without decrypting).
   *
   * @param data - The data to hash
   * @param key - The HMAC key (typically the project's DEK)
   * @returns Hex-encoded HMAC hash
   */
  static hmacHash(data: string, key: Buffer): string {
    return crypto.createHmac('sha256', key).update(data).digest('hex');
  }
}
