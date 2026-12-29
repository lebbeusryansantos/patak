# LinkedIn Projects Section Description

Copy everything between the horizontal lines into the **Description** field of your LinkedIn Projects entry. (Checked to fit comfortably within LinkedIn's 2,000-character limit.)

---

Patak: Hydrated this 2027 is a personal, single-user water tracker I built for my own daily use across phone and PC. I kept losing track of my water intake on busy days, and existing apps felt cluttered with streaks and notifications or made it too easy to silently erase mistakes.

Instead of storing mutable daily totals or running midnight cron jobs, Patak computes remaining intake, next-day shortfall carry-over, safety warnings, and history directly from an append-only PostgreSQL log in Asia/Manila time.

Key features:
- Quick +550 ml button and manual ml entry (1 to 5,000 ml), water only, with a 2 L or 3 L goal toggle that keeps past days' goals intact.
- Append-only logging: PostgreSQL triggers block DELETE, TRUNCATE, and edits. Mistakes are marked void (individually, in bulk, or all of today) with separate void timestamps and optional reasons.
- Capped carry-over: missed base-goal shortfalls carry to the next day only (max 500 ml, no stacking), plus a dismissible 1 L/hour warning.
- Today's Log & History: status filters with live counts, 5 sort modes, collapsible grouping (status, Manila hour, time of day), amount filters with presets, Load More batching, month filters, and 4 browser-generated CSV export scopes.
- Responsive icy liquid-glass UI, height-scaled water vessel, calm 100% goal-met state, reduced-motion support, and Home Screen icons.

Stack: Next.js (App Router), TypeScript, CSS Modules, Supabase (Google Auth, PostgreSQL, RLS, Realtime), Vitest, GitHub, and Vercel. Access is locked to my Google account via OAuth Testing mode, a Before User Created hook, and RLS.

Building Patak taught me how to enforce invariants in PostgreSQL, keep time and filtering logic pure and testable (56 passing Vitest tests), handle Realtime deduplication, and iterate with AI coding tools while owning architecture, security, and QA.

Live: https://patak-pi.vercel.app/
GitHub: https://github.com/lebbeusryansantos/patak

---
