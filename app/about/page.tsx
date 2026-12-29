import type { Metadata } from "next";
import PublicShell from "@/components/PublicShell";
import styles from "@/components/PublicShell.module.css";
import {
  ArrowRightIcon,
  BoltIcon,
  BranchIcon,
  CalendarNextIcon,
  CapIcon,
  ClockAlertIcon,
  CloudIcon,
  CodeIcon,
  DatabaseIcon,
  DropMinusIcon,
  DropPlusIcon,
  FlaskIcon,
  GlobeIcon,
  LayersIcon,
  ListCheckIcon,
  LockIcon,
  MoonIcon,
  RippleIcon,
  ShieldBanIcon,
  SyncIcon,
  TargetIcon,
  ToggleIcon,
  UserIcon,
  VesselIcon,
} from "@/components/Icons";

export const metadata: Metadata = {
  title: "About · Patak: Hydrated this 2027",
  description: "About Patak, a personal single-user water tracker.",
};

const FEATURES = [
  { icon: DropPlusIcon, title: "+550 ml & manual", sub: "Water only" },
  { icon: ToggleIcon, title: "2 L or 3 L goal", sub: "Past days kept" },
  { icon: ShieldBanIcon, title: "Void, never delete", sub: "Permanent log" },
  { icon: VesselIcon, title: "Live fill vessel", sub: "Calm goal-met" },
  { icon: ClockAlertIcon, title: "1 L / hr warning", sub: "Dismissible" },
  { icon: MoonIcon, title: "Manila midnight", sub: "Auto reset" },
  { icon: SyncIcon, title: "Phone & PC sync", sub: "Real-time" },
  { icon: ListCheckIcon, title: "30-day history", sub: "Met or missed" },
];

const TOOLS = [
  { icon: CodeIcon, name: "Next.js" },
  { icon: CodeIcon, name: "TypeScript" },
  { icon: LayersIcon, name: "CSS Modules" },
  { icon: LockIcon, name: "Supabase Auth & RLS" },
  { icon: DatabaseIcon, name: "Postgres" },
  { icon: BoltIcon, name: "Realtime" },
  { icon: FlaskIcon, name: "Vitest" },
  { icon: BranchIcon, name: "GitHub" },
  { icon: CloudIcon, name: "Vercel" },
];

export default function AboutPage() {
  return (
    <PublicShell current="about">
      <section className={`glass ${styles.card}`}>
        <h1>About Patak</h1>
        <p className={styles.lead}>
          A personal water tracker built for my own daily use, synced across phone and PC.
        </p>
      </section>

      <div className={styles.infoGrid}>
        <section aria-labelledby="goal-h" className={`glass ${styles.card}`}>
          <div className={styles.cardHead}>
            <span className={styles.iconBadge}>
              <TargetIcon />
            </span>
            <h2 id="goal-h">Goal</h2>
          </div>
          <p>Hit 2 L or 3 L of water every day without clutter or nagging.</p>
        </section>

        <section aria-labelledby="who-h" className={`glass ${styles.card}`}>
          <div className={styles.cardHead}>
            <span className={styles.iconBadge}>
              <UserIcon />
            </span>
            <h2 id="who-h">Who</h2>
          </div>
          <p>
            Built by <strong>Lebbeus Ryan V. Santos</strong> strictly for my own daily use.
          </p>
        </section>

        <section aria-labelledby="why-h" className={`glass ${styles.card}`}>
          <div className={styles.cardHead}>
            <span className={styles.iconBadge}>
              <RippleIcon />
            </span>
            <h2 id="why-h">Why</h2>
          </div>
          <p>Fast, permanent logging keeps busy days honest without piling up missed-day debt.</p>
        </section>

        <section aria-labelledby="where-h" className={`glass ${styles.card}`}>
          <div className={styles.cardHead}>
            <span className={styles.iconBadge}>
              <GlobeIcon />
            </span>
            <h2 id="where-h">Where</h2>
          </div>
          <p>
            Web app on Vercel (Singapore DB), resetting daily at <strong>Asia/Manila</strong>{" "}
            midnight.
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
        <h2 id="what-h">What it does</h2>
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
    </PublicShell>
  );
}
