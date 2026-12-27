import { initNodePersistence } from '../../server/lib/nodePersistence.js';
import { dispatchApiRoute } from '../../server/apiRouter.js';

initNodePersistence();

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
};

export default async function handler(webReq) {
  const url = new URL(webReq.url);
  let pathname = url.pathname;
  if (pathname.startsWith('/.netlify/functions/api')) {
    pathname = `/api${pathname.slice('/.netlify/functions/api'.length)}`;
  }

  const method = webReq.method.toUpperCase();

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  // Serverless functions cannot hold open infinite SSE streams; return quick handshake so client polls cleanly
  if (pathname === '/api/events' && method === 'GET') {
    return new Response(`event: connected\ndata: ${JSON.stringify({ ok: true, serverless: true })}\n\n`, {
      status: 200,
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        ...CORS_HEADERS,
      },
    });
  }

  let body = {};
  if (method !== 'GET' && method !== 'HEAD') {
    try {
      const text = await webReq.text();
      if (text) body = JSON.parse(text);
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS },
      });
    }
  }

  const result = await dispatchApiRoute({
    method,
    pathname,
    authorizationHeader: webReq.headers.get('authorization') || '',
    body,
    broadcastEvent: () => {},
  });

  return new Response(JSON.stringify(result.body), {
    status: result.statusCode,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS },
  });
}
