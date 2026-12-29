import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Tracker from "@/components/Tracker";
import styles from "./home.module.css";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Second line of defence: the database says whether this user is on the allow-list.
  const { data: allowed } = await supabase.rpc("is_allowed");
  if (allowed !== true) {
    await supabase.auth.signOut();
    redirect("/login?error=not_allowed");
  }

  return (
    <main className={styles.main}>
      <header className={`glass ${styles.header}`}>
        <div>
          <h1>Patak: Hydrated this 2027</h1>
          <p className={styles.who}>Signed in as {user.email}</p>
        </div>
        <div className={styles.actions}>
          <nav aria-label="Info" className={styles.nav}>
            <Link href="/about" className={styles.navLink}>
              About
            </Link>
            <Link href="/updates" className={styles.navLink}>
              Updates
            </Link>
          </nav>
          <form action="/auth/signout" method="post">
            <button type="submit" className={styles.signout}>
              Sign out
            </button>
          </form>
        </div>
      </header>
      <Tracker />
    </main>
  );
}
