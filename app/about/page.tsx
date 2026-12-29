import type { Metadata } from "next";
import PublicShell from "@/components/PublicShell";
import styles from "@/components/PublicShell.module.css";
import {
  ArrowRightIcon,
  BoltIcon,
  BranchIcon,
  BulbIcon,
  CalendarNextIcon,
  CapIcon,
  ClockAlertIcon,
  CloudIcon,
  CodeIcon,
  DatabaseIcon,
  DownloadIcon,
  DropMinusIcon,
  DropPlusIcon,
  FlaskIcon,
  GlobeIcon,
  LayersIcon,
  ListCheckIcon,
  LockIcon,
  MoonIcon,
  PhoneAddIcon,
  RippleIcon,
  ShieldBanIcon,
  SparkIcon,
  SyncIcon,
  TargetIcon,
  ToggleIcon,
  UserIcon,
  VesselIcon,
} from "@/components/Icons";

export const metadata: Metadata = {
  title: "About · Patak: Hydrated this 2027",
  description: "About Patak, a personal single-user water tracker by Lebbeus Ryan V. Santos.",
};

const FEATURES = [
  { icon: DropPlusIcon, title: "+550 ml & manual", sub: "Water only (1–5,000 ml)" },
  { icon: ToggleIcon, title: "2 L or 3 L goal", sub: "Past days kept" },
  { icon: ShieldBanIcon, title: "Void, never delete", sub: "Single, bulk, or all today" },
  { icon: VesselIcon, title: "Live fill vessel", sub: "Calm pale-blue 100%" },
  { icon: ClockAlertIcon, title: "1 L / hr warning", sub: "Dismissible safety check" },
  { icon: MoonIcon, title: "Manila midnight", sub: "Auto daily reset" },
  { icon: SyncIcon, title: "Phone & PC sync", sub: "Supabase Realtime" },
  { icon: ListCheckIcon, title: "Filter, sort & group", sub: "Log & history views" },
  { icon: DownloadIcon, title: "Export CSV", sub: "All, filtered, active, voided" },
  { icon: PhoneAddIcon, title: "Home Screen icon", sub: "Standalone display" },
];

const TOOLS = [
  { icon: CodeIcon, name: "Next.js (App Router)" },
  { icon: CodeIcon, name: "TypeScript" },
  { icon: LayersIcon, name: "CSS Modules" },
  { icon: LockIcon, name: "Supabase Auth & RLS" },
  { icon: DatabaseIcon, name: "Postgres" },
  { icon: BoltIcon, name: "Realtime" },
  { icon: FlaskIcon, name: "Vitest" },
  { icon: BranchIcon, name: "GitHub" },
  { icon: CloudIcon, name: "Vercel" },
  { icon: SparkIcon, name: "AI coding tools" },
];

const LEARNED = [
  {
    icon: LockIcon,
    text: "Enforcing security in Postgres (Row-Level Security, Before User Created hook, and append-only triggers) protects data even if the UI changes.",
  },
  {
    icon: DatabaseIcon,
    text: "Computing totals, carry-over, and history from an append-only log in Asia/Manila time avoids cron jobs and makes rules easy to unit-test.",
  },
  {
    icon: VesselIcon,
    text: "Real phone sizing matters: viewport-height scaling, 44 px tap targets, reduced motion, and clean navigation across auth redirects make daily use effortless.",
  },
  {
    icon: SparkIcon,
    text: "Building in small, tested phases with AI tools helped me move quickly while staying in control of every rule, migration, and security check.",
  },
];

