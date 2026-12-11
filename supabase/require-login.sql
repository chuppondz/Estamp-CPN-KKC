-- Run this later when you want the app to require login.
-- 1) Create staff accounts in Supabase Dashboard > Authentication > Users (and turn off public sign-ups).
-- 2) Run this file in SQL Editor.
-- 3) Add VITE_REQUIRE_LOGIN=true in Cloudflare Pages environment variables and redeploy.

do $$
declare t text;
begin
  foreach t in array array['estamp_cases', 'cash_payments', 'the1_entries', 'shops', 'staff'] loop
    execute format('drop policy if exists "app full access" on public.%I', t);
    execute format('drop policy if exists "signed-in users full access" on public.%I', t);
    execute format('create policy "signed-in users full access" on public.%I for all to authenticated using (true) with check (true)', t);
    execute format('revoke all on public.%I from anon', t);
  end loop;
end $$;
