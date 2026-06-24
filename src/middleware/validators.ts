import { z } from 'zod';

/**
 * Zod validation schemas for all API inputs.
 * Ensures strict input validation before any processing.
 */

export const encryptSchema = z.object({
  plaintext: z
    .string()
    .min(1, 'Plaintext cannot be empty')
    .max(10 * 1024 * 1024, 'Plaintext exceeds maximum size of 10MB'),
  context: z.string().max(256, 'Context cannot exceed 256 characters').optional(),
});

export const decryptSchema = z.object({
  ciphertext: z
    .string()
    .min(1, 'Ciphertext cannot be empty'),
  context: z.string().max(256, 'Context cannot exceed 256 characters').optional(),
});

export const batchEncryptSchema = z.object({
  items: z
    .array(
      z.object({
        field: z.string().min(1),
        plaintext: z.string().min(1).max(10 * 1024 * 1024),
        context: z.string().max(256).optional(),
      })
    )
    .min(1, 'Items array cannot be empty')
    .max(100, 'Maximum 100 items per batch'),
});

export const batchDecryptSchema = z.object({
  items: z
    .array(
      z.object({
        field: z.string().min(1),
        ciphertext: z.string().min(1),
        context: z.string().max(256).optional(),
      })
    )
    .min(1, 'Items array cannot be empty')
    .max(100, 'Maximum 100 items per batch'),
});

export const hashSchema = z.object({
  data: z.string().min(1, 'Data cannot be empty'),
});

export const tokenizeSchema = z.object({
  plaintext: z.string().min(1, 'Plaintext cannot be empty'),
  context: z.string().max(256).optional(),
  ttlSeconds: z.number().int().positive().optional(),
});

export const detokenizeSchema = z.object({
  token: z.string().min(1, 'Token cannot be empty'),
});

export const createApiKeySchema = z.object({
  projectName: z
    .string()
    .min(1, 'Project name is required')
    .max(100, 'Project name cannot exceed 100 characters'),
  permissions: z
    .array(z.enum(['encrypt', 'decrypt', 'hash', 'tokenize', 'detokenize']))
    .optional(),
});
