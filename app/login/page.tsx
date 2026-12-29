import Link from "next/link";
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
      <div className={`glass ${styles.card}`}>
        <svg className={styles.drop} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="drop-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#eef6ff" />
              <stop offset="0.45" stopColor="#a9cbf5" />
              <stop offset="1" stopColor="#8fb8f0" />
            </linearGradient>
          </defs>
          <path
            d="M32 4C32 4 12 26 12 40a20 20 0 0 0 40 0C52 26 32 4 32 4Z"
            fill="url(#drop-fill)"
          />
          <path
            d="M22 38c0-6 4-12 7-16"
            fill="none"
            stroke="#fff"
            strokeOpacity="0.75"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
        <h1>Patak</h1>
        <p>Hydrated this 2027</p>
        <GoogleButton />
        {message && (
          <p role="alert" className={styles.error}>
            {message}
          </p>
        )}
        <nav aria-label="Info" className={styles.links}>
          <Link href="/about">About</Link>
          <span aria-hidden="true">·</span>
          <Link href="/updates">Updates</Link>
        </nav>
      </div>
    </main>
  );
}
