# Personalized Onboarding Survey + AI Study Roadmap

A personalized first-time onboarding survey and intelligent weekly study roadmap engine for PTC IELTS students. Upon first sign-in, students complete a guided survey that is synthesized with their real mock test scores and Mistake Bank performance to generate an AI-tailored study timeline leading up to their exam date.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> The following architectural decisions were aligned via interactive clarification and will govern the build:

- **Confirmed Decision 1 (First-Time Detection)**: Existing users who signed up before this feature will see the onboarding survey on their next visit if no survey record exists in the database.
- **Confirmed Decision 2 (AI Generation Model)**: Powered by Gemini 2.5 Flash for high-speed, reliable structured JSON output, with a server-side OpenRouter fallback chain for resilient multi-provider redundancy.
- **Confirmed Decision 3 (Task Progress Sync)**: Real-time optimistic autosave on task checkbox toggle, immediately updating local state and syncing to the `roadmap_progress` database table via authenticated Bearer API.

---

## 1. Overview & Core Concept

### What It Does
When a student signs in, the system checks whether they have completed their onboarding profile. If not, a distraction-free, full-screen survey collects essential exam parameters (exam date, target band, daily study hours, hardest module, and contact info). 

The backend synthesizes these answers with their authentic database performance (test attempts, module bands, and Mistake Bank error clusters). Gemini 2.5 Flash creates an adaptive, week-by-week IELTS study roadmap. Students can view and interact with this roadmap anytime via a new "Roadmap" option in the top "More" menu.

```
┌──────────────────┐     ┌─────────────────────┐     ┌───────────────────────┐
│ First-Time User  │ ──> │ Onboarding Survey   │ ──> │ Real Database Context │
│ Authenticated    │     │ 7-Step Overlay      │     │ (Bands, Tests, Errors)│
└──────────────────┘     └─────────────────────┘     └───────────┬───────────┘
                                                                 │
                                                                 ▼
┌──────────────────┐     ┌─────────────────────┐     ┌───────────────────────┐
│ Interactive      │ <── │ Supabase Storage    │ <── │ Gemini 2.5 Flash      │
│ S-Curve Timeline │     │ (roadmaps & state)  │     │ Structured Roadmap    │
└──────────────────┘     └─────────────────────┘     └───────────────────────┘
```

### Target Audience & Persona
IELTS Academic test-takers who need structured, accountable guidance. Instead of a generic study schedule, students receive targeted practice allocations focused directly on their identified weaknesses.

### Key Value
- **Zero Ambiguity**: Students know exactly what to study each day and each week.
- **Data Authenticity**: Real Mistake Bank items and mock scores dictate the focus modules.
- **Exam Readiness**: Interactive countdown and milestone mock tests align study pace with the actual exam date.

---

## 2. User Experience & Visual Design

### Key User Flows

#### Flow 1: First-Time Sign-In Survey
1. User logs in with email/password or Google OAuth.
2. An overlay activates with a smooth backdrop blur (`backdrop-blur-xl`) and royal brand tones (PTC Navy `#002147` with warm gold `#c5a059` highlights).
3. **Step 1 — Full Name**: Pre-filled from account profile or email prefix, editable.
4. **Step 2 — Phone Number**: Bangladeshi phone number validation (`01XXXXXXXXX`).
5. **Step 3 — WhatsApp Number**: Numeric input with "Same as my phone number" auto-fill toggle.
6. **Step 4 — Exam Date**: Visual date picker (future dates only) + "Not decided yet" toggle (defaults to 8-week timeline).
7. **Step 5 — Target Band**: Interactive visual pill scale (`6.0` to `9.0`), instantly synchronized with `ptc_target_band` and `ielts_target_band`.
8. **Step 6 — Hardest Module**: Single-select card choice: Listening, Reading, Writing, Speaking.
9. **Step 7 — Daily Study Hours**: `< 1 hour`, `1–2 hours`, `2–4 hours`, or `4+ hours`.
10. **Step 8 (Optional) — Current Level**: Text input for previous score or self-assessment.
11. Upon completion, data posts to `/api/onboarding/save`, the overlay closes with a celebratory welcome toast, and the student lands on their dashboard.

