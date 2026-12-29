-- Patak: Phase 1 sign-up gate.
-- After running this, enable it in the dashboard:
--   Authentication -> Hooks -> Before User Created -> Postgres function
--   -> schema public, function hook_before_user_created
--
-- Rejects the creation of any account whose email is not on the allow-list.

create or replace function public.hook_before_user_created(event jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1 from public.allowed_emails a
    where a.email = lower(event -> 'user' ->> 'email')
  ) then
    return '{}'::jsonb;
  end if;

  return jsonb_build_object(
    'error', jsonb_build_object(
      'message', 'This account is not allowed to use Patak.',
      'http_code', 403
    )
  );
end;
$$;

grant execute on function public.hook_before_user_created(jsonb) to supabase_auth_admin;
revoke execute on function public.hook_before_user_created(jsonb) from authenticated, anon, public;
