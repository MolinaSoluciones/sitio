// Servidor simulado para pruebas/generar-cache.test.mjs: reemplaza fetch y cuenta las llamadas a tiendaInfo.
// La lista de tiendas (con su huella) viene en la variable LISTA_FALSA; cada llamada a tiendaInfo se anota en CONTEO_FALSO.
import { appendFileSync } from 'node:fs';
const lista = JSON.parse(process.env.LISTA_FALSA || '[]');
const respuesta = o => new Response(JSON.stringify(o), { status: 200, headers: { 'Content-Type': 'application/json' } });
globalThis.fetch = async (url, op) => {
  const u = String(url);
  if (u.includes('/rest/v1/rpc/directorio_tiendas3')) return respuesta(lista);
  if (u.includes('/functions/v1/api')) {
    const b = JSON.parse(op.body), id = b.data.negocio;
    appendFileSync(process.env.CONTEO_FALSO, id + '\n');
    if (id === 'CERRADA') return respuesta({ ok: false, error: 'TIENDA_CERRADA|{}' });
    return respuesta({ ok: true, data: { hoy: '2026-12-10', negocio: { nombre: 'Tienda ' + id, gid: 'otro', giro: 'Otro', moneda: 'L', telefono: '99998888', dir: { ciudad: 'San Pedro Sula', frase: 'Prueba' }, giros: [] },
      productos: [{ id: 'P1', nombre: 'Producto de ' + id, categoria: 'General', precio: 100, foto: '' }] } });
  }
  return new Response('', { status: 404 });
};
