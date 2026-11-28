-- Phase 2 Core Planning Migration - Part 2: Itinerary, RLS, Storage

-- 7. Itinerary Days
CREATE TABLE IF NOT EXISTS public.itinerary_days (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL,
    owner_id UUID NOT NULL,
    local_date DATE NOT NULL,
    title TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (trip_id, owner_id) REFERENCES public.trips(id, owner_id) ON DELETE CASCADE,
    CONSTRAINT itinerary_days_trip_date_key UNIQUE (trip_id, local_date),
    CONSTRAINT itinerary_days_id_trip_id_owner_id_key UNIQUE (id, trip_id, owner_id)
);

-- 8. Itinerary Activities
CREATE TABLE IF NOT EXISTS public.itinerary_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL,
    owner_id UUID NOT NULL,
    day_id UUID NOT NULL,
    title TEXT NOT NULL,
    name_ko TEXT,
    start_local TIME,
    end_local TIME,
    timezone TEXT DEFAULT 'Asia/Seoul',
    category TEXT NOT NULL DEFAULT 'sightseeing',
    address TEXT,
    latitude NUMERIC,
    longitude NUMERIC,
    transport_notes TEXT,
    booking_id UUID,
    budget_item_id UUID,
    notes TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    dietary_status TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (trip_id, owner_id) REFERENCES public.trips(id, owner_id) ON DELETE CASCADE,
    FOREIGN KEY (day_id, trip_id, owner_id) REFERENCES public.itinerary_days(id, trip_id, owner_id) ON DELETE CASCADE,
    FOREIGN KEY (booking_id, trip_id, owner_id) REFERENCES public.bookings(id, trip_id, owner_id) ON DELETE SET NULL,
    FOREIGN KEY (budget_item_id, trip_id, owner_id) REFERENCES public.budget_items(id, trip_id, owner_id) ON DELETE SET NULL
);

-- Indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_destinations_trip ON public.trip_destinations(trip_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_segments_trip ON public.trip_segments(trip_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_categories_trip ON public.budget_categories(trip_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_items_category ON public.budget_items(category_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_bookings_trip ON public.bookings(trip_id, created_at);
CREATE INDEX IF NOT EXISTS idx_documents_trip ON public.booking_documents(trip_id);
CREATE INDEX IF NOT EXISTS idx_itinerary_days ON public.itinerary_days(trip_id, local_date);
CREATE INDEX IF NOT EXISTS idx_activities_day ON public.itinerary_activities(day_id, sort_order);

-- Enable RLS
ALTER TABLE public.trip_destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_segments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itinerary_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itinerary_activities ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS "Users manage destinations" ON public.trip_destinations;
CREATE POLICY "Users manage destinations" ON public.trip_destinations FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users manage segments" ON public.trip_segments;
CREATE POLICY "Users manage segments" ON public.trip_segments FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users manage budget categories" ON public.budget_categories;
CREATE POLICY "Users manage budget categories" ON public.budget_categories FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users manage budget items" ON public.budget_items;
CREATE POLICY "Users manage budget items" ON public.budget_items FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users manage bookings" ON public.bookings;
CREATE POLICY "Users manage bookings" ON public.bookings FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users manage booking documents" ON public.booking_documents;
CREATE POLICY "Users manage booking documents" ON public.booking_documents FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users manage itinerary days" ON public.itinerary_days;
CREATE POLICY "Users manage itinerary days" ON public.itinerary_days FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users manage itinerary activities" ON public.itinerary_activities;
CREATE POLICY "Users manage itinerary activities" ON public.itinerary_activities FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

-- Storage bucket setup
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('booking-documents', 'booking-documents', false, 10485760, ARRAY['application/pdf'])
ON CONFLICT (id) DO UPDATE SET file_size_limit = 10485760, allowed_mime_types = ARRAY['application/pdf'];

-- Storage RLS Policies
DROP POLICY IF EXISTS "Users view booking documents" ON storage.objects;
CREATE POLICY "Users view booking documents" ON storage.objects FOR SELECT USING (
    bucket_id = 'booking-documents' AND (storage.foldername(name))[1] = auth.uid()::text
);
DROP POLICY IF EXISTS "Users upload booking documents" ON storage.objects;
CREATE POLICY "Users upload booking documents" ON storage.objects FOR INSERT WITH CHECK (
    bucket_id = 'booking-documents' AND (storage.foldername(name))[1] = auth.uid()::text
);
DROP POLICY IF EXISTS "Users delete booking documents" ON storage.objects;
CREATE POLICY "Users delete booking documents" ON storage.objects FOR DELETE USING (
    bucket_id = 'booking-documents' AND (storage.foldername(name))[1] = auth.uid()::text
);
