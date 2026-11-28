-- Align itinerary activity persistence with the documented CRUD contract.
-- This migration is additive only: existing rows, foreign keys, and RLS policies remain intact.

ALTER TABLE public.itinerary_activities
  ADD COLUMN IF NOT EXISTS cost_minor BIGINT,
  ADD COLUMN IF NOT EXISTS currency TEXT NOT NULL DEFAULT 'MYR',
  ADD COLUMN IF NOT EXISTS booking_link TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'itinerary_activities_cost_minor_nonnegative'
      AND conrelid = 'public.itinerary_activities'::regclass
  ) THEN
    ALTER TABLE public.itinerary_activities
      ADD CONSTRAINT itinerary_activities_cost_minor_nonnegative
      CHECK (cost_minor IS NULL OR cost_minor >= 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'itinerary_activities_currency_check'
      AND conrelid = 'public.itinerary_activities'::regclass
  ) THEN
    ALTER TABLE public.itinerary_activities
      ADD CONSTRAINT itinerary_activities_currency_check
      CHECK (currency IN ('MYR', 'KRW'));
  END IF;
END $$;