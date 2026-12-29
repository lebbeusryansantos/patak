# Setup (Windows, PowerShell)

Replace `<YOUR_GMAIL>`, `<project-ref>`, `<you>` and `<your-app>` with your own values. Do not commit them.

## 1. Supabase

1. supabase.com → **New project**: name `patak`, region **Southeast Asia (Singapore)**, strong DB password (save it in a password manager).
2. **Project Settings → API**: copy the **Project URL** and the **anon / publishable** key. Do **not** use the `service_role` key anywhere.
3. **Authentication → Sign In / Providers**: turn **Email** off. Google is set up in step 2.
4. **SQL Editor → New query**: paste all of `supabase/migrations/001_schema.sql` → Run. Then the same for `002_auth_hook.sql`.
5. Add yourself to the allow-list (run once in the SQL editor, **not** in a file):
   ```sql
   insert into public.allowed_emails (email) values (lower('<YOUR_GMAIL>'));
   ```
6. **Authentication → Hooks → Before User Created**: type *Postgres*, schema `public`, function `hook_before_user_created` → Save.
7. **Authentication → URL Configuration**:
   - Site URL: `http://localhost:3000` for now (change to your Vercel URL in step 4).
   - Redirect URLs: `http://localhost:3000/**`

## 2. Google sign-in

1. console.cloud.google.com → create project `patak`.
2. **Google Auth Platform** (APIs & Services → OAuth consent screen):
   - Branding: app name `Patak`, your email as support and developer contact.
   - Audience: **External**, publishing status **Testing**. Under **Test users** add `<YOUR_GMAIL>`.
3. **Clients → Create client → Web application**:
   - Authorized JavaScript origins: `http://localhost:3000` (add the Vercel URL in step 4).
   - Authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback` (shown on Supabase's Google provider page).
4. Copy the **Client ID** and **Client secret** into Supabase → **Authentication → Providers → Google** → Enable → Save. The secret goes only there.

## 3. GitHub (private repo)

1. github.com → **New repository** → name `patak`, **Private**, no README / .gitignore / licence.
2. In the project folder:
   ```powershell
   git init -b main
   git add .
   git status          # check: .env.local must NOT be listed
   git commit -m "Phase 1: login and database"
   git remote add origin https://github.com/<you>/patak.git
   git push -u origin main
   ```
   Git for Windows opens a browser to sign you in on first push.

## 4. Vercel

1. vercel.com → sign up with GitHub → **Add New → Project** → import `patak` (framework Next.js, defaults).
2. **Environment Variables**: add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (same values as `.env.local`).
3. **Deploy**. Note the production URL, e.g. `https://<your-app>.vercel.app`.
4. Add that URL to:
   - Supabase → Authentication → URL Configuration: set **Site URL** to it, and add `https://<your-app>.vercel.app/**` to Redirect URLs.
   - Google Cloud → your OAuth client → Authorized JavaScript origins.
5. Every push to `main` redeploys.

## 5. Local run

```powershell
npm install
copy .env.example .env.local     # fill in the two values
npm run dev                      # http://localhost:3000
```

## Notes

- The log table blocks DELETE, TRUNCATE and edits with database triggers. Test rows can only be **voided**, not erased. To truly wipe test data you would have to drop those triggers in the SQL editor yourself.
- If your Supabase plan has no "Before User Created" hook, tell me. The fallback is a trigger on `auth.users`.
