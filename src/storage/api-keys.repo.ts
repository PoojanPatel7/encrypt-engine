import { getDatabase } from './database';

export interface ApiKeyRecord {
  id: string;
  key_prefix: string;
  key_hash: string;
  project_name: string;
  encrypted_dek: string;
  dek_version: number;
  permissions: string;
  is_active: number;
  created_at: string;
  last_used_at: string | null;
  request_count: number;
}

/**
 * Repository for API Key CRUD operations.
 * All database access for the api_keys table goes through here.
 */
export class ApiKeysRepo {
  /**
   * Create a new API key record.
   */
  static create(record: {
    id: string;
    keyPrefix: string;
    keyHash: string;
    projectName: string;
    encryptedDek: string;
  }): void {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO api_keys (id, key_prefix, key_hash, project_name, encrypted_dek)
      VALUES (?, ?, ?, ?, ?)
    `);
    stmt.run(record.id, record.keyPrefix, record.keyHash, record.projectName, record.encryptedDek);
  }

  /**
   * Find an API key record by ID.
   */
  static findById(id: string): ApiKeyRecord | undefined {
    const db = getDatabase();
    return db.prepare('SELECT * FROM api_keys WHERE id = ?').get(id) as ApiKeyRecord | undefined;
  }

  /**
   * Find all active API key records.
   * Used during API key validation — we check bcrypt hash against each.
   */
  static findAllActive(): ApiKeyRecord[] {
    const db = getDatabase();
    return db.prepare('SELECT * FROM api_keys WHERE is_active = 1').all() as ApiKeyRecord[];
  }

  /**
   * Find API key records by prefix for fast lookup.
   * The prefix is the first few chars of the API key.
   */
  static findByPrefix(prefix: string): ApiKeyRecord[] {
    const db = getDatabase();
    return db.prepare('SELECT * FROM api_keys WHERE key_prefix = ? AND is_active = 1').all(prefix) as ApiKeyRecord[];
  }

  /**
   * List all API keys (metadata only — no hashes or DEKs).
   */
  static listAll(): Array<{
    id: string;
    key_prefix: string;
    project_name: string;
    dek_version: number;
    permissions: string;
    is_active: number;
    created_at: string;
    last_used_at: string | null;
    request_count: number;
  }> {
    const db = getDatabase();
    return db.prepare(`
      SELECT id, key_prefix, project_name, dek_version, permissions,
             is_active, created_at, last_used_at, request_count
      FROM api_keys
      ORDER BY created_at DESC
    `).all() as any[];
  }

  /**
   * Deactivate (soft-delete / block) an API key.
   */
  static deactivate(id: string): boolean {
    const db = getDatabase();
    const result = db.prepare('UPDATE api_keys SET is_active = 0 WHERE id = ?').run(id);
    return result.changes > 0;
  }

  /**
   * Activate (unblock) an API key.
   */
  static activate(id: string): boolean {
    const db = getDatabase();
    const result = db.prepare('UPDATE api_keys SET is_active = 1 WHERE id = ?').run(id);
    return result.changes > 0;
  }

  /**
   * Update the last used timestamp and increment request count.
   */
  static recordUsage(id: string): void {
    const db = getDatabase();
    db.prepare(`
      UPDATE api_keys
      SET last_used_at = datetime('now'), request_count = request_count + 1
      WHERE id = ?
    `).run(id);
  }

  /**
   * Update the encrypted DEK (for key rotation).
   */
  static updateDek(id: string, encryptedDek: string, newVersion: number): boolean {
    const db = getDatabase();
    const result = db.prepare(`
      UPDATE api_keys SET encrypted_dek = ?, dek_version = ? WHERE id = ?
    `).run(encryptedDek, newVersion, id);
    return result.changes > 0;
  }
}
