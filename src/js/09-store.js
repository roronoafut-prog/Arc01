
window.Store = (function () {
var KEY = 'winterArc.v3';
function fresh() {
var lang = 'en';
try {
var nl = (navigator.language || 'en').slice(0, 2);
if (window.I18N && window.I18N[nl]) lang = nl;
} catch (e) {}
return {
version: 3,
lang: lang,
onboarding: { step: 0, complete: false, resume: 0 },
faith: { enabled: null, framework: null },
contract: { name: '', startDate: null, endDate: null, accepted: false, signed: false, signedAt: null },
character: { appearance: null, path: null, rank: 'E', characterAsset: null, characterEvolution: null },
draft: { faith: null, path: null, gender: null, guide: null, arcName: '', currency: '€', stats: [] },
guide: { id: null, briefedAt: null, introSeen: false, bond: 0, bondSeen: false },
progress: { xp: 0, level: 1, rank: 'E', rankSeen: 'E', arcIntegrity: 4, stats: {}, seriousNeglectEvents: 0, guideStrikes: 0 },
game: { introStep: 0, introDone: false, tab: 'today', dayOneSeen: false, journal: [], pending: null },
arcStartedAt: null,
arcStatus: 'active', arcEndedAt: null, arcEndReason: null,
checkins: {},
neglect: { events: [], firstExplanationSeen: false },
guideRelationships: {},
journal: { entries: {} },
journalDevDay: null,
health: { daily: {}, meals: [], care: [] },
markets: { profile: null, tradingEntries: [], learningEntries: [] },
visionBoard: { items: [] },
prefs: { reducedMotion: false },
calEvents: [],
arcAreas: [],
goals: [],
habits: [],
schedules: [],
arc: null,
stats: {}, quests: [], questProgress: {},
rewards: [], finalReward: null, coinTransactions: [],
arcIntegrity: null, guideBond: null,
weeklyReviews: [], history: [], pastArcs: []
};
}
function load() {
try {
var raw = localStorage.getItem(KEY);
if (!raw) return fresh();
var d = Object.assign(fresh(), JSON.parse(raw));
if (!d.onboarding) d.onboarding = fresh().onboarding;
return d;
} catch (e) { return fresh(); }
}
function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
function reset() { try { localStorage.removeItem(KEY); } catch (e) {} return fresh(); }
return { KEY: KEY, fresh: fresh, load: load, save: save, reset: reset };
})();
