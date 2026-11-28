import { describe, it, expect } from 'vitest';
import { calculateCategoryAllocation, convertKrwToBaseMinor } from '@/lib/money/money-calculator';

describe('Deterministic Money Calculator (BUD-01, BUD-02)', () => {
  it('converts KRW to base currency minor units correctly', () => {
    // 50000 KRW at rate 330 KRW/MYR -> (50000 / 330) * 100 = 15151.515... -> 15152 MYR cents (151.52 MYR)
    const baseMinor = convertKrwToBaseMinor(50000, 330);
    expect(baseMinor).toBe(15152);
  });

  it('calculates unassigned category remainder when item sum is below target', () => {
    const items = [
      { unitAmountMinor: 20000, quantity: 1 }, // 200 MYR
      { unitAmountMinor: 20000, quantity: 1 }, // 200 MYR
    ];
    const alloc = calculateCategoryAllocation(60000, items); // Target = 600 MYR

    expect(alloc.allocatedMinor).toBe(60000);
    expect(alloc.unassignedRemainderMinor).toBe(20000);
    expect(alloc.overageMinor).toBe(0);
    expect(alloc.incomplete).toBe(false);
  });

  it('calculates overage when item sum exceeds category target', () => {
    const items = [
      { unitAmountMinor: 40000, quantity: 1 }, // 400 MYR
      { unitAmountMinor: 30000, quantity: 1 }, // 300 MYR
    ];
    const alloc = calculateCategoryAllocation(60000, items); // Target = 600 MYR

    expect(alloc.allocatedMinor).toBe(70000);
    expect(alloc.unassignedRemainderMinor).toBe(0);
    expect(alloc.overageMinor).toBe(10000);
    expect(alloc.incomplete).toBe(false);
  });

  it('flags incomplete when unknown unitAmountMinor is present', () => {
    const items = [
      { unitAmountMinor: 20000, quantity: 1 },
      { unitAmountMinor: null, quantity: 1 },
    ];
    const alloc = calculateCategoryAllocation(50000, items);

    expect(alloc.incomplete).toBe(true);
    expect(alloc.allocatedMinor).toBe(50000);
  });
});