export default function AboutPage() {
  return (
    <PublicShell current="about">
      <section className={`glass ${styles.card}`}>
        <h1>About Patak</h1>
        <p className={styles.lead}>
          I built Patak: Hydrated this 2027 for my own daily use — a calm, honest water tracker synced between my phone and PC.
        </p>
      </section>

      <div className={styles.infoGrid}>
        <section aria-labelledby="problem-h" className={`glass ${styles.card}`}>
          <div className={styles.cardHead}>
            <span className={styles.iconBadge}>
              <RippleIcon />
            </span>
            <h2 id="problem-h">Problem</h2>
          </div>
          <p>
            I kept losing track of my water intake on busy days, and existing apps felt noisy or let me silently erase mistakes.
          </p>
        </section>

        <section aria-labelledby="solution-h" className={`glass ${styles.card}`}>
          <div className={styles.cardHead}>
            <span className={styles.iconBadge}>
              <TargetIcon />
            </span>
            <h2 id="solution-h">Solution</h2>
          </div>
          <p>
            A single-user, water-only web app backed by an append-only Postgres log that computes my goal, carry-over, and history live.
          </p>
        </section>

        <section aria-labelledby="who-h" className={`glass ${styles.card}`}>
          <div className={styles.cardHead}>
            <span className={styles.iconBadge}>
              <UserIcon />
            </span>
            <h2 id="who-h">Who</h2>
          </div>
          <p>
            Built by <strong>Lebbeus Ryan V. Santos</strong> with help from AI tools, locked to my own Google account for daily use.
          </p>
        </section>

        <section aria-labelledby="where-h" className={`glass ${styles.card}`}>
          <div className={styles.cardHead}>
            <span className={styles.iconBadge}>
              <GlobeIcon />
            </span>
            <h2 id="where-h">Where</h2>
          </div>
          <p>
            Hosted on Vercel with a Singapore Postgres database, resetting every day at <strong>Asia/Manila</strong> midnight.
          </p>
        </section>
      </div>

      <section aria-labelledby="carry-h" className={`glass ${styles.card}`}>
        <h2 id="carry-h">Carry-over rule</h2>
        <div className={styles.steps}>
          <div className={styles.step}>
            <span className={styles.iconBadge}>
              <DropMinusIcon />
            </span>
            <span className={styles.stepTitle}>Missed goal</span>
            <span className={styles.stepSub}>Shortfall vs base</span>
          </div>
          <span className={styles.stepArrow} aria-hidden="true">
            <ArrowRightIcon />
          </span>
          <div className={styles.step}>
            <span className={styles.iconBadge}>
              <CalendarNextIcon />
            </span>
            <span className={styles.stepTitle}>Next day only</span>
            <span className={styles.stepSub}>No stacking</span>
          </div>
          <span className={styles.stepArrow} aria-hidden="true">
            <ArrowRightIcon />
          </span>
          <div className={styles.step}>
            <span className={styles.iconBadge}>
              <CapIcon />
            </span>
            <span className={styles.stepTitle}>Max 500 ml</span>
            <span className={styles.stepSub}>Added to target</span>
          </div>
        </div>
      </section>

      <section aria-labelledby="what-h" className={`glass ${styles.card}`}>
        <h2 id="what-h">Features</h2>
        <div className={styles.tileGrid}>
          {FEATURES.map(({ icon: FeatureIcon, title, sub }) => (
            <div key={title} className={styles.tile}>
              <span className={styles.iconBadge}>
                <FeatureIcon />
              </span>
              <span className={styles.tileTitle}>{title}</span>
              <span className={styles.tileSub}>{sub}</span>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="tools-h" className={`glass ${styles.card}`}>
        <h2 id="tools-h">Tools</h2>
        <div className={styles.chips}>
          {TOOLS.map(({ icon: ToolIcon, name }) => (
            <span key={name} className={styles.chip}>
              <ToolIcon />
              {name}
            </span>
          ))}
        </div>
      </section>

      <section aria-labelledby="learned-h" className={`glass ${styles.card}`}>
        <div className={styles.cardHead}>
          <span className={styles.iconBadge}>
            <BulbIcon />
          </span>
          <h2 id="learned-h">What I learned</h2>
        </div>
        <ul className={styles.learnList}>
          {LEARNED.map(({ icon: LearnIcon, text }) => (
            <li key={text}>
              <LearnIcon />
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </section>
    </PublicShell>
  );
}
