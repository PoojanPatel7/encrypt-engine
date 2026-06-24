import { Router } from 'express';
import { EncryptHandler } from '../handlers/encrypt.handler';
import { TokenizeHandler } from '../handlers/tokenize.handler';
import { apiKeyAuth } from '../auth/api-key.middleware';
import { apiRateLimiter } from '../auth/rate-limiter';

const router = Router();

// All routes require API key authentication and rate limiting
router.use(apiKeyAuth);
router.use(apiRateLimiter);

// Core encryption endpoints
router.post('/encrypt', EncryptHandler.encrypt);
router.post('/decrypt', EncryptHandler.decrypt);

// Batch endpoints
router.post('/encrypt/batch', EncryptHandler.batchEncrypt);
router.post('/decrypt/batch', EncryptHandler.batchDecrypt);

// Hashing endpoint
router.post('/hash', EncryptHandler.hash);

// Tokenization endpoints
router.post('/tokenize', TokenizeHandler.tokenize);
router.post('/detokenize', TokenizeHandler.detokenize);

export default router;
