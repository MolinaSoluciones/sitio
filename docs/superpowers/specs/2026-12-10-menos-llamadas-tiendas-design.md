# Menos llamadas de Tiendas Catrachas · diseño (aprobado por Vic el 2026-12-10)

## Por qué
`tiendaInfo` era casi la mitad de las llamadas a la función `api` de Supabase (~1,800 de ~3,700 al día). Casi todas las hacía el generador de este sitio: la tarea `tc-sitio` de Supabase lo disparaba cada 15 minutos aunque nada cambiara, y cada vuelta pedía las 19 tiendas una por una.

## Qué se hace (opciones 1 y 2 que eligió Vic)
1. **Solo las tiendas que cambiaron.** `directorio_tiendas3()` devuelve lo mismo que `directorio_tiendas2()` más `huella`: md5 de las filas de `Config` y `Productos` del negocio, los campos de `Licencias` que deciden si la tienda abre (estado, plus, vencePrueba, cobro, giros, catrachas, enlace, eliminadoEl) y la fecha de hoy en Honduras. El generador guarda lo de la vuelta anterior (caché de GitHub Actions) y solo pide `tiendaInfo` de las tiendas con huella nueva. Por la fecha, todo se renueva una vez al día («Nuevo», licencias que vencen).
2. **Menos vueltas.** `tc_priv.revisar()` pasa de 15 minutos a 2 horas. El aviso rápido (2 minutos) por cambios de `Config`/`Licencias` del directorio se queda igual. El cron propio del flujo pasa de cada 30 minutos a cada 6 horas (solo respaldo).

## Lo que no debe pasar
- Publicar el directorio vacío o a medias: si no hay caché, si `directorio_tiendas3` no existe o si la huella falta, se piden todas como antes.
- Cambiar el programa o la tienda de los clientes: no se tocan.

## Efecto esperado
Un producto o precio nuevo tarda hasta 2 horas en verse en el directorio (la tienda del cliente se ve al instante). De ~1,800 a ~50–80 llamadas de `tiendaInfo` al día.
