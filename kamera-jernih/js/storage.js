// ==================== INDEXEDDB STORAGE ====================
// Penyimpanan foto & video di browser agar tidak hilang saat refresh.

const DB_NAME = 'KameraJernihDB';
const DB_VER = 1;
const STORE = 'media';

export function idbOpen() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VER);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// Simpan item media (foto atau video)
export function idbPut(item) {
  return new Promise((resolve, reject) => {
    const db = idbOpen();
    db.then((database) => {
      const tx = database.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      database.close();
    }).catch(reject);
  });
}

// Ambil semua item, urut terbaru dulu
export function idbGetAll() {
  return new Promise((resolve, reject) => {
    const db = idbOpen();
    db.then((database) => {
      const tx = database.transaction(STORE, 'readonly');
      const store = tx.objectStore(STORE);
      const all = [];
      const req = store.openCursor();
      req.onsuccess = (e) => {
        const cursor = e.target.result;
        if (cursor) {
          all.push(cursor.value);
          cursor.continue();
        } else {
          resolve(all.sort((a, b) => b.ts - a.ts));
        }
      };
      req.onerror = () => reject(req.error);
      database.close();
    }).catch(reject);
  });
}

// Hapus satu item berdasarkan id
export function idbDel(id) {
  return new Promise((resolve, reject) => {
    const db = idbOpen();
    db.then((database) => {
      const tx = database.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      database.close();
    }).catch(reject);
  });
}

// Hapus semua item
export function idbClear() {
  return new Promise((resolve, reject) => {
    const db = idbOpen();
    db.then((database) => {
      const tx = database.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      database.close();
    }).catch(reject);
  });
}
