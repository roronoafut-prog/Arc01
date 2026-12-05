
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
    var id = avatarId(state);
    if (!id) {   // pas d'avatar de collection : illustration de phase (Foundation → Ascension) selon le rang RÉEL
      var g = state.character && state.character.appearance, p = (state.character && state.character.path) || 'hunter';
      if (!g || !window.ARC01Art) return '';
      var r = window.ARC01Art.get({ gender: g, path: p, context: 'figure', rank: (state.progress && state.progress.rank) || 'E' });
      return r.src && !r.legacy ? '<img class="charimg arc01-av arc01-phase" src="' + r.src + '" alt="" draggable="false" data-phase="' + (r.format || '') + '">' : '';
    }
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

  /* ---------------- TODAY v4 (maquettes ARC01 du 05/12) ---------------- */
  var TT = {
    en: { morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening', sub: 'Keep going. Your next arc awaits.',
      level: 'Level', totalxp: 'Total XP', quests: 'Quests', progress: 'Progress', journal: 'Journal', profile: 'Profile', settings: 'Settings',
      missions: "Today’s Missions", seeall: 'See all', confirm: 'To confirm', more: 'Show {n} more', reward: 'Next Reward',
      reach: 'Reach Lv.{n} to unlock:', maxrank: 'Highest rank reached', yourstats: 'Your Stats', viewmore: 'View more',
      streak: 'Day streak', week: 'This week', missed: 'Missed', anytime: 'Anytime', lv: 'Lv.', arcs: 'Arcs', places: 'Places', journey: 'Journey', myActs: 'My activities', manage: 'Manage', actEmptyT: 'Add your first activity', actEmptyS: 'Your Arcs, places and quests adapt to what you really do.', actStart: 'Set up' },
    fr: { morning: 'Bonjour', afternoon: 'Bon après-midi', evening: 'Bonsoir', sub: 'Continue. Ton prochain arc t’attend.',
      level: 'Niveau', totalxp: 'XP total', quests: 'Quêtes', progress: 'Progression', journal: 'Journal', profile: 'Profil', settings: 'Paramètres',
      missions: 'Missions du jour', seeall: 'Voir tout', confirm: 'À confirmer', more: 'Voir les {n} autres', reward: 'Prochaine récompense',
      reach: 'Atteins le Niv.{n} pour débloquer :', maxrank: 'Rang maximal atteint', yourstats: 'Tes stats', viewmore: 'Voir plus',
      streak: 'Jours de suite', week: 'Cette semaine', missed: 'Manquée', anytime: 'À tout moment', lv: 'Niv.', arcs: 'Arcs', places: 'Lieux', journey: 'Parcours', myActs: 'Mes activités', manage: 'Gérer', actEmptyT: 'Ajoute ta première activité', actEmptyS: 'Tes Arcs, tes lieux et tes quêtes s’adaptent à ce que tu fais vraiment.', actStart: 'Configurer' },
    nl: { morning: 'Goedemorgen', afternoon: 'Goedemiddag', evening: 'Goedenavond', sub: 'Ga door. Je volgende arc wacht.',
      level: 'Niveau', totalxp: 'Totale XP', quests: 'Quests', progress: 'Voortgang', journal: 'Dagboek', profile: 'Profiel', settings: 'Instellingen',
      missions: 'Missies van vandaag', seeall: 'Alles', confirm: 'Te bevestigen', more: 'Nog {n} tonen', reward: 'Volgende beloning',
      reach: 'Bereik Lv.{n} om te ontgrendelen:', maxrank: 'Hoogste rang bereikt', yourstats: 'Jouw stats', viewmore: 'Meer',
      streak: 'Dagen op rij', week: 'Deze week', missed: 'Gemist', anytime: 'Altijd', lv: 'Lv.', arcs: 'Arcs', places: 'Plaatsen', journey: 'Reis', myActs: 'Mijn activiteiten', manage: 'Beheren', actEmptyT: 'Voeg je eerste activiteit toe', actEmptyS: 'Je Arcs, plaatsen en quests passen zich aan wat je echt doet.', actStart: 'Instellen' }
  };
  var S = function (d, fill) { return '<svg viewBox="0 0 24 24" ' + (fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"') + '>' + d + '</svg>'; };
  var IC = {
    quests: S('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17M9 15l2 2 4-4"/>'),
    progress: S('<path d="M4.5 20h15M7 16.5v-4M11 16.5V8.5M15 16.5v-6M19 16.5V5.5"/>'),
    journal: S('<path d="M5 4.5h11a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3z"/><path d="M5 16.5a3 3 0 0 1 3-3h11M9 8h6"/>'),
    profile: S('<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.8 4-5.5 7.5-5.5s6.3 1.7 7.5 5.5"/>'),
    gear: S('<circle cx="12" cy="12" r="3.2"/><path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.5-2-3.4-2.3 1a7.7 7.7 0 0 0-2.6-1.5L14 2.6h-4l-.5 2.5A7.7 7.7 0 0 0 6.9 6.6l-2.3-1-2 3.4 2 1.5a7.6 7.6 0 0 0 0 3l-2 1.5 2 3.4 2.3-1a7.7 7.7 0 0 0 2.6 1.5l.5 2.5h4l.5-2.5a7.7 7.7 0 0 0 2.6-1.5l2.3 1 2-3.4z"/>'),
    chev: S('<path d="M9 5l7 7-7 7"/>'), arrow: S('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    check: S('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), cross: S('<path d="M7 7l10 10M17 7L7 17"/>'),
    spark: S('<path d="M12 2l1.6 7.4L21 12l-7.4 1.6L12 22l-1.6-8.4L3 12l7.4-2.6z"/>', true),
    /* domaines */
    physical: S('<path d="M3 9.5v5M6 7.5v9M18 7.5v9M21 9.5v5M6 12h12"/>'),
    health: S('<path d="M12 3.5c3.2 4 5.5 7 5.5 10a5.5 5.5 0 0 1-11 0c0-3 2.3-6 5.5-10z"/>'),
    intellect: S('<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13"/>'),
    career: S('<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.5v2M3.5 12.5h17"/>'),
    creativity: S('<path d="M15.5 4.5l4 4L9 19l-5 1 1-5z"/><path d="M13.5 6.5l4 4"/>'),
    spiritual: S('<path d="M12 20c-4-2-7-5-7-9 2 0 4.5 1 7 3.5C14.5 12 17 11 19 11c0 4-3 7-7 9zM12 14.5V5"/><path d="M9 7.5C10 6 11 4.5 12 4c1 .5 2 2 3 3.5"/>'),
    prayer: S('<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/>'),
    target: S('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>'),
    arcs: S('<path d="M12 3l9 4.5-9 4.5-9-4.5z"/><path d="M3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5"/>'),
    places: S('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'),
    journey: S('<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h5a3.5 3.5 0 0 0 0-7h-2a3.5 3.5 0 0 1 0-7h5"/>'),
    up: S('<path d="M6 14l6-6 6 6M6 19l6-6 6 6"/>'), gem: S('<path d="M12 2.5l7.5 9.5-7.5 9.5L4.5 12z"/>', true),
    flame: S('<path d="M12.6 2.5c.6 3.2 4.9 5.6 4.9 10.6A5.6 5.6 0 0 1 12 18.8a5.6 5.6 0 0 1-5.5-5.7c0-2.3 1.2-4 2.5-5.1.2 1.8 1 3 2.2 3.5-.4-3.2.3-6.3 1.4-9z"/>', true),
    week: S('<circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.8 2.7L16.2 9.5"/>')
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
  /* Personnage affiché : avatar de la collection choisi > illustration ARC01 de l'apparence + archétype > illustration d'origine (même apparence) */
  function portrait(st) {
    var A = window.ARC01_AVATARS, id = avatarId(st);
    if (id) return { face: A.items[id].face, hero: A.items[id].full };
    var g = st.character && st.character.appearance, p = (st.character && st.character.path) || 'hunter';
    if (!window.ARC01Art || !g) return { face: '', hero: '', legacy: true };
    var f = window.ARC01Art.get({ gender: g, path: p, context: 'avatar' }), h = window.ARC01Art.get({ gender: g, path: p, context: 'portrait' });
    return { face: f.src, hero: h.src, legacy: !!(f.legacy || h.legacy) };
  }
  /* Cartes du choix d'apparence (onboarding + paramètres) : même archétype de référence pour les deux */
  function genderArt(g) {
    if (!window.ARC01Art) return '';
    var r = window.ARC01Art.get({ gender: g, path: 'strategist', context: 'selection' });
    return r.src && !r.legacy ? '<img class="arc01-gender-img" src="' + r.src + '" alt="" draggable="false">' : '';
  }
  var LAND = { en: 'Every journey begins with a choice.', fr: 'Chaque transformation commence par une décision.', nl: 'Elke reis begint met een keuze.' };
  function landingArt() {
    if (!window.ARC01Art) return '';
    var m = window.ARC01Art.get({ gender: 'male', path: 'hunter', context: 'portrait' }), f = window.ARC01Art.get({ gender: 'female', path: 'hunter', context: 'portrait' });
    return '<div class="land-art" aria-hidden="true">' + (m.src && !m.legacy ? '<img class="la-m" src="' + m.src + '" alt="">' : '') +
      (f.src && !f.legacy ? '<img class="la-f" src="' + f.src + '" alt="">' : '') + '</div>';
  }
  var PZ = {
    en: { title: 'Character customization', appear: 'Appearance', male: 'Male', female: 'Female', note: 'Purely visual: XP, level, rank, quests and rewards never change.' },
    fr: { title: 'Personnalisation du personnage', appear: 'Apparence', male: 'Masculin', female: 'Féminin', note: 'Purement visuel : XP, niveau, rang, quêtes et récompenses ne changent jamais.' },
    nl: { title: 'Personage aanpassen', appear: 'Uiterlijk', male: 'Man', female: 'Vrouw', note: 'Puur visueel: XP, niveau, rang, quests en beloningen veranderen nooit.' }
  };
  function personalization(st) {
    var l = L(st), t = PZ[l], cur = st.character && st.character.appearance, p = (st.character && st.character.path) || 'hunter';
    var card = function (g) {
      var r = window.ARC01Art ? window.ARC01Art.get({ gender: g, path: p, context: 'selection' }) : { src: '' };
      var on = cur === g;
      return '<button class="pz-card' + (on ? ' on' : '') + '" data-arc01-appear="' + g + '" aria-pressed="' + on + '">' +
        '<span class="pz-img">' + (r.src ? '<img src="' + r.src + '" alt="" class="' + (r.legacy ? 'legacy' : '') + '">' : '') + '</span>' +
        '<span class="pz-lbl">' + esc(t[g]) + (on ? ' ✓' : '') + '</span></button>';
    };
    return '<section class="set-block arc01-pz"><h2 class="set-h">' + esc(t.title) + '</h2>' +
      '<div class="set-subh">' + esc(t.appear) + '</div><div class="pz-grid">' + card('male') + card('female') + '</div>' +
      '<p class="pz-note">' + esc(t.note) + '</p></section>';
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-arc01-appear]');
    if (!el || !window.ARC01App) return;
    var s = window.ARC01App.getState(), g = el.getAttribute('data-arc01-appear');
    if (g !== 'male' && g !== 'female') return;
    if (!s.character) return;
    s.character.appearance = g;           // champ existant, purement visuel (vérifié : aucune règle de jeu ne le lit)
    window.ARC01App.persist(); window.ARC01App.render();
  });
  function dashboard(a) {
    var st = a.state, l = L(st), t = TT[l], T = a.T, e = a.esc, GC = a.GC || {};
    var now = new Date(), h = now.getHours();
    var hello = h < 12 ? t.morning : (h < 18 ? t.afternoon : t.evening);
    var name = ((st.contract && st.contract.name) || '').trim().split(/\s+/)[0];
    var li = a.levelInfo(st.progress.xp), pct = Math.max(0, Math.min(100, Math.round(li.inLevel / li.need * 100)));
    var pt = portrait(st);
    var hero = '<header class="v4-hero">' + (pt.hero ? '<div class="v4-hero-art' + (pt.legacy ? ' legacy' : '') + '" aria-hidden="true"><img src="' + pt.hero + '" alt=""></div>' : '') +
      '<button class="v4-iconbtn v4-gear" data-gtab="settings" aria-label="' + e(t.settings) + '">' + IC.gear + '</button>' +
      '<div class="v4-greet fadein"><h1 class="v4-hello">' + e(hello) + (name ? ', ' + e(name) : '') + '</h1><p class="v4-sub">' + e(t.sub) + '</p><span class="v4-rule" aria-hidden="true"></span></div></header>';
    var player = '<section class="v4-card v4-player fadein d1"><div class="v4-ava"><img src="' + pt.face + '" alt="" class="' + (pt.legacy ? 'legacy' : '') + '"></div>' +
      '<div class="v4-pl-main"><div class="v4-pl-lv">' + e(t.level) + ' ' + li.level + '</div><div class="v4-pl-xp">' + li.inLevel + ' / ' + li.need + ' XP</div>' +
      '<div class="v4-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + li.need + '" aria-valuenow="' + li.inLevel + '"><span style="width:' + pct + '%"></span></div>' +
      '<div class="v4-pl-rank">' + e(a.rankLabel(a.rankOf())) + ' ' + a.crystals(st.progress.arcIntegrity) + '</div></div>' +
      '<div class="v4-pl-total"><b>' + IC.spark + li.total + '</b><span>' + e(t.totalxp) + '</span></div></section>';
    var sc = function (tab, ic, lbl) { return '<button class="v4-tile" data-gtab="' + tab + '">' + IC[ic] + '<span>' + e(lbl) + '</span></button>'; };
    var tiles = '<nav class="v4-tiles five fadein d1">' + sc('calendar', 'quests', t.quests) + sc('arcs', 'arcs', t.arcs) + sc('places', 'places', t.places) + sc('journey', 'journey', t.journey) + sc('profile', 'profile', t.profile) + '</nav>';
    var V = window.ARC01Views, acts = ((st.arc01 && st.arc01.activities) || []).filter(function (x) { return x.status !== 'archived'; });
    var actSec;
    if (!acts.length) {
      actSec = '<section class="v4-card vx-empty fadein d2">' + (aref('e:empty-box') ? '<img class="vx-empty-img" src="' + aref('e:empty-box') + '" alt="" loading="lazy">' : '') + '<h2 class="v4-h sm">' + e(t.actEmptyT) + '</h2><p>' + e(t.actEmptyS) + '</p><button class="btn" data-gtab="activities">' + e(t.actStart) + '</button></section>';
    } else {
      actSec = '<section class="v4-sec fadein d2"><div class="v4-sech"><h2 class="v4-h">' + e(t.myActs) + '</h2><button class="v4-link" data-gtab="activities">' + e(t.manage) + IC.arrow + '</button></div><div class="vx-hscroll">' +
        acts.map(function (x) {
          var c = V ? (V.CATS[x.category] || V.CATS.other) : null, src = c && V ? V.img(c.img) : '', nm = x.custom ? x.name : (c ? c[l === 'fr' ? 'fr' : 'en'] : x.category);
          return '<button class="vx-mini-card" data-gtab="place:' + e(x.id) + '"><span class="vx-mc-img' + (src ? '' : ' neutral') + '">' + (src ? '<img src="' + src + '" alt="">' : '') + '</span><b>' + e(nm) + '</b></button>';
        }).join('') + '</div></section>';
    }
    var xpPer = GC.xpPerAction || 25;
    var row = function (o) {
      var kind = a.occState(o), id = a.occId(o.scheduleId, o.date), rec = a.checkinRec(id), ar = a.occArea(o);
      var done = kind === 'completed', missed = kind === 'missed';
      var ic = o.prayerKey ? IC.prayer : (ar && IC[ar.id]) || IC.target;
      var when = a.occNeedsTime(o) ? T('time_todefine') : (o.startTime || t.anytime);
      var xpv = done && rec && typeof rec.xp === 'number' ? rec.xp : xpPer;
      return '<button class="v4-mission' + (done ? ' done' : '') + (missed ? ' missed' : '') + '" data-ciopen="' + e(id) + '"' + (ar ? ' style="--dom:' + ar.accent + '"' : '') + '>' +
        '<span class="v4-m-ic">' + (done ? IC.check : (missed ? IC.cross : ic)) + '</span>' +
        '<span class="v4-m-txt"><b>' + e(a.occName(o) || when) + '</b><span>+' + xpv + ' XP · ' + e(missed ? t.missed : when) + '</span></span>' +
        '<span class="v4-m-prog"><i>' + (done ? 1 : 0) + ' / 1</i><span class="v4-bar sm"><span style="width:' + (done ? 100 : 0) + '%"></span></span></span>' +
        '<span class="v4-m-chev">' + IC.chev + '</span></button>';
    };
    var occs = a.todayOccurrences().slice().sort(function (x, y) {
      if (x.anytime && !y.anytime) return 1; if (!x.anytime && y.anytime) return -1; return (x.startTime || '') < (y.startTime || '') ? -1 : 1;
    });
    var nDone = occs.filter(function (o) { return a.occState(o) === 'completed'; }).length;
    var head = function (title, right) { return '<div class="v4-sech"><h2 class="v4-h">' + e(title) + '</h2>' + right + '</div>'; };
    var missions = '<section class="v4-sec fadein d2">' + head(t.missions, '<button class="v4-link" data-gtab="calendar">' + nDone + ' / ' + occs.length + ' · ' + e(t.seeall) + IC.arrow + '</button>') +
      '<div class="v4-list">' + (occs.length ? occs.map(row).join('') : '<div class="v4-empty">' + (aref('e:empty-checklist') ? '<img class="vx-empty-img" src="' + aref('e:empty-checklist') + '" alt="" loading="lazy">' : '') + e(T('today_empty')) + '</div>') + '</div></section>';
    var aw = a.awaitingScan();
    var confirm = aw.length ? '<section class="v4-sec fadein d2">' + head(t.confirm, '<span class="v4-pill">' + aw.length + '</span>') +
      '<p class="v4-note">' + e(T('confirm_sub')) + '</p><div class="v4-list">' + aw.slice(0, 2).map(row).join('') + '</div>' +
      (aw.length > 2 ? '<details class="v4-more"><summary>' + e(t.more.replace('{n}', aw.length - 2)) + '</summary><div class="v4-list">' + aw.slice(2).map(row).join('') + '</div></details>' : '') + '</section>' : '';
    var rk = a.getRankForLevel(li.level), nx = a.nextRankTier(rk), chest = window.ARC01_ASSETS && window.ARC01_ASSETS.rewards.chest, reward;
    var chestImg = chest ? '<img class="v4-chest" src="' + chest + '" alt="">' : '';
    if (nx) {
      var tiers = GC.rankTiers || [], cur = tiers.filter(function (x) { return x.id === rk; })[0] || { minLevel: 1 };
      var rp = Math.max(0, Math.min(100, Math.round((li.level - cur.minLevel) / Math.max(1, nx.minLevel - cur.minLevel) * 100)));
      reward = chestImg + '<div class="v4-rw-main"><div class="v4-h sm">' + e(t.reward) + '</div><div class="v4-rw-cond">' + e(t.reach.replace('{n}', nx.minLevel)) + '</div>' +
        '<div class="v4-rw-name">' + e(a.rankLabel(nx.id)) + '</div></div><div class="v4-rw-side"><span class="v4-pill">' + e(t.lv + li.level + ' / ' + nx.minLevel) + '</span>' +
        '<span class="v4-bar"><span style="width:' + rp + '%"></span></span></div>';
    } else {
      reward = chestImg + '<div class="v4-rw-main"><div class="v4-h sm">' + e(t.reward) + '</div><div class="v4-rw-cond">' + e(t.maxrank) + '</div></div>';
    }
    reward = '<section class="v4-card v4-reward fadein d3">' + reward + '</section>';
    var gid = (st.guide && st.guide.id) || 'wise', gm = window.GUIDES[gid];
    var guide = '<section class="dash-guide disc fadein d3" style="--accent:' + gm.accent + '"><div class="disc-head">' + a.guideHead(gid, gm) + '</div>' +
      '<p class="disc-say">' + e(T('gd_' + gid)) + '</p></section>';
    var arc = activeCard(st, a.arcDayInfo()).replace('class="dash-sec arc01-active"', 'class="v4-sec arc01-active fadein d3"').replace('<h2 class="sec-h">', '<h2 class="v4-h">');
    var ws = a.weekScan(), wk = ws.eligible > 0 ? Math.round(ws.done / ws.eligible * 100) + '%' : '—';
    var today = (window.Schedules && Schedules.todayISO) ? Schedules.todayISO() : new Date().toISOString().slice(0, 10);
    var stat = function (ic, v, lbl) { return '<div class="v4-stat">' + IC[ic] + '<b>' + e(v) + '</b><span>' + e(lbl) + '</span></div>'; };
    var stats = '<section class="v4-sec fadein d3">' + head(t.yourstats, '<button class="v4-link" data-gtab="progress">' + e(t.viewmore) + IC.arrow + '</button>') + '<div class="v4-stats">' +
      stat('up', String(li.level), t.level) + stat('gem', String(li.total), 'XP') + stat('flame', String(streakDays(st, today)), t.streak) + stat('week', wk, t.week) + '</div></section>';
    return '<div class="gamewrap"><div class="gamescreen dashboard arc01-v4">' + hero + player + tiles +
      actSec + '<div class="v4-grid"><div class="v4-col">' + confirm + missions + reward + '</div><div class="v4-col">' + arc + stats + guide + '</div></div></div>' +
      a.bottomNav() + a.checkinOverlay() + '</div>';
  }

  /* Bannière de quête (check-in) : catégorie déduite du domaine ; jamais de personnage du mauvais genre */
  var QCAT = { physical: 'sport', health: 'personal', intellect: 'learning', career: 'professional', creativity: 'custom', spiritual: 'personal' };
  var QFEM = { sport: 'act:sport', learning: 'q:quest-study-f', professional: 'act:office', personal: 'bg:hero-female-sit', daily: 'bg:hero-female-city', longterm: 'p:prog-path' };
  function aref(k) {
    var R = window.ARC01_ASSETS || {}, p = k.split(':');
    return ({ act: R.activities, env: R.env, q: R.quests, bg: R.backgrounds, p: R.progression, qc: R.questCategories, r: R.rewards, e: R.empty }[p[0]] || {})[p[1]] || '';
  }
  function questBanner(st, area, meta) {
    var cat = meta && meta.prayerKey ? 'personal' : ((area && QCAT[area.id]) || 'daily');
    var g = st.character && st.character.appearance, src = '';
    var R = window.ARC01_ASSETS || {};
    if (g === 'female' && QFEM[cat]) src = aref(QFEM[cat]); else src = (R.questCategories || {})[cat] || '';
    return src ? '<div class="q-banner" aria-hidden="true"><img src="' + src + '" alt="" loading="lazy"></div>' : '';
  }
  function levelUpArt(st) {
    var g = st.character && st.character.appearance, k = g === 'female' ? 'level-halo-f' : (g === 'male' ? 'level-halo-m' : 'level-summit');
    var src = ((window.ARC01_ASSETS || {}).progression || {})[k];
    return src ? '<div class="lu-art" aria-hidden="true"><img src="' + src + '" alt=""></div>' : '';
  }
  window.ARC01UI = { ARCS: ARCS, avatarImg: avatarImg, activeCard: activeCard, picker: picker, dashboard: dashboard, streakDays: streakDays, questBanner: questBanner, levelUpArt: levelUpArt, aref: aref, genderArt: genderArt, landingArt: landingArt, LAND: LAND, personalization: personalization };
})();
