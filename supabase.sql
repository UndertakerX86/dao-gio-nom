-- Đảo Gió Nồm: mỗi tài khoản một dòng, chỉ chính chủ đọc và ghi được.
-- Dán cả tệp vào Supabase → SQL Editor → Run. Chạy lại nhiều lần cũng không mất dữ liệu.
create table if not exists public.dao_gio_nom (
  id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  save jsonb not null check (jsonb_typeof(save) = 'object' and octet_length(save::text) < 200000),
  ban text not null check (length(ban) between 8 and 40),
  luc timestamptz not null default now()
);
alter table public.dao_gio_nom enable row level security;
revoke all on public.dao_gio_nom from anon, authenticated;
grant select, insert, update on public.dao_gio_nom to authenticated;
drop policy if exists "xem dao minh" on public.dao_gio_nom;
drop policy if exists "tao dao minh" on public.dao_gio_nom;
drop policy if exists "luu dao minh" on public.dao_gio_nom;
create policy "xem dao minh" on public.dao_gio_nom for select to authenticated using ((select auth.uid()) = id);
create policy "tao dao minh" on public.dao_gio_nom for insert to authenticated with check ((select auth.uid()) = id);
create policy "luu dao minh" on public.dao_gio_nom for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
