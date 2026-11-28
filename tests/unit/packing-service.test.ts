import { describe, it, expect } from 'vitest';
import { PackingCategorySchema, PackingItemSchema } from '@/lib/validation/packing.schema';
import { calculatePackingProgress } from '@/features/packing/packing-service';

describe('Packing Checklist & Progress Calculator (PACK-01)', () => {
  it('validates packing category and item input', () => {
    const cat = { name: 'Winter Clothing & Thermal Layers' };
    expect(PackingCategorySchema.safeParse(cat).success).toBe(true);

    const item = {
      category_id: '11111111-1111-1111-1111-111111111111',
      title: 'Heattech Upper Body Inner',
      quantity: 2,
      priority: 'high',
      packed: false,
    };
    expect(PackingItemSchema.safeParse(item).success).toBe(true);
  });

  it('calculates packing progress percentage accurately', () => {
    const items = [
      { packed: true },
      { packed: true },
      { packed: false },
      { packed: false },
    ];
    const progress = calculatePackingProgress(items);

    expect(progress.total).toBe(4);
    expect(progress.packedCount).toBe(2);
    expect(progress.percentage).toBe(50);
  });

  it('returns 0% progress when item list is empty', () => {
    const progress = calculatePackingProgress([]);
    expect(progress.percentage).toBe(0);
  });
});
