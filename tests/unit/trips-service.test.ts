import { describe, it, expect } from 'vitest';
import { CreateTripSchema, UpdateTripSchema } from '@/lib/validation/trip.schema';
import { mapTripToDTO } from '@/features/trips/trips-service';
import type { TripRow } from '@/types/trip';

describe('Trip Validation & DTO Service', () => {
  it('validates a correct trip creation payload', () => {
    const valid = {
      name: 'Seoul & Ski 2026',
      start_date: '2026-12-18',
      end_date: '2026-12-27',
      base_currency: 'MYR',
      additional_funds_minor: 500000,
    };
    const result = CreateTripSchema.safeParse(valid);
    expect(result.success).toBe(true);
  });

  it('rejects end_date before start_date', () => {
    const invalid = {
      name: 'Time Travel Trip',
      start_date: '2026-12-27',
      end_date: '2026-12-18',
    };
    const result = CreateTripSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it('rejects empty trip name', () => {
    const invalid = {
      name: '  ',
    };
    const result = CreateTripSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it('maps a TripRow database object to DTO correctly', () => {
    const row: TripRow = {
      id: '11111111-1111-1111-1111-111111111111',
      owner_id: '22222222-2222-2222-2222-222222222222',
      name: 'Winter Wonderland',
      start_date: '2026-12-18',
      end_date: '2026-12-27',
      base_currency: 'MYR',
      krw_per_base: 330,
      rate_updated_at: '2026-11-28T00:00:00Z',
      additional_funds_minor: 370000,
      status: 'active',
      revision: 2,
      preference_overrides: { pace: 'relaxed' },
      created_at: '2026-11-28T00:00:00Z',
      updated_at: '2026-11-28T00:00:00Z',
    };

    const dto = mapTripToDTO(row);
    expect(dto.id).toBe(row.id);
    expect(dto.ownerId).toBe(row.owner_id);
    expect(dto.name).toBe('Winter Wonderland');
    expect(dto.krwPerBase).toBe(330);
    expect(dto.additionalFundsMinor).toBe(370000);
    expect(dto.revision).toBe(2);
  });
});
