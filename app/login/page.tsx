import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import GoogleButton from "./GoogleButton";
import styles from "./login.module.css";

const MESSAGES: Record<string, string> = {
  not_allowed: "That Google account is not allowed to use Patak.",
  signin_failed: "Sign-in failed. Please try again.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/");

  const { error } = await searchParams;
  const message = error ? (MESSAGES[error] ?? MESSAGES.signin_failed) : null;

  return (
    <main className={styles.main}>
      <h1>Patak</h1>
      <p>Hydrated this 2027</p>
      <GoogleButton />
      {message && (
        <p role="alert" className={styles.error}>
          {message}
        </p>
      )}
    </main>
  );
}
