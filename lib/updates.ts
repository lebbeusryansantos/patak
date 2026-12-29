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
    id: "todays-log-upgrade",
    phase: "Update",
    title: "Today's Log Organization, Filtering, Bulk Void & Export",
    date: "2026-12-29",
    major: [
      "Added status filters (All, Active, Voided with live counts), a compact log summary, sorting (newest, oldest, highest, lowest, recently voided), and collapsible grouping by status, Manila hour, or time of day.",
      "Added amount filtering (exact, min, max, custom range, and 250 / 500 / 550 / 1,000 ml presets) with a one-tap Clear filters reset.",
      "Added bulk selection and scoped bulk voiding alongside single-entry voiding and preset optional void reasons.",
      "Upgraded CSV export with four choices (All, Current Filtered Results, Active, Voided) including status and void timestamps, plus Load More pagination for long logs.",
    ],
    minor: [
      "Added Home Screen support (manifest and icy water-drop icons), history outcome/month filters, and a floating Back to top button.",
      "Expanded the automated Vitest suite to 56 passing tests, covering filtering, sorting, grouping, bulk voiding, pagination, CSV scopes, and Realtime deduplication.",
    ],
    fixes: [
      "Preserved the strict append-only void behavior without altering database immutability.",
    ],
  },
  {
    id: "phase-4",
    phase: "Phase 4",
    title: "About, Updates & Icy Restyle",
    date: "2026-12-29",
    major: [
      "Added public /about and /updates pages accessible while signed out.",
      "Restyled the app in a soft icy-water palette with a calm 100% goal-met state (pale blue fill, one-shot ripple rings, faint cream glow, small label).",
    ],
    minor: [
      "Redesigned /about with icon cards, a 3-step carry-over visual, feature tiles, and tool chips.",
      "Built /updates as a vertical timeline backed by lib/updates.ts, with compact nav links across all pages.",
    ],
    fixes: [
      "Fixed the Tracker link from /about and /updates by using direct navigation across the auth-gated proxy and preserving _rsc on no-store redirects.",
    ],
  },
  {
    id: "phase-3",
    phase: "Phase 3",
    title: "Liquid Glass Design & Compact Sizing",
    date: "2026-12-29",
    major: [
      "Built the iOS-style frosted liquid glass UI using plain CSS Modules.",
      "Added the animated water-fill glass vessel that rises as you drink.",
    ],
    minor: [
      "Added two-column desktop and single-column phone layouts, glass dialogs, and segmented 2 L / 3 L controls.",
      "Added reduced-motion, reduced-transparency, high-contrast, safe-area, and no-backdrop-filter fallbacks.",
    ],
    fixes: [
      "Tightened header, cards, gaps, and height-scaled vessel (dvh) so PC (1280x600) and phone (390x700) fit primary actions without scrolling, keeping 44 px tap targets.",
      "Centered the over-goal summary line and improved voided-entry contrast.",
    ],
  },
  {
    id: "phase-2",
    phase: "Phase 2",
    title: "Logging, Sync & History",
    date: "2026-12-29",
    major: [
      "Added +550 ml quick-add, manual ml entry (1–5,000 ml), 2 L / 3 L goal toggle, and permanent voiding.",
      "Added shortfall carry-over (base goal only, next day only, max 500 ml) and a dismissible 1 L/hour warning.",
      "Added Asia/Manila midnight reset, Supabase Realtime sync, and a 30-day history list (Met / Missed).",
    ],
    minor: [
      "Added 34 Vitest unit tests for rules and timezone boundaries.",
      "Added automatic data refresh on tab focus and network reconnect.",
    ],
    fixes: [
      "Refactored the data hook to avoid synchronous state updates inside effects.",
      "Scoped goal-met detection per Manila day so midnight never triggers a false celebration.",
    ],
  },
  {
    id: "phase-1",
    phase: "Phase 1",
    title: "Login & Append-Only Database",
    date: "2026-12-29",
    major: [
      "Set up Next.js App Router + TypeScript with Google OAuth, session proxy, and single-user allow-list hook.",
      "Created append-only Postgres tables (water_logs, goal_changes, allowed_emails) with RLS, no-delete triggers, Manila log dates, and Realtime.",
    ],
    minor: [
      "Added the Windows setup guide (docs/SETUP.md), .env.example, and manual RLS checks.",
    ],
    fixes: [
      "Disabled experimental cache-components so dynamic auth routes build cleanly.",
    ],
  },
];
