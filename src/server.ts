import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { config } from './config';
import { logger } from './utils/logger';
import { initDatabase, closeDatabase } from './storage/database';
import { requestLogger } from './middleware/request-logger';
import { errorHandler } from './middleware/error-handler';

// Import routes
import encryptRoutes from './routes/encrypt.routes';
import adminRoutes from './routes/admin.routes';
import healthRoutes from './routes/health.routes';

// Initialize Express app
const app = express();

// ===== Security Middleware =====
app.use(helmet());
app.use(cors());

// ===== Body Parsing =====
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: false }));

// ===== Request Logging =====
app.use(requestLogger);

// ===== Routes =====
app.use('/', healthRoutes);
app.use('/api/v1', encryptRoutes);
app.use('/admin', adminRoutes);

// ===== Static Frontend & SPA Fallback =====
import path from 'path';

// Serve static files from the React app
const frontendPath = path.join(process.cwd(), 'frontend', 'dist');
app.use(express.static(frontendPath));

// For any request that doesn't match an API route or static file, send index.html (SPA routing)
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/') || req.path.startsWith('/admin')) {
    return next();
  }
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// ===== Error Handler (must be last) =====
app.use(errorHandler);

// ===== Start Server =====
function start(): void {
  // Initialize database
  initDatabase();

  const server = app.listen(config.port, () => {
    logger.info(`
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║   🔐 Encrypt Engine v1.0.0                               ║
║   Status: Running                                        ║
║   Port: ${String(config.port).padEnd(49)}║
║   Environment: ${config.nodeEnv.padEnd(42)}║
║                                                          ║
║   Endpoints:                                             ║
║   • Health:  GET  /health                                ║
║   • Encrypt: POST /api/v1/encrypt                        ║
║   • Decrypt: POST /api/v1/decrypt                        ║
║   • Admin:   POST /admin/api-keys                        ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
    `);
  });

  // Graceful shutdown
  const shutdown = (signal: string) => {
    logger.info(`${signal} received. Shutting down gracefully...`);
    server.close(() => {
      closeDatabase();
      logger.info('Server shut down successfully.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start();

export { app };
