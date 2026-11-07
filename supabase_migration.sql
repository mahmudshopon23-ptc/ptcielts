-- ====================================================================
-- PTC IELTS SUPABASE DATABASE MIGRATION SCRIPT
-- RUN THIS IN SUPABASE SQL EDITOR (https://supabase.com/dashboard)
-- ====================================================================

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  plan TEXT NOT NULL DEFAULT 'Free' CHECK (plan IN ('Free', 'Monthly', 'Premium')),
  subscription_status TEXT NOT NULL DEFAULT 'free' CHECK (subscription_status IN ('free', 'pending', 'active', 'expired', 'cancelled')),
  subscription_start TIMESTAMPTZ,
  subscription_end TIMESTAMPTZ,
  free_mock_used BOOLEAN NOT NULL DEFAULT false,
  unlocked_test_id INTEGER DEFAULT 1,
  equipped_crown TEXT,
  target_band TEXT DEFAULT '7.5',
  exam_date TEXT,
  mobile_number TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure profiles columns exist if profiles table already existed
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='profiles' AND column_name='role') THEN
    ALTER TABLE public.profiles ADD COLUMN role TEXT NOT NULL DEFAULT 'student';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='plan') THEN
    ALTER TABLE public.profiles ADD COLUMN plan TEXT NOT NULL DEFAULT 'Free';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='profiles' AND column_name='subscription_status') THEN
    ALTER TABLE public.profiles ADD COLUMN subscription_status TEXT NOT NULL DEFAULT 'free';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='profiles' AND column_name='equipped_crown') THEN
    ALTER TABLE public.profiles ADD COLUMN equipped_crown TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='profiles' AND column_name='target_band') THEN
    ALTER TABLE public.profiles ADD COLUMN target_band TEXT DEFAULT '7.5';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='profiles' AND column_name='exam_date') THEN
    ALTER TABLE public.profiles ADD COLUMN exam_date TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='profiles' AND column_name='mobile_number') THEN
    ALTER TABLE public.profiles ADD COLUMN mobile_number TEXT;
  END IF;
END $$;


-- 2. AUTOMATIC PROFILE CREATION TRIGGER & BACKFILL
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  assigned_role TEXT;
  assigned_plan TEXT;
  assigned_sub TEXT;
BEGIN
  IF LOWER(NEW.email) IN ('ieltsptcofficial@gmail.com', 'mahmudshoponbd@gmail.com') THEN
    assigned_role := 'admin';
    assigned_plan := 'Premium';
    assigned_sub := 'active';
  ELSE
    assigned_role := 'student';
    assigned_plan := 'Free';
    assigned_sub := 'free';
  END IF;

  INSERT INTO public.profiles (
    id,
    email,
    full_name,
    avatar_url,
    role,
    plan,
    subscription_status,
    created_at,
    updated_at
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', 'IELTS Candidate'),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', NEW.raw_user_meta_data->>'picture', NULL),
    assigned_role,
    assigned_plan,
    assigned_sub,
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    updated_at = NOW();

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists and recreate
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Backfill profiles for existing auth.users who do not have a profile
INSERT INTO public.profiles (id, email, full_name, role, plan, subscription_status)
SELECT 
  u.id, 
  u.email, 
  COALESCE(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', 'IELTS Candidate'),
  CASE WHEN LOWER(u.email) IN ('ieltsptcofficial@gmail.com', 'mahmudshoponbd@gmail.com') THEN 'admin' ELSE 'student' END,
  CASE WHEN LOWER(u.email) IN ('ieltsptcofficial@gmail.com', 'mahmudshoponbd@gmail.com') THEN 'Premium' ELSE 'Free' END,
  CASE WHEN LOWER(u.email) IN ('ieltsptcofficial@gmail.com', 'mahmudshoponbd@gmail.com') THEN 'active' ELSE 'free' END
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id
WHERE p.id IS NULL;

-- Promote designated admins explicitly
UPDATE public.profiles
SET role = 'admin', plan = 'Premium', subscription_status = 'active'
WHERE LOWER(email) IN ('ieltsptcofficial@gmail.com', 'mahmudshoponbd@gmail.com');


-- 3. SUBSCRIPTIONS TABLE
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan TEXT NOT NULL DEFAULT 'Premium',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('pending', 'active', 'expired', 'cancelled', 'rejected')),
  start_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  end_date TIMESTAMPTZ,
  starts_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure starts_at and expires_at exist if table already existed
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='subscriptions' AND column_name='starts_at') THEN
    ALTER TABLE public.subscriptions ADD COLUMN starts_at TIMESTAMPTZ DEFAULT NOW();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='subscriptions' AND column_name='expires_at') THEN
    ALTER TABLE public.subscriptions ADD COLUMN expires_at TIMESTAMPTZ;
  END IF;
