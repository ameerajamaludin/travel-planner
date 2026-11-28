-- Phase 5 Travel Tools Migration: Packing Checklist & Offline Cache Tracking

-- 1. Packing Categories
CREATE TABLE IF NOT EXISTS public.packing_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL,
    owner_id UUID NOT NULL,
    name TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (trip_id, owner_id) REFERENCES public.trips(id, owner_id) ON DELETE CASCADE,
    CONSTRAINT packing_categories_id_trip_id_owner_id_key UNIQUE (id, trip_id, owner_id)
);

-- 2. Packing Items
CREATE TABLE IF NOT EXISTS public.packing_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL,
    owner_id UUID NOT NULL,
    category_id UUID NOT NULL,
    title TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
    packed BOOLEAN NOT NULL DEFAULT false,
    purchase_required BOOLEAN NOT NULL DEFAULT false,
    budget_item_id UUID,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (trip_id, owner_id) REFERENCES public.trips(id, owner_id) ON DELETE CASCADE,
    FOREIGN KEY (category_id, trip_id, owner_id) REFERENCES public.packing_categories(id, trip_id, owner_id) ON DELETE CASCADE,
    FOREIGN KEY (budget_item_id, trip_id, owner_id) REFERENCES public.budget_items(id, trip_id, owner_id) ON DELETE SET NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_packing_items_cat ON public.packing_items(category_id);
CREATE INDEX IF NOT EXISTS idx_packing_items_trip ON public.packing_items(trip_id);

-- Triggers
DROP TRIGGER IF EXISTS set_packing_categories_updated_at ON public.packing_categories;
CREATE TRIGGER set_packing_categories_updated_at BEFORE UPDATE ON public.packing_categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS set_packing_items_updated_at ON public.packing_items;
CREATE TRIGGER set_packing_items_updated_at BEFORE UPDATE ON public.packing_items FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable RLS
ALTER TABLE public.packing_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packing_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS "Users manage packing categories" ON public.packing_categories;
CREATE POLICY "Users manage packing categories" ON public.packing_categories FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users manage packing items" ON public.packing_items;
CREATE POLICY "Users manage packing items" ON public.packing_items FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
