
/* ==========================================================================
   ARC01 — Écrans : Activités, Arcs (+ détail), Lieux (+ détail), Parcours (Quest Journey),
   Archétypes, Profil (fiche RPG + radar).
   Règles :
   - Tout vient des vraies données du joueur. Aucun contenu d'exemple des maquettes.
   - Aucune nouvelle règle d'XP : les lieux et chapitres suivent les paliers de rang EXISTANTS
     (GAME_CONFIG.rankTiers). Les quêtes d'activité acceptées deviennent des événements « Growth »
     du calendrier existant (XP plafonnée, anti-doublon déjà en place). Les activités sportives
     créent des événements personnels sans XP (règle existante : le sport passe par les Quêtes).
   - Données ajoutées uniquement sous state.arc01 (non destructif).
   ========================================================================== */
(function () {
  /* ---------------- i18n (fr / en, nl → en) ---------------- */
  var TX = {
    fr: {
      back: 'Retour', activities: 'Activités', myActivities: 'Mes activités', arcs: 'Arcs', places: 'Lieux', journey: 'Parcours', archetypes: 'Archétypes', profile: 'Profil',
      actTitle: 'Tes activités', actSub: 'Ce que tu construis vraiment. Tout est facultatif et modifiable à tout moment.',
      situation: 'Ta situation', pickActs: 'Tes activités', custom: 'Créer une activité', customPh: 'Nom de l’activité', customCat: 'Catégorie la plus proche', add: 'Ajouter',
      archive: 'Archiver', restore: 'Réactiver', archived: 'Archivées', suggestions: 'Quêtes suggérées', accept: 'Accepter', refuse: 'Refuser', accepted: 'Ajoutée au calendrier',
      noXpSport: 'Sans XP ici : le sport rapporte son XP via tes Quêtes.', xpRule: 'XP selon la durée (règle du calendrier)',
      emptyActsT: 'Ajoute ta première activité', emptyActsS: 'Tes Arcs, tes lieux et tes quêtes s’adapteront à ce que tu fais réellement.', start: 'Commencer',
      arcsTitle: 'Tes Arcs', arcsSub: 'Tes domaines actifs. Chaque action les fait progresser.', activeArc: 'Arc en cours', lvl: 'Niv.', actionsTo: '{a} / {b} actions vers Niv. {n}',
      arcProgress: 'Progression', arcQuests: 'Quêtes de cet Arc', arcActs: 'Activités liées', noQuests: 'Aucune quête dans ce domaine pour l’instant.', seeCal: 'Ouvrir le calendrier',
      placesTitle: 'Tes lieux', placesSub: 'Ton univers évolue avec ton niveau. Les paliers suivent tes rangs.', placesEmpty: 'Ajoute une activité pour découvrir tes lieux.',
      st_done: 'Terminé', st_cur: 'En cours', st_lock: 'Verrouillé', unlockAt: 'Débloqué au Niv. {n}', zone: 'Progression de la zone', reward: 'Récompense de zone', rewardRank: 'Rang {r}',
      jTitle: 'Parcours', jSub: 'Ton parcours, chapitre par chapitre.', chapter: 'Chapitre {n}', chNames: ['Fondations', 'Discipline', 'Construction', 'Expansion', 'Liberté'],
      current: 'Quêtes en cours', finalReward: 'Récompense finale', finalName: 'Rang S — Maîtrise de l’Arc',
      aTitle: 'Archétypes', aSub: 'Ta Voie définit ton point de départ. Elle a été choisie lors de ton entrée dans l’Arc.', selected: 'Ta Voie', notChosen: 'Non choisie', changeLater: 'Changer de Voie ouvrira avec les nouveaux Arcs.',
      pTitle: 'Profil', pseudo: 'Pseudonyme', save: 'Enregistrer', saved: 'Enregistré', level: 'Niveau', totalXp: 'XP total', done: 'Actions accomplies', domains: 'Progression par domaine', radarNote: 'Mesure tes actions enregistrées par domaine, pas ta valeur.', history: 'Historique des Arcs', noHistory: 'Ton premier Arc est en cours.', settings: 'Paramètres', perso: 'Personnaliser mon personnage',
      sit: { student: 'Étudiant·e', employee: 'Salarié·e', founder: 'Entrepreneur·e', freelance: 'Indépendant·e', athlete: 'Sportif·ve', jobseeker: 'En recherche d’emploi', retraining: 'En reconversion', other: 'Autre' }
    },
    en: {
      back: 'Back', activities: 'Activities', myActivities: 'My activities', arcs: 'Arcs', places: 'Places', journey: 'Journey', archetypes: 'Archetypes', profile: 'Profile',
      actTitle: 'Your activities', actSub: 'What you are really building. Everything is optional and editable anytime.',
      situation: 'Your situation', pickActs: 'Your activities', custom: 'Create an activity', customPh: 'Activity name', customCat: 'Closest category', add: 'Add',
      archive: 'Archive', restore: 'Restore', archived: 'Archived', suggestions: 'Suggested quests', accept: 'Accept', refuse: 'Dismiss', accepted: 'Added to calendar',
      noXpSport: 'No XP here: sport earns its XP through your Quests.', xpRule: 'XP by duration (calendar rule)',
      emptyActsT: 'Add your first activity', emptyActsS: 'Your Arcs, places and quests will adapt to what you actually do.', start: 'Start',
      arcsTitle: 'Your Arcs', arcsSub: 'Your active domains. Every action moves them forward.', activeArc: 'Current Arc', lvl: 'Lv.', actionsTo: '{a} / {b} actions to Lv. {n}',
      arcProgress: 'Progress', arcQuests: 'Quests in this Arc', arcActs: 'Linked activities', noQuests: 'No quest in this domain yet.', seeCal: 'Open calendar',
      placesTitle: 'Your places', placesSub: 'Your world grows with your level. Stages follow your ranks.', placesEmpty: 'Add an activity to discover your places.',
      st_done: 'Completed', st_cur: 'In progress', st_lock: 'Locked', unlockAt: 'Unlocks at Lv. {n}', zone: 'Zone progress', reward: 'Zone reward', rewardRank: 'Rank {r}',
      jTitle: 'Quest Journey', jSub: 'Your path, chapter by chapter.', chapter: 'Chapter {n}', chNames: ['Foundations', 'Discipline', 'Construction', 'Expansion', 'Freedom'],
      current: 'Active quests', finalReward: 'Final reward', finalName: 'Rank S — Arc Mastery',
      aTitle: 'Archetypes', aSub: 'Your Path sets your starting point. It was chosen when you entered the Arc.', selected: 'Your Path', notChosen: 'Not chosen', changeLater: 'Changing Path will open with new Arcs.',
      pTitle: 'Profile', pseudo: 'Display name', save: 'Save', saved: 'Saved', level: 'Level', totalXp: 'Total XP', done: 'Actions completed', domains: 'Progress by domain', radarNote: 'Measures your logged actions per domain, not your worth.', history: 'Arc history', noHistory: 'Your first Arc is in progress.', settings: 'Settings', perso: 'Customize my character',
      sit: { student: 'Student', employee: 'Employee', founder: 'Entrepreneur', freelance: 'Freelancer', athlete: 'Athlete', jobseeker: 'Job seeking', retraining: 'Career change', other: 'Other' }
    }
  };
  function L(st) { return (st && st.lang === 'fr') ? 'fr' : 'en'; }

  /* ---------------- Registre des catégories d'activité (configurable) ----------------
     family : parcours de lieux ; area : domaine (stat) ; img : clé visuelle ; ev : catégorie d'événement calendrier ;
     q : modèles de quêtes [titre fr, titre en, durée min] — proposés, jamais imposés. */
  var CATS = {
    trading:      { fr: 'Trading', en: 'Trading', family: 'business', area: 'career', img: 'env:trading-desk', ev: 'work', q: [['Analyser les marchés', 'Analyze the markets', 30], ['Mettre à jour son journal de trading', 'Update your trading journal', 20], ['Étudier une stratégie', 'Study a strategy', 45]] },
    finance:      { fr: 'Finance & investissement', en: 'Finance & investing', family: 'business', area: 'career', img: 'act:finance', ev: 'work', q: [['Faire le point sur son budget', 'Review your budget', 30], ['Étudier un placement', 'Research an investment', 45]] },
    entrepreneur: { fr: 'Entrepreneuriat', en: 'Entrepreneurship', family: 'business', area: 'career', img: 'act:entrepreneurship', ev: 'work', q: [['Avancer sur son business plan', 'Work on your business plan', 60], ['Contacter un prospect', 'Reach out to a prospect', 20]] },
    ecommerce:    { fr: 'E-commerce', en: 'E-commerce', family: 'business', area: 'career', img: 'act:ecommerce', ev: 'work', q: [['Développer sa boutique', 'Grow your store', 60], ['Analyser ses ventes', 'Review your sales', 30]] },
    perfume:      { fr: 'Parfumerie', en: 'Perfumery', family: 'creative', area: 'creativity', img: 'env:perfume-lab', ev: 'project', q: [['Travailler une formule', 'Work on a formula', 60], ['Préparer une collection', 'Prepare a collection', 60]] },
    realestate:   { fr: 'Immobilier', en: 'Real estate', family: 'business', area: 'career', img: 'act:realestate', ev: 'work', q: [['Analyser une annonce', 'Analyze a listing', 30], ['Planifier une visite', 'Plan a viewing', 20]] },
    tech:         { fr: 'Développement informatique', en: 'Software development', family: 'business', area: 'career', img: 'act:technology', ev: 'project', q: [['Coder une fonctionnalité', 'Ship a feature', 90], ['Apprendre un concept technique', 'Learn a technical concept', 45]] },
    studies:      { fr: 'Études', en: 'Studies', family: 'study', area: 'intellect', img: 'act:education', ev: 'study', q: [['Réviser un chapitre', 'Review a chapter', 60], ['Préparer un examen', 'Prepare an exam', 90], ['Organiser son planning de révision', 'Plan your revision schedule', 20]] },
    medicine:     { fr: 'Médecine', en: 'Medicine', family: 'study', area: 'intellect', img: 'act:medicine', ev: 'study', q: [['Réviser un module', 'Review a module', 90], ['Faire une série de QCM', 'Do a set of practice questions', 45]] },
    law:          { fr: 'Droit', en: 'Law', family: 'study', area: 'intellect', img: 'act:law', ev: 'study', q: [['Ficher un arrêt', 'Brief a case', 45], ['Réviser un cours', 'Review a lecture', 60]] },
    languages:    { fr: 'Langues', en: 'Languages', family: 'study', area: 'intellect', img: 'act:education', ev: 'learning', q: [['Session de vocabulaire', 'Vocabulary session', 20], ['Écouter un podcast dans la langue', 'Listen to a podcast in the language', 30]] },
    sport:        { fr: 'Sport & musculation', en: 'Sport & training', family: 'sport', area: 'physical', img: 'act:sport', ev: null, q: [['Terminer sa séance', 'Finish your session', 60], ['Suivre son programme', 'Follow your program', 60]] },
    combat:       { fr: 'Sports de combat', en: 'Combat sports', family: 'sport', area: 'physical', img: 'env:boxing-ring', ev: null, q: [['Entraînement technique', 'Technique training', 60], ['Travail cardio', 'Conditioning work', 45]] },
    nutrition:    { fr: 'Nutrition', en: 'Nutrition', family: 'sport', area: 'health', img: 'act:nutrition', ev: null, q: [['Préparer ses repas', 'Prep your meals', 45]] },
    content:      { fr: 'Création de contenu', en: 'Content creation', family: 'creative', area: 'creativity', img: 'act:creativity', ev: 'project', q: [['Tourner une vidéo', 'Film a video', 60], ['Monter un contenu', 'Edit a piece of content', 90]] },
    photo:        { fr: 'Photographie', en: 'Photography', family: 'creative', area: 'creativity', img: 'act:photography', ev: 'project', q: [['Organiser un shooting', 'Plan a shoot', 30], ['Retoucher une série', 'Edit a series', 60]] },
    fashion:      { fr: 'Mode', en: 'Fashion', family: 'creative', area: 'creativity', img: 'act:fashion', ev: 'project', q: [['Concevoir une pièce', 'Design a piece', 90], ['Préparer une campagne', 'Prepare a campaign', 60]] },
    marketing:    { fr: 'Marketing', en: 'Marketing', family: 'business', area: 'career', img: 'env:creative-desk', ev: 'work', q: [['Préparer une campagne', 'Prepare a campaign', 60], ['Analyser ses résultats', 'Review your results', 30]] },
    craft:        { fr: 'Artisanat', en: 'Craft', family: 'craft', area: 'creativity', img: 'act:craft', ev: 'project', q: [['Avancer sur une pièce', 'Work on a piece', 90]] },
    food:         { fr: 'Restauration', en: 'Food & restaurant', family: 'food', area: 'career', img: 'act:restaurant', ev: 'work', q: [['Tester une recette', 'Test a recipe', 60]] },
    architecture: { fr: 'Architecture', en: 'Architecture', family: 'archi', area: 'creativity', img: 'act:architecture', ev: 'project', q: [['Avancer sur un plan', 'Work on a plan', 90]] },
    travel:       { fr: 'Voyage', en: 'Travel', family: 'business', area: 'career', img: 'act:travel', ev: null, q: [['Préparer son prochain voyage', 'Plan your next trip', 30]] },
    wellbeing:    { fr: 'Bien-être', en: 'Well-being', family: 'calm', area: 'spiritual', img: 'act:wellness', ev: 'selfcare', q: [['Moment de calme', 'Quiet time', 20]] },
    other:        { fr: 'Autre', en: 'Other', family: 'craft', area: null, img: 'act:planning', ev: 'project', q: [] }
  };
  var CAT_ORDER = ['trading', 'finance', 'entrepreneur', 'ecommerce', 'realestate', 'tech', 'marketing', 'studies', 'medicine', 'law', 'languages', 'sport', 'combat', 'nutrition', 'content', 'photo', 'fashion', 'perfume', 'craft', 'food', 'architecture', 'travel', 'wellbeing', 'other'];
  /* Parcours narratifs de lieux (exemples génériques, adaptés à la famille d'activité) */
  var FAM = {
    business: { fr: ['Home office', 'Bureau professionnel', 'Si\u00E8ge d\u2019entreprise', 'Campus / Quartier d\u2019affaires'], en: ['Home office', 'Professional office', 'Headquarters', 'Campus / Business district'], img: ['fam:business:0', 'fam:business:1', 'fam:business:2', 'fam:business:3'] },
    study:    { fr: ['Chambre d\u2019\u00E9tude', 'Biblioth\u00E8que', 'Universit\u00E9', 'Environnement professionnel'], en: ['Study room', 'Library', 'University', 'Professional world'], img: ['fam:study:0', 'fam:study:1', 'fam:study:2', 'fam:study:3'] },
    sport:    { fr: ['Home gym', 'Centre d\u2019entra\u00EEnement', 'Ar\u00E8ne de comp\u00E9tition', 'Centre d\u2019\u00E9lite'], en: ['Home gym', 'Training center', 'Competition arena', 'Elite center'], img: ['fam:sport:0', 'fam:sport:1', 'fam:sport:2', 'fam:sport:3'] },
    creative: { fr: ['Studio personnel', 'Atelier cr\u00E9atif', 'Studio professionnel', 'Agence'], en: ['Personal studio', 'Creative workshop', 'Professional studio', 'Agency'], img: ['fam:creative:0', 'fam:creative:1', 'fam:creative:2', 'fam:creative:3'] },
    craft:    { fr: ['Atelier personnel', 'Atelier', 'Atelier de cr\u00E9ation', 'Boutique'], en: ['Personal workshop', 'Workshop', 'Creation studio', 'Shop'], img: ['act:craft', 'env:craft-workshop', 'env:pottery', 'env:boutique'] },
    food:     { fr: ['Cuisine personnelle', 'Cuisine professionnelle', 'Salle de restaurant', '\u00C9tablissement renomm\u00E9'], en: ['Home kitchen', 'Professional kitchen', 'Dining room', 'Renowned restaurant'], img: ['act:nutrition', 'env:pro-kitchen', 'env:restaurant-hall', 'act:restaurant'] },
    archi:    { fr: ['Bureau d\u2019\u00E9tude', 'Agence d\u2019architecture', 'Chantier', 'B\u00E2timent signature'], en: ['Design desk', 'Architecture firm', 'Construction site', 'Signature building'], img: ['env:architecture-desk', 'act:architecture', 'env:city-cranes', 'env:villa'] },
    calm:     { fr: ['Appartement', 'Centre de bien-\u00EAtre', 'Retraite en nature', 'Terrasse panoramique'], en: ['Apartment', 'Wellness center', 'Nature retreat', 'Panoramic terrace'], img: ['tr:appartement', 'tr:bien-etre', 'tr:retraite', 'room:room-terrace'] }
  };
  /* Domaines existants → univers d'Arc (aucun doublon) */
  var ARC_OF = {
    physical:   { fr: 'Physical Arc', en: 'Physical Arc', cover: 'physical', sub: { fr: 'Discipline · Force · Endurance', en: 'Discipline · Strength · Endurance' } },
    health:     { fr: 'Health Arc', en: 'Health Arc', cover: 'mindfulness', sub: { fr: 'Sommeil · Nutrition · Récupération', en: 'Sleep · Nutrition · Recovery' } },
    intellect:  { fr: 'Knowledge Arc', en: 'Knowledge Arc', cover: 'academic', sub: { fr: 'Apprentissage · Études · Maîtrise', en: 'Learning · Study · Mastery' } },
    career:     { fr: 'Career Arc', en: 'Career Arc', cover: 'career', sub: { fr: 'Compétences · Projets · Liberté', en: 'Skills · Projects · Freedom' } },
    creativity: { fr: 'Creative Arc', en: 'Creative Arc', cover: 'creative', sub: { fr: 'Création · Expression · Projets', en: 'Creation · Expression · Projects' } },
    spiritual:  { fr: 'Mindful Arc', en: 'Mindful Arc', cover: 'mindfulness', sub: { fr: 'Réflexion · Équilibre · Calme', en: 'Reflection · Balance · Calm' } }
  };
  var VIEWS = { activities: 1, arcs: 1, arc: 1, places: 1, place: 1, journey: 1, archetypes: 1, profile: 1 };

  /* ---------------- utilitaires ---------------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function A1(st) { if (!st.arc01 || typeof st.arc01 !== 'object') st.arc01 = {}; var a = st.arc01; if (!a.activities) a.activities = []; if (!a.situation) a.situation = []; if (!a.dismissed) a.dismissed = {}; if (!a.accepted) a.accepted = {}; return a; }
  function catOf(act) { return CATS[act.category] || CATS.other; }
  function img(key) {
    if (!key) return '';
    var p = key.split(':'), R = window.ARC01_ASSETS || {}, C = window.ARC01_ARC_COVERS || {};
    if (p[0] === 'fam') return ((R.families || {})[p[1]] || [])[+p[2]] || '';
    if (p[0] === 'act') return (R.activities && R.activities[p[1]]) || '';
    if (p[0] === 'env') return (R.env && R.env[p[1]]) || '';
    if (p[0] === 'tr') return (R.transversal && R.transversal[p[1]]) || '';
    if (p[0] === 'room') return (R.rooms && R.rooms[p[1]]) || '';
    if (p[0] === 'loc') return (R.locations && R.locations[p[1]]) || '';
    if (p[0] === 'arc') return C[p[1]] || '';
    return '';
  }
  function actName(act, l) { return act.custom ? act.name : (catOf(act)[l] || act.name); }
  function tiers(GC) { return (GC && GC.rankTiers) || [{ id: 'E', minLevel: 1 }, { id: 'D', minLevel: 5 }, { id: 'C', minLevel: 10 }, { id: 'B', minLevel: 18 }, { id: 'S', minLevel: 28 }]; }
  /* Statut d'un palier k (0..n-1) d'après les paliers de rang existants */
  function stageStatus(level, GC, k) {
    var t = tiers(GC), lo = t[k] ? t[k].minLevel : 1, hi = t[k + 1] ? t[k + 1].minLevel : null;
    if (hi != null && level >= hi) return { s: 'done', pct: 100, lo: lo, hi: hi };
    if (level >= lo) return { s: 'cur', pct: hi ? Math.max(0, Math.min(99, Math.round((level - lo) / (hi - lo) * 100))) : 100, lo: lo, hi: hi };
    return { s: 'lock', pct: 0, lo: lo, hi: hi };
  }
  var S = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
  var IC = { back: S('<path d="M15 5l-7 7 7 7"/>'), chev: S('<path d="M9 5l7 7-7 7"/>'), check: S('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), lock: S('<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/>'),
    plus: S('<path d="M12 5v14M5 12h14"/>'), pin: S('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'),
    star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0L13.6 10.4L24 12L13.6 13.6L12 24L10.4 13.6L0 12L10.4 10.4Z"/></svg>' };
  function head(api, title, sub, backTab) {
    var t = TX[L(api.state)];
    return '<header class="vx-head fadein"><button class="vx-back" data-gtab="' + (backTab || 'today') + '" aria-label="' + esc(t.back) + '">' + IC.back + '</button>' +
      '<div><h1 class="vx-title">' + esc(title) + '</h1>' + (sub ? '<p class="vx-sub">' + esc(sub) + '</p>' : '') + '</div></header>';
  }
  function bar(pct) { return '<span class="v4-bar"><span style="width:' + Math.max(0, Math.min(100, pct)) + '%"></span></span>'; }
  function wrap(api, inner, cls) { return '<div class="gamewrap"><div class="gamescreen arc01-vx ' + (cls || '') + '">' + inner + '</div>' + api.bottomNav() + '</div>'; }
  function charArt(st, ctx) {
    var g = st.character && st.character.appearance, p = (st.character && st.character.path) || 'hunter';
    if (!g || !window.ARC01Art) return '';
    var r = window.ARC01Art.get({ gender: g, path: p, context: ctx || 'portrait', rank: st.progress && st.progress.rank });
    return r.src || '';
  }

  /* ---------------- ACTIVITÉS ---------------- */
  var form = { name: '', cat: 'other' };
  function vActivities(api) {
    var st = api.state, l = L(st), t = TX[l], a = A1(st);
    var sit = Object.keys(t.sit).map(function (k) { var on = a.situation.indexOf(k) >= 0; return '<button class="vx-chip' + (on ? ' on' : '') + '" data-ax-sit="' + k + '" aria-pressed="' + on + '">' + esc(t.sit[k]) + '</button>'; }).join('');
    var has = function (c) { return a.activities.some(function (x) { return !x.custom && x.category === c && x.status !== 'archived'; }); };
    var chips = CAT_ORDER.filter(function (c) { return c !== 'other'; }).map(function (c) { var on = has(c); return '<button class="vx-chip' + (on ? ' on' : '') + '" data-ax-cat="' + c + '" aria-pressed="' + on + '">' + esc(CATS[c][l]) + '</button>'; }).join('');
    var opts = CAT_ORDER.map(function (c) { return '<option value="' + c + '"' + (form.cat === c ? ' selected' : '') + '>' + esc(CATS[c][l]) + '</option>'; }).join('');
    var custom = '<div class="vx-form"><label class="vx-lbl" for="ax-name">' + esc(t.custom) + '</label><input id="ax-name" class="vx-input" maxlength="40" placeholder="' + esc(t.customPh) + '" value="' + esc(form.name) + '">' +
      '<label class="vx-lbl" for="ax-catsel">' + esc(t.customCat) + '</label><select id="ax-catsel" class="vx-input">' + opts + '</select>' +
      '<button class="btn" data-ax-addcustom="1">' + IC.plus + ' ' + esc(t.add) + '</button></div>';
    var mine = a.activities.filter(function (x) { return x.status !== 'archived'; }), arch = a.activities.filter(function (x) { return x.status === 'archived'; });
    var list = mine.map(function (x) { return actCard(api, x, true); }).join('');
    var archived = arch.length ? '<details class="v4-more"><summary>' + esc(t.archived) + ' (' + arch.length + ')</summary><div class="vx-list">' + arch.map(function (x) { return actCard(api, x, false); }).join('') + '</div></details>' : '';
    return wrap(api, head(api, t.actTitle, t.actSub) +
      '<section class="v4-sec"><h2 class="v4-h sm">' + esc(t.situation) + '</h2><div class="vx-chips">' + sit + '</div></section>' +
      '<section class="v4-sec"><h2 class="v4-h sm">' + esc(t.pickActs) + '</h2><div class="vx-chips">' + chips + '</div>' + custom + '</section>' +
      (mine.length ? '<section class="vx-stack">' + list + '</section>' : emptyCard(api, 'activities')) + archived);
  }
  function actCard(api, x, active) {
    var st = api.state, l = L(st), t = TX[l], c = catOf(x), a = A1(st), src = img(c.img);
    var sug = active ? c.q.filter(function (q, i) { return !a.dismissed[x.id + ':' + i]; }).map(function (q) {
      var i = c.q.indexOf(q), key = x.id + ':' + i, acc = a.accepted[key];
      var xp = c.ev ? api.growthXpFor({ category: c.ev, startTime: '09:00', endTime: hhmm(9 * 60 + q[2]), allDay: false }) : 0;
      return '<div class="vx-sug"><div><b>' + esc(l === 'fr' ? q[0] : q[1]) + '</b><span>' + q[2] + ' min · ' + (c.ev ? '+' + xp + ' XP' : esc(t.noXpSport)) + '</span></div>' +
        (!c.ev ? '<button class="vx-mini" data-gtab="calendar">' + esc(t.seeCal) + '</button>' : (acc ? '<span class="vx-ok">' + IC.check + esc(t.accepted) + '</span>' : '<div class="vx-sug-btns"><button class="vx-mini" data-ax-refuse="' + key + '">' + esc(t.refuse) + '</button><button class="vx-mini on" data-ax-accept="' + key + '">' + esc(t.accept) + '</button></div>')) + '</div>';
    }).join('') : '';
    return '<article class="vx-act' + (active ? '' : ' archived') + '">' +
      '<div class="vx-act-img' + (src ? '' : ' neutral') + '">' + (src ? '<img src="' + src + '" alt="">' : '<span class="vx-neutral-star">' + IC.star + '</span>') + '</div>' +
      '<div class="vx-act-body"><div class="vx-act-top"><h3>' + esc(actName(x, l)) + '</h3><button class="vx-mini" data-ax-' + (active ? 'archive' : 'restore') + '="' + x.id + '">' + esc(active ? t.archive : t.restore) + '</button></div>' +
      (x.custom ? '<p class="vx-meta">' + esc(c[l]) + '</p>' : '') +
      (sug ? '<div class="vx-sugs"><div class="vx-lbl">' + esc(t.suggestions) + '</div>' + sug + '</div>' : '') + '</div></article>';
  }
  function hhmm(m) { m = Math.max(0, Math.min(23 * 60 + 59, m)); var h = Math.floor(m / 60), mm = m % 60; return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm; }
  function emptyCard(api, kind) {
    var t = TX[L(api.state)];
    return '<section class="v4-card vx-empty"><span class="vx-empty-star">' + IC.star + '</span><h2 class="v4-h sm">' + esc(t.emptyActsT) + '</h2><p>' + esc(kind === 'places' ? t.placesEmpty : t.emptyActsS) + '</p>' +
      (kind !== 'activities' ? '<button class="btn" data-gtab="activities">' + esc(t.start) + '</button>' : '') + '</section>';
  }

  /* ---------------- ARCS ---------------- */
  function arcCard(api, areaId) {
    var st = api.state, l = L(st), t = TX[l], m = ARC_OF[areaId]; if (!m) return '';
    var pts = api.statPoints(areaId), lv = api.statLevelOf(pts), per = (api.GC && api.GC.actionsPerStatLevel) || 10, inl = api.statProgress(pts);
    var cover = (window.ARC01_ARC_COVERS || {})[m.cover] || '';
    return '<button class="vx-arc" data-gtab="arc:' + areaId + '"><span class="vx-arc-img">' + (cover ? '<img src="' + cover + '" alt="">' : '') + '</span>' +
      '<span class="vx-arc-body"><b>' + esc(m[l]) + '</b><i>' + esc(m.sub[l]) + '</i><span class="vx-arc-lv">' + esc(t.lvl) + ' ' + lv + ' · ' + esc(t.actionsTo.replace('{a}', inl).replace('{b}', per).replace('{n}', lv + 1)) + '</span>' + bar(inl / per * 100) + '</span>' +
      '<span class="vx-chev">' + IC.chev + '</span></button>';
  }
  function vArcs(api) {
    var st = api.state, l = L(st), t = TX[l], areas = (st.arcAreas || []).filter(function (a) { return ARC_OF[a]; });
    var di = api.arcDayInfo(), wa = window.ARC01UI && window.ARC01UI.activeCard ? window.ARC01UI.activeCard(st, di).replace('class="dash-sec arc01-active"', 'class="v4-sec arc01-active"').replace('<h2 class="sec-h">', '<h2 class="v4-h sm">') : '';
    return wrap(api, head(api, t.arcsTitle, t.arcsSub) + wa + '<section class="vx-stack">' + areas.map(function (a) { return arcCard(api, a); }).join('') + '</section>');
  }
  function vArc(api, areaId) {
    var st = api.state, l = L(st), t = TX[l], m = ARC_OF[areaId]; if (!m) return vArcs(api);
    var pts = api.statPoints(areaId), lv = api.statLevelOf(pts), per = (api.GC && api.GC.actionsPerStatLevel) || 10, inl = api.statProgress(pts);
    var cover = (window.ARC01_ARC_COVERS || {})[m.cover] || '', ch = charArt(st, 'portrait');
    var goals = (st.goals || []).filter(function (g) { return g.areaId === areaId && g.status !== 'abandoned' && g.status !== 'archived' && api.goalDisplayName(g); });
    var acts = A1(st).activities.filter(function (x) { return x.status !== 'archived' && catOf(x).area === areaId; });
    var banner = '<header class="vx-banner fadein"><div class="vx-banner-art">' + (cover ? '<img class="bg" src="' + cover + '" alt="">' : '') + (ch ? '<img class="ch" src="' + ch + '" alt="">' : '') + '</div>' +
      '<button class="vx-back float" data-gtab="arcs" aria-label="' + esc(t.back) + '">' + IC.back + '</button>' +
      '<div class="vx-banner-txt"><h1 class="vx-title">' + esc(m[l]) + '</h1><p class="vx-sub">' + esc(m.sub[l]) + '</p></div></header>';
    var prog = '<section class="v4-card"><div class="vx-row"><span>' + esc(t.arcProgress) + '</span><b>' + esc(t.lvl) + ' ' + lv + '</b></div>' + bar(inl / per * 100) +
      '<p class="vx-meta">' + esc(t.actionsTo.replace('{a}', inl).replace('{b}', per).replace('{n}', lv + 1)) + '</p></section>';
    var q = '<section class="v4-sec"><h2 class="v4-h sm">' + esc(t.arcQuests) + '</h2>' + (goals.length ? '<div class="vx-list">' + goals.map(function (g) {
      return '<div class="vx-q"><span class="vx-q-dot"></span><b>' + esc(api.goalDisplayName(g)) + '</b></div>'; }).join('') + '</div>' : '<p class="vx-meta">' + esc(t.noQuests) + '</p>') +
      '<button class="v4-link" data-gtab="calendar">' + esc(t.seeCal) + ' ' + IC.chev + '</button></section>';
    var al = acts.length ? '<section class="v4-sec"><h2 class="v4-h sm">' + esc(t.arcActs) + '</h2><div class="vx-chips">' + acts.map(function (x) { return '<button class="vx-chip on" data-gtab="place:' + x.id + '">' + esc(actName(x, l)) + '</button>'; }).join('') + '</div></section>' : '';
    return wrap(api, banner + prog + q + al, 'vx-detail');
  }

  /* ---------------- LIEUX ---------------- */
  function vPlaces(api) {
    var st = api.state, l = L(st), t = TX[l], acts = A1(st).activities.filter(function (x) { return x.status !== 'archived'; });
    var lv = api.levelInfo(st.progress.xp).level;
    if (!acts.length) return wrap(api, head(api, t.placesTitle, t.placesSub) + emptyCard(api, 'places'));
    var cards = acts.map(function (x) {
      var c = catOf(x), fam = FAM[c.family] || FAM.craft, k = 0;
      for (var i = 0; i < 4; i++) if (stageStatus(lv, api.GC, i).s !== 'lock') k = i;
      var ss = stageStatus(lv, api.GC, k), src = img(fam.img[k]) || img(c.img);
      return '<button class="vx-place ' + ss.s + '" data-gtab="place:' + x.id + '"><span class="vx-place-img' + (src ? '' : ' neutral') + '">' + (src ? '<img src="' + src + '" alt="">' : '') + '</span>' +
        '<span class="vx-place-body"><i>' + esc(actName(x, l)) + '</i><b>' + esc(fam[l][k]) + '</b><span class="vx-pill">' + esc(t.lvl) + ' ' + ss.lo + (ss.hi ? '–' + (ss.hi - 1) : '+') + '</span></span><span class="vx-chev">' + IC.chev + '</span></button>';
    }).join('');
    return wrap(api, head(api, t.placesTitle, t.placesSub) + '<section class="vx-stack">' + cards + '</section>');
  }
  function vPlace(api, actId) {
    var st = api.state, l = L(st), t = TX[l], x = A1(st).activities.filter(function (y) { return y.id === actId; })[0];
    if (!x) return vPlaces(api);
    var c = catOf(x), fam = FAM[c.family] || FAM.craft, lv = api.levelInfo(st.progress.xp).level, tt = tiers(api.GC);
    var curK = 0; for (var q = 0; q < 4; q++) if (stageStatus(lv, api.GC, q).s !== 'lock') curK = q;
    var src = img(fam.img[curK]) || img(c.img);
    var stages = [0, 1, 2, 3].map(function (k) {
      var ss = stageStatus(lv, api.GC, k), lab = ss.s === 'done' ? t.st_done : (ss.s === 'cur' ? t.st_cur : t.st_lock);
      var th = img(fam.img[k]);
      return '<div class="vx-stage ' + ss.s + '"><span class="vx-node">' + (ss.s === 'done' ? IC.check : (ss.s === 'lock' ? IC.lock : IC.star)) + '</span>' +
        '<div class="vx-stage-body">' + (th ? '<span class="vx-stage-img"><img src="' + th + '" alt="" loading="lazy"></span>' : '') + '<b>' + esc(fam[l][k]) + '</b><span>' + esc(ss.s === 'lock' ? t.unlockAt.replace('{n}', ss.lo) : lab) + (ss.s === 'cur' && ss.hi ? ' · ' + ss.pct + '%' : '') + '</span>' + (ss.s === 'cur' ? bar(ss.pct) : '') + '</div></div>';
    }).join('');
    var nextRank = null; for (var i = 0; i < tt.length; i++) if (tt[i].minLevel > lv) { nextRank = tt[i]; break; }
    var chest = window.ARC01_ASSETS && window.ARC01_ASSETS.rewards.chest;
    var banner = '<header class="vx-banner fadein"><div class="vx-banner-art">' + (src ? '<img class="bg" src="' + src + '" alt="">' : '<span class="bg neutral"></span>') + '</div>' +
      '<button class="vx-back float" data-gtab="places" aria-label="' + esc(t.back) + '">' + IC.back + '</button>' +
      '<div class="vx-banner-txt"><p class="vx-kick">' + esc(actName(x, l)) + '</p><h1 class="vx-title">' + esc(t.placesTitle) + '</h1></div></header>';
    var reward = nextRank ? '<section class="v4-card v4-reward">' + (chest ? '<img class="v4-chest" src="' + chest + '" alt="">' : '') + '<div class="v4-rw-main"><div class="v4-rw-cond">' + esc(t.reward) + '</div><div class="v4-rw-name">' + esc(api.rankLabel(nextRank.id)) + '</div><div class="v4-rw-cond">' + esc(t.unlockAt.replace('{n}', nextRank.minLevel)) + '</div></div></section>' : '';
    return wrap(api, banner + '<section class="v4-sec"><div class="vx-timeline">' + stages + '</div></section>' + reward, 'vx-detail');
  }

  /* ---------------- PARCOURS (Quest Journey) ---------------- */
  function vJourney(api) {
    var st = api.state, l = L(st), t = TX[l], lv = api.levelInfo(st.progress.xp).level, tt = tiers(api.GC);
    var ch = tt.map(function (tier, k) {
      var ss = stageStatus(lv, api.GC, k), last = k === tt.length - 1;
      if (last) ss = lv >= tier.minLevel ? { s: 'cur', pct: 100, lo: tier.minLevel } : { s: 'lock', pct: 0, lo: tier.minLevel };
      var name = t.chNames[k] || tier.id, gg = st.character && st.character.appearance;
      var ph = (gg && window.ARC01Art) ? window.ARC01Art.get({ gender: gg, path: (st.character && st.character.path) || 'hunter', context: 'figure', rank: tier.id }) : null;
      var phImg = ph && ph.src && !ph.legacy ? '<span class="vx-ch-img"><img src="' + ph.src + '" alt="" loading="lazy"></span>' : '';
      return '<div class="vx-chapter ' + ss.s + '"><span class="vx-node">' + (ss.s === 'done' ? IC.check : (ss.s === 'lock' ? IC.lock : IC.star)) + '</span>' +
        '<div class="vx-ch-body">' + phImg + '<span class="vx-kick">' + esc(t.chapter.replace('{n}', k + 1)) + ' · ' + esc(api.rankLabel(tier.id)) + '</span><b>' + esc(name) + '</b>' +
        '<span class="vx-ch-meta">' + (ss.s === 'done' ? '✓ 100%' : (ss.s === 'cur' ? ss.pct + '%' : esc(t.unlockAt.replace('{n}', tier.minLevel)))) + '</span>' + (ss.s === 'cur' && !last ? bar(ss.pct) : '') + '</div></div>';
    }).join('');
    var occs = api.todayOccurrences(), actsQ = api.calEvents().filter(function (e) { return e.arc01Activity && e.completionStatus !== 'completed' && e.date >= todayISO(); });
    var cur = occs.map(function (o) { var done = api.occState(o) === 'completed'; return '<div class="vx-q' + (done ? ' done' : '') + '"><span class="vx-q-dot">' + (done ? IC.check : '') + '</span><b>' + esc(api.occName(o) || o.startTime || '') + '</b></div>'; }).join('') +
      actsQ.map(function (e) { return '<div class="vx-q"><span class="vx-q-dot"></span><b>' + esc(e.title) + '</b><span class="vx-meta">' + esc(e.date) + '</span></div>'; }).join('');
    var chest = window.ARC01_ASSETS && window.ARC01_ASSETS.rewards.chest, sT = tt[tt.length - 1];
    var hero = charArt(st, 'hero');
    return wrap(api, '<header class="vx-banner short fadein"><div class="vx-banner-art">' + (hero ? '<img class="ch wide" src="' + hero + '" alt="">' : '') + '</div>' +
      '<button class="vx-back float" data-gtab="today" aria-label="' + esc(t.back) + '">' + IC.back + '</button><div class="vx-banner-txt"><h1 class="vx-title">' + esc(t.jTitle) + '</h1><p class="vx-sub">' + esc(t.jSub) + '</p></div></header>' +
      '<section class="v4-sec"><div class="vx-timeline">' + ch + '</div></section>' +
      (cur ? '<section class="v4-sec"><h2 class="v4-h sm">' + esc(t.current) + '</h2><div class="vx-list">' + cur + '</div></section>' : '') +
      '<section class="v4-card v4-reward">' + (chest ? '<img class="v4-chest" src="' + chest + '" alt="">' : '') + '<div class="v4-rw-main"><div class="v4-rw-cond">' + esc(t.finalReward) + '</div><div class="v4-rw-name">' + esc(api.rankLabel(sT.id)) + '</div><div class="v4-rw-cond">' + esc(t.unlockAt.replace('{n}', sT.minLevel)) + '</div></div></section>', 'vx-detail');
  }
  function todayISO() { return (window.Schedules && Schedules.todayISO) ? Schedules.todayISO() : new Date().toISOString().slice(0, 10); }

  /* ---------------- ARCHÉTYPES ---------------- */
  function vArchetypes(api) {
    var st = api.state, l = L(st), t = TX[l], g = (st.character && st.character.appearance) || 'male', cur = st.character && st.character.path;
    var lv = api.levelInfo(st.progress.xp).level;
    var cards = (window.PATH_ORDER || []).map(function (p) {
      var meta = window.PATHS[p], r = window.ARC01Art ? window.ARC01Art.get({ gender: g, path: p, context: 'selection' }) : { src: '' }, on = p === cur;
      return '<article class="vx-archetype' + (on ? ' on' : '') + '"><span class="vx-at-img">' + (r.src ? '<img src="' + r.src + '" alt="" class="' + (r.legacy ? 'legacy' : '') + '">' : '') + '</span>' +
        '<span class="vx-at-body"><b>' + esc(api.T(meta.nameKey)) + '</b><i>' + esc(api.T(meta.identKey)) + '</i>' +
        '<span class="vx-pill">' + (on ? IC.check + ' ' + esc(t.selected) + ' · ' + esc(t.lvl) + ' ' + lv : esc(t.notChosen)) + '</span></span></article>';
    }).join('');
    return wrap(api, head(api, t.aTitle, t.aSub) + '<section class="vx-at-grid">' + cards + '</section><p class="vx-meta center">' + esc(t.changeLater) + '</p>');
  }

  /* ---------------- PROFIL (fiche RPG) ---------------- */
  var pseudoMsg = '';
  function radar(api) {
    var stats = api.activeStats(); if (stats.length < 3) return '';
    var n = stats.length, R = 80, cx = 110, cy = 105, vals = stats.map(function (s) { return api.statPoints(s.id); }), mx = Math.max(10, Math.max.apply(null, vals));
    var pt = function (i, r) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
    var rings = [0.25, 0.5, 0.75, 1].map(function (f) { return '<polygon points="' + stats.map(function (s, i) { return pt(i, R * f).join(','); }).join(' ') + '" fill="none" stroke="rgba(120,148,184,.22)"/>'; }).join('');
    var axes = stats.map(function (s, i) { var p = pt(i, R); return '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '" stroke="rgba(120,148,184,.18)"/>'; }).join('');
    var poly = stats.map(function (s, i) { return pt(i, R * Math.max(.04, vals[i] / mx)).join(','); }).join(' ');
    var labels = stats.map(function (s, i) { var p = pt(i, R + 18); return '<text x="' + p[0] + '" y="' + p[1] + '" text-anchor="middle" dominant-baseline="middle">' + esc(s.name) + '</text>'; }).join('');
    var dots = stats.map(function (s, i) { var p = pt(i, R * Math.max(.04, vals[i] / mx)); return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3"><title>' + esc(s.name + ' : ' + vals[i]) + '</title></circle>'; }).join('');
    return '<svg class="vx-radar" viewBox="-40 -4 300 218" role="img" aria-label="Radar">' + rings + axes + '<polygon points="' + poly + '" class="area"/>' + dots + labels + '</svg>';
  }
  function vProfile(api) {
    var st = api.state, l = L(st), t = TX[l], li = api.levelInfo(st.progress.xp), name = (st.contract && st.contract.name) || '';
    var face = window.ARC01UI ? '' : '', p = (st.character && st.character.path) || 'hunter', meta = window.PATHS[p];
    var av = charArt(st, 'avatar'), hero = charArt(st, 'portrait');
    var avId = st.arc01 && st.arc01.avatar, A = window.ARC01_AVATARS; if (avId && A && A.items[avId]) av = A.items[avId].face;
    var stats = api.activeStats(), per = (api.GC && api.GC.actionsPerStatLevel) || 10;
    var rows = stats.map(function (s) { var pts = api.statPoints(s.id); return '<div class="vx-stat"><span>' + esc(s.name) + '</span><b>' + esc(t.lvl) + ' ' + api.statLevelOf(pts) + '</b>' + bar(api.statProgress(pts) / per * 100) + '</div>'; }).join('');
    var past = (st.pastArcs || []);
    return wrap(api,
      '<header class="vx-banner fadein"><div class="vx-banner-art">' + (hero ? '<img class="ch" src="' + hero + '" alt="">' : '') + '</div>' +
      '<button class="vx-back float" data-gtab="today" aria-label="' + esc(t.back) + '">' + IC.back + '</button>' +
      '<div class="vx-banner-txt"><div class="vx-pf"><span class="v4-ava">' + (av ? '<img src="' + av + '" alt="">' : '') + '</span><div><h1 class="vx-title">' + esc(name || t.pTitle) + '</h1>' +
      '<p class="vx-sub">' + esc(api.T(meta.nameKey)) + ' · ' + esc(api.rankLabel(api.getRankForLevel(li.level))) + '</p></div></div></div></header>' +
      '<section class="v4-stats vx-pf-stats"><div class="v4-stat"><b>' + li.level + '</b><span>' + esc(t.level) + '</span></div><div class="v4-stat"><b>' + li.total + '</b><span>' + esc(t.totalXp) + '</span></div><div class="v4-stat"><b>' + api.totalCompleted() + '</b><span>' + esc(t.done) + '</span></div></section>' +
      '<section class="v4-sec"><h2 class="v4-h sm">' + esc(t.domains) + '</h2>' + radar(api) + '<p class="vx-meta">' + esc(t.radarNote) + '</p><div class="vx-list">' + rows + '</div></section>' +
      '<section class="v4-sec"><label class="vx-lbl" for="pf-name">' + esc(t.pseudo) + '</label><div class="vx-inline"><input id="pf-name" class="vx-input" maxlength="32" value="' + esc(name) + '"><button class="btn" data-ax-pseudo="1">' + esc(t.save) + '</button></div>' +
      (pseudoMsg ? '<p class="arc01-msg ok" role="status">' + esc(pseudoMsg) + '</p>' : '') + '</section>' +
      '<section class="v4-sec"><h2 class="v4-h sm">' + esc(t.history) + '</h2><p class="vx-meta">' + (past.length ? past.length + ' Arc(s)' : esc(t.noHistory)) + '</p></section>' +
      '<div class="vx-links"><button class="btn ghost" data-gtab="settings">' + esc(t.perso) + '</button><button class="btn ghost" data-gtab="archetypes">' + esc(t.archetypes) + '</button></div>', 'vx-detail');
  }

  /* ---------------- routeur + actions ---------------- */
  function can(tab) { return !!VIEWS[String(tab).split(':')[0]]; }
  var lastApi = null;
  function render(tab, api) {
    lastApi = api; var p = String(tab).split(':');
    switch (p[0]) {
      case 'activities': return vActivities(api);
      case 'arcs': return vArcs(api);
      case 'arc': return vArc(api, p[1]);
      case 'places': return vPlaces(api);
      case 'place': return vPlace(api, p[1]);
      case 'journey': return vJourney(api);
      case 'archetypes': return vArchetypes(api);
      case 'profile': return vProfile(api);
    }
    return '';
  }
  function commit() { if (window.ARC01App) { window.ARC01App.persist(); window.ARC01App.render(); } }
  function uid() { return 'act_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'ax-name') form.name = e.target.value; });
  document.addEventListener('change', function (e) { if (e.target && e.target.id === 'ax-catsel') form.cat = e.target.value; });
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-ax-sit],[data-ax-cat],[data-ax-addcustom],[data-ax-archive],[data-ax-restore],[data-ax-accept],[data-ax-refuse],[data-ax-pseudo]');
    if (!el || !window.ARC01App) return;
    var st = window.ARC01App.getState(), a = A1(st), d = el.dataset;
    if (d.axSit) { var i = a.situation.indexOf(d.axSit); if (i >= 0) a.situation.splice(i, 1); else a.situation.push(d.axSit); return commit(); }
    if (d.axCat) {
      var ex = a.activities.filter(function (x) { return !x.custom && x.category === d.axCat; })[0];
      if (ex) ex.status = ex.status === 'archived' ? 'active' : 'archived';   // jamais supprimée : archivée, historique conservé
      else a.activities.push({ id: uid(), category: d.axCat, custom: false, status: 'active', createdAt: Date.now() });
      return commit();
    }
    if (d.axAddcustom) {
      var nm = (form.name || '').trim().slice(0, 40); if (!nm) { var inp = document.getElementById('ax-name'); if (inp) inp.focus(); return; }
      a.activities.push({ id: uid(), category: CATS[form.cat] ? form.cat : 'other', custom: true, name: nm, status: 'active', createdAt: Date.now() });
      form = { name: '', cat: 'other' }; return commit();
    }
    if (d.axArchive || d.axRestore) { var id = d.axArchive || d.axRestore; a.activities.forEach(function (x) { if (x.id === id) x.status = d.axArchive ? 'archived' : 'active'; }); return commit(); }
    if (d.axRefuse) { a.dismissed[d.axRefuse] = Date.now(); return commit(); }
    if (d.axAccept) {
      if (a.accepted[d.axAccept]) return;                    // anti double-clic
      var k = d.axAccept.split(':'), act = a.activities.filter(function (x) { return x.id === k[0]; })[0]; if (!act || !lastApi) return;
      var c = catOf(act), q = c.q[+k[1]]; if (!q || !c.ev) return;
      var now = new Date(), startMin = Math.min(21 * 60, (now.getHours() + 1) * 60), l = L(st);
      var title = (l === 'fr' ? q[0] : q[1]) + (act.custom ? ' — ' + act.name : '');
      lastApi.saveCalEvent({ category: c.ev, title: title, date: todayISO(), startTime: hhmm(startMin), endTime: hhmm(startMin + q[2]), allDay: false, notes: '', statId: c.area, isImportant: false });
      var evs = lastApi.calEvents(), ev = evs[evs.length - 1]; if (ev) { ev.arc01Activity = act.id; }
      a.accepted[d.axAccept] = Date.now(); return commit();
    }
    if (d.axPseudo) {
      var v = ((document.getElementById('pf-name') || {}).value || '').trim().slice(0, 32);
      if (!st.contract) return; st.contract.name = v; pseudoMsg = TX[L(st)].saved; commit(); setTimeout(function () { pseudoMsg = ''; }, 2500); return;
    }
  });
  window.ARC01Views = { can: can, render: render, CATS: CATS, CAT_ORDER: CAT_ORDER, FAM: FAM, ARC_OF: ARC_OF, stageStatus: stageStatus, img: img };
})();
