-- ====================================================================
-- PTC IELTS ROADMAP & ONBOARDING MIGRATION (STRICTLY NON-DESTRUCTIVE & IDEMPOTENT)
-- SAFE FOR REPEATED EXECUTION WITHOUT ANY DATA LOSS
-- NEVER DROPS, TRUNCATES, OR REMOVES DATA FROM EXISTING TABLES
-- ====================================================================

-- 1. Ensure public.onboarding_survey table exists
CREATE TABLE IF NOT EXISTS public.onboarding_survey (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT UNIQUE NOT NULL,
  email TEXT,
  target_band NUMERIC(3, 1) NOT NULL DEFAULT 7.5,
  current_band NUMERIC(3, 1) NOT NULL DEFAULT 6.0,
  test_type TEXT NOT NULL DEFAULT 'Academic',
  exam_date TEXT,
  prep_duration_weeks INTEGER NOT NULL DEFAULT 8,
  occupation TEXT DEFAULT 'ছাত্র/ছাত্রী',
  daily_study_hours TEXT DEFAULT '১-২ ঘণ্টা',
  study_time_pref TEXT DEFAULT 'রাত',
  hardest_module TEXT DEFAULT 'লিসেনিং',
  second_hardest_module TEXT,
  weakness_details JSONB DEFAULT '[]'::jsonb,
  speaking_partner BOOLEAN DEFAULT false,
  biggest_challenge TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Idempotent column additions for onboarding_survey
ALTER TABLE public.onboarding_survey ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE public.onboarding_survey ADD COLUMN IF NOT EXISTS user_id TEXT;
ALTER TABLE public.onboarding_survey ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE public.onboarding_survey ADD COLUMN IF NOT EXISTS target_band NUMERIC(3, 1) DEFAULT 7.5;
ALTER TABLE public.onboarding_survey ADD COLUMN IF NOT EXISTS current_band NUMERIC(3, 1) DEFAULT 6.0;
ALTER TABLE public.onboarding_survey ADD COLUMN IF NOT EXISTS test_type TEXT DEFAULT 'Academic';
ALTER TABLE public.onboarding_survey ADD COLUMN IF NOT EXISTS exam_date TEXT;
ALTER TABLE public.onboarding_survey ADD COLUMN IF NOT EXISTS prep_duration_weeks INTEGER DEFAULT 8;
ALTER TABLE public.onboarding_survey ADD COLUMN IF NOT EXISTS occupation TEXT DEFAULT 'ছাত্র/ছাত্রী';
ALTER TABLE public.onboarding_survey ADD COLUMN IF NOT EXISTS daily_study_hours TEXT DEFAULT '১-২ ঘণ্টা';
ALTER TABLE public.onboarding_survey ADD COLUMN IF NOT EXISTS study_time_pref TEXT DEFAULT 'রাত';
ALTER TABLE public.onboarding_survey ADD COLUMN IF NOT EXISTS hardest_module TEXT DEFAULT 'লিসেনিং';
ALTER TABLE public.onboarding_survey ADD COLUMN IF NOT EXISTS second_hardest_module TEXT;
ALTER TABLE public.onboarding_survey ADD COLUMN IF NOT EXISTS weakness_details JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.onboarding_survey ADD COLUMN IF NOT EXISTS speaking_partner BOOLEAN DEFAULT false;
ALTER TABLE public.onboarding_survey ADD COLUMN IF NOT EXISTS biggest_challenge TEXT;
ALTER TABLE public.onboarding_survey ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE public.onboarding_survey ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Indexes for onboarding_survey
CREATE INDEX IF NOT EXISTS idx_onboarding_survey_user ON public.onboarding_survey (user_id);
CREATE INDEX IF NOT EXISTS idx_onboarding_survey_email ON public.onboarding_survey (email);

-- Enable RLS for onboarding_survey
ALTER TABLE public.onboarding_survey ENABLE ROW LEVEL SECURITY;

-- Idempotent RLS Policies for onboarding_survey (never destructive)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'onboarding_survey' AND policyname = 'onboarding_survey_owner_all'
  ) THEN
    CREATE POLICY "onboarding_survey_owner_all"
      ON public.onboarding_survey FOR ALL
      USING (auth.uid()::text = user_id OR user_id = current_setting('request.jwt.claim.sub', true))
      WITH CHECK (auth.uid()::text = user_id OR user_id = current_setting('request.jwt.claim.sub', true));
  END IF;
END $$;


-- 2. Ensure public.roadmaps table exists
CREATE TABLE IF NOT EXISTS public.roadmaps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  email TEXT,
  content JSONB NOT NULL,
  generated_from JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Idempotent column additions for roadmaps
ALTER TABLE public.roadmaps ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE public.roadmaps ADD COLUMN IF NOT EXISTS user_id TEXT;
ALTER TABLE public.roadmaps ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE public.roadmaps ADD COLUMN IF NOT EXISTS content JSONB;
ALTER TABLE public.roadmaps ADD COLUMN IF NOT EXISTS generated_from JSONB;
ALTER TABLE public.roadmaps ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

-- Indexes for roadmaps
CREATE INDEX IF NOT EXISTS idx_roadmaps_user_created ON public.roadmaps (user_id, created_at DESC);

-- Enable RLS for roadmaps
ALTER TABLE public.roadmaps ENABLE ROW LEVEL SECURITY;

-- Idempotent RLS Policies for roadmaps
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'roadmaps' AND policyname = 'roadmaps_owner_all'
  ) THEN
    CREATE POLICY "roadmaps_owner_all"
      ON public.roadmaps FOR ALL
      USING (auth.uid()::text = user_id OR user_id = current_setting('request.jwt.claim.sub', true))
      WITH CHECK (auth.uid()::text = user_id OR user_id = current_setting('request.jwt.claim.sub', true));
  END IF;
END $$;


-- 3. Ensure public.roadmap_progress table exists
CREATE TABLE IF NOT EXISTS public.roadmap_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  task_id TEXT NOT NULL,
  done BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT uq_roadmap_progress_user_task UNIQUE (user_id, task_id)
);

-- Idempotent column additions for roadmap_progress
ALTER TABLE public.roadmap_progress ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE public.roadmap_progress ADD COLUMN IF NOT EXISTS user_id TEXT;
ALTER TABLE public.roadmap_progress ADD COLUMN IF NOT EXISTS task_id TEXT;
ALTER TABLE public.roadmap_progress ADD COLUMN IF NOT EXISTS done BOOLEAN DEFAULT false;
ALTER TABLE public.roadmap_progress ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Indexes for roadmap_progress
CREATE INDEX IF NOT EXISTS idx_roadmap_progress_user ON public.roadmap_progress (user_id);
CREATE INDEX IF NOT EXISTS idx_roadmap_progress_task ON public.roadmap_progress (user_id, task_id);

-- Enable RLS for roadmap_progress
ALTER TABLE public.roadmap_progress ENABLE ROW LEVEL SECURITY;

-- Idempotent RLS Policies for roadmap_progress
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'roadmap_progress' AND policyname = 'roadmap_progress_owner_all'
  ) THEN
    CREATE POLICY "roadmap_progress_owner_all"
      ON public.roadmap_progress FOR ALL
      USING (auth.uid()::text = user_id OR user_id = current_setting('request.jwt.claim.sub', true))
      WITH CHECK (auth.uid()::text = user_id OR user_id = current_setting('request.jwt.claim.sub', true));
  END IF;
END $$;