END $$;


-- 4. PAYMENTS TABLE
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  transaction_id TEXT NOT NULL UNIQUE,
  amount NUMERIC NOT NULL DEFAULT 0,
  payment_method TEXT NOT NULL DEFAULT 'bKash',
  sender_number TEXT,
  plan TEXT NOT NULL DEFAULT 'Premium',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  rejection_reason TEXT,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  approved_at TIMESTAMPTZ,
  approved_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- 5. TEST ATTEMPTS TABLE (Isolating Individual vs Full Mock Attempts)
CREATE TABLE IF NOT EXISTS public.test_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  test_id INTEGER NOT NULL,
  attempt_type TEXT NOT NULL CHECK (attempt_type IN ('individual', 'full_mock')),
  module TEXT NOT NULL CHECK (module IN ('listening', 'reading', 'writing', 'full_mock')),
  full_mock_id INTEGER,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'abandoned')),
  answers JSONB DEFAULT '{}'::jsonb,
  flags JSONB DEFAULT '{}'::jsonb,
  highlights JSONB DEFAULT '[]'::jsonb,
  q_highlights JSONB DEFAULT '[]'::jsonb,
  time_left INTEGER DEFAULT 3600,
  elapsed_time INTEGER DEFAULT 0,
  score NUMERIC DEFAULT 0,
  band TEXT DEFAULT '0',
  started_at TIMESTAMPTZ DEFAULT NOW(),
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for attempt lookups and isolating individual vs full_mock
CREATE INDEX IF NOT EXISTS idx_test_attempts_user_type ON public.test_attempts(user_id, attempt_type, module, test_id);


-- 6. MOCK RESULTS TABLE (Completed Test Scores for Leaderboard & Reports)
CREATE TABLE IF NOT EXISTS public.mock_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  attempt_id UUID REFERENCES public.test_attempts(id) ON DELETE CASCADE,
  test_id INTEGER NOT NULL,
  attempt_type TEXT NOT NULL DEFAULT 'individual',
  module TEXT NOT NULL,
  score NUMERIC NOT NULL DEFAULT 0,
  band NUMERIC NOT NULL DEFAULT 0,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mock_results_user ON public.mock_results(user_id);
CREATE INDEX IF NOT EXISTS idx_mock_results_submitted ON public.mock_results(submitted_at DESC);


-- 7. PROGRESS TABLE (Exam In-Progress Saved State)
CREATE TABLE IF NOT EXISTS public.progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  test_id INTEGER NOT NULL,
  attempt_type TEXT NOT NULL DEFAULT 'individual',
  module TEXT NOT NULL DEFAULT 'listening',
  full_mock_id INTEGER,
  answers JSONB DEFAULT '{}'::jsonb,
  flags JSONB DEFAULT '{}'::jsonb,
  highlights JSONB DEFAULT '[]'::jsonb,
  q_highlights JSONB DEFAULT '[]'::jsonb,
  time_left INTEGER DEFAULT 3600,
  elapsed_time INTEGER DEFAULT 0,
  is_submitted BOOLEAN DEFAULT false,
  is_simulated BOOLEAN DEFAULT false,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT unique_user_test_attempt UNIQUE (user_id, test_id, attempt_type, module)
);


-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progress ENABLE ROW LEVEL SECURITY;

-- 1. PROFILES POLICIES
DROP POLICY IF EXISTS "Public profile view" ON public.profiles;
CREATE POLICY "Public profile view" ON public.profiles
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id AND 
    -- Prevent users from changing their own role or subscription status
    role = (SELECT role FROM public.profiles WHERE id = auth.uid())
  );

