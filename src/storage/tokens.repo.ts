import { getDatabase } from './database';

export interface TokenRecord {
  token_id: string;
  api_key_id: string;
  encrypted_value: string;
  context: string | null;
  created_at: string;
  expires_at: string | null;
}

/**
 * Repository for Token Vault CRUD operations.
 */
export class TokensRepo {
  /**
   * Store a new token.
   */
  static create(record: {
    tokenId: string;
    apiKeyId: string;
    encryptedValue: string;
    context?: string;
    expiresAt?: string;
  }): void {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO token_vault (token_id, api_key_id, encrypted_value, context, expires_at)
      VALUES (?, ?, ?, ?, ?)
    `);
    stmt.run(
      record.tokenId,
      record.apiKeyId,
      record.encryptedValue,
      record.context || null,
      record.expiresAt || null
    );
  }

  /**
   * Find a token by its ID.
   */
  static findById(tokenId: string): TokenRecord | undefined {
    const db = getDatabase();
    return db.prepare('SELECT * FROM token_vault WHERE token_id = ?').get(tokenId) as TokenRecord | undefined;
  }

  /**
   * Delete a token.
   */
  static delete(tokenId: string): boolean {
    const db = getDatabase();
    const result = db.prepare('DELETE FROM token_vault WHERE token_id = ?').run(tokenId);
    return result.changes > 0;
  }

  /**
   * Delete expired tokens.
   */
  static deleteExpired(): number {
    const db = getDatabase();
    const result = db.prepare(`
      DELETE FROM token_vault WHERE expires_at IS NOT NULL AND expires_at < datetime('now')
    `).run();
    return result.changes;
  }
}
