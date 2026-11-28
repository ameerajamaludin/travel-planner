import type { SupabaseClient } from '@supabase/supabase-js';
import { getTripById, updateTrip } from '@/features/trips/trips-service';
import { createBudgetItem } from '@/features/budget/budget-service';
import { createItineraryActivity, getItineraryDays, createItineraryDay } from '@/features/itinerary/itinerary-service';

export interface ProposalOperation {
  domain: 'trip' | 'budget' | 'itinerary' | 'booking';
  op: 'create' | 'update' | 'delete';
  entity: string;
  fields: Record<string, unknown>;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createPendingProposal(
  supabase: SupabaseClient<any, any, any>,
  tripId: string,
  ownerId: string,
  chatId: string | null,
  operations: ProposalOperation[]
) {
  const trip = await getTripById(supabase, tripId, ownerId);
  if (!trip) throw new Error('Trip not found');

  const idempotencyKey = `prop-${tripId}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

  const { data, error } = await supabase
    .from('ai_actions')
    .insert({
      trip_id: tripId,
      owner_id: ownerId,
      chat_id: chatId,
      operations,
      base_trip_revision: trip.revision,
      status: 'pending',
      idempotency_key: idempotencyKey,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to create proposal: ${error.message}`);
  return data;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function approveProposal(
  supabase: SupabaseClient<any, any, any>,
  proposalId: string,
  ownerId: string
) {
  const { data: action, error: actionError } = await supabase
    .from('ai_actions')
    .select('*')
    .eq('id', proposalId)
    .eq('owner_id', ownerId)
    .single();

  if (actionError || !action) throw new Error('Proposal not found');

  // Idempotency check: if already applied, return prior result
  if (action.status === 'applied') {
    return { status: 'applied', alreadyApplied: true, action };
  }

  if (action.status !== 'pending') {
    throw new Error(`Proposal cannot be applied (current status: ${action.status})`);
  }

  // Stale revision check
  const trip = await getTripById(supabase, action.trip_id, ownerId);
  if (!trip || trip.revision !== action.base_trip_revision) {
    await supabase.from('ai_actions').update({ status: 'stale' }).eq('id', proposalId);
    throw new Error(`STALE_REVISION: Expected revision ${action.base_trip_revision}, active is ${trip?.revision}`);
  }

  const ops = action.operations as ProposalOperation[];

  // Execute operations in transaction logic
  for (const op of ops) {
    if (op.domain === 'budget' && op.op === 'create') {
      await createBudgetItem(supabase, action.trip_id, ownerId, {
        category_id: op.fields.category_id as string,
        title: op.fields.title as string,
        quantity: Number(op.fields.quantity || 1),
        unit_amount_minor: Number(op.fields.unit_amount_minor || 0),
        currency: (op.fields.currency as string) || 'MYR',
        payment_status: 'unpaid',
        estimate_status: 'estimated',
        sort_order: 0,
      });
    } else if (op.domain === 'itinerary' && op.op === 'create') {
      let dayId = op.fields.day_id as string;
      if (!dayId && op.fields.local_date) {
        const days = await getItineraryDays(supabase, action.trip_id, ownerId);
        const existingDay = days.find((d: any) => d.local_date === op.fields.local_date);
        if (existingDay) {
          dayId = existingDay.id;
        } else {
          const newDay = await createItineraryDay(supabase, action.trip_id, ownerId, {
            local_date: op.fields.local_date as string,
          });
          dayId = newDay.id;
        }
      }

      await createItineraryActivity(supabase, action.trip_id, ownerId, {
        day_id: dayId,
        title: op.fields.title as string,
        name_ko: (op.fields.name_ko as string) || null,
        category: (op.fields.category as string) || 'sightseeing',
        timezone: 'Asia/Seoul',
        sort_order: 0,
      });
    } else if (op.domain === 'trip' && op.op === 'update') {
      await updateTrip(supabase, action.trip_id, ownerId, {
        name: op.fields.name as string,
      });
    }
  }


  // Increment trip revision
  await updateTrip(supabase, action.trip_id, ownerId, {});

  // Mark proposal applied
  const { data: updatedAction } = await supabase
    .from('ai_actions')
    .update({ status: 'applied', applied_at: new Date().toISOString() })
    .eq('id', proposalId)
    .select()
    .single();

  return { status: 'applied', alreadyApplied: false, action: updatedAction };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function rejectProposal(
  supabase: SupabaseClient<any, any, any>,
  proposalId: string,
  ownerId: string
) {
  const { data, error } = await supabase
    .from('ai_actions')
    .update({ status: 'rejected' })
    .eq('id', proposalId)
    .eq('owner_id', ownerId)
    .select()
    .single();

  if (error) throw new Error(`Failed to reject proposal: ${error.message}`);
  return data;
}