#### Flow 2: Accessing the Roadmap Page
1. User opens the top navigation **More** dropdown and clicks **Roadmap** (badged with a Compass/Milestone icon).
2. The page renders one of three states:
   - **Survey Incomplete**: Friendly banner explaining benefits with a button to open the survey.
   - **Survey Complete, No Roadmap**: Clean CTA to "Generate My Personalized Study Roadmap" with estimated generation time (~3s).
   - **Roadmap Active**: Full interactive S-curve visual timeline.

#### Flow 3: Interactive S-Curve Timeline
- **Header HUD**: Days remaining until exam, current vs. target band, and overall checklist progress percentage (`34% Completed`).
- **Visual S-Curve Path**: An SVG curved pathway connecting weekly milestone nodes down the screen.
- **Weekly Cards**:
  - Week number badge and title (e.g., *Week 1: Listening Foundation & Core Vocabulary*).
  - Target modules chips with distinct colors (Listening: Sky, Reading: Indigo, Writing: Emerald, Speaking: Rose).
  - Goal statement and milestone marker.
  - Interactive task checklist: Course lessons, Practice tests, Mistake Bank reviews, and Rest days.
  - Clicking a checkbox instantly checks the task, plays a subtle feedback vibration/animation, and autosaves to the database.
- **Current Week Glow**: The active calendar week has a glowing pulse ring; previous weeks are marked completed or dimmed; future weeks remain locked/upcoming.
- **Regenerate Button**: Allows updating if exam dates or goals shift (rate-limited to 3/day).

---

## 3. Key Product Decisions & Trade-Offs

| Decision | Chosen Approach | Why | Alternatives Considered |
| :--- | :--- | :--- | :--- |
| **Survey Presentation** | Full-screen immersive modal overlay | Prevents split attention, feels like an official candidate intake onboarding flow. | Small corner modal (easily ignored) or separate route (disrupts dashboard mounting). |
| **AI Generation Engine** | Gemini 2.5 Flash via Server-Side SDK with OpenRouter Fallback | Sub-3-second latency, native JSON schema enforcement, zero client API key exposure. | Client-side LLM calls (security breach) or static templates (lacks personalization). |
| **Roadmap Task Checkbox State** | Granular row per task in `roadmap_progress` + local state | Allows instant toggle, offline recovery, and robust analytics on student task completion. | Storing a mutated JSON blob inside the roadmap table (causes race conditions on concurrent clicks). |
| **Target Band Synchronization** | Unified write to `onboarding_survey`, `ptc_target_band`, `ielts_target_band`, and `profiles` | Ensures top dashboard stat card, Band 9.0 tracker, and roadmap target remain 100% in sync. | Separate target band setting per feature (leads to data inconsistency). |

---

## 4. Technical Architecture & Data Strategy

### System Component Diagram

```
┌────────────────────────────────────────────────────────────────────────┐
│                              FRONTEND                                  │
│                                                                        │
│   ┌──────────────────────────┐          ┌──────────────────────────┐   │
│   │ OnboardingSurveyModal    │          │ RoadmapView (Timeline)   │   │
│   │ - 7-Step Guided Intake   │          │ - S-Curve Curved Path    │   │
│   │ - Local Validation       │          │ - Weekly Checklists      │   │
│   └────────────┬─────────────┘          └────────────┬─────────────┘   │
│                │                                     │                 │
│                │ Auth Bearer JWT                     │ Auth Bearer JWT │
└────────────────┼─────────────────────────────────────┼─────────────────┘
                 │                                     │
                 ▼                                     ▼
┌────────────────────────────────────────────────────────────────────────┐
│                              BACKEND                                   │
│                                                                        │
│   ┌──────────────────────────┐          ┌──────────────────────────┐   │
│   │ POST /api/onboarding/save│          │ POST /api/roadmap/gen    │   │
│   │ GET  /api/onboarding/get │          │ POST /api/roadmap/prog   │   │
│   │ (authenticateUserFromJwt)│          │ (3/day rate limiter)     │   │
│   └────────────┬─────────────┘          └────────────┬─────────────┘   │
│                │                                     │                 │
│                │ Supabase Admin                      │ Gemini 2.5 /    │
│                │ Service Role                        │ OpenRouter      │
└────────────────┼─────────────────────────────────────┼─────────────────┘
                 │                                     │
                 ▼                                     ▼
┌────────────────────────────────────────────────────────────────────────┐
│                              DATABASE                                  │
│                                                                        │
│   ┌──────────────────────────┐ ┌───────────────────┐ ┌───────────────┐ │
│   │ onboarding_survey        │ │ roadmaps          │ │roadmap_progr. │ │
│   │ - user_id (PK)           │ │ - id (PK)         │ │- user_id (PK) │ │
│   │ - phone, whatsapp        │ │ - user_id         │ │- task_id (PK) │ │
│   │ - exam_date, target_band │ │ - content (JSON)  │ │- done (bool)  │ │
│   └──────────────────────────┘ └───────────────────┘ └───────────────┘ │
└────────────────────────────────────────────────────────────────────────┘
```

