import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, validate } from '../lib/store.js';

test('create applies defaults and trims the title', () => {
  const s = createStore();
  const { task } = s.create({ title: '  Ship it  ' });
  assert.deepEqual(task, { id: 1, title: 'Ship it', status: 'todo', priority: 'medium' });
});

test('validation reports every bad field', () => {
  const { errors } = validate({ title: '', status: 'nope', priority: 'urgent' }, false);
  assert.deepEqual(Object.keys(errors).sort(), ['priority', 'status', 'title']);
  assert.ok(validate([], false).errors.body);
  assert.ok(validate({ title: 'x'.repeat(101) }, false).errors.title);
});

test('partial update keeps other fields and rejects bad values', () => {
  const s = createStore([{ title: 'A', priority: 'high' }]);
  assert.equal(s.update(1, { status: 'doing' }).task.priority, 'high');
  assert.ok(s.update(1, { status: 'x' }).errors.status);
  assert.ok(s.update(99, { status: 'done' }).notFound);
});

test('list filters by status and search, newest first', () => {
  const s = createStore([{ title: 'Alpha' }, { title: 'Beta', status: 'done' }, { title: 'alpha two' }]);
  assert.deepEqual(s.list().map((t) => t.id), [3, 2, 1]);
  assert.equal(s.list({ status: 'done' }).length, 1);
  assert.equal(s.list({ q: 'ALPHA' }).length, 2);
  assert.deepEqual(s.counts(), { todo: 2, doing: 0, done: 1 });
});

test('remove deletes once', () => {
  const s = createStore([{ title: 'A' }]);
  assert.equal(s.remove(1), true);
  assert.equal(s.remove(1), false);
});
