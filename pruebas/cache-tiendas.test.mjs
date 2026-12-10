// Pruebas de cache-tiendas.mjs: qué tiendas se vuelven a pedir al servidor. Correr: node --test pruebas/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { leerCache, planificar, escribirCache } from '../cache-tiendas.mjs';

const lista = [{ id: 'A', huella: 'h1' }, { id: 'B', huella: 'h2' }, { id: 'C', huella: 'h3' }];

test('sin caché pide todas', () => {
  const r = planificar(lista, {});
  assert.deepEqual(r.pedir, ['A', 'B', 'C']);
  assert.deepEqual(r.reusar, {});
});

test('huella igual reutiliza y huella distinta pide', () => {
  const r = planificar(lista, { A: { huella: 'h1', info: { n: 1 } }, B: { huella: 'viejo', info: { n: 2 } } });
  assert.deepEqual(r.pedir, ['B', 'C']);
  assert.deepEqual(r.reusar, { A: { n: 1 } });
});

test('huella vacía se pide', () => {
  const r = planificar([{ id: 'A', huella: '' }, { id: 'B' }], { A: { huella: '', info: { n: 1 } }, B: { huella: undefined, info: { n: 2 } } });
  assert.deepEqual(r.pedir, ['A', 'B']);
});

test('cerrada guardada no se pide', () => {
  const r = planificar(lista, { A: { huella: 'h1', info: null } });
  assert.ok(!r.pedir.includes('A'));
  assert.equal(r.reusar.A, null);
});

test('tienda que sale se olvida', () => {
  const dir = mkdtempSync(join(tmpdir(), 'tc-')), ruta = join(dir, 'sub', 'tiendas.json');
  escribirCache(ruta, [{ id: 'A', huella: 'h1' }], { A: { n: 1 }, Z: { n: 9 } });
  const c = JSON.parse(readFileSync(ruta, 'utf8'));
  assert.deepEqual(Object.keys(c), ['A']);
  assert.deepEqual(c.A, { huella: 'h1', info: { n: 1 } });
});

test('tienda que falló no entra en la caché', () => {
  const dir = mkdtempSync(join(tmpdir(), 'tc-')), ruta = join(dir, 'tiendas.json');
  escribirCache(ruta, lista, { A: { n: 1 }, B: null }); // C falló: no viene en los resultados
  const c = JSON.parse(readFileSync(ruta, 'utf8'));
  assert.deepEqual(Object.keys(c).sort(), ['A', 'B']);
  assert.equal(c.B.info, null);
});

test('caché dañada o que no existe se ignora', () => {
  const dir = mkdtempSync(join(tmpdir(), 'tc-')), ruta = join(dir, 'tiendas.json');
  assert.deepEqual(leerCache(ruta), {});
  writeFileSync(ruta, '{esto no es json');
  assert.deepEqual(leerCache(ruta), {});
  writeFileSync(ruta, '[1,2]');
  assert.deepEqual(leerCache(ruta), {});
  assert.ok(existsSync(ruta));
});
