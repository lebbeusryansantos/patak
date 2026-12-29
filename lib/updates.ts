export type UpdateGroup = "major" | "minor" | "fixes";

export type UpdateRelease = {
  id: string;
  phase: string;
  title: string;
  date: string;
  major: string[];
  minor: string[];
  fixes: string[];
};

/**
 * Changelog displayed on /updates (newest first).
 * To record a future update, add an entry at the top and push.
 */
export const UPDATES: UpdateRelease[] = [
  {
    id: "phase-4",
    phase: "Phase 4",
    title: "About & Updates Pages",
    date: "2026-12-29",
    major: [
      "Added a public /about page covering Patak's goal, who it is for, why it was built, what it does, where it runs, and the tools used.",
      "Added a public /updates page grouped into Major, Minor, and Fixes, backed by a typed data file (lib/updates.ts).",
    ],
    minor: [
      "Added compact navigation links to About and Updates on the tracker header, login screen, and public pages.",
    ],
    fixes: [],
  },
  {
    id: "phase-3",
    phase: "Phase 3",
    title: "Liquid Glass Design & Layout Sizing",
    date: "2026-12-29",
    major: [
      "Styled the app in an iOS-inspired liquid glass theme on a #00C8E0 cyan palette using plain CSS Modules.",
      "Added a glass water-fill vessel that rises smoothly with animated waves as you log water and glows when today's goal is met.",
    ],
    minor: [
      "Added a two-column desktop layout and single-column phone layout, segmented 2 L / 3 L goal toggle, frosted confirmation dialogs, and a glass login card.",
      "Added support for prefers-reduced-motion, prefers-reduced-transparency, prefers-contrast, safe-area insets, and browsers without backdrop-filter.",
    ],
    fixes: [
      "Tightened header, card padding, gaps, and vessel sizing (scaled by viewport height with dvh) so PC (~1280x600) fits the vessel, remaining amount, goal toggle, +550 ml button, and manual input without scrolling, and phone (~390x700) fits the vessel, remaining amount, and +550 ml button above the fold.",
      "Kept all tap targets at least 44 px, centered the over-goal summary text, and improved text contrast on voided entries and reduced-transparency dialogs.",
    ],
  },
  {
    id: "phase-2",
    phase: "Phase 2",
    title: "Logging, Realtime Sync & History",
    date: "2026-12-29",
    major: [
      "Added the +550 ml quick-add button, manual ml entry (1–5,000 ml), and 2 L / 3 L daily goal toggle.",
      "Added permanent voiding with an optional reason so mistakes stay struck-through in the log instead of being deleted.",
      "Implemented remaining-amount tracking, goal-met celebration, next-day shortfall carry-over (measured against base goal only, capped at 500 ml, no stacking), and a dismissible warning when logging over 1 L within 60 minutes.",
      "Added automatic Asia/Manila midnight resets, live Supabase Realtime sync across devices, and a 30-day past-days history list (Met / Missed against each day's total target).",
    ],
    minor: [
      "Added 34 Vitest unit tests covering Asia/Manila midnight boundaries, carry-over rules, void exclusion, the 1-hour window, and history.",
      "Added automatic data refresh when returning to the tab or reconnecting to the network.",
    ],
    fixes: [
      "Refactored the data-fetching hook to avoid synchronous state updates inside effects.",
      "Scoped goal-met crossing detection to the current Manila day so midnight resets never trigger a false celebration.",
    ],
  },
  {
    id: "phase-1",
    phase: "Phase 1",
    title: "Login & Append-Only Database",
    date: "2026-12-29",
    major: [
      "Scaffolded the Next.js App Router + TypeScript app with Google OAuth sign-in, session refresh proxy, and sign-out.",
      "Created the Postgres schema (water_logs, goal_changes, allowed_emails) with Row-Level Security, delete/edit-blocking triggers, server-stamped Asia/Manila log dates, Realtime publication, and a Before User Created allow-list hook.",
    ],
    minor: [
      "Added the Windows setup guide (docs/SETUP.md), .env.example template, and manual RLS test queries.",
    ],
    fixes: [
      "Disabled the scaffold's experimental cache-components flag so auth-gated dynamic routes build cleanly.",
    ],
  },
];
