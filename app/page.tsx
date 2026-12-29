import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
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
      <h1>Patak: Hydrated this 2027</h1>
      <p>
        Signed in as <strong>{user.email}</strong>
      </p>
      <p>Phase 1 check: login and database are working. Logging comes in Phase 2.</p>
      <form action="/auth/signout" method="post">
        <button type="submit">Sign out</button>
      </form>
    </main>
  );
}
