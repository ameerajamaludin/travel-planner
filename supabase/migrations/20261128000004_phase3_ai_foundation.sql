-- Phase 3 AI Foundation Migration: Credentials, Chats, Proposals, Usage

-- 1. AI Credentials (Server-only, encrypted at rest)
CREATE TABLE IF NOT EXISTS public.user_ai_credentials (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    ciphertext TEXT NOT NULL,
    nonce TEXT NOT NULL,
    tag TEXT NOT NULL,
    key_version INTEGER NOT NULL DEFAULT 1,
    model TEXT NOT NULL DEFAULT 'gemini-3.6-flash',
    validated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. AI Settings
CREATE TABLE IF NOT EXISTS public.user_ai_settings (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    research_mode TEXT NOT NULL DEFAULT 'Auto' CHECK (research_mode IN ('Quick', 'Auto', 'Deep')),
    token_limit INTEGER NOT NULL DEFAULT 16000,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Trip Chats
CREATE TABLE IF NOT EXISTS public.trip_chats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL UNIQUE,
    owner_id UUID NOT NULL,
    summary TEXT,
    summary_through_message_id UUID,
    summary_revision INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (trip_id, owner_id) REFERENCES public.trips(id, owner_id) ON DELETE CASCADE,
    CONSTRAINT trip_chats_id_trip_id_owner_id_key UNIQUE (id, trip_id, owner_id)
);

-- 4. Chat Messages
CREATE TABLE IF NOT EXISTS public.chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chat_id UUID NOT NULL REFERENCES public.trip_chats(id) ON DELETE CASCADE,
    trip_id UUID NOT NULL,
    owner_id UUID NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('user', 'model', 'system')),
    content TEXT NOT NULL,
    structured_parts JSONB NOT NULL DEFAULT '[]'::jsonb,
    status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('streaming', 'completed', 'failed', 'cancelled')),
    client_request_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (trip_id, owner_id) REFERENCES public.trips(id, owner_id) ON DELETE CASCADE
);

-- 5. AI Actions (Grouped Proposals)
CREATE TABLE IF NOT EXISTS public.ai_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chat_id UUID REFERENCES public.trip_chats(id) ON DELETE SET NULL,
    trip_id UUID NOT NULL,
    owner_id UUID NOT NULL,
    operations JSONB NOT NULL,
    server_diff JSONB,
    base_trip_revision INTEGER NOT NULL,
    base_profile_revision INTEGER,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'applied', 'rejected', 'stale', 'failed')),
    expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '24 hours'),
    applied_at TIMESTAMPTZ,
    idempotency_key TEXT UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (trip_id, owner_id) REFERENCES public.trips(id, owner_id) ON DELETE CASCADE
);

-- 6. AI Usage Stats
CREATE TABLE IF NOT EXISTS public.ai_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    model TEXT NOT NULL,
    operation TEXT NOT NULL,
    input_tokens INTEGER NOT NULL DEFAULT 0,
    output_tokens INTEGER NOT NULL DEFAULT 0,
    grounded_calls INTEGER NOT NULL DEFAULT 0,
    observed_queries INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'success',
    pricing_version TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_messages_chat ON public.chat_messages(chat_id, created_at);
CREATE INDEX IF NOT EXISTS idx_actions_trip ON public.ai_actions(trip_id, status);
CREATE INDEX IF NOT EXISTS idx_usage_owner ON public.ai_usage(owner_id, created_at);

-- Triggers
DROP TRIGGER IF EXISTS set_user_ai_credentials_updated_at ON public.user_ai_credentials;
CREATE TRIGGER set_user_ai_credentials_updated_at BEFORE UPDATE ON public.user_ai_credentials FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS set_user_ai_settings_updated_at ON public.user_ai_settings;
CREATE TRIGGER set_user_ai_settings_updated_at BEFORE UPDATE ON public.user_ai_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS set_trip_chats_updated_at ON public.trip_chats;
CREATE TRIGGER set_trip_chats_updated_at BEFORE UPDATE ON public.trip_chats FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS set_chat_messages_updated_at ON public.chat_messages;
CREATE TRIGGER set_chat_messages_updated_at BEFORE UPDATE ON public.chat_messages FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS set_ai_actions_updated_at ON public.ai_actions;
CREATE TRIGGER set_ai_actions_updated_at BEFORE UPDATE ON public.ai_actions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable RLS
ALTER TABLE public.user_ai_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_ai_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_usage ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Credentials: NO SELECT FOR CLIENTS (server functions access via privileged context only)
DROP POLICY IF EXISTS "No client select for credentials" ON public.user_ai_credentials;

DROP POLICY IF EXISTS "Users manage ai settings" ON public.user_ai_settings;
CREATE POLICY "Users manage ai settings" ON public.user_ai_settings FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage trip chats" ON public.trip_chats;
CREATE POLICY "Users manage trip chats" ON public.trip_chats FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users manage chat messages" ON public.chat_messages;
CREATE POLICY "Users manage chat messages" ON public.chat_messages FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users manage ai actions" ON public.ai_actions;
CREATE POLICY "Users manage ai actions" ON public.ai_actions FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users view ai usage" ON public.ai_usage;
CREATE POLICY "Users view ai usage" ON public.ai_usage FOR SELECT USING (auth.uid() = owner_id);
