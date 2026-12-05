
/* ARC01 — résolveur d'illustrations de personnage (Phase 6). Chargé après 12-assets-characters.js.
   Choisit l'image selon : apparence (male/female), archétype (Voie), contexte, rang.
   Visuel uniquement : Voie, stats, quêtes, XP et règles inchangées.
   Repli TOUJOURS dans la même apparence ; dernier recours = illustration d'origine de la même apparence.
   Les illustrations d'origine restent dans window.WA_LEGACY_CHARACTER_ASSETS. */
(function () {
  var R = window.ARC01_ASSETS, C = window.characterAssets;
  if (!R || !C) return;
  window.WA_LEGACY_CHARACTER_ASSETS = JSON.parse(JSON.stringify(C));
  /* Étapes visuelles calées sur les rangs EXISTANTS (aucun nouveau seuil d'XP) */
  var STAGE = { E: 'foundation', D: 'foundation', C: 'evolution', B: 'mastery', S: 'ascension' };
  var CHAINS = {
    avatar:    ['avatar', 'portrait', 'banner', 'selection'],
    hero:      ['banner', 'portrait', 'selection', 'avatar'],
    selection: ['selection', 'portrait', 'banner', 'avatar'],
    portrait:  ['portrait', 'selection', 'banner', 'avatar'],
    figure:    ['@stage', 'portrait', 'selection', 'banner', 'avatar']
  };
  function get(o) {
    o = o || {};
    var g = o.gender === 'female' ? 'female' : (o.gender === 'male' ? 'male' : null);
    var p = window.PATHS && window.PATHS[o.path] ? o.path : 'hunter';
    if (!g) return { src: '', legacy: true, missing: true };
    var set = R.characters[g] && R.characters[g][p], chain = CHAINS[o.context] || CHAINS.portrait;
    for (var i = 0; set && i < chain.length; i++) {
      var k = chain[i] === '@stage' ? STAGE[o.rank || 'E'] : chain[i];
      if (k && set[k]) return { src: set[k], format: k, gender: g, path: p };
    }
    var leg = window.WA_LEGACY_CHARACTER_ASSETS[p] && window.WA_LEGACY_CHARACTER_ASSETS[p][g];
    return { src: (leg && leg.E) || '', legacy: true, gender: g, path: p };
  }
  window.ARC01Art = { get: get, STAGE: STAGE };
  /* Les écrans existants (onboarding Voie, Progression, passage de rang) lisent characterAsset(p, g, 'E') :
     on y place l'illustration « figure » de chaque apparence, sans toucher aux autres données. */
  window.PATH_ORDER.forEach(function (p) {
    ['male', 'female'].forEach(function (g) {
      var r = get({ gender: g, path: p, context: 'figure', rank: 'E' });
      if (!r.legacy && C[p] && C[p][g]) C[p][g].E = r.src;
    });
  });
  if (window.ARC01App) window.ARC01App.render();
})();
