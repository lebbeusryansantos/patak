import Link from "next/link";
import styles from "./PublicShell.module.css";

type Props = {
  current: "about" | "updates";
  children: React.ReactNode;
};

/** Compact liquid-glass shell shared by public /about and /updates pages. */
export default function PublicShell({ current, children }: Props) {
  return (
    <main className={styles.main}>
      <header className={`glass ${styles.header}`}>
        <div>
          <Link href="/" className={styles.brand}>
            Patak: Hydrated this 2027
          </Link>
        </div>
        <nav aria-label="Pages" className={styles.nav}>
          <Link href="/" className={styles.navLink}>
            Tracker
          </Link>
          <Link
            href="/about"
            className={current === "about" ? styles.navActive : styles.navLink}
            aria-current={current === "about" ? "page" : undefined}
          >
            About
          </Link>
          <Link
            href="/updates"
            className={current === "updates" ? styles.navActive : styles.navLink}
            aria-current={current === "updates" ? "page" : undefined}
          >
            Updates
          </Link>
        </nav>
      </header>
      {children}
    </main>
  );
}