DROP POLICY IF EXISTS "Admins full profiles access" ON public.profiles;
CREATE POLICY "Admins full profiles access" ON public.profiles
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- 2. SUBSCRIPTIONS POLICIES
DROP POLICY IF EXISTS "Users view own subscriptions" ON public.subscriptions;
CREATE POLICY "Users view own subscriptions" ON public.subscriptions
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Admins full subscriptions access" ON public.subscriptions;
CREATE POLICY "Admins full subscriptions access" ON public.subscriptions
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- 3. PAYMENTS POLICIES
DROP POLICY IF EXISTS "Users view own payments" ON public.payments;
CREATE POLICY "Users view own payments" ON public.payments
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users submit own payment" ON public.payments;
CREATE POLICY "Users submit own payment" ON public.payments
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Admins manage payments" ON public.payments;
CREATE POLICY "Admins manage payments" ON public.payments
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- 4. TEST ATTEMPTS POLICIES
DROP POLICY IF EXISTS "Users manage own test attempts" ON public.test_attempts;
CREATE POLICY "Users manage own test attempts" ON public.test_attempts
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Admins view all test attempts" ON public.test_attempts;
CREATE POLICY "Admins view all test attempts" ON public.test_attempts
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- 5. MOCK RESULTS POLICIES (Leaderboard requires SELECT for all authenticated)
DROP POLICY IF EXISTS "Authenticated view leaderboard mock results" ON public.mock_results;
CREATE POLICY "Authenticated view leaderboard mock results" ON public.mock_results
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Users insert own mock results" ON public.mock_results;
CREATE POLICY "Users insert own mock results" ON public.mock_results
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Admins manage mock results" ON public.mock_results;
CREATE POLICY "Admins manage mock results" ON public.mock_results
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- 6. PROGRESS POLICIES
DROP POLICY IF EXISTS "Users manage own progress" ON public.progress;
CREATE POLICY "Users manage own progress" ON public.progress
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- 7. SPEAKING RECORDINGS TABLE & POLICIES
CREATE TABLE IF NOT EXISTS public.speaking_recordings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  test_id INTEGER NOT NULL DEFAULT 1,
  test_name TEXT,
  storage_path TEXT NOT NULL,
  duration_seconds INTEGER DEFAULT 0,
  transcript TEXT DEFAULT '',
  status TEXT DEFAULT 'recorded',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.speaking_recordings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can select their own speaking recordings" ON public.speaking_recordings;
CREATE POLICY "Users can select their own speaking recordings"
  ON public.speaking_recordings
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Users can insert their own speaking recordings" ON public.speaking_recordings;
CREATE POLICY "Users can insert their own speaking recordings"
  ON public.speaking_recordings
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own speaking recordings" ON public.speaking_recordings;
CREATE POLICY "Users can update their own speaking recordings"
  ON public.speaking_recordings
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- =========================================================================
-- AI EVALUATION RATE LIMITING TRACKING TABLE (ai_usage)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.ai_usage (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  endpoint text not null,
  created_at timestamptz default now()
);

CREATE INDEX IF NOT EXISTS idx_ai_usage_user_created ON public.ai_usage (user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_ai_usage_endpoint ON public.ai_usage (endpoint);

ALTER TABLE public.ai_usage ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role full access on ai_usage" ON public.ai_usage;
CREATE POLICY "Service role full access on ai_usage"
  ON public.ai_usage
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Users can view their own ai_usage" ON public.ai_usage;
CREATE POLICY "Users can view their own ai_usage"
  ON public.ai_usage
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- =========================================================================
-- MISTAKE BANK & MODULE ATTEMPTS SCHEMA (IDEMPOTENT & NON-DESTRUCTIVE)
-- =========================================================================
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

ALTER TABLE public.mistake_bank ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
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

CREATE INDEX IF NOT EXISTS idx_mistake_bank_user_module ON public.mistake_bank (user_id, module);
CREATE INDEX IF NOT EXISTS idx_mistake_bank_user_test ON public.mistake_bank (user_id, module, test_id);
CREATE INDEX IF NOT EXISTS idx_mistake_bank_created_at ON public.mistake_bank (created_at DESC);

ALTER TABLE public.mistake_bank ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'mistake_bank' AND policyname = 'mistake_bank_owner_all'
    ) THEN
        CREATE POLICY "mistake_bank_owner_all"
            ON public.mistake_bank FOR ALL
            USING (auth.uid()::text = user_id OR user_id = current_setting('request.jwt.claim.sub', true))
            WITH CHECK (auth.uid()::text = user_id OR user_id = current_setting('request.jwt.claim.sub', true));
    END IF;
