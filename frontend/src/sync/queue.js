import Dexie from 'dexie';

const db = new Dexie('dyslexilearn');
db.version(1).stores({ queue: 'id' });

// Save a result on the device first, then try to send it
export async function saveResult(result) {
  await db.table('queue').put(result);
  await syncResults();
}

// Send everything waiting; delete only if the server accepts it
export async function syncResults() {
  const items = await db.table('queue').toArray();
  if (items.length === 0) return;
  try {
    const res = await fetch('/api/results', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify(items),
    });
    if (res.ok) await db.table('queue').bulkDelete(items.map((r) => r.id));
  } catch {
    // Offline: keep the results and try again later
  }
}

// Try again when the connection comes back
window.addEventListener('online', syncResults);
// Also try when the app opens, then every 10 seconds
syncResults();
setInterval(syncResults, 10000);