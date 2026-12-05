
window.GUIDE_ORDER = ['wise', 'strict', 'cold', 'supportive'];
window.GUIDES = {
wise: {
id: 'wise', accent: '#9db8d6',
nameKey: 'guide_wise_name', philoKey: 'guide_wise_philo',
descKey: 'guide_wise_desc', sigKey: 'guide_wise_sig',
dialogueStyle: 'reflective',
briefKeys: ['guide_wise_b1', 'guide_wise_b2', 'guide_wise_b3', 'guide_wise_b4']
},
strict: {
id: 'strict', accent: '#b8555a',
nameKey: 'guide_strict_name', philoKey: 'guide_strict_philo',
descKey: 'guide_strict_desc', sigKey: 'guide_strict_sig',
dialogueStyle: 'demanding',
briefKeys: ['guide_strict_b1', 'guide_strict_b2', 'guide_strict_b3', 'guide_strict_b4']
},
cold: {
id: 'cold', accent: '#6f9bd0',
nameKey: 'guide_cold_name', philoKey: 'guide_cold_philo',
descKey: 'guide_cold_desc', sigKey: 'guide_cold_sig',
dialogueStyle: 'objective',
briefKeys: ['guide_cold_b1', 'guide_cold_b2', 'guide_cold_b3', 'guide_cold_b4']
},
supportive: {
id: 'supportive', accent: '#cbb487',
nameKey: 'guide_supportive_name', philoKey: 'guide_supportive_philo',
descKey: 'guide_supportive_desc', sigKey: 'guide_supportive_sig',
dialogueStyle: 'encouraging',
briefKeys: ['guide_supportive_b1', 'guide_supportive_b2', 'guide_supportive_b3', 'guide_supportive_b4']
}
};
window.guideAssets = (function () {
var m = {};
window.GUIDE_ORDER.forEach(function (g) { m[g] = 'assets/img/guides/' + g + '-E.jpg'; });
return m;
})();
window.guideAsset = function (id) { return window.guideAssets[id] || ''; };
