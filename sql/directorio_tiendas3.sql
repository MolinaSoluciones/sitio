-- Tiendas Catrachas: igual que directorio_tiendas2() más «huella», que cambia cuando cambia algo que sale en la tienda.
-- El generador del sitio solo vuelve a pedir tiendaInfo de las tiendas con huella nueva (antes pedía las 19 en cada vuelta).
-- La huella mezcla: los ajustes (Config) y productos del negocio, lo de la licencia que decide si la tienda abre
-- y la fecha de hoy en Honduras (así todo se renueva una vez al día: etiqueta «Nuevo», pruebas que vencen, pagos atrasados).
-- Aplicada en Supabase como migración «directorio_tiendas3» (2026-12-10).
create or replace function public.directorio_tiendas3()
returns table (id text, visitas bigint, destacada boolean, ocultos text, huella text)
language sql stable security definer set search_path = public
as $$
  select d.id, d.visitas, d.destacada, d.ocultos,
         md5(concat_ws('#',
           to_char(now() at time zone 'America/Tegucigalpa', 'YYYY-MM-DD'),
           (select concat_ws('|', l.estado, l.plus, l."vencePrueba", l.cobro, l.giros, l.catrachas, l.enlace, l."eliminadoEl")
              from "Licencias" l where l.id = d.id),
           (select string_agg(c.clave || '=' || coalesce(c.valor, ''), '|' order by c.clave)
              from "Config" c where c.negocio_id = d.id),
           (select string_agg(p::text, '|' order by p.id, p._fila)
              from "Productos" p where p.negocio_id = d.id)
         )) as huella
    from public.directorio_tiendas2() d
$$;
revoke all on function public.directorio_tiendas3() from public;
grant execute on function public.directorio_tiendas3() to anon, service_role;
