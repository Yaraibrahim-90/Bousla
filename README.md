# بوصلة — Bousla (batch 1)

Arabic (Egyptian dialect) self-learning platform. A student picks a field, follows a track of
stages, picks one source per stage, sets a daily time, gets one task a day with a 3-question quiz
and a proof upload, and submits a project at the end of each stage. Admin creates tracks, stages
and stage sources.

Next.js 15 (App Router) · TypeScript · plain CSS · Supabase (auth + Postgres + Storage).

---

## 1. What is in here

```
src/app
  page.tsx                       /                       landing
  signup/page.tsx                /signup                 email+password signup
  login/page.tsx                 /login                  sign in
  auth/callback/route.ts         OAuth code exchange (Google)
  onboarding/field/page.tsx      /onboarding/field       pick a field / 5-question suggestion
  app/layout.tsx                 shell with sidebar (student area)
  app/page.tsx                   /app                    today: current task, streak, track
  app/tracks/page.tsx            /app/tracks             all tracks + search/filter
  app/track/page.tsx             /app/track              my track, stages, where I am
  app/stage/[id]/page.tsx        /app/stage/[id]         stage brief + chosen source + project
  app/stage/[id]/sources/page.tsx  pick the stage source
  app/stage/[id]/time/page.tsx     daily minutes + days/week, plan preview
  app/day/[taskId]/page.tsx      /app/day/[id]           the task: part, quiz, proof, "خلصت"
  app/stage/[id]/submit/page.tsx   submit the stage project
  admin/layout.tsx               admin chrome (role='admin' only)
  admin/tracks/page.tsx          /admin/tracks           tracks + stages CRUD
  admin/stage/[id]/sources/page.tsx  /admin/stage/[id]/sources  library → stage, default source
  api/youtube/playlist/route.ts  playlist URL → video list (YouTube Data API v3)
src/lib
  supabase/{server,client}.ts    @supabase/ssr clients
  data.ts                        every query the pages use
  plan.ts                        source parts → day plan (the core logic)
  onboarding.ts                  the 5 questions + slug scoring
  format.ts                      Arabic-Indic digits, minute/date labels
supabase/seed.sql                demo content + test users + storage bucket
supabase/patch-02-quiz.sql       required patch: students can answer the quiz (see §6)
```

### How the plan is generated

`src/lib/plan.ts` takes the chosen source's `source_parts`, splits each part into chunks that fit
the student's `daily_minutes` (a 35-minute part at 30 min/day becomes 18 + 17), then lays the
chunks on the student's study days starting today (`days_per_week` days, Saturday first) and writes
`day_tasks` rows with `day_index` and `scheduled_for`.

- Creating an enrollment inserts one `stage_progress` row per stage (first `open`, rest `locked`)
  and plans stage 1 with its default source.
- Picking a different source, or changing the daily time, deletes the stage's `todo` tasks and
  replans from the first free `day_index`; finished tasks are kept.
- Finishing a task writes `task_results` (quiz score + proof path) and flips the task to `done`;
  the stage goes `open → in_progress`.
- Submitting a project inserts a `projects` row with `status = 'pending'`.
- Admin approval/rejection is batch 2 and is not built.

---

## 2. Environment variables

Copy `.env.example` to `.env.local`:

| Variable | Required | What it is |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | yes | `https://hyeihittxjbtrpzmyxvm.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | the publishable key `sb_publishable_...` (public-safe, RLS is on) |
| `YOUTUBE_API_KEY` | only for `/api/youtube/playlist` | YouTube Data API v3 key from Google Cloud Console |
| `NEXT_PUBLIC_SITE_URL` | optional | absolute site URL, used for the Google OAuth redirect (defaults to `http://localhost:3000`) |

`YOUTUBE_API_KEY` is read on the server only, never shipped to the browser. With no key the route
answers `500 {"error": "YOUTUBE_API_KEY مش موجود..."}` and the build still passes.

### YouTube playlist route

```
GET /api/youtube/playlist?url=https://www.youtube.com/playlist?list=PLxxxx
→ { playlistId, count, totalMinutes, videos: [{ord, videoId, title, minutes, url}], partsText }
```

`partsText` is ready to paste into the admin "الأجزاء" box (`العنوان | الدقائق` per line).

---

## 3. Run locally

```bash
npm install
cp .env.example .env.local     # then fill the three values
npm run dev                    # http://localhost:3000
npm run build && npm start     # production build (this is what was verified)
```

Database setup (once, in Supabase → SQL Editor):

1. `01-schema.sql` — the batch-1 schema (already applied).
2. `supabase/seed.sql` — demo field/track/stages/sources/parts/quiz + 3 test users + the `proofs`
   storage bucket and its owner-only policies. Re-runnable.
