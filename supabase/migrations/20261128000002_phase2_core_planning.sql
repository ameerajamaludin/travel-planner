-- Phase 2 Core Planning Migration - Part 1: Destinations, Segments, Budget, Bookings

-- Ensure trips has unique (id, owner_id) for composite foreign key enforcement
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'trips_id_owner_id_key'
    ) THEN
        ALTER TABLE public.trips ADD CONSTRAINT trips_id_owner_id_key UNIQUE (id, owner_id);
    END IF;
END $$;

-- 1. Trip Destinations
CREATE TABLE IF NOT EXISTS public.trip_destinations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL,
    owner_id UUID NOT NULL,
    name_en TEXT NOT NULL,
    name_ko TEXT,
    arrival_date DATE,
    departure_date DATE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (trip_id, owner_id) REFERENCES public.trips(id, owner_id) ON DELETE CASCADE
);

-- 2. Budget Categories
CREATE TABLE IF NOT EXISTS public.budget_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL,
    owner_id UUID NOT NULL,
    name TEXT NOT NULL,
    target_minor BIGINT CHECK (target_minor IS NULL OR target_minor >= 0),
    funding_bucket TEXT NOT NULL DEFAULT 'additional' CHECK (funding_bucket IN ('baseline_prepaid', 'additional')),
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (trip_id, owner_id) REFERENCES public.trips(id, owner_id) ON DELETE CASCADE,
    CONSTRAINT budget_categories_id_trip_id_owner_id_key UNIQUE (id, trip_id, owner_id)
);

-- 3. Budget Items
CREATE TABLE IF NOT EXISTS public.budget_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL,
    owner_id UUID NOT NULL,
    category_id UUID NOT NULL,
    title TEXT NOT NULL,
    quantity NUMERIC NOT NULL DEFAULT 1 CHECK (quantity > 0),
    unit_amount_minor BIGINT CHECK (unit_amount_minor IS NULL OR unit_amount_minor >= 0),
    currency TEXT NOT NULL DEFAULT 'MYR',
    payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'prepaid', 'confirmed')),
    estimate_status TEXT NOT NULL DEFAULT 'estimated' CHECK (estimate_status IN ('estimated', 'actual')),
    notes TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (trip_id, owner_id) REFERENCES public.trips(id, owner_id) ON DELETE CASCADE,
    FOREIGN KEY (category_id, trip_id, owner_id) REFERENCES public.budget_categories(id, trip_id, owner_id) ON DELETE CASCADE,
    CONSTRAINT budget_items_id_trip_id_owner_id_key UNIQUE (id, trip_id, owner_id)
);

-- 4. Bookings
CREATE TABLE IF NOT EXISTS public.bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL,
    owner_id UUID NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('flight', 'accommodation', 'transport', 'tour', 'activity', 'other')),
    title TEXT NOT NULL,
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'prepaid', 'confirmed')),
    budget_item_id UUID,
    confirmation_status TEXT NOT NULL DEFAULT 'draft' CHECK (confirmation_status IN ('draft', 'confirmed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (trip_id, owner_id) REFERENCES public.trips(id, owner_id) ON DELETE CASCADE,
    FOREIGN KEY (budget_item_id, trip_id, owner_id) REFERENCES public.budget_items(id, trip_id, owner_id) ON DELETE SET NULL,
    CONSTRAINT bookings_id_trip_id_owner_id_key UNIQUE (id, trip_id, owner_id)
);

-- 5. Booking Documents
CREATE TABLE IF NOT EXISTS public.booking_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL,
    owner_id UUID NOT NULL,
    booking_id UUID,
    object_path TEXT NOT NULL UNIQUE,
    filename TEXT NOT NULL,
    size_bytes BIGINT NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 10485760),
    mime TEXT NOT NULL DEFAULT 'application/pdf',
    upload_status TEXT NOT NULL DEFAULT 'pending' CHECK (upload_status IN ('pending', 'ready', 'failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (trip_id, owner_id) REFERENCES public.trips(id, owner_id) ON DELETE CASCADE,
    FOREIGN KEY (booking_id, trip_id, owner_id) REFERENCES public.bookings(id, trip_id, owner_id) ON DELETE SET NULL
);

-- 6. Trip Segments
CREATE TABLE IF NOT EXISTS public.trip_segments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL,
    owner_id UUID NOT NULL,
    type TEXT NOT NULL DEFAULT 'flight' CHECK (type IN ('flight', 'train', 'bus', 'ferry', 'other')),
    origin TEXT NOT NULL,
    destination TEXT NOT NULL,
    depart_local TIMESTAMPTZ,
    depart_zone TEXT DEFAULT 'Asia/Kuala_Lumpur',
    arrive_local TIMESTAMPTZ,
    arrive_zone TEXT DEFAULT 'Asia/Seoul',
    booking_id UUID,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (trip_id, owner_id) REFERENCES public.trips(id, owner_id) ON DELETE CASCADE,
    FOREIGN KEY (booking_id, trip_id, owner_id) REFERENCES public.bookings(id, trip_id, owner_id) ON DELETE SET NULL
);
