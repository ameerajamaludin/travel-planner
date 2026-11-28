-- Phase 4 AI Planning & Grounded Research Migration

-- 1. Research Collections
CREATE TABLE IF NOT EXISTS public.research_collections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL,
    owner_id UUID NOT NULL,
    name TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (trip_id, owner_id) REFERENCES public.trips(id, owner_id) ON DELETE CASCADE
);

-- 2. Research Items (Saved Library)
CREATE TABLE IF NOT EXISTS public.research_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL,
    owner_id UUID NOT NULL,
    collection_id UUID REFERENCES public.research_collections(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    summary TEXT,
    url TEXT,
    language TEXT DEFAULT 'en',
    verified_at TIMESTAMPTZ,
    freshness_type TEXT DEFAULT 'restaurants',
    estimated_price JSONB,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (trip_id, owner_id) REFERENCES public.trips(id, owner_id) ON DELETE CASCADE
);

-- 3. Research Runs
CREATE TABLE IF NOT EXISTS public.research_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL,
    owner_id UUID NOT NULL,
    query_redacted TEXT NOT NULL,
    mode TEXT NOT NULL DEFAULT 'Auto' CHECK (mode IN ('Quick', 'Auto', 'Deep')),
    languages_observed JSONB DEFAULT '[]'::jsonb,
    status TEXT NOT NULL DEFAULT 'completed',
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    finished_at TIMESTAMPTZ,
    FOREIGN KEY (trip_id, owner_id) REFERENCES public.trips(id, owner_id) ON DELETE CASCADE
);

-- 4. Research Sources (Citations & Grounding Metadata)
CREATE TABLE IF NOT EXISTS public.research_sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    run_id UUID NOT NULL REFERENCES public.research_runs(id) ON DELETE CASCADE,
    trip_id UUID NOT NULL,
    owner_id UUID NOT NULL,
    url TEXT NOT NULL,
    title TEXT NOT NULL,
    source_class TEXT NOT NULL DEFAULT 'C' CHECK (source_class IN ('A', 'B', 'C', 'D', 'U')),
    published_at TIMESTAMPTZ,
    retrieved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    access_status TEXT NOT NULL DEFAULT 'accessible',
    evidence JSONB DEFAULT '{}'::jsonb,
    FOREIGN KEY (trip_id, owner_id) REFERENCES public.trips(id, owner_id) ON DELETE CASCADE
);

-- 5. Booking Extractions (PDF Extractions)
CREATE TABLE IF NOT EXISTS public.booking_extractions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL REFERENCES public.booking_documents(id) ON DELETE CASCADE,
    trip_id UUID NOT NULL,
    owner_id UUID NOT NULL,
    extracted JSONB NOT NULL,
    field_evidence JSONB DEFAULT '{}'::jsonb,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'confirmed', 'discarded', 'failed')),
    model TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (trip_id, owner_id) REFERENCES public.trips(id, owner_id) ON DELETE CASCADE
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_research_items_trip ON public.research_items(trip_id, collection_id);
CREATE INDEX IF NOT EXISTS idx_sources_run ON public.research_sources(run_id);
CREATE INDEX IF NOT EXISTS idx_extractions_doc ON public.booking_extractions(document_id);

-- Triggers
DROP TRIGGER IF EXISTS set_research_collections_updated_at ON public.research_collections;
CREATE TRIGGER set_research_collections_updated_at BEFORE UPDATE ON public.research_collections FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS set_research_items_updated_at ON public.research_items;
CREATE TRIGGER set_research_items_updated_at BEFORE UPDATE ON public.research_items FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS set_booking_extractions_updated_at ON public.booking_extractions;
CREATE TRIGGER set_booking_extractions_updated_at BEFORE UPDATE ON public.booking_extractions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable RLS
ALTER TABLE public.research_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.research_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.research_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.research_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_extractions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS "Users manage research collections" ON public.research_collections;
CREATE POLICY "Users manage research collections" ON public.research_collections FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users manage research items" ON public.research_items;
CREATE POLICY "Users manage research items" ON public.research_items FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users manage research runs" ON public.research_runs;
CREATE POLICY "Users manage research runs" ON public.research_runs FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users manage research sources" ON public.research_sources;
CREATE POLICY "Users manage research sources" ON public.research_sources FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users manage booking extractions" ON public.booking_extractions;
CREATE POLICY "Users manage booking extractions" ON public.booking_extractions FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
