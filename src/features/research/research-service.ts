import type { SupabaseClient } from '@supabase/supabase-js';
import { ResearchCollectionSchema, ResearchItemSchema, type ResearchCollectionInput, type ResearchItemInput } from '@/lib/validation/research.schema';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getResearchCollections(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string) {
  const { data, error } = await supabase
    .from('research_collections')
    .select('*')
    .eq('trip_id', tripId)
    .eq('owner_id', ownerId)
    .order('sort_order', { ascending: true });

  if (error) throw new Error(`Failed to fetch collections: ${error.message}`);
  return data || [];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createResearchCollection(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string, input: ResearchCollectionInput) {
  const validated = ResearchCollectionSchema.parse(input);
  const { data, error } = await supabase
    .from('research_collections')
    .insert({
      trip_id: tripId,
      owner_id: ownerId,
      name: validated.name,
      sort_order: validated.sort_order,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to create collection: ${error.message}`);
  return data;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getResearchItems(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string) {
  const { data, error } = await supabase
    .from('research_items')
    .select('*')
    .eq('trip_id', tripId)
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(`Failed to fetch research items: ${error.message}`);
  return data || [];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createResearchItem(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string, input: ResearchItemInput) {
  const validated = ResearchItemSchema.parse(input);
  const { data, error } = await supabase
    .from('research_items')
    .insert({
      trip_id: tripId,
      owner_id: ownerId,
      collection_id: validated.collection_id ?? null,
      title: validated.title,
      summary: validated.summary ?? null,
      url: validated.url ?? null,
      language: validated.language,
      verified_at: new Date().toISOString(),
      freshness_type: validated.freshness_type,
      estimated_price: validated.estimated_price ?? null,
      notes: validated.notes ?? null,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to save research item: ${error.message}`);
  return data;
}
