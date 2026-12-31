-- Đảo Gió Nồm: tài khoản và bản lưu, nằm trong ngăn riêng "dao_gio_nom", không đụng tới bảng hay tài khoản của web khác chung project.
-- Dán cả tệp vào Supabase → SQL Editor → Run. Không cần chỉnh cài đặt nào. Chạy lại nhiều lần cũng không mất dữ liệu.
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create schema if not exists dao_gio_nom;
revoke all on schema dao_gio_nom from public; -- người ngoài chỉ đi qua được 4 hàm bên dưới

create table if not exists dao_gio_nom.nguoi (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]{3,16}$'),
  ten text not null check (length(ten) between 3 and 16),
  mk text not null, -- mật khẩu đã băm bcrypt
  sai int not null default 0, khoa timestamptz,
  save jsonb check (jsonb_typeof(save) = 'object' and octet_length(save::text) < 100000),
  ban text check (length(ban) between 8 and 40),
  luc timestamptz not null default now(), tao timestamptz not null default now()
);
create table if not exists dao_gio_nom.phien ( -- máy đang đăng nhập; chỉ giữ dấu của mã, không giữ mã
  ma bytea primary key, nguoi uuid not null references dao_gio_nom.nguoi on delete cascade, luc timestamptz not null default now()
);
create index if not exists phien_nguoi on dao_gio_nom.phien (nguoi);
alter table dao_gio_nom.nguoi enable row level security;
alter table dao_gio_nom.phien enable row level security;

create or replace function dao_gio_nom.ai(p_ma text) returns uuid language sql stable set search_path = '' as
$$ select nguoi from dao_gio_nom.phien where ma = pg_catalog.sha256(convert_to(coalesce(p_ma, ''), 'UTF8')) $$;

-- đăng nhập, hoặc tạo tài khoản khi p_moi
create or replace function public.dgn_vao(p_ten text, p_slug text, p_mk text, p_moi boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare n dao_gio_nom.nguoi; v_ma text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  if p_slug is null or p_slug !~ '^[a-z0-9]{3,16}$' or p_ten is null or length(p_ten) not between 3 and 16 then return '{"loi":"ten"}'; end if;
  if p_mk is null or length(p_mk) < 6 or octet_length(p_mk) > 72 then return '{"loi":"mk"}'; end if;
  if p_moi then
    -- shortcut: tối đa 500 tài khoản và 60 tài khoản mới mỗi giờ để game không chiếm hết chỗ của web chung project; đông hơn thì nâng số
    if (select count(*) >= 500 or count(*) filter (where tao > now() - interval '1 hour') >= 60 from dao_gio_nom.nguoi) then return '{"loi":"day"}'; end if;
    insert into dao_gio_nom.nguoi (slug, ten, mk) values (p_slug, p_ten, extensions.crypt(p_mk, extensions.gen_salt('bf', 10))) on conflict (slug) do nothing returning * into n;
    if n.id is null then return '{"loi":"trung"}'; end if;
  else
    select * into n from dao_gio_nom.nguoi where slug = p_slug for update; -- khóa dòng: dò nhiều mật khẩu cùng lúc cũng bị đếm đủ
    if n.id is null then return '{"loi":"sai"}'; end if;
    if n.khoa > now() then return '{"loi":"khoa"}'; end if;
    if extensions.crypt(p_mk, n.mk) <> n.mk then
      update dao_gio_nom.nguoi set sai = case when n.sai >= 4 then 0 else n.sai + 1 end, khoa = case when n.sai >= 4 then now() + interval '2 minutes' end where id = n.id;
      return '{"loi":"sai"}';
    end if;
    update dao_gio_nom.nguoi set sai = 0, khoa = null where id = n.id;
  end if;
  insert into dao_gio_nom.phien (ma, nguoi) values (pg_catalog.sha256(convert_to(v_ma, 'UTF8')), n.id);
  delete from dao_gio_nom.phien where nguoi = n.id and ma not in (select ma from dao_gio_nom.phien where nguoi = n.id order by luc desc limit 10);
  return jsonb_build_object('uid', n.id, 'ten', n.ten, 'ma', v_ma);
end $$;

-- lấy đảo của mình
create or replace function public.dgn_lay(p_ma text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v uuid := dao_gio_nom.ai(p_ma);
begin
  if v is null then return '{"loi":"phien"}'; end if;
  update dao_gio_nom.phien set luc = now() where ma = pg_catalog.sha256(convert_to(p_ma, 'UTF8')) and luc < now() - interval '1 day';
  return (select jsonb_build_object('save', save, 'ban', ban, 'luc', luc) from dao_gio_nom.nguoi where id = v);
end $$;

-- cất đảo; p_cu phải đúng bản đang nằm trên mạng, không thì từ chối để khỏi đè lên đảo vừa chơi ở máy khác
create or replace function public.dgn_luu(p_ma text, p_save jsonb, p_ban text, p_cu text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v uuid := dao_gio_nom.ai(p_ma);
begin
  if v is null then return '{"loi":"phien"}'; end if;
  update dao_gio_nom.nguoi set save = p_save, ban = p_ban, luc = now() where id = v and p_save is not null and p_ban is not null and coalesce(ban, '') = coalesce(p_cu, '');
  return jsonb_build_object('ok', found);
end $$;

create or replace function public.dgn_ra(p_ma text) returns void language sql security definer set search_path = '' as
$$ delete from dao_gio_nom.phien where ma = pg_catalog.sha256(convert_to(coalesce(p_ma, ''), 'UTF8')) $$;

revoke all on function dao_gio_nom.ai(text), public.dgn_vao(text, text, text, boolean), public.dgn_lay(text), public.dgn_luu(text, jsonb, text, text), public.dgn_ra(text) from public, anon, authenticated;
grant execute on function public.dgn_vao(text, text, text, boolean), public.dgn_lay(text), public.dgn_luu(text, jsonb, text, text), public.dgn_ra(text) to anon;
notify pgrst, 'reload schema';
select extensions.crypt('thu', extensions.gen_salt('bf', 4)) is not null as "Xong rồi, game dùng được tài khoản";
