# Patak: Hydrated this 2027

A personal water tracker (one user). Next.js + TypeScript, Supabase (Auth, Postgres, Realtime), Vercel.

See [docs/SETUP.md](docs/SETUP.md) for setup. Never commit secrets: real values live in `.env.local` (git-ignored) and in the Vercel / Supabase dashboards.

```powershell
npm install
copy .env.example .env.local   # then fill in the two values
npm run dev                    # http://localhost:3000
```
