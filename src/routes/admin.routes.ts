import { Router } from 'express';
import { AdminHandler } from '../handlers/admin.handler';
import { adminAuth } from '../auth/admin.middleware';
import { adminRateLimiter } from '../auth/rate-limiter';

const router = Router();

// All admin routes require admin secret authentication and rate limiting
router.use(adminAuth);
router.use(adminRateLimiter);

// API key management
router.post('/api-keys', AdminHandler.createApiKey);
router.get('/api-keys', AdminHandler.listApiKeys);
router.delete('/api-keys/:keyId', AdminHandler.revokeApiKey);
router.post('/api-keys/:keyId/unblock', AdminHandler.unrevokeApiKey);

// Audit logs
router.get('/audit-logs', AdminHandler.listAuditLogs);

// Key rotation
router.post('/rotate-key/:keyId', AdminHandler.rotateKey);

export default router;
