# Reflection on Building Patak with AI Coding Tools ("Vibe Coding")

This can be published as a standalone follow-up LinkedIn post or kept as a portfolio reflection alongside Patak.

---

While building my personal water tracker, Patak: Hydrated this 2027, I worked heavily with AI coding tools. People often call this "vibe coding," which can make it sound like you just type a prompt and accept whatever comes out. My actual experience was different: AI sped up writing code, but every important engineering decision and verification step still depended on me understanding the system.

Here is what actually required my own judgment while building Patak:

1. Defining strict rules and knowing when to say no.
Early on, I decided Patak would be strictly append-only and water-only. Later, when I expanded Today's Log with filters, sorting, grouping, and bulk voiding, I had to evaluate whether to add an "undo / restore" button for voided entries. Because my PostgreSQL update trigger makes voided rows permanently immutable, forcing restoration would have meant weakening the database rule or adding a separate event table. I chose to keep voiding permanent and preserve data integrity instead of squeezing in an extra feature.

2. Reviewing security beyond the frontend.
Because Patak is for my own daily use on a public URL, hiding buttons in React was not enough. I had to inspect the PostgreSQL migrations, verify Row-Level Security policies, test that an unauthorized Google account was blocked by the Before User Created hook, and audit both tracked files and Git history before making the repository public.

3. Catching real-world edge cases through testing.
Automated code generation does not replace testing on actual devices. On my phone, I caught two real issues: the layout at 100% zoom required scrolling just to tap +550 ml, and tapping the Tracker link from the public About page stalled on mobile because Next.js soft-navigation prefetched an auth-redirected route whose `_rsc` parameter was stripped by the proxy. During QA of the Today's Log upgrade, I also had to make sure Realtime updates deduplicated cleanly by row ID, voided entries could never be bulk-selected, and Select All respected collapsed groups.

4. Keeping logic pure and testable.
Separating Asia/Manila timezone math, carry-over limits (max 500 ml, next day only, no stacking), filtering, sorting, grouping, pagination, and CSV generation into pure TypeScript functions let me verify behavior with 56 Vitest unit tests before deploying each phase to Vercel.

My takeaway as a Computer Science student is that AI tools are a strong multiplier when you treat them like a fast collaborator rather than an autopilot. Planning in small phases, reading the generated SQL and TypeScript carefully, writing tests for edge cases, and verifying live deployments are still the skills that turn a prompt into reliable software.

Live project (public About & Updates): https://patak-pi.vercel.app/about
Source code: https://github.com/lebbeusryansantos/patak

---
