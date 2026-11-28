import type { SupabaseClient } from '@supabase/supabase-js';
import { getProfile } from '@/features/profile/profile-service';
import { getTripById } from '@/features/trips/trips-service';
import { getDestinations, getSegments } from '@/features/destinations/destinations-service';
import { calculateTripBudgetSummary, getBudgetItems } from '@/features/budget/budget-service';
import { getBookings } from '@/features/bookings/bookings-service';
import { getItineraryActivities, getItineraryDays } from '@/features/itinerary/itinerary-service';
import { convertKrwToBaseMinor } from '@/lib/money/money-calculator';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function executeToolCall(
  supabase: SupabaseClient<any, any, any>,
  tripId: string,
  ownerId: string,
  toolName: string,
  args: Record<string, unknown> = {}
): Promise<unknown> {
  switch (toolName) {
    case 'get_user_profile':
      return await getProfile(supabase, ownerId);

    case 'get_trip_summary': {
      const trip = await getTripById(supabase, tripId, ownerId);
      const destinations = await getDestinations(supabase, tripId, ownerId);
      return { trip, destinations };
    }

    case 'get_trip_segments':
      return await getSegments(supabase, tripId, ownerId);

    case 'get_budget_summary':
      return await calculateTripBudgetSummary(supabase, tripId, ownerId);

    case 'get_budget_items':
      return await getBudgetItems(supabase, tripId, ownerId);

    case 'get_bookings':
      return await getBookings(supabase, tripId, ownerId);

    case 'get_itinerary': {
      const days = await getItineraryDays(supabase, tripId, ownerId);
      const activities = await getItineraryActivities(supabase, tripId, ownerId);
      return { days, activities };
    }

    case 'convert_currency': {
      const amountKrw = Number(args.amountKrw || 0);
      const rate = Number(args.krwPerBase || 330);
      return { baseAmountMinor: convertKrwToBaseMinor(amountKrw, rate) };
    }

    default:
      throw new Error(`Unknown or unauthorized tool: ${toolName}`);
  }
}
