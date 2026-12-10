# molinasoluciones.com

Sitio de Molina Soluciones Digitales. Hoy contiene **Tiendas Catrachas** (`/tiendas/`): el directorio público de las tiendas en línea de Gestión de Negocio VM.

- `generar.mjs` escribe todas las páginas (directorio, tipo de negocio, ciudad, ficha de cada tienda, sitemap) en la carpeta `publico/`.
- `.github/workflows/generar.yml` lo ejecuta y publica el resultado en GitHub Pages. Lo dispara Supabase (`tc_priv.revisar`, ver `sql/tc_priv_revisar.sql`) cada 2 horas y a los 2 minutos de un cambio del directorio; el cron propio del flujo es solo respaldo, cada 6 horas.
- Para gastar menos llamadas, `directorio_tiendas3()` trae una huella por tienda y el generador solo pide `tiendaInfo` de las tiendas con huella nueva; lo demás sale de la caché de la vuelta anterior (`cache-tiendas.mjs`, guardada con `actions/cache`). Pruebas: `node --test pruebas/*.test.mjs`.
- Solo aparecen los negocios que encendieron «Aparecer en Tiendas Catrachas» en «Mi tienda en línea», con la tienda en línea pagada y productos propios.
- No hay claves secretas en este repositorio.

Probar en la computadora: `node generar.mjs --muestra muestra.json`

## Plantillas (`/plantillas/`)

- Los archivos de Excel están en `descargas/` y se crean con `python3 herramientas/plantillas.py` (después se recalculan con LibreOffice para que lleven los valores guardados).
- La plantilla completa es de pago: `herramientas/plantilla_completa.py` la crea sin contraseña en `/tmp` y la cifra con la variable `CLAVE_COMPLETA`. **La contraseña nunca va en este repositorio.**
- Las páginas salen del arreglo `PLANTILLAS` de `generar.mjs`.
