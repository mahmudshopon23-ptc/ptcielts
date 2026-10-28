-- ====================================================================
-- PTC IELTS MISTAKE BANK & MODULE ATTEMPTS SCHEMA (IDEMPOTENT & NON-DESTRUCTIVE)
-- SAFE FOR REPEATED EXECUTION WITHOUT DATA LOSS
-- ====================================================================

-- 1. Create mistake_bank table if not exists
CREATE TABLE IF NOT EXISTS public.mistake_bank (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    email TEXT,
    module TEXT NOT NULL,
    test_id INTEGER,
    test_name TEXT,
    question_no TEXT,
    question_prompt TEXT,
    user_answer TEXT,
    correct_answer TEXT,
    topic_tag TEXT,
    is_reviewed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Idempotent column additions in case table pre-existed with older schema
ALTER TABLE public.mistake_bank ADD COLUMN IF NOT EXISTS user_id TEXT;
ALTER TABLE public.mistake_bank ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE public.mistake_bank ADD COLUMN IF NOT EXISTS module TEXT;
ALTER TABLE public.mistake_bank ADD COLUMN IF NOT EXISTS test_id INTEGER;
ALTER TABLE public.mistake_bank ADD COLUMN IF NOT EXISTS test_name TEXT;
ALTER TABLE public.mistake_bank ADD COLUMN IF NOT EXISTS question_no TEXT;
ALTER TABLE public.mistake_bank ADD COLUMN IF NOT EXISTS question_prompt TEXT;
ALTER TABLE public.mistake_bank ADD COLUMN IF NOT EXISTS user_answer TEXT;
ALTER TABLE public.mistake_bank ADD COLUMN IF NOT EXISTS correct_answer TEXT;
ALTER TABLE public.mistake_bank ADD COLUMN IF NOT EXISTS topic_tag TEXT;
ALTER TABLE public.mistake_bank ADD COLUMN IF NOT EXISTS is_reviewed BOOLEAN DEFAULT FALSE;
ALTER TABLE public.mistake_bank ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- Indexes for lightning fast queries
CREATE INDEX IF NOT EXISTS idx_mistake_bank_user_module ON public.mistake_bank (user_id, module);
CREATE INDEX IF NOT EXISTS idx_mistake_bank_created_at ON public.mistake_bank (created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE public.mistake_bank ENABLE ROW LEVEL SECURITY;

-- Idempotent RLS Policies: Owner can SELECT, UPDATE, DELETE only their rows
DO $$
BEGIN
    DROP POLICY IF EXISTS "mistake_bank_owner_select" ON public.mistake_bank;
    DROP POLICY IF EXISTS "mistake_bank_owner_update" ON public.mistake_bank;
    DROP POLICY IF EXISTS "mistake_bank_owner_delete" ON public.mistake_bank;
EXCEPTION WHEN OTHERS THEN
    NULL;
END $$;

CREATE POLICY "mistake_bank_owner_select"
    ON public.mistake_bank FOR SELECT
    USING (auth.uid()::text = user_id OR user_id = current_setting('request.jwt.claim.sub', true));

CREATE POLICY "mistake_bank_owner_update"
    ON public.mistake_bank FOR UPDATE
    USING (auth.uid()::text = user_id OR user_id = current_setting('request.jwt.claim.sub', true))
    WITH CHECK (auth.uid()::text = user_id OR user_id = current_setting('request.jwt.claim.sub', true));

CREATE POLICY "mistake_bank_owner_delete"
    ON public.mistake_bank FOR DELETE
    USING (auth.uid()::text = user_id OR user_id = current_setting('request.jwt.claim.sub', true));


-- 2. Create module_attempts table if not exists
CREATE TABLE IF NOT EXISTS public.module_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    email TEXT,
    module TEXT NOT NULL,
    test_id INTEGER,
    test_name TEXT,
    band NUMERIC(3, 1),
    criteria JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Idempotent column additions in case table pre-existed
ALTER TABLE public.module_attempts ADD COLUMN IF NOT EXISTS user_id TEXT;
ALTER TABLE public.module_attempts ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE public.module_attempts ADD COLUMN IF NOT EXISTS module TEXT;
ALTER TABLE public.module_attempts ADD COLUMN IF NOT EXISTS test_id INTEGER;
ALTER TABLE public.module_attempts ADD COLUMN IF NOT EXISTS test_name TEXT;
ALTER TABLE public.module_attempts ADD COLUMN IF NOT EXISTS band NUMERIC(3, 1);
ALTER TABLE public.module_attempts ADD COLUMN IF NOT EXISTS criteria JSONB;
ALTER TABLE public.module_attempts ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_module_attempts_user_module ON public.module_attempts (user_id, module);
CREATE INDEX IF NOT EXISTS idx_module_attempts_created_at ON public.module_attempts (created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE public.module_attempts ENABLE ROW LEVEL SECURITY;

-- Idempotent RLS Policies: Owner can SELECT, UPDATE, DELETE only their rows
DO $$
BEGIN
    DROP POLICY IF EXISTS "module_attempts_owner_select" ON public.module_attempts;
    DROP POLICY IF EXISTS "module_attempts_owner_update" ON public.module_attempts;
    DROP POLICY IF EXISTS "module_attempts_owner_delete" ON public.module_attempts;
EXCEPTION WHEN OTHERS THEN
    NULL;
END $$;

CREATE POLICY "module_attempts_owner_select"
    ON public.module_attempts FOR SELECT
    USING (auth.uid()::text = user_id OR user_id = current_setting('request.jwt.claim.sub', true));

CREATE POLICY "module_attempts_owner_update"
    ON public.module_attempts FOR UPDATE
    USING (auth.uid()::text = user_id OR user_id = current_setting('request.jwt.claim.sub', true))
    WITH CHECK (auth.uid()::text = user_id OR user_id = current_setting('request.jwt.claim.sub', true));

CREATE POLICY "module_attempts_owner_delete"
    ON public.module_attempts FOR DELETE
    USING (auth.uid()::text = user_id OR user_id = current_setting('request.jwt.claim.sub', true));
