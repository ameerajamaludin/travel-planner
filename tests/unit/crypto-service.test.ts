import { describe, it, expect } from 'vitest';
import { encryptApiKey, decryptApiKey } from '@/lib/ai/crypto-service';

describe('BYOK AES-256-GCM Encryption Service (KEY-01)', () => {
  it('encrypts and decrypts a Gemini API key correctly', () => {
    const rawKey = 'AIzaSyA_TEST_GEMINI_API_KEY_12345';
    const encrypted = encryptApiKey(rawKey);

    expect(encrypted.ciphertext).not.toBe(rawKey);
    expect(encrypted.nonce).toHaveLength(24); // 12 bytes = 24 hex chars
    expect(encrypted.tag).toHaveLength(32);   // 16 bytes = 32 hex chars

    const decrypted = decryptApiKey(encrypted.ciphertext, encrypted.nonce, encrypted.tag);
    expect(decrypted).toBe(rawKey);
  });

  it('fails decryption if nonce or tag is tampered with', () => {
    const rawKey = 'AIzaSyA_SECRET_KEY';
    const encrypted = encryptApiKey(rawKey);

    const badTag = '0'.repeat(32);
    expect(() => decryptApiKey(encrypted.ciphertext, encrypted.nonce, badTag)).toThrow();
  });

  it('rejects empty API key', () => {
    expect(() => encryptApiKey('')).toThrow('API key cannot be empty');
  });
});
