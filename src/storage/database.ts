import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { config } from '../config';
import { logger } from '../utils/logger';

let db: Database.Database;

/**
 * Initialize the SQLite database.
 * Creates the data directory and database file if they don't exist.
 * Sets up all required tables.
 */
export function initDatabase(): Database.Database {
  // Ensure data directory exists
  const dbDir = path.dirname(config.dbPath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  db = new Database(config.dbPath);

  // Enable WAL mode for better concurrent read performance
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS api_keys (
      id              TEXT PRIMARY KEY,
      key_prefix      TEXT NOT NULL,
      key_hash        TEXT NOT NULL,
      project_name    TEXT NOT NULL,
      encrypted_dek   TEXT NOT NULL,
      dek_version     INTEGER NOT NULL DEFAULT 1,
      permissions     TEXT NOT NULL DEFAULT '["encrypt","decrypt"]',
      is_active       INTEGER NOT NULL DEFAULT 1,
      created_at      TEXT DEFAULT (datetime('now')),
      last_used_at    TEXT,
      request_count   INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS token_vault (
      token_id        TEXT PRIMARY KEY,
      api_key_id      TEXT NOT NULL,
      encrypted_value TEXT NOT NULL,
      context         TEXT,
      created_at      TEXT DEFAULT (datetime('now')),
      expires_at      TEXT,
      FOREIGN KEY (api_key_id) REFERENCES api_keys(id)
    );

    CREATE TABLE IF NOT EXISTS audit_log (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      api_key_id      TEXT NOT NULL,
      action          TEXT NOT NULL,
      context         TEXT,
      ip_address      TEXT,
      timestamp       TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_api_keys_prefix ON api_keys(key_prefix);
    CREATE INDEX IF NOT EXISTS idx_api_keys_active ON api_keys(is_active);
    CREATE INDEX IF NOT EXISTS idx_token_vault_api_key ON token_vault(api_key_id);
    CREATE INDEX IF NOT EXISTS idx_audit_log_api_key ON audit_log(api_key_id);
    CREATE INDEX IF NOT EXISTS idx_audit_log_timestamp ON audit_log(timestamp);
  `);

  logger.info('Database initialized successfully');
  return db;
}

/**
 * Get the database instance. Must call initDatabase() first.
 */
export function getDatabase(): Database.Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

/**
 * Close the database connection gracefully.
 */
export function closeDatabase(): void {
  if (db) {
    db.close();
    logger.info('Database connection closed');
  }
}
