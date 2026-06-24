import { getDatabase } from './database';

export interface AuditRecord {
  id: number;
  api_key_id: string;
  action: string;
  context: string | null;
  ip_address: string | null;
  timestamp: string;
}

/**
 * Repository for Audit Log operations.
 */
export class AuditRepo {
  /**
   * Log an action to the audit trail.
   */
  static log(record: {
    apiKeyId: string;
    action: string;
    context?: string;
    ipAddress?: string;
  }): void {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO audit_log (api_key_id, action, context, ip_address)
      VALUES (?, ?, ?, ?)
    `);
    stmt.run(
      record.apiKeyId,
      record.action,
      record.context || null,
      record.ipAddress || null
    );
  }

  /**
   * Get recent audit entries for an API key.
   */
  static getByApiKey(apiKeyId: string, limit: number = 100): AuditRecord[] {
    const db = getDatabase();
    return db.prepare(`
      SELECT * FROM audit_log
      WHERE api_key_id = ?
      ORDER BY timestamp DESC
      LIMIT ?
    `).all(apiKeyId, limit) as AuditRecord[];
  }

  /**
   * Get all global audit entries across all API keys.
   * Joins with api_keys table to get project name and key prefix.
   */
  static getAll(limit: number = 500): Array<AuditRecord & { project_name: string, key_prefix: string }> {
    const db = getDatabase();
    return db.prepare(`
      SELECT a.*, k.project_name, k.key_prefix
      FROM audit_log a
      LEFT JOIN api_keys k ON a.api_key_id = k.id
      ORDER BY a.timestamp DESC
      LIMIT ?
    `).all(limit) as Array<AuditRecord & { project_name: string, key_prefix: string }>;
  }
}
