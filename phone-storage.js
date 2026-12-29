// GitHub Pages has no shared database, so this keeps the driver's reports, answers, arrivals and events
// in this browser only (localStorage). It offers the same small interface that index.html expects.
(() => {
  const KEY = 'cdo-taxi-data';
  const listeners = [];
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const emit = () => {
    const data = read();
    for (const fn of listeners) fn({ metadata: { fromCache: false }, docs: Object.keys(data).length ? [{ id: 'me', data: () => data }] : [] });
  };
  const db = {
    collection: () => ({ onSnapshot(fn) { listeners.push(fn); setTimeout(emit, 0); } }),
    doc: () => ({
      async set(value) { localStorage.setItem(KEY, JSON.stringify(value)); emit(); },
      onSnapshot() {},
    }),
  };
  addEventListener('storage', e => { if (e.key === KEY) emit(); });
  window.claude = { use: async name => name === 'db' ? db : name === 'user' ? { id: async () => 'me' } : null };
})();
