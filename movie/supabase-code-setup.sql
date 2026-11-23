-- ============================================================
-- MODO CÓDIGO FIJO (sin Gmail / GitHub)
-- Pegar en Supabase → SQL Editor → New query → Run
-- Permite guardar los datos desde la página con un código fijo.
-- ============================================================

create or replace function public.cine_save(p_secret text, p_data jsonb)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_secret is null or p_secret <> 'AL-2026' then
    raise exception 'Código de acceso inválido';
  end if;

  insert into public.cine_state (id, data, updated_at)
  values ('principal', coalesce(p_data, '{}'::jsonb), now())
  on conflict (id) do update
    set data = excluded.data,
        updated_at = now();

  return true;
end;
$$;

grant execute on function public.cine_save(text, jsonb) to anon, authenticated;

-- Si querés cambiar el código, editá 'AL-2026' arriba y también
-- window.MUNDIAL_ADMIN_AUTH.code en js/config.js.
