import test from 'node:test';
import assert from 'node:assert/strict';
import { makeHandler } from '../lib/handler.js';
import { createStore } from '../lib/store.js';

async function call(h, method, url, body) {
  const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, end(t) { this.text = t; } };
  await h({ method, url, body }, res);
  return { status: res.statusCode, json: res.text ? JSON.parse(res.text) : null };
}

test('POST then GET round trip', async () => {
  const h = makeHandler(createStore());
  const a = await call(h, 'POST', '/api/tasks', { title: 'First', priority: 'high' });
  assert.equal(a.status, 201);
  const g = await call(h, 'GET', '/api/tasks');
  assert.equal(g.json.tasks.length, 1);
  assert.equal(g.json.counts.todo, 1);
});

test('POST with bad body returns 422 with field errors', async () => {
  const h = makeHandler(createStore());
  const r = await call(h, 'POST', '/api/tasks', { title: '' });
  assert.equal(r.status, 422);
  assert.ok(r.json.fields.title);
  assert.equal((await call(h, 'POST', '/api/tasks', undefined)).status, 422);
});

test('PATCH and DELETE need a valid id', async () => {
  const h = makeHandler(createStore([{ title: 'A' }]));
  assert.equal((await call(h, 'PATCH', '/api/tasks', { status: 'done' })).status, 400);
  assert.equal((await call(h, 'PATCH', '/api/tasks?id=abc', {})).status, 400);
  assert.equal((await call(h, 'PATCH', '/api/tasks?id=9', { status: 'done' })).status, 404);
  const p = await call(h, 'PATCH', '/api/tasks?id=1', { status: 'done' });
  assert.equal(p.json.status, 'done');
  assert.equal((await call(h, 'DELETE', '/api/tasks?id=1')).status, 200);
  assert.equal((await call(h, 'DELETE', '/api/tasks?id=1')).status, 404);
});

test('unsupported method gets 405', async () => {
  const h = makeHandler(createStore());
  const r = await call(h, 'PUT', '/api/tasks?id=1', {});
  assert.equal(r.status, 405);
});
