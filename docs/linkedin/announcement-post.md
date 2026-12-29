# Standalone LinkedIn Announcement Post

Copy everything between the horizontal lines into a new LinkedIn post. (Checked to fit comfortably within LinkedIn's 3,000-character post limit.)

---

I kept forgetting how much water I actually drank on busy days between my desk and my phone, so I built a small web app for myself called Patak: Hydrated this 2027.

Most hydration apps I tried felt crowded with streaks, badges, and reminders, or made it too easy to delete entries when a day looked messy. I wanted something calm, water-only, and honest that stayed in sync between my phone and PC.

I built Patak with Next.js, TypeScript, plain CSS Modules, and Supabase (Google Auth, PostgreSQL, and Realtime), deployed on Vercel. Since it is strictly for my own daily use, access is locked to my single Google account across three layers: Google OAuth Testing mode, a Supabase Before User Created Postgres hook, and Row-Level Security on every table.

Three technical decisions taught me the most along the way:

1. Append-only logging in the database.
PostgreSQL triggers block DELETE, TRUNCATE, and edits on the log table. When I make a mistake, I mark the entry void (one entry, selected entries in bulk, or all of today) with an optional reason. The original timestamp stays untouched, a separate void timestamp is saved, and voided entries remain visible struck-through without counting toward active intake.

2. Derived rules instead of cron jobs.
Remaining intake, a dismissible 1 L/hour warning, history filters, and my carry-over rule (missed base-goal shortfalls carry to the next day only, capped at 500 ml, with no stacking) are all computed from the log in Asia/Manila time. Keeping those rules as pure TypeScript functions made it practical to test them with 56 Vitest unit tests.

3. Designing for real phone use.
My first UI looked fine on a large monitor, but at 100% zoom on my laptop and phone I had to scroll just to log water. Sizing the vessel with viewport height (`dvh`), tightening card spacing, keeping 44 px touch targets, and fixing a subtle mobile navigation issue across the auth proxy only came out of testing on my own devices.

I used AI coding tools throughout the build, working in small phases with a written plan, automated tests, and manual QA between phone and PC after each step. AI helped me move faster, while reviewing SQL triggers, catching edge cases like Realtime duplicates and collapsed bulk selections, and deciding what not to build (like skipping entry restoration to protect the append-only rule) is where the real learning happened.

Building something small that I actually use every day taught me more about database integrity, timezones, and responsive UX than a throwaway exercise ever could.

If you want to view the public About and Updates pages or browse the code:
Live site: https://patak-pi.vercel.app/about
GitHub: https://github.com/lebbeusryansantos/patak

---
