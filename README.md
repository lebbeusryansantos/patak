# Patak: Hydrated this 2027

I built **Patak** for my own daily use — a single-user, water-only hydration tracker that stays in sync between my phone and PC.

Built by **Lebbeus Ryan V. Santos**, with AI tools helping me plan, write, debug, and refine the app across tested phases.

---

## The Problem

During busy days between my desk and my phone, I kept losing track of how much water I had actually drunk. Most hydration apps I tried were cluttered with extra drink types, streaks, and reminders, or let me quietly delete entries so the record stopped being honest.

## My Solution

I built a calm, focused web app backed by an **append-only Postgres log**. Instead of storing daily totals or running midnight cron jobs, Patak computes everything — remaining intake, next-day carry-over, the 1-hour safety check, and past-day history — directly from the log in `Asia/Manila` time.

Access is locked strictly to my own Google account at three layers: Google OAuth Testing mode, a Supabase `Before User Created` Postgres hook, and Row-Level Security on every table.

---

## Features

- **Fast water logging:** one-tap `+550 ml` button plus manual ml entry (`1–5,000 ml`), water only.
- **2 L / 3 L daily goal toggle:** stored as insert-only `goal_changes`, so past days keep the goal I had on those dates.
- **Permanent log (no deletes):** database triggers block `DELETE`, `TRUNCATE`, and edits. Mistakes are marked void (single entry, selected bulk entries, or `Void all` for today with a confirm dialog and optional reason presets) and stay visible struck-through with their void timestamp.
- **Today's Log controls:** live summary (active count/intake, voided count, total), status filters (`All` / `Active` / `Voided`), sorting (`Newest`, `Oldest`, `Highest`, `Lowest`, `Recently voided`), collapsible grouping (`Status`, `Hour`, or `Morning / Afternoon / Evening / Night` in `Asia/Manila`), amount filters with `250 / 500 / 550 / 1,000 ml` presets, `Clear filters`, and `Load more` pagination.
- **Carry-over rule:** if I miss my base goal, the shortfall carries over to the **next day only**, capped at **500 ml**, measured against the base goal so it never stacks.
- **1 L/hour safety check:** a dismissible dialog warns if logging an entry would put the last 60 minutes over 1,000 ml.
- **Calm icy-glass vessel:** fills smoothly as I drink; at 100%, it shifts to pale blue with one-shot ripple rings, a faint cream glow, and a small `Goal met` label (respecting `prefers-reduced-motion`).
- **Real-time sync & Manila midnight reset:** Supabase Realtime syncs phone and PC immediately, and the day resets automatically at `Asia/Manila` midnight.
- **History filters & CSV export:** filter past days by `All`, `Met`, `Missed`, or month (loading older months on demand), and export **All**, **Current Filtered**, **Active**, or **Voided** records to CSV in the browser with timestamps, status, void time, and reason — no email or IDs.
- **Add to Home Screen:** includes a web app manifest (`standalone` display) and custom water-drop icons (including Apple touch icon), with no offline mode or service worker.
- **Public pages:** `/about` and `/updates` load while signed out.

---

## Screenshots

Portfolio screenshots captured with safe demo data (no personal email or production records) are in [docs/screenshots/linkedin/](docs/screenshots/linkedin/README.md).

![Patak desktop tracker](docs/screenshots/linkedin/01-tracker-desktop.png)

*(If you ever replace these with live screenshots from your own session, blur or crop out the `Signed in as ...` email in the tracker header.)*

---

## Tools I Used

- **Next.js (App Router)** and **TypeScript**
- **Plain CSS Modules** (icy liquid-glass styling, no UI component library)
- **Supabase** (Google OAuth, Postgres with Row-Level Security & append-only triggers, Realtime)
- **Vitest** (unit tests for carry-over, midnight boundaries, history filters, and CSV export)
- **GitHub** and **Vercel**
- **AI coding tools** (used alongside my own reviews and testing at every phase)

---

## What I Learned

1. **Enforce invariants in the database.** Putting the single-user allow-list in a `Before User Created` hook + RLS and blocking `DELETE`/edits with Postgres triggers guarantees the rules hold even outside the UI.
2. **Derived state beats cron jobs.** Computing carry-over, remaining intake, and history from immutable timestamped logs in `Asia/Manila` time keeps the logic pure, deterministic, and easy to unit-test.
3. **Mobile details make or break a daily tool.** Sizing the vessel with `dvh` so primary controls fit without scrolling, keeping 44 px tap targets, respecting `prefers-reduced-motion`, and using direct `<a href="/">` navigation across auth-gated proxy redirects solved real issues I hit on my phone.
4. **Small, tested phases work well with AI tools.** Planning first, running automated tests and builds after every step, and testing live on both PC and phone kept the scope tight and caught bugs early.

---

## Running Locally

See [docs/SETUP.md](docs/SETUP.md) for the full Supabase, Google OAuth, GitHub, and Vercel setup. Never commit `.env.local` or secrets.

```powershell
npm install
copy .env.example .env.local   # add your Supabase URL and publishable anon key
npm run dev                    # http://localhost:3000
npm test                       # run Vitest unit tests
```
