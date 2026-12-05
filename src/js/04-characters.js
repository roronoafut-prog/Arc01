
window.APPEARANCES = ['female', 'male'];
window.PATH_ORDER = ['hunter', 'strategist', 'ascendant', 'rebel'];
window.PATHS = {
hunter:     { id: 'hunter',     accent: '#c76b6b', nameKey: 'path_hunter_name',     identKey: 'path_hunter_ident',     descKey: 'path_hunter_desc', verbKey: 'path_hunter_verb',     quoteKey: 'path_hunter_quote' },
strategist: { id: 'strategist', accent: '#6f9bd0', nameKey: 'path_strategist_name', identKey: 'path_strategist_ident', descKey: 'path_strategist_desc', verbKey: 'path_strategist_verb', quoteKey: 'path_strategist_quote' },
ascendant:  { id: 'ascendant',  accent: '#a888d8', nameKey: 'path_ascendant_name',  identKey: 'path_ascendant_ident',  descKey: 'path_ascendant_desc', verbKey: 'path_ascendant_verb',  quoteKey: 'path_ascendant_quote' },
rebel:      { id: 'rebel',      accent: '#5fc4c4', nameKey: 'path_rebel_name',      identKey: 'path_rebel_ident',      descKey: 'path_rebel_desc', verbKey: 'path_rebel_verb',      quoteKey: 'path_rebel_quote' }
};
window.RANKS = ['E', 'D', 'C', 'B', 'S'];
window.RANK_FALLBACK = 'E';
window.characterAssets = (function () {
var m = {};
window.PATH_ORDER.forEach(function (p) {
m[p] = {};
window.APPEARANCES.forEach(function (a) {
m[p][a] = { E: 'assets/img/characters/' + p + '-' + a + '-E.jpg', D: '', C: '', B: '', S: '' };
});
});
return m;
})();
window.characterAsset = function (path, appearance, rank) {
var byApp = window.characterAssets[path] && window.characterAssets[path][appearance];
if (!byApp) return '';
return byApp[rank || window.RANK_FALLBACK] || byApp[window.RANK_FALLBACK] || '';
};
