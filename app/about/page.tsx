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
  ExternalLinkIcon,
  FlaskIcon,
  GitHubIcon,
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
  {
    icon: DropPlusIcon,
    title: "+550 ml & manual entry",
    sub: "Water-only tracking, with manual amounts from 1–5,000 ml.",
  },
  {
    icon: ToggleIcon,
    title: "2 L or 3 L goal",
    sub: "Choose a daily target while keeping past records.",
  },
  {
    icon: ShieldBanIcon,
    title: "Void, never delete",
    sub: "Void individual entries, selected entries, or all of today's entries while preserving their history.",
  },
  {
    icon: CalendarNextIcon,
    title: "Void reasons & timestamps",
    sub: "Record why an entry was voided and when the action occurred.",
  },
  {
    icon: VesselIcon,
    title: "Live-fill vessel",
    sub: "Visual hydration progress with a calm pale-blue state when the goal is reached.",
  },
  {
    icon: ClockAlertIcon,
    title: "1 L / hr warning",
    sub: "Dismissible safety reminder for unusually large amounts logged within an hour.",
  },
  {
    icon: MoonIcon,
    title: "Manila midnight",
    sub: "Automatic daily reset based on Asia/Manila time.",
  },
  {
    icon: SyncIcon,
    title: "Phone & PC sync",
    sub: "Real-time synchronization through Supabase Realtime.",
  },
  {
    icon: ListCheckIcon,
    title: "Advanced log management",
    sub: "Filter by status and amount, sort by time or quantity, and group records by status, hour, or time of day.",
  },
  {
    icon: LayersIcon,
    title: "Bulk actions",
    sub: "Select multiple active entries and void them through a confirmation process.",
  },
  {
    icon: DownloadIcon,
    title: "CSV exports",
    sub: "Export all records or choose filtered, active, and voided records.",
  },
  {
    icon: ArrowRightIcon,
    title: "Load More",
    sub: "Display long logs progressively in manageable batches.",
  },
  {
    icon: PhoneAddIcon,
    title: "Home Screen icon",
    sub: "Standalone display support for a more app-like experience.",
  },
];

const TOOLS = [
  { icon: CodeIcon, name: "Next.js (App Router)" },
  { icon: CodeIcon, name: "TypeScript" },
  { icon: LayersIcon, name: "CSS Modules" },
  { icon: LockIcon, name: "Supabase Auth" },
  { icon: DatabaseIcon, name: "PostgreSQL" },
  { icon: ShieldBanIcon, name: "Row-Level Security" },
  { icon: BoltIcon, name: "Supabase Realtime" },
  { icon: FlaskIcon, name: "Vitest" },
  { icon: BranchIcon, name: "GitHub" },
  { icon: CloudIcon, name: "Vercel" },
  { icon: SparkIcon, name: "AI coding tools" },
];

const LEARNED = [
  {
    icon: LockIcon,
    text: "Enforcing security in PostgreSQL through Row-Level Security, the Before User Created hook, and database triggers protects data even when the UI changes.",
  },
  {
    icon: ShieldBanIcon,
    text: "Designing an append-only logging system requires careful consideration of how incorrect entries are handled. Voiding preserves the original record instead of silently deleting it.",
  },
  {
    icon: MoonIcon,
    text: "Computing totals, carry-over, and history using Asia/Manila time avoids unnecessary scheduled jobs and makes application rules easier to test.",
  },
  {
    icon: ListCheckIcon,
    text: "Separating filtering, sorting, grouping, and pagination into reusable functions makes complex log management easier to maintain and unit-test.",
  },
  {
    icon: SyncIcon,
    text: "Real-time applications need to account for duplicate events and synchronization between devices, not just display incoming updates.",
  },
  {
    icon: VesselIcon,
    text: "Designing for actual phone usage involves viewport sizing, accessible touch targets, reduced motion, and reliable navigation.",
  },
  {
    icon: SparkIcon,
    text: "Building in small, tested phases with AI tools helped me move quickly while staying responsible for requirements, code review, data integrity, and security decisions.",
  },
];

export default function AboutPage() {
  return (
    <PublicShell current="about">
      <section className={`glass ${styles.card}`}>
        <h1>About Patak</h1>
        <p className={styles.lead}>
          I built Patak: Hydrated this 2027 for my own daily use — a calm, honest water tracker that stays synchronized between my phone and PC.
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
            I kept losing track of my water intake on busy days, and existing apps felt noisy or made it too easy to silently erase mistakes.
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
            A single-user, water-only web app backed by an append-only PostgreSQL log. It calculates my daily goal, carry-over, and history while keeping a record of every entry.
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
            Built by <strong>Lebbeus Ryan V. Santos</strong> with help from AI tools, restricted to my own authorized Google account for daily use.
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
            Hosted on Vercel with a Singapore-based PostgreSQL database. Daily tracking follows the <strong>Asia/Manila</strong> timezone and resets at midnight.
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
            <span className={styles.stepSub}>Shortfall compared with the base goal</span>
          </div>
          <span className={styles.stepArrow} aria-hidden="true">
            <ArrowRightIcon />
          </span>
          <div className={styles.step}>
            <span className={styles.iconBadge}>
              <CalendarNextIcon />
            </span>
            <span className={styles.stepTitle}>Next day only</span>
            <span className={styles.stepSub}>No stacking across multiple days</span>
          </div>
          <span className={styles.stepArrow} aria-hidden="true">
            <ArrowRightIcon />
          </span>
          <div className={styles.step}>
            <span className={styles.iconBadge}>
              <CapIcon />
            </span>
            <span className={styles.stepTitle}>Maximum 500 ml</span>
            <span className={styles.stepSub}>Added to the next day&apos;s target</span>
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
        <div className={styles.sourceRow}>
          <a
            href="https://github.com/lebbeusryansantos/patak"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.sourceLink}
          >
            <GitHubIcon />
            <span>View source on GitHub</span>
            <ExternalLinkIcon className={styles.extIcon} />
          </a>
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
