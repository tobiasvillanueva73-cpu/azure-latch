-- ============================================================
-- MUNDIAL DE LIGAS / PORTAL CINEMATOGRÁFICO
-- Pegar una sola vez en Supabase → SQL Editor → New query → Run
-- Crea un almacén público de lectura y escritura privada.
-- NO modifica las tablas del portal en vivo (clubs, players, matches).
-- ============================================================

create table if not exists public.cine_state (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.cine_state enable row level security;

-- Lectura pública: cualquier visitante puede leer los datos
drop policy if exists "cine_public_read" on public.cine_state;
create policy "cine_public_read"
  on public.cine_state for select
  to anon, authenticated
  using (true);

-- Escritura: solo usuarios autenticados (Gmail / GitHub)
drop policy if exists "cine_admin_write" on public.cine_state;
create policy "cine_admin_write"
  on public.cine_state for all
  to authenticated
  using (true)
  with check (true);

grant select on public.cine_state to anon, authenticated;
grant insert, update, delete on public.cine_state to authenticated;

-- Fila inicial (si no existe)
insert into public.cine_state (id, data)
values ('principal', '{}'::jsonb)
on conflict (id) do nothing;

-- ============================================================
-- DESPUÉS DE ESTO, en Supabase → Authentication → Providers:
--   Google:  Enabled = ON  (Client ID / Secret de Google Cloud)
--   GitHub:  Enabled = ON  (Client ID / Secret de GitHub Dev)
--
-- En cada app externa, redirect URI / callback:
--   https://szgzwzmkopjabvymhzvo.supabase.co/auth/v1/callback
--
-- En Supabase → Authentication → URL Configuration:
--   Site URL: http://127.0.0.1:8899
--   Redirect URLs: http://127.0.0.1:8899/movie/**
-- ============================================================
