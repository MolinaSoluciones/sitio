// El generador completo con el servidor simulado: la segunda vuelta no debe volver a pedir las tiendas que no cambiaron.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const raiz = new URL('..', import.meta.url).pathname, dir = mkdtempSync(join(tmpdir(), 'gen-'));
const conteo = join(dir, 'conteo.txt'), cache = join(dir, 'cache', 'tiendas.json');
function vuelta(lista) {
  rmSync(conteo, { force: true });
  execFileSync('node', ['--import', join(raiz, 'pruebas/fetch-falso.mjs'), join(raiz, 'generar.mjs')], { cwd: raiz, stdio: 'pipe',
    env: { ...process.env, LISTA_FALSA: JSON.stringify(lista), CONTEO_FALSO: conteo, CACHE_TIENDAS: cache, SALIDA: join(dir, 'publico') } });
  return existsSync(conteo) ? readFileSync(conteo, 'utf8').trim().split('\n').sort() : [];
}
const L = (hb) => [{ id: 'AAA', visitas: 3, huella: 'h-a' }, { id: 'BBB', visitas: 1, huella: hb }, { id: 'CERRADA', visitas: 0, huella: 'h-c' }];

test('primera vuelta pide todas, la segunda ninguna, y un cambio pide solo esa', () => {
  assert.deepEqual(vuelta(L('h-b')), ['AAA', 'BBB', 'CERRADA']);
  assert.deepEqual(vuelta(L('h-b')), []);
  assert.deepEqual(vuelta(L('h-b2')), ['BBB']);
  const html = readFileSync(join(dir, 'publico', 'index.html'), 'utf8');
  assert.ok(html.includes('Tienda AAA') && html.includes('Tienda BBB'), 'las tiendas reutilizadas siguen publicadas');
  assert.ok(!html.includes('Tienda CERRADA'));
});
