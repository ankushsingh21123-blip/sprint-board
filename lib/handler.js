import { createStore, DEMO } from './store.js';

// One store per serverless instance. Data is demo-only and resets when the instance is recycled.
const store = createStore(DEMO);

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

export function makeHandler(s = store) {
  return async function handler(req, res) {
    const url = new URL(req.url, 'http://x');
    const id = url.searchParams.has('id') ? Number(url.searchParams.get('id')) : null;
    if (id !== null && !Number.isInteger(id)) return send(res, 400, { error: 'id must be an integer' });
    try {
      if (req.method === 'GET') {
        return send(res, 200, {
          tasks: s.list({ status: url.searchParams.get('status') || undefined, q: url.searchParams.get('q') || undefined }),
          counts: s.counts(),
        });
      }
      const body = req.body && typeof req.body === 'object' ? req.body : null;
      if (req.method === 'POST') {
        const r = s.create(body);
        return r.errors ? send(res, 422, { error: 'validation_failed', fields: r.errors }) : send(res, 201, r.task);
      }
      if (id === null) return send(res, 400, { error: 'id query parameter required' });
      if (req.method === 'PATCH') {
        const r = s.update(id, body);
        if (r.notFound) return send(res, 404, { error: 'not_found' });
        return r.errors ? send(res, 422, { error: 'validation_failed', fields: r.errors }) : send(res, 200, r.task);
      }
      if (req.method === 'DELETE') {
        return s.remove(id) ? send(res, 200, { deleted: id }) : send(res, 404, { error: 'not_found' });
      }
      res.setHeader('Allow', 'GET, POST, PATCH, DELETE');
      return send(res, 405, { error: 'method_not_allowed' });
    } catch {
      return send(res, 500, { error: 'server_error' });
    }
  };
}
