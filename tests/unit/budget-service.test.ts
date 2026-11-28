import { describe, it, expect } from 'vitest';
import { BudgetCategorySchema, BudgetItemSchema, ExchangeRateSchema } from '@/lib/validation/budget.schema';

describe('Budget Validation Schemas', () => {
  it('validates a budget category', () => {
    const input = {
      name: 'Seoul Cafes & Dining',
      target_minor: 100000,
      funding_bucket: 'additional',
    };
    const res = BudgetCategorySchema.safeParse(input);
    expect(res.success).toBe(true);
  });

  it('validates a budget item allocation', () => {
    const input = {
      category_id: '11111111-1111-1111-1111-111111111111',
      title: 'T-Money Card Top-up',
      quantity: 1,
      unit_amount_minor: 5000,
      currency: 'MYR',
      payment_status: 'unpaid',
    };
    const res = BudgetItemSchema.safeParse(input);
    expect(res.success).toBe(true);
  });

  it('validates manual exchange rate input', () => {
    const validRate = { krw_per_base: 330.5 };
    expect(ExchangeRateSchema.safeParse(validRate).success).toBe(true);

    const invalidRate = { krw_per_base: -10 };
    expect(ExchangeRateSchema.safeParse(invalidRate).success).toBe(false);
  });
});
