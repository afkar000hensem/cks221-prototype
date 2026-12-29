// Keeps results on the device for the dashboard. Sending to the server is done by sync/queue.js.
const DB = "dyslexilearn-progress"; // not the sync queue's database
const STORE = "results";

function open() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run(mode, action) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = action(tx.objectStore(STORE));
    tx.oncomplete = () => { db.close(); resolve(req.result); };
    tx.onabort = () => { db.close(); reject(tx.error); };
  });
}

// randomUUID is missing on plain http (e.g. a tablet on your LAN), so build one.
function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export async function saveResultToIndexedDB(result, childId) {
  const row = { ...result, child: childId, id: uuid(), synced: false };
  await run("readwrite", (s) => s.put(row));
  return row;
}

export const getResults = () => run("readonly", (s) => s.getAll());
