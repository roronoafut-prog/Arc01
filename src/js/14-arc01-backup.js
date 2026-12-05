
/* ARC01 — export / import des données locales (Phase 1).
   Écoute ses propres attributs data-arc01-* : ne touche pas au moteur de jeu. */
(function () {
  var KEY = (window.ARC01 && window.ARC01.storageKey) || 'winterArc.v3';
  var PREFIX = (window.ARC01 && window.ARC01.backupPrefix) || 'arc01.backup.';
  function lang() { try { return JSON.parse(localStorage.getItem(KEY) || '{}').lang || 'en'; } catch (e) { return 'en'; } }
  function tr(k) { return window.t ? window.t(k, lang()) : k; }
  function say(cls, k) {
    var m = document.getElementById('arc01-bk-msg');
    if (m) { m.className = 'arc01-msg ' + cls; m.textContent = tr(k); }
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function stamp() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function valid(d) {
    return d && typeof d === 'object' && d.version === 3 && d.onboarding && typeof d.onboarding === 'object' &&
      d.progress && typeof d.progress === 'object';
  }
  function doExport() {
    try {
      var raw = localStorage.getItem(KEY);
      var payload = { app: 'ARC01', format: 1, storageKey: KEY, exportedAt: new Date().toISOString(), data: raw ? JSON.parse(raw) : null };
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = 'arc01-sauvegarde-' + stamp() + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      say('ok', 'bk_export_ok');
    } catch (e) { say('err', 'bk_export_err'); }
  }
  function keepCopy() {
    var cur = localStorage.getItem(KEY); if (!cur) return;
    localStorage.setItem(PREFIX + Date.now(), cur);
    var olds = [];
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(PREFIX) === 0) olds.push(k); }
    olds.sort(); while (olds.length > 3) localStorage.removeItem(olds.shift()); // garde les 3 dernières copies
  }
  function doImport(file) {
    var r = new FileReader();
    r.onload = function () {
      var d;
      try { var p = JSON.parse(String(r.result)); d = (p && p.data) ? p.data : p; } catch (e) { d = null; }
      if (!valid(d)) { say('err', 'bk_import_err'); return; }
      if (!window.confirm(tr('bk_import_confirm'))) return;
      try { keepCopy(); localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { say('err', 'bk_import_err'); return; }
      say('ok', 'bk_import_ok');
      setTimeout(function () { location.reload(); }, 700);
    };
    r.onerror = function () { say('err', 'bk_import_err'); };
    r.readAsText(file);
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-arc01-export],[data-arc01-import]');
    if (!el) return;
    if (el.hasAttribute('data-arc01-export')) { doExport(); return; }
    var inp = document.getElementById('arc01-bk-file'); if (inp) { inp.value = ''; inp.click(); }
  });
  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'arc01-bk-file' && e.target.files && e.target.files[0]) doImport(e.target.files[0]);
  });
  window.ARC01Backup = { valid: valid, exportNow: doExport };
})();
