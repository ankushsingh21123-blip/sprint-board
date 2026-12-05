import React, { useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const COLUMNS = [
  ['todo', 'To do'],
  ['doing', 'In progress'],
  ['done', 'Done'],
];

async function api(path = '', options = {}) {
  const res = await fetch('/api/tasks' + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(data.error || 'request failed'), { fields: data.fields });
  return data;
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [q, setQ] = useState('');
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setTasks((await api(q ? `?q=${encodeURIComponent(q)}` : '')).tasks);
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => {
    load();
  }, [load]);

  async function add(e) {
    e.preventDefault();
    try {
      await api('', { method: 'POST', body: JSON.stringify({ title, priority }) });
      setTitle('');
      await load();
    } catch (err) {
      setError(err.fields ? Object.values(err.fields).join(' ') : err.message);
    }
  }

  async function move(task, status) {
    await api(`?id=${task.id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
    load();
  }

  async function remove(task) {
    await api(`?id=${task.id}`, { method: 'DELETE' });
    load();
  }

  return (
    <main>
      <h1>Sprint Board</h1>
      <p className="note">Demo data lives in the server instance and resets. Built with AI assistance.</p>
      <form onSubmit={add} className="row">
        <input aria-label="Task title" placeholder="New task" value={title} onChange={(e) => setTitle(e.target.value)} />
        <select aria-label="Priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option>low</option>
          <option>medium</option>
          <option>high</option>
        </select>
        <button type="submit">Add</button>
      </form>
      <input className="search" aria-label="Search tasks" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
      {error && <p role="alert" className="error">{error}</p>}
      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="cols">
          {COLUMNS.map(([key, label]) => {
            const items = tasks.filter((t) => t.status === key);
            return (
              <section key={key} aria-label={label}>
                <h2>{label} <span className="count">{items.length}</span></h2>
                {items.length === 0 && <p className="empty">Nothing here.</p>}
                {items.map((t) => (
                  <article key={t.id} className={`card p-${t.priority}`}>
                    <strong>{t.title}</strong>
                    <small>{t.priority}</small>
                    <div className="actions">
                      {COLUMNS.filter(([k]) => k !== key).map(([k, l]) => (
                        <button key={k} onClick={() => move(t, k)}>{l}</button>
                      ))}
                      <button className="del" onClick={() => remove(t)} aria-label={`Delete ${t.title}`}>Delete</button>
                    </div>
                  </article>
                ))}
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