END $$;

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

ALTER TABLE public.module_attempts ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE public.module_attempts ADD COLUMN IF NOT EXISTS user_id TEXT;
ALTER TABLE public.module_attempts ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE public.module_attempts ADD COLUMN IF NOT EXISTS module TEXT;
ALTER TABLE public.module_attempts ADD COLUMN IF NOT EXISTS test_id INTEGER;
ALTER TABLE public.module_attempts ADD COLUMN IF NOT EXISTS test_name TEXT;
ALTER TABLE public.module_attempts ADD COLUMN IF NOT EXISTS band NUMERIC(3, 1);
ALTER TABLE public.module_attempts ADD COLUMN IF NOT EXISTS criteria JSONB;
ALTER TABLE public.module_attempts ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_module_attempts_user_module ON public.module_attempts (user_id, module);
CREATE INDEX IF NOT EXISTS idx_module_attempts_created_at ON public.module_attempts (created_at DESC);

ALTER TABLE public.module_attempts ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'module_attempts' AND policyname = 'module_attempts_owner_all'
    ) THEN
        CREATE POLICY "module_attempts_owner_all"
            ON public.module_attempts FOR ALL
            USING (auth.uid()::text = user_id OR user_id = current_setting('request.jwt.claim.sub', true))
            WITH CHECK (auth.uid()::text = user_id OR user_id = current_setting('request.jwt.claim.sub', true));
    END IF;
END $$;


-- ====================================================================
-- 7. ROADMAP & ONBOARDING TABLES (IDEMPOTENT & NON-DESTRUCTIVE)
-- ====================================================================

-- 1. Table: onboarding_survey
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

CREATE INDEX IF NOT EXISTS idx_onboarding_survey_user ON public.onboarding_survey (user_id);
CREATE INDEX IF NOT EXISTS idx_onboarding_survey_email ON public.onboarding_survey (email);

ALTER TABLE public.onboarding_survey ENABLE ROW LEVEL SECURITY;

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

-- 2. Table: roadmaps
CREATE TABLE IF NOT EXISTS public.roadmaps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  email TEXT,
  content JSONB NOT NULL,
  generated_from JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.roadmaps ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE public.roadmaps ADD COLUMN IF NOT EXISTS user_id TEXT;
ALTER TABLE public.roadmaps ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE public.roadmaps ADD COLUMN IF NOT EXISTS content JSONB;
ALTER TABLE public.roadmaps ADD COLUMN IF NOT EXISTS generated_from JSONB;
ALTER TABLE public.roadmaps ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_roadmaps_user_created ON public.roadmaps (user_id, created_at DESC);

ALTER TABLE public.roadmaps ENABLE ROW LEVEL SECURITY;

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

-- 3. Table: roadmap_progress
CREATE TABLE IF NOT EXISTS public.roadmap_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  task_id TEXT NOT NULL,
  done BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT uq_roadmap_progress_user_task UNIQUE (user_id, task_id)
);

ALTER TABLE public.roadmap_progress ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE public.roadmap_progress ADD COLUMN IF NOT EXISTS user_id TEXT;
ALTER TABLE public.roadmap_progress ADD COLUMN IF NOT EXISTS task_id TEXT;
ALTER TABLE public.roadmap_progress ADD COLUMN IF NOT EXISTS done BOOLEAN DEFAULT false;
ALTER TABLE public.roadmap_progress ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_roadmap_progress_user ON public.roadmap_progress (user_id);
CREATE INDEX IF NOT EXISTS idx_roadmap_progress_task ON public.roadmap_progress (user_id, task_id);

ALTER TABLE public.roadmap_progress ENABLE ROW LEVEL SECURITY;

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



