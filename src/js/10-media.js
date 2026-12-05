
window.WAMedia = (function () {
var DB = 'winterArcMedia', STORE = 'visionBoardImages', VER = 1, _db = null;
function idb() { try { return (typeof window !== 'undefined' && window.indexedDB) ? window.indexedDB : null; } catch (e) { return null; } }
function available() { return !!idb(); }
function open() {
return new Promise(function (res, rej) {
if (_db) return res(_db);
var ix = idb(); if (!ix) return rej(new Error('no-indexeddb'));
var req;
try { req = ix.open(DB, VER); } catch (e) { return rej(e); }
req.onupgradeneeded = function () { try { var db = req.result; if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE); } catch (e) {} };
req.onsuccess = function () { _db = req.result; res(_db); };
req.onerror = function () { rej(req.error || new Error('open-failed')); };
});
}
function put(id, blob) {
return open().then(function (db) {
return new Promise(function (res, rej) {
try { var tx = db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).put(blob, id); tx.oncomplete = function () { res(id); }; tx.onerror = function () { rej(tx.error || new Error('put-failed')); }; }
catch (e) { rej(e); }
});
});
}
function get(id) {
return open().then(function (db) {
return new Promise(function (res, rej) {
try { var tx = db.transaction(STORE, 'readonly'); var r = tx.objectStore(STORE).get(id); r.onsuccess = function () { res(r.result || null); }; r.onerror = function () { rej(r.error || new Error('get-failed')); }; }
catch (e) { rej(e); }
});
});
}
function getURL(id) { return get(id).then(function (b) { return b ? URL.createObjectURL(b) : null; }); }
function del(id) {
return open().then(function (db) {
return new Promise(function (res, rej) {
try { var tx = db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).delete(id); tx.oncomplete = function () { res(true); }; tx.onerror = function () { rej(tx.error || new Error('del-failed')); }; }
catch (e) { rej(e); }
});
});
}
return { available: available, put: put, get: get, getURL: getURL, del: del, DB: DB, STORE: STORE };
})();
