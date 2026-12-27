import { SEED_DB } from './lib/seedData.js';
import { dispatchApiRoute } from './apiRouter.js';
import { flushPersistence, initEdgeStore } from './lib/store.js';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
};

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      const method = request.method.toUpperCase();

      if (method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: CORS_HEADERS });
      }

      if (url.pathname === '/api/events' && method === 'GET') {
        return new Response(
          `event: connected\ndata: ${JSON.stringify({ ok: true, serverless: true })}\n\n`,
          {
            status: 200,
            headers: {
              'Content-Type': 'text/event-stream',
              'Cache-Control': 'no-cache',
              ...CORS_HEADERS,
            },
          }
        );
      }

      await initEdgeStore(env?.RECLAIMO_KV, SEED_DB);

      let body = {};
      if (method !== 'GET' && method !== 'HEAD') {
        try {
          const text = await request.text();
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
        pathname: url.pathname,
        authorizationHeader: request.headers.get('authorization') || '',
        body,
        broadcastEvent: () => {},
        authSecret: env?.RECLAIMO_AUTH_SECRET || null,
      });

      await flushPersistence();

      return new Response(JSON.stringify(result.body), {
        status: result.statusCode,
        headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS },
      });
    }

    if (env?.ASSETS && typeof env.ASSETS.fetch === 'function') {
      return env.ASSETS.fetch(request);
    }

    return new Response('Not Found', { status: 404 });
  },
};
