# Menos llamadas de Tiendas Catrachas · plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** que el generador del sitio solo pida `tiendaInfo` de las tiendas que cambiaron, y que se dispare cada 2 horas en vez de cada 15 minutos.

**Architecture:** una función SQL nueva da una huella por tienda; un módulo pequeño decide qué tiendas pedir según la caché; el flujo de GitHub guarda y restaura esa caché; la tarea de Supabase espera 2 horas.

**Tech Stack:** Node 22 (node:test), PostgreSQL (Supabase), GitHub Actions (actions/cache v4).

**Spec:** `docs/superpowers/specs/2026-12-10-menos-llamadas-tiendas-design.md`

## Global Constraints
- Revisión fija de Supabase: 2 horas. Aviso rápido: 2 minutos (sin cambio). Cron de respaldo del flujo: `17 */6 * * *`.
- Nunca publicar el directorio vacío o a medias (se conserva la regla de `fallas` de `leerTiendas`).
- Sin claves secretas en el repositorio. `directorio_tiendas3` solo con `grant execute` a `anon, service_role`.
- No se toca el repositorio `negocio` ni la tienda de los clientes.

## Review Focus
1. Primera vuelta sin caché → pide todas (prueba `sin caché pide todas`).
2. Huella vacía o ausente → pide esa tienda (prueba `huella vacía se pide`).
3. Tienda cerrada en la vuelta anterior (`info: null`) con la misma huella → no se vuelve a pedir y no se publica (prueba `cerrada guardada no se pide`).
4. Tienda que salió del directorio → se borra de la caché (prueba `tienda que sale se olvida`).
5. Caché dañada (JSON inválido) → se ignora y se piden todas (prueba `caché dañada`).

---

### Task 1: huella por tienda en Supabase
**Files:** Create `sql/directorio_tiendas3.sql` (aplicada como migración `directorio_tiendas3`).
- [ ] Función `public.directorio_tiendas3() returns table(id text, visitas bigint, destacada boolean, ocultos text, huella text)`: mismo filtro y columnas que `directorio_tiendas2`, más `huella` según el spec.
- [ ] Verificar: 19 filas, `huella` de 32 caracteres, igual en dos llamadas seguidas; en una transacción que cambia el nombre de un producto y se deshace, la huella de esa tienda cambia y las demás no.

### Task 2: decidir qué pedir
**Files:** Create `cache-tiendas.mjs`, `pruebas/cache-tiendas.test.mjs`; Modify `generar.mjs:98-118`.
**Interfaces:** `leerCache(ruta: string) → {[id]: {huella, info}}` (objeto vacío si no existe o está dañada); `planificar(lista, cache) → {pedir: id[], reusar: {[id]: info|null}}`; `escribirCache(ruta, lista, resultados)` guarda solo las tiendas de la lista.
- [ ] Pruebas (node:test): sin caché pide todas; huella igual reutiliza; huella distinta pide; huella vacía se pide; cerrada guardada no se pide; tienda que sale se olvida; caché dañada.
- [ ] `leerTiendas` usa `directorio_tiendas3` (si da 404 cae a `2` y luego a `1`), pide solo `pedir`, reutiliza `reusar`, escribe la caché en `process.env.CACHE_TIENDAS || '.cache-tiendas/tiendas.json'` y anota `Tiendas pedidas: X de Y`. Una tienda que falla no entra en la caché.
- [ ] `node --test pruebas/` pasa; `node generar.mjs --muestra` sigue funcionando.

### Task 3: flujo de GitHub
**Files:** Modify `.github/workflows/generar.yml`, `README.md`, `.gitignore`.
- [ ] Cron `17 */6 * * *`; `actions/cache/restore@v4` (key `tiendas-${{ github.run_id }}`, restore-keys `tiendas-`) antes de `node generar.mjs` y `actions/cache/save@v4` justo después; `.cache-tiendas/` en `.gitignore`; README dice cada cuánto corre.
- [ ] Commit y push a main.

### Task 4: Supabase cada 2 horas
**Files:** Create `sql/tc_priv_revisar.sql` (aplicada como migración `tc_revisar_2_horas`).
- [ ] `tc_priv.revisar()`: `interval '15 minutes'` → `interval '2 hours'`; lo demás igual.

### Task 5: comprobar en vivo
- [ ] Disparar el flujo dos veces (`tc_priv.disparar()`): la primera pide las 19, la segunda casi ninguna (registros de la función `api`).
- [ ] Guía en el proyecto: `claude/tiendas-catrachas/GUIA-MENOS-LLAMADAS.md`.
