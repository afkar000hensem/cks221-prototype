import Dexie from 'dexie';

const db = new Dexie('dyslexilearn');
db.version(1).stores({ queue: 'id' });

export async function saveResult(result) {
  // Remember which child's login this result belongs to
  await db.table('queue').put({ ...result, token: localStorage.getItem('token') });
  await syncResults();
}

export async function syncResults() {
  const items = await db.table('queue').toArray();
  for (const { token, ...result } of items) {
    try {
      const res = await fetch('/api/results', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify([result]),
      });
      if (res.ok) await db.table('queue').delete(result.id);
    } catch {
      // Offline: keep the result and try again later
    }
  }
}

// Try again when the connection comes back
window.addEventListener('online', syncResults);
// Also try when the app opens, then every 10 seconds
syncResults();
setInterval(syncResults, 10000);
