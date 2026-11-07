-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Create PROFILES table
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  full_name text,
  avatar_url text,
  plan text default 'Free' check (plan in ('Free', 'Monthly', 'Premium')),
  free_mock_used boolean default false,
  subscription_status text default 'free',
  subscription_start timestamptz,
  subscription_end timestamptz,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

-- 2. Create MOCK_RESULTS table
create table if not exists public.mock_results (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  module text check (module in ('Listening', 'Reading', 'Writing', 'Speaking')) not null,
  score numeric,
  band numeric,
  submitted_at timestamptz default timezone('utc'::text, now()) not null
);

-- 3. Create SUBSCRIPTIONS table
create table if not exists public.subscriptions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  plan text not null,
  status text not null,
  start_date timestamptz not null,
  end_date timestamptz not null
);

-- 4. Create PAYMENTS table
create table if not exists public.payments (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  amount numeric not null,
  payment_method text not null,
  transaction_id text unique,
  status text not null,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.mock_results enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;

-- Create Policies for RLS
drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "Users can update non-sensitive profile fields" on public.profiles;
create policy "Users can update non-sensitive profile fields" on public.profiles
  for update using (auth.uid() = id)
  with check (
    auth.uid() = id AND
    plan IS NOT DISTINCT FROM (select plan from public.profiles where id = auth.uid()) AND
    subscription_status IS NOT DISTINCT FROM (select subscription_status from public.profiles where id = auth.uid()) AND
    subscription_start IS NOT DISTINCT FROM (select subscription_start from public.profiles where id = auth.uid()) AND
    subscription_end IS NOT DISTINCT FROM (select subscription_end from public.profiles where id = auth.uid())
  );

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile" on public.profiles
  for insert with check (auth.uid() = id);

-- Mock Results Policies
drop policy if exists "Users can view their own mock results" on public.mock_results;
create policy "Users can view their own mock results" on public.mock_results
  for select using (auth.uid() = user_id);

drop policy if exists "Users can insert their own mock results" on public.mock_results;
create policy "Users can insert their own mock results" on public.mock_results
  for insert with check (auth.uid() = user_id);

drop policy if exists "Users can update their own mock results" on public.mock_results;
create policy "Users can update their own mock results" on public.mock_results
  for update using (auth.uid() = user_id);

-- Subscriptions Policies
drop policy if exists "Users can view their own subscriptions" on public.subscriptions;
create policy "Users can view their own subscriptions" on public.subscriptions
  for select using (auth.uid() = user_id);

drop policy if exists "Users can insert their own subscriptions" on public.subscriptions;
create policy "Users can insert their own subscriptions" on public.subscriptions
  for insert with check (auth.uid() = user_id);

-- Payments Policies
drop policy if exists "Users can view their own payments" on public.payments;
create policy "Users can view their own payments" on public.payments
  for select using (auth.uid() = user_id);

drop policy if exists "Users can insert their own payments" on public.payments;
create policy "Users can insert their own payments" on public.payments
  for insert with check (auth.uid() = user_id);

-- Create a trigger to automatically insert a profile when a new user signs up in auth.users
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, plan, free_mock_used, subscription_status)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', 'IELTS Candidate'),
    new.raw_user_meta_data->>'avatar_url',
    'Free',
    false,
    'free'
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ========================================================
-- COMMUNITY MULTIPLAYER ENGINE AND SYSTEM TABLES
-- ========================================================

-- 5. Create USER_ROLES table (Muting/Banning/Mod Roles)
create table if not exists public.user_roles (
  user_id uuid references public.profiles(id) on delete cascade primary key,
  role text default 'student' check (role in ('student', 'moderator', 'admin')),
  is_muted boolean default false,
  is_banned boolean default false,
  updated_at timestamptz default timezone('utc'::text, now()) not null
);

