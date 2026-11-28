import type { SupabaseClient } from '@supabase/supabase-js';
import { calculateCategoryAllocation, convertKrwToBaseMinor, type BudgetCategorySummary, type BudgetTotalsSummary } from '@/lib/money/money-calculator';
import { BudgetCategorySchema, BudgetItemSchema, type BudgetCategoryInput, type BudgetItemInput } from '@/lib/validation/budget.schema';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getBudgetCategories(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string) {
  const { data, error } = await supabase
    .from('budget_categories')
    .select('*')
    .eq('trip_id', tripId)
    .eq('owner_id', ownerId)
    .order('sort_order', { ascending: true });

  if (error) throw new Error(`Failed to fetch budget categories: ${error.message}`);
  return data || [];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createBudgetCategory(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string, input: BudgetCategoryInput) {
  const validated = BudgetCategorySchema.parse(input);
  const { data, error } = await supabase
    .from('budget_categories')
    .insert({
      trip_id: tripId,
      owner_id: ownerId,
      name: validated.name,
      target_minor: validated.target_minor ?? null,
      funding_bucket: validated.funding_bucket,
      sort_order: validated.sort_order,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to create budget category: ${error.message}`);
  return data;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function updateBudgetCategory(
  supabase: SupabaseClient<any, any, any>,
  tripId: string,
  categoryId: string,
  ownerId: string,
  updates: { name?: string; target_minor?: number | null; funding_bucket?: 'baseline_prepaid' | 'additional' }
) {
  const payload: Record<string, unknown> = {};
  if (updates.name !== undefined) payload.name = updates.name.trim();
  if (updates.target_minor !== undefined) payload.target_minor = updates.target_minor;
  if (updates.funding_bucket !== undefined) payload.funding_bucket = updates.funding_bucket;

  const { data, error } = await supabase
    .from('budget_categories')
    .update(payload)
    .eq('id', categoryId)
    .eq('trip_id', tripId)
    .eq('owner_id', ownerId)
    .select()
    .single();

  if (error) throw new Error(`Failed to update budget category: ${error.message}`);
  return data;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function deleteBudgetCategory(
  supabase: SupabaseClient<any, any, any>,
  tripId: string,
  categoryId: string,
  ownerId: string
) {
  const { error } = await supabase
    .from('budget_categories')
    .delete()
    .eq('id', categoryId)
    .eq('trip_id', tripId)
    .eq('owner_id', ownerId);

  if (error) throw new Error(`Failed to delete budget category: ${error.message}`);
  return true;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getBudgetItems(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string) {
  const { data, error } = await supabase
    .from('budget_items')
    .select('*')
    .eq('trip_id', tripId)
    .eq('owner_id', ownerId)
    .order('sort_order', { ascending: true });

  if (error) throw new Error(`Failed to fetch budget items: ${error.message}`);
  return data || [];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createBudgetItem(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string, input: BudgetItemInput) {
  const validated = BudgetItemSchema.parse(input);
  const { data, error } = await supabase
    .from('budget_items')
    .insert({
      trip_id: tripId,
      owner_id: ownerId,
      category_id: validated.category_id,
      title: validated.title,
      quantity: validated.quantity,
      unit_amount_minor: validated.unit_amount_minor ?? null,
      currency: validated.currency,
      payment_status: validated.payment_status,
      estimate_status: validated.estimate_status,
      notes: validated.notes ?? null,
      sort_order: validated.sort_order,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to create budget item: ${error.message}`);
  return data;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function calculateTripBudgetSummary(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string): Promise<{
  categories: BudgetCategorySummary[];
  totals: BudgetTotalsSummary;
}> {
  const { data: trip } = await supabase.from('trips').select('additional_funds_minor, krw_per_base').eq('id', tripId).eq('owner_id', ownerId).single();
  const categories = await getBudgetCategories(supabase, tripId, ownerId);
  const items = await getBudgetItems(supabase, tripId, ownerId);

  const krwRate = trip?.krw_per_base ? Number(trip.krw_per_base) : null;
  const categorySummaries: BudgetCategorySummary[] = [];

  let baselinePrepaidTotalMinor = 0;
  let additionalAllocationTotalMinor = 0;
  let overallIncomplete = false;

  for (const cat of categories) {
    const catItems = items.filter((i: any) => i.category_id === cat.id);
    const mappedItems = catItems.map((i: any) => {
      let unitMinor = i.unit_amount_minor;
      if (i.currency === 'KRW' && unitMinor !== null && krwRate) {
        unitMinor = convertKrwToBaseMinor(unitMinor, krwRate);
      }
      return { unitAmountMinor: unitMinor, quantity: Number(i.quantity) };
    });

    const alloc = calculateCategoryAllocation(cat.target_minor, mappedItems);
    if (alloc.incomplete) overallIncomplete = true;

    if (cat.funding_bucket === 'baseline_prepaid') {
      baselinePrepaidTotalMinor += alloc.allocatedMinor;
    } else {
      additionalAllocationTotalMinor += alloc.allocatedMinor;
    }

    categorySummaries.push({
      id: cat.id,
      name: cat.name,
      targetMinor: cat.target_minor,
      fundingBucket: cat.funding_bucket,
      allocatedMinor: alloc.allocatedMinor,
      unassignedRemainderMinor: alloc.unassignedRemainderMinor,
      overageMinor: alloc.overageMinor,
      incomplete: alloc.incomplete,
      currency: (cat.currency || 'MYR') as 'MYR' | 'KRW',
    });
  }

  const additionalFundsMinor = Number(trip?.additional_funds_minor || 0);
  const additionalAvailableRemainderMinor = additionalFundsMinor - additionalAllocationTotalMinor;
  const totalPlannedMinor = baselinePrepaidTotalMinor + additionalAllocationTotalMinor;

  return {
    categories: categorySummaries,
    totals: {
      baselinePrepaidTotalMinor,
      additionalFundsMinor,
      additionalAllocationTotalMinor,
      additionalAvailableRemainderMinor,
      totalPlannedMinor,
      incomplete: overallIncomplete,
    },
  };
}
