-- ============================================================
-- MODO CÓDIGO FIJO — ejecutar en Supabase → SQL Editor → Run
-- Una sola firma para evitar ambigüedad en PostgREST.
-- ============================================================

drop function if exists public.cine_save(text, jsonb);
drop function if exists public.cine_save(jsonb, text);

create or replace function public.cine_save(p_data jsonb, p_secret text)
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

grant execute on function public.cine_save(jsonb, text) to anon, authenticated;

notify pgrst, 'reload schema';