3. `supabase/patch-02-quiz.sql` — **required for the quiz to work**, see §6.

Test logins created by the seed:

| role | email | password |
| --- | --- | --- |
| student (mid-track, 6-day streak) | `bousla.student@bousla.app` | `BouslaTest2026!` |
| student (empty, for the flow) | `bousla.flow@bousla.app` | `BouslaTest2026!` |
| admin | `bousla.admin@bousla.app` | `BouslaAdmin2026!` |

To make a real account admin: `update profiles set role = 'admin' where email = '...';`

---

## 4. Deploy to Vercel

1. Push this folder to a Git repo (or run `vercel` from inside it).
2. In Vercel → New Project → import the repo. Framework is detected as Next.js; no build settings
   to change (`npm run build`).
3. Project → Settings → Environment Variables, add for Production + Preview:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `YOUTUBE_API_KEY`
   - `NEXT_PUBLIC_SITE_URL` = `https://<your-domain>` (after the first deploy, so Google OAuth
     returns to the right host)
4. Deploy. Then in Supabase → Authentication → URL Configuration add
   `https://<your-domain>/auth/callback` to the redirect allow-list (only needed for Google sign-in).
5. Nothing else: the anon key + RLS is the whole data path, and Storage policies are in the seed.

---

## 5. What works / what is stubbed

**Works** (verified by running the build and clicking through against the live project):

- signup (writes `name` into `profiles`), login, logout, session refresh in middleware, route guards
  (`/app`, `/admin`, `/onboarding` need a session; `/login` and `/signup` bounce signed-in users).
- onboarding: pick a field, or answer 5 questions → top-3 field suggestions; choosing a track
  creates the enrollment + `stage_progress` + stage-1 plan.
- today: next task, streak, minutes done today, stage chips, recent lessons.
- tracks list (search + free filter), track page with stage timeline and states.
- stage page: chosen source, parts, project brief, progress.
- source picking (with type/language/free filters), time setup with a live plan preview,
  "اعمل الخطة" replans the stage.
- day task: part info, quiz (3 questions), proof upload to Storage, score stored in `task_results`.
- project submission → `projects` row with `status='pending'`.
- admin: create/edit track, create/edit stage, add source to stage from the library, exactly one
  default per stage (enforced by the partial unique index), remove a stage source, create a new
  library source with parts.
- YouTube playlist route with clear errors when the key or the URL is missing.

**Stubbed / not built (batch 2)**

- Admin review of projects (approve/reject) — `projects` stays `pending`; unlocking the next stage
  after approval is not implemented, so stage 2 stays the last reachable stage.
- Google sign-in: the button calls `signInWithOAuth`, but the Google provider must be enabled in
  Supabase first, otherwise it returns to `/login?error=google`.
- Sidebar items "لغات", "ملفي", "الإعدادات" are placeholders (rendered disabled).
- Top bar search and back/forward buttons are visual only.
- The "concept map" and "question of the day" panels on `/app` are presentational; the question
  links to the current task.
- No avatar upload, no notifications, no language switcher.
- Proof files are stored privately; the UI shows them through 1-hour signed URLs.

---

## 6. Gaps in `01-schema.sql` (found while building)

1. **`quiz_questions` has no student read policy.** The only policy is `quiz_admin` (`is_admin()`),
   so a student session reads zero rows and the quiz step cannot work. `supabase/patch-02-quiz.sql`
   adds two `security definer` functions (`get_stage_quiz`, `grade_stage_quiz`) so students can
   answer without ever seeing `correct_index`. The app calls them and falls back to the table for
   admins, so it works before and after the patch — but until it is applied the quiz shows
   "المرحلة دي لسه من غير أسئلة".
2. **`profiles` role escalation.** `profiles_upd` allowed `for update ... with check (id = auth.uid())`
   with no column restriction, so any student could set `role='admin'` through the API. A trigger
   guard is now in place (`guard_profile_role`).
3. **`fields` has no tags/weights**, so the 5-question onboarding scores on field *slugs* in
   `src/lib/onboarding.ts`. A field whose slug is not in that map simply scores 0.
4. **`quiz_questions` is per stage, not per day task.** Each task shows the stage's first three
   questions. A per-task quiz needs a `day_task_id` (or `source_part_id`) column.
5. **No storage bucket in the schema.** The seed creates `proofs` (private) with owner-only
   insert/read/delete policies, paths `${user_id}/...`.
6. **No `stage_sources` ordering UI or `is_default` guard in SQL** beyond the partial unique index:
   setting a default has to unset the previous one first, which the admin action does.
7. `days_per_week` stores a count only, so the plan always studies the first N days of the week
   (Saturday first) rather than the exact days a student ticked.
