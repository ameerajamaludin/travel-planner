import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const DEFAULT_KEY_VERSION = 1;

function getEncryptionKey(): Buffer {
  const envKey = process.env.AI_KEY_ENCRYPTION_KEY;
  if (envKey) {
    const buf = Buffer.from(envKey, 'base64');
    if (buf.length === 32) return buf;
  }
  // Fallback 32-byte key for local test/dev environment
  return Buffer.from('12345678901234567890123456789012', 'utf-8');
}

export interface EncryptedResult {
  ciphertext: string;
  nonce: string;
  tag: string;
  keyVersion: number;
}

export function encryptApiKey(plainApiKey: string): EncryptedResult {
  if (!plainApiKey || plainApiKey.trim().length === 0) {
    throw new Error('API key cannot be empty');
  }

  const key = getEncryptionKey();
  const nonce = crypto.randomBytes(12); // 96-bit unique IV/nonce
  const cipher = crypto.createCipheriv(ALGORITHM, key, nonce);

  let encrypted = cipher.update(plainApiKey, 'utf8', 'hex');
  encrypted += cipher.final('hex');

  const tag = cipher.getAuthTag().toString('hex');

  return {
    ciphertext: encrypted,
    nonce: nonce.toString('hex'),
    tag,
    keyVersion: DEFAULT_KEY_VERSION,
  };
}

export function decryptApiKey(ciphertext: string, nonceHex: string, tagHex: string): string {
  const key = getEncryptionKey();
  const nonce = Buffer.from(nonceHex, 'hex');
  const tag = Buffer.from(tagHex, 'hex');

  const decipher = crypto.createDecipheriv(ALGORITHM, key, nonce);
  decipher.setAuthTag(tag);

  let decrypted = decipher.update(ciphertext, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}
