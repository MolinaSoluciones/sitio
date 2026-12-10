// Caché del generador: guarda lo que devolvió tiendaInfo en la vuelta anterior, con la huella de cada tienda
// (directorio_tiendas3). Solo se vuelve a pedir al servidor la tienda cuya huella cambió.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

// { [id]: { huella, info } }; si no existe o está dañada, vacía (se piden todas)
export function leerCache(ruta) {
  try {
    const c = JSON.parse(readFileSync(ruta, 'utf8'));
    return c && typeof c === 'object' && !Array.isArray(c) ? c : {};
  } catch (_e) { return {}; }
}

// pedir: códigos a pedir al servidor; reusar: { id: info } (info null = tienda cerrada la vez anterior, no se publica)
export function planificar(lista, cache) {
  const pedir = [], reusar = {};
  for (const x of lista) {
    const id = String(x.id), h = x.huella, c = cache[id];
    if (h && c && c.huella === h && 'info' in c) reusar[id] = c.info;
    else pedir.push(id);
  }
  return { pedir, reusar };
}

// resultados: { id: info|null } solo de las tiendas que respondieron bien (una tienda que falló no se guarda y se pide la próxima vez)
export function escribirCache(ruta, lista, resultados) {
  const out = {};
  for (const x of lista) { const id = String(x.id); if (x.huella && id in resultados) out[id] = { huella: x.huella, info: resultados[id] }; }
  mkdirSync(dirname(ruta), { recursive: true });
  writeFileSync(ruta, JSON.stringify(out));
}
