import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Google -> Supabase -> here. Exchanges the one-time code for a session.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);

  // Supabase reports a rejected sign-up (not on the allow-list) as an error param.
  if (searchParams.get("error")) {
    return NextResponse.redirect(`${origin}/login?error=not_allowed`);
  }

  const code = searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}/`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=signin_failed`);
}
