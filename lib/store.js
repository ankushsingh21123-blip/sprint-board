// In-memory task store with validation. Pure functions, so the API and the tests share one code path.
export const STATUSES = ['todo', 'doing', 'done'];
export const PRIORITIES = ['low', 'medium', 'high'];

export function createStore(seed = []) {
  const tasks = new Map();
  let nextId = 1;
  const store = {
    list({ status, q } = {}) {
      let out = [...tasks.values()];
      if (status) out = out.filter((t) => t.status === status);
      if (q) out = out.filter((t) => t.title.toLowerCase().includes(String(q).toLowerCase()));
      return out.sort((a, b) => b.id - a.id);
    },
    get: (id) => tasks.get(id) || null,
    create(input) {
      const { value, errors } = validate(input, false);
      if (errors) return { errors };
      const task = { id: nextId++, status: 'todo', priority: 'medium', ...value };
      tasks.set(task.id, task);
      return { task };
    },
    update(id, input) {
      const cur = tasks.get(id);
      if (!cur) return { notFound: true };
      const { value, errors } = validate(input, true);
      if (errors) return { errors };
      const task = { ...cur, ...value };
      tasks.set(id, task);
      return { task };
    },
    remove: (id) => tasks.delete(id),
    counts() {
      const c = Object.fromEntries(STATUSES.map((s) => [s, 0]));
      for (const t of tasks.values()) c[t.status]++;
      return c;
    },
  };
  seed.forEach((s) => store.create(s));
  return store;
}

export function validate(input, partial) {
  const errors = {};
  const value = {};
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    return { errors: { body: 'Send a JSON object.' } };
  }
  if (!partial || 'title' in input) {
    const t = typeof input.title === 'string' ? input.title.trim() : '';
    if (!t || t.length > 100) errors.title = 'Required, 1-100 characters.';
    else value.title = t;
  }
  if ('status' in input) {
    if (!STATUSES.includes(input.status)) errors.status = `One of: ${STATUSES.join(', ')}`;
    else value.status = input.status;
  }
  if ('priority' in input) {
    if (!PRIORITIES.includes(input.priority)) errors.priority = `One of: ${PRIORITIES.join(', ')}`;
    else value.priority = input.priority;
  }
  return Object.keys(errors).length ? { errors } : { value };
}

export const DEMO = [
  { title: 'Review pull request for auth flow', status: 'doing', priority: 'high' },
  { title: 'Write API docs for /api/tasks', status: 'todo', priority: 'medium' },
  { title: 'Fix empty-state layout on mobile', status: 'done', priority: 'low' },
];