### Database Schemas & RLS Specifications

#### 1. Table: `onboarding_survey`
```sql
CREATE TABLE IF NOT EXISTS public.onboarding_survey (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  exam_date DATE,
  target_band TEXT NOT NULL,
  hardest_module TEXT NOT NULL,
  daily_study_hours TEXT NOT NULL,
  current_level TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.onboarding_survey ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own survey"
  ON public.onboarding_survey FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert/update own survey"
  ON public.onboarding_survey FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

#### 2. Table: `roadmaps`
```sql
CREATE TABLE IF NOT EXISTS public.roadmaps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content JSONB NOT NULL,
  generated_from JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.roadmaps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own roadmaps"
  ON public.roadmaps FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own roadmaps"
  ON public.roadmaps FOR INSERT
  WITH CHECK (auth.uid() = user_id);
```

#### 3. Table: `roadmap_progress`
```sql
CREATE TABLE IF NOT EXISTS public.roadmap_progress (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  task_id TEXT NOT NULL,
  done BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (user_id, task_id)
);

ALTER TABLE public.roadmap_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own roadmap progress"
  ON public.roadmap_progress FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

---

## 5. Implementation Phases & Step-by-Step Milestones

### Phase 1: Database Setup, Security & Onboarding API
- Implement `initOnboardingTables()` in `server.ts` to ensure `onboarding_survey`, `roadmaps`, and `roadmap_progress` tables exist with complete RLS policies.
- Build endpoints:
  - `POST /api/onboarding/save`: Authenticated via `authenticateUserFromJwt`, validates required fields, updates profile and target band caches.
  - `GET /api/onboarding/status`: Checks if current user has completed the survey.

### Phase 2: First-Sign-In Onboarding Survey Component
- Create `src/components/OnboardingSurveyModal.tsx` with smooth multi-step transitions.
- Steps: Name -> Phone -> WhatsApp -> Exam Date -> Target Band -> Hardest Module -> Study Hours -> Level.
- Synchronize target band directly with `ptc_target_band` and `ielts_target_band`.
- Mount in `src/App.tsx` / `Dashboard.tsx` to automatically trigger when user is signed in and survey is incomplete.

### Phase 3: AI Roadmap Generator Engine (Backend)
- Build `POST /api/roadmap/generate`:
  - Enforce Bearer token verification.
  - Enforce rate limit (max 3/day/user).
  - Query authentic candidate records: `test_attempts`, `mock_results`, and `mistake_bank`.
  - Invoke Gemini 2.5 Flash with strict JSON schema.
  - Save snapshot in `roadmaps` table and return structured response.

### Phase 4: S-Curve Visual Roadmap View
- Create `src/components/RoadmapTimeline.tsx` with bespoke SVG curved path styling.
- Render weekly node milestones, focus modules, milestones, and task checklists.
- Implement `POST /api/roadmap/progress` and optimistic local storage for instant checkbox feedback.
- Connect "Roadmap" to `TopNavbar.tsx` and `Dashboard.tsx` under the "More" menu.

### Phase 5: Verification & End-to-End Testing
- Validate zero TypeScript errors (`tsc --noEmit`).
- Verify production build compilation.
- Test first-time user survey flow, data persistence, AI generation speed, and task checkbox synchronization.
