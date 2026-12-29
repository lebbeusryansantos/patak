# Patak: Hydrated this 2027

A water-only hydration tracking web application built with Next.js, TypeScript, and Supabase, designed around controlled no-delete logging, deterministic `Asia/Manila` date calculations, and cross-device synchronization.

![Next.js 16](https://img.shields.io/badge/Next.js-16-12355B?style=flat-square)
![React 19](https://img.shields.io/badge/React-19-12355B?style=flat-square)
![TypeScript 5](https://img.shields.io/badge/TypeScript-5-12355B?style=flat-square)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%7C%20Postgres%20%7C%20Realtime-12355B?style=flat-square)
![Vitest](https://img.shields.io/badge/Vitest-56%20passing%20tests-12355B?style=flat-square)

**[Live Application](https://patak-pi.vercel.app/)** · **[Public About Page](https://patak-pi.vercel.app/about)** · **[Updates Timeline](https://patak-pi.vercel.app/updates)** · **[Setup Guide](docs/SETUP.md)**

> **Deployment scope:** Patak is currently deployed as a single-user personal application restricted to one authorized Google account. Public visitors can inspect the `/about` and `/updates` pages while signed out; public self-registration and multi-user accounts are not enabled.

---

## Application Preview

All screenshots below were captured from the running Next.js application using safe, non-production demo data (see [docs/screenshots/linkedin/README.md](docs/screenshots/linkedin/README.md) for dimensions and context).

### Desktop & Mobile Tracker

| Desktop Tracker (`1280×820` @ 2x) | Mobile Tracker (`390×844` @ 2x) |
| :---: | :---: |
| ![Main Tracker on Desktop](docs/screenshots/linkedin/01-tracker-desktop.png) | ![Main Tracker on Mobile](docs/screenshots/linkedin/02-tracker-mobile.png) |

### Today's Log & Advanced Filtering

| Today's Log Overview | Expanded Filters & Presets |
| :---: | :---: |
| ![Today's Log with summary and status filters](docs/screenshots/linkedin/03-todays-log.png) | ![Today's Log advanced amount, sort, and group controls](docs/screenshots/linkedin/04-advanced-filters.png) |

### Data Integrity & Bulk Voiding

| Active vs. Voided Grouping | Scoped Bulk Void Confirmation |
| :---: | :---: |
| ![Today's Log grouped by Active and Voided status](docs/screenshots/linkedin/05-voided-records.png) | ![Bulk void confirmation dialog with optional reason presets](docs/screenshots/linkedin/06-bulk-void.png) |

### History & CSV Export

| History View & Filters | Scoped CSV Export Menu |
| :---: | :---: |
| ![History card with outcome and month filters](docs/screenshots/linkedin/08-history.png) | ![CSV export menu with four export scopes](docs/screenshots/linkedin/07-csv-export.png) |

### Public Pages (Accessible Signed Out)

| About Page | Updates Timeline |
| :---: | :---: |
| ![Public About page](docs/screenshots/linkedin/09-about.png) | ![Public Updates timeline](docs/screenshots/linkedin/10-updates.png) |

---

## Project Overview

Patak started from my own need for a distraction-free, water-only hydration tracker that stays consistent across phone and desktop without relying on streaks, push notifications, or editable histories.

Rather than storing mutable daily totals or scheduling midnight database jobs, Patak derives every daily metric directly from timestamped water log rows and insert-only goal history in `Asia/Manila` time. Database triggers prohibit record deletion and content edits, while permitting a single, server-timestamped void transition so mistakes remain auditable.

---

## Core Features

### Daily Hydration Tracking
- **Quick & manual logging:** One-tap `+550 ml` action plus whole-number manual entry (`1–5,000 ml`), water only.
- **2 L / 3 L daily goal toggle:** Inserts a dated row in `goal_changes`, preserving historical goals on earlier days.
- **Live water-fill vessel:** Height-scaled (`dvh`) icy liquid-glass tumbler with animated waves and a calm pale-blue 100% goal-met state (one-shot ripple rings, faint cream glow, and a small `Goal met` pill).

### Record Management & Integrity
- **Today's Log summary:** Live counts for active entries, active intake total (excluding voided records), voided entries, and total recorded entries.
- **Single, bulk, and full-day voiding:** Void an individual entry, multi-select visible active entries in `Select` mode, or `Void all` active entries from today. Every action requires confirmation and supports optional reason presets (`Incorrect amount`, `Accidental entry`, `Duplicate entry`, `Other`) plus custom text.
- **Preserved void metadata:** Voided records stay struck-through with their separate server-stamped `voided_at` time and optional reason. Ordinary deletion and editing are blocked at the database layer.

### Filtering, Sorting, Grouping & Batching
- **Status filters:** `All`, `Active`, and `Voided` pills with live counts.
- **Amount filters & presets:** Filter by exact amount, minimum, maximum, or custom range, with `250 ml`, `500 ml`, `550 ml`, and `1,000 ml` preset chips.
- **Five sort modes:** `Newest first` (default), `Oldest first`, `Highest amount`, `Lowest amount`, and `Recently voided` (ordered by `voided_at`).
- **Four grouping modes:** `None`, `Status`, `Hour (Manila)`, and `Time of day` (`Morning`, `Afternoon`, `Evening`, `Night`) with collapsible group headers and subtotals.
- **Load More batching:** Displays 15 matching entries per batch in the UI while keeping totals, filter counts, sorting, and grouping accurate across all of today's records.

### History & CSV Export
- **Daily history:** Lists past days newest first with intake vs. full target (including carried-over shortfall) and `Met` / `Missed` badges.
- **Outcome & month filters:** Filter by `All`, `Met`, or `Missed` and switch between `Last 30 days` or any past month since first use (fetching older rows on demand).
- **Browser-generated CSV export:** Four export scopes (`Export All Records`, `Export Current Filtered Results`, `Export Active Records`, `Export Voided Records`) outputting `date`, `time_asia_manila`, `amount_ml`, `status`, `voided`, `voided_at_asia_manila`, and `void_reason` with no email addresses or internal IDs.

### Responsive Experience & Synchronization
- **Phone & desktop layouts:** Single-column mobile layout and two-column desktop grid sized so primary controls fit without scrolling at 100% zoom, with 44 px minimum tap targets and safe-area insets.
- **Accessibility:** Respects `prefers-reduced-motion`, `prefers-reduced-transparency`, `prefers-contrast`, and provides non-`backdrop-filter` fallbacks.
- **Add to Home Screen:** Web app manifest (`/manifest.webmanifest`, `standalone` display) and custom icy water-drop icons (including Apple touch icon). No offline mode or service worker is used.
- **Cross-device sync:** Synchronizes updates across connected devices through Supabase Realtime, supplemented by refetching on tab focus and network reconnect.

---

## System Architecture

```mermaid
flowchart LR
  User["User (Phone / PC Browser)"]

  subgraph NextApp["Next.js App Router (Vercel)"]
    Proxy["Session Proxy\n(proxy.ts + lib/supabase/proxy.ts)"]
    ServerPages["Server Routes & Pages\n(/, /login, /auth/*, /about, /updates)"]
    ClientUI["Client UI & Hook\n(Tracker, TodaysLog, useWaterData)"]
    Rules["Pure TypeScript Rules\n(rules.ts, logView.ts, time.ts, csv.ts)"]
  end

  subgraph Supabase["Supabase (Singapore)"]
    Auth["Supabase Auth\n(Google OAuth + Before User Created Hook)"]
    PostgREST["PostgREST API\n(RLS Policies via is_allowed())"]
    DB[("PostgreSQL\n(water_logs, goal_changes, allowed_emails\n+ Enforcement Triggers)")]
    RT["Supabase Realtime\n(postgres_changes publication)"]
  end

  User -->|"HTTP / Navigation"| Proxy
  Proxy -->|"Verify & refresh session"| Auth
  Proxy --> ServerPages
  ServerPages -->|"Server auth + is_allowed() RPC"| PostgREST
  ClientUI <-->|"Pure derivations & CSV export"| Rules
  ClientUI -->|"SELECT / INSERT / void UPDATE"| PostgREST
  PostgREST --> DB
  DB -->|"INSERT / UPDATE events"| RT
  RT -->|"Live WebSocket sync"| ClientUI
```

### Component Responsibilities
- **Session Proxy (`proxy.ts`, `lib/supabase/proxy.ts`):** Refreshes the Supabase auth cookie via `supabase.auth.getUser()` and redirects signed-out requests to private routes (`/`) to `/login`, while allowing `/login`, `/auth/*`, `/about`, `/updates`, `/manifest.webmanifest`, and static assets.
- **Server Pages (`app/page.tsx`, `app/login/page.tsx`, `app/about/page.tsx`, `app/updates/page.tsx`):** `app/page.tsx` performs a second server-side authorization check (`supabase.rpc("is_allowed")`) before rendering `<Tracker />`. `/about` and `/updates` are statically prerendered and require no session.
- **Client Data Hook (`lib/water/useWaterData.ts`):** Fetches recent logs (31 days by default, expanding when older history months are requested) and all goal changes, exposes `addLog`, `voidLog`, `voidLogsByIds`, `voidAllToday`, `setGoal`, and paginated full-history CSV fetches, and subscribes to `postgres_changes` with ID-based deduplication.
- **Pure Logic Modules (`lib/water/`):** Isolate timezone arithmetic, carry-over math, intake-rate warnings, filtering, sorting, grouping, batching, and CSV formatting from React state so they can be tested directly with Vitest.

---

## Database Design

Schema verified from [supabase/migrations/001_schema.sql](supabase/migrations/001_schema.sql) and [supabase/migrations/002_auth_hook.sql](supabase/migrations/002_auth_hook.sql).

```mermaid
erDiagram
  ALLOWED_EMAILS {
    text email PK "CHECK (email = lower(email)); no client grants"
  }

  WATER_LOGS {
    uuid id PK "default gen_random_uuid()"
    integer amount_ml "NOT NULL, CHECK (1..5000)"
    timestamptz logged_at "NOT NULL, server-enforced now()"
    date log_date "NOT NULL, server-enforced Asia/Manila date"
    timestamptz voided_at "NULL; server-stamped once on void"
    text void_reason "NULL, CHECK (char_length <= 200)"
  }

  GOAL_CHANGES {
    uuid id PK "default gen_random_uuid()"
    date effective_date "NOT NULL"
    integer goal_ml "NOT NULL, CHECK (goal_ml IN (2000, 3000))"
    timestamptz created_at "NOT NULL, default now()"
  }

  ALLOWED_EMAILS ||..o{ WATER_LOGS : "authorizes via is_allowed()"
  ALLOWED_EMAILS ||..o{ GOAL_CHANGES : "authorizes via is_allowed()"
  GOAL_CHANGES ||..o{ WATER_LOGS : "effective_date <= log_date (logical)"
```

### Schema Notes & Mutation Rules

Because Patak is a single-user deployment, there is no `user_id` column and no foreign key between `water_logs`, `goal_changes`, and `allowed_emails`. Tables are correlated logically by `Asia/Manila` date (`effective_date <= log_date`), and access is gated globally by `public.is_allowed()`. Expanding to multi-user accounts in the future would add a `user_id` foreign key referencing `auth.users(id)` and scope RLS policies per user.

| Table | Purpose | Indexes | Permitted Operations (`authenticated`) | Enforcement Triggers |
|---|---|---|---|---|
| `allowed_emails` | Single-user email allow-list read only by `security definer` functions | PK on `email` | None (all privileges revoked; RLS enabled with no policies) | None |
| `water_logs` | Permanent water intake log | `water_logs_log_date_idx (log_date)`, `water_logs_logged_at_idx (logged_at)` | `SELECT`, `INSERT`, column-scoped `UPDATE (voided_at, void_reason)` | `water_logs_before_insert` (forces server `logged_at`, Manila `log_date`, `null` void fields); `water_logs_before_update` (allows a single active→void transition only, blocks edits to original columns and un-voiding); `water_logs_no_delete` & `water_logs_no_truncate` |
| `goal_changes` | Insert-only history of daily goal changes | `goal_changes_effective_idx (effective_date, created_at)` | `SELECT`, `INSERT` | `goal_changes_no_update`, `goal_changes_no_delete`, `goal_changes_no_truncate` |

Both `water_logs` and `goal_changes` are added to the `supabase_realtime` publication.

---

## Business Logic

### Daily Calculations & Rules

| Rule | Implementation |
|---|---|
| **Timezone & Day Boundary** | All dates use `Asia/Manila` (UTC+8, no DST). PostgreSQL stamps `log_date` on insert; the browser schedules a midnight timer and re-checks on tab visibility change rather than running a scheduled backend job. |
| **Daily Goal Resolution** | Goal for date `D` is the newest `goal_changes` row with `effective_date <= D` (tie-broken by `created_at`), defaulting to `2,000 ml`. Changing today's goal never alters past days. |
| **Active vs. Voided Intake** | Active intake sums `amount_ml` for rows where `log_date === D` and `voided_at === null`. Voided rows remain visible in the log but never contribute to intake totals. |
| **Next-Day Carry-Over** | For date `D`, carry-over equals `min(500, max(0, base_goal(D - 1) - intake(D - 1)))`. It applies to day `D` only, is measured strictly against yesterday's base goal (never compounding across multiple days), and is `0` prior to the first day of use. |
| **Intake-Rate Warning** | Before saving a new entry, if non-void intake over the rolling 60-minute window plus the new amount exceeds `1,000 ml`, a dismissible confirmation dialog alerts the user (`Log anyway` / `Cancel`). This is an informational intake-rate warning, not a medical guideline or hard block. |
| **Time-of-Day Grouping** | `Morning` (`05:00–11:59`), `Afternoon` (`12:00–16:59`), `Evening` (`17:00–20:59`), and `Night` (`21:00–04:59`) in `Asia/Manila`. |

### Carry-Over & Void Lifecycle

```mermaid
flowchart LR
  A["Yesterday's active intake\nvs. yesterday's base goal"] -->|"Shortfall > 0"| B["Clamp to max 500 ml\n(base goal only, no stacking)"]
  A -->|"Goal met or before first use"| C["Carry-over = 0 ml"]
  B --> D["Today's target =\nbase goal + carry-over"]
  C --> D
```

```mermaid
flowchart LR
  Log["Active log row\n(voided_at IS NULL)"] -->|"UPDATE (voided_at, void_reason)"| Trigger["water_logs_before_update()\nVerifies original columns unchanged;\nstamps server now()"]
  Trigger --> Voided["Permanently voided row\n(excluded from active totals;\nno further updates or deletes)"]
```

---

## Security and Data Integrity

Authentication, authorization, and data integrity are separated into repository-enforced rules and dashboard-configured deployment settings:

1. **Authentication (Google OAuth):** Sign-in uses Supabase Google OAuth with PKCE (`/auth/callback`, enforced in code). In the Google Cloud and Supabase dashboards (documented in [docs/SETUP.md](docs/SETUP.md)), the OAuth consent screen is configured in Testing mode with a single authorized test user and email/password sign-in is disabled.
2. **Account-Creation Gate (`Before User Created` Hook):** [002_auth_hook.sql](supabase/migrations/002_auth_hook.sql) defines `public.hook_before_user_created(jsonb)` in the repository, rejecting emails not found in `public.allowed_emails` with HTTP `403` before a user row is created. Binding the hook and seeding `public.allowed_emails` are dashboard-configured during deployment.
3. **Authorization (Row-Level Security & Server Check, repo-enforced):** Every table has RLS enabled in [001_schema.sql](supabase/migrations/001_schema.sql). `public.is_allowed()` verifies both `(auth.jwt() -> 'app_metadata' ->> 'provider') = 'google'` (server-controlled metadata) and membership in `public.allowed_emails`. `app/page.tsx` also calls `supabase.rpc("is_allowed")` on the server before rendering the tracker.
4. **Data Integrity (Database Triggers & Grants, repo-enforced):** `DELETE` and `TRUNCATE` are revoked and blocked by triggers. `water_logs` allows only a single controlled transition from active to voided; restoration is intentionally not implemented so voiding remains permanently auditable without loosening database constraints.
5. **Public Routes & Secrets (repo-enforced):** `/about`, `/updates`, `/manifest.webmanifest`, and icon assets load without authentication and expose no private data. Only the public Supabase URL and publishable anon key are used client-side; `service_role` is never used, and `.env.local` is git-ignored.

---

## Technology Stack

| Layer | Technology | Role |
|---|---|---|
| Framework | Next.js 16 (App Router), React 19 | Routing, server auth gates, static public pages, manifest generation |
| Language | TypeScript 5 | Strict typing across rules, database rows, and UI components |
| Styling | Plain CSS Modules | Icy liquid-glass theme, responsive layout, animations, accessibility fallbacks |
| Backend & Auth | Supabase (`@supabase/ssr`, `@supabase/supabase-js`), PostgreSQL | Google OAuth, RLS, append-only/restricted-update triggers, Realtime |
| Testing | Vitest 5 | Unit tests for hydration rules, timezone helpers, log views, and CSV export |
| Hosting & VCS | GitHub, Vercel | Source control and automatic production deployment |

---

## Testing and Quality Assurance

Verified test suite: **56 passing unit tests across 4 test files** (`npm test`).

| Test File | Tests | What Is Covered |
|---|---:|---|
| [lib/water/rules.test.ts](lib/water/rules.test.ts) | 31 | Goal resolution, void exclusion, carry-over cap & non-stacking, first-use boundary, rolling 60-minute warning window, history generation, outcome & month filters |
| [lib/water/logView.test.ts](lib/water/logView.test.ts) | 14 | Log summary & all-voided edge case, status filtering, exact/min/max/range amount filters, all 5 sort modes & immutability, status/hour/period grouping, clearing filters, void reasons, pagination, Realtime deduplication, scoped bulk voiding |
| [lib/water/time.test.ts](lib/water/time.test.ts) | 7 | `Asia/Manila` midnight boundary transitions, calendar arithmetic, `manilaHour` (`0–23`), hour-range & datetime formatting |
| [lib/water/csv.test.ts](lib/water/csv.test.ts) | 4 | RFC 4180 escaping, Manila timestamps, void timestamps, all 4 export scopes, scoped filenames, exclusion of IDs and email |

Verification workflow run before deployments:
- `npm test` (Vitest unit tests)
- `npx tsc --noEmit` (TypeScript type check)
- `npm run lint` (ESLint)
- `npm run build` (Next.js production build)
- Live cross-device QA on desktop and phone (logging, voiding, bulk actions, filters, sorting, grouping, pagination, CSV export, Realtime sync, and signed-out public routes).

---

## Development Process and Learnings

I built Patak iteratively across structured phases (authentication & database → logging & sync → liquid-glass design & sizing → public About/Updates → Today's Log upgrade & QA), using AI coding tools throughout planning, implementation, debugging, and refinement. Throughout the build, I remained responsible for defining requirements and rules, reviewing generated SQL and TypeScript, checking security and public-repo hygiene, testing edge cases on both phone and PC, and verifying live deployments on Vercel.

Key engineering lessons from this project:
- **Enforce data rules in PostgreSQL, not only in React.** Combining column-scoped grants, RLS via `is_allowed()`, the `Before User Created` hook, and update/delete triggers ensures invariants hold regardless of UI state.
- **Model mistakes explicitly when avoiding deletes.** Designing a no-delete log meant deciding how to handle accidental entries cleanly: voiding with separate `voided_at` timestamps and optional reasons keeps the record honest, and declining an "undo/restore" button preserved that constraint instead of weakening the trigger.
- **Pure logic modules simplify testing and maintenance.** Separating timezone math, carry-over rules, filtering, sorting, grouping, pagination, and CSV generation into pure TypeScript functions made it easy to write 56 focused unit tests and iterate without breaking totals.
- **Real device testing catches issues desktop builds miss.** Mobile QA surfaced viewport-height sizing issues at 100% zoom, a soft-navigation redirect stall when leaving static public pages for the auth-gated root route, and subtle bulk-selection edge cases with collapsed groups and all-voided states.

---

## Local Development

### Prerequisites
- Node.js LTS (tested with Node 24) and npm
- Git
- A Supabase project configured with Google OAuth (see [docs/SETUP.md](docs/SETUP.md) for the full Windows step-by-step setup of Supabase, Google Cloud OAuth, GitHub, and Vercel)

### 1. Clone and install dependencies

```powershell
git clone https://github.com/lebbeusryansantos/patak.git
cd patak
npm install
```

### 2. Configure environment variables

Copy the template and fill in your Supabase Project URL and publishable (`anon`) key. Never commit `.env.local` or use the `service_role` key.

```powershell
copy .env.example .env.local
```

### 3. Apply database migrations

Run [supabase/migrations/001_schema.sql](supabase/migrations/001_schema.sql) and [supabase/migrations/002_auth_hook.sql](supabase/migrations/002_auth_hook.sql) in the Supabase SQL Editor, enable the `Before User Created` hook in the Supabase dashboard, and seed your email into `public.allowed_emails` manually (never in a committed file).

### 4. Run locally, test, and build

```powershell
npm run dev
```

```powershell
npm test
npx tsc --noEmit
npm run lint
npm run build
```

---

## Additional Documentation

- [docs/SETUP.md](docs/SETUP.md) — Step-by-step Windows setup for Supabase, Google OAuth, GitHub, and Vercel
- [supabase/tests/rls_checks.sql](supabase/tests/rls_checks.sql) — Manual SQL queries to verify RLS policies and no-delete enforcement
- [docs/screenshots/linkedin/README.md](docs/screenshots/linkedin/README.md) — Portfolio screenshot index and dimensions
- [docs/linkedin/README.md](docs/linkedin/README.md) — LinkedIn project description, announcement post, screenshot captions, and development reflection
