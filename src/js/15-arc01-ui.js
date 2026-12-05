
/* ARC01 — avatars en supplément + carte « Arc actif » (Phase 1.1).
   Lit l'état via window.ARC01App (exposé par 11-app.js). Ne modifie que state.arc01. */
(function () {
  var ARCS = {
    academic:    { name: 'Academic Arc',    sub: { en: 'Learning and studies',   fr: 'Apprentissage et études', nl: 'Leren en studie' } },
    career:      { name: 'Career Arc',      sub: { en: 'Ambition and career',    fr: 'Ambition et carrière',    nl: 'Ambitie en carrière' } },
    physical:    { name: 'Physical Arc',    sub: { en: 'Training and recovery',  fr: 'Sport et récupération', nl: 'Sport en herstel' } },
    creative:    { name: 'Creative Arc',    sub: { en: 'Creativity and projects', fr: 'Créativité et projets', nl: 'Creativiteit en projecten' } },
    mindfulness: { name: 'Mindfulness Arc', sub: { en: 'Reflection and balance', fr: 'Réflexion et équilibre', nl: 'Reflectie en balans' } },
    winter:      { name: 'Winter Arc',      sub: { en: 'Seasonal challenge',     fr: 'Challenge saisonnier',      nl: 'Seizoensuitdaging' } }
  };
  var TXT = {
    en: { active: 'Your active arc', day: 'Day {d} of {n}', left: '{n} days remaining', avatar: 'Avatar', pathChar: 'Path character' },
    fr: { active: 'Ton Arc actif', day: 'Jour {d} sur {n}', left: '{n} jours restants', avatar: 'Avatar', pathChar: 'Personnage de ta Voie' },
    nl: { active: 'Je actieve Arc', day: 'Dag {d} van {n}', left: 'nog {n} dagen', avatar: 'Avatar', pathChar: 'Personage van je pad' }
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function L(state) { var l = (state && state.lang) || 'en'; return TXT[l] ? l : 'en'; }
  function avatarId(state) {
    var A = window.ARC01_AVATARS, id = state && state.arc01 && state.arc01.avatar;
    return (id && A && A.items[id]) ? id : null;
  }
  /* Remplace l'illustration de Voie si le joueur a choisi un avatar ARC01. */
  function avatarImg(state) {
    var id = avatarId(state); if (!id) return '';
    var it = window.ARC01_AVATARS.items[id];
    return '<img class="charimg arc01-av" src="' + it.full + '" alt="' + esc(it.name) + '" draggable="false">';
  }
  /* Arc en cours = Winter Arc (seul type d'Arc existant avant la Phase 4). */
  function activeCard(state, di) {
    var l = L(state), t = TXT[l], a = ARCS.winter, cover = window.ARC01_ARC_COVERS && window.ARC01_ARC_COVERS.winter;
    var pct = Math.max(0, Math.min(100, Math.round(di.day / Math.max(1, di.total) * 100)));
    return '<section class="dash-sec arc01-active"><h2 class="sec-h">' + esc(t.active) + '</h2>' +
      '<div class="aa-card">' + (cover ? '<div class="aa-cover"><img src="' + cover + '" alt="" draggable="false"></div>' : '') +
      '<div class="aa-body"><div class="aa-kick">' + esc(a.sub[l]) + '</div><div class="aa-name">' + esc(a.name) + '</div>' +
      '<div class="aa-meta">' + esc(t.day.replace('{d}', di.day).replace('{n}', di.total)) + ' · ' + esc(t.left.replace('{n}', di.left)) + '</div>' +
      '<div class="xpbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></div></div></div></section>';
  }
  /* Sélecteur d'avatar (Paramètres → Profil). */
  function picker(state, pathImgSrc) {
    var l = L(state), t = TXT[l], A = window.ARC01_AVATARS; if (!A) return '';
    var cur = avatarId(state);
    var tile = function (id, src, label) {
      var on = (id || null) === cur;
      return '<button class="av-tile' + (on ? ' on' : '') + '" data-arc01-avatar="' + esc(id) + '" aria-pressed="' + on + '">' +
        '<span class="av-img">' + (src ? '<img src="' + src + '" alt="" draggable="false">' : '') + '</span><span class="av-lbl">' + esc(label) + '</span></button>';
    };
    return '<div class="set-subh">' + esc(t.avatar) + '</div><div class="av-grid">' +
      tile('', pathImgSrc, t.pathChar) +
      A.order.map(function (id) { return tile(id, A.items[id].face, A.items[id].name); }).join('') + '</div>';
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-arc01-avatar]');
    if (!el || !window.ARC01App) return;
    var s = window.ARC01App.getState();
    if (!s.arc01 || typeof s.arc01 !== 'object') s.arc01 = {};
    var id = el.getAttribute('data-arc01-avatar');
    s.arc01.avatar = (id && window.ARC01_AVATARS.items[id]) ? id : null;
    window.ARC01App.persist(); window.ARC01App.render();
  });

  /* ---------------- TODAY (refonte ARC01) ---------------- */
  var TT = {
    en: { morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening', sub: 'Keep going. Your next arc awaits.',
      curxp: 'Current XP', lv: 'Lv.', quests: 'Quests', stats: 'Stats', journal: 'Journal', profile: 'Profile',
      missions: "Today’s missions", confirm: 'To confirm', reward: 'Next reward', reach: 'Reach Lv.{n} to unlock:', maxrank: 'Highest rank reached',
      yourstats: 'Your stats', level: 'Level', totalxp: 'Total XP', streak: 'Day streak', week: 'This week', missed: 'Missed', anytime: 'Anytime', more: 'Show {n} more' },
    fr: { morning: 'Bonjour', afternoon: 'Bon après-midi', evening: 'Bonsoir', sub: 'Continue. Ton prochain arc t’attend.',
      curxp: 'XP actuelle', lv: 'Niv.', quests: 'Quêtes', stats: 'Stats', journal: 'Journal', profile: 'Profil',
      missions: 'Missions du jour', confirm: 'À confirmer', reward: 'Prochaine récompense', reach: 'Atteins le niv. {n} pour débloquer :', maxrank: 'Rang maximal atteint',
      yourstats: 'Tes stats', level: 'Niveau', totalxp: 'XP total', streak: 'Jours de suite', week: 'Cette semaine', missed: 'Manqu\u00E9e', anytime: '\u00C0 tout moment', more: 'Voir les {n} autres' },
    nl: { morning: 'Goedemorgen', afternoon: 'Goedemiddag', evening: 'Goedenavond', sub: 'Ga door. Je volgende arc wacht.',
      curxp: 'Huidige XP', lv: 'Lv.', quests: 'Quests', stats: 'Stats', journal: 'Dagboek', profile: 'Profiel',
      missions: 'Missies van vandaag', confirm: 'Te bevestigen', reward: 'Volgende beloning', reach: 'Bereik Lv.{n} om te ontgrendelen:', maxrank: 'Hoogste rang bereikt',
      yourstats: 'Jouw stats', level: 'Niveau', totalxp: 'Totale XP', streak: 'Dagen op rij', week: 'Deze week', missed: 'Gemist', anytime: 'Altijd', more: 'Nog {n} tonen' }
  };
  var IC = {
    quests: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17M9 15l2 2 4-4"/></svg>',
    stats: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="13" width="3.2" height="7" rx="1"/><rect x="9.4" y="9" width="3.2" height="11" rx="1"/><rect x="14.8" y="5" width="3.2" height="15" rx="1"/></svg>',
    journal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4.5h11a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3z"/><path d="M5 16.5a3 3 0 0 1 3-3h11M9 8h6"/></svg>',
    profile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.8 4-5.5 7.5-5.5s6.3 1.7 7.5 5.5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    cross: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 14l6-6 6 6M6 19l6-6 6 6"/></svg>',
    gem: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l7.5 9.5-7.5 9.5L4.5 12z"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.6 2.5c.6 3.2 4.9 5.6 4.9 10.6A5.6 5.6 0 0 1 12 18.8a5.6 5.6 0 0 1-5.5-5.7c0-2.3 1.2-4 2.5-5.1.2 1.8 1 3 2.2 3.5-.4-3.2.3-6.3 1.4-9z"/><path d="M12 21.5c-2 0-3.4-1.4-3.4-3.2 0-1.5 1-2.6 1.9-3.3.3 1.1.9 1.6 1.6 1.9.1-1.4.5-2.5 1.3-3.4.6 1.6 2 2.7 2 4.8 0 1.8-1.4 3.2-3.4 3.2z" opacity=".55"/></svg>',
    week: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.8 2.7L16.2 9.5"/></svg>',
    chest: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M10 27h44v24a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z" fill="rgba(60,90,180,.25)"/><path d="M10 27c0-9 6-15 22-15s22 6 22 15" fill="rgba(80,115,210,.22)"/><path d="M10 34h44M21 13.5V54M43 13.5V54"/><rect x="27.5" y="30" width="9" height="11" rx="2" fill="rgba(160,190,255,.35)"/><circle cx="32" cy="35" r="1.6" fill="currentColor"/></svg>'
  };
  function streakDays(state, todayISO) {
    var days = {};
    Object.keys(state.checkins || {}).forEach(function (k) { var r = state.checkins[k]; if (r && r.status === 'completed' && r.date) days[r.date] = 1; });
    var d = new Date(todayISO + 'T12:00:00'), n = 0;
    function iso(x) { var m = x.getMonth() + 1, dd = x.getDate(); return x.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (dd < 10 ? '0' : '') + dd; }
    if (!days[iso(d)]) d.setDate(d.getDate() - 1);   // la journée en cours n'interrompt pas la série
    while (days[iso(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function dashboard(a) {
    var st = a.state, l = L(st), t = TT[l], T = a.T, e = a.esc, GC = a.GC || {};
    var now = new Date(), h = now.getHours();
    var hello = h < 12 ? t.morning : (h < 18 ? t.afternoon : t.evening);
    var name = (st.contract && st.contract.name || '').trim();
    var dateStr = ''; try { dateStr = new Intl.DateTimeFormat(l, { weekday: 'long', day: 'numeric', month: 'long' }).format(now); } catch (x) {}
    var li = a.levelInfo(st.progress.xp), pct = Math.max(0, Math.min(100, Math.round(li.inLevel / li.need * 100)));
    var head = '<header class="t-head fadein"><div class="t-av"><div class="t-av-in">' + a.heroCharImg() + '</div><span class="t-lv">' + e(t.lv + li.level) + '</span></div>' +
      '<div class="t-greet"><div class="t-date">' + e(dateStr) + '</div><h1 class="t-hello">' + e(hello) + (name ? ',<br>' + e(name.split(' ')[0]) : '') + '</h1>' +
      '<div class="t-sub">' + e(t.sub) + '</div></div></header><div class="t-rule" aria-hidden="true"></div>';
    var xp = '<section class="a-card fadein d1"><div class="t-xp"><div><div class="t-xp-l">' + e(t.curxp) + '</div>' +
      '<div class="t-xp-v">' + li.inLevel + ' <small>/ ' + li.need + '</small></div></div>' +
      '<span class="t-chip">' + e(t.lv + li.level) + ' <b>↑</b></span></div>' +
      '<div class="xpbar" role="progressbar" aria-valuemin="0" aria-valuemax="' + li.need + '" aria-valuenow="' + li.inLevel + '"><span style="width:' + pct + '%"></span></div>' +
      '<div class="t-rank"><span>' + e(a.rankLabel(a.rankOf())) + '</span>' + a.crystals(st.progress.arcIntegrity) + '</div></section>';
    var tile = function (tab, ic, lbl) { return '<button class="t-tile" data-gtab="' + tab + '">' + IC[ic] + '<span>' + e(lbl) + '</span></button>'; };
    var tiles = '<nav class="t-tiles fadein d1" aria-label="Raccourcis">' + tile('calendar', 'quests', t.quests) + tile('progress', 'stats', t.stats) +
      tile('journal', 'journal', t.journal) + tile('settings', 'profile', t.profile) + '</nav>';
    var xpPer = GC.xpPerAction || 25;
    var row = function (o) {
      var kind = a.occState(o), id = a.occId(o.scheduleId, o.date), rec = a.checkinRec(id);
      var cls = kind === 'completed' ? ' done' : (kind === 'missed' ? ' missed' : '');
      var when = a.occNeedsTime(o) ? T('time_todefine') : (o.startTime || t.anytime);
      var sub = when + (kind === 'missed' ? ' · ' + t.missed : '');
      var xpv = kind === 'completed' && rec && typeof rec.xp === 'number' ? rec.xp : xpPer;
      return '<button class="t-row' + cls + '" data-ciopen="' + e(id) + '"><span class="t-box">' + (kind === 'missed' ? IC.cross : IC.check) + '</span>' +
        '<span class="t-name"><b>' + e(a.occName(o) || when) + '</b><span>' + e(sub) + '</span></span><span class="t-xpv">+' + xpv + ' XP</span></button>';
    };
    var occs = a.todayOccurrences().slice().sort(function (x, y) {
      if (x.anytime && !y.anytime) return 1; if (!x.anytime && y.anytime) return -1; return (x.startTime || '') < (y.startTime || '') ? -1 : 1;
    });
    var done = occs.filter(function (o) { return a.occState(o) === 'completed'; }).length;
    var missions = '<section class="a-card fadein d2"><div class="t-sech"><h2 class="sec-h">' + e(t.missions) + '</h2>' +
      '<button class="t-count" data-gtab="calendar" aria-label="' + e(t.quests) + '">' + done + '<i>/</i>' + occs.length + IC.chev + '</button></div>' +
      '<div class="t-list">' + (occs.length ? occs.map(row).join('') : '<div class="t-empty">' + e(T('today_empty')) + '</div>') + '</div></section>';
    var aw = a.awaitingScan();
    var confirm = aw.length ? '<section class="a-card fadein d2"><div class="t-sech"><h2 class="sec-h">' + e(t.confirm) + '</h2><span class="t-count">' + aw.length + '</span></div>' +
      '<p class="t-sub2">' + e(T('confirm_sub')) + '</p><div class="t-list">' + aw.slice(0, 3).map(row).join('') + '</div>' +
      (aw.length > 3 ? '<details class="t-more"><summary>' + e(t.more.replace('{n}', aw.length - 3)) + '</summary><div class="t-list">' + aw.slice(3).map(row).join('') + '</div></details>' : '') + '</section>' : '';
    var gid = (st.guide && st.guide.id) || 'wise', gm = window.GUIDES[gid];
    var guide = '<section class="dash-guide disc fadein d2" style="--accent:' + gm.accent + '"><div class="disc-head">' + a.guideHead(gid, gm) + '</div>' +
      '<p class="disc-say">' + e(T('gd_' + gid)) + '</p></section>';
    var di = a.arcDayInfo();
    var arc = activeCard(st, di).replace('class="dash-sec arc01-active"', 'class="a-card arc01-active fadein d3"');
    var rk = a.getRankForLevel(li.level), nx = a.nextRankTier(rk), reward;
    if (nx) {
      var tiers = GC.rankTiers || [], cur = tiers.filter(function (x) { return x.id === rk; })[0] || { minLevel: 1 };
      var span = Math.max(1, nx.minLevel - cur.minLevel), rp = Math.max(0, Math.min(100, Math.round((li.level - cur.minLevel) / span * 100)));
      reward = '<div class="t-reward"><span class="t-chest">' + IC.chest + '</span><div><div class="t-rw-t">' + e(t.reward) + '</div>' +
        '<div class="t-rw-s">' + e(t.reach.replace('{n}', nx.minLevel)) + '<b>' + e(a.rankLabel(nx.id)) + '</b></div></div>' +
        '<div class="t-rw-r"><span class="t-chip">' + e(t.lv + li.level + ' / ' + nx.minLevel) + '</span><div class="xpbar"><span style="width:' + rp + '%"></span></div></div></div>';
    } else {
      reward = '<div class="t-reward"><span class="t-chest">' + IC.chest + '</span><div><div class="t-rw-t">' + e(t.reward) + '</div><div class="t-rw-s">' + e(t.maxrank) + '</div></div></div>';
    }
    reward = '<section class="a-card fadein d3">' + reward + '</section>';
    var ws = a.weekScan(), wk = ws.eligible > 0 ? Math.round(ws.done / ws.eligible * 100) + '%' : '—';
    var today = (window.Schedules && Schedules.todayISO) ? Schedules.todayISO() : new Date().toISOString().slice(0, 10);
    var stat = function (ic, v, lbl) { return '<div class="t-stat">' + IC[ic] + '<b>' + e(v) + '</b><span>' + e(lbl) + '</span></div>'; };
    var stats = '<section class="fadein d3"><div class="t-sech"><h2 class="sec-h">' + e(t.yourstats) + '</h2>' +
      '<button class="t-count" data-gtab="progress" aria-label="' + e(t.stats) + '">' + IC.chev + '</button></div><div class="t-stats">' +
      stat('up', String(li.level), t.level) + stat('gem', String(li.total), t.totalxp) + stat('flame', String(streakDays(st, today)), t.streak) + stat('week', wk, t.week) + '</div></section>';
    return '<div class="gamewrap"><div class="gamescreen dashboard arc01-today">' + head + xp + tiles + confirm + missions + guide + arc + reward + stats + '</div>' +
      a.bottomNav() + a.checkinOverlay() + '</div>';
  }
  window.ARC01UI = { ARCS: ARCS, avatarImg: avatarImg, activeCard: activeCard, picker: picker, dashboard: dashboard, streakDays: streakDays };
})();
