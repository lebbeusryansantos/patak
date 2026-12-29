import Link from "next/link";
import styles from "./PublicShell.module.css";

type Props = {
  current: "about" | "updates";
  children: React.ReactNode;
};

/**
 * Compact icy-glass shell shared by public /about and /updates pages.
 * Links to "/" use plain <a> tags so crossing into the auth-gated proxy
 * route always performs a clean navigation (opens /login when signed out)
 * without background RSC prefetch or stale router-cache redirects.
 */
export default function PublicShell({ current, children }: Props) {
  return (
    <main className={styles.main}>
      <header className={`glass ${styles.header}`}>
        <div>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className={styles.brand}>
            Patak: Hydrated this 2027
          </a>
        </div>
        <nav aria-label="Pages" className={styles.nav}>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className={styles.navLink}>
            Tracker
          </a>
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
