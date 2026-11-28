import { describe, it, expect } from 'vitest';
import { ResearchCollectionSchema, ResearchItemSchema } from '@/lib/validation/research.schema';

describe('Research & Grounded Citation Schemas (RES-01, AI-03)', () => {
  it('validates a research collection', () => {
    const input = { name: 'Festive Seoul Cafes' };
    expect(ResearchCollectionSchema.safeParse(input).success).toBe(true);
  });

  it('validates a grounded research item with valid HTTPS URL', () => {
    const input = {
      title: 'Ongeundang Traditional Bakery',
      summary: 'Cozy hanok cafe in Bukchon serving jujube tea and persimmon cake.',
      url: 'https://korea.trip.example/ongeundang',
      language: 'ko',
    };
    expect(ResearchItemSchema.safeParse(input).success).toBe(true);
  });

  it('rejects invalid non-HTTPS URL', () => {
    const input = {
      title: 'Bad URL Item',
      url: 'not-a-valid-url',
    };
    expect(ResearchItemSchema.safeParse(input).success).toBe(false);
  });
});
