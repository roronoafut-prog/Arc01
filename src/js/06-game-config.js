
window.GAME_CONFIG = {
ranks: [
{ id: 'E', nameKey: 'rank_E', xp: 0 },
{ id: 'D', nameKey: 'rank_D', xp: 500 },
{ id: 'C', nameKey: 'rank_C', xp: 1500 },
{ id: 'B', nameKey: 'rank_B', xp: 3500 },
{ id: 'S', nameKey: 'rank_S', xp: 7000 }
],
startRank: 'E',
xpPerAction: 25,
bondPerAction: 1,
statPerAction: 1,
initialLevel: 1,
xpBase: 100, xpStep: 25,
actionsPerStatLevel: 10,
growthXpTiers: [[30, 5], [90, 10], [180, 15]], growthXpMax: 25,
rankTiers: [
{ id: 'E', minLevel: 1 }, { id: 'D', minLevel: 5 }, { id: 'C', minLevel: 10 },
{ id: 'B', minLevel: 18 }, { id: 'S', minLevel: 28 }
],
integrityCrystals: 4,
voluntaryMissesPerNeglect: 3,
neglectWindowDays: 7,
seriousNeglectPerStrike: 3,
maxStrikes: 4,
startXP: 0,
bondStart: 0,
bondMax: 100,
bondEvents: {
actionCompleted: 0,
importantCommitmentCompleted: 0,
voluntaryNeglect: 0,
weeklyReviewCompleted: 0
},
substanceCategories: ['nicotine', 'alcohol', 'drugs']
};
window.RANK_ORDER = window.GAME_CONFIG.ranks.map(function (r) { return r.id; });
