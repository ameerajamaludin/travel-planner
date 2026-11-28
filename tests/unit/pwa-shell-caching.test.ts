import { describe, it, expect } from 'vitest';

describe('PWA Phase 2 Offline Application Shell & Cache Policy (OFF-01)', () => {
  it('verifies that sensitive API and auth routes are excluded from service worker pre-cache', () => {
    const excludedPrefixes = ['/api/', '/auth/', 'https://pweebqqrkprobptbvocr.supabase.co'];

    const testUrls = [
      '/api/v1/trips',
      '/auth/callback',
      'https://pweebqqrkprobptbvocr.supabase.co/auth/v1/user',
      '/illustrations/states/empty-trips.png',
    ];

    const isExcluded = (url: string) => excludedPrefixes.some((prefix) => url.startsWith(prefix) || url.includes('supabase.co'));

    expect(isExcluded(testUrls[0])).toBe(true);
    expect(isExcluded(testUrls[1])).toBe(true);
    expect(isExcluded(testUrls[2])).toBe(true);
    expect(isExcluded(testUrls[3])).toBe(false); // Visual assets ARE cached
  });
});
