-- Tiendas Catrachas: la tarea «tc-sitio» de Supabase (cron cada minuto) llama a esta función, que dispara el flujo
-- «Actualizar Tiendas Catrachas» de este repositorio (tc_priv.disparar):
--   · a los 2 minutos de un cambio del directorio (disparadores en Config y Licencias marcan «pendiente»);
--   · y si no hubo cambios, cada 2 horas (antes cada 15 minutos; cambiado el 2026-12-10 para gastar menos llamadas).
-- Aplicada en Supabase como migración «tc_revisar_2_horas».
create or replace function tc_priv.revisar()
returns void
language plpgsql security definer set search_path = ''
as $$
declare e tc_priv.estado;
begin
  select * into e from tc_priv.estado where id = 1;
  if (e.pendiente and (e.ultimo is null or now() - e.ultimo > interval '2 minutes'))
     or e.ultimo is null or now() - e.ultimo > interval '2 hours' then
    perform tc_priv.disparar();
  end if;
end $$;
