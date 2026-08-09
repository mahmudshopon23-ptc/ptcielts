-- ============================================================================
-- PTC IELTS: Complete Role-Based Authorization & Profile Migration Script
-- ============================================================================

-- 1. Create public.profiles table if it does not exist
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  full_name text,
  avatar_url text,
  role text NOT NULL DEFAULT 'student',
  plan text DEFAULT 'Free',
  free_mock_used boolean DEFAULT false,
  subscription_status text DEFAULT 'inactive',
  subscription_start timestamptz,
  subscription_end timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT profiles_role_check CHECK (role IN ('student', 'admin'))
);

-- Indexes for rapid lookup and authorization checks
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(lower(email));
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

-- 2. SECURITY DEFINER helper function to verify if current authenticated user is Admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$;

-- 3. Automatic Profile Creation Trigger Function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_email text;
  assigned_role text;
BEGIN
  user_email := lower(trim(coalesce(NEW.email, '')));
  
  -- Strict assignment: Only designated emails get 'admin' on registration, all others get 'student'
  IF user_email IN ('ieltsptcofficial@gmail.com', 'mahmudshoponbd@gmail.com') THEN
    assigned_role := 'admin';
  ELSE
    assigned_role := 'student';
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
    coalesce(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url',
    assigned_role,
    CASE WHEN assigned_role = 'admin' THEN 'Premium' ELSE 'Free' END,
    CASE WHEN assigned_role = 'admin' THEN 'active' ELSE 'inactive' END,
    now(),
    now()
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = coalesce(public.profiles.full_name, EXCLUDED.full_name),
    avatar_url = coalesce(public.profiles.avatar_url, EXCLUDED.avatar_url),
    role = CASE
      WHEN lower(trim(coalesce(EXCLUDED.email, ''))) IN ('ieltsptcofficial@gmail.com', 'mahmudshoponbd@gmail.com') THEN 'admin'
      ELSE public.profiles.role
    END,
    updated_at = now();

  RETURN NEW;
END;
$$;

-- Attach trigger to auth.users table
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 4. Promote designated admin accounts
UPDATE public.profiles
SET 
  role = 'admin', 
  plan = 'Premium', 
  subscription_status = 'active',
  updated_at = now()
WHERE lower(trim(email)) IN ('ieltsptcofficial@gmail.com', 'mahmudshoponbd@gmail.com');

-- Ensure all other users default to 'student'
UPDATE public.profiles
SET role = 'student'
WHERE role IS NULL OR (role NOT IN ('student', 'admin') AND lower(trim(coalesce(email, ''))) NOT IN ('ieltsptcofficial@gmail.com', 'mahmudshoponbd@gmail.com'));

-- 5. Enable Row Level Security (RLS) on public.profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Drop old policies to prevent duplication
DROP POLICY IF EXISTS "Profiles select policy" ON public.profiles;
DROP POLICY IF EXISTS "Profiles insert policy" ON public.profiles;
DROP POLICY IF EXISTS "Users update own profile" ON public.profiles;

-- RLS Policy 1: Users can view their own profile OR Admins can view all profiles
CREATE POLICY "Profiles select policy"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  auth.uid() = id OR public.is_admin()
);

-- RLS Policy 2: Authenticated users can insert their own profile
CREATE POLICY "Profiles insert policy"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = id
);

-- RLS Policy 3: Users can update personal fields; CANNOT self-promote role or plan
CREATE POLICY "Users update own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING (
  auth.uid() = id OR public.is_admin()
)
WITH CHECK (
  public.is_admin() OR (
    auth.uid() = id 
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
    AND plan = (SELECT p.plan FROM public.profiles p WHERE p.id = auth.uid())
  )
);
