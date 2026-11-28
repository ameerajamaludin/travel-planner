import type { SupabaseClient } from '@supabase/supabase-js';
import { PackingCategorySchema, PackingItemSchema, type PackingCategoryInput, type PackingItemInput } from '@/lib/validation/packing.schema';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getPackingCategories(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string) {
  const { data, error } = await supabase
    .from('packing_categories')
    .select('*')
    .eq('trip_id', tripId)
    .eq('owner_id', ownerId)
    .order('sort_order', { ascending: true });

  if (error) throw new Error(`Failed to fetch packing categories: ${error.message}`);
  return data || [];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createPackingCategory(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string, input: PackingCategoryInput) {
  const validated = PackingCategorySchema.parse(input);
  const { data, error } = await supabase
    .from('packing_categories')
    .insert({
      trip_id: tripId,
      owner_id: ownerId,
      name: validated.name,
      sort_order: validated.sort_order,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to create category: ${error.message}`);
  return data;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getPackingItems(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string) {
  const { data, error } = await supabase
    .from('packing_items')
    .select('*')
    .eq('trip_id', tripId)
    .eq('owner_id', ownerId);

  if (error) throw new Error(`Failed to fetch packing items: ${error.message}`);
  return data || [];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createPackingItem(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string, input: PackingItemInput) {
  const validated = PackingItemSchema.parse(input);
  const { data, error } = await supabase
    .from('packing_items')
    .insert({
      trip_id: tripId,
      owner_id: ownerId,
      category_id: validated.category_id,
      title: validated.title,
      quantity: validated.quantity,
      priority: validated.priority,
      packed: validated.packed,
      purchase_required: validated.purchase_required,
      budget_item_id: validated.budget_item_id ?? null,
      notes: validated.notes ?? null,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to create packing item: ${error.message}`);
  return data;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function togglePackingItem(supabase: SupabaseClient<any, any, any>, itemId: string, ownerId: string, packed: boolean) {
  const { data, error } = await supabase
    .from('packing_items')
    .update({ packed })
    .eq('id', itemId)
    .eq('owner_id', ownerId)
    .select()
    .single();

  if (error) throw new Error(`Failed to toggle packing item: ${error.message}`);
  return data;
}

export function calculatePackingProgress(items: Array<{ packed: boolean }>): { total: number; packedCount: number; percentage: number } {
  const total = items.length;
  if (total === 0) return { total: 0, packedCount: 0, percentage: 0 };

  const packedCount = items.filter((i) => i.packed).length;
  const percentage = Math.round((packedCount / total) * 100);

  return { total, packedCount, percentage };
}
