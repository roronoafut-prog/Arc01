
window.AREAS_ORDER = ['physical', 'health', 'intellect', 'career', 'creativity', 'spiritual'];
window.AREAS = {
physical:   { id: 'physical',   nameKey: 'area_physical',   descKey: 'area_physical_d',   accent: '#7fa8d0', icon: 'physical' },
health:     { id: 'health',     nameKey: 'area_health',     descKey: 'area_health_d',     accent: '#79b6bf', icon: 'health' },
intellect:  { id: 'intellect',  nameKey: 'area_intellect',  descKey: 'area_intellect_d',  accent: '#9a9ed6', icon: 'intellect' },
career:     { id: 'career',     nameKey: 'area_career',     descKey: 'area_career_d',     accent: '#c9b98a', icon: 'career' },
creativity: { id: 'creativity', nameKey: 'area_creativity', descKey: 'area_creativity_d', accent: '#b592c9', icon: 'creativity' },
spiritual:  { id: 'spiritual',  nameKey: 'area_spiritual',  descKey: 'area_spiritual_d',  accent: '#bcd4ec', icon: 'spiritual' }
};
window.FREQ_OPTS = [1, 2, 3, 4, '5+'];
window.DURATION_OPTS = [15, 30, 45, '60+'];
window.PRAYERS_ORDER = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
window.AREA_INTENTIONS = {
physical: [
{ id: 'build_muscle',     labelKey: 'g_build_muscle',     nameKey: 'gn_strength',   descMode: 'freq',    trackingType: 'sessions' },
{ id: 'lose_fat',         labelKey: 'g_lose_fat',         nameKey: 'gn_fatloss',    descMode: 'freq',    trackingType: 'sessions' },
{ id: 'endurance',        labelKey: 'g_endurance',        nameKey: 'gn_endurance',  descMode: 'freq',    trackingType: 'sessions' },
{ id: 'train_consistent', labelKey: 'g_train_consistent', nameKey: 'gn_gym',        descMode: 'freqdur', trackingType: 'sessions' },
{ id: 'mobility',         labelKey: 'g_mobility',         nameKey: 'gn_mobility',   descMode: 'freq',    trackingType: 'sessions' }
],
health: [
{ id: 'balanced_meals',   labelKey: 'g_balanced_meals',   nameKey: 'gn_meals',      descMode: 'daily',   trackingType: 'daily' },
{ id: 'protein',          labelKey: 'g_protein',          nameKey: 'gn_protein',    descMode: 'qty', period: 'day', unit: 'g',     trackingType: 'quantity', qtyOptions: [90, 120, 150] },
{ id: 'hydration',        labelKey: 'g_hydration',        nameKey: 'gn_hydration',  descMode: 'qty', period: 'day', unit: 'L',     trackingType: 'quantity', qtyOptions: [1.5, 2, 2.5, 3] },
{ id: 'sleep_time',       labelKey: 'g_sleep_time',       nameKey: 'gn_sleep',      descMode: 'qty', period: 'day', unit: 'h',     trackingType: 'quantity', qtyOptions: [7, 8, 9] },
{ id: 'wake_time',        labelKey: 'g_wake_time',        nameKey: 'gn_wake',       descMode: 'daily',   trackingType: 'daily' },
{ id: 'screen_limit',     labelKey: 'g_screen_limit',     nameKey: 'gn_screen',     descMode: 'qty', period: 'day', unit: 'h',     trackingType: 'quantity', qtyOptions: [1, 2, 3] }
],
intellect: [
{ id: 'study_hours',      labelKey: 'g_study_hours',      nameKey: 'gn_study',      descMode: 'qty', period: 'week', unit: 'h',    trackingType: 'hours', qtyOptions: [3, 5, 8, 10] },
{ id: 'read_pages',       labelKey: 'g_read_pages',       nameKey: 'gn_reading',    descMode: 'qty', period: 'day',  unit: 'pages', trackingType: 'pages', qtyOptions: [10, 20, 30] },
{ id: 'study_subject',    labelKey: 'g_study_subject',    nameKey: 'gn_subject',    descMode: 'freq',   trackingType: 'sessions' },
{ id: 'finish_project',   labelKey: 'g_finish_project',   nameKey: 'gn_project',    descMode: 'deadline', trackingType: 'milestone' }
],
career: [
{ id: 'applications',     labelKey: 'g_applications',     nameKey: 'gn_apps',       descMode: 'qty', period: 'week', unit: 'apps', trackingType: 'counter', qtyOptions: [3, 5, 10] },
{ id: 'project_milestone',labelKey: 'g_project_milestone',nameKey: 'gn_milestone',  descMode: 'deadline', trackingType: 'milestone' },
{ id: 'business_actions', labelKey: 'g_business_actions', nameKey: 'gn_business',    descMode: 'freq',   trackingType: 'sessions' },
{ id: 'save_amount',      labelKey: 'g_save_amount',      nameKey: 'gn_saving',     descMode: 'qty', period: 'month', unit: 'cur', trackingType: 'quantity', qtyOptions: [100, 200, 500] },
{ id: 'spending_target',  labelKey: 'g_spending_target',  nameKey: 'gn_spending',   descMode: 'qty', period: 'month', unit: 'cur', trackingType: 'quantity', qtyOptions: [200, 400, 600] },
{ id: 'portfolio_work',   labelKey: 'g_portfolio_work',   nameKey: 'gn_portfolio',  descMode: 'freq',   trackingType: 'sessions' }
],
creativity: [
{ id: 'practice_minutes', labelKey: 'g_practice_minutes', nameKey: 'gn_practice',   descMode: 'qty', period: 'day',  unit: 'min',    trackingType: 'minutes', qtyOptions: [15, 30, 45] },
{ id: 'create_times',     labelKey: 'g_create_times',     nameKey: 'gn_create',     descMode: 'freq',   trackingType: 'sessions' },
{ id: 'publish_pieces',   labelKey: 'g_publish_pieces',   nameKey: 'gn_publish',    descMode: 'qty', period: 'week', unit: 'pieces',  trackingType: 'counter', qtyOptions: [1, 2, 3] },
{ id: 'complete_lessons', labelKey: 'g_complete_lessons', nameKey: 'gn_lessons',    descMode: 'qty', period: 'week', unit: 'lessons', trackingType: 'counter', qtyOptions: [2, 3, 5] },
{ id: 'reach_milestone',  labelKey: 'g_reach_milestone',  nameKey: 'gn_cmilestone', descMode: 'deadline', trackingType: 'milestone' }
]
};
window.spiritualIntentions = function (faith) {
var fw = faith && faith.enabled ? faith.framework : null;
if (fw === 'islamic') return [
{ id: 'prayer',    labelKey: 'g_prayer',    nameKey: 'gn_prayers',   descMode: 'prayers', period: 'day', unit: 'prayers', prayerKeys: window.PRAYERS_ORDER.slice(), trackingType: 'counter' },
{ id: 'quran',     labelKey: 'g_quran',     nameKey: 'gn_quran',     descMode: 'qty', period: 'day', unit: 'pages', trackingType: 'pages', qtyOptions: [1, 2, 5] },
{ id: 'dhikr',     labelKey: 'g_dhikr',     nameKey: 'gn_dhikr',     descMode: 'daily', trackingType: 'daily' },
{ id: 'islamic_learning', labelKey: 'g_islamic_learning', nameKey: 'gn_ilearn', descMode: 'freq', trackingType: 'sessions' }
];
if (fw === 'christian') return [
{ id: 'prayer',    labelKey: 'g_prayer',    nameKey: 'gn_prayers',   descMode: 'prayers', period: 'day', unit: 'prayers', prayerKeys: window.PRAYERS_ORDER.slice(), trackingType: 'counter' },
{ id: 'bible',     labelKey: 'g_bible',     nameKey: 'gn_bible',     descMode: 'qty', period: 'day', unit: 'pages', trackingType: 'pages', qtyOptions: [1, 2, 5] },
{ id: 'church',    labelKey: 'g_church',    nameKey: 'gn_church',    descMode: 'freq', trackingType: 'sessions' },
{ id: 'christian_study', labelKey: 'g_christian_study', nameKey: 'gn_cstudy', descMode: 'freq', trackingType: 'sessions' }
];
return [
{ id: 'reflection', labelKey: 'g_reflection', nameKey: 'gn_reflection', descMode: 'daily', trackingType: 'daily' },
{ id: 'gratitude',  labelKey: 'g_gratitude',  nameKey: 'gn_gratitude',  descMode: 'daily', trackingType: 'daily' },
{ id: 'meditation', labelKey: 'g_meditation', nameKey: 'gn_meditation', descMode: 'qty', period: 'day', unit: 'min', trackingType: 'minutes', qtyOptions: [5, 10, 20] }
];
};
window.intentionsFor = function (areaId, faith) {
var base = areaId === 'spiritual' ? window.spiritualIntentions(faith) : (window.AREA_INTENTIONS[areaId] || []);
return base.concat([{ id: 'custom', labelKey: 'g_custom', nameKey: '', descMode: 'custom', trackingType: 'checkbox' }]);
};
window.HABITS_ORDER = ['nicotine', 'alcohol', 'sugar', 'social_media', 'screen_time', 'adult_content', 'unhelpful_ent', 'late_scroll'];
window.HABITS = {
nicotine:      { id: 'nicotine',      labelKey: 'h_nicotine',   integrityExempt: true },
alcohol:       { id: 'alcohol',       labelKey: 'h_alcohol',    integrityExempt: true },
sugar:         { id: 'sugar',         labelKey: 'h_sugar',      integrityExempt: false },
social_media:  { id: 'social_media',  labelKey: 'h_social',     integrityExempt: false },
screen_time:   { id: 'screen_time',   labelKey: 'h_screen',     integrityExempt: false },
adult_content: { id: 'adult_content', labelKey: 'h_adult',      integrityExempt: false },
unhelpful_ent: { id: 'unhelpful_ent', labelKey: 'h_unhelpful',  integrityExempt: false },
late_scroll:   { id: 'late_scroll',   labelKey: 'h_latescroll', integrityExempt: false }
};
