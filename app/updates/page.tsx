import type { Metadata } from "next";
import PublicShell from "@/components/PublicShell";
import styles from "@/components/PublicShell.module.css";
import { UPDATES, type UpdateGroup } from "@/lib/updates";

export const metadata: Metadata = {
  title: "Updates · Patak: Hydrated this 2027",
  description: "Changelog of major features, minor additions, and fixes for Patak.",
};

const GROUPS: { key: UpdateGroup; label: string; style: string }[] = [
  { key: "major", label: "Major", style: styles.major },
  { key: "minor", label: "Minor", style: styles.minor },
  { key: "fixes", label: "Fixes", style: styles.fixes },
];

export default function UpdatesPage() {
  return (
    <PublicShell current="updates">
      <section className={`glass ${styles.card}`}>
        <h1>Updates</h1>
        <p className={styles.lead}>
          Major features, minor additions, and fixes shipped across Patak&apos;s
          four build phases.
        </p>
      </section>

      {UPDATES.map((release) => (
        <article
          key={release.id}
          aria-labelledby={`rel-${release.id}`}
          className={`glass ${styles.card}`}
        >
          <div className={styles.releaseHead}>
            <h2 id={`rel-${release.id}`} className={styles.releaseTitle}>
              {release.phase}: {release.title}
            </h2>
            <time dateTime={release.date} className={styles.releaseDate}>
              {release.date}
            </time>
          </div>

          {GROUPS.map(({ key, label, style }) => {
            const items = release[key];
            if (items.length === 0) return null;
            return (
              <div key={key} className={styles.group}>
                <span className={`${styles.badge} ${style}`}>{label}</span>
                <ul className={styles.list}>
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </article>
      ))}
    </PublicShell>
  );
}
