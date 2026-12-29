import type { Metadata } from "next";
import PublicShell from "@/components/PublicShell";
import styles from "@/components/PublicShell.module.css";

export const metadata: Metadata = {
  title: "About · Patak: Hydrated this 2027",
  description: "About Patak, a personal single-user water tracker.",
};

export default function AboutPage() {
  return (
    <PublicShell current="about">
      <section className={`glass ${styles.card}`}>
        <h1>About Patak</h1>
        <p className={styles.lead}>
          Patak: Hydrated this 2027 is a personal water tracker built for my own
          daily use — simple, honest, and synced between my phone and PC.
        </p>
      </section>

      <div className={styles.grid}>
        <section aria-labelledby="goal-h" className={`glass ${styles.card}`}>
          <h2 id="goal-h">Goal</h2>
          <p>
            Stay consistently hydrated every day by hitting a clear 2 L or 3 L
            water-only target, without clutter, streaks, or nagging
            notifications.
          </p>
        </section>

        <section aria-labelledby="who-h" className={`glass ${styles.card}`}>
          <h2 id="who-h">Who</h2>
          <p>
            Built by <strong>Lebbeus Ryan V. Santos</strong> strictly for my own
            daily use. Sign-in is locked down to a single account using Google
            OAuth and Postgres Row-Level Security.
          </p>
        </section>

        <section aria-labelledby="why-h" className={`glass ${styles.card}`}>
          <h2 id="why-h">Why</h2>
          <p>
            It is easy to lose track of water intake during busy days. A fast
            one-tap log that never erases entries keeps the record honest, while
            a capped next-day carry-over gently nudges recovery after a missed
            day instead of piling on debt.
          </p>
        </section>

        <section aria-labelledby="where-h" className={`glass ${styles.card}`}>
          <h2 id="where-h">Where</h2>
          <p>
            Runs in the browser on phone and PC, hosted on Vercel with a
            Supabase Postgres database in Southeast Asia (Singapore). Every day
            resets at midnight in <strong>Asia/Manila</strong> time.
          </p>
        </section>
      </div>

      <section aria-labelledby="what-h" className={`glass ${styles.card}`}>
        <h2 id="what-h">What it does</h2>
        <ul className={styles.list}>
          <li>Water-only logging with a +550 ml button and manual ml entry.</li>
          <li>Daily goal toggle between 2 L and 3 L, preserving past days&apos; goals.</li>
          <li>Permanent log — mistakes are marked void with an optional reason, never deleted.</li>
          <li>Remaining amount display, liquid-glass vessel fill, and goal-met celebration.</li>
          <li>Shortfall carry-over to the next day only, measured against the base goal, capped at 500 ml with no stacking.</li>
          <li>Dismissible warning when more than 1 L is logged within an hour.</li>
          <li>Real-time sync between phone and PC, plus a 30-day history list (Met / Missed).</li>
        </ul>
      </section>

      <section aria-labelledby="tools-h" className={`glass ${styles.card}`}>
        <h2 id="tools-h">Tools</h2>
        <ul className={styles.list}>
          <li>Next.js (App Router) and TypeScript</li>
          <li>Plain CSS Modules (iOS-style liquid glass, #00C8E0 cyan palette)</li>
          <li>Supabase — Google Auth, Postgres with Row-Level Security, and Realtime</li>
          <li>Vitest for rules and timezone unit tests</li>
          <li>GitHub (private repository) and Vercel for deployment</li>
        </ul>
      </section>
    </PublicShell>
  );
}
