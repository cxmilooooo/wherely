import { BadRequest } from './firms.js';
import { doc } from './db.js';

const CACHE = 'public, max-age=300, s-maxage=86400, stale-while-revalidate=604800';

/** Respuesta JSON con caché. La etiqueta cambia solo cuando cambian los datos. */
export function json(request, make) {
  try {
    const tag = `W/"${JSON.parse(doc('meta')).built}"`;
    const head = { 'Cache-Control': CACHE, ETag: tag, 'Access-Control-Allow-Origin': '*' };
    if (request.headers.get('if-none-match') === tag) return new Response(null, { status: 304, headers: head });
    const body = make();
    if (body === null) return Response.json({ error: 'No existe' }, { status: 404 });
    return new Response(typeof body === 'string' ? body : JSON.stringify(body), { headers: { ...head, 'Content-Type': 'application/json; charset=utf-8' } });
  } catch (e) {
    if (e instanceof BadRequest) return Response.json({ error: e.message }, { status: 400 });
    console.error(e);
    return Response.json({ error: 'No se pudieron leer los datos' }, { status: 500 });
  }
}
