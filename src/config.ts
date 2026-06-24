import path from 'path';
import fs from 'fs';

// Load .env file manually (no external dependency needed)
function loadEnvFile(): void {
  const envPath = path.join(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf-8');
    for (const line of content.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIndex = trimmed.indexOf('=');
      if (eqIndex === -1) continue;
      const key = trimmed.substring(0, eqIndex).trim();
      const value = trimmed.substring(eqIndex + 1).trim();
      if (!process.env[key]) {
        process.env[key] = value;
      }
    }
  }
}

loadEnvFile();

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const config = {
  masterKey: Buffer.from(requireEnv('MASTER_KEY'), 'hex'),
  adminSecret: requireEnv('ADMIN_SECRET'),
  port: parseInt(process.env.PORT || '3100', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
  rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  dbPath: process.env.DB_PATH || path.join(process.cwd(), 'data', 'encrypt-engine.db'),
  logLevel: process.env.LOG_LEVEL || 'info',
} as const;

if (config.masterKey.length !== 32) {
  throw new Error(
    `MASTER_KEY must be exactly 64 hex characters (32 bytes / 256 bits). Got ${config.masterKey.length} bytes.`
  );
}