-- 6. Create COMMUNITY_CHANNELS table
create table if not exists public.community_channels (
  id text primary key,
  name text not null,
  description text,
  is_vip boolean default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

-- 7. Create COMMUNITY_MESSAGES table
create table if not exists public.community_messages (
  id uuid default gen_random_uuid() primary key,
  channel_id text references public.community_channels(id) on delete cascade not null,
  sender_id uuid references public.profiles(id) on delete cascade,
  sender_name text not null,
  sender_email text not null,
  sender_avatar text,
  sender_is_premium boolean default false,
  sender_is_admin boolean default false,
  content text not null,
  timestamp timestamptz default timezone('utc'::text, now()) not null,
  parent_id uuid references public.community_messages(id) on delete cascade, -- Reply Support
  reactions jsonb default '[]'::jsonb, -- Emoji Reactions Storage
  is_pinned boolean default false, -- Pinned status
  edited_at timestamptz,
  deleted_at timestamptz,
  files jsonb default '[]'::jsonb -- Shared file links [ { name, url, type } ]
);

-- 8. Create NOTIFICATIONS table
create table if not exists public.notifications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  type text check (type in ('new_message', 'mention', 'reply')) not null,
  source_user_name text,
  message_id uuid references public.community_messages(id) on delete cascade,
  content text not null,
  is_read boolean default false,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

-- 9. Create STUDY_STREAKS table
create table if not exists public.study_streaks (
  user_id uuid references public.profiles(id) on delete cascade primary key,
  current_streak integer default 0 not null,
  highest_streak integer default 0 not null,
  last_activity_date date,
  updated_at timestamptz default timezone('utc'::text, now()) not null
);

-- 10. Create LEADERBOARDS table
create table if not exists public.leaderboards (
  id uuid default gen_random_uuid() primary key,
  category text check (category in ('Reading', 'Listening', 'Writing', 'Speaking', 'Overall', 'Activity')) not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  score numeric not null,
  rank integer,
  week_start date default current_date not null,
  updated_at timestamptz default timezone('utc'::text, now()) not null
);

-- 11. Create ACHIEVEMENTS table
create table if not exists public.achievements (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  badge_key text not null,
  unlocked_at timestamptz default timezone('utc'::text, now()) not null,
  constraint unique_user_badge unique (user_id, badge_key)
);

-- 12. Create RESOURCES table
create table if not exists public.resources (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  file_url text not null,
  category text not null, -- PDF, Vocabulary, Cambridge, Grammar, Sample
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

-- 13. Create PROGRESS table (Test & Practice Station progress state)
create table if not exists public.progress (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  test_id integer not null,
  answers jsonb default '{}'::jsonb,
  flags jsonb default '{}'::jsonb,
  highlights jsonb default '[]'::jsonb,
  q_highlights jsonb default '[]'::jsonb,
  time_left integer default 3600,
  elapsed_time integer default 0,
  is_submitted boolean default false,
  is_simulated boolean default false,
  updated_at timestamptz default timezone('utc'::text, now()) not null,
  constraint unique_user_test unique (user_id, test_id)
);

-- ========================================================
-- ROW LEVEL SECURITY (RLS) FOR NEW TABLES
-- ========================================================

alter table public.user_roles enable row level security;
alter table public.community_channels enable row level security;
alter table public.community_messages enable row level security;
alter table public.notifications enable row level security;
alter table public.study_streaks enable row level security;
alter table public.leaderboards enable row level security;
alter table public.achievements enable row level security;
alter table public.resources enable row level security;
alter table public.progress enable row level security;

-- Roles Policies
drop policy if exists "Anyone can view user roles" on public.user_roles;
create policy "Anyone can view user roles" on public.user_roles
  for select using (true);

drop policy if exists "Admins can update user roles" on public.user_roles;
create policy "Admins can update user roles" on public.user_roles
  for all using (
    exists (
      select 1 from public.user_roles
      where user_roles.user_id = auth.uid() and user_roles.role = 'admin'
    )
  );

-- Channels Policies
drop policy if exists "Authenticated users can select channels" on public.community_channels;
create policy "Authenticated users can select channels" on public.community_channels
  for select using (auth.uid() is not null);

drop policy if exists "Admins can manage channels" on public.community_channels;
create policy "Admins can manage channels" on public.community_channels
  for all using (
    exists (
      select 1 from public.user_roles
      where user_roles.user_id = auth.uid() and user_roles.role = 'admin'
    )
  );

-- Messages Policies
drop policy if exists "Authenticated users can select community messages" on public.community_messages;
create policy "Authenticated users can select community messages" on public.community_messages
  for select using (auth.uid() is not null);

drop policy if exists "Users can insert their own messages if not muted" on public.community_messages;
create policy "Users can insert their own messages if not muted" on public.community_messages
  for insert with check (
    auth.uid() = sender_id and not exists (
      select 1 from public.user_roles
      where user_roles.user_id = auth.uid() and user_roles.is_muted = true
    )
  );

drop policy if exists "Users can update their own messages" on public.community_messages;
create policy "Users can update their own messages" on public.community_messages
  for update using (auth.uid() = sender_id);

drop policy if exists "Users can delete their own messages" on public.community_messages;
create policy "Users can delete their own messages" on public.community_messages
  for delete using (auth.uid() = sender_id);

drop policy if exists "Admins and moderators can delete any message" on public.community_messages;
create policy "Admins and moderators can delete any message" on public.community_messages
  for delete using (
    exists (
      select 1 from public.user_roles
      where user_roles.user_id = auth.uid() and user_roles.role in ('admin', 'moderator')
    )
  );

-- Notifications Policies
drop policy if exists "Users can manage their own notifications" on public.notifications;
create policy "Users can manage their own notifications" on public.notifications
  for all using (auth.uid() = user_id);

-- Study Streaks Policies
drop policy if exists "Users can view all study streaks" on public.study_streaks;
create policy "Users can view all study streaks" on public.study_streaks
  for select using (auth.uid() is not null);

drop policy if exists "Users can manage their own study streaks" on public.study_streaks;
create policy "Users can manage their own study streaks" on public.study_streaks
  for all using (auth.uid() = user_id);

-- Leaderboards Policies
drop policy if exists "Anyone can view leaderboards" on public.leaderboards;
create policy "Anyone can view leaderboards" on public.leaderboards
  for select using (true);

-- Achievements Policies
drop policy if exists "Anyone can view achievements" on public.achievements;
create policy "Anyone can view achievements" on public.achievements
  for select using (true);

drop policy if exists "System can manage achievements" on public.achievements;
create policy "System can manage achievements" on public.achievements
  for all using (auth.uid() is not null);

-- Resources Policies
drop policy if exists "Anyone can view resources" on public.resources;
create policy "Anyone can view resources" on public.resources
  for select using (true);

drop policy if exists "Admins can manage resources" on public.resources;
create policy "Admins can manage resources" on public.resources
  for all using (
    exists (
      select 1 from public.user_roles
      where user_roles.user_id = auth.uid() and user_roles.role = 'admin'
    )
  );

-- Progress Policies
drop policy if exists "Anyone can view progress" on public.progress;
create policy "Anyone can view progress" on public.progress
  for select using (true);

drop policy if exists "Anyone can manage progress" on public.progress;
create policy "Anyone can manage progress" on public.progress
  for all using (true);

-- AI Usage Rate Limiting Table
create table if not exists public.ai_usage (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  endpoint text not null,
  created_at timestamptz default now()
);

create index if not exists idx_ai_usage_user_created on public.ai_usage (user_id, created_at);
create index if not exists idx_ai_usage_endpoint on public.ai_usage (endpoint);

alter table public.ai_usage enable row level security;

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
-- ROADMAP & ONBOARDING TABLES (IDEMPOTENT & NON-DESTRUCTIVE)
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




