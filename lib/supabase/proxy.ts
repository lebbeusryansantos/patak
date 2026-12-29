import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "./env";

// Pages and metadata anyone can open without signing in.
const PUBLIC_PREFIXES = ["/login", "/auth", "/about", "/updates", "/manifest.webmanifest"];

function isPublic(pathname: string) {
  return PUBLIC_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + "/"),
  );
}

/** Refreshes the Supabase session cookie and gates private pages. */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, anonKey } = getSupabaseEnv();

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // Verifies the token with Supabase Auth (do not swap for getSession here).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !isPublic(request.nextUrl.pathname)) {
    const redirect = request.nextUrl.clone();
    redirect.pathname = "/login";
    // Preserve Next.js's _rsc param on soft navigations; drop any other query params.
    const rsc = request.nextUrl.searchParams.get("_rsc");
    redirect.search = rsc ? `?_rsc=${encodeURIComponent(rsc)}` : "";
    const res = NextResponse.redirect(redirect);
    res.headers.set("Cache-Control", "no-store");
    // Keep any refreshed cookies on the redirect response.
    response.cookies.getAll().forEach((c) => res.cookies.set(c));
    return res;
  }

  return response;
}
