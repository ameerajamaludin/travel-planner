-- Non-Destructive Offline Module Documents Enhancement Migration
-- Preserves all existing research_collections, research_items tables & RLS policies

-- 1. Add Category, Source Version, & Content Hash columns to booking_documents table
ALTER TABLE IF EXISTS public.booking_documents 
ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'Bookings',
ADD COLUMN IF NOT EXISTS source_version TEXT,
ADD COLUMN IF NOT EXISTS content_hash TEXT;

-- 2. Enforce 1 generated itinerary PDF per trip via partial unique index
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_generated_itinerary_pdf 
ON public.booking_documents (trip_id, owner_id) 
WHERE (category = 'Itinerary');

-- 3. Server-side content hash index for duplicate upload detection
CREATE INDEX IF NOT EXISTS idx_documents_content_hash 
ON public.booking_documents (trip_id, owner_id, content_hash);

-- 3. Update RLS policies to maintain owner isolation
DROP POLICY IF EXISTS "Users manage booking documents" ON public.booking_documents;
CREATE POLICY "Users manage booking documents" 
ON public.booking_documents FOR ALL 
USING (auth.uid() = owner_id) 
WITH CHECK (auth.uid() = owner_id);