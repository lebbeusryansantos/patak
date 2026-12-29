-- Optional manual checks. Run each block separately in the Supabase SQL editor.
-- They simulate the app's `authenticated` role. Replace <YOUR_GMAIL> with
-- the address you put in allowed_emails (do not commit your real address).

-- 1) Tables exist and RLS is on (expect rls = true for all three):
select relname, relrowsecurity as rls
from pg_class
where relname in ('allowed_emails', 'water_logs', 'goal_changes');

-- 2) A random signed-in user sees and writes nothing (expect: 0 rows, then an RLS error):
begin;
  set local role authenticated;
  select set_config('request.jwt.claims',
    '{"email":"stranger@example.com","app_metadata":{"provider":"google"}}', true);
  select count(*) from public.water_logs;                           -- 0
  insert into public.water_logs (amount_ml) values (550);           -- ERROR: row-level security
rollback;

-- 3) You can insert, but you can never delete or edit (expect: insert ok, then ERRORs):
begin;
  set local role authenticated;
  select set_config('request.jwt.claims',
    '{"email":"<YOUR_GMAIL>","app_metadata":{"provider":"google"}}', true);
  insert into public.water_logs (amount_ml) values (550);           -- ok
  delete from public.water_logs;                                    -- ERROR (no privilege)
rollback;  -- the rollback means this test leaves no data behind
