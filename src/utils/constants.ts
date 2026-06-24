// Encrypt Engine constants
export const CIPHER_ALGORITHM = 'aes-256-gcm' as const;
export const IV_LENGTH = 12; // 96 bits - recommended for GCM
export const AUTH_TAG_LENGTH = 16; // 128 bits
export const DEK_LENGTH = 32; // 256 bits
export const API_KEY_PREFIX = 'ee_' as const;
export const API_KEY_LENGTH = 48; // bytes of randomness
export const CIPHERTEXT_PREFIX = 'EE' as const;
export const CIPHERTEXT_VERSION = 'v1' as const;
export const CIPHERTEXT_ALGO = 'aes256gcm' as const;

// Format: EE.v1.aes256gcm.<base64(iv + ciphertext + authTag)>
export function formatCiphertext(encoded: string): string {
  return `${CIPHERTEXT_PREFIX}.${CIPHERTEXT_VERSION}.${CIPHERTEXT_ALGO}.${encoded}`;
}

export function parseCiphertext(formatted: string): { version: string; algorithm: string; data: string } {
  const parts = formatted.split('.');
  if (parts.length !== 4 || parts[0] !== CIPHERTEXT_PREFIX) {
    throw new Error('Invalid ciphertext format');
  }
  return {
    version: parts[1],
    algorithm: parts[2],
    data: parts[3],
  };
}
