/* IndexedDB 极简封装 —— 无依赖，全部返回 Promise */

const NAME = 'tieshi-db';
const VER = 1;

const SCHEMA = {
  foods: 'id',
  entries: 'id',
  days: 'date',
  exercises: 'id',
  sessions: 'id',
  sets: 'id',
  settings: 'key'
};

let _open = null;

function openDB() {
  if (_open) return _open;
  _open = new Promise((resolve, reject) => {
    const req = indexedDB.open(NAME, VER);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      for (const [store, keyPath] of Object.entries(SCHEMA)) {
        if (!db.objectStoreNames.contains(store)) db.createObjectStore(store, { keyPath });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return _open;
}

function run(store, mode, fn) {
  return openDB().then((db) => new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const os = tx.objectStore(store);
    let out;
    try { out = fn(os); } catch (err) { reject(err); return; }
    tx.oncomplete = () => resolve(out && out.result !== undefined ? out.result : out);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  }));
}

export const db = {
  all(store) {
    return run(store, 'readonly', (os) => {
      const box = { result: [] };
      os.getAll().onsuccess = (e) => { box.result = e.target.result; };
      return box;
    });
  },
  get(store, key) {
    return run(store, 'readonly', (os) => {
      const box = { result: undefined };
      os.get(key).onsuccess = (e) => { box.result = e.target.result; };
      return box;
    });
  },
  put(store, value) {
    return run(store, 'readwrite', (os) => os.put(value));
  },
  bulkPut(store, arr) {
    return run(store, 'readwrite', (os) => { arr.forEach((v) => os.put(v)); });
  },
  del(store, key) {
    return run(store, 'readwrite', (os) => os.delete(key));
  },
  clear(store) {
    return run(store, 'readwrite', (os) => os.clear());
  }
};

export function uid(prefix = 'x') {
  return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
