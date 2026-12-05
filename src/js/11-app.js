
(function () {
'use strict';
var state = Store.load();
function persist() { Store.save(state); }
(function migrateGoals() {
if (!state.goals || !state.goals.length) return;
var lut = {};
function idxIntentions(areaId, list) {
(list || []).forEach(function (it) {
if (!it.nameKey) return;
['en', 'fr', 'nl'].forEach(function (L) {
var lbl = (window.I18N[L] && window.I18N[L][it.nameKey]) || '';
if (lbl) lut[lbl.toLowerCase()] = { templateId: it.id, nameKey: it.nameKey, areaId: areaId };
});
});
}
(window.AREAS_ORDER || []).forEach(function (aid) {
if (aid === 'spiritual') {
['islamic', 'christian', null].forEach(function (fw) { idxIntentions('spiritual', window.spiritualIntentions({ enabled: !!fw, framework: fw })); });
} else idxIntentions(aid, window.AREA_INTENTIONS[aid]);
});
['en', 'fr', 'nl'].forEach(function (L) {
var old = window.I18N[L] && window.I18N[L].gn_prayer;
if (old) lut[old.toLowerCase()] = { templateId: 'prayer', nameKey: 'gn_prayers', areaId: 'spiritual' };
});
var changed = false;
state.goals.forEach(function (g) {
if (!g.templateId) {
var hit = g.name ? lut[String(g.name).toLowerCase()] : null;
if (hit) { g.templateId = hit.templateId; g.nameKey = g.nameKey || hit.nameKey; if (!g.areaId) g.areaId = hit.areaId; g.customName = g.customName || ''; }
else { g.templateId = 'custom'; g.customName = g.customName || g.name || ''; g.nameKey = ''; }
changed = true;
}
});
state.goals.forEach(function (g) {
if (g.templateId === 'prayer' && !(g.prayers && g.prayers.length)) {
var n = Math.max(1, Math.min(5, parseInt(g.targetValue, 10) || 1));
g.prayers = (window.PRAYERS_ORDER || ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']).slice(0, n);
g.targetValue = g.prayers.length; changed = true;
}
});
var seen = {}, out = [];
state.goals.forEach(function (g) {
var key = [g.areaId, g.templateId, g.customName || '', g.frequency || '', g.duration || '', g.targetValue || '', g.deadline || ''].join('|');
if (seen[key]) { changed = true; return; }
seen[key] = 1; out.push(g);
});
state.goals = out;
if (changed) persist();
})();
(function initLanding() {
if (!state.onboarding) state.onboarding = Store.fresh().onboarding;
var saved = state.onboarding.step || 0;
if (saved > 0) state.onboarding.resume = saved;
state.onboarding.step = 0;
persist();
})();
function esc(s) {
return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
});
}
function reducedMotion() {
if (state && state.prefs && state.prefs.reducedMotion) return true;   // préférence manuelle (override sûr)
return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
function T(key) { return t(key, state.lang || 'en'); }        // onboarding (langue choisie)
/* ---------------- navigation : étapes + chapitres ---------------- */
var CHAPTERS = [
{ key: 'welcome', label: 'ch_welcome' },
{ key: 'identity', label: 'ch_identity' },
{ key: 'arc', label: 'ch_arc' },
{ key: 'build', label: 'ch_build' },
{ key: 'commitment', label: 'ch_commitment' },
{ key: 'begin', label: 'ch_begin' }
];
var STEPS = [
{ id: 'landing', chapter: 'welcome', hero: true },
{ id: 'language', chapter: 'welcome' },
{ id: 'howItWorks', chapter: 'welcome' },
{ id: 'contract', chapter: 'welcome' },
{ id: 'faith', chapter: 'welcome' },
{ id: 'character', chapter: 'identity' },
{ id: 'path', chapter: 'identity' },
{ id: 'guide', chapter: 'identity' },
{ id: 'guideBriefing', chapter: 'identity' },
{ id: 'guideIntro', chapter: 'identity' },
{ id: 'goalsIntro', chapter: 'build' },
{ id: 'areas', chapter: 'build' },
{ id: 'goalBuilder', chapter: 'build' },
{ id: 'guideBond', chapter: 'build' },
{ id: 'habits', chapter: 'build' },
{ id: 'buildSummary', chapter: 'build' },
{ id: 'scheduleIntro', chapter: 'begin' },
{ id: 'timeBlockExplain', chapter: 'begin' },
{ id: 'scheduleGoals', chapter: 'begin' },
{ id: 'arcCalendar', chapter: 'begin' },
{ id: 'scheduleFinal', chapter: 'begin' },
{ id: 'createArc', chapter: 'arc' },
{ id: 'chooseStats', chapter: 'build' },
{ id: 'buildQuests', chapter: 'build' },
{ id: 'consequences', chapter: 'commitment' },
{ id: 'finalReward', chapter: 'commitment' },
{ id: 'yourBuild', chapter: 'begin' },
{ id: 'beginArc', chapter: 'begin' }
];
function stepObj() { return STEPS[state.onboarding.step] || STEPS[0]; }
function chapterIndex(key) { for (var i = 0; i < CHAPTERS.length; i++) if (CHAPTERS[i].key === key) return i; return 0; }
function go(delta) {
var n = state.onboarding.step + delta;
if (n < 0) n = 0; if (n >= STEPS.length) n = STEPS.length - 1;
contractView = 'form';                 // toute navigation vers le Contrat montre le formulaire
giStep = 0;                            // le tutoriel Guide redémarre au 1er beat à chaque entrée
gb = null;                             // le Goal Builder redémarre proprement à chaque entrée
gsIdx = 0; gsDraft = null;             // planification : repart au 1er objectif
calSel = null; adResched = false; calDay = null; calAnchor = null;  // calendrier : état transitoire
qSel = null; qDel = null;              // feuilles de gestion des Quêtes fermées
state.onboarding.step = n; persist(); render();
try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
}
/* ---------------- Titre WINTER ARC : SVG glace (texte réel accessible) ---------------- */
function iceTitleSVG() {
var icicles = [[212, 30], [300, 20], [398, 40], [470, 24], [548, 34], [772, 26], [858, 44], [946, 22], [1010, 30]]
.map(function (p) {
var x = p[0], y = 228, len = p[1];
return '<path d="M' + (x - 5) + ',' + y + ' Q' + x + ',' + (y + 3) + ' ' + (x + 5) + ',' + y +
' L' + x + ',' + (y + len) + ' Z" fill="url(#gIcicle)" filter="url(#fIceGlow)"/>' +
'<circle cx="' + (x - 1) + '" cy="' + (y + 3) + '" r="1.4" fill="#ffffff" opacity=".85"/>';
}).join('');
var cracks = '<g clip-path="url(#waClip)" opacity=".5">' +
'<path d="M250,120 L275,150 L262,175 L288,205" stroke="rgba(120,150,185,.7)" stroke-width="1.1" fill="none"/>' +
'<path d="M251,121 L276,151" stroke="rgba(255,255,255,.7)" stroke-width=".7" fill="none"/>' +
'<path d="M540,110 L520,140 L534,168" stroke="rgba(120,150,185,.6)" stroke-width="1" fill="none"/>' +
'<path d="M820,118 L842,150 L830,182 L852,206" stroke="rgba(120,150,185,.65)" stroke-width="1.1" fill="none"/>' +
'<path d="M821,119 L843,151" stroke="rgba(255,255,255,.65)" stroke-width=".7" fill="none"/>' +
'<path d="M960,124 L945,152" stroke="rgba(120,150,185,.6)" stroke-width="1" fill="none"/></g>';
return '<svg class="wa-ice" viewBox="0 0 1200 300" role="img" aria-label="Winter Arc" xmlns="http://www.w3.org/2000/svg">' +
'<title>Winter Arc</title>' +
'<defs>' +
'<linearGradient id="gIce" x1="0" y1="0" x2="0" y2="1">' +
'<stop offset="0" stop-color="#ffffff"/><stop offset=".22" stop-color="#f2f8ff"/>' +
'<stop offset=".5" stop-color="#d5e3f2"/><stop offset=".72" stop-color="#aec2d8"/>' +
'<stop offset=".9" stop-color="#cfddec"/><stop offset="1" stop-color="#eef5fd"/></linearGradient>' +
'<linearGradient id="gIcicle" x1="0" y1="0" x2="0" y2="1">' +
'<stop offset="0" stop-color="#ffffff" stop-opacity=".95"/>' +
'<stop offset=".5" stop-color="#dceaf6" stop-opacity=".75"/>' +
'<stop offset="1" stop-color="#bcd2e6" stop-opacity=".12"/></linearGradient>' +
'<linearGradient id="gFrostTop" x1="0" y1="0" x2="0" y2="1">' +
'<stop offset="0" stop-color="#ffffff" stop-opacity=".9"/>' +
'<stop offset=".4" stop-color="#ffffff" stop-opacity="0"/></linearGradient>' +
'<filter id="fRough" x="-8%" y="-25%" width="116%" height="165%">' +
'<feTurbulence type="fractalNoise" baseFrequency="0.016 0.021" numOctaves="2" seed="6" result="n"/>' +
'<feDisplacementMap in="SourceGraphic" in2="n" scale="4.5" xChannelSelector="R" yChannelSelector="G"/></filter>' +
'<filter id="fFrost"><feTurbulence type="fractalNoise" baseFrequency="0.05 0.07" numOctaves="3" seed="9" result="n"/>' +
'<feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.7 0.7 0.7 0 -0.28"/></filter>' +
'<filter id="fSparkle"><feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="4" result="n"/>' +
'<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 11 -9.3" result="a"/>' +
'<feFlood flood-color="#ffffff" result="w"/><feComposite in="w" in2="a" operator="in"/></filter>' +
'<filter id="fGlow"><feGaussianBlur stdDeviation="7"/></filter>' +
'<filter id="fIceGlow" x="-60%" y="-20%" width="220%" height="160%"><feGaussianBlur stdDeviation="1.1"/></filter>' +
'<text id="waText" x="600" y="212" text-anchor="middle" font-family="\'Cormorant Garamond\',Georgia,serif" ' +
'font-weight="700" font-size="150" letter-spacing="6">WINTER ARC</text>' +
'<clipPath id="waClip"><use href="#waText"/></clipPath>' +
'</defs>' +
'<use href="#waText" fill="#cfe0f2" filter="url(#fGlow)" opacity=".45"/>' +
'<g>' + icicles + '</g>' +
'<use href="#waText" fill="url(#gIce)" filter="url(#fRough)" stroke="rgba(205,225,246,.4)" stroke-width="1"/>' +
'<g clip-path="url(#waClip)"><rect x="0" y="70" width="1200" height="150" fill="url(#gFrostTop)"/></g>' +
'<g clip-path="url(#waClip)" style="mix-blend-mode:soft-light"><rect x="0" y="0" width="1200" height="300" filter="url(#fFrost)" opacity=".55"/></g>' +
cracks +
'<g clip-path="url(#waClip)" style="mix-blend-mode:screen"><rect x="0" y="0" width="1200" height="300" filter="url(#fSparkle)"/></g>' +
'</svg>';
}
/* ---------------- helpers d'écran ---------------- */
function head(kick, title, sub) {
return '<div class="center fadein"><div class="kicker">' + esc(T(kick)) + '</div>' +
'<h1 class="title">' + esc(T(title)) + '</h1>' +
'<div class="subtitle">' + esc(T(sub)) + '</div><div class="divider"></div></div>';
}
function navRow(canContinue) {
var ok = canContinue !== false;
return '<div class="btnrow" style="max-width:440px;margin:24px auto 0">' +
'<button class="btn ghost back" data-nav="-1">\u2190 ' + esc(T('nav_back')) + '</button>' +
'<button class="btn" data-nav="1"' + (ok ? '' : ' disabled') + '>' + esc(T('nav_continue')) + ' <span class="arrow">\u2192</span></button></div>';
}
function selMark() {
return '<span class="sel-mark"><svg viewBox="0 0 24 24" aria-hidden="true">' +
'<path class="s" d="M12 0.6l2.5 8 8 2.5-8 2.5-2.5 8-2.5-8-8-2.5 8-2.5z"/>' +
'<path class="c" d="M8.7 11.9l2.2 2.2 4.6-4.8"/></svg></span>';
}
function renderStepper(active) {
var ai = chapterIndex(active);
return '<nav class="chapters fadein">' + CHAPTERS.map(function (c, i) {
var cls = i < ai ? 'done' : i === ai ? 'active' : '';
return '<div class="seg ' + cls + '"><div class="node"></div><div class="lbl">' + esc(T(c.label)) + '</div></div>';
}).join('') + '</nav>' +
'<div class="chapter-current fadein"><b>' + esc(T(CHAPTERS[ai].label)) + '</b> \u00B7 ' + (ai + 1) + '/' + CHAPTERS.length + '</div>';
}
function screenLanding() {
var resumeStep = (state.onboarding.resume || 0);
var hasProgress = resumeStep > 0 || !!(state.draft && state.draft.path);
var taglines = window.LANDING_TAGLINES || [t('tagline', 'en')];
var cycle = '<div class="taglinecycle fadein d2">' +
taglines.map(function (x, i) {
return '<span class="heroline tl' + (i === 0 ? ' on' : '') + '"' + (i ? ' aria-hidden="true"' : '') + '>' + x + '</span>';
}).join('') + '</div>';
return (window.ARC01UI ? window.ARC01UI.landingArt() : '') + '<div class="hero">' +
'<h1 class="big arc01-logo fadein d1" aria-label="ARC01"><svg class="arc01-mark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d=\"M12 0L13.6 10.4L24 12L13.6 13.6L12 24L10.4 13.6L0 12L10.4 10.4Z\"/><path opacity=\".55\" d=\"M17.2 6.8L13 12L17.2 17.2L12 13L6.8 17.2L11 12L6.8 6.8L12 11Z\"/></svg><span class="arc01-word">ARC01</span></h1>' +
'<p class="arc01-slogan fadein d1">' + esc(window.ARC01 ? window.ARC01.slogan : '') + '</p>' +
cycle +
'<div class="fadein d3" style="max-width:330px;margin:30px auto 0">' +
'<button class="btn" data-action="begin">' + esc(T('land_begin')) + ' <span class="arrow">\u2192</span></button>' +
(hasProgress ? '<button class="btn ghost" style="margin-top:11px" data-action="continue">' + esc(T('land_continue')) + '</button>' : '') +
'<button class="land-restore" data-arc01-import="1">' + esc(T('land_restore')) + '</button><input type="file" id="arc01-bk-file" accept="application/json,.json" hidden><p class="arc01-msg" id="arc01-bk-msg" role="status" aria-live="polite"></p>' +
'</div>' +
'<div class="vline fadein d3"></div>' +
'<p class="quote fadein d4">' + esc(t('land_quote', 'en')) + '</p>' +
'</div>';
}
function screenLanguage() {
var langs = [['en', '\uD83C\uDDEC\uD83C\uDDE7', 'English'], ['fr', '\uD83C\uDDEB\uD83C\uDDF7', 'Fran\u00E7ais'], ['nl', '\uD83C\uDDF3\uD83C\uDDF1', 'Nederlands']];
return head('lang_kick', 'lang_title', 'lang_sub') +
'<div class="grid fadein d1" style="max-width:420px;margin:8px auto 0">' +
langs.map(function (l) {
var on = (state.lang || 'en') === l[0];
return '<div class="langpill ' + (on ? 'on' : '') + '" data-lang="' + l[0] + '" role="button" tabindex="0" aria-selected="' + on + '">' +
'<span class="flag">' + l[1] + '</span>' + l[2] + selMark() + '</div>';
}).join('') +
'</div>' + navRow();
}
function crescentSVG() {
return '<span class="fwemblem"><svg viewBox="0 0 24 24" aria-hidden="true">' +
'<path d="M15.6 3.3a9 9 0 1 0 5.1 15.4A7 7 0 0 1 15.6 3.3z" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></span>';
}
function choiceTile(kind, on, labelKey) {
return '<div class="choice ' + (on ? 'on' : '') + '" data-faithchoice="' + kind + '" role="button" tabindex="0" aria-selected="' + on + '">' +
'<span class="ctext">' + esc(T(labelKey)) + '</span>' + selMark() + '</div>';
}
function frameworkSection(fw) {
var order = window.FAITH_FRAMEWORK_ORDER || [];
var cards = order.map(function (id) {
var f = window.FAITH_FRAMEWORKS[id]; if (!f) return '';
var on = fw === id;
return '<div class="fwcard ' + (on ? 'on' : '') + '" data-fw="' + id + '" role="button" tabindex="0" aria-selected="' + on + '">' +
crescentSVG() +
'<span class="fwbody"><span class="fwname">' + esc(T(f.nameKey)) + '</span>' +
'<span class="fwdesc">' + esc(T(f.descKey)) + '</span></span>' + selMark() + '</div>';
}).join('');
return '<div class="fwsection fadein">' +
'<div class="fwtitle">' + esc(T('faith_fw_title')) + '</div>' +
cards +
'<p class="fwmore">' + esc(T('faith_fw_more')) + '</p></div>';
}
function screenFaith() {
var enabled = state.faith ? state.faith.enabled : null;
var fw = state.faith ? state.faith.framework : null;
var yesOn = enabled === true, noOn = enabled === false;
var canContinue = noOn || (yesOn && !!fw);
return '<div class="faithpanel fadein">' +
head('faith_kick', 'faith_q', 'faith_sub') +
'<div class="choices d1">' +
choiceTile('yes', yesOn, 'faith_yes') +
choiceTile('no', noOn, 'faith_no') +
'</div>' +
(yesOn ? frameworkSection(fw) : '') +
'</div>' +
navRow(canContinue);
}
function ctaRow(labelKey) {
return '<div class="btnrow" style="max-width:460px;margin:26px auto 0">' +
'<button class="btn ghost back" data-nav="-1">\u2190 ' + esc(T('nav_back')) + '</button>' +
'<button class="btn" data-nav="1">' + esc(T(labelKey)) + ' <span class="arrow">\u2192</span></button></div>';
}
function screenHowItWorks() {
var loop = [1, 2, 3, 4, 5, 6].map(function (i) { return '<span class="loopchip">' + esc(T('hiw_loop' + i)) + '</span>'; })
.join('<span class="looparrow" aria-hidden="true">\u2192</span>');
return '<div class="hiw">' +
'<div class="center fadein"><div class="kicker">' + esc(T('hiw_kick')) + '</div></div>' +
'<div class="hiw-open fadein d1"><span class="ho1">' + esc(T('hiw_open1')) + '</span><span class="ho2">' + esc(T('hiw_open2')) + '</span></div>' +
'<div class="hiw-concept fadein d2"><p>' + esc(T('hiw_c1')) + '</p><p>' + esc(T('hiw_c2')) + '</p><p>' + esc(T('hiw_c3')) + '</p></div>' +
'<div class="hiw-block fadein d2"><div class="hiw-btitle">' + esc(T('hiw_loop_title')) + '</div>' +
'<div class="loop">' + loop + '</div>' +
'<p class="hiw-guide">' + esc(T('hiw_guide')) + '</p></div>' +
'<div class="hiw-block fadein d3"><div class="hiw-btitle">' + esc(T('hiw_curr_title')) + '</div>' +
'<p class="hiw-xp">' + esc(T('hiw_xp')) + '</p><p>' + esc(T('hiw_coins')) + '</p></div>' +
'<div class="hiw-block timeline fadein d3"><div class="hiw-btitle">' + esc(T('hiw_time_title')) + '</div>' +
'<p>' + esc(T('hiw_time1')) + '</p><p class="tstrong">' + esc(T('hiw_time2')) + '</p>' +
'<p>' + esc(T('hiw_time3')) + '</p><p class="tmuted">' + esc(T('hiw_time4')) + '</p></div>' +
'</div>' + ctaRow('hiw_cta');
}
function sealSVG() {
return '<svg viewBox="0 0 64 64" aria-hidden="true">' +
'<circle cx="32" cy="32" r="27" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".7"/>' +
'<path d="M32 8l3 18 18 3-18 3-3 18-3-18-18-3 18-3z" fill="currentColor" opacity=".92"/></svg>';
}
var contractView = 'form';
function ensureContract() {
if (!state.contract) state.contract = { name: '', startDate: null, endDate: null, accepted: false, signed: false, signedAt: null };
if (!state.contract.startDate) state.contract.startDate = WinterArc.today();
state.contract.endDate = WinterArc.endDateFor(state.contract.startDate);
}
function contractValid() {
var c = state.contract;
return !!(c && c.name && c.name.trim() && WinterArc.isValidStart(c.startDate) && c.accepted);
}
function screenContract() {
ensureContract();
if (contractView === 'sealed' && state.contract.signed) return contractSealed();
var lang = state.lang || 'en';
var c = state.contract;
var days = WinterArc.daysUntilEnd(c.startDate);
var oath = [1, 2, 3, 4, 5, 6].map(function (i) { return '<li>' + esc(T('contract_l' + i)) + '</li>'; }).join('');
return '<div class="commit">' +
'<div class="center fadein"><div class="kicker">' + esc(T('commit_kick')) + '</div>' +
'<h1 class="title commit-h">' + esc(T('commit_h')) + '</h1><div class="divider"></div></div>' +
'<div class="commit-philo fadein d1"><p>' + esc(T('commit_p1')) + '</p><p>' + esc(T('commit_p2')) + '</p>' +
'<p class="soft">' + esc(T('commit_p3')) + '</p><p class="soft">' + esc(T('commit_p4')) + '</p></div>' +
'<div class="contract fadein d2" id="ct-doc">' +
'<div class="ct-seal" aria-hidden="true">' + sealSVG() + '</div>' +
'<div class="ct-title">' + esc(T('contract_title')) + '</div>' +
'<ul class="ct-oath">' + oath + '</ul>' +
'<div class="ct-form">' +
'<div class="field"><label for="ct-name">' + esc(T('ct_name_label')) + '</label>' +
'<input type="text" id="ct-name" autocomplete="name" value="' + esc(c.name || '') + '" placeholder="' + esc(T('ct_name_ph')) + '"></div>' +
'<div class="field"><label for="ct-start">' + esc(T('ct_start_label')) + '</label>' +
'<input type="date" id="ct-start" value="' + esc(c.startDate) + '" min="' + WinterArc.minStart() + '" max="' + WinterArc.maxStart() + '"></div>' +
'<div class="field locked"><label>' + esc(T('ct_end_label')) + '</label>' +
'<div class="ct-end"><span id="ct-end">' + esc(WinterArc.formatDate(c.endDate, lang)) + '</span>' +
'<span class="lock" title="' + esc(T('ct_locked')) + '" aria-label="' + esc(T('ct_locked')) + '">\uD83D\uDD12</span></div></div>' +
'<div class="ct-days"><b id="ct-days">' + days + '</b> ' + esc(T('ct_days')) + '</div>' +
'<label class="ct-check"><input type="checkbox" id="ct-check"' + (c.accepted ? ' checked' : '') + '>' +
'<span class="cbx" aria-hidden="true"></span><span>' + esc(T('ct_check')) + '</span></label>' +
'</div>' +
'</div>' +
'<div class="btnrow" style="max-width:460px;margin:24px auto 0">' +
'<button class="btn ghost back" data-nav="-1">\u2190 ' + esc(T('nav_back')) + '</button>' +
'<button class="btn ct-sign" id="ct-sign" data-action="sign"' + (contractValid() ? '' : ' disabled') + '>' +
esc(T('ct_sign')) + ' <span class="arrow">\u2192</span></button></div>';
}
function contractSealed() {
var lang = state.lang || 'en', c = state.contract;
return '<div class="commit sealed"><div class="center fadein">' +
'<div class="ct-seal big sealed-on" aria-hidden="true">' + sealSVG() + '</div>' +
'<div class="kicker">' + esc(T('ct_sealed')) + '</div>' +
'<div class="sealed-dates">' + esc(WinterArc.formatDate(c.startDate, lang)) + ' \u2014 ' + esc(WinterArc.formatDate(c.endDate, lang)) + '</div>' +
'<h1 class="title">' + esc(T('ct_begun')) + '</h1><div class="divider"></div>' +
'<div style="max-width:330px;margin:8px auto 0"><button class="btn" data-nav="1">' + esc(T('nav_continue')) + ' <span class="arrow">\u2192</span></button></div>' +
'</div></div>';
}
function updateSign() { var b = document.getElementById('ct-sign'); if (b) b.disabled = !contractValid(); }
function doSign() {
ensureContract();
if (!contractValid()) return;
var doc = document.getElementById('ct-doc');
function finish() { state.contract.signed = true; state.contract.signedAt = Date.now(); contractView = 'sealed'; persist(); render(); }
if (reducedMotion() || !doc) { finish(); return; }
doc.classList.add('sealing');
setTimeout(finish, 820);
}
function charSilhouette(path, appearance) {
var accent = (window.PATHS[path] && window.PATHS[path].accent) || 'var(--frost)';
var f = appearance === 'female';
var body = f
? '<path d="M60 30c9 0 16 8 16 18 0 7-4 12-8 15 14 3 26 13 30 27l3 20H19l3-20c4-14 16-24 30-27-4-3-8-8-8-15 0-10 7-18 16-18z"/>'
: '<path d="M60 28c10 0 17 8 17 19 0 6-3 11-7 14 16 4 28 15 32 30l2 16H16l2-16c4-15 16-26 32-30-4-3-7-8-7-14 0-11 7-19 15-19z"/>';
return '<svg class="charsil" viewBox="0 0 120 130" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' +
'<defs><radialGradient id="cs_' + path + '_' + appearance + '" cx="50%" cy="34%" r="72%">' +
'<stop offset="0" stop-color="' + accent + '" stop-opacity=".26"/>' +
'<stop offset="1" stop-color="' + accent + '" stop-opacity="0"/></radialGradient></defs>' +
'<rect x="0" y="0" width="120" height="130" fill="url(#cs_' + path + '_' + appearance + ')"/>' +
'<g fill="#0a0f18" stroke="' + accent + '" stroke-width="1.2" stroke-opacity=".55">' + body + '</g>' +
'</svg>';
}
function screenCharacter() {
var ap = state.character ? state.character.appearance : null;
var canContinue = ap === 'female' || ap === 'male';
var cards = window.APPEARANCES.map(function (a) {
var on = ap === a;
return '<button class="appcard' + (on ? ' on' : '') + '" data-appear="' + a + '" role="button" tabindex="0" aria-pressed="' + on + '">' +
'<span class="appart">' + ((window.ARC01UI && window.ARC01UI.genderArt(a)) || charSilhouette('ascendant', a)) + '</span>' +
'<span class="applabel">' + esc(T('appear_' + a)) + '</span>' + selMark() + '</button>';
}).join('');
return '<div class="idscreen">' +
'<div class="center fadein"><div class="kicker">' + esc(T('char_kick')) + '</div>' +
'<h1 class="title">' + esc(T('char_title')) + '</h1><div class="divider"></div>' +
'<p class="lead">' + esc(T('char_sub')) + '</p></div>' +
'<div class="appgrid fadein d1">' + cards + '</div>' +
'<p class="idnote fadein d2">' + esc(T('char_note')) + '</p>' +
'</div>' + navRow(canContinue);
}
var pathPreview = null;
function haloRing(rank) {
var order = window.RANKS || ['E', 'D', 'C', 'B', 'S'];
var lit = Math.max(1, order.indexOf(rank || 'E') + 1);
var N = 40, segs = '';
for (var k = 0; k < N; k++) {
var a = (k / N) * Math.PI * 2 - Math.PI / 2;
var on = (k % Math.ceil(N / 5)) === 0;
var r1 = 96, r2 = on ? 108 : 103;
var x1 = 120 + Math.cos(a) * r1, y1 = 120 + Math.sin(a) * r1;
var x2 = 120 + Math.cos(a) * r2, y2 = 120 + Math.sin(a) * r2;
segs += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) +
'" stroke="var(--accent)" stroke-width="' + (on ? 1.6 : 0.8) + '" opacity="' + (on ? .7 : .32) + '"/>';
}
var frac = lit / order.length, R = 112, C = 2 * Math.PI * R;
return '<svg class="halo-svg" viewBox="0 0 240 240" aria-hidden="true" data-rank="' + (rank || 'E') + '">' +
'<defs><radialGradient id="haloGlow" cx="50%" cy="50%" r="50%">' +
'<stop offset="55%" stop-color="var(--accent)" stop-opacity="0"/>' +
'<stop offset="86%" stop-color="var(--accent)" stop-opacity=".16"/>' +
'<stop offset="100%" stop-color="var(--accent)" stop-opacity="0"/></radialGradient></defs>' +
'<circle cx="120" cy="120" r="112" fill="url(#haloGlow)"/>' +
'<circle cx="120" cy="120" r="112" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".45"/>' +
'<circle cx="120" cy="120" r="90" fill="none" stroke="#9db8d6" stroke-width=".6" opacity=".22"/>' +
'<g class="halo-rot">' + segs + '</g>' +
'<circle cx="120" cy="120" r="112" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round"' +
' stroke-dasharray="' + (C * frac).toFixed(1) + ' ' + (C * (1 - frac)).toFixed(1) + '"' +
' transform="rotate(-90 120 120)" opacity=".9"/>' +
'</svg>';
}
function charFigure(path) {
var ap = (state.character && state.character.appearance) || 'female';
var src = window.characterAsset(path, ap, 'E');
if (src) return '<img class="charimg" src="' + src + '" alt="' + esc(T(window.PATHS[path].nameKey)) + '" draggable="false">';
return '<span class="charph">' + charSilhouette(path, ap) +
'<span class="charph-note">' + esc(T('char_art_pending')) + '</span></span>';
}
function pathInfo(path) {
var meta = window.PATHS[path];
return '<div class="pathinfo">' +
'<div class="pathname">' + esc(T(meta.nameKey)) + '</div>' +
'<div class="pathident" style="color:' + meta.accent + '">' + esc(T(meta.identKey)) + '</div>' +
'<div class="pathverb" style="color:' + meta.accent + '">' + esc(T(meta.verbKey)) + '</div>' +
'<p class="pathquote">\u201C' + esc(T(meta.quoteKey)) + '\u201D</p></div>';
}
function screenPath() {
if (pathPreview == null) pathPreview = (state.character && state.character.path) || window.PATH_ORDER[0];
var claimed = state.character && state.character.path;
var claimedThis = claimed === pathPreview;
var i = window.PATH_ORDER.indexOf(pathPreview); if (i < 0) i = 0;
var meta = window.PATHS[pathPreview];
var dots = window.PATH_ORDER.map(function (p, idx) {
return '<button class="pdot' + (idx === i ? ' on' : '') + '" data-pathdot="' + p + '" aria-label="' + esc(T(window.PATHS[p].nameKey)) + '"></button>';
}).join('');
return '<div class="idscreen pathscreen">' +
'<div class="center fadein"><div class="kicker">' + esc(T('char_kick')) + '</div>' +
'<h1 class="title">' + esc(T('path_title')) + '</h1><div class="divider"></div>' +
'<p class="lead">' + esc(T('path_intro')) + '</p>' +
'<p class="dim" style="font-size:12.5px;margin:6px auto 0;max-width:40ch">' + esc(T('path_sub')) + '</p></div>' +
'<div class="charstage fadein d1' + (claimedThis ? ' claimed' : '') + '" style="--accent:' + meta.accent + '">' +
'<button class="charnav prev" data-pathstep="-1" aria-label="\u2190">\u2039</button>' +
'<div class="charhero" id="charhero">' +
'<div class="halo">' + haloRing((state.character && state.character.rank) || 'E') + '</div>' +
'<div class="charfig">' + charFigure(pathPreview) + '</div>' +
(claimedThis ? '<span class="charmark">' + selMark() + '</span>' : '') +
'</div>' +
'<button class="charnav next" data-pathstep="1" aria-label="\u2192">\u203A</button>' +
'</div>' +
'<div class="charident fadein d2">' +
'<div class="pathname">' + esc(T(meta.nameKey)) + '</div>' +
'<div class="pathident" style="color:' + meta.accent + '">' + esc(T(meta.identKey)) + '</div>' +
'<div class="pathverb" style="color:' + meta.accent + '">' + esc(T(meta.verbKey)) + '</div>' +
'<p class="pathquote">\u201C' + esc(T(meta.quoteKey)) + '\u201D</p>' +
'</div>' +
'<div class="pdots fadein d2">' + dots + '</div>' +
'<div class="btnrow" style="max-width:460px;margin:20px auto 0">' +
'<button class="btn ghost back" data-nav="-1">\u2190 ' + esc(T('nav_back')) + '</button>' +
(claimedThis
? '<button class="btn" data-nav="1">' + esc(T('nav_continue')) + ' <span class="arrow">\u2192</span></button>'
: '<button class="btn pathclaim" data-action="claim" style="--accent:' + meta.accent + '">' + esc(T('path_claim')) + ' <span class="arrow">\u2192</span></button>') +
'</div>' +
'</div>';
}
var guidePreview = null;
function guideFigure(id) {
var src = window.guideAsset(id);
if (src) return '<img class="guideimg" src="' + src + '" alt="' + esc(T(window.GUIDES[id].nameKey)) + '" draggable="false">';
return '<span class="charph"></span>';
}
function screenGuide() {
if (guidePreview == null) guidePreview = (state.guide && state.guide.id) || window.GUIDE_ORDER[0];
var chosen = state.guide && state.guide.id;
var chosenThis = chosen === guidePreview;
var i = window.GUIDE_ORDER.indexOf(guidePreview); if (i < 0) i = 0;
var g = window.GUIDES[guidePreview];
var dots = window.GUIDE_ORDER.map(function (id, idx) {
return '<button class="pdot' + (idx === i ? ' on' : '') + '" data-guidedot="' + id + '" aria-label="' + esc(T(window.GUIDES[id].nameKey)) + '"></button>';
}).join('');
return '<div class="guidescreen" style="--accent:' + g.accent + '">' +
'<div class="guidebg" aria-hidden="true"></div>' +
'<div class="guidefig" id="guidefig">' + guideFigure(guidePreview) + '</div>' +
'<button class="charnav prev" data-guidestep="-1" aria-label="←">‹</button>' +
'<button class="charnav next" data-guidestep="1" aria-label="→">›</button>' +
'<div class="guideveil" aria-hidden="true"></div>' +
'<div class="guideui">' +
'<div class="center fadein"><div class="kicker">' + esc(T('char_kick')) + '</div>' +
'<h1 class="title">' + esc(T('guide_title')) + '</h1>' +
'<p class="guidesub">' + esc(T('guide_sub')) + '</p></div>' +
'<div class="guidemeta fadein d1">' +
'<div class="pdots">' + dots + '</div>' +
'<div class="guidename">' + esc(T(g.nameKey)) + '</div>' +
'<div class="pathident" style="color:' + g.accent + '">' + esc(T(g.philoKey)) + '</div>' +
'<p class="guidedesc">' + esc(T(g.descKey)) + '</p>' +
'<p class="guidesig">“' + esc(T(g.sigKey)) + '”</p>' +
'<div class="btnrow" style="max-width:440px;margin:16px auto 0">' +
'<button class="btn ghost back" data-nav="-1">← ' + esc(T('nav_back')) + '</button>' +
(chosenThis
? '<button class="btn" data-nav="1">' + esc(T('nav_continue')) + ' <span class="arrow">→</span></button>'
: '<button class="btn pathclaim" data-action="chooseguide" style="--accent:' + g.accent + '">' + esc(T('guide_choose')) + ' <span class="arrow">→</span></button>') +
'</div>' +
'</div>' +
'</div>' +
'</div>';
}
function screenGuideBriefing() {
var id = (state.guide && state.guide.id) || guidePreview || window.GUIDE_ORDER[0];
var g = window.GUIDES[id];
var lines = g.briefKeys.map(function (k, idx) {
return '<p class="brief-line" style="--i:' + idx + '">' + esc(T(k)) + '</p>';
}).join('');
return '<div class="guidescreen briefing" style="--accent:' + g.accent + '">' +
'<div class="guidebg" aria-hidden="true"></div>' +
'<div class="guidefig" id="guidefig">' + guideFigure(id) + '</div>' +
'<div class="guideveil strong" aria-hidden="true"></div>' +
'<div class="guideui">' +
'<div class="briefhead fadein"><div class="kicker" style="color:' + g.accent + '">' + esc(T(g.nameKey)) + '</div></div>' +
'<div class="briefbody">' + lines + '</div>' +
'<div class="btnrow" style="max-width:440px;margin:18px auto 0">' +
'<button class="btn ghost back" data-nav="-1">← ' + esc(T('nav_back')) + '</button>' +
'<button class="btn" data-nav="1">' + esc(T('guide_build')) + ' <span class="arrow">→</span></button>' +
'</div>' +
'</div>' +
'</div>';
}
var giStep = 0;
function giBeats() {
var gid = (state.guide && state.guide.id) || 'wise';
var name = (state.contract && state.contract.name && state.contract.name.trim()) || '';
var wn = esc(name);
function line(key, vis) { return { text: esc(T(key)), visual: vis || null }; }
return [
{ text: esc(T('gi_welcome').replace('{name}', name)) || T('gi_welcome'), visual: null },
line('gi_chose'),
line('gi_' + gid + '_persona'),
line('gi_loop1'),
line('gi_loop2'),
line('gi_loop3'),
line('gi_loop_xp', 'loop'),
line('gi_loop_area', 'loop'),
line('gi_loop_rank', 'loop'),
line('gi_rank1', 'ranks'),
line('gi_rank2', 'ranks'),
line('gi_acc1'),
line('gi_acc2'),
line('gi_int1', 'integrity'),
line('gi_int2', 'integrity'),
line('gi_int3', 'integrity'),
line('gi_int4', 'integrity'),
line('gi_' + gid + '_final')
];
}
function loopDiagram() {
var nodes = ['loop_action', 'loop_complete', 'loop_xp', 'loop_area', 'loop_rank', 'loop_evolve'];
return '<div class="gi-loop">' + nodes.map(function (k, i) {
return '<span class="gi-node' + (i === nodes.length - 1 ? ' evolve' : '') + '">' + esc(T(k)) + '</span>' +
(i < nodes.length - 1 ? '<span class="gi-arrow" aria-hidden="true">↓</span>' : '');
}).join('') + '</div>';
}
function ranksLine() {
var ap = (state.character && state.character.appearance) || 'female';
var path = (state.character && state.character.path) || window.PATH_ORDER[0];
var eSrc = window.characterAsset(path, ap, 'E');
return '<div class="gi-ranks">' + window.GAME_CONFIG.ranks.map(function (r, i) {
var isE = r.id === 'E';
var art = isE
? (eSrc ? '<img src="' + eSrc + '" alt="Rank E" draggable="false">' : '<span class="gi-sil"></span>')
: '<span class="gi-sil locked"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="5" y="10" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></span>';
return '<div class="gi-rank' + (isE ? ' cur' : ' locked') + '">' +
'<div class="gi-rankart">' + art + '</div>' +
'<div class="gi-rankid">' + r.id + '</div>' +
'<div class="gi-rankname">' + esc(T(r.nameKey)) + '</div></div>' +
(i < window.GAME_CONFIG.ranks.length - 1 ? '<span class="gi-rankarrow" aria-hidden="true">→</span>' : '');
}).join('') + '</div>';
}
function integrityCrystals() {
var n = window.GAME_CONFIG.integrityCrystals || 4, c = '';
for (var i = 0; i < n; i++) c += '<svg class="gi-crystal" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l7 7-7 15-7-15z" fill="var(--accent)" opacity=".9" stroke="#eaf2fc" stroke-width=".6"/></svg>';
return '<div class="gi-integrity"><div class="gi-crystals">' + c + '</div>' +
'<div class="gi-intlabel">' + esc(T('gi_integrity_label')) + '</div></div>';
}
function screenGuideIntro() {
var gid = (state.guide && state.guide.id) || 'wise';
var g = window.GUIDES[gid];
var beats = giBeats();
if (giStep < 0) giStep = 0; if (giStep >= beats.length) giStep = beats.length - 1;
var beat = beats[giStep];
var last = giStep === beats.length - 1;
var stage = '';
if (beat.visual === 'loop') stage = loopDiagram();
else if (beat.visual === 'ranks') stage = ranksLine();
else if (beat.visual === 'integrity') stage = integrityCrystals();
var ap = (state.character && state.character.appearance) || 'female';
var path = (state.character && state.character.path) || window.PATH_ORDER[0];
var charSrc = window.characterAsset(path, ap, 'E');
var pct = Math.round(((giStep + 1) / beats.length) * 100);
return '<div class="guidescreen intro" style="--accent:' + g.accent + '">' +
'<div class="guidebg" aria-hidden="true"></div>' +
'<div class="guidefig intro" id="guidefig">' + guideFigure(gid) + '</div>' +
'<div class="guideveil strong" aria-hidden="true"></div>' +
'<div class="gi-progress" aria-hidden="true"><span style="width:' + pct + '%"></span></div>' +
'<div class="guideui intro">' +
(stage ? '<div class="gi-stage fadein">' + stage + '</div>' : '<div class="gi-stage empty"></div>') +
'<div class="gi-bottom">' +
(charSrc ? '<div class="gi-player"><img src="' + charSrc + '" alt="" draggable="false"></div>' : '') +
'<div class="gi-box" id="gi-box">' +
'<div class="gi-name" style="color:' + g.accent + '">' + esc(T(g.nameKey)) + '</div>' +
'<p class="gi-text" key="' + giStep + '">' + beat.text + '</p>' +
'<div class="gi-controls">' +
'<button class="gi-back" data-giback="1" aria-label="' + esc(T('nav_back')) + '">←</button>' +
(last
? '<button class="btn gi-cta" data-nav="1">' + esc(T('gi_define')) + ' <span class="arrow">→</span></button>'
: '<button class="btn gi-cta" data-ginext="1">' + esc(T('gi_next')) + ' <span class="arrow">→</span></button>') +
'</div>' +
'</div>' +
'</div>' +
'</div>' +
'</div>';
}
function guideMini(lineHtml) {
var gid = (state.guide && state.guide.id) || 'wise';
var g = window.GUIDES[gid];
var src = window.guideAsset(gid);
return '<div class="gmini" style="--accent:' + g.accent + '">' +
(src ? '<div class="gmini-face"><img src="' + src + '" alt="" draggable="false"></div>' : '') +
'<div class="gmini-say"><span class="gmini-name" style="color:' + g.accent + '">' + esc(T(g.nameKey)) + '</span>' +
'<span class="gmini-line">' + lineHtml + '</span></div></div>';
}
function areaRune(icon) {
var P = {
physical: '<path d="M4 9h2v6H4zM18 9h2v6h-2zM6 11h12v2H6z" fill="currentColor"/>',
health: '<path d="M12 21S4 14.5 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 14.5 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="1.5"/>',
intellect: '<path d="M5 5h9a2 2 0 0 1 2 2v12H7a2 2 0 0 0-2 2V5z" fill="none" stroke="currentColor" stroke-width="1.5"/>',
career: '<path d="M4 8h16v11H4zM9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" fill="none" stroke="currentColor" stroke-width="1.5"/>',
creativity: '<path d="M12 3l2.2 6.3L21 9l-5 4 1.8 6.5L12 16l-5.8 3.5L8 13 3 9l6.8.3z" fill="none" stroke="currentColor" stroke-width="1.4"/>',
spiritual: '<path d="M16 3a7 7 0 1 0 5 11.9A6 6 0 0 1 16 3z" fill="none" stroke="currentColor" stroke-width="1.5"/>'
};
return '<svg class="rune" viewBox="0 0 24 24" aria-hidden="true">' + (P[icon] || '') + '</svg>';
}
function screenGoalsIntro() {
return '<div class="goalsintro">' +
guideMini('<b>' + esc(T('gt_line1')) + '</b> ' + esc(T('gt_line2'))) +
'<div class="center fadein d1" style="margin-top:24px">' +
'<div class="kicker">' + esc(T('ch_build')) + '</div>' +
'<h1 class="title">' + esc(T('gt_cta')) + '</h1><div class="divider"></div></div>' +
'<div class="btnrow" style="max-width:440px;margin:8px auto 0">' +
'<button class="btn ghost back" data-nav="-1">← ' + esc(T('nav_back')) + '</button>' +
'<button class="btn" data-nav="1">' + esc(T('gt_cta')) + ' <span class="arrow">→</span></button></div>' +
'</div>';
}
function screenAreas() {
var sel = state.arcAreas || [];
var cards = window.AREAS_ORDER.map(function (id) {
var a = window.AREAS[id], on = sel.indexOf(id) >= 0;
return '<div class="arearune ' + (on ? 'on' : '') + '" data-area="' + id + '" role="button" tabindex="0" aria-pressed="' + on + '" style="--accent:' + a.accent + '">' +
'<span class="rune-ico">' + areaRune(a.icon) + '</span>' +
'<span class="rune-name">' + esc(T(a.nameKey)) + '</span>' +
'<span class="rune-desc">' + esc(T(a.descKey)) + '</span>' + selMark() + '</div>';
}).join('');
var canContinue = sel.length >= 1;
return '<div class="idscreen">' +
'<div class="center fadein"><div class="kicker">' + esc(T('ch_build')) + '</div>' +
'<h1 class="title">' + esc(T('areas_title')) + '</h1><div class="divider"></div>' +
'<p class="lead">' + esc(T('areas_sub')) + '</p></div>' +
'<div class="areagrid fadein d1">' + cards + '</div>' +
navRow(canContinue) +
'</div>';
}
var gb = null;
function gbFresh() { return { phase: 'pick', areaId: null, intentionId: null, intention: null, mIdx: 0, asks: [], name: '', freq: null, duration: null, qty: null, unit: null, period: null, deadline: null, trackingType: null, customText: '', isImportant: false, prayers: [] }; }
function lookupIntention(areaId, templateId) {
if (!areaId || !templateId) return null;
var list = window.intentionsFor(areaId, state.faith) || [];
for (var i = 0; i < list.length; i++) if (list[i].id === templateId) return list[i];
return null;
}
function goalDisplayName(goal) {
if (!goal) return '';
if (goal.customName) return goal.customName;
if (goal.nameKey) { var v = T(goal.nameKey); if (v && v !== goal.nameKey) return v; }
var it = lookupIntention(goal.areaId, goal.templateId);
if (it && it.nameKey) return T(it.nameKey);
return goal.name || '';
}
function goalChipsStored(goal) {
var it = lookupIntention(goal.areaId, goal.templateId);
if (!it) return goal.description ? [goal.description] : [];
return goalChips({ intention: it, qty: goal.targetValue, freq: goal.frequency, duration: goal.duration,
unit: goal.unit, period: goal.period, deadline: goal.deadline, prayers: goal.prayers });
}
var qSel = null, qDel = null;
function questSheet() {
if (qDel) {
var gd = goalById(qDel);
return '<div class="ad-scrim" data-qclose="1"></div><div class="ad-panel qsheet" role="dialog" aria-modal="true">' +
'<div class="qs-title">' + esc(T('q_del_title')) + '</div>' +
'<div class="qs-name">' + esc(goalDisplayName(gd)) + '</div>' +
'<p class="qs-desc">' + esc(T('q_del_desc')) + '</p>' +
'<div class="ad-actions">' +
'<button class="btn ghost" data-qclose="1">' + esc(T('q_cancel')) + '</button>' +
'<button class="btn ghost danger" data-qdelconfirm="' + qDel + '">' + esc(T('q_confirm_del')) + '</button>' +
'</div></div>';
}
if (qSel) {
var g = goalById(qSel);
return '<div class="ad-scrim" data-qclose="1"></div><div class="ad-panel qsheet" role="dialog" aria-modal="true">' +
'<button class="ad-x" data-qclose="1" aria-label="close">✕</button>' +
'<div class="qs-name">' + esc(goalDisplayName(g)) + '</div>' +
'<div class="ad-actions single">' +
'<button class="btn ghost" data-qedit="' + qSel + '">' + esc(T('q_edit')) + '</button>' +
'<button class="btn ghost danger" data-qdel="' + qSel + '">' + esc(T('q_delete')) + '</button>' +
'</div></div>';
}
return '';
}
function asksFor(intention) {
switch (intention.descMode) {
case 'freqdur': return ['frequency', 'duration'];
case 'freq': return ['frequency'];
case 'qty': return ['quantity'];
case 'dailyqty': return ['dailycount'];
case 'prayers': return ['prayers'];
case 'deadline': return ['deadline'];
case 'custom': return ['customtext'];
default: return [];
}
}
function currencySym() { return (state.draft && state.draft.currency) || '€'; }
function unitLabel(u) { if (!u) return ''; if (u === 'cur') return currencySym(); return T('unit_' + u); }
function periodWord(p) { return T('per_' + (p || 'week')); }
function goalChips(x) {
var chips = [], us = T('unit_sessions');
if (x.intention.descMode === 'freqdur') {
chips.push(x.freq + ' ' + us + ' / ' + periodWord('week'));
if (x.duration) chips.push(x.duration + ' ' + T('unit_min') + ' / ' + T('word_session'));
chips.push(T('until_arc_end'));
} else if (x.intention.descMode === 'freq') {
chips.push(x.freq + ' ' + us + ' / ' + periodWord('week'));
chips.push(T('until_arc_end'));
} else if (x.intention.descMode === 'qty') {
chips.push(x.qty + ' ' + unitLabel(x.unit) + ' / ' + periodWord(x.period));
chips.push(T('until_arc_end'));
} else if (x.intention.descMode === 'dailyqty') {
chips.push(x.qty + ' / ' + (x.intention.qtyMax || 5) + ' ' + unitLabel(x.unit) + ' / ' + periodWord('day'));
chips.push(T('daily_chip'));
} else if (x.intention.descMode === 'prayers') {
var np = (x.prayers && x.prayers.length) || 0;
chips.push(np + ' / 5 ' + unitLabel('prayers') + ' / ' + periodWord('day'));
chips.push(T('daily_chip'));
} else if (x.intention.descMode === 'daily') {
chips.push(T('daily_chip'));
chips.push(T('until_arc_end'));
} else if (x.intention.descMode === 'deadline') {
chips.push(x.deadline ? (T('by_arc_end').split('(')[0].trim() + ' ' + WinterArc.formatDate(x.deadline, state.lang)) : T('by_arc_end'));
}
return chips;
}
function chipRow(label, opts, act, cur, extraCustom) {
var html = '<div class="gb-q">' + esc(label) + '</div><div class="gb-chips">' +
opts.map(function (o) {
var on = String(cur) === String(o.v);
return '<button class="gb-chip' + (on ? ' on' : '') + '" data-' + act + '="' + o.v + '">' + esc(o.l) + '</button>';
}).join('') +
(extraCustom ? '<button class="gb-chip custom" data-' + act + '="__custom">' + esc(T('custom_opt')) + '</button>' : '') +
'</div>';
return html;
}
function screenGoalBuilder() {
if (gb == null) gb = gbFresh();
var areas = state.arcAreas || [];
if (!areas.length) return screenAreas();
var gid = (state.guide && state.guide.id) || 'wise';
var g = window.GUIDES[gid];
var faithOn = state.faith && state.faith.enabled && state.faith.framework;
var domainList = (window.AREAS_ORDER || []).filter(function (id) { return id !== 'spiritual' || faithOn; });
var inner = '', mini = '';
if (gb.phase === 'pick') {
mini = guideMini(esc(T('gb_area_q')));
inner = '<div class="gb-chips wide">' + domainList.map(function (id) {
var a = window.AREAS[id];
return '<button class="gb-chip area" data-gbarea="' + id + '" style="--accent:' + a.accent + '">' + areaRune(a.icon) + ' ' + esc(T(a.nameKey)) + '</button>';
}).join('') + '</div>';
} else if (gb.phase === 'intention') {
var a = window.AREAS[gb.areaId];
mini = guideMini(esc(T('gb_intent_q')));
var ints = window.intentionsFor(gb.areaId, state.faith);
inner = '<div class="gb-area-tag" style="--accent:' + a.accent + '">' + areaRune(a.icon) + ' ' + esc(T(a.nameKey)) + '</div>' +
'<div class="gb-chips wide">' + ints.map(function (it) {
return '<button class="gb-chip" data-gbintent="' + it.id + '">' + esc(T(it.labelKey)) + '</button>';
}).join('') + '</div>';
} else if (gb.phase === 'measure') {
var kind = gb.asks[gb.mIdx];
if (gb.mCustom) {
var qk = kind === 'frequency' ? 'gb_freq_q' : kind === 'duration' ? 'gb_dur_q' : 'gb_qty_q';
mini = guideMini(esc(T(qk)));
inner = '<div class="gb-q">' + esc(T(qk)) + '</div>' +
'<input type="number" inputmode="numeric" id="gb-mcustom" class="gb-text" value="' + esc(gb._mval || '') + '" placeholder="0">' +
'<div class="btnrow" style="margin-top:14px"><button class="btn gb-next" data-gbmcustom="ok">' + esc(T('nav_continue')) + ' <span class="arrow">→</span></button></div>';
} else if (kind === 'frequency') {
mini = guideMini(esc(T('gb_freq_q')));
inner = chipRow(T('gb_freq_q'), window.FREQ_OPTS.map(function (v) { return { v: v, l: v + '' }; }), 'gbfreq', gb.freq, true) +
'<div class="gb-hint">' + esc(T('freq_unit')) + '</div>';
} else if (kind === 'duration') {
mini = guideMini(esc(T('gb_dur_q')));
inner = chipRow(T('gb_dur_q'), window.DURATION_OPTS.map(function (v) { return { v: v, l: v + '' }; }), 'gbdur', gb.duration, true) +
'<div class="gb-hint">' + esc(T('min_unit')) + '</div>';
} else if (kind === 'quantity') {
mini = guideMini(esc(T('gb_qty_q')));
var opts = (gb.intention.qtyOptions || []).map(function (v) { return { v: v, l: v + ' ' + unitLabel(gb.unit) }; });
inner = chipRow(T('gb_qty_q'), opts, 'gbqty', gb.qty, true) +
'<div class="gb-hint">' + esc(unitLabel(gb.unit)) + ' / ' + esc(periodWord(gb.period)) + '</div>';
} else if (kind === 'dailycount') {
var qk2 = gb.intentionId === 'prayer' ? 'gb_prayers_q' : 'gb_qty_q';
var mx = gb.intention.qtyMax || 5;
mini = guideMini(esc(T(qk2)));
var dopts = (gb.intention.qtyOptions || []).map(function (v) { return { v: v, l: v + ' / ' + mx }; });
inner = chipRow(T(qk2), dopts, 'gbqty', gb.qty, false) +
'<div class="gb-hint">' + esc(unitLabel(gb.unit)) + ' / ' + esc(periodWord('day')) + '</div>';
} else if (kind === 'prayers') {
mini = guideMini(esc(T('gb_prayers_pick_q')));
var plist = gb.intention.prayerKeys || window.PRAYERS_ORDER;
var picked = gb.prayers || [];
inner = '<div class="gb-q">' + esc(T('gb_prayers_pick_q')) + '</div>' +
'<div class="gb-chips wide">' + plist.map(function (pk) {
var on = picked.indexOf(pk) >= 0;
return '<button class="gb-chip toggle' + (on ? ' on' : '') + '" data-gbpray="' + pk + '">' + esc(T('pray_' + pk)) + '</button>';
}).join('') + '</div>' +
'<div class="gb-hint">' + esc(picked.length) + ' / 5 ' + esc(unitLabel('prayers')) + ' / ' + esc(periodWord('day')) + ' · ' + esc(T('pray_pick_hint')) + '</div>' +
'<div class="btnrow" style="margin-top:14px"><button class="btn gb-next" data-gbpraynext="ok"' + (picked.length ? '' : ' disabled') + '>' + esc(T('nav_continue')) + ' <span class="arrow">→</span></button></div>';
} else if (kind === 'deadline') {
mini = guideMini(esc(T('gb_deadline_q')));
inner = '<div class="gb-q">' + esc(T('gb_deadline_q')) + '</div>' +
'<input type="date" id="gb-deadline" class="gb-date" value="' + esc(gb.deadline || (state.contract && state.contract.endDate) || WinterArc.endDateFor(WinterArc.today())) + '" min="' + WinterArc.today() + '" max="' + ((state.contract && state.contract.endDate) || WinterArc.endDateFor(WinterArc.today())) + '">' +
'<div class="btnrow" style="margin-top:14px"><button class="btn gb-next" data-gbdeadline="ok">' + esc(T('nav_continue')) + ' <span class="arrow">→</span></button></div>';
} else if (kind === 'customtext') {
mini = guideMini(esc(T('gb_custom_q')));
inner = '<div class="gb-q">' + esc(T('gb_custom_q')) + '</div>' +
'<input type="text" id="gb-custom" class="gb-text" value="' + esc(gb.customText || '') + '" placeholder="' + esc(T('gb_custom_ph')) + '">' +
'<div class="btnrow" style="margin-top:14px"><button class="btn gb-next" id="gb-customnext" data-gbcustom="ok"' + (gb.customText && gb.customText.trim() ? '' : ' disabled') + '>' + esc(T('nav_continue')) + ' <span class="arrow">→</span></button></div>';
}
} else if (gb.phase === 'forged') {
var av = window.AREAS[gb.areaId];
var chips = goalChips(gb);
inner = '<div class="forged fadein" style="--accent:' + av.accent + '">' +
'<div class="forged-seal" aria-hidden="true">' + areaRune(av.icon) + '</div>' +
'<div class="forged-kick" style="color:' + av.accent + '">' + esc(T('forged_title')) + '</div>' +
'<div class="forged-area">' + esc(T(av.nameKey)) + '</div>' +
'<input type="text" id="gb-goalname" class="forged-name" value="' + esc(gb.name) + '" aria-label="' + esc(T('forged_name_label')) + '">' +
'<div class="forged-chips">' + chips.map(function (c) { return '<span class="forged-chip">' + esc(c) + '</span>'; }).join('') + '</div>' +
'<div class="btnrow" style="margin-top:16px">' +
'<button class="btn ghost" data-gbedit="1">' + esc(T('forged_edit')) + '</button>' +
'<button class="btn" data-gbconfirm="1" style="--accent:' + av.accent + '">' + esc(T('forged_confirm')) + ' <span class="arrow">→</span></button></div>' +
'</div>';
return '<div class="idscreen gbscreen">' + inner + '</div>';
} else if (gb.phase === 'important') {
var ai = window.AREAS[gb.areaId];
mini = guideMini(esc(T('imp_q')));
inner = '<div class="imp fadein">' +
'<div class="imp-title" style="color:' + ai.accent + '">' + esc(T('imp_title')) + '</div>' +
'<p class="imp-desc">' + esc(T('imp_desc')) + '</p>' +
'<div class="gb-chips">' +
'<button class="gb-chip toggle' + (gb.isImportant ? ' on' : '') + '" data-gbimp="1">' + esc(T('imp_yes')) + '</button>' +
'<button class="gb-chip toggle' + (!gb.isImportant ? ' on' : '') + '" data-gbimp="0">' + esc(T('imp_no')) + '</button>' +
'</div>' +
'<div class="btnrow" style="margin-top:16px"><button class="btn" data-gbsave="1">' + esc(T('nav_continue')) + ' <span class="arrow">→</span></button></div>' +
'</div>';
} else if (gb.phase === 'added') {
var list = (state.goals || []).map(function (gl) {
var ga = window.AREAS[gl.areaId];
return '<button class="qrow tappable" data-qtap="' + gl.id + '" style="--accent:' + (ga ? ga.accent : 'var(--frost)') + '">' + areaRune(ga ? ga.icon : 'physical') +
'<span class="qrow-name">' + esc(goalDisplayName(gl)) + (gl.isImportant ? ' <span class="qbadge">' + esc(T('imp_badge')) + '</span>' : '') + '</span>' +
'<span class="qrow-chev" aria-hidden="true">›</span></button>';
}).join('');
return '<div class="idscreen gbscreen">' +
'<div class="center fadein"><div class="kicker" style="color:var(--frost-bright)">' + esc(T('added_title')) + '</div>' +
'<h1 class="title" style="font-size:clamp(24px,7vw,36px)">' + esc(T('goals_summary')) + '</h1>' +
'<div class="divider"></div></div>' +
'<div class="qlist fadein d1">' + list + '</div>' +
'<div class="btnrow" style="max-width:460px;margin:18px auto 0">' +
'<button class="btn ghost" data-gbadd="1">+ ' + esc(T('add_another')) + '</button>' +
'<button class="btn" data-nav="1">' + esc(T('finish_goals')) + ' <span class="arrow">→</span></button></div>' +
questSheet() +
'</div>';
}
return '<div class="idscreen gbscreen">' + mini +
'<div class="gb-body fadein d1">' + inner + '</div>' +
'<div class="btnrow" style="max-width:460px;margin:16px auto 0">' +
'<button class="btn ghost back" data-gbback="1">← ' + esc(T('nav_back')) + '</button></div>' +
'</div>';
}
function bondGauge(val) {
var max = (window.GAME_CONFIG && window.GAME_CONFIG.bondMax) || 100;
var pct = Math.max(0, Math.min(100, Math.round((val / max) * 100)));
return '<div class="bondgauge"><div class="bond-num"><b>' + val + '</b> / ' + max + '</div>' +
'<div class="bond-bar"><span style="width:' + pct + '%"></span></div></div>';
}
function screenGuideBond() {
var gid = (state.guide && state.guide.id) || 'wise';
var val = (state.guide && typeof state.guide.bond === 'number') ? state.guide.bond
: ((window.GAME_CONFIG && window.GAME_CONFIG.bondStart) || 0);
var gm = window.GUIDES[gid];
var say = esc(T('bond_' + gid)).replace(/\n/g, '<br>');
return '<div class="gbscreen">' +
'<div class="center fadein"><div class="kicker">' + esc(T('bond_pre')) + '</div></div>' +
'<div class="disc fadein d1" style="--accent:' + gm.accent + '">' +
'<div class="disc-head"><span class="disc-face"><img src="' + window.guideAsset(gid) + '" alt="" draggable="false"></span>' +
'<span class="disc-name" style="color:' + gm.accent + '">' + esc(T(gm.nameKey)) + '</span></div>' +
'<p class="disc-say">' + say + '</p></div>' +
'<div class="bondcard fadein d2">' +
'<div class="kicker" style="color:var(--frost-bright)">' + esc(T('bond_title')) + '</div>' +
bondGauge(val) +
'<ul class="bond-rules">' +
'<li>' + esc(T('bond_r1')) + '</li><li>' + esc(T('bond_r2')) + '</li>' +
'<li>' + esc(T('bond_r3')) + '</li><li>' + esc(T('bond_r4')) + '</li>' +
'</ul>' +
'</div>' +
'<div class="btnrow" style="max-width:440px;margin:18px auto 0">' +
'<button class="btn ghost back" data-nav="-1">← ' + esc(T('nav_back')) + '</button>' +
'<button class="btn" data-nav="1">' + esc(T('nav_continue')) + ' <span class="arrow">→</span></button></div>' +
'</div>';
}
function habitSelected(id) { return (state.habits || []).some(function (h) { return h.id === id; }); }
function habitObj(id) { return (state.habits || []).filter(function (h) { return h.id === id; })[0]; }
function screenHabits() {
var faithOn = state.faith && state.faith.enabled && state.faith.framework;
var chips = window.HABITS_ORDER.map(function (id) {
var h = window.HABITS[id], on = habitSelected(id), o = habitObj(id);
var gt = o ? o.goalType : 'reduce';
return '<div class="habit ' + (on ? 'on' : '') + '" data-habit="' + id + '" role="button" tabindex="0" aria-pressed="' + on + '">' +
'<span class="habit-name">' + esc(T(h.labelKey)) + '</span>' + selMark() +
(on ? '<span class="habit-gt" data-nogrow="1">' +
'<button class="gtpill' + (gt === 'reduce' ? ' on' : '') + '" data-habitgt="' + id + ':reduce">' + esc(T('goaltype_reduce')) + '</button>' +
'<button class="gtpill' + (gt === 'stop' ? ' on' : '') + '" data-habitgt="' + id + ':stop">' + esc(T('goaltype_stop')) + '</button>' +
'</span>' : '') +
'</div>';
}).join('');
var customList = (state.habits || []).filter(function (h) { return h.category === 'custom'; }).map(function (h) {
return '<div class="habit on custom"><span class="habit-name">' + esc(h.name) + '</span>' +
'<button class="habit-rm" data-habitrm="' + h.id + '" aria-label="remove">✕</button></div>';
}).join('');
var faithList = (state.habits || []).filter(function (h) { return h.category === 'faith'; }).map(function (h) {
return '<div class="habit on custom"><span class="habit-name">' + esc(h.name) + '</span>' +
'<button class="habit-rm" data-habitrm="' + h.id + '" aria-label="remove">✕</button></div>';
}).join('');
return '<div class="idscreen gbscreen">' +
guideMini(esc(T('habits_q'))) +
'<div class="center fadein d1" style="margin-top:16px"><h1 class="title" style="font-size:clamp(24px,7vw,34px)">' + esc(T('habits_title')) + '</h1>' +
'<div class="divider"></div><p class="lead">' + esc(T('habits_sub')) + '</p></div>' +
'<div class="habitlist fadein d1">' + chips + customList + '</div>' +
'<div class="habit-add">' +
'<input type="text" id="habit-custom" class="gb-text" placeholder="' + esc(T('habits_custom_ph')) + '">' +
'<button class="btn ghost" data-habitadd="custom" style="margin-top:8px">+ ' + esc(T('habits_addcustom')) + '</button>' +
'</div>' +
(faithOn ? '<div class="faithhabits fadein d2"><div class="fh-title">' + esc(T('faith_habits_title')) + '</div>' +
'<p class="fh-sub">' + esc(T('faith_habits_sub')) + '</p>' +
(faithList ? '<div class="habitlist">' + faithList + '</div>' : '') +
'<input type="text" id="habit-faith" class="gb-text" placeholder="' + esc(T('faith_habits_ph')) + '">' +
'<button class="btn ghost" data-habitadd="faith" style="margin-top:8px">+ ' + esc(T('habits_custom_add')) + '</button></div>' : '') +
'<div class="btnrow" style="max-width:460px;margin:20px auto 0">' +
'<button class="btn ghost back" data-nav="-1">← ' + esc(T('nav_back')) + '</button>' +
'<button class="btn" data-action="habitsnone" data-nav="1">' +
((state.habits || []).length ? esc(T('nav_continue')) : esc(T('habits_none'))) + ' <span class="arrow">→</span></button></div>' +
'</div>';
}
function screenBuildSummary() {
var gid = (state.guide && state.guide.id) || 'wise';
var g = window.GUIDES[gid];
var val = (state.guide && typeof state.guide.bond === 'number') ? state.guide.bond : 0;
var goalsList = (state.goals || []).map(function (gl) {
var ga = window.AREAS[gl.areaId];
return '<div class="qrow" style="--accent:' + (ga ? ga.accent : 'var(--frost)') + '">' + areaRune(ga ? ga.icon : 'physical') +
'<span class="qrow-name">' + esc(goalDisplayName(gl)) + (gl.isImportant ? ' <span class="qbadge">' + esc(T('imp_badge')) + '</span>' : '') + '</span></div>';
}).join('') || '<div class="sum-none">' + esc(T('sum_none')) + '</div>';
var habitsList = (state.habits || []).map(function (h) {
var meta = window.HABITS[h.id];
var nm = h.name || (meta ? T(meta.labelKey) : '');
var gt = h.goalType ? '<span class="hgt">' + esc(T('goaltype_' + h.goalType)) + '</span>' : '';
return '<div class="hrow"><span>✗ ' + esc(nm) + '</span>' + gt + '</div>';
}).join('') || '<div class="sum-none">' + esc(T('sum_none')) + '</div>';
return '<div class="gbscreen">' +
'<div class="center fadein"><div class="kicker">' + esc(T('ch_build')) + '</div>' +
'<h1 class="title" style="font-size:clamp(26px,7.5vw,38px)">' + esc(T('sum_title')) + '</h1><div class="divider"></div></div>' +
'<div class="sumsec fadein d1"><div class="sum-h">' + esc(T('sum_building')) + '</div><div class="qlist">' + goalsList + '</div></div>' +
'<div class="sumsec fadein d1"><div class="sum-h">' + esc(T('sum_leaving')) + '</div><div class="hlist">' + habitsList + '</div></div>' +
'<div class="sumsec fadein d2"><div class="sum-guide" style="--accent:' + g.accent + '">' +
'<div class="sg-face"><img src="' + window.guideAsset(gid) + '" alt="" draggable="false"></div>' +
'<div><div class="sum-h" style="margin:0">' + esc(T('sum_guide')) + '</div>' +
'<div class="sg-name" style="color:' + g.accent + '">' + esc(T(g.nameKey)) + '</div></div></div>' +
'<div class="sum-bondwrap"><div class="sum-h">' + esc(T('sum_bond')) + '</div>' + bondGauge(val) + '</div>' +
'</div>' +
guideMini(esc(T('bond_good'))) +
'<div class="btnrow" style="max-width:460px;margin:18px auto 0">' +
'<button class="btn ghost back" data-nav="-1">← ' + esc(T('nav_back')) + '</button>' +
'<button class="btn" data-nav="1">' + esc(T('build_schedule')) + ' <span class="arrow">→</span></button></div>' +
'</div>';
}
var gsIdx = 0, gsDraft = null, calView = 'week', calAnchor = null, calSel = null, calDay = null, adResched = false;
var ciSel = null, ciView = null, ciReason = null;
var jPix = null, jMoodEdit = false, jDevOpen = false, jDevTaps = 0, jSaveTimer = null;
var jProgStat = null, progDevOpen = false, progDevTaps = 0;
var calEvSel = null, calEvView = null, calForm = null;
var jTab = 'reflection';
var hMealForm = null, hCareForm = null, hIdeaFilter = 'all', hPlannedFor = null;
var mkView = null, mkForm = null, mkLearnForm = null, mkReaction = null;
var vbUrls = {}, vbSel = null, vbConfirmDel = false, vbError = null;
var goView = 'main';
function goalById(id) { return (state.goals || []).filter(function (g) { return g.id === id; })[0]; }
function arcStartISO() { return (state.contract && state.contract.startDate) || Schedules.todayISO(); }
function arcEndISO() { return (state.contract && state.contract.endDate) || WinterArc.endDateFor(Schedules.todayISO()); }
function fmtDay(dateISO) { try { return new Intl.DateTimeFormat(state.lang || 'en', { weekday: 'short', day: 'numeric', month: 'short' }).format(Schedules.parse(dateISO)); } catch (e) { return dateISO; } }
function fmtMonth(dateISO) { try { return new Intl.DateTimeFormat(state.lang || 'en', { month: 'long', year: 'numeric' }).format(Schedules.parse(dateISO)); } catch (e) { return dateISO; } }
function screenScheduleIntro() {
return '<div class="gbscreen">' +
guideMini('<b>' + esc(T('sc_l1')) + '</b> ' + esc(T('sc_l2')) + ' ' + esc(T('sc_l3'))) +
'<div class="center fadein d1" style="margin-top:24px"><div class="kicker">' + esc(T('ch_begin')) + '</div>' +
'<h1 class="title" style="font-size:clamp(26px,7.5vw,38px)">' + esc(T('build_schedule')) + '</h1><div class="divider"></div></div>' +
'<div class="btnrow" style="flex-direction:column;gap:10px;max-width:420px;margin:8px auto 0">' +
'<button class="btn" data-action="knowtb">' + esc(T('sc_know')) + ' <span class="arrow">→</span></button>' +
'<button class="btn ghost" data-action="whattb">' + esc(T('sc_what')) + '</button>' +
'<button class="btn ghost back" data-nav="-1" style="margin-top:4px">← ' + esc(T('nav_back')) + '</button>' +
'</div></div>';
}
function screenTimeBlockExplain() {
return '<div class="gbscreen">' +
guideMini(esc(T('tb_e1')) + ' ' + esc(T('tb_e2'))) +
'<div class="tb-ex fadein d1">' +
'<div class="tb-goal"><span class="tb-lab">' + esc(T('sum_building').toUpperCase ? T('ch_build') : '') + '</span>' +
'<span class="tb-goaltx">“' + esc(T('tb_goal_ex')) + '”</span></div>' +
'<div class="tb-arrow" aria-hidden="true">↓</div>' +
'<div class="tb-block"><div class="tb-blab">' + esc(T('tb_block')) + '</div>' +
'<div class="tb-day">' + esc(T('tb_ex_day')) + '</div><div class="tb-time">' + esc(T('tb_ex_time')) + '</div>' +
'<div class="tb-name">' + esc(T('tb_ex_name')) + '</div></div>' +
'</div>' +
'<div class="btnrow" style="max-width:420px;margin:18px auto 0"><button class="btn" data-action="gottb">' + esc(T('tb_got')) + ' <span class="arrow">→</span></button></div>' +
'</div>';
}
function isDailyGoal(goal) { return !!goal && (goal.trackingType === 'daily' || goal.period === 'day'); }
function isPrayerGoal(goal) { return !!(goal && goal.prayers && goal.prayers.length); }
function ensureDraft(goal, idx) {
if (gsDraft && gsDraft._i === idx) return gsDraft;
if (isPrayerGoal(goal)) {
var exs = (state.schedules || []).filter(function (s) { return s.goalId === goal.id; });
var pt = {};
goal.prayers.forEach(function (pk) {
var ex = exs.filter(function (s) { return s.prayerKey === pk; })[0];
pt[pk] = (ex && !ex.anytime && ex.startTime) ? ex.startTime : '';
});
gsDraft = { _i: idx, prayer: true, prayerKeys: goal.prayers.slice(), prayerTimes: pt };
return gsDraft;
}
var rec = Schedules.recurrenceFor(goal);
var daily = isDailyGoal(goal);
var existing = (state.schedules || []).filter(function (s) { return s.goalId === goal.id; })[0];
if (existing) {
gsDraft = { _i: idx, rec: existing.recurrenceType, daily: daily,
days: daily ? [1, 2, 3, 4, 5, 6, 0] : (existing.daysOfWeek || []).slice(), anytime: !!existing.anytime,
start: existing.startTime || '18:00', end: existing.endTime || '19:00', date: existing.startDate || arcEndISO(), editing: existing.id };
return gsDraft;
}
gsDraft = { _i: idx, rec: rec, daily: daily, days: daily ? [1, 2, 3, 4, 5, 6, 0] : [], anytime: daily,
start: '18:00', end: '19:00', date: goal.deadline || arcEndISO(), editing: null };
return gsDraft;
}
function screenScheduleGoals() {
var goals = state.goals || [];
if (!goals.length) { go(1); return ''; }
if (gsIdx >= goals.length) { go(1); return ''; }
var goal = goals[gsIdx], area = window.AREAS[goal.areaId], d = ensureDraft(goal, gsIdx);
var target = Schedules.targetDays(goal);
var head = '<div class="gb-area-tag" style="--accent:' + area.accent + '">' + areaRune(area.icon) + ' ' + esc(T(area.nameKey)) + '</div>' +
'<div class="sc-goalname">' + esc(goalDisplayName(goal)) + '</div>' +
'<div class="sc-target">' + esc(T('sc_target')) + ' · ' + esc(goalChipsStored(goal).join(' · ')) + '</div>';
var body;
if (d.prayer) {
body = '<div class="gb-q">' + esc(T('sc_prayer_q')) + '</div>' +
'<div class="sc-everyday">' + esc(T('daily_chip')) + '</div>' +
'<div class="pray-sched">' + d.prayerKeys.map(function (pk) {
var val = d.prayerTimes[pk] || '';
return '<div class="pray-row' + (val ? '' : ' needtime') + '">' +
'<span class="pray-lbl">' + esc(T('pray_' + pk)) + '</span>' +
'<input type="time" class="pray-time" data-praytime="' + pk + '" value="' + esc(val) + '">' +
(val ? '' : '<span class="pray-warn">' + esc(T('time_todefine')) + '</span>') + '</div>';
}).join('') + '</div>' +
'<div class="sc-note">' + esc(T('sc_repeat_note')) + '</div>';
} else if (d.rec === 'once') {
body = '<div class="gb-q">' + esc(T('sc_onetime_q')) + '</div>' +
'<input type="date" id="sc-date" class="gb-date" value="' + esc(d.date) + '" min="' + Schedules.todayISO() + '" max="' + arcEndISO() + '">' +
timeBlock(d);
} else if (d.daily) {
body = '<div class="gb-q">' + esc(T('sc_time_q')) + '</div>' +
'<div class="sc-everyday">' + esc(T('daily_chip')) + '</div>' +
timeBlock(d) +
'<div class="sc-note">' + esc(T('sc_repeat_note')) + '</div>';
} else {
var days = window.WEEK_ORDER.map(function (dw) {
var on = d.days.indexOf(dw) >= 0;
return '<button class="sc-day' + (on ? ' on' : '') + '" data-scday="' + dw + '">' + esc(T(window.DOW_KEYS[dw])) + '</button>';
}).join('');
body = '<div class="gb-q">' + esc(T('sc_when_q')) + '</div>' +
'<div class="sc-days">' + days + '</div>' +
'<div class="sc-daycount">' + esc(T('sc_days_sel').replace('{n}', d.days.length).replace('{t}', target)) + '</div>' +
timeBlock(d) +
'<div class="sc-repeat"><span>' + esc(T('sc_repeat')) + '</span><span class="sc-toggle on" aria-hidden="true"></span></div>' +
'<div class="sc-note">' + esc(T('sc_repeat_note')) + '</div>';
}
var canAdd = d.prayer ? true : (d.rec === 'once' ? !!d.date : (d.daily ? true : (d.days.length >= 1)));
return '<div class="idscreen gbscreen">' + guideMini(esc(T('sc_when_q'))) +
'<div class="sc-head fadein">' + head + '</div>' +
'<div class="sc-body fadein d1">' + body + '</div>' +
'<div class="btnrow" style="max-width:460px;margin:18px auto 0">' +
'<button class="btn ghost back" data-scback="1">← ' + esc(T('nav_back')) + '</button>' +
'<button class="btn" data-scadd="1"' + (canAdd ? '' : ' disabled') + '>' + esc(T('sc_add')) + ' <span class="arrow">→</span></button></div>' +
'</div>';
}
function timeBlock(d) {
return '<label class="sc-anytime"><input type="checkbox" id="sc-anytime"' + (d.anytime ? ' checked' : '') + '>' +
'<span class="cbx" aria-hidden="true"></span><span>' + esc(T('sc_anytime')) + '</span></label>' +
(d.anytime ? '' : '<div class="sc-times"><label>' + esc(T('sc_start')) + '<input type="time" id="sc-start" value="' + esc(d.start) + '"></label>' +
'<span class="sc-dash">→</span><label>' + esc(T('sc_end')) + '<input type="time" id="sc-end" value="' + esc(d.end) + '"></label></div>');
}
function occName(o) { if (o.prayerKey) return T('pray_' + o.prayerKey); var g = goalById(o.goalId); return g ? goalDisplayName(g) : ''; }
function occNeedsTime(o) { return o.anytime && (o.prayerKey ? true : timeBlockable(goalById(o.goalId))); }
function occTimeSpan(o) {
if (occNeedsTime(o)) return '<span class="occ-time warn">' + esc(T('time_todefine')) + '</span>';
return '<span class="occ-time">' + (o.anytime ? esc(T('cal_anytime')) : esc(o.startTime || '')) + '</span>';
}
function occArea(o) { var g = goalById(o.goalId); return g ? window.AREAS[g.areaId] : null; }
function calWeek() {
if (!calAnchor) calAnchor = Schedules.weekStart(clampArc(Schedules.todayISO()));
var from = calAnchor, to = Schedules.iso(Schedules.addDays(Schedules.parse(from), 6));
var byDay = Schedules.rangeByDay(state.schedules, from, to);
var days = '';
for (var i = 0; i < 7; i++) {
var dISO = Schedules.iso(Schedules.addDays(Schedules.parse(from), i));
var occs = byDay[dISO] || [];
var isToday = dISO === Schedules.todayISO();
days += '<div class="cal-day' + (isToday ? ' today' : '') + '"><div class="cal-dh">' + esc(fmtDay(dISO)) + (isToday ? ' · ' + esc(T('cal_today')) : '') + '</div>' +
(occs.length ? occs.map(function (o) {
var ar = occArea(o); var acc = ar ? ar.accent : 'var(--frost)';
return '<button class="cal-occ' + (o.status === 'skipped' ? ' skipped' : '') + (occNeedsTime(o) ? ' needtime' : '') + '" data-occ="' + o.scheduleId + '|' + o.date + '" style="--accent:' + acc + '">' +
occTimeSpan(o) +
'<span class="occ-name">' + esc(occName(o)) + '</span>' +
(ar ? '<span class="occ-area">' + areaRune(ar.icon) + '</span>' : '') + '</button>';
}).join('') : '<div class="cal-empty">' + esc(T('cal_empty')) + '</div>') +
'</div>';
}
return '<div class="cal-week">' + days + '</div>';
}
function calMonth() {
if (!calAnchor) calAnchor = clampArc(Schedules.todayISO());
var d = Schedules.parse(calAnchor); var first = new Date(d.getFullYear(), d.getMonth(), 1);
var startDow = (first.getDay() + 6) % 7;
var daysInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
var from = Schedules.iso(first), to = Schedules.iso(new Date(d.getFullYear(), d.getMonth(), daysInMonth));
var byDay = Schedules.rangeByDay(state.schedules, from, to);
var cells = '';
var dowh = window.WEEK_ORDER.map(function (dw) { return '<span class="mo-dow">' + esc(T(window.DOW_KEYS[dw]).slice(0, 1)) + '</span>'; }).join('');
for (var b = 0; b < startDow; b++) cells += '<span class="mo-cell empty"></span>';
for (var day = 1; day <= daysInMonth; day++) {
var dISO = Schedules.iso(new Date(d.getFullYear(), d.getMonth(), day));
var occs = (byDay[dISO] || []).filter(function (o) { return o.status !== 'skipped'; });
var dots = occs.slice(0, 3).map(function (o) { var ar = occArea(o); return '<i style="background:' + (ar ? ar.accent : 'var(--frost)') + '"></i>'; }).join('');
var isToday = dISO === Schedules.todayISO(), isSel = dISO === calDay;
cells += '<button class="mo-cell' + (isToday ? ' today' : '') + (isSel ? ' sel' : '') + '" data-calday="' + dISO + '"><span class="mo-n">' + day + '</span><span class="mo-dots">' + dots + '</span></button>';
}
var detail = '';
if (calDay) {
var occs2 = (byDay[calDay] || []);
detail = '<div class="mo-detail"><div class="cal-dh">' + esc(fmtDay(calDay)) + '</div>' +
(occs2.length ? occs2.map(function (o) {
var ar = occArea(o); var acc = ar ? ar.accent : 'var(--frost)';
return '<button class="cal-occ' + (o.status === 'skipped' ? ' skipped' : '') + (occNeedsTime(o) ? ' needtime' : '') + '" data-occ="' + o.scheduleId + '|' + o.date + '" style="--accent:' + acc + '">' +
occTimeSpan(o) + '<span class="occ-name">' + esc(occName(o)) + '</span></button>';
}).join('') : '<div class="cal-empty">' + esc(T('cal_empty')) + '</div>') + '</div>';
}
return '<div class="cal-month"><div class="mo-dows">' + dowh + '</div><div class="mo-grid">' + cells + '</div>' + detail + '</div>';
}
function clampArc(dISO) { var s = arcStartISO(), e = arcEndISO(); if (dISO < s) return s; if (dISO > e) return e; return dISO; }
function calHeaderLabel() {
if (calView === 'week') { var to = Schedules.iso(Schedules.addDays(Schedules.parse(calAnchor || Schedules.weekStart(Schedules.todayISO())), 6)); return fmtDay(calAnchor || Schedules.weekStart(Schedules.todayISO())) + ' – ' + fmtDay(to); }
return fmtMonth(calAnchor || Schedules.todayISO());
}
function actionOverlay() {
if (!calSel) return '';
var parts = calSel.split('|'), scId = parts[0], dISO = parts[1];
var sc = (state.schedules || []).filter(function (s) { return s.id === scId; })[0]; if (!sc) return '';
var g = goalById(sc.goalId), ar = g ? window.AREAS[g.areaId] : null;
var ex = (sc.exceptions || {})[dISO];
var timeStr = sc.anytime ? T('cal_anytime') : ((sc.startTime || '') + (sc.endTime ? ' – ' + sc.endTime : ''));
var rows = '<div class="adr"><span>' + esc(T('ad_area')) + '</span><b>' + (ar ? esc(T(ar.nameKey)) : '') + '</b></div>' +
'<div class="adr"><span>' + esc(T('ad_date')) + '</span><b>' + esc(fmtDay(dISO)) + '</b></div>' +
'<div class="adr"><span>' + esc(T('ad_time')) + '</span><b>' + esc(timeStr) + '</b></div>' +
'<div class="adr"><span>' + esc(T('ad_repeat')) + '</span><b>' + esc(T(sc.recurrenceType === 'once' ? 'ad_once' : 'ad_weekly')) + '</b></div>' +
'<div class="adr"><span>' + esc(T('ad_goal')) + '</span><b>' + (g ? esc(goalDisplayName(g)) : '') + '</b></div>';
var resched = adResched ? '<div class="ad-resched"><input type="date" id="ad-date" value="' + esc((ex && ex.date) || dISO) + '" min="' + Schedules.todayISO() + '" max="' + arcEndISO() + '">' +
(sc.anytime ? '' : '<div class="sc-times"><label>' + esc(T('sc_start')) + '<input type="time" id="ad-start" value="' + esc(sc.startTime || '18:00') + '"></label><span class="sc-dash">→</span><label>' + esc(T('sc_end')) + '<input type="time" id="ad-end" value="' + esc(sc.endTime || '19:00') + '"></label></div>') +
'<button class="btn" data-adsave="1" style="margin-top:10px">' + esc(T('ad_save')) + '</button></div>' : '';
return '<div class="ad-scrim" data-adclose="1"></div><div class="ad-panel" style="--accent:' + (ar ? ar.accent : 'var(--frost)') + '" role="dialog" aria-modal="true">' +
'<button class="ad-x" data-adclose="1" aria-label="close">✕</button>' +
'<div class="ad-kick">' + esc(T('ad_title')) + '</div>' +
'<div class="ad-name">' + (g ? esc(goalDisplayName(g)) : '') + (ex && ex.status ? ' <span class="occ-badge">' + esc(T('st_' + ex.status)) + '</span>' : '') + '</div>' +
'<div class="ad-rows">' + rows + '</div>' + resched +
'<div class="ad-actions single">' +
'<button class="btn ghost" data-adedit="1">' + esc(T('ad_edit')) + '</button>' +
'<button class="btn ghost" data-adresched="1">' + esc(T('ad_reschedule')) + '</button>' +
'</div></div>';
}
function screenArcCalendar() {
if (!calAnchor) calAnchor = calView === 'week' ? Schedules.weekStart(clampArc(Schedules.todayISO())) : clampArc(Schedules.todayISO());
var un = unscheduledList();
var warn = un.length ? '<div class="planwarn fadein" role="alert">' +
'<div class="pw-title">' + esc(T('pi_title')) + '</div>' +
'<p class="pw-desc">' + esc(T('pi_desc')) + '</p>' +
'<button class="btn pw-cta" data-nav="1">' + esc(T('pi_cta')) + ' <span class="arrow">→</span></button>' +
'</div>' : '';
return '<div class="calscreen">' +
'<div class="center fadein"><div class="kicker">' + esc(T('ch_begin')) + '</div>' +
'<h1 class="title" style="font-size:clamp(24px,7vw,34px)">' + esc(T('cal_title')) + '</h1></div>' +
warn +
'<div class="cal-toolbar fadein d1">' +
'<div class="cal-views"><button class="cal-vbtn' + (calView === 'week' ? ' on' : '') + '" data-calview="week">' + esc(T('view_week')) + '</button>' +
'<button class="cal-vbtn' + (calView === 'month' ? ' on' : '') + '" data-calview="month">' + esc(T('view_month')) + '</button></div>' +
'<div class="cal-nav"><button data-calnav="-1" aria-label="prev">‹</button><span class="cal-label">' + esc(calHeaderLabel()) + '</span><button data-calnav="1" aria-label="next">›</button></div>' +
'</div>' +
'<div class="cal-view fadein d1">' + (calView === 'week' ? calWeek() : calMonth()) + '</div>' +
'<div class="btnrow" style="max-width:460px;margin:16px auto 0">' +
'<button class="btn ghost back" data-nav="-1">← ' + esc(T('nav_back')) + '</button>' +
'<button class="btn" data-nav="1">' + esc(T('nav_continue')) + ' <span class="arrow">→</span></button></div>' +
actionOverlay() +
'</div>';
}
function timeBlockable(goal) { return goal && ['sessions', 'minutes', 'hours', 'pages'].indexOf(goal.trackingType) >= 0; }
function scheduleNeedsTime(s) { return s.prayerKey ? true : timeBlockable(goalById(s.goalId)); }
function unscheduledList() {
return (state.schedules || []).filter(function (s) {
return s.active !== false && s.anytime === true && scheduleNeedsTime(s);
});
}
function screenScheduleFinal() {
var gid = (state.guide && state.guide.id) || 'wise', gm = window.GUIDES[gid];
var un = unscheduledList();
if (un.length) {
var intTxt = esc(T('int_' + gid)).replace(/\n/g, '<br>');
var rows = un.map(function (s) {
var g = goalById(s.goalId), ar = g ? window.AREAS[g.areaId] : null;
var nm = s.prayerKey ? (goalDisplayName(g) + ' · ' + T('pray_' + s.prayerKey)) : goalDisplayName(g);
var times = s.prayerKey
? '<div class="fix-times"><input type="time" id="fix-start-' + s.id + '" value="' + esc(s.startTime || '06:00') + '"></div>'
: '<div class="fix-times"><input type="time" id="fix-start-' + s.id + '" value="' + esc(s.startTime || '18:00') + '">' +
'<span class="sc-dash">→</span><input type="time" id="fix-end-' + s.id + '" value="' + esc(s.endTime || '19:00') + '"></div>';
return '<div class="fixrow" style="--accent:' + (ar ? ar.accent : 'var(--frost)') + '">' +
'<div class="fix-name">' + (ar ? areaRune(ar.icon) : '') + '<span>' + esc(nm) + '</span></div>' +
times +
'<button class="btn fixbtn" data-fixassign="' + s.id + '">' + esc(T('fix_assign')) + '</button></div>';
}).join('');
return '<div class="gbscreen">' +
'<div class="disc fadein" style="--accent:' + gm.accent + '">' +
'<div class="disc-head"><span class="disc-face"><img src="' + window.guideAsset(gid) + '" alt="" draggable="false"></span>' +
'<span class="disc-name" style="color:' + gm.accent + '">' + esc(T(gm.nameKey)) + '</span></div>' +
'<p class="disc-say">' + intTxt + '</p></div>' +
'<div class="center fadein d1" style="margin-top:14px"><div class="kicker" style="color:var(--frost-bright)">' + esc(T('plan_actions')) + '</div></div>' +
'<div class="fixlist fadein d1">' + rows + '</div>' +
'<div class="btnrow" style="max-width:460px;margin:16px auto 0">' +
'<button class="btn ghost back" data-nav="-1">← ' + esc(T('nav_back')) + '</button></div>' +
'</div>';
}
var from = Schedules.weekStart(clampArc(Schedules.todayISO())), to = Schedules.iso(Schedules.addDays(Schedules.parse(from), 6));
var nActions = Schedules.countInRange(state.schedules, from, to);
var nGoals = (state.goals || []).length, nHabits = (state.habits || []).length;
var disc = esc(T('disc_' + gid)).replace(/\n/g, '<br>');
return '<div class="gbscreen">' +
'<div class="center fadein d1"><div class="kicker" style="color:var(--frost-bright)">' + esc(T('sf_this_week')) + '</div></div>' +
'<div class="sf-stats fadein d1">' +
'<div class="sf-stat"><b>' + nActions + '</b><span>' + esc(T('sf_actions')) + '</span></div>' +
'<div class="sf-stat"><b>' + nGoals + '</b><span>' + esc(T('sf_goals')) + '</span></div>' +
'<div class="sf-stat"><b>' + nHabits + '</b><span>' + esc(T('sf_habits')) + '</span></div>' +
'</div>' +
'<div class="disc fadein d2" style="--accent:' + gm.accent + '">' +
'<div class="disc-head"><span class="disc-face"><img src="' + window.guideAsset(gid) + '" alt="" draggable="false"></span>' +
'<span class="disc-name" style="color:' + gm.accent + '">' + esc(T(gm.nameKey)) + '</span></div>' +
'<p class="disc-say">' + disc + '</p>' +
'</div>' +
'<div class="btnrow" style="max-width:460px;margin:18px auto 0">' +
'<button class="btn ghost back" data-nav="-1">← ' + esc(T('nav_back')) + '</button>' +
'<button class="btn" data-action="enterarc">' + esc(T('enter_arc')) + ' <span class="arrow">→</span></button></div>' +
'</div>';
}
function ensureGame() {
if (!state.game) state.game = { introStep: 0, introDone: false, tab: 'today', dayOneSeen: false, journal: [] };
if (typeof state.game.introStep !== 'number') state.game.introStep = 0;
if (typeof state.game.tab !== 'string') state.game.tab = 'today';
if (!state.progress) state.progress = { xp: 0, level: 1, rank: 'E', arcIntegrity: 4 };
if (typeof state.progress.level !== 'number') state.progress.level = 1;
if (typeof state.progress.xp !== 'number') state.progress.xp = 0;
if (typeof state.progress.arcIntegrity !== 'number') state.progress.arcIntegrity = (window.GAME_CONFIG && window.GAME_CONFIG.integrityCrystals) || 4;
if (!state.progress.stats) state.progress.stats = {};
var li = levelInfo(state.progress.xp);
state.progress.level = li.level;
state.progress.rank = getRankForLevel(li.level);
if (!state.progress.rankSeen) state.progress.rankSeen = state.progress.rank;
}
function daysBetweenISO(a, b) { return Math.round((Schedules.parse(b) - Schedules.parse(a)) / 86400000); }
function arcDayInfo() {
var s = arcStartISO(), e = arcEndISO(), t = clampArc(Schedules.todayISO());
var total = daysBetweenISO(s, e) + 1; if (total < 1) total = 1;
var day = daysBetweenISO(s, t) + 1; if (day < 1) day = 1; if (day > total) day = total;
return { day: day, total: total, left: Math.max(0, total - day) };
}
function xpRequiredForNextLevel(level) { return (GC.xpBase || 100) + (GC.xpStep || 25) * (Math.max(1, level) - 1); }
function levelInfo(totalXP) {
var total = Math.max(0, totalXP || 0), level = 1, rem = total;
while (rem >= xpRequiredForNextLevel(level)) { rem -= xpRequiredForNextLevel(level); level++; }
return { level: level, inLevel: rem, need: xpRequiredForNextLevel(level), total: total };
}
function getRankForLevel(level) {
var tiers = GC.rankTiers || [{ id: 'E', minLevel: 1 }], id = tiers[0].id;
for (var i = 0; i < tiers.length; i++) if (level >= tiers[i].minLevel) id = tiers[i].id;
return id;
}
function rankTierIndex(id) { var t = GC.rankTiers || []; for (var i = 0; i < t.length; i++) if (t[i].id === id) return i; return 0; }
function nextRankTier(id) { var t = GC.rankTiers || [], i = rankTierIndex(id); return i + 1 < t.length ? t[i + 1] : null; }
function statLevelOf(count) { return Math.floor((count || 0) / (GC.actionsPerStatLevel || 10)) + 1; }
function statProgress(count) { return (count || 0) % (GC.actionsPerStatLevel || 10); }
function rankOf() { return (state.progress && state.progress.rank) || 'E'; }
function rankLabel(id) { return T('rank_word') + ' ' + id + ' — ' + T('rank_' + id); }
function crystals(n, breakIdx) {
var max = (window.GAME_CONFIG && window.GAME_CONFIG.integrityCrystals) || 4, h = '';
for (var i = 0; i < max; i++) {
var intact = i < n;
var cls = 'cryst' + (intact ? '' : ' lost') + (breakIdx === i ? ' breaking' : '');
h += '<span class="' + cls + '" aria-hidden="true">' + (intact ? '◆' : '◇') + '</span>';
}
return '<span class="crystals" role="img" aria-label="' + esc(T('integrity_title') + ' ' + n + '/' + max) + '">' + h + '</span>';
}
function heroCharImg() {
var arcAv = window.ARC01UI ? window.ARC01UI.avatarImg(state) : '';   // ARC01 : avatar choisi en supplément
if (arcAv) return arcAv;
var path = (state.character && state.character.path) || 'hunter';
return charFigure(path);
}
function activeStats() {
var list = [{ id: 'discipline', name: T('stat_discipline') }];
(window.AREAS_ORDER || []).forEach(function (id) {
if ((state.arcAreas || []).indexOf(id) >= 0) list.push({ id: id, name: T(window.AREAS[id].nameKey), accent: window.AREAS[id].accent });
});
return list;
}
function todayOccurrences() {
var t = Schedules.todayISO();
var map = Schedules.rangeByDay(state.schedules, t, t);
return (map[t] || []).filter(function (o) { return o.status !== 'skipped'; });
}
var GC = window.GAME_CONFIG;
function occId(scheduleId, dateISO) { return scheduleId + '|' + dateISO; }
function checkinRec(id) { return (state.checkins && state.checkins[id]) || null; }
function nowHHMM() { var d = new Date(); return (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes(); }
function occState(o) {
var r = checkinRec(occId(o.scheduleId, o.date));
if (r && r.status === 'completed') return 'completed';
if (r && r.status === 'missed') return 'missed';
var today = Schedules.todayISO();
if (o.date < today) return 'awaiting';
if (o.date > today) return 'upcoming';
if (o.anytime) return 'due';
return (o.startTime && o.startTime <= nowHHMM()) ? 'due' : 'upcoming';
}
function stateChip(kind) {
var map = { upcoming: 'st_upcoming', due: 'st_todo', completed: 'st_done', missed: 'st_missed', awaiting: 'st_todo' };
return '<span class="tstate ' + kind + '">' + esc(T(map[kind] || 'st_upcoming')) + '</span>';
}
function occMetaOf(id) {
var parts = id.split('|'), sc = (state.schedules || []).filter(function (s) { return s.id === parts[0]; })[0];
if (!sc) return null;
return { id: id, scheduleId: sc.id, goalId: sc.goalId, prayerKey: sc.prayerKey || null, date: parts[1], startTime: sc.anytime ? null : sc.startTime };
}
function completeOccurrence(id) {
ensureGame();
if (!state.checkins) state.checkins = {};
var r = state.checkins[id];
if (r && r.rewardClaimed) return false;
var meta = occMetaOf(id); if (!meta) return false;
var g = goalById(meta.goalId), statId = g ? g.areaId : null;
var xpGain = GC.xpPerAction, statGain = GC.statPerAction, bondGain = GC.bondPerAction, bmax = GC.bondMax || 100;
var oldLevel = levelInfo(state.progress.xp).level, oldRank = state.progress.rankSeen || getRankForLevel(oldLevel);
state.progress.xp = (state.progress.xp || 0) + xpGain;
applyProgression();
if (!state.progress.stats) state.progress.stats = {};
if (statId) state.progress.stats[statId] = (state.progress.stats[statId] || 0) + statGain;
state.guide.bond = Math.min(bmax, (state.guide.bond || 0) + bondGain);
state.checkins[id] = { id: id, goalId: meta.goalId, prayerKey: meta.prayerKey, date: meta.date, startTime: meta.startTime,
status: 'completed', completedAt: Date.now(), missedAt: null, missReason: null, missCategory: null,
rewardClaimed: true, xp: xpGain, statId: statId, statGain: statGain, bondGain: bondGain };
var newLevel = state.progress.level, newRank = state.progress.rank;
if (rankTierIndex(newRank) > rankTierIndex(oldRank)) {
state.progress.rankSeen = newRank;
state.game.pending = { type: 'ascension', from: oldRank, to: newRank, level: newLevel };
} else if (newLevel > oldLevel && (!state.game.pending)) {
state.game.pending = { type: 'levelup', level: newLevel };
}
persist(); return true;
}
function applyProgression() {
var li = levelInfo(state.progress.xp);
state.progress.level = li.level;
state.progress.rank = getRankForLevel(li.level);
if (!state.progress.rankSeen || rankTierIndex(state.progress.rank) < rankTierIndex(state.progress.rankSeen)) {
state.progress.rankSeen = state.progress.rankSeen || state.progress.rank;
}
return li;
}
var REASON_CAT = { illness: 'illness_or_injury', unexpected: 'unexpected_circumstance', unrealistic: 'goal_unrealistic', voluntary: 'voluntary_choice', forgot: 'forgot', other: 'other' };
function missOccurrence(id, reasonId) {
if (!state.checkins) state.checkins = {};
var r = state.checkins[id];
if (r && r.status === 'completed') return false;
var meta = occMetaOf(id); if (!meta) return false;
state.checkins[id] = { id: id, goalId: meta.goalId, prayerKey: meta.prayerKey, date: meta.date, startTime: meta.startTime,
status: 'missed', completedAt: null, missedAt: Date.now(), missReason: reasonId, missCategory: REASON_CAT[reasonId] || 'other',
rewardClaimed: false, xp: 0, statId: null, statGain: 0, bondGain: 0 };
persist(); return true;
}
function hashStr(s) { var h = 0; for (var i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) | 0; } return Math.abs(h); }
function guideSuccessLine(gid, id) { var n = 3; var i = hashStr(id) % n; return T('gsucc_' + gid + '_' + i); }
function guideMissLine(gid, reasonId) { return T('gmiss_' + reasonId) + ' ' + T('gtag_' + gid); }
function statPoints(id) { return (state.progress.stats && state.progress.stats[id]) || 0; }
function prayerProgressToday() {
var pg = (state.goals || []).filter(isPrayerGoal)[0]; if (!pg) return null;
var occs = todayOccurrences().filter(function (o) { return o.prayerKey; });
if (!occs.length) return null;
var done = occs.filter(function (o) { var r = checkinRec(occId(o.scheduleId, o.date)); return r && r.status === 'completed'; }).length;
return { done: done, target: pg.prayers.length };
}
function weekScan() {
var today = Schedules.todayISO();
var from = Schedules.weekStart(clampArc(today));
var started = state.arcStartedAt ? Schedules.iso(new Date(state.arcStartedAt)) : arcStartISO();
if (started > from) from = started;
var map = Schedules.rangeByDay(state.schedules, from, today), eligible = 0, done = 0;
Object.keys(map).forEach(function (d) {
if (d > today || d < from) return;
map[d].forEach(function (o) {
if (o.status === 'skipped') return;
eligible++;
var r = checkinRec(occId(o.scheduleId, o.date));
if (r && r.status === 'completed') done++;
});
});
return { done: done, eligible: eligible };
}
function awaitingScan() {
var today = Schedules.todayISO();
var lo = arcStartISO(); var back = Schedules.iso(Schedules.addDays(Schedules.parse(today), -7));
if (back > lo) lo = back;
var to = Schedules.iso(Schedules.addDays(Schedules.parse(today), -1));
if (to < lo) return [];
var map = Schedules.rangeByDay(state.schedules, lo, to), res = [];
Object.keys(map).sort().forEach(function (d) {
map[d].forEach(function (o) { if (o.status === 'skipped') return; if (!checkinRec(occId(o.scheduleId, o.date))) res.push(o); });
});
return res;
}
function neglectState() { if (!state.neglect) state.neglect = { events: [], firstExplanationSeen: false }; return state.neglect; }
function ensureRelationships() {
if (!state.guideRelationships) state.guideRelationships = {};
var gid = state.guide && state.guide.id;
if (gid && !state.guideRelationships[gid]) state.guideRelationships[gid] = { bond: state.guide.bond || 0 };
if (gid) state.guideRelationships[gid].bond = state.guide.bond || 0;
}
function voluntaryMisses() {
return Object.keys(state.checkins || {}).map(function (k) { return state.checkins[k]; })
.filter(function (r) { return r && r.status === 'missed' && r.missCategory === 'voluntary_choice'; });
}
function integrityMax() { return (GC.integrityCrystals) || 4; }
function crystalsIntact() { return Math.max(0, integrityMax() - (state.progress.guideStrikes || 0)); }
function evaluateAccountability() {
ensureGame();
var ns = neglectState();
var win = (GC.neglectWindowDays || 7) - 1;
var need = GC.voluntaryMissesPerNeglect || 3;
var perStrike = GC.seriousNeglectPerStrike || 3;
var vm = voluntaryMisses().filter(function (r) { return !r.seriousNeglectEventId; })
.sort(function (a, b) { return (a.date || '') < (b.date || '') ? -1 : 1; });
var created = 0, buffer = [];
for (var i = 0; i < vm.length; i++) {
buffer.push(vm[i]);
while (buffer.length && daysBetweenISO(buffer[0].date, vm[i].date) > win) buffer.shift();
if (buffer.length >= need) {
var evId = 'sn_' + Date.now() + '_' + ns.events.length + '_' + created;
ns.events.push({ id: evId, createdAt: Date.now(), type: 'serious_neglect',
sourceOccurrenceIds: buffer.map(function (r) { return r.id; }) });
buffer.forEach(function (r) { r.seriousNeglectEventId = evId; });
buffer = []; created++;
}
}
var targetStrikes = Math.floor(ns.events.length / perStrike);
var applied = state.progress.guideStrikes || 0;
var newStrikes = Math.max(0, targetStrikes - applied);
if (newStrikes > 0) {
state.progress.guideStrikes = targetStrikes;
state.progress.arcIntegrity = Math.max(0, integrityMax() - targetStrikes);
if (targetStrikes >= (GC.maxStrikes || 4) && state.arcStatus !== 'failed') {
state.arcStatus = 'failed'; state.arcEndedAt = Date.now(); state.arcEndReason = 'integrity_depleted';
}
}
persist();
return { created: created, newStrikes: newStrikes, totalEvents: ns.events.length, strike: state.progress.guideStrikes || 0, gameOver: state.arcStatus === 'failed' };
}
function onVoluntaryMiss() {
var r = evaluateAccountability();
if (r.gameOver) {
state.game.pending = { type: 'gameover', strike: r.strike };
} else if (r.newStrikes > 0) {
state.game.pending = { type: 'cinematic', strike: r.strike };
} else if (r.created > 0) {
var first = !neglectState().firstExplanationSeen;
if (first) neglectState().firstExplanationSeen = true;
state.game.pending = { type: 'neglect', first: first };
}
persist();
}
function changeGuide(newId) {
ensureRelationships();
state.guideRelationships[state.guide.id] = { bond: state.guide.bond || 0 };
state.guide.id = newId;
var rel = state.guideRelationships[newId];
state.guide.bond = rel ? (rel.bond || 0) : 0;
state.guideRelationships[newId] = { bond: state.guide.bond };
persist();
}
var CAT_ORDER = ['study', 'work', 'learning', 'project', 'selfcare', 'errand', 'rest', 'social'];
var CAT_GROWTH = { study: 1, work: 1, learning: 1, project: 1, selfcare: 1 };
function catType(cat) { return CAT_GROWTH[cat] ? 'growth' : 'personal'; }
function activeStatIds() { return activeStats().map(function (s) { return s.id; }); }
function firstActiveStat(list) { var a = activeStatIds(); for (var i = 0; i < list.length; i++) if (a.indexOf(list[i]) >= 0) return list[i]; return 'discipline'; }
function autoStatForCat(cat) {
if (cat === 'study') return 'intellect';
if (cat === 'work') return 'career';
if (cat === 'selfcare') return 'physical';
if (cat === 'learning') { var a = activeStatIds(); return a.indexOf('intellect') >= 0 || a.indexOf('creativity') >= 0 || a.indexOf('career') >= 0 ? firstActiveStat(['intellect', 'creativity', 'career']) : 'intellect'; }
return null;
}
function projectStats() { var a = activeStatIds(); return ['intellect', 'career', 'creativity'].filter(function (s) { return a.indexOf(s) >= 0; }); }
function catNeedsPick(cat) { return cat === 'project' && projectStats().length >= 2; }
function statForCat(cat, chosen) {
if (!CAT_GROWTH[cat]) return null;
if (cat === 'project') { var ps = projectStats(); if (ps.length >= 2) return ps.indexOf(chosen) >= 0 ? chosen : ps[0]; return ps[0] || 'discipline'; }
return autoStatForCat(cat);
}
function calEvents() { if (!state.calEvents) state.calEvents = []; return state.calEvents; }
function calEventById(id) { return calEvents().filter(function (e) { return e.id === id; })[0]; }
function cdDays(dateISO) { if (!dateISO) return null; return daysBetweenISO(Schedules.todayISO(), dateISO); }
function cdLabel(dateISO) { var d = cdDays(dateISO); if (d == null) return ''; if (d < 0) return T('cd_passed'); if (d === 0) return T('cd_today'); if (d === 1) return T('cd_tomorrow'); return T('cd_days').replace('{n}', d); }
function cdClass(dateISO) { var d = cdDays(dateISO); if (d == null) return ''; if (d < 0) return 'past'; if (d === 0) return 'today'; if (d <= 3) return 'soon'; return ''; }
function cdUpcoming() {
return (state.calEvents || []).filter(function (e) { return e.isImportant && cdDays(e.date) >= 0; })
.sort(function (a, b) { var da = cdDays(a.date), db = cdDays(b.date); return da !== db ? da - db : (a.startTime || '').localeCompare(b.startTime || ''); });
}
function calEventsOn(date) { return calEvents().filter(function (e) { return e.date === date; }); }
function hhmmToMin(t) { if (!t) return 0; var p = String(t).split(':'); return (+p[0]) * 60 + (+p[1] || 0); }
function durationMin(ev) { if (ev.allDay) return 24 * 60; return Math.max(0, hhmmToMin(ev.endTime) - hhmmToMin(ev.startTime)); }
function growthXpFor(ev) {
if (ev.category === 'selfcare') return 5;
if (ev.allDay) return GC.growthXpMax || 25;
var mn = durationMin(ev), tiers = GC.growthXpTiers || [[30, 5], [90, 10], [180, 15]];
for (var i = 0; i < tiers.length; i++) if (mn < tiers[i][0]) return tiers[i][1];
return GC.growthXpMax || 25;
}
function overlappingCompletedQuest(ev) {
var occs = (Schedules.rangeByDay(state.schedules, ev.date, ev.date)[ev.date]) || [];
var s = ev.allDay ? 0 : hhmmToMin(ev.startTime), e = ev.allDay ? 1440 : hhmmToMin(ev.endTime);
for (var i = 0; i < occs.length; i++) {
var o = occs[i]; if (o.anytime || !o.startTime) continue;
var r = checkinRec(occId(o.scheduleId, o.date)); if (!(r && r.status === 'completed')) continue;
var ot = hhmmToMin(o.startTime); if (ot >= s && ot <= e) return o;
}
return null;
}
function completeGrowth(id) {
ensureGame(); var ev = calEventById(id); if (!ev || ev.rewardTransactionId) return false;
var xp = growthXpFor(ev);
var oldLevel = levelInfo(state.progress.xp).level, oldRank = state.progress.rankSeen || getRankForLevel(oldLevel);
state.progress.xp = (state.progress.xp || 0) + xp; applyProgression();
if (!state.progress.stats) state.progress.stats = {};
if (ev.statId) state.progress.stats[ev.statId] = (state.progress.stats[ev.statId] || 0) + 1;
ev.completionStatus = 'completed'; ev.rewardXp = xp; ev.rewardTransactionId = 'gr_' + Date.now(); ev.updatedAt = Date.now();
var nl = state.progress.level, nr = state.progress.rank;
if (rankTierIndex(nr) > rankTierIndex(oldRank)) { state.progress.rankSeen = nr; state.game.pending = { type: 'ascension', from: oldRank, to: nr, level: nl }; }
else if (nl > oldLevel && !state.game.pending) { state.game.pending = { type: 'levelup', level: nl }; }
persist(); return true;
}
function linkGrowthToQuest(id) { var ev = calEventById(id); if (ev && !ev.rewardTransactionId) { ev.completionStatus = 'completed'; ev.rewardXp = 0; ev.rewardTransactionId = 'linked'; ev.linkedQuest = true; ev.updatedAt = Date.now(); persist(); } }
function markGrowthNotDone(id) { var ev = calEventById(id); if (ev && !ev.rewardTransactionId) { ev.completionStatus = 'notdone'; ev.updatedAt = Date.now(); persist(); } }
function saveCalEvent(f) {
if (!state.calEvents) state.calEvents = [];
var gtype = catType(f.category);
var statId = statForCat(f.category, f.statId);
if (f.id) {
state.calEvents = state.calEvents.map(function (e) {
if (e.id !== f.id) return e;
return Object.assign({}, e, { title: f.title, date: f.date, startTime: f.startTime, endTime: f.endTime, allDay: !!f.allDay, notes: f.notes || '', category: f.category, type: gtype, statId: statId, isImportant: !!f.isImportant, updatedAt: Date.now() });
});
} else {
state.calEvents.push({ id: 'ce_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5), category: f.category, type: gtype, title: f.title, date: f.date, startTime: f.startTime, endTime: f.endTime, allDay: !!f.allDay, notes: f.notes || '', statId: statId, isImportant: !!f.isImportant, completionStatus: 'pending', rewardTransactionId: null, rewardXp: 0, linkedQuest: false, createdAt: Date.now(), updatedAt: Date.now() });
}
persist();
}
function deleteCalEvent(id) { state.calEvents = (state.calEvents || []).filter(function (e) { return e.id !== id; }); persist(); }
function syncEvForm() {
if (!calForm) return; var g = function (id) { var e = document.getElementById(id); return e ? e.value : undefined; };
var t = g('ev-title'); if (t !== undefined) calForm.title = t;
var d = g('ev-date'); if (d !== undefined) calForm.date = d;
var n = g('ev-notes'); if (n !== undefined) calForm.notes = n;
var ad = document.getElementById('ev-allday'); if (ad) calForm.allDay = !!ad.checked;
var imp = document.getElementById('ev-important'); if (imp) calForm.isImportant = !!imp.checked;
var s = g('ev-start'); if (s !== undefined) calForm.startTime = s;
var e2 = g('ev-end'); if (e2 !== undefined) calForm.endTime = e2;
}
function guideHead(gid, gm) {
return '<span class="disc-face"><img src="' + window.guideAsset(gid) + '" alt="" draggable="false"></span>' +
'<span class="disc-name" style="color:' + gm.accent + '">' + esc(T(gm.nameKey)) + '</span>';
}
function renderGameIntro() {
var step = state.game.introStep || 0;
var gid = (state.guide && state.guide.id) || 'wise', gm = window.GUIDES[gid];
var acc = gm.accent;
function guideBlock(key) {
return '<div class="disc fadein d1" style="--accent:' + acc + '">' +
'<div class="disc-head">' + guideHead(gid, gm) + '</div>' +
'<p class="disc-say">' + esc(T(key)).replace(/\n/g, '<br>') + '</p></div>';
}
function shell(inner, ctaKey, last) {
var back = step > 0 ? '<button class="btn ghost back" data-gintro="back">← ' + esc(T('nav_back')) + '</button>' : '';
return '<div class="gintro"><div class="gi-dots" aria-hidden="true">' +
[0, 1, 2, 3, 4].map(function (i) { return '<i class="' + (i === step ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
'<div class="gi-content fadein">' + inner + '</div>' +
'<div class="btnrow gi-nav">' + back +
'<button class="btn" data-gintro="' + (last ? 'done' : 'next') + '">' + esc(T(ctaKey)) + ' <span class="arrow">→</span></button>' +
'</div></div>';
}
if (step === 0) {
return shell(
'<div class="center"><div class="kicker" style="color:' + acc + '">' + esc(T('day1_kick')) + '</div>' +
'<h1 class="title">' + esc(T('day1_title')) + '</h1><div class="divider"></div></div>' +
'<div class="gi-hero">' + heroCharImg() +
'<div class="gi-rankline">' + esc(rankLabel('E')) + '</div></div>' +
guideBlock('g1_' + gid), 'nav_continue', false);
}
if (step === 1) {
var demo = (function () {
var ex = firstDemoAction();
return '<div class="gi-demo"><span class="demo-tag">' + esc(T('demo_tag')) + '</span>' +
'<div class="cal-occ demo" style="--accent:' + ex.accent + '"><span class="occ-time">' + esc(ex.time) + '</span>' +
'<span class="occ-name">' + esc(ex.name) + '</span></div>' +
'<div class="gi-reward"><span>+ ' + esc(T('xp_word')) + '</span><span>+ ' + esc(ex.stat) + '</span></div></div>';
})();
return shell(
'<div class="center"><div class="kicker" style="color:' + acc + '">' + esc(T('loop_kick')) + '</div></div>' +
'<div class="gi-flow">' + ['dl_real', 'dl_checkin', 'dl_progress'].map(function (k, i) {
return (i ? '<span class="fl-arrow">→</span>' : '') + '<span class="fl-step">' + esc(T(k)) + '</span>';
}).join('') + '</div>' +
'<p class="gi-body">' + esc(T('loop_body')).replace(/\n/g, '<br>') + '</p>' + demo, 'nav_continue', false);
}
if (step === 2) {
var ladder = window.RANK_ORDER.map(function (r, i) {
return (i ? '<span class="fl-arrow">→</span>' : '') + '<span class="rk' + (r === 'E' ? ' on' : '') + '">' + r + '</span>';
}).join('');
return shell(
'<div class="center"><div class="kicker" style="color:' + acc + '">' + esc(T('prog_kick')) + '</div></div>' +
'<div class="gi-flow">' + [T('xp_word'), T('level_word'), T('rank_word')].map(function (w, i) {
return (i ? '<span class="fl-arrow">→</span>' : '') + '<span class="fl-step">' + esc(w) + '</span>';
}).join('') + '</div>' +
'<div class="gi-rankline big">' + esc(rankLabel('E')) + '</div>' +
'<div class="rk-ladder">' + ladder + '</div>' +
'<p class="gi-body">' + esc(T('prog_body')).replace(/\n/g, '<br>') + '</p>', 'nav_continue', false);
}
if (step === 3) {
var bond = (state.guide && typeof state.guide.bond === 'number') ? state.guide.bond : 0;
var integ = state.progress.arcIntegrity;
return shell(
'<div class="center"><div class="kicker" style="color:' + acc + '">' + esc(T('bi_kick')) + '</div></div>' +
'<div class="bi-block"><div class="bi-lbl">' + esc(T('bond_title')) + '</div>' + bondGauge(bond) + '</div>' +
'<div class="bi-block"><div class="bi-lbl">' + esc(T('integrity_title')) + '</div><div class="bi-cryst">' + crystals(integ) + '</div></div>' +
'<p class="gi-body">' + esc(T('bi_body')).replace(/\n/g, '<br>') + '</p>' +
'<div class="bi-note">' + esc(T('bi_note')) + '</div>', 'nav_continue', false);
}
var dests = [['today', 'nav_today', 'nav_today_d'], ['calendar', 'nav_calendar', 'nav_calendar_d'],
['journal', 'nav_journal', 'nav_journal_d'], ['progress', 'nav_progress', 'nav_progress_d'],
['settings', 'nav_settings', 'nav_settings_d']];
return shell(
'<div class="center"><div class="kicker" style="color:' + acc + '">' + esc(T('yg_title')) + '</div></div>' +
'<div class="yg-list">' + dests.map(function (d) {
return '<div class="yg-row"><span class="yg-ico">' + navIcon(d[0]) + '</span>' +
'<span class="yg-txt"><b>' + esc(T(d[1])) + '</b><span>' + esc(T(d[2])) + '</span></span></div>';
}).join('') + '</div>' +
guideBlock('g5_' + gid), 'yg_cta', true);
}
function firstDemoAction() {
var occ = todayOccurrences()[0];
if (occ) {
var g = goalById(occ.goalId), ar = g ? window.AREAS[g.areaId] : null;
return { time: occ.startTime || T('cal_anytime'), name: occName(occ),
accent: ar ? ar.accent : 'var(--frost)', stat: ar ? T(ar.nameKey) : T('stat_discipline') };
}
return { time: '18:00', name: T('gn_gym'), accent: window.AREAS.physical.accent, stat: T('area_physical') };
}
function navIcon(tab) {
var P = {
today: '<path d="M4 5h16v15H4zM4 9h16M8 3v4M16 3v4" fill="none" stroke="currentColor" stroke-width="1.5"/>',
calendar: '<path d="M4 6h16v14H4zM4 10h16M9 4v3M15 4v3" fill="none" stroke="currentColor" stroke-width="1.4"/>',
journal: '<path d="M6 4h11a2 2 0 0 1 2 2v14H8a2 2 0 0 0-2 2V4zM9 9h7M9 13h7" fill="none" stroke="currentColor" stroke-width="1.4"/>',
progress: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2" fill="none" stroke="currentColor" stroke-width="1.5"/>',
settings: '<path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 12h2M18 12h2M12 4v2M12 18v2" fill="none" stroke="currentColor" stroke-width="1.4"/>'
};
return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (P[tab] || '') + '</svg>';
}
function bottomNav() {
var tab = state.game.tab || 'today';
var items = [['today', 'nav_today'], ['calendar', 'nav_calendar'], ['journal', 'nav_journal'], ['progress', 'nav_progress'], ['settings', 'nav_settings']];
return '<nav class="gamenav" role="navigation">' + items.map(function (it) {
return '<button class="gn-item' + (tab === it[0] ? ' on' : '') + '" data-gtab="' + it[0] + '" aria-current="' + (tab === it[0]) + '">' +
'<span class="gn-ico">' + navIcon(it[0]) + '</span><span class="gn-lbl">' + esc(T(it[1])) + '</span></button>';
}).join('') + '</nav>';
}
function screenDashboard() {
if (window.ARC01UI && window.ARC01UI.dashboard) {   // ARC01 : nouveau Today (même données, mêmes actions)
return window.ARC01UI.dashboard({ state: state, T: T, esc: esc, GC: GC, arcDayInfo: arcDayInfo, levelInfo: levelInfo, rankOf: rankOf, rankLabel: rankLabel,
getRankForLevel: getRankForLevel, nextRankTier: nextRankTier, todayOccurrences: todayOccurrences, awaitingScan: awaitingScan, occState: occState, occId: occId,
occName: occName, occNeedsTime: occNeedsTime, occArea: occArea, checkinRec: checkinRec, weekScan: weekScan, activeStats: activeStats, statPoints: statPoints,
statLevelOf: statLevelOf, prayerProgressToday: prayerProgressToday, guideHead: guideHead, heroCharImg: heroCharImg, crystals: crystals,
bottomNav: bottomNav, checkinOverlay: checkinOverlay });
}
var gid = (state.guide && state.guide.id) || 'wise', gm = window.GUIDES[gid];
var di = arcDayInfo();
var li = levelInfo(state.progress.xp);
var lv = li.level, inLevel = li.inLevel, need = li.need;
var xpPct = Math.max(0, Math.min(100, Math.round(inLevel / need * 100)));
var bond = (state.guide && typeof state.guide.bond === 'number') ? state.guide.bond : 0;
var bondMax = (window.GAME_CONFIG && window.GAME_CONFIG.bondMax) || 100;
var hero = '<div class="dash-hero">' +
'<div class="dh-figure">' + heroCharImg() + '</div>' +
'<div class="dh-meta">' +
'<div class="dh-brand">ARC01</div>' +
'<div class="dh-day">' + esc(T('dash_day').replace('{d}', di.day).replace('{n}', di.total)) + ' · <span class="dh-left">' + esc(T('dash_left').replace('{n}', di.left)) + '</span></div>' +
'<div class="dh-rank">' + esc(rankLabel(rankOf())) + '</div>' +
'<div class="dh-xp"><div class="dh-xptop"><span>' + esc(T('level_word')) + ' ' + lv + '</span><span>' + inLevel + ' / ' + need + ' ' + esc(T('xp_word')) + '</span></div>' +
'<div class="xpbar"><span style="width:' + xpPct + '%"></span></div></div>' +
'<div class="dh-integ">' + crystals(state.progress.arcIntegrity) + '</div>' +
'</div></div>';
var gmsg = di.day === 1 ? T('gd_' + gid) : T('gd_' + gid);
var guide = '<div class="dash-guide disc" style="--accent:' + gm.accent + '">' +
'<div class="disc-head">' + guideHead(gid, gm) +
'<span class="dg-bond">' + esc(T('bond_short')) + ' ' + bond + ' / ' + bondMax + '</span></div>' +
'<p class="disc-say">' + esc(gmsg) + '</p></div>';
var awaiting = awaitingScan();
var confirmSec = awaiting.length ? '<section class="dash-sec confirm-sec"><h2 class="sec-h warn">' + esc(T('confirm_title')) + '</h2>' +
'<p class="confirm-sub">' + esc(T('confirm_sub')) + '</p><div class="tact-list">' + awaiting.map(function (o) { return actionRow(o); }).join('') + '</div></section>' : '';
var occs = todayOccurrences().slice().sort(function (a, b) {
if (a.anytime && !b.anytime) return 1; if (!a.anytime && b.anytime) return -1;
return (a.startTime || '') < (b.startTime || '') ? -1 : 1;
});
var pp = prayerProgressToday();
var prayChip = pp ? '<span class="pray-chip">' + esc(T('pr_progress').replace('{a}', pp.done).replace('{b}', pp.target)) + '</span>' : '';
var todayList = occs.length ? occs.map(function (o) { return actionRow(o); }).join('') : '<div class="tact-empty">' + esc(T('today_empty')) + '</div>';
var today = '<section class="dash-sec"><h2 class="sec-h">' + esc(T('nav_today')) + prayChip + '</h2><div class="tact-list">' + todayList + '</div></section>';
var ws = weekScan();
var weekBody;
if (ws.done > 0 && ws.eligible > 0) {
var pct = Math.round(ws.done / ws.eligible * 100);
weekBody = '<div class="week-stat"><div class="week-line">' + esc(T('week_actions').replace('{a}', ws.done).replace('{b}', ws.eligible)) + '</div>' +
'<div class="week-bar"><span style="width:' + pct + '%"></span></div><div class="week-pct">' + pct + ' %</div></div>';
} else {
weekBody = '<div class="week-new">' + esc(T('week_new')) + '</div>';
}
var week = '<section class="dash-sec"><h2 class="sec-h">' + esc(T('week_title')) + '</h2>' + weekBody + '</section>';
var stats = '<section class="dash-sec"><h2 class="sec-h">' + esc(T('prog_kick')) + '</h2>' +
'<div class="stat-list">' + activeStats().map(function (s) {
return '<div class="stat-row"' + (s.accent ? ' style="--accent:' + s.accent + '"' : '') + '>' +
'<span class="stat-name">' + esc(s.name) + '</span><span class="stat-lv">' + esc(T('lv_abbr')) + ' ' + statLevelOf(statPoints(s.id)) + '</span></div>';
}).join('') + '</div></section>';
return '<div class="gamewrap">' +
'<div class="gamescreen dashboard">' + hero + guide + confirmSec + today + week + stats + '</div>' +
bottomNav() + checkinOverlay() + '</div>';
}
function actionRow(o) {
var ar = occArea(o), acc = ar ? ar.accent : 'var(--frost)';
var kind = occState(o);
var id = occId(o.scheduleId, o.date);
var timeHtml = occNeedsTime(o) ? '<span class="tact-time warn">' + esc(T('time_todefine')) + '</span>'
: '<span class="tact-time">' + esc(o.startTime || T('cal_anytime')) + '</span>';
return '<button class="tact tappable' + (kind === 'completed' ? ' done' : '') + '" data-ciopen="' + id + '" style="--accent:' + acc + '">' +
timeHtml + '<span class="tact-name">' + esc(occName(o)) + '</span>' + stateChip(kind) + '</button>';
}
function checkinOverlay() {
if (!ciSel) return '';
var meta = occMetaOf(ciSel); if (!meta) return '';
var g = goalById(meta.goalId), ar = g ? window.AREAS[g.areaId] : null, acc = ar ? ar.accent : 'var(--frost)';
var gid = (state.guide && state.guide.id) || 'wise', gm = window.GUIDES[gid];
var nm = meta.prayerKey ? T('pray_' + meta.prayerKey) : goalDisplayName(g);
var rec = checkinRec(ciSel);
function panel(inner) {
return '<div class="ad-scrim" data-ciclose="1"></div><div class="ad-panel ci-panel" style="--accent:' + acc + '" role="dialog" aria-modal="true">' +
'<button class="ad-x" data-ciclose="1" aria-label="close">✕</button>' + (window.ARC01UI && window.ARC01UI.questBanner ? window.ARC01UI.questBanner(state, ar, meta) : '') + inner + '</div>';
}
function rows() {
var r = '<div class="adr"><span>' + esc(T('ci_quest')) + '</span><b>' + esc(nm) + '</b></div>' +
'<div class="adr"><span>' + esc(T('ad_time')) + '</span><b>' + esc(meta.startTime || T('cal_anytime')) + '</b></div>';
if (ar) r += '<div class="adr"><span>' + esc(T('ci_stat')) + '</span><b>' + esc(T(ar.nameKey)) + '</b></div>';
return r;
}
if (ciView === 'ask' && rec && rec.status === 'completed') {
return panel('<div class="ci-kick" style="color:' + acc + '">' + esc(T('ci_already')) + '</div>' +
'<div class="ci-name">' + esc(nm) + '</div><div class="ad-rows">' + rows() + '</div>' +
'<div class="ci-reward"><span>+' + rec.xp + ' ' + esc(T('xp_word')) + '</span>' + (rec.statId ? '<span>+' + rec.statGain + ' ' + esc(T(window.AREAS[rec.statId] ? window.AREAS[rec.statId].nameKey : 'stat_discipline')) + '</span>' : '') + '<span>+' + rec.bondGain + ' ' + esc(T('bond_short')) + '</span></div>' +
'<div class="ad-actions single"><button class="btn ghost" data-ciclose="1">' + esc(T('nav_continue')) + '</button></div>');
}
if (ciView === 'ask') {
return panel('<div class="ci-name">' + esc(nm) + '</div><div class="ad-rows">' + rows() + '</div>' +
'<p class="ci-ask">' + esc(T('ci_q')) + '</p>' +
'<div class="ad-actions"><button class="btn" data-ci="yes">' + esc(T('ci_yes')) + '</button>' +
'<button class="btn ghost" data-ci="no">' + esc(T('ci_no')) + '</button></div>');
}
if (ciView === 'result') {
var line = guideSuccessLine(gid, ciSel);
var statName = rec && rec.statId ? T(window.AREAS[rec.statId] ? window.AREAS[rec.statId].nameKey : 'stat_discipline') : '';
return panel('<div class="ci-done fadein">' +
'<div class="ci-seal" aria-hidden="true">✦</div>' +
'<div class="ci-kick" style="color:' + acc + '">' + esc(T('ci_done_title')) + '</div>' +
'<div class="ci-reward big"><span>+' + (rec ? rec.xp : GC.xpPerAction) + ' ' + esc(T('xp_word')) + '</span>' +
(statName ? '<span>+' + (rec ? rec.statGain : 1) + ' ' + esc(statName) + '</span>' : '') +
'<span>+' + (rec ? rec.bondGain : 1) + ' ' + esc(T('bond_short')) + '</span></div>' +
'<div class="disc ci-guide" style="--accent:' + gm.accent + '"><div class="disc-head">' + guideHead(gid, gm) + '</div>' +
'<p class="disc-say">' + esc(line) + '</p></div>' +
'<div class="ad-actions single"><button class="btn" data-ciclose="1">' + esc(T('nav_continue')) + ' <span class="arrow">→</span></button></div></div>');
}
if (ciView === 'reasons') {
var reasons = [['illness', 'rs_illness'], ['unexpected', 'rs_unexpected'], ['unrealistic', 'rs_unrealistic'], ['voluntary', 'rs_voluntary'], ['forgot', 'rs_forgot'], ['other', 'rs_other']];
return panel('<div class="ci-name">' + esc(nm) + '</div>' +
'<p class="ci-ask">' + esc(T('ci_reason_q')) + '</p>' +
'<div class="ci-reasons">' + reasons.map(function (r) {
return '<button class="ci-reason" data-cireason="' + r[0] + '">' + esc(T(r[1])) + '</button>';
}).join('') + '</div>');
}
var mcat = rec && rec.missReason ? rec.missReason : (ciReason || 'other');
var mline = guideMissLine(gid, mcat);
return panel('<div class="ci-kick" style="color:' + acc + '">' + esc(T('ci_missed_title')) + '</div>' +
'<div class="ci-name">' + esc(nm) + '</div>' +
'<div class="disc ci-guide" style="--accent:' + gm.accent + '"><div class="disc-head">' + guideHead(gid, gm) + '</div>' +
'<p class="disc-say">' + esc(mline) + '</p></div>' +
'<div class="ad-actions single"><button class="btn ghost" data-ciclose="1">' + esc(T('nav_continue')) + '</button></div>');
}
function cdUpcomingSummary() {
var up = cdUpcoming(); if (!up.length) return '';
var rows = up.slice(0, 3).map(function (e) {
return '<button class="cd-up-row" data-evsel="' + e.id + '"><span class="cd-up-name">' + esc(e.title) + '</span><span class="cd-up-cd ' + cdClass(e.date) + '">' + esc(cdLabel(e.date)) + '</span></button>';
}).join('');
return '<section class="cd-upcoming fadein d1"><div class="cd-up-h">' + esc(T('cd_upcoming')) + '</div>' + rows + '</section>';
}
function screenGameCalendar() {
if (!calAnchor) calAnchor = calView === 'week' ? Schedules.weekStart(clampArc(Schedules.todayISO())) : clampArc(Schedules.todayISO());
var label = calView === 'day' ? fmtDay(clampArc(calAnchor)) : calHeaderLabel();
var view = calView === 'week' ? calWeek() : calView === 'month' ? calMonth() : calDayAgenda(clampArc(calAnchor));
var body = '<div class="gamescreen">' +
'<div class="center fadein"><div class="kicker">' + esc(T('nav_calendar')) + '</div>' +
'<h1 class="title" style="font-size:clamp(22px,6.5vw,30px)">' + esc(T('cal_title')) + '</h1></div>' +
cdUpcomingSummary() +
'<div class="cal-toolbar fadein d1">' +
'<div class="cal-views"><button class="cal-vbtn' + (calView === 'day' ? ' on' : '') + '" data-calview="day">' + esc(T('view_day')) + '</button>' +
'<button class="cal-vbtn' + (calView === 'week' ? ' on' : '') + '" data-calview="week">' + esc(T('view_week')) + '</button>' +
'<button class="cal-vbtn' + (calView === 'month' ? ' on' : '') + '" data-calview="month">' + esc(T('view_month')) + '</button></div>' +
'<div class="cal-nav"><button data-calnav="-1" aria-label="prev">‹</button><span class="cal-label">' + esc(label) + '</span><button data-calnav="1" aria-label="next">›</button></div>' +
'</div>' +
'<div class="cal-view fadein d1">' + view + '</div>' +
(calView === 'day' ? '<div class="btnrow" style="max-width:460px;margin:14px auto 0"><button class="btn ghost" data-addev="1">+ ' + esc(T('cal_add')) + '</button></div>' : '') +
actionOverlay() + eventOverlay() + '</div>';
return '<div class="gamewrap">' + body + bottomNav() + '</div>';
}
function calDayAgenda(dateISO) {
var occs = ((Schedules.rangeByDay(state.schedules, dateISO, dateISO))[dateISO] || []).filter(function (o) { return o.status !== 'skipped'; });
var items = [];
occs.forEach(function (o) {
items.push({ kind: 'quest', sort: o.anytime ? 2400 : hhmmToMin(o.startTime), time: o.anytime ? T('cal_anytime') : (o.startTime || ''), name: occName(o), acc: (occArea(o) ? occArea(o).accent : 'var(--frost)'), occ: o, needtime: occNeedsTime(o), done: (function () { var r = checkinRec(occId(o.scheduleId, o.date)); return r && r.status === 'completed'; })() });
});
calEventsOn(dateISO).forEach(function (e) {
items.push({ kind: e.type, sort: e.allDay ? -1 : hhmmToMin(e.startTime), time: e.allDay ? T('ev_allday') : (e.startTime || ''), name: e.title, ev: e, done: e.completionStatus === 'completed' });
});
items.sort(function (a, b) { return a.sort - b.sort; });
if (!items.length) return '<div class="cal-empty">' + esc(T('cal_empty')) + '</div>';
return '<div class="agenda">' + items.map(function (it) {
if (it.kind === 'quest') {
return '<button class="agrow quest' + (it.done ? ' done' : '') + '" data-occ="' + it.occ.scheduleId + '|' + it.occ.date + '" style="--accent:' + it.acc + '">' +
'<span class="ag-time' + (it.needtime ? ' warn' : '') + '">' + esc(it.needtime ? T('time_todefine') : it.time) + '</span>' +
'<span class="ag-name">' + esc(it.name) + '</span><span class="ag-badge q">' + esc(T('badge_quest')) + '</span></button>';
}
var growth = it.kind === 'growth';
return '<button class="agrow ' + it.kind + (it.done ? ' done' : '') + (it.ev.isImportant ? ' important' : '') + '" data-evsel="' + it.ev.id + '">' +
'<span class="ag-time">' + esc(it.time) + '</span><span class="ag-name">' + esc(it.name) + '</span>' +
'<span class="ag-badge ' + (growth ? 'g' : 'p') + '">' + esc(T(growth ? 'ev_growth' : 'ev_personal')) + '</span>' +
(it.ev.isImportant ? '<span class="ag-cd ' + cdClass(it.ev.date) + '">' + esc(cdLabel(it.ev.date)) + '</span>' : '') + '</button>';
}).join('') + '</div>';
}
function eventOverlay() {
if (!calEvSel && calEvView !== 'form') return '';
function panel(inner, acc) { return '<div class="ad-scrim" data-evclose="1"></div><div class="ad-panel ev-panel" style="--accent:' + (acc || 'var(--frost)') + '" role="dialog" aria-modal="true"><button class="ad-x" data-evclose="1" aria-label="close">✕</button>' + inner + '</div>'; }
var stats = activeStats();
if (calEvView === 'form') {
var f = calForm || {};
var isG = !!(f.category && CAT_GROWTH[f.category]);
var xpPrev = isG ? growthXpFor({ category: f.category, allDay: f.allDay, startTime: f.startTime, endTime: f.endTime }) : 0;
var statName = function (id) { return id === 'discipline' ? T('stat_discipline') : (window.AREAS[id] ? T(window.AREAS[id].nameKey) : id); };
var catList = CAT_ORDER.map(function (c) {
return '<button class="ev-cat' + (f.category === c ? ' on' : '') + (CAT_GROWTH[c] ? ' g' : '') + '" data-evcat="' + c + '">' +
'<b>' + esc(T('cat_' + c)) + '</b><span>' + esc(T('cat_' + c + '_ex')) + '</span></button>';
}).join('');
var tail = '';
if (f.category && isG) {
var derived = statForCat(f.category, f.statId);
var develops;
if (catNeedsPick(f.category)) {
develops = '<div class="ev-typeq">' + esc(T('ev_develops')) + '</div><div class="gb-chips">' +
projectStats().map(function (id) { return '<button class="gb-chip' + (derived === id ? ' on' : '') + '" data-evstat="' + id + '">' + esc(statName(id)) + '</button>'; }).join('') + '</div>';
} else {
develops = '<div class="ev-typeq">' + esc(T('ev_develops')) + '</div><div class="ev-devfixed">' + esc(statName(derived)) + '</div>';
}
tail = '<div class="ev-develops">' + develops +
'<div class="ev-reward"><span>' + esc(T('ev_reward_pre')) + '</span><b>+' + xpPrev + ' ' + esc(T('xp_word')) + ' · +1 ' + esc(statName(derived)) + '</b></div></div>';
} else if (f.category) {
tail = '<div class="ev-personal-note">' + esc(T('ev_personal_note')) + '</div>';
}
return panel(
'<div class="ev-kick">' + esc(f.id ? T('ad_edit') : T('ev_new')) + '</div>' +
'<div class="ev-form">' +
'<label class="evf">' + esc(T('ev_title')) + '<input type="text" id="ev-title" value="' + esc(f.title || '') + '"></label>' +
'<label class="evf">' + esc(T('ad_date')) + '<input type="date" id="ev-date" value="' + esc(f.date || '') + '"></label>' +
'<label class="evf-check"><input type="checkbox" id="ev-allday"' + (f.allDay ? ' checked' : '') + '><span class="cbx"></span>' + esc(T('ev_allday')) + '</label>' +
(f.allDay ? '' : '<div class="ev-times"><label>' + esc(T('sc_start')) + '<input type="time" id="ev-start" value="' + esc(f.startTime || '09:00') + '"></label><span class="sc-dash">→</span><label>' + esc(T('sc_end')) + '<input type="time" id="ev-end" value="' + esc(f.endTime || '10:00') + '"></label></div>') +
'<label class="evf">' + esc(T('ev_notes')) + '<input type="text" id="ev-notes" value="' + esc(f.notes || '') + '"></label>' +
'<label class="evf-check cd-toggle"><input type="checkbox" id="ev-important"' + (f.isImportant ? ' checked' : '') + '><span class="cbx"></span><span class="cd-tog-txt"><b>' + esc(T('cd_imp_title')) + '</b><span>' + esc(T('cd_imp_desc')) + '</span></span></label>' +
'<div class="ev-typeq">' + esc(T('ev_category')) + '</div>' +
'<div class="ev-cats">' + catList + '</div>' + tail +
'<div class="ad-actions single"><button class="btn" data-evsave="1"' + ((f.title && f.date && f.category) ? '' : ' disabled') + '>' + esc(T('ad_save')) + '</button></div>' +
'</div>', isG ? 'var(--frost-bright)' : 'var(--faint)');
}
var ev = calEventById(calEvSel); if (!ev) return '';
var acc = ev.type === 'growth' ? 'var(--frost-bright)' : 'var(--faint)';
var timeStr = ev.allDay ? T('ev_allday') : ((ev.startTime || '') + (ev.endTime ? ' → ' + ev.endTime : ''));
var sName = ev.statId ? (ev.statId === 'discipline' ? T('stat_discipline') : (window.AREAS[ev.statId] ? T(window.AREAS[ev.statId].nameKey) : ev.statId)) : '';
if (calEvView === 'complete') {
return panel('<div class="ev-kick" style="color:' + acc + '">' + esc(ev.title) + '</div><p class="ci-ask">' + esc(T('ev_complete_q')) + '</p>' +
'<div class="ad-actions"><button class="btn" data-evdone="yes">' + esc(T('ev_yes')) + '</button><button class="btn ghost" data-evdone="no">' + esc(T('ci_no')) + '</button></div>', acc);
}
if (calEvView === 'dupe') {
return panel('<div class="ev-kick" style="color:' + acc + '">' + esc(ev.title) + '</div><p class="ci-ask">' + esc(T('ev_dupe_q')) + '</p>' +
'<div class="ad-actions"><button class="btn ghost" data-evdupe="yes">' + esc(T('ev_yes')) + '</button><button class="btn" data-evdupe="no">' + esc(T('ci_no')) + '</button></div>', acc);
}
if (calEvView === 'reward') {
return panel('<div class="ci-done fadein"><div class="ci-seal">✦</div><div class="ci-kick" style="color:' + acc + '">' + esc(T('ci_done_title')) + '</div>' +
'<div class="ci-reward big"><span>+' + (ev.rewardXp || 0) + ' ' + esc(T('xp_word')) + '</span>' + (ev.statId ? '<span>+1 ' + esc(sName) + '</span>' : '') + '</div>' +
'<div class="ad-actions single"><button class="btn" data-evclose="1">' + esc(T('nav_continue')) + '</button></div></div>', acc);
}
var rewarded = ev.rewardTransactionId && ev.rewardXp > 0;
var rows = '<div class="adr"><span>' + esc(T('ad_time')) + '</span><b>' + esc(timeStr) + '</b></div>' +
(ev.isImportant ? '<div class="adr"><span>' + esc(T('cd_imp_title')) + '</span><b class="cd-val ' + cdClass(ev.date) + '">' + esc(cdLabel(ev.date)) + '</b></div>' : '') +
'<div class="adr"><span>' + esc(T('ev_type')) + '</span><b>' + esc(T(ev.type === 'growth' ? 'ev_growth' : 'ev_personal')) + '</b></div>' +
(ev.type === 'growth' && ev.statId ? '<div class="adr"><span>' + esc(T('ev_develops')) + '</span><b>' + esc(sName) + '</b></div>' : '') +
(ev.notes ? '<div class="adr"><span>' + esc(T('ev_notes')) + '</span><b>' + esc(ev.notes) + '</b></div>' : '');
var actions = '';
if (ev.type === 'growth' && ev.completionStatus === 'completed') { actions = '<div class="ev-reward"><b>+' + (ev.rewardXp || 0) + ' ' + esc(T('xp_word')) + (ev.statId ? ' · +1 ' + esc(sName) : '') + '</b></div>'; }
else if (ev.type === 'growth') { actions = '<button class="btn" data-evcomplete="' + ev.id + '">' + esc(T('ev_complete')) + '</button>'; }
return panel('<div class="ev-kick" style="color:' + acc + '">' + esc(T(ev.type === 'growth' ? 'ev_growth' : 'ev_personal')) + '</div>' +
'<div class="ci-name">' + esc(ev.title) + (ev.completionStatus === 'completed' ? ' <span class="occ-badge">' + esc(T('st_done')) + '</span>' : '') + '</div>' +
'<div class="ad-rows">' + rows + '</div>' + (actions ? '<div style="margin:12px 0">' + actions + '</div>' : '') +
'<div class="ad-actions"><button class="btn ghost" data-evedit="' + ev.id + '">' + esc(T('ad_edit')) + '</button><button class="btn ghost danger" data-evdel="' + ev.id + '">' + esc(T('ev_delete')) + '</button></div>', acc);
}
function shellScreen(kick, titleKey, bodyHtml) {
return '<div class="gamewrap"><div class="gamescreen">' +
'<div class="center fadein"><div class="kicker">' + esc(T(kick)) + '</div>' +
'<h1 class="title" style="font-size:clamp(22px,6.5vw,30px)">' + esc(T(titleKey)) + '</h1><div class="divider"></div></div>' +
bodyHtml + '</div>' + bottomNav() + '</div>';
}
var MOODS = [
{ id: 'happy', c: '#d9b26a' }, { id: 'energetic', c: '#c67f4d' },
{ id: 'calm', c: '#7fb0d8' }, { id: 'okay', c: '#9aa7b8' },
{ id: 'tired', c: '#9a93b8' }, { id: 'anxious', c: '#8f7bb0' },
{ id: 'stressed', c: '#a85a5f' }, { id: 'sad', c: '#5b7fb0' }
];
function moodC(id) { for (var i = 0; i < MOODS.length; i++) if (MOODS[i].id === id) return MOODS[i].c; return 'var(--frost)'; }
function jEntries() { if (!state.journal) state.journal = { entries: {} }; if (!state.journal.entries) state.journal.entries = {}; return state.journal.entries; }
function jGet(date) { return jEntries()[date] || null; }
function jEnsure(date, arcDay) {
var e = jEntries()[date];
if (!e) { e = { id: 'j_' + date, date: date, arcDay: arcDay, mood: null, reflection: { didRight: '', couldImprove: '', improveTomorrow: '' }, freeThoughts: '', createdAt: Date.now(), updatedAt: Date.now() }; jEntries()[date] = e; }
if (!e.reflection) e.reflection = { didRight: '', couldImprove: '', improveTomorrow: '' };
return e;
}
function jArcDay() { var t = arcDayInfo().total; if (state.journalDevDay) return Math.max(1, Math.min(t, state.journalDevDay)); return arcDayInfo().day; }
function jDate() { return Schedules.iso(Schedules.addDays(Schedules.parse(arcStartISO()), jArcDay() - 1)); }
function arcDayForDate(date) { return daysBetweenISO(arcStartISO(), date) + 1; }
function daySummary(date) {
var done = 0, missed = 0, xp = 0;
Object.keys(state.checkins || {}).forEach(function (k) {
var r = state.checkins[k]; if (!r || r.date !== date) return;
if (r.status === 'completed') { done++; xp += (r.xp || 0); }
else if (r.status === 'missed') { missed++; }
});
return { done: done, missed: missed, xp: xp };
}
function moodChip(id, selected, onAttr) {
return '<button class="mood-chip' + (selected ? ' on' : '') + '" ' + onAttr + '="' + id + '" style="--mc:' + moodC(id) + '" aria-pressed="' + !!selected + '">' +
'<span class="mood-dot"></span><span class="mood-lbl">' + esc(T('mood_' + id)) + '</span>' + (selected ? '<span class="mood-check">✓</span>' : '') + '</button>';
}
function moodGrid(selId, onAttr) {
return '<div class="mood-grid">' + MOODS.map(function (m) { return moodChip(m.id, selId === m.id, onAttr); }).join('') + '</div>';
}
function reflectField(entry, key, qKey, idPrefix) {
var val = (entry.reflection && entry.reflection[key]) || '';
return '<div class="jfield"><label class="jq">' + esc(T(qKey)) + '</label>' +
'<textarea class="jinput" rows="2" data-jfield="' + key + '" data-jdate="' + entry.date + '" id="' + idPrefix + '-' + key + '" placeholder="' + esc(T('j_ph_write')) + '">' + esc(val) + '</textarea></div>';
}
function summaryBlock(date, arcDay, mood) {
var sm = daySummary(date);
return '<section class="dash-sec"><h2 class="sec-h">' + esc(T('j_summary_title')) + '</h2>' +
'<div class="j-sum"><div class="j-sum-head">' + esc(WinterArc.formatDate(date, state.lang)) + ' · ' + esc(T('j_day').replace('{n}', arcDay)) + '</div>' +
'<div class="j-sum-rows">' +
'<span class="j-sum-row done">' + esc(T('j_done').replace('{n}', sm.done)) + '</span>' +
'<span class="j-sum-row miss">' + esc(T('j_missed').replace('{n}', sm.missed)) + '</span>' +
'<span class="j-sum-row xp">' + esc(T('j_xp_today').replace('{n}', sm.xp)) + '</span>' +
'</div>' +
(mood ? '<div class="j-sum-mood"><span class="mood-dot" style="--mc:' + moodC(mood) + '"></span>' + esc(T('mood_' + mood)) + '</div>' : '') +
'</div></section>';
}
function pixelGrid() {
var total = arcDayInfo().total, todayDay = arcDayInfo().day, start = arcStartISO();
var cells = '';
for (var d = 1; d <= total; d++) {
var date = Schedules.iso(Schedules.addDays(Schedules.parse(start), d - 1));
var e = jGet(date), future = d > todayDay;
var cls = 'pix' + (future ? ' future' : '') + (e && e.mood ? ' filled' : '') + (d === todayDay ? ' today' : '') + (jPix === date ? ' sel' : '');
var style = e && e.mood ? ' style="--mc:' + moodC(e.mood) + '"' : '';
var tap = future ? '' : ' data-jpix="' + date + '"';
cells += '<button class="' + cls + '"' + style + tap + ' aria-label="' + esc(T('j_day').replace('{n}', d)) + '"></button>';
}
var legend = '<div class="pix-legend">' + MOODS.map(function (m) {
return '<span class="pl"><span class="mood-dot" style="--mc:' + m.c + '"></span>' + esc(T('mood_' + m.id)) + '</span>';
}).join('') + '</div>';
var detail = '';
if (jPix) {
var pe = jGet(jPix), pd = arcDayForDate(jPix);
detail = '<div class="pix-detail"><div class="pd-date">' + esc(WinterArc.formatDate(jPix, state.lang)) + ' · ' + esc(T('j_day').replace('{n}', pd)) + '</div>' +
'<div class="pd-mood">' + (pe && pe.mood ? '<span class="mood-dot" style="--mc:' + moodC(pe.mood) + '"></span>' + esc(T('mood_' + pe.mood)) : esc(T('j_no_mood'))) + '</div>' +
(pe ? '<button class="btn ghost pd-open" data-jopen="' + jPix + '">' + esc(T('j_open_entry')) + '</button>' : '') + '</div>';
}
return '<section class="dash-sec"><h2 class="sec-h">' + esc(T('j_pixels_title')) + '</h2>' +
'<div class="pix-grid">' + cells + '</div>' + detail + legend + '</section>';
}
function previousEntries(exceptDate) {
var list = Object.keys(jEntries()).filter(function (d) { return d !== exceptDate; }).sort().reverse();
if (!list.length) return '<section class="dash-sec"><h2 class="sec-h">' + esc(T('j_prev_title')) + '</h2><div class="tact-empty">' + esc(T('j_empty_prev')) + '</div></section>';
return '<section class="dash-sec"><h2 class="sec-h">' + esc(T('j_prev_title')) + '</h2><div class="jprev-list">' + list.map(function (d) {
var e = jGet(d), prev = (e.freeThoughts || e.reflection.didRight || '').trim();
if (prev.length > 60) prev = prev.slice(0, 60) + '…';
return '<button class="jprev" data-jopen="' + d + '">' +
'<span class="jprev-top">' + esc(WinterArc.formatDate(d, state.lang)) + ' · ' + esc(T('j_day').replace('{n}', e.arcDay)) +
(e.mood ? ' · <span class="jp-mood"><span class="mood-dot" style="--mc:' + moodC(e.mood) + '"></span>' + esc(T('mood_' + e.mood)) + '</span>' : '') + '</span>' +
(prev ? '<span class="jprev-prev">“' + esc(prev) + '”</span>' : '') + '</button>';
}).join('') + '</div></section>';
}
function moodBlock(entry, onAttr) {
if (!entry.mood) {
return '<section class="dash-sec jmood-ritual"><h2 class="sec-h">' + esc(T('j_mood_q')) + '</h2>' + moodGrid(null, onAttr) + '</section>';
}
return '<section class="dash-sec"><h2 class="sec-h">' + esc(T('j_mood_today')) +
'<button class="mini-link" ' + (onAttr === 'data-jmood' ? 'data-jmoodedit="1"' : 'data-jhmoodedit="' + entry.date + '"') + '>' + esc(T('j_change')) + '</button></h2>' +
(jMoodEdit ? moodGrid(entry.mood, onAttr) :
'<div class="j-mood-cur"><span class="mood-dot big" style="--mc:' + moodC(entry.mood) + '"></span><span class="jmc-lbl">' + esc(T('mood_' + entry.mood)) + '</span>' +
'<span class="j-saved" id="j-saved">' + esc(T('j_mood_logged')) + '</span></div>') +
'</section>';
}
function devBar() {
if (!jDevOpen) return '';
var days = [1, 2, 7, 30, arcDayInfo().total];
return '<div class="jdev">' + days.map(function (d) {
return '<button class="jdev-b' + (jArcDay() === d ? ' on' : '') + '" data-jdev="' + d + '">' + esc(T('j_day').replace('{n}', d)) + '</button>';
}).join('') + '<button class="jdev-b" data-jdev="0">RESET</button></div>';
}
function screenJournal() {
if (typeof state.game.journalView === 'string' && state.game.journalView.indexOf('-') > 0) {
return screenJournalEntry(state.game.journalView);
}
if (jTab === 'health') return screenJournalHealth();
if (jTab === 'markets') return screenJournalMarkets();
if (jTab === 'vision') return screenJournalVision();
var date = jDate(), arcDay = jArcDay();
var entry = jGet(date) || { date: date, arcDay: arcDay, mood: null, reflection: {}, freeThoughts: '' };
var body = '<div class="gamescreen journal">' +
'<div class="center fadein"><div class="kicker" data-jdevtap="1">' + esc(T('nav_journal')) + '</div>' +
'<h1 class="title" style="font-size:clamp(22px,6.5vw,30px)">' + esc(WinterArc.formatDate(date, state.lang)) + '</h1>' +
'<div class="j-subday">' + esc(T('j_day').replace('{n}', arcDay)) + '</div></div>' +
jtabsBar() +
devBar() +
moodBlock(entry, 'data-jmood');
if (entry.mood) {
var e2 = jEnsure(date, arcDay);
body += '<section class="dash-sec"><h2 class="sec-h">' + esc(T('j_reflect_title')) + '<span class="j-saved sm" id="j-autosave"></span></h2>' +
reflectField(e2, 'didRight', 'j_q1', 'jr') + reflectField(e2, 'couldImprove', 'j_q2', 'jr') + reflectField(e2, 'improveTomorrow', 'j_q3', 'jr') +
'</section>' +
'<section class="dash-sec"><h2 class="sec-h">' + esc(T('j_free_title')) + '</h2>' +
'<textarea class="jinput big" rows="4" data-jfree="1" data-jdate="' + date + '" id="jr-free" placeholder="' + esc(T('j_free_ph')) + '">' + esc(e2.freeThoughts || '') + '</textarea></section>' +
summaryBlock(date, arcDay, entry.mood);
}
body += pixelGrid() + previousEntries(date) + '</div>';
return '<div class="gamewrap">' + body + bottomNav() + '</div>';
}
function screenJournalEntry(date) {
var e = jEnsure(date, arcDayForDate(date));
var body = '<div class="gamescreen journal">' +
'<div class="btnrow" style="margin:2px 0 6px"><button class="btn ghost back" data-jback="1">← ' + esc(T('j_back')) + '</button></div>' +
'<div class="center fadein"><div class="kicker">' + esc(T('nav_journal')) + '</div>' +
'<h1 class="title" style="font-size:clamp(22px,6.5vw,30px)">' + esc(WinterArc.formatDate(date, state.lang)) + '</h1>' +
'<div class="j-subday">' + esc(T('j_day').replace('{n}', e.arcDay)) + '</div></div>' +
moodBlock(e, 'data-jhmood') +
'<section class="dash-sec"><h2 class="sec-h">' + esc(T('j_reflect_title')) + '<span class="j-saved sm" id="j-autosave"></span></h2>' +
reflectField(e, 'didRight', 'j_q1', 'jh') + reflectField(e, 'couldImprove', 'j_q2', 'jh') + reflectField(e, 'improveTomorrow', 'j_q3', 'jh') + '</section>' +
'<section class="dash-sec"><h2 class="sec-h">' + esc(T('j_free_title')) + '</h2>' +
'<textarea class="jinput big" rows="4" data-jfree="1" data-jdate="' + date + '" id="jh-free" placeholder="' + esc(T('j_free_ph')) + '">' + esc(e.freeThoughts || '') + '</textarea></section>' +
summaryBlock(date, e.arcDay, e.mood) +
'</div>';
return '<div class="gamewrap">' + body + bottomNav() + '</div>';
}
function healthState() {
if (!state.health) state.health = { daily: {}, meals: [], care: [] };
var h = state.health;
if (!h.daily) h.daily = {}; if (!h.meals) h.meals = []; if (!h.care) h.care = [];
return h;
}
function hToday() { return jDate(); }
function hDay(date) {
var h = healthState();
if (!h.daily[date]) h.daily[date] = { bedtime: '', wakeTime: '', sleepManualMin: null, sleepMin: null, water: null, energy: null, updatedAt: Date.now() };
return h.daily[date];
}
function sleepMinFrom(bed, wake) { if (!bed || !wake) return null; var d = hhmmToMin(wake) - hhmmToMin(bed); if (d <= 0) d += 1440; return d; }
function effectiveSleepMin(day) {
var auto = sleepMinFrom(day.bedtime, day.wakeTime);
if (auto != null) return auto;
return (typeof day.sleepManualMin === 'number' && day.sleepManualMin > 0) ? day.sleepManualMin : null;
}
function fmtDur(min) { if (min == null) return ''; var h = Math.floor(min / 60), m = min % 60; return h + 'h ' + (m < 10 ? '0' + m : m) + 'm'; }
function hMealsOn(date) { return healthState().meals.filter(function (m) { return m.date === date; }); }
function hNum(v) { if (v === '' || v == null) return null; var n = parseFloat(v); return isFinite(n) && n >= 0 ? n : null; }
function sleepGuideMsg(min) { if (min == null) return ''; if (min < 360) return T('h_guide_sleep_short'); return T('h_guide_sleep_good'); }
function movementToday() {
var date = hToday(), byDay = Schedules.rangeByDay(state.schedules || [], date, date), occs = byDay[date] || [], out = [];
occs.forEach(function (o) {
var g = goalById(o.goalId); if (!g || g.areaId !== 'physical') return;
var r = checkinRec(occId(o.scheduleId, o.date));
out.push({ name: goalDisplayName(g), done: !!(r && r.status === 'completed') });
});
return out;
}
var HEALTH_IDEAS = [
{ key: 'hi_yogurt', tags: ['quick', 'veg'] },
{ key: 'hi_eggs', tags: ['quick', 'protein', 'veg'] },
{ key: 'hi_bowl', tags: ['protein', 'balanced'] },
{ key: 'hi_lentil', tags: ['veg', 'balanced'] },
{ key: 'hi_salmon', tags: ['protein', 'balanced'] }
];
function careByType(type) { return healthState().care.filter(function (c) { return c.type === type; })[0] || null; }
function daysSinceISO(iso) { if (!iso) return null; return daysBetweenISO(iso, Schedules.todayISO()); }
function jtabsBar() {
var prof = marketsState().profile;
var t = '<div class="jtabs" role="tablist">' +
'<button class="jtab' + (jTab === 'reflection' ? ' on' : '') + '" data-jtab="reflection" role="tab" aria-selected="' + (jTab === 'reflection') + '">' + esc(T('j_tab_reflection')) + '</button>' +
'<button class="jtab' + (jTab === 'health' ? ' on' : '') + '" data-jtab="health" role="tab" aria-selected="' + (jTab === 'health') + '">' + esc(T('j_tab_health')) + '</button>';
if (prof !== 'none') {
t += '<button class="jtab' + (jTab === 'markets' ? ' on' : '') + '" data-jtab="markets" role="tab" aria-selected="' + (jTab === 'markets') + '">' + esc(T('nav_markets')) + '</button>';
}
t += '<button class="jtab' + (jTab === 'vision' ? ' on' : '') + '" data-jtab="vision" role="tab" aria-selected="' + (jTab === 'vision') + '">' + esc(T('vb_tab')) + '</button>';
t += '</div>';
if (prof === 'none') t += '<div class="mk-prefwrap sm"><button class="mini-link" data-mkreopen="1">' + esc(T('nav_markets')) + ' · ' + esc(T('mk_change_profile')) + '</button></div>';
return t;
}
function healthTodaySec() {
var date = hToday(), day = hDay(date), sMin = effectiveSleepMin(day);
var gid = (state.guide && state.guide.id) || 'wise';
var manualVal = (typeof day.sleepManualMin === 'number' && !(day.bedtime && day.wakeTime)) ? (day.sleepManualMin / 60) : '';
var sleep = '<div class="hz-sub">' + esc(T('h_sleep')) + '</div>' +
'<div class="hz-times">' +
'<label class="hz-tin"><span>' + esc(T('h_bedtime')) + '</span><input type="time" id="h-bed" value="' + esc(day.bedtime || '') + '"></label>' +
'<label class="hz-tin"><span>' + esc(T('h_waketime')) + '</span><input type="time" id="h-wake" value="' + esc(day.wakeTime || '') + '"></label>' +
'</div>' +
'<div class="hz-dur">' + (sMin != null ? '<span class="hz-durval">' + esc(fmtDur(sMin)) + '</span>' : '<span class="hz-durval muted">' + esc(T('h_sleep_none')) + '</span>') + '</div>' +
'<label class="hz-manual"><span>' + esc(T('h_sleep_manual')) + '</span><input type="number" step="0.25" min="0" max="24" id="h-sleepman" placeholder="7.5" value="' + manualVal + '"></label>';
var sleepMsg = sMin != null ? '<div class="hz-guide"><span class="hz-gface"><img src="' + window.guideAsset(gid) + '" alt="" draggable="false"></span><span class="hz-gmsg">' + esc(sleepGuideMsg(sMin)) + '</span></div>' : '';
var water = '<div class="hz-sub">' + esc(T('h_water')) + '</div>' +
'<div class="hz-water"><input type="number" step="0.1" min="0" id="h-water" placeholder="' + esc(T('h_water_ph')) + '" value="' + (day.water != null ? day.water : '') + '"><span class="hz-unit">L</span></div>';
var waterMsg = (day.water != null && day.water >= 1.5) ? '<div class="hz-guide sm"><span class="hz-gmsg">' + esc(T('h_guide_water_good')) + '</span></div>' : '';
var mv = movementToday();
var move = '<div class="hz-sub">' + esc(T('h_movement')) + '</div>' +
(mv.length ? '<div class="hz-move">' + mv.map(function (m) {
return '<div class="hz-move-row"><span>' + esc(m.name) + '</span><span class="hz-move-st ' + (m.done ? 'done' : '') + '">' + esc(m.done ? T('h_done') : T('h_planned')) + '</span></div>';
}).join('') + '</div>' : '<div class="tact-empty">' + esc(T('h_move_empty')) + '</div>');
var en = ['low', 'okay', 'good', 'high'];
var energy = '<div class="hz-sub">' + esc(T('h_energy')) + '</div>' +
'<div class="hz-energy">' + en.map(function (k) {
return '<button class="hz-en' + (day.energy === k ? ' on' : '') + '" data-henergy="' + k + '">' + esc(T('h_energy_' + k)) + '</button>';
}).join('') + '</div>';
return '<section class="hz-block"><h2 class="hz-h">' + esc(T('h_today_title')) + '</h2>' + sleep + sleepMsg + water + waterMsg + move + energy + '</section>';
}
function healthNutritionSec() {
var date = hToday(), meals = hMealsOn(date);
var list = meals.length ? '<div class="hz-meals">' + meals.map(function (m) {
var macro = [];
if (m.calories != null) macro.push(m.calories + ' ' + T('h_kcal'));
if (m.protein != null) macro.push('P ' + m.protein + 'g');
if (m.carbs != null) macro.push('C ' + m.carbs + 'g');
if (m.fat != null) macro.push('F ' + m.fat + 'g');
var quals = [];
if (m.hasProtein) quals.push(T('h_meal_protein_src'));
if (m.hasVeg) quals.push(T('h_meal_veg'));
return '<div class="hz-meal"><div class="hz-meal-top"><span class="hz-meal-type">' + esc(T('h_meal_' + m.type)) + '</span>' +
'<span class="hz-meal-actions"><button class="mini-link" data-hmealedit="' + m.id + '">' + esc(T('h_edit')) + '</button>' +
'<button class="mini-link" data-hmealdel="' + m.id + '">' + esc(T('h_delete')) + '</button></span></div>' +
'<div class="hz-meal-name">' + esc(m.name) + '</div>' +
(quals.length ? '<div class="hz-meal-qual">' + esc(quals.join(' · ')) + '</div>' : '') +
(macro.length ? '<div class="hz-meal-macro">' + esc(macro.join('   ')) + '</div>' : '') + '</div>';
}).join('') + '</div>' : '<div class="tact-empty">' + esc(T('h_meal_empty')) + '</div>';
var sum = { calories: 0, protein: 0, carbs: 0, fat: 0 }, any = false;
meals.forEach(function (m) { ['calories', 'protein', 'carbs', 'fat'].forEach(function (k) { if (m[k] != null) { sum[k] += m[k]; any = true; } }); });
var summary = '';
if (any) {
summary = '<div class="hz-nutsum"><div class="hz-nutsum-h">' + esc(T('h_nutri_today')) + '</div>' +
'<div class="hz-nutrow"><span>' + esc(T('h_cal')) + '</span><b>' + Math.round(sum.calories) + ' ' + esc(T('h_kcal')) + '</b></div>' +
'<div class="hz-nutrow"><span>' + esc(T('h_protein')) + '</span><b>' + Math.round(sum.protein) + ' g</b></div>' +
'<div class="hz-nutrow"><span>' + esc(T('h_carbs')) + '</span><b>' + Math.round(sum.carbs) + ' g</b></div>' +
'<div class="hz-nutrow"><span>' + esc(T('h_fat')) + '</span><b>' + Math.round(sum.fat) + ' g</b></div>' +
'<div class="hz-based">' + esc(T('h_based_logged')) + '</div></div>';
}
var obs = [];
if (meals.length) {
if (!meals.some(function (m) { return m.hasProtein; })) obs.push(T('h_obs_no_protein'));
if (!meals.some(function (m) { return m.hasVeg; })) obs.push(T('h_obs_no_veg'));
if (meals.some(function (m) { return m.calories == null; })) obs.push(T('h_obs_incomplete'));
}
var obsHtml = obs.length ? '<div class="hz-obs">' + obs.map(function (o) { return '<div class="hz-obs-row">' + esc(o) + '</div>'; }).join('') + '</div>' : '';
return '<section class="hz-block"><h2 class="hz-h">' + esc(T('h_nutrition')) + '</h2>' +
'<button class="btn hz-addmeal" data-hmealadd="1">+ ' + esc(T('h_log_meal')) + '</button>' + list + summary + obsHtml + '</section>';
}
function healthIdeasSec() {
var filters = ['all', 'quick', 'protein', 'veg', 'balanced'];
var chips = '<div class="hz-ideafilters">' + filters.map(function (f) {
var lbl = f === 'all' ? T('h_idea_all') : f === 'quick' ? T('h_idea_quick') : f === 'protein' ? T('h_idea_protein') : f === 'veg' ? T('h_idea_veg') : T('h_idea_balanced');
return '<button class="hz-ideaf' + (hIdeaFilter === f ? ' on' : '') + '" data-hidea="' + f + '">' + esc(lbl) + '</button>';
}).join('') + '</div>';
var items = HEALTH_IDEAS.filter(function (it) { return hIdeaFilter === 'all' || it.tags.indexOf(hIdeaFilter) >= 0; });
var list = '<div class="hz-ideas">' + items.map(function (it) { return '<div class="hz-idea">' + esc(T(it.key)) + '</div>'; }).join('') + '</div>';
return '<section class="hz-block"><h2 class="hz-h">' + esc(T('h_ideas')) + '</h2>' + chips + list + '<div class="hz-note">' + esc(T('h_ideas_note')) + '</div></section>';
}
function careCard(type) {
var c = careByType(type);
var titleKey = type === 'dental' ? 'h_dental' : type === 'eye' ? 'h_eye' : 'h_general';
var lastKey = type === 'dental' ? 'h_last_dental' : type === 'eye' ? 'h_last_eye' : 'h_last_visit';
var copyKey = type === 'dental' ? 'h_dental_copy' : type === 'eye' ? 'h_eye_copy' : 'h_general_copy';
var lastTxt = c && c.lastUnknown ? T('h_dont_remember') : (c && c.lastVisit ? WinterArc.formatDate(c.lastVisit, state.lang) : T('h_no_date'));
var alert = '';
if (type === 'dental' && c && c.lastVisit && !c.lastUnknown) { var ds = daysSinceISO(c.lastVisit); if (ds != null && ds > 365) alert = '<div class="hz-care-alert">' + esc(T('h_over_year_dental')) + '</div>'; }
var rows = '<div class="hz-care-row"><span>' + esc(T(lastKey)) + '</span><b>' + esc(lastTxt) + '</b></div>' +
(c && c.nextAppt ? '<div class="hz-care-row"><span>' + esc(T('h_next_appt')) + '</span><b>' + esc(WinterArc.formatDate(c.nextAppt, state.lang)) + '</b></div>' : '') +
(c && c.reminder ? '<div class="hz-care-row"><span>' + esc(T('h_reminder')) + '</span><b>' + esc(WinterArc.formatDate(c.reminder, state.lang)) + '</b></div>' : '') +
(c && c.note ? '<div class="hz-care-note">' + esc(c.note) + '</div>' : '');
var planned = hPlannedFor === type ? '<div class="hz-planned">' + esc(T('h_visit_planned')) + '</div>' : '';
return '<div class="hz-care"><div class="hz-care-top"><span class="hz-care-title">' + esc(T(titleKey)) + '</span>' +
'<button class="mini-link" data-hcare="' + type + '">' + esc(T('h_edit')) + '</button></div>' +
rows + alert + '<div class="hz-care-copy">' + esc(T(copyKey)) + '</div>' +
'<div class="hz-care-actions"><button class="btn ghost hz-plan" data-hcareplan="' + type + '">' + esc(T('h_plan_visit')) + '</button></div>' + planned + '</div>';
}
function customCareCards() {
return healthState().care.filter(function (c) { return c.type === 'custom'; }).map(function (c) {
var lastTxt = c.lastUnknown ? T('h_dont_remember') : (c.lastVisit ? WinterArc.formatDate(c.lastVisit, state.lang) : T('h_no_date'));
var planned = hPlannedFor === c.id ? '<div class="hz-planned">' + esc(T('h_visit_planned')) + '</div>' : '';
return '<div class="hz-care"><div class="hz-care-top"><span class="hz-care-title">' + esc(c.customName || T('h_custom')) + '</span>' +
'<span class="hz-meal-actions"><button class="mini-link" data-hcare="' + c.id + '">' + esc(T('h_edit')) + '</button>' +
'<button class="mini-link" data-hcaredel="' + c.id + '">' + esc(T('h_delete')) + '</button></span></div>' +
'<div class="hz-care-row"><span>' + esc(T('h_last_visit')) + '</span><b>' + esc(lastTxt) + '</b></div>' +
(c.nextAppt ? '<div class="hz-care-row"><span>' + esc(T('h_next_appt')) + '</span><b>' + esc(WinterArc.formatDate(c.nextAppt, state.lang)) + '</b></div>' : '') +
(c.note ? '<div class="hz-care-note">' + esc(c.note) + '</div>' : '') +
'<div class="hz-care-actions"><button class="btn ghost hz-plan" data-hcareplan="' + c.id + '">' + esc(T('h_plan_visit')) + '</button></div>' + planned + '</div>';
}).join('');
}
function healthPrevSec() {
return '<section class="hz-block"><h2 class="hz-h">' + esc(T('h_prevcare')) + '</h2>' +
careCard('dental') + careCard('eye') + careCard('general') + customCareCards() +
'<button class="btn ghost hz-addcustom" data-hcarecustom="1">+ ' + esc(T('h_add_custom')) + '</button></section>';
}
function healthCareTimeSec() {
var h = healthState(), dates = Object.keys(h.daily).filter(function (d) { var x = h.daily[d]; return effectiveSleepMin(x) != null || x.energy; }).sort().reverse().slice(0, 7);
var body = dates.length ? '<div class="hz-ct">' + dates.map(function (d) {
var x = h.daily[d], s = effectiveSleepMin(x);
return '<div class="hz-ct-row"><span class="hz-ct-date">' + esc(WinterArc.formatDate(d, state.lang)) + '</span>' +
'<span class="hz-ct-val">' + (s != null ? esc(fmtDur(s)) : '—') + '</span>' +
'<span class="hz-ct-en">' + (x.energy ? esc(T('h_energy_' + x.energy)) : '—') + '</span></div>';
}).join('') + '</div>' : '<div class="tact-empty">' + esc(T('h_care_time_empty')) + '</div>';
return '<section class="hz-block"><h2 class="hz-h">' + esc(T('h_care_time')) + '</h2>' + body + '</section>';
}
function mealFormModal() {
if (!hMealForm) return '';
var f = hMealForm, types = ['breakfast', 'lunch', 'dinner', 'snack', 'other'];
var typeBtns = '<div class="hz-mtypes">' + types.map(function (t) {
return '<button class="hz-mtype' + (f.type === t ? ' on' : '') + '" data-hmealtype="' + t + '">' + esc(T('h_meal_' + t)) + '</button>';
}).join('') + '</div>';
var details = f.detailed ? '<div class="hz-macros">' +
'<label class="hz-min"><span>' + esc(T('h_cal')) + '</span><input type="number" min="0" id="h-cal" value="' + (f.calories != null ? f.calories : '') + '"></label>' +
'<label class="hz-min"><span>' + esc(T('h_protein')) + '</span><input type="number" min="0" id="h-prot" value="' + (f.protein != null ? f.protein : '') + '"></label>' +
'<label class="hz-min"><span>' + esc(T('h_carbs')) + '</span><input type="number" min="0" id="h-carb" value="' + (f.carbs != null ? f.carbs : '') + '"></label>' +
'<label class="hz-min"><span>' + esc(T('h_fat')) + '</span><input type="number" min="0" id="h-fat" value="' + (f.fat != null ? f.fat : '') + '"></label>' + '</div>' : '';
var inner = '<div class="hz-mform">' +
'<div class="hz-sub">' + esc(T('h_meal_type_q')) + '</div>' + typeBtns +
'<label class="hz-lbl">' + esc(T('h_meal_name')) + '</label>' +
'<input type="text" class="jinput" id="h-mealname" placeholder="' + esc(T('h_meal_name_ph')) + '" value="' + esc(f.name || '') + '">' +
'<div class="hz-sub">' + esc(T('h_meal_qual')) + '</div>' +
'<div class="hz-quals"><button class="hz-qual' + (f.hasProtein ? ' on' : '') + '" data-hmealprot="1">' + esc(T('h_meal_protein_src')) + '</button>' +
'<button class="hz-qual' + (f.hasVeg ? ' on' : '') + '" data-hmealveg="1">' + esc(T('h_meal_veg')) + '</button></div>' +
'<button class="mini-link hz-detbtn" data-hmealdetails="1">' + esc(f.detailed ? T('h_meal_hide_details') : T('h_meal_add_details')) + '</button>' + details +
'<div class="ad-actions"><button class="btn" data-hmealsave="1"' + (f.name && f.name.trim() ? '' : ' disabled') + '>' + esc(T('h_save')) + '</button>' +
'<button class="btn ghost" data-hmealclose="1">' + esc(T('q_cancel')) + '</button></div></div>';
return '<div class="ad-scrim" data-hmealclose="1"></div><div class="ad-panel" role="dialog" aria-modal="true"><button class="ad-x" data-hmealclose="1" aria-label="close">✕</button>' + inner + '</div>';
}
function careFormModal() {
if (!hCareForm) return '';
var f = hCareForm, isCustom = f.type === 'custom';
var titleKey = f.type === 'dental' ? 'h_dental' : f.type === 'eye' ? 'h_eye' : f.type === 'general' ? 'h_general' : 'h_custom';
var lastKey = f.type === 'dental' ? 'h_last_dental' : f.type === 'eye' ? 'h_last_eye' : 'h_last_visit';
var inner = '<div class="hz-cform"><div class="hz-cform-title">' + esc(isCustom ? T('h_custom') : T(titleKey)) + '</div>' +
(isCustom ? '<label class="hz-lbl">' + esc(T('h_custom_name')) + '</label><input type="text" class="jinput" id="h-carename" value="' + esc(f.customName || '') + '">' : '') +
'<label class="hz-lbl">' + esc(T(lastKey)) + '</label>' +
'<input type="date" class="jinput" id="h-carelast" value="' + esc(f.lastUnknown ? '' : (f.lastVisit || '')) + '"' + (f.lastUnknown ? ' disabled' : '') + '>' +
'<button class="hz-qual' + (f.lastUnknown ? ' on' : '') + '" data-hcareunknown="1">' + esc(T('h_dont_remember')) + '</button>' +
'<label class="hz-lbl">' + esc(T('h_next_appt')) + '</label><input type="date" class="jinput" id="h-carenext" value="' + esc(f.nextAppt || '') + '">' +
'<label class="hz-lbl">' + esc(T('h_reminder')) + '</label><input type="date" class="jinput" id="h-carerem" value="' + esc(f.reminder || '') + '">' +
'<label class="hz-lbl">' + esc(T('h_note_opt')) + '</label><textarea class="jinput" id="h-carenote" rows="2">' + esc(f.note || '') + '</textarea>' +
'<div class="ad-actions"><button class="btn" data-hcaresave="1">' + esc(T('h_save')) + '</button>' +
'<button class="btn ghost" data-hcareclose="1">' + esc(T('q_cancel')) + '</button></div></div>';
return '<div class="ad-scrim" data-hcareclose="1"></div><div class="ad-panel" role="dialog" aria-modal="true"><button class="ad-x" data-hcareclose="1" aria-label="close">✕</button>' + inner + '</div>';
}
function screenJournalHealth() {
var body = '<div class="gamescreen journal health">' +
'<div class="center fadein"><div class="kicker">' + esc(T('nav_journal')) + '</div>' +
'<h1 class="title" style="font-size:clamp(22px,6.5vw,30px)">' + esc(T('j_tab_health')) + '</h1>' +
'<div class="j-subday">' + esc(T('h_health_sub')) + '</div></div>' +
jtabsBar() + healthTodaySec() + healthNutritionSec() + healthIdeasSec() + healthPrevSec() + healthCareTimeSec() +
mealFormModal() + careFormModal() + '</div>';
return '<div class="gamewrap">' + body + bottomNav() + '</div>';
}
function syncMealForm() {
if (!hMealForm) return;
var g = function (id) { var e = document.getElementById(id); return e ? e.value : undefined; };
var n = g('h-mealname'); if (n !== undefined) hMealForm.name = n;
var c = g('h-cal'); if (c !== undefined) hMealForm.calories = hNum(c);
var p = g('h-prot'); if (p !== undefined) hMealForm.protein = hNum(p);
var cb = g('h-carb'); if (cb !== undefined) hMealForm.carbs = hNum(cb);
var ft = g('h-fat'); if (ft !== undefined) hMealForm.fat = hNum(ft);
}
function saveMeal(f) {
var h = healthState(), date = hToday();
if (f.id) {
h.meals = h.meals.map(function (m) { return m.id === f.id ? Object.assign({}, m, { type: f.type, name: (f.name || '').trim(), hasProtein: !!f.hasProtein, hasVeg: !!f.hasVeg, calories: f.calories, protein: f.protein, carbs: f.carbs, fat: f.fat, updatedAt: Date.now() }) : m; });
} else {
h.meals.push({ id: 'hm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5), date: date, type: f.type, name: (f.name || '').trim(), hasProtein: !!f.hasProtein, hasVeg: !!f.hasVeg, calories: f.calories, protein: f.protein, carbs: f.carbs, fat: f.fat, createdAt: Date.now(), updatedAt: Date.now() });
}
persist();
}
function careFormFor(typeOrId) {
var h = healthState();
if (typeOrId === 'dental' || typeOrId === 'eye' || typeOrId === 'general') {
var c = careByType(typeOrId) || {};
return { id: c.id || null, type: typeOrId, customName: c.customName || '', lastVisit: c.lastVisit || '', lastUnknown: !!c.lastUnknown, nextAppt: c.nextAppt || '', reminder: c.reminder || '', note: c.note || '' };
}
var cc = h.care.filter(function (x) { return x.id === typeOrId; })[0];
if (cc) return { id: cc.id, type: 'custom', customName: cc.customName || '', lastVisit: cc.lastVisit || '', lastUnknown: !!cc.lastUnknown, nextAppt: cc.nextAppt || '', reminder: cc.reminder || '', note: cc.note || '' };
return { id: null, type: 'custom', customName: '', lastVisit: '', lastUnknown: false, nextAppt: '', reminder: '', note: '' };
}
function syncCareForm() {
if (!hCareForm) return;
var g = function (id) { var e = document.getElementById(id); return e ? e.value : undefined; };
var nm = g('h-carename'); if (nm !== undefined) hCareForm.customName = nm;
var lv = g('h-carelast'); if (lv !== undefined) hCareForm.lastVisit = lv;
var na = g('h-carenext'); if (na !== undefined) hCareForm.nextAppt = na;
var rm = g('h-carerem'); if (rm !== undefined) hCareForm.reminder = rm;
var nt = g('h-carenote'); if (nt !== undefined) hCareForm.note = nt;
}
function saveCare(f) {
var h = healthState();
var rec = { type: f.type, customName: f.customName || '', lastVisit: f.lastUnknown ? '' : (f.lastVisit || ''), lastUnknown: !!f.lastUnknown, nextAppt: f.nextAppt || '', reminder: f.reminder || '', note: f.note || '', updatedAt: Date.now() };
if (f.id) { h.care = h.care.map(function (c) { return c.id === f.id ? Object.assign({}, c, rec) : c; }); persist(); return; }
if (f.type !== 'custom') {
var existing = careByType(f.type);
if (existing) { h.care = h.care.map(function (c) { return c === existing ? Object.assign({}, c, rec) : c; }); persist(); return; }
}
rec.id = 'hc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5); rec.calEventId = null; rec.createdAt = Date.now();
h.care.push(rec); persist();
}
function planCareVisit(typeOrId) {
var h = healthState(), isDefault = (typeOrId === 'dental' || typeOrId === 'eye' || typeOrId === 'general');
var care = isDefault ? careByType(typeOrId) : h.care.filter(function (x) { return x.id === typeOrId; })[0];
if (!care) { care = { id: 'hc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5), type: isDefault ? typeOrId : 'custom', customName: '', lastVisit: '', lastUnknown: false, nextAppt: '', reminder: '', note: '', calEventId: null, createdAt: Date.now(), updatedAt: Date.now() }; h.care.push(care); }
var titleKey = care.type === 'dental' ? 'h_appt_dental' : care.type === 'eye' ? 'h_appt_eye' : care.type === 'general' ? 'h_appt_general' : 'h_appt_custom';
var title = (care.type === 'custom' && care.customName) ? care.customName : T(titleKey);
var date = clampArc(care.nextAppt || Schedules.todayISO());
if (care.calEventId && calEventById(care.calEventId)) {
saveCalEvent({ id: care.calEventId, category: 'errand', title: title, date: date, startTime: '10:00', endTime: '10:30', allDay: false, notes: '', statId: null });
} else {
saveCalEvent({ category: 'errand', title: title, date: date, startTime: '10:00', endTime: '10:30', allDay: false, notes: '', statId: null });
var last = state.calEvents[state.calEvents.length - 1]; care.calEventId = last ? last.id : null;
}
care.updatedAt = Date.now(); hPlannedFor = typeOrId; persist();
}
function marketsState() {
if (!state.markets) state.markets = { profile: null, tradingEntries: [], learningEntries: [] };
var m = state.markets;
if (!m.tradingEntries) m.tradingEntries = [];
if (!m.learningEntries) m.learningEntries = [];
if (m.profile === undefined) m.profile = null;
return m;
}
function mkNum(v, int) { if (v === '' || v == null) return null; var n = int ? parseInt(v, 10) : parseFloat(v); return isFinite(n) ? n : null; }
function mkGuideFace() { var gid = (state.guide && state.guide.id) || 'wise'; return window.guideAsset(gid); }
function mkTraderCase(e) {
if (!e.traded) return 'notrade';
if (e.followedPlan === 'yes') return (typeof e.pnlPercent === 'number' && e.pnlPercent < 0) ? 'loss' : 'followed';
if (e.followedPlan === 'partial') return 'partial';
if (e.followedPlan === 'no') return (typeof e.pnlPercent === 'number' && e.pnlPercent > 0) ? 'profitbroke' : 'broke';
return 'followed';
}
function mkTraderReaction(e) { var gid = (state.guide && state.guide.id) || 'wise'; return T('mk_gt_' + gid + '_' + mkTraderCase(e)); }
function mkLearnReaction() { var gid = (state.guide && state.guide.id) || 'wise'; return T('mk_gl_' + gid); }
function mkPlanLabel(v) { return v === 'yes' ? T('mk_plan_yes') : v === 'partial' ? T('mk_plan_partial') : v === 'no' ? T('mk_plan_no') : ''; }
function mkPnlStr(v) { if (typeof v !== 'number') return ''; return (v > 0 ? '+' : '') + v + '%'; }
function saveTradeEntry(f) {
var m = marketsState(), yes = f.traded === 'yes';
if (!f.date) f.date = jDate();
var rec = {
traded: yes,
noTradeReason: !yes ? (f.noTradeReason || null) : null,
followedPlan: yes ? (f.followedPlan || null) : null,
emotionalState: yes ? (f.emotionalState || null) : null,
numberOfTrades: yes ? mkNum(f.numberOfTrades, true) : null,
pnlPercent: yes ? mkNum(f.pnlPercent, false) : null,
didWell: yes ? (f.didWell || '') : '',
brokeDown: yes ? (f.brokeDown || '') : '',
lesson: f.lesson || '',
nextSessionRule: yes ? (f.nextSessionRule || '') : '',
updatedAt: Date.now()
};
if (f.id) { m.tradingEntries = m.tradingEntries.map(function (e) { return e.id === f.id ? Object.assign({}, e, rec) : e; }); }
else {
var ex = m.tradingEntries.filter(function (e) { return e.date === f.date; })[0];
if (ex) { m.tradingEntries = m.tradingEntries.map(function (e) { return e === ex ? Object.assign({}, e, rec) : e; }); }
else { rec.id = 'mt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5); rec.date = f.date; rec.createdAt = Date.now(); m.tradingEntries.push(rec); }
}
persist();
}
function saveLearnEntry(f) {
var m = marketsState();
if (!f.date) f.date = jDate();
var rec = { topic: f.topic || 'other', minutesStudied: mkNum(f.minutesStudied, true), learned: f.learned || '', unclear: f.unclear || '', notes: f.notes || '', updatedAt: Date.now() };
if (f.id) { m.learningEntries = m.learningEntries.map(function (e) { return e.id === f.id ? Object.assign({}, e, rec) : e; }); }
else { rec.id = 'ml_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5); rec.date = f.date; rec.createdAt = Date.now(); m.learningEntries.push(rec); }
persist();
}
function syncMkForm() {
if (!mkForm) return;
var g = function (id) { var e = document.getElementById(id); return e ? e.value : undefined; };
['mk-date:date', 'mk-notice:lesson', 'mk-trades:numberOfTrades', 'mk-pnl:pnlPercent', 'mk-didwell:didWell', 'mk-broke:brokeDown', 'mk-lesson:lesson', 'mk-rule:nextSessionRule'].forEach(function (pair) {
var id = pair.split(':')[0], k = pair.split(':')[1], v = g(id); if (v !== undefined) mkForm[k] = v;
});
}
function syncMkLearn() {
if (!mkLearnForm) return;
var g = function (id) { var e = document.getElementById(id); return e ? e.value : undefined; };
['mk-ldate:date', 'mk-minutes:minutesStudied', 'mk-learned:learned', 'mk-unclear:unclear', 'mk-notes:notes'].forEach(function (pair) {
var id = pair.split(':')[0], k = pair.split(':')[1], v = g(id); if (v !== undefined) mkLearnForm[k] = v;
});
}
function screenJournalMarkets() {
var m = marketsState();
var sub = (mkView === 'setup' || m.profile == null) ? '' : (m.profile === 'trader' ? T('mk_sub_trader') : T('mk_study_title'));
var title = (mkView === 'setup' || m.profile == null) ? T('nav_markets') : (m.profile === 'learning' ? T('mk_study_title') : T('nav_markets'));
var inner;
if (mkView === 'setup' || m.profile == null) inner = marketsSetupInner();
else if (m.profile === 'trader') inner = marketsTraderInner();
else if (m.profile === 'learning') inner = marketsLearningInner();
else inner = marketsSetupInner();
var body = '<div class="gamescreen journal markets">' +
'<div class="center fadein"><div class="kicker">' + esc(T('nav_journal')) + '</div>' +
'<h1 class="title" style="font-size:clamp(22px,6.5vw,30px)">' + esc(title) + '</h1>' +
(sub ? '<div class="mk-atmo">' + esc(sub) + '</div>' : '') + '<div class="divider"></div></div>' +
jtabsBar() + inner + mkModal() + '</div>';
return '<div class="gamewrap">' + body + bottomNav() + '</div>';
}
function marketsSetupInner() {
return '<section class="hz-block mk-setup">' +
'<div class="mk-bro-title">' + esc(T('mk_bro_title')) + '</div>' +
'<div class="mk-bro-sub">' + esc(T('mk_bro_sub')) + '</div>' +
'<div class="mk-opts">' +
'<button class="mk-opt" data-mkprofile="trader">' + esc(T('mk_opt_trader')) + '</button>' +
'<button class="mk-opt" data-mkprofile="learning">' + esc(T('mk_opt_learning')) + '</button>' +
'<button class="mk-opt ghost" data-mkprofile="none">' + esc(T('mk_opt_none')) + '</button>' +
'</div></section>';
}
function mkReactionBanner() {
if (!mkReaction) return '';
return '<div class="hz-guide mk-react"><span class="hz-gface"><img src="' + mkGuideFace() + '" alt="" draggable="false"></span><span class="hz-gmsg">' + esc(mkReaction) + '</span></div>';
}
function marketsTraderInner() {
var m = marketsState();
var entries = m.tradingEntries.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
var cards = entries.length ? entries.map(function (e) {
var head;
if (!e.traded) head = '<span class="mk-c-plan none">' + esc(T('mk_notraded')) + '</span>';
else head = '<span class="mk-c-plan plan-' + e.followedPlan + '">' + esc(T('mk_plan_lbl')) + ' · ' + esc(mkPlanLabel(e.followedPlan)) + '</span>';
var meta = [];
if (e.traded && e.emotionalState) meta.push('<span class="mk-c-meta"><i>' + esc(T('mk_state_lbl')) + '</i>' + esc(T('mk_emo_' + e.emotionalState)) + '</span>');
if (e.traded && typeof e.numberOfTrades === 'number') meta.push('<span class="mk-c-meta"><i>' + esc(T('mk_trades_lbl')) + '</i>' + e.numberOfTrades + '</span>');
if (e.traded && typeof e.pnlPercent === 'number') meta.push('<span class="mk-c-meta pnl ' + (e.pnlPercent < 0 ? 'neg' : e.pnlPercent > 0 ? 'pos' : '') + '"><i>' + esc(T('mk_pnl_lbl')) + '</i>' + esc(mkPnlStr(e.pnlPercent)) + '</span>');
return '<button class="mk-card" data-mktrade="' + e.id + '"><div class="mk-c-top"><span class="mk-c-date">' + esc(WinterArc.formatDate(e.date, state.lang)) + '</span>' + head + '</div>' +
(meta.length ? '<div class="mk-c-metas">' + meta.join('') + '</div>' : '') + '</button>';
}).join('') : '<div class="tact-empty">' + esc(T('mk_no_sessions')) + '</div>';
var traded = entries.filter(function (e) { return e.traded; });
var followed = traded.filter(function (e) { return e.followedPlan === 'yes'; }).length;
var stateCount = {}, topState = null, topN = 0;
traded.forEach(function (e) { if (e.emotionalState) { stateCount[e.emotionalState] = (stateCount[e.emotionalState] || 0) + 1; if (stateCount[e.emotionalState] > topN) { topN = stateCount[e.emotionalState]; topState = e.emotionalState; } } });
var disc = '<section class="hz-block"><h2 class="hz-h">' + esc(T('mk_disc_title')) + '</h2>' +
'<div class="arc-sum">' +
'<div class="setrow"><span>' + esc(T('mk_sessions_logged')) + '</span><b>' + entries.length + '</b></div>' +
'<div class="setrow"><span>' + esc(T('mk_plan_followed')) + '</span><b>' + followed + ' / ' + traded.length + '</b></div>' +
'<div class="setrow"><span>' + esc(T('mk_common_state')) + '</span><b>' + (topState ? esc(T('mk_emo_' + topState)) : '—') + '</b></div>' +
'</div></section>';
return mkReactionBanner() +
'<section class="hz-block"><button class="btn hz-addmeal" data-mktradeadd="1">+ ' + esc(T('mk_checkin')) + '</button></section>' +
'<section class="hz-block"><h2 class="hz-h">' + esc(T('mk_recent')) + '</h2><div class="mk-cards">' + cards + '</div></section>' +
disc +
'<div class="mk-prefwrap"><button class="mini-link" data-mkreopen="1">' + esc(T('mk_change_profile')) + '</button></div>';
}
function marketsLearningInner() {
var m = marketsState();
var entries = m.learningEntries.slice().sort(function (a, b) { return a.date < b.date ? 1 : (a.date > b.date ? -1 : (b.createdAt || 0) - (a.createdAt || 0)); });
var cards = entries.length ? entries.map(function (e) {
return '<button class="mk-card" data-mklearn="' + e.id + '"><div class="mk-c-top"><span class="mk-c-date">' + esc(WinterArc.formatDate(e.date, state.lang)) + '</span>' +
'<span class="mk-c-topic">' + esc(T('mk_tp_' + e.topic)) + '</span></div>' +
(typeof e.minutesStudied === 'number' ? '<div class="mk-c-min">' + e.minutesStudied + ' ' + esc(T('mk_min')) + '</div>' : '') +
(e.learned ? '<div class="mk-c-learned">' + esc(e.learned) + '</div>' : '') + '</button>';
}).join('') : '<div class="tact-empty">' + esc(T('mk_no_study')) + '</div>';
var total = 0; entries.forEach(function (e) { if (typeof e.minutesStudied === 'number') total += e.minutesStudied; });
var tc = {}, topT = null, topN = 0; entries.forEach(function (e) { if (e.topic) { tc[e.topic] = (tc[e.topic] || 0) + 1; if (tc[e.topic] > topN) { topN = tc[e.topic]; topT = e.topic; } } });
var over = '<section class="hz-block"><h2 class="hz-h">' + esc(T('mk_learn_over')) + '</h2><div class="arc-sum">' +
'<div class="setrow"><span>' + esc(T('mk_study_sessions')) + '</span><b>' + entries.length + '</b></div>' +
'<div class="setrow"><span>' + esc(T('mk_total_time')) + '</span><b>' + total + ' ' + esc(T('mk_min')) + '</b></div>' +
'<div class="setrow"><span>' + esc(T('mk_most_topic')) + '</span><b>' + (topT ? esc(T('mk_tp_' + topT)) : '—') + '</b></div>' +
'</div></section>';
return mkReactionBanner() +
'<section class="hz-block"><button class="btn hz-addmeal" data-mklearnadd="1">+ ' + esc(T('mk_logstudy')) + '</button></section>' +
'<section class="hz-block"><h2 class="hz-h">' + esc(T('mk_recent_study')) + '</h2><div class="mk-cards">' + cards + '</div></section>' +
over +
'<div class="mk-prefwrap"><button class="mini-link" data-mkreopen="1">' + esc(T('mk_change_profile')) + '</button></div>';
}
function mkField(label, id, val, ph) { return '<label class="hz-lbl">' + esc(label) + '</label><textarea class="jinput" id="' + id + '" rows="2" placeholder="' + esc(ph || '') + '">' + esc(val || '') + '</textarea>'; }
function mkModal() {
if (mkView === 'trade' && mkForm) return mkTradeModal();
if (mkView === 'learn' && mkLearnForm) return mkLearnModal();
return '';
}
function mkTradeModal() {
var f = mkForm;
var head = '<label class="hz-lbl">' + esc(T('mk_date')) + '</label><input type="date" class="jinput" id="mk-date" value="' + esc(f.date || '') + '">' +
'<div class="hz-sub">' + esc(T('mk_traded_q')) + '</div>' +
'<div class="mk-seg"><button class="mk-segb' + (f.traded === 'yes' ? ' on' : '') + '" data-mktraded="yes">' + esc(T('mk_yes')) + '</button>' +
'<button class="mk-segb' + (f.traded === 'no' ? ' on' : '') + '" data-mktraded="no">' + esc(T('mk_no')) + '</button></div>';
var mid = '';
if (f.traded === 'no') {
var wn = [['nosetup', 'mk_wn_nosetup'], ['chose', 'mk_wn_chose'], ['closed', 'mk_wn_closed'], ['other', 'mk_wn_other']];
mid = '<div class="hz-sub">' + esc(T('mk_whynot')) + '</div><div class="mk-chips">' +
wn.map(function (r) { return '<button class="mk-chip' + (f.noTradeReason === r[0] ? ' on' : '') + '" data-mkwhynot="' + r[0] + '">' + esc(T(r[1])) + '</button>'; }).join('') + '</div>' +
mkField(T('mk_notice_q'), 'mk-notice', f.lesson);
} else if (f.traded === 'yes') {
var pl = [['yes', 'mk_plan_yes'], ['partial', 'mk_plan_partial'], ['no', 'mk_plan_no']];
var emos = ['calm', 'focused', 'fomo', 'fear', 'revenge', 'overconfident', 'frustrated'];
mid = '<div class="hz-sub">' + esc(T('mk_plan_q')) + '</div><div class="mk-seg">' +
pl.map(function (r) { return '<button class="mk-segb plan-' + r[0] + (f.followedPlan === r[0] ? ' on' : '') + '" data-mkplan="' + r[0] + '">' + esc(T(r[1])) + '</button>'; }).join('') + '</div>' +
'<div class="hz-sub">' + esc(T('mk_feel_q')) + '</div><div class="mk-chips">' +
emos.map(function (k) { return '<button class="mk-chip' + (f.emotionalState === k ? ' on' : '') + '" data-mkfeel="' + k + '">' + esc(T('mk_emo_' + k)) + '</button>'; }).join('') + '</div>' +
'<div class="mk-two"><label class="hz-min"><span>' + esc(T('mk_trades_n')) + '</span><input type="number" min="0" step="1" id="mk-trades" value="' + (f.numberOfTrades != null ? f.numberOfTrades : '') + '"></label>' +
'<label class="hz-min"><span>' + esc(T('mk_pnl')) + ' <i>(' + esc(T('mk_optional')) + ')</i></span><input type="number" step="0.1" id="mk-pnl" value="' + (f.pnlPercent != null ? f.pnlPercent : '') + '"></label></div>' +
mkField(T('mk_didwell'), 'mk-didwell', f.didWell) +
mkField(T('mk_broke'), 'mk-broke', f.brokeDown) +
mkField(T('mk_learned'), 'mk-lesson', f.lesson) +
mkField(T('mk_rule'), 'mk-rule', f.nextSessionRule);
}
var canSave = !!f.traded;
var del = f.id ? '<button class="mini-link danger-link" data-mktradedel="' + f.id + '">' + esc(T('mk_delete')) + '</button>' : '';
var inner = '<div class="hz-mform"><div class="hz-cform-title">' + esc(T('mk_checkin')) + '</div>' + head + mid +
'<div class="ad-actions"><button class="btn" data-mktradesave="1"' + (canSave ? '' : ' disabled') + '>' + esc(T('mk_save')) + '</button>' +
'<button class="btn ghost" data-mktradeclose="1">' + esc(T('q_cancel')) + '</button></div>' + del + '</div>';
return '<div class="ad-scrim" data-mktradeclose="1"></div><div class="ad-panel" role="dialog" aria-modal="true"><button class="ad-x" data-mktradeclose="1" aria-label="close">✕</button>' + inner + '</div>';
}
function mkLearnModal() {
var f = mkLearnForm;
var topics = ['basics', 'ta', 'risk', 'psy', 'structure', 'review', 'other'];
var inner = '<div class="hz-mform"><div class="hz-cform-title">' + esc(T('mk_logstudy')) + '</div>' +
'<label class="hz-lbl">' + esc(T('mk_date')) + '</label><input type="date" class="jinput" id="mk-ldate" value="' + esc(f.date || '') + '">' +
'<div class="hz-sub">' + esc(T('mk_study_q')) + '</div><div class="mk-chips">' +
topics.map(function (t) { return '<button class="mk-chip' + (f.topic === t ? ' on' : '') + '" data-mktopic="' + t + '">' + esc(T('mk_tp_' + t)) + '</button>'; }).join('') + '</div>' +
'<label class="hz-lbl">' + esc(T('mk_time_studied')) + ' <i>(' + esc(T('mk_min')) + ')</i></label><input type="number" min="0" step="1" class="jinput" id="mk-minutes" value="' + (f.minutesStudied != null ? f.minutesStudied : '') + '">' +
mkField(T('mk_learned_one'), 'mk-learned', f.learned) +
mkField(T('mk_unclear'), 'mk-unclear', f.unclear) +
mkField(T('mk_notes'), 'mk-notes', f.notes) +
'<div class="ad-actions"><button class="btn" data-mklearnsave="1"' + (f.topic ? '' : ' disabled') + '>' + esc(T('mk_save')) + '</button>' +
'<button class="btn ghost" data-mklearnclose="1">' + esc(T('q_cancel')) + '</button></div>' +
(f.id ? '<button class="mini-link danger-link" data-mklearndel="' + f.id + '">' + esc(T('mk_delete')) + '</button>' : '') + '</div>';
return '<div class="ad-scrim" data-mklearnclose="1"></div><div class="ad-panel" role="dialog" aria-modal="true"><button class="ad-x" data-mklearnclose="1" aria-label="close">✕</button>' + inner + '</div>';
}
var VB_MAX = 12;
function visionState() { if (!state.visionBoard) state.visionBoard = { items: [] }; if (!state.visionBoard.items) state.visionBoard.items = []; return state.visionBoard; }
function visionItemsSorted() { return visionState().items.slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); }); }
function visionAdd(imageId) {
var vb = visionState(); if (vb.items.length >= VB_MAX) return false;
vb.items.push({ id: 'vb_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5), imageId: imageId, caption: '', order: vb.items.length, createdAt: Date.now(), updatedAt: Date.now() });
renumberVision(); persist(); return true;
}
function renumberVision() { visionItemsSorted().forEach(function (it, i) { it.order = i; }); }
function visionSetCaption(id, text) { var it = visionState().items.filter(function (x) { return x.id === id; })[0]; if (it) { it.caption = text || ''; it.updatedAt = Date.now(); persist(); } }
function visionDelete(id) {
var vb = visionState(), it = vb.items.filter(function (x) { return x.id === id; })[0]; if (!it) return;
vb.items = vb.items.filter(function (x) { return x.id !== id; }); renumberVision(); persist();
if (it.imageId && window.WAMedia) { try { WAMedia.del(it.imageId).catch(function () {}); } catch (e) {} delete vbUrls[it.imageId]; }
}
function visionMove(id, dir) {
var arr = visionItemsSorted(), i = -1; arr.forEach(function (x, k) { if (x.id === id) i = k; }); if (i < 0) return;
var j = dir === 'back' ? i - 1 : i + 1; if (j < 0 || j >= arr.length) return;
var a = arr[i].order; arr[i].order = arr[j].order; arr[j].order = a; persist();
}
function ensureVisionUrls() {
if (!window.WAMedia || !WAMedia.available()) return;
var pending = visionState().items.filter(function (it) { return !(it.imageId in vbUrls); });
if (!pending.length) return;
pending.forEach(function (it) { vbUrls[it.imageId] = null; });
Promise.all(pending.map(function (it) {
return WAMedia.getURL(it.imageId).then(function (url) { vbUrls[it.imageId] = url || 'ERR'; }).catch(function () { vbUrls[it.imageId] = 'ERR'; });
})).then(function () { if (jTab === 'vision') render(); });
}
function vbProcessFile(file) {
return new Promise(function (resolve, reject) {
if (!file || (file.type || '').indexOf('image/') !== 0) return reject(new Error('type'));
if (file.size > 25 * 1024 * 1024) return reject(new Error('toolarge'));
var url; try { url = URL.createObjectURL(file); } catch (e) { return reject(e); }
var img = new Image();
img.onload = function () {
try {
var max = 1400, w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
var scale = Math.min(1, max / Math.max(w, h)); var cw = Math.round(w * scale), ch = Math.round(h * scale);
var cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
cv.getContext('2d').drawImage(img, 0, 0, cw, ch);
try { URL.revokeObjectURL(url); } catch (e) {}
var done = function (b) { if (b) resolve(b); else if (file.size <= 4 * 1024 * 1024) resolve(file); else reject(new Error('process')); };
cv.toBlob(function (blob) { if (blob) resolve(blob); else cv.toBlob(done, 'image/jpeg', 0.8); }, 'image/webp', 0.8);
} catch (e) { try { URL.revokeObjectURL(url); } catch (e2) {} if (file.size <= 4 * 1024 * 1024) resolve(file); else reject(e); }
};
img.onerror = function () { try { URL.revokeObjectURL(url); } catch (e) {} reject(new Error('load')); };
img.src = url;
});
}
function vbPickAndAdd() {
if (visionState().items.length >= VB_MAX) return;
var input; try { input = document.createElement('input'); } catch (e) { return; }
input.type = 'file'; input.accept = 'image/jpeg,image/png,image/webp,image/*';
input.onchange = function () {
var f = input.files && input.files[0]; if (!f) return; vbError = null;
vbProcessFile(f).then(function (blob) {
var imageId = 'vbimg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
if (!window.WAMedia || !WAMedia.available()) throw new Error('nostore');
return WAMedia.put(imageId, blob).then(function () { visionAdd(imageId); try { vbUrls[imageId] = URL.createObjectURL(blob); } catch (e) {} render(); });
}).catch(function (e) { vbError = (e && e.message === 'toolarge') ? 'vb_err_large' : 'vb_err_generic'; render(); });
};
try { input.click(); } catch (e) {}
}
function screenJournalVision() {
ensureVisionUrls();
var items = visionItemsSorted(), full = items.length >= VB_MAX;
var head = '<div class="center fadein"><div class="kicker">' + esc(T('nav_journal')) + '</div>' +
'<h1 class="title" style="font-size:clamp(22px,6.5vw,30px)">' + esc(T('vb_title')) + '</h1>' +
'<div class="j-subday">' + esc(T('vb_sub')) + '</div><div class="divider"></div></div>';
var errBar = vbError ? '<div class="vb-err" data-vberrorclose="1">' + esc(T(vbError)) + '</div>' : '';
var body;
if (!items.length) {
body = '<section class="hz-block vb-empty"><div class="vb-empty-line">' + esc(T('vb_empty_line')) + '</div>' +
'<button class="btn vb-addbtn" data-vbadd="1">+ ' + esc(T('vb_add_first')) + '</button></section>';
} else {
var cards = items.map(function (it, i) {
var u = vbUrls[it.imageId];
var media = (u && u !== 'ERR' && u !== null) ? '<img src="' + u + '" alt="" loading="lazy" draggable="false">'
: (u === 'ERR' ? '<div class="vb-ph err">' + esc(T('vb_unavailable')) + '</div>' : '<div class="vb-ph">' + esc(T('vb_loading')) + '</div>');
return '<figure class="vb-card">' +
'<button class="vb-imgbtn" data-vbopen="' + it.id + '" aria-label="open">' + media + '</button>' +
(it.caption ? '<figcaption class="vb-cap">' + esc(it.caption) + '</figcaption>' : '') +
'<div class="vb-move"><button class="vb-mv" data-vbmove="' + it.id + '|back" aria-label="' + esc(T('vb_move_back')) + '"' + (i === 0 ? ' disabled' : '') + '>‹</button>' +
'<button class="vb-mv" data-vbmove="' + it.id + '|fwd" aria-label="' + esc(T('vb_move_fwd')) + '"' + (i === items.length - 1 ? ' disabled' : '') + '>›</button></div>' +
'</figure>';
}).join('');
var addBlock = full
? '<div class="vb-full">' + esc(T('vb_full')) + '</div>'
: '<button class="btn vb-addbtn" data-vbadd="1">+ ' + esc(T('vb_add')) + '</button>';
body = '<div class="vb-grid">' + cards + '</div>' + addBlock;
}
var screen = '<div class="gamescreen journal vision">' + head + jtabsBar() + errBar + body + vbModal() + '</div>';
return '<div class="gamewrap">' + screen + bottomNav() + '</div>';
}
function vbModal() {
if (!vbSel) return '';
var it = visionState().items.filter(function (x) { return x.id === vbSel; })[0]; if (!it) return '';
var u = vbUrls[it.imageId];
var media = (u && u !== 'ERR') ? '<img src="' + u + '" alt="" draggable="false">' : '<div class="vb-ph big">' + esc(T(u === 'ERR' ? 'vb_unavailable' : 'vb_loading')) + '</div>';
var confirm = vbConfirmDel
? '<div class="vb-confirm"><div class="vb-confirm-t">' + esc(T('vb_del_title')) + '</div><p>' + esc(T('vb_del_body')) + '</p>' +
'<div class="ad-actions"><button class="btn ghost danger" data-vbdelyes="' + it.id + '">' + esc(T('vb_del_yes')) + '</button>' +
'<button class="btn ghost" data-vbdelno="1">' + esc(T('q_cancel')) + '</button></div></div>'
: '';
var inner = '<div class="vb-mform"><div class="vb-preview">' + media + '</div>' +
'<label class="hz-lbl">' + esc(T('vb_caption')) + ' <i>(' + esc(T('vb_caption_ph')) + ')</i></label>' +
'<textarea class="jinput" id="vb-caption" rows="2">' + esc(it.caption || '') + '</textarea>' +
'<div class="ad-actions"><button class="btn" data-vbcaptionsave="' + it.id + '">' + esc(T('vb_save')) + '</button>' +
'<button class="btn ghost danger-link-btn" data-vbdel="1">' + esc(T('vb_delete')) + '</button></div>' + confirm + '</div>';
return '<div class="ad-scrim" data-vbclose="1"></div><div class="ad-panel" role="dialog" aria-modal="true"><button class="ad-x" data-vbclose="1" aria-label="close">✕</button>' + inner + '</div>';
}
function rankSigilGeo(id) {
var s = 'none', st = 'currentColor';
if (id === 'E') return '<circle cx="20" cy="20" r="14" fill="none" stroke="' + st + '" stroke-width="1" opacity=".38" stroke-dasharray="5 6"/>';
if (id === 'D') return '<polygon points="20,5 32,12 32,28 20,35 8,28 8,12" fill="none" stroke="' + st + '" stroke-width="1" opacity=".6"/>';
if (id === 'C') return '<polygon points="20,5 32,12 32,28 20,35 8,28 8,12" fill="none" stroke="' + st + '" stroke-width="1.1" opacity=".7"/>' +
'<g opacity=".55" stroke="' + st + '" stroke-width=".8"><path d="M20 3v6M20 31v6M6 20h4M30 20h4M10 10l3 3M27 27l3 3M30 10l-3 3M13 27l-3 3"/></g>';
if (id === 'B') return '<path d="M20 4 L34 11 V24 Q34 33 20 37 Q6 33 6 24 V11 Z" fill="none" stroke="' + st + '" stroke-width="1.2" opacity=".82"/>' +
'<path d="M20 9 L28 13 V23 Q28 29 20 32 Q12 29 12 23 V13 Z" fill="none" stroke="' + st + '" stroke-width=".7" opacity=".5"/>';
return '<g stroke="' + st + '" fill="none"><polygon points="20,3 24,16 37,20 24,24 20,37 16,24 3,20 16,16" stroke-width="1.1" opacity=".85"/>' +
'<polygon points="20,8 22,18 32,20 22,22 20,32 18,22 8,20 18,18" stroke-width=".7" opacity=".5"/>' +
'<path d="M12 6 L14 10 L20 7 L26 10 L28 6" stroke-width="1" opacity=".7"/></g>';
}
function rankEmblem(id) {
return '<span class="rank-emblem r-' + id + '"><svg class="re-sigil" viewBox="0 0 40 40" aria-hidden="true">' + rankSigilGeo(id) +
'<text x="20" y="25.5" text-anchor="middle" font-family="\'Cormorant Garamond\',serif" font-weight="700" font-size="14" fill="currentColor">' + id + '</text></svg></span>';
}
function rankFrame(id) {
if (id === 'E') return '';
var c = 'currentColor';
function crystal(x, y, sx, sy, sz, sw, op, facet) {
var a = x + ' ' + (y + sy * sz), b = x + ' ' + y, d = (x + sx * sz) + ' ' + y;
var s = '<path d="M' + a + ' L' + b + ' L' + d + '" fill="none" stroke="' + c + '" stroke-width="' + sw + '" opacity="' + op + '" stroke-linejoin="round"/>';
s += '<path d="M' + b + ' L' + (x + sx * sz * 0.5) + ' ' + (y + sy * sz * 0.5) + '" stroke="' + c + '" stroke-width="' + (sw * 0.7) + '" opacity="' + (op * 0.7) + '" fill="none"/>';
if (facet) s += '<path d="M' + (x + sx * sz * 0.5) + ' ' + y + ' L' + (x + sx * sz * 0.62) + ' ' + (y + sy * sz * 0.30) + ' L' + x + ' ' + (y + sy * sz * 0.5) + '" fill="none" stroke="' + c + '" stroke-width="' + (sw * 0.6) + '" opacity="' + (op * 0.55) + '"/>';
return s;
}
function corners(sz, sw, op, facet) {
return '<g stroke-linecap="round">' +
crystal(10, 13, 1, 1, sz, sw, op, facet) + crystal(110, 13, -1, 1, sz, sw, op, facet) +
crystal(10, 137, 1, -1, sz, sw, op, facet) + crystal(110, 137, -1, -1, sz, sw, op, facet) + '</g>';
}
var out = '';
if (id === 'D') {
out = corners(11, 1, .5, false);
} else if (id === 'C') {
out = corners(16, 1.1, .62, true) +
'<path d="M52 13 L60 7 L68 13" fill="none" stroke="' + c + '" stroke-width="1" opacity=".5"/>';
} else if (id === 'B') {
out = corners(20, 1.25, .74, true) +
'<g stroke="' + c + '" fill="none" opacity=".74">' +
'<path d="M46 14 Q60 3 74 14" stroke-width="1.1"/>' +
'<path d="M54 14 L60 6 L66 14" stroke-width="1"/>' +
'<path d="M6 52 L6 40 L11 44 M6 40 L1 44M114 52 L114 40 L109 44 M114 40 L119 44" stroke-width=".9" opacity=".6"/>' +
'</g>';
} else {
out = corners(24, 1.4, .9, true) +
'<g stroke="' + c + '" fill="none" opacity=".88" stroke-linejoin="round">' +
'<path d="M36 16 Q44 5 52 16 M52 16 Q60 1 68 16 M68 16 Q76 5 84 16" stroke-width="1.2"/>' +
'<path d="M60 6 L60 1" stroke-width="1"/><circle cx="60" cy="1.5" r="1.6" fill="' + c + '" opacity=".9"/>' +
'<path d="M46 6 L46 3M74 6 L74 3" stroke-width=".8" opacity=".7"/>' +
'<path d="M4 46 L4 30 L9 34 M4 30 L-1 34M116 46 L116 30 L111 34 M116 30 L121 34" stroke-width="1" opacity=".72"/>' +
'<path d="M50 138 L60 145 L70 138 M60 145 L60 149" stroke-width="1"/>' +
'</g>';
}
return '<svg class="ph-frame-svg" viewBox="0 0 120 150" preserveAspectRatio="none" aria-hidden="true">' + out + '</svg>';
}
function rankParticles(id) {
var n = { E: 0, D: 3, C: 5, B: 6, S: 9 }[id] || 0;
if (!n) return '';
var pos = [[18, 22], [72, 14], [40, 70], [85, 55], [10, 60], [58, 40], [30, 88], [90, 82], [50, 12]];
var dots = '';
for (var i = 0; i < n; i++) { var p = pos[i % pos.length]; dots += '<i style="left:' + p[0] + '%;top:' + p[1] + '%;animation-delay:' + (i * 0.7).toFixed(1) + 's"></i>'; }
return '<div class="ph-particles" aria-hidden="true">' + dots + '</div>';
}
function totalCompleted() { var n = 0; Object.keys(state.checkins || {}).forEach(function (k) { if (state.checkins[k].status === 'completed') n++; }); return n; }
function questsForStat(statId) {
return (state.goals || []).filter(function (g) { return g.areaId === statId; }).map(function (g) { return goalDisplayName(g); });
}
function screenProgress() {
if (jProgStat) return screenStatDetail(jProgStat);
var li = levelInfo(state.progress.xp), rank = getRankForLevel(li.level);
var pct = Math.round(li.inLevel / li.need * 100);
var di = arcDayInfo(), gid = (state.guide && state.guide.id) || 'wise', gm = window.GUIDES[gid];
var bond = (state.guide && typeof state.guide.bond === 'number') ? state.guide.bond : 0, bmax = GC.bondMax || 100;
var hero = '<div class="prog-hero rank-' + rank + '" data-progdevtap="1">' +
'<div class="ph-figure">' + '<div class="ph-aura"></div>' + rankFrame(rank) + rankParticles(rank) + heroCharImg() + rankEmblem(rank) + '</div>' +
'<div class="ph-rank">' + esc(rankLabel(rank)) + '</div>' +
'<div class="ph-level">' + esc(T('level_word')) + ' ' + li.level + '</div>' +
'<div class="ph-xprow"><span>' + li.inLevel + ' / ' + li.need + ' ' + esc(T('xp_word')) + '</span>' +
'<span class="ph-total">' + esc(T('total_xp')) + ' ' + li.total + '</span></div>' +
'<div class="xpbar big"><span style="width:' + pct + '%"></span></div></div>';
var nt = nextRankTier(rank);
var nextSec;
if (nt) {
nextSec = '<section class="dash-sec"><h2 class="sec-h">' + esc(T('next_rank')) + '</h2>' +
'<div class="nr-card"><div class="nr-top">' + rankEmblem(nt.id) + '<div class="nr-txt"><b>' + nt.id + ' — ' + esc(T('rank_' + nt.id)) + '</b>' +
'<span>' + esc(T('unlocks_at').replace('{n}', nt.minLevel)) + '</span></div></div>' +
'<div class="nr-prog"><div class="xpbar"><span style="width:' + Math.min(100, Math.round(li.level / nt.minLevel * 100)) + '%"></span></div>' +
'<span class="nr-lvl">' + esc(T('rank_lvlprog').replace('{a}', li.level).replace('{b}', nt.minLevel)) + '</span></div></section>';
} else {
nextSec = '<section class="dash-sec sovereign"><div class="sov-mark">' + rankEmblem('S') + '</div>' +
'<div class="sov-title">' + esc(T('rank_S')) + '</div><div class="sov-sub">' + esc(T('final_rank')) + '</div></section>';
}
var statsSec = '<section class="dash-sec"><h2 class="sec-h">' + esc(T('your_stats')) + '</h2><div class="pstat-list">' +
activeStats().map(function (s) {
var cnt = statPoints(s.id), lv = statLevelOf(cnt), prog = statProgress(cnt), acc = s.accent || 'var(--frost)';
return '<button class="pstat" data-progstat="' + s.id + '" style="--accent:' + acc + '">' +
'<div class="pstat-top"><span class="stat-name">' + esc(s.name) + '</span><span class="stat-lv">' + esc(T('lv_abbr')) + ' ' + lv + '</span></div>' +
'<div class="pstat-bar"><span style="width:' + (prog / 10 * 100) + '%"></span></div>' +
'<div class="pstat-sub">' + esc(T('stat_toward').replace('{a}', prog).replace('{b}', lv + 1)) + '</div></button>';
}).join('') + '</div></section>';
var arcSec = '<section class="dash-sec"><h2 class="sec-h">' + esc(T('this_arc')) + '</h2><div class="arc-sum">' +
'<div class="as-row"><span>' + esc(T('dash_day').replace('{d}', di.day).replace('{n}', di.total)) + '</span></div>' +
'<div class="as-row"><span>' + esc(T('actions_completed')) + '</span><b>' + totalCompleted() + '</b></div>' +
'<div class="as-row"><span>' + esc(T('total_xp')) + '</span><b>' + li.total + '</b></div>' +
'<div class="as-row"><span>' + esc(T('current_guide')) + '</span><b>' + esc(T(gm.nameKey)) + '</b></div>' +
'<div class="as-row"><span>' + esc(T('bond_short')) + '</span><b>' + bond + ' / ' + bmax + '</b></div>' +
'<div class="as-row"><span>' + esc(T('integrity_title')) + '</span><b class="as-cryst">' + crystals(state.progress.arcIntegrity) + '</b></div>' +
'</div></section>';
var body = '<div class="gamescreen progression">' +
'<div class="center fadein"><div class="kicker" data-progdevtap="1">' + esc(T('nav_progress')) + '</div></div>' +
progDevBar() + hero + nextSec + statsSec + arcSec + '</div>';
return '<div class="gamewrap">' + body + bottomNav() + '</div>';
}
function screenStatDetail(statId) {
var cnt = statPoints(statId), lv = statLevelOf(cnt), a = window.AREAS[statId];
var name = statId === 'discipline' ? T('stat_discipline') : (a ? T(a.nameKey) : statId);
var acc = a ? a.accent : 'var(--frost)';
var quests = questsForStat(statId);
return '<div class="gamewrap"><div class="gamescreen progression">' +
'<div class="btnrow" style="margin:2px 0 6px"><button class="btn ghost back" data-progback="1">← ' + esc(T('your_stats')) + '</button></div>' +
'<div class="center fadein"><div class="kicker" style="color:' + acc + '">' + esc(name) + '</div>' +
'<h1 class="title" style="font-size:clamp(24px,7vw,34px)">' + esc(T('lv_abbr')) + ' ' + lv + '</h1>' +
'<div class="sd-sub">' + esc(T('stat_success').replace('{n}', cnt)) + '</div><div class="divider"></div></div>' +
'<div class="pstat-bar big" style="--accent:' + acc + '"><span style="width:' + (statProgress(cnt) / 10 * 100) + '%"></span></div>' +
'<div class="sd-toward">' + esc(T('stat_toward').replace('{a}', statProgress(cnt)).replace('{b}', lv + 1)) + '</div>' +
(quests.length ? '<section class="dash-sec"><h2 class="sec-h">' + esc(T('built_through')) + '</h2><div class="sd-quests">' +
quests.map(function (q) { return '<div class="sd-quest" style="--accent:' + acc + '">' + esc(q) + '</div>'; }).join('') + '</div></section>' : '') +
'</div>' + bottomNav() + '</div>';
}
function progDevBar() {
if (!progDevOpen) return '';
var presets = [1, 4, 5, 9, 10, 17, 18, 27, 28];
return '<div class="jdev">' + presets.map(function (L) {
return '<button class="jdev-b' + (levelInfo(state.progress.xp).level === L ? ' on' : '') + '" data-progdev="' + L + '">' + 'L' + L + '·' + getRankForLevel(L) + '</button>';
}).join('') + '<button class="jdev-b" data-progdev="xp25">+25XP</button></div>';
}
function xpForLevel(target) { var t = 0; for (var L = 1; L < target; L++) t += xpRequiredForNextLevel(L); return t; }
function setRow(lbl, val) { return '<div class="setrow"><span>' + esc(lbl) + '</span><b>' + esc(val) + '</b></div>'; }
function screenSettings() {
var path = (state.character && state.character.path) || 'hunter', pm = window.PATHS[path];
var gid = (state.guide && state.guide.id) || 'wise', gm = window.GUIDES[gid];
var bond = (state.guide && typeof state.guide.bond === 'number') ? state.guide.bond : 0, bmax = (window.GAME_CONFIG && window.GAME_CONFIG.bondMax) || 100;
var li = levelInfo(state.progress.xp || 0), rank = getRankForLevel(li.level);
var activeQuests = (state.goals || []).filter(function (g) { return g.status !== 'abandoned' && g.status !== 'archived'; }).length;
var mprof = marketsState().profile;
var rm = !!(state.prefs && state.prefs.reducedMotion);
var guideRow = '<div class="set-guide"><span class="set-gface"><img src="' + window.guideAsset(gid) + '" alt="" draggable="false"></span>' +
'<span class="set-gtxt"><b style="color:' + gm.accent + '">' + esc(T(gm.nameKey)) + '</b><span>' + esc(T(gm.philoKey)) + '</span>' +
'<span class="set-gbond">' + esc(T('bond_short')) + ' ' + bond + ' / ' + bmax + '</span></span></div>';
var profile = '<section class="set-block"><h2 class="set-h">' + esc(T('set_sec_profile')) + ' <span class="set-ro">' + esc(T('set_readonly')) + '</span></h2>' +
'<div class="arc-sum">' + setRow(T('set_character'), T(pm.nameKey)) + setRow(T('set_path'), T(pm.identKey)) + setRow(T('set_rank'), rankLabel(rank)) + '</div>' +
(window.ARC01UI ? window.ARC01UI.picker(state, window.characterAsset(path, (state.character && state.character.appearance) || 'female', 'E')) : '') +
'<div class="set-subh">' + esc(T('set_guide')) + '</div>' + guideRow + '</section>';
var arc = '<section class="set-block"><h2 class="set-h">' + esc(T('set_sec_arc')) + ' <span class="set-ro">' + esc(T('set_readonly')) + '</span></h2><div class="arc-sum">' +
setRow(T('set_arc_start'), WinterArc.formatDate(arcStartISO(), state.lang)) +
setRow(T('set_arc_end'), WinterArc.formatDate(arcEndISO(), state.lang)) +
setRow(T('set_active_quests'), String(activeQuests)) + setRow(T('set_level'), String(li.level)) + '</div></section>';
var langs = [['en', 'English'], ['fr', 'Français'], ['nl', 'Nederlands']];
var langPills = '<div class="setrow col"><span>' + esc(T('set_language')) + '</span><div class="set-langs">' +
langs.map(function (l) { return '<button class="set-lang' + ((state.lang || 'en') === l[0] ? ' on' : '') + '" data-lang="' + l[0] + '">' + esc(l[1]) + '</button>'; }).join('') + '</div></div>';
var motion = '<div class="setrow toggle-row"><span class="set-tg-lbl"><b>' + esc(T('set_reduce_motion')) + '</b><span>' + esc(T('set_reduce_motion_d')) + '</span></span>' +
'<button class="set-toggle' + (rm ? ' on' : '') + '" data-togglemotion="1" role="switch" aria-checked="' + rm + '"><span class="st-knob"></span></button></div>';
var prefs = '<section class="set-block"><h2 class="set-h">' + esc(T('set_sec_prefs')) + '</h2><div class="arc-sum">' + langPills + '</div>' +
'<div class="set-subh">' + esc(T('set_accessibility')) + '</div><div class="arc-sum">' + motion + '</div></section>';
var mkStates = [['trader', 'set_markets_trader'], ['learning', 'set_markets_learning'], ['none', 'set_markets_disabled']];
var cur = (mprof === 'trader' || mprof === 'learning') ? mprof : 'none';
var markets = '<section class="set-block"><h2 class="set-h">' + esc(T('set_sec_markets')) + '</h2>' +
'<div class="set-seg">' + mkStates.map(function (s) { return '<button class="set-segb' + (cur === s[0] ? ' on' : '') + '" data-mkprofile="' + s[0] + '">' + esc(T(s[1])) + '</button>'; }).join('') + '</div>' +
'<p class="ss-desc" style="text-align:left">' + esc(T('set_markets_d')) + '</p></section>';
var about = '<section class="set-block"><h2 class="set-h">' + esc(T('set_sec_about')) + '</h2>' +
'<div class="set-about"><div class="set-about-name">ARC01</div><div class="set-about-beta">' + esc(T('set_about_beta')) + '</div></div></section>';
var backup = '<section class="set-block arc01-backup"><h2 class="set-h">' + esc(T('bk_title')) + '</h2>' +
'<p>' + esc(T('bk_desc')) + '</p><div class="btnrow">' +
'<button class="btn" data-arc01-export="1">' + esc(T('bk_export')) + '</button>' +
'<button class="btn ghost" data-arc01-import="1">' + esc(T('bk_import')) + '</button></div>' +
'<input type="file" id="arc01-bk-file" accept="application/json,.json" hidden>' +
'<p class="arc01-msg" id="arc01-bk-msg" role="status" aria-live="polite"></p></section>';
var danger = '<section class="set-block danger"><h2 class="set-h">' + esc(T('set_sec_danger')) + '</h2>' +
'<button class="btn ghost set-danger-btn" disabled aria-disabled="true">' + esc(T('set_new_arc')) + ' <span class="set-soon">' + esc(T('set_coming_soon')) + '</span></button></section>';
var body = '<div class="gamescreen settings">' +
'<div class="center fadein"><div class="kicker">' + esc(T('nav_settings')) + '</div>' +
'<h1 class="title" style="font-size:clamp(22px,6.5vw,30px)">' + esc(T('nav_settings')) + '</h1><div class="divider"></div></div>' +
profile + (window.ARC01UI ? window.ARC01UI.personalization(state) : '') + arc + prefs + backup + markets + about + danger + '</div>';
return '<div class="gamewrap">' + body + bottomNav() + '</div>';
}
function renderPending() {
var p = state.game.pending;
var gid = (state.guide && state.guide.id) || 'wise', gm = window.GUIDES[gid], acc = gm.accent;
function guideBlock(txt) {
return '<div class="disc fadein d1" style="--accent:' + acc + '"><div class="disc-head">' + guideHead(gid, gm) + '</div>' +
'<p class="disc-say">' + esc(txt).replace(/\n/g, '<br>') + '</p></div>';
}
if (p.type === 'neglect') {
var key = (p.first ? 'sn_first_' : 'sn_react_') + gid;
return '<div class="gamewrap"><div class="gamescreen consequence">' +
'<div class="center fadein"><div class="kicker" style="color:var(--frost-bright)">' + esc(T('sn_title')) + '</div><div class="divider"></div></div>' +
guideBlock(T(key)) +
'<div class="btnrow" style="max-width:440px;margin:20px auto 0"><button class="btn" data-pending="continue">' + esc(T('nav_continue')) + ' <span class="arrow">→</span></button></div>' +
'</div></div>';
}
if (p.type === 'cinematic') {
var strike = p.strike || 1, broken = strike - 1;
var intact = Math.max(0, integrityMax() - strike);
return '<div class="gamewrap"><div class="gamescreen consequence cine">' +
'<div class="center fadein"><div class="kicker" style="color:var(--frost-bright)">' + esc(T('integrity_title')) + '</div></div>' +
'<div class="cine-cryst fadein d1">' + crystals(intact, broken) + '</div>' +
'<div class="btnrow" style="max-width:440px;margin:26px auto 0"><button class="btn" data-pending="toconflict">' + esc(T('nav_continue')) + ' <span class="arrow">→</span></button></div>' +
'</div></div>';
}
if (p.type === 'conflict') {
var sv = p.strike || 1;
var line = T('cf_' + gid + '_' + sv); if (line === 'cf_' + gid + '_' + sv) line = T('cf_' + gid + '_1');
return '<div class="gamewrap"><div class="gamescreen consequence">' +
'<div class="center fadein"><div class="kicker" style="color:var(--frost-bright)">' + esc(T('cf_title')) + '</div><div class="divider"></div></div>' +
guideBlock(line) +
'<div class="cf-choices fadein d2">' +
'<button class="cf-choice" data-cfstay="1"><b>' + esc(T('cf_stay')) + '</b><span>' + esc(T('cf_stay_d')) + '</span></button>' +
'<button class="cf-choice" data-cfchange="1"><b>' + esc(T('cf_change')) + '</b><span>' + esc(T('cf_change_d')) + '</span></button>' +
'</div></div></div>';
}
if (p.type === 'conflict_pick') {
var list = window.GUIDE_ORDER.map(function (id) {
var g = window.GUIDES[id], on = id === gid;
return '<button class="cf-guide' + (on ? ' current' : '') + '" data-cfguide="' + id + '" style="--accent:' + g.accent + '">' +
'<span class="cf-face"><img src="' + window.guideAsset(id) + '" alt="" draggable="false"></span>' +
'<span class="cf-gtxt"><b style="color:' + g.accent + '">' + esc(T(g.nameKey)) + '</b><span>' + esc(T(g.philoKey)) + '</span></span></button>';
}).join('');
return '<div class="gamewrap"><div class="gamescreen consequence">' +
'<div class="center fadein"><div class="kicker" style="color:var(--frost-bright)">' + esc(T('cf_pick_title')) + '</div><div class="divider"></div></div>' +
'<div class="cf-guides fadein d1">' + list + '</div></div></div>';
}
if (p.type === 'ascension') {
return '<div class="gamewrap"><div class="gamescreen consequence cine ascension rank-' + p.to + '">' +
'<div class="center fadein"><div class="kicker" style="color:var(--frost-bright)">' + esc(T('rank_ascension')) + '</div></div>' +
'<div class="asc-figure rank-' + p.to + ' fadein d1">' + '<div class="ph-aura"></div>' + rankFrame(p.to) + rankParticles(p.to) + heroCharImg() + rankEmblem(p.to) + '</div>' +
'<div class="asc-flow fadein d1"><span class="asc-from">' + p.from + ' — ' + esc(T('rank_' + p.from)) + '</span><span class="asc-arrow">↓</span>' +
'<span class="asc-to">' + p.to + ' — ' + esc(T('rank_' + p.to)) + '</span></div>' +
'<p class="asc-line fadein d2">' + esc(T('asc_' + p.to) === 'asc_' + p.to ? '' : T('asc_' + p.to)) + '</p>' +
'<div class="btnrow" style="max-width:440px;margin:22px auto 0"><button class="btn" data-pending="continue">' + esc(T('nav_continue')) + ' <span class="arrow">→</span></button></div>' +
'</div></div>';
}
if (p.type === 'levelup') {
return '<div class="gamewrap"><div class="gamescreen consequence lvlup">' +
'<div class="lvlup-card fadein">' + (window.ARC01UI && window.ARC01UI.levelUpArt ? window.ARC01UI.levelUpArt(state) : '') + '<div class="lu-kick">' + esc(T('level_up')) + '</div>' +
'<div class="lu-lvl">' + esc(T('level_word')) + ' ' + p.level + '</div>' +
'<button class="btn" data-pending="continue">' + esc(T('nav_continue')) + ' <span class="arrow">→</span></button></div>' +
'</div></div>';
}
return '';
}
function gameOverRecord() {
var li = levelInfo(state.progress.xp || 0), rank = getRankForLevel(li.level);
var di = arcDayInfo();
var done = Object.keys(state.checkins || {}).filter(function (k) { return state.checkins[k] && state.checkins[k].status === 'completed'; }).length;
return '<div class="go-record">' +
'<div class="go-rrow"><span>' + esc(T('set_level')) + '</span><b>' + li.level + '</b></div>' +
'<div class="go-rrow"><span>' + esc(T('set_rank')) + '</span><b>' + esc(rankLabel(rank)) + '</b></div>' +
'<div class="go-rrow"><span>' + esc(T('go_total_xp')) + '</span><b>' + (state.progress.xp || 0) + ' ' + esc(T('xp_word')) + '</b></div>' +
'<div class="go-rrow"><span>' + esc(T('go_arc_day')) + '</span><b>' + di.day + ' / ' + di.total + '</b></div>' +
'<div class="go-rrow"><span>' + esc(T('go_quests_done')) + '</span><b>' + done + '</b></div></div>';
}
function screenGameOver() {
if (goView === 'record') {
return '<div class="gamewrap"><div class="gamescreen gameover"><div class="center fadein">' +
'<div class="kicker">' + esc(T('go_final_record')) + '</div><div class="divider"></div></div>' +
gameOverRecord() +
'<div class="btnrow" style="max-width:440px;margin:22px auto 0"><button class="btn ghost" data-goback="1">' + esc(T('go_back')) + '</button></div></div></div>';
}
if (goView === 'newarc') {
return '<div class="gamewrap"><div class="gamescreen gameover"><div class="center fadein">' +
'<div class="kicker">' + esc(T('go_new_arc')) + '</div><div class="divider"></div>' +
'<p class="lead">' + esc(T('go_new_arc_note')) + '</p></div>' +
'<div class="btnrow" style="max-width:440px;margin:22px auto 0"><button class="btn ghost" data-goback="1">' + esc(T('go_back')) + '</button></div></div></div>';
}
return '<div class="gamewrap"><div class="gamescreen gameover cine">' +
'<div class="center fadein">' +
'<div class="go-brand">ARC01</div>' +
'<h1 class="title go-title">' + esc(T('go_title')) + '</h1>' +
'<div class="go-cryst">' + crystals(0) + '</div>' +
'<div class="go-ended">' + esc(T('go_ended')) + '</div>' +
'<p class="go-quote">“' + esc(T('go_quote')) + '”</p>' +
'</div>' +
gameOverRecord() +
'<p class="go-remains"><b>' + esc(T('go_remains_h')) + '</b><br>' + esc(T('go_remains_b')) + '</p>' +
'<div class="btnrow go-cta"><button class="btn" data-gonewarc="1">' + esc(T('go_new_arc')) + '</button>' +
'<button class="btn ghost" data-gorecord="1">' + esc(T('go_view_record')) + '</button></div>' +
'</div></div>';
}
function renderGame() {
ensureGame();
if (!state.game.introDone) return renderGameIntro();
if (state.arcStatus === 'failed') return screenGameOver();
if (state.game.pending && !ciSel) return renderPending();
var tab = state.game.tab || 'today';
if (tab === 'calendar') return screenGameCalendar();
if (tab === 'journal') return screenJournal();
if (tab === 'progress') return screenProgress();
if (tab === 'settings') return screenSettings();
if (window.ARC01Views && window.ARC01Views.can(tab)) return window.ARC01Views.render(tab, {   // ARC01 : écrans Arcs, Lieux, Parcours, Archétypes, Profil, Activités
state: state, T: T, esc: esc, GC: GC, levelInfo: levelInfo, getRankForLevel: getRankForLevel, rankLabel: rankLabel, rankOf: rankOf, rankTierIndex: rankTierIndex,
statPoints: statPoints, statLevelOf: statLevelOf, statProgress: statProgress, activeStats: activeStats, todayOccurrences: todayOccurrences, occState: occState,
occId: occId, occName: occName, occArea: occArea, goalDisplayName: goalDisplayName, saveCalEvent: saveCalEvent, growthXpFor: growthXpFor, calEvents: calEvents,
arcDayInfo: arcDayInfo, crystals: crystals, bottomNav: bottomNav, totalCompleted: totalCompleted });
return screenDashboard();
}
function screenPlaceholder(step) {
var ch = CHAPTERS[chapterIndex(step.chapter)];
return '<div class="center fadein"><div class="kicker">' + esc(T(ch.label)) + '</div>' +
'<h1 class="title">' + esc(T('soon_title')) + '</h1>' +
'<div class="subtitle">' + esc(T('soon_sub')) + '</div><div class="divider"></div>' +
'<p class="lead">' + esc(T('soon_body')) + '</p></div>' + navRow();
}
function renderScreen(step) {
if (step.id === 'landing') return screenLanding();
if (step.id === 'language') return screenLanguage();
if (step.id === 'howItWorks') return screenHowItWorks();
if (step.id === 'contract') return screenContract();
if (step.id === 'faith') return screenFaith();
if (step.id === 'character') return screenCharacter();
if (step.id === 'path') return screenPath();
if (step.id === 'guide') return screenGuide();
if (step.id === 'guideBriefing') return screenGuideBriefing();
if (step.id === 'guideIntro') return screenGuideIntro();
if (step.id === 'goalsIntro') return screenGoalsIntro();
if (step.id === 'areas') return screenAreas();
if (step.id === 'goalBuilder') return screenGoalBuilder();
if (step.id === 'guideBond') return screenGuideBond();
if (step.id === 'habits') return screenHabits();
if (step.id === 'buildSummary') return screenBuildSummary();
if (step.id === 'scheduleIntro') return screenScheduleIntro();
if (step.id === 'timeBlockExplain') return screenTimeBlockExplain();
if (step.id === 'scheduleGoals') return screenScheduleGoals();
if (step.id === 'arcCalendar') return screenArcCalendar();
if (step.id === 'scheduleFinal') return screenScheduleFinal();
return screenPlaceholder(step);
}
var taglineTimer = null, taglineIdx = 0;
function startTaglineCycle() {
stopTaglineCycle();
if (reducedMotion()) return;
taglineIdx = 0;
taglineTimer = setInterval(function () {
var els = document.querySelectorAll('.taglinecycle .tl');
if (!els.length) { stopTaglineCycle(); return; }
els[taglineIdx].classList.remove('on');
taglineIdx = (taglineIdx + 1) % els.length;
els[taglineIdx].classList.add('on');
}, 4200);
}
function stopTaglineCycle() { if (taglineTimer) { clearInterval(taglineTimer); taglineTimer = null; } }
function inGame() { return !!(state.onboarding && state.onboarding.complete); }
function render() {
document.documentElement.lang = state.lang || 'en';
var cr = document.getElementById('creator');
var st = document.getElementById('stepper');
if (inGame()) {
document.getElementById('corner').textContent = t('corner', state.lang || 'en');
document.getElementById('motto-l').textContent = t('motto_l', state.lang || 'en');
document.getElementById('motto-r').textContent = t('motto_r', state.lang || 'en');
if (cr) cr.hidden = true;
if (st) st.innerHTML = '';
var body = document.body; if (body && body.classList) { body.classList.add('gamemode'); body.classList.toggle('wa-reduce', !!(state.prefs && state.prefs.reducedMotion)); }
document.getElementById('screen').innerHTML = renderGame();
stopTaglineCycle();
persist();
return;
}
var body2 = document.body; if (body2 && body2.classList) body2.classList.remove('gamemode');
var step = stepObj();
var neutral = !!step.hero;
var lang = neutral ? 'en' : (state.lang || 'en');
document.getElementById('corner').textContent = t('corner', lang);
document.getElementById('motto-l').textContent = t('motto_l', lang);
document.getElementById('motto-r').textContent = t('motto_r', lang);
if (step.hero) { cr.hidden = false; cr.textContent = '\u00A9 ' + new Date().getFullYear() + ' ARC01 \u00B7 CREATED BY FENNEKFINANCE'; }
else cr.hidden = true;
if (st) st.innerHTML = step.hero ? '' : renderStepper(step.chapter);
document.getElementById('screen').innerHTML = renderScreen(step);
if (step.hero) startTaglineCycle(); else stopTaglineCycle();
persist();
}
document.addEventListener('click', function (e) {
var el = e.target.closest('[data-lang],[data-faithchoice],[data-fw],[data-appear],[data-pathdot],[data-pathstep],[data-guidedot],[data-guidestep],[data-ginext],[data-giback],[data-area],[data-gbarea],[data-gbintent],[data-gbfreq],[data-gbdur],[data-gbqty],[data-gbpray],[data-gbpraynext],[data-gbmcustom],[data-gbdeadline],[data-gbcustom],[data-gbedit],[data-gbconfirm],[data-gbimp],[data-gbsave],[data-gbadd],[data-gbback],[data-qtap],[data-qedit],[data-qdel],[data-qdelconfirm],[data-qclose],[data-fixassign],[data-habit],[data-habitgt],[data-habitrm],[data-habitadd],[data-scday],[data-scadd],[data-scback],[data-calview],[data-calnav],[data-calday],[data-occ],[data-adclose],[data-adedit],[data-adresched],[data-adskip],[data-addelete],[data-adsave],[data-gintro],[data-gtab],[data-ciopen],[data-ciclose],[data-ci],[data-cireason],[data-pending],[data-cfstay],[data-cfchange],[data-cfguide],[data-jdevtap],[data-jdev],[data-jmood],[data-jhmood],[data-jmoodedit],[data-jhmoodedit],[data-jpix],[data-jopen],[data-jback],[data-progstat],[data-progback],[data-progdevtap],[data-progdev],[data-addev],[data-evsel],[data-evclose],[data-evcat],[data-evstat],[data-evsave],[data-evedit],[data-evdel],[data-evcomplete],[data-evdone],[data-evdupe],[data-jtab],[data-henergy],[data-hmealadd],[data-hmealtype],[data-hmealprot],[data-hmealveg],[data-hmealdetails],[data-hmealsave],[data-hmealedit],[data-hmealdel],[data-hmealclose],[data-hidea],[data-hcare],[data-hcarecustom],[data-hcareunknown],[data-hcaresave],[data-hcaredel],[data-hcareclose],[data-hcareplan],[data-mkprofile],[data-mkreopen],[data-mktradeadd],[data-mktrade],[data-mktraded],[data-mkwhynot],[data-mkplan],[data-mkfeel],[data-mktradesave],[data-mktradedel],[data-mktradeclose],[data-mklearnadd],[data-mklearn],[data-mktopic],[data-mklearnsave],[data-mklearndel],[data-mklearnclose],[data-vbadd],[data-vberrorclose],[data-vbopen],[data-vbmove],[data-vbcaptionsave],[data-vbdel],[data-vbdelno],[data-vbdelyes],[data-vbclose],[data-togglemotion],[data-gorecord],[data-gonewarc],[data-goback],[data-nav],[data-action]');
if (!el) return;
if (el.dataset.gintro) {
ensureGame();
if (el.dataset.gintro === 'back') { state.game.introStep = Math.max(0, (state.game.introStep || 0) - 1); }
else if (el.dataset.gintro === 'next') { state.game.introStep = Math.min(4, (state.game.introStep || 0) + 1); }
else if (el.dataset.gintro === 'done') { state.game.introDone = true; state.game.tab = 'today'; }
persist(); render(); try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {} return;
}
if (el.dataset.gtab) { ensureGame(); state.game.tab = el.dataset.gtab; state.game.journalView = 'main'; calSel = null; adResched = false; ciSel = null; ciView = null; jPix = null; jMoodEdit = false; jDevTaps = 0; jProgStat = null; progDevTaps = 0; calEvSel = null; calEvView = null; calForm = null; jTab = 'reflection'; hMealForm = null; hCareForm = null; hIdeaFilter = 'all'; hPlannedFor = null; if (el.dataset.gtab === 'calendar') { calView = 'day'; calAnchor = clampArc(Schedules.todayISO()); } persist(); render(); try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {} return; }
if (el.dataset.addev != null) { calForm = { category: null, title: '', date: clampArc(calAnchor || Schedules.todayISO()), startTime: '09:00', endTime: '10:00', allDay: false, notes: '', statId: null, isImportant: false }; calEvView = 'form'; calEvSel = null; render(); return; }
if (el.dataset.evsel) { calEvSel = el.dataset.evsel; calEvView = 'detail'; render(); return; }
if (el.dataset.evclose != null) { calEvSel = null; calEvView = null; calForm = null; render(); return; }
if (el.dataset.evcat) { if (calForm) { syncEvForm(); calForm.category = el.dataset.evcat; calForm.statId = catNeedsPick(calForm.category) ? projectStats()[0] : autoStatForCat(calForm.category); } render(); return; }
if (el.dataset.evstat) { if (calForm) calForm.statId = el.dataset.evstat; render(); return; }
if (el.dataset.evsave != null) {
if (calForm) { syncEvForm(); saveCalEvent(calForm); }
calEvSel = null; calEvView = null; calForm = null; render(); return;
}
if (el.dataset.evedit) { var ee = calEventById(el.dataset.evedit); if (ee) { calForm = { id: ee.id, category: ee.category || (ee.type === 'growth' ? 'project' : 'errand'), title: ee.title, date: ee.date, startTime: ee.startTime, endTime: ee.endTime, allDay: ee.allDay, notes: ee.notes, statId: ee.statId || (activeStats()[1] || activeStats()[0]).id, isImportant: !!ee.isImportant }; calEvView = 'form'; } render(); return; }
if (el.dataset.evdel) { deleteCalEvent(el.dataset.evdel); calEvSel = null; calEvView = null; render(); return; }
if (el.dataset.evcomplete) { calEvSel = el.dataset.evcomplete; calEvView = 'complete'; render(); return; }
if (el.dataset.evdone === 'no') { if (calEvSel) markGrowthNotDone(calEvSel); calEvSel = null; calEvView = null; render(); return; }
if (el.dataset.evdone === 'yes') {
var evx = calEventById(calEvSel);
if (evx && overlappingCompletedQuest(evx)) { calEvView = 'dupe'; render(); return; }
if (calEvSel) completeGrowth(calEvSel); calEvView = 'reward'; render(); return;
}
if (el.dataset.evdupe === 'yes') { if (calEvSel) linkGrowthToQuest(calEvSel); calEvSel = null; calEvView = null; render(); return; }
if (el.dataset.evdupe === 'no') { if (calEvSel) completeGrowth(calEvSel); calEvView = 'reward'; render(); return; }
if (el.dataset.progstat) { jProgStat = el.dataset.progstat; render(); try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {} return; }
if (el.dataset.progback != null) { jProgStat = null; render(); return; }
if (el.dataset.progdevtap != null) { progDevTaps++; if (progDevTaps >= 5) { progDevOpen = !progDevOpen; progDevTaps = 0; render(); } return; }
if (el.dataset.progdev != null) {
ensureGame();
if (el.dataset.progdev === 'xp25') { state.progress.xp = (state.progress.xp || 0) + 25; }
else { state.progress.xp = xpForLevel(+el.dataset.progdev); }
applyProgression(); state.progress.rankSeen = state.progress.rank; state.game.pending = null;
persist(); render(); return;
}
if (el.dataset.jdevtap != null) { jDevTaps++; if (jDevTaps >= 5) { jDevOpen = !jDevOpen; jDevTaps = 0; render(); } return; }
if (el.dataset.jdev != null) { var dv = +el.dataset.jdev; state.journalDevDay = dv > 0 ? dv : null; jPix = null; jMoodEdit = false; persist(); render(); return; }
if (el.dataset.jmood) { var e1 = jEnsure(jDate(), jArcDay()); e1.mood = el.dataset.jmood; e1.updatedAt = Date.now(); jMoodEdit = false; persist(); render(); return; }
if (el.dataset.jhmood) { var hd = state.game.journalView; var e2 = jEnsure(hd, arcDayForDate(hd)); e2.mood = el.dataset.jhmood; e2.updatedAt = Date.now(); jMoodEdit = false; persist(); render(); return; }
if (el.dataset.jmoodedit != null || el.dataset.jhmoodedit != null) { jMoodEdit = !jMoodEdit; render(); return; }
if (el.dataset.jpix) { jPix = (jPix === el.dataset.jpix ? null : el.dataset.jpix); render(); return; }
if (el.dataset.jopen) { ensureGame(); state.game.journalView = el.dataset.jopen; jPix = null; jMoodEdit = false; persist(); render(); try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {} return; }
if (el.dataset.jback != null) { ensureGame(); state.game.journalView = 'main'; jMoodEdit = false; persist(); render(); return; }
if (el.dataset.jtab) { jTab = el.dataset.jtab; jMoodEdit = false; jPix = null; hMealForm = null; hCareForm = null; hPlannedFor = null; mkView = null; mkForm = null; mkLearnForm = null; mkReaction = null; vbSel = null; vbConfirmDel = false; vbError = null; render(); try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {} return; }
if (el.dataset.henergy) { var hdy = hDay(hToday()); hdy.energy = (hdy.energy === el.dataset.henergy ? null : el.dataset.henergy); hdy.updatedAt = Date.now(); persist(); render(); return; }
if (el.dataset.hmealadd != null) { hMealForm = { id: null, type: 'breakfast', name: '', hasProtein: false, hasVeg: false, detailed: false, calories: null, protein: null, carbs: null, fat: null }; render(); return; }
if (el.dataset.hmealtype) { if (hMealForm) { syncMealForm(); hMealForm.type = el.dataset.hmealtype; } render(); return; }
if (el.dataset.hmealprot != null) { if (hMealForm) { syncMealForm(); hMealForm.hasProtein = !hMealForm.hasProtein; } render(); return; }
if (el.dataset.hmealveg != null) { if (hMealForm) { syncMealForm(); hMealForm.hasVeg = !hMealForm.hasVeg; } render(); return; }
if (el.dataset.hmealdetails != null) { if (hMealForm) { syncMealForm(); hMealForm.detailed = !hMealForm.detailed; } render(); return; }
if (el.dataset.hmealsave != null) { if (hMealForm) { syncMealForm(); if (hMealForm.name && hMealForm.name.trim()) { saveMeal(hMealForm); hMealForm = null; } } render(); return; }
if (el.dataset.hmealedit) { var mm = healthState().meals.filter(function (x) { return x.id === el.dataset.hmealedit; })[0]; if (mm) hMealForm = { id: mm.id, type: mm.type, name: mm.name, hasProtein: !!mm.hasProtein, hasVeg: !!mm.hasVeg, detailed: (mm.calories != null || mm.protein != null || mm.carbs != null || mm.fat != null), calories: mm.calories, protein: mm.protein, carbs: mm.carbs, fat: mm.fat }; render(); return; }
if (el.dataset.hmealdel) { var hh = healthState(); hh.meals = hh.meals.filter(function (x) { return x.id !== el.dataset.hmealdel; }); persist(); render(); return; }
if (el.dataset.hmealclose != null) { hMealForm = null; render(); return; }
if (el.dataset.hidea) { hIdeaFilter = el.dataset.hidea; render(); return; }
if (el.dataset.hcarecustom != null) { hCareForm = { id: null, type: 'custom', customName: '', lastVisit: '', lastUnknown: false, nextAppt: '', reminder: '', note: '' }; render(); return; }
if (el.dataset.hcare) { hCareForm = careFormFor(el.dataset.hcare); render(); return; }
if (el.dataset.hcareunknown != null) { if (hCareForm) { syncCareForm(); hCareForm.lastUnknown = !hCareForm.lastUnknown; if (hCareForm.lastUnknown) hCareForm.lastVisit = ''; } render(); return; }
if (el.dataset.hcaresave != null) { if (hCareForm) { syncCareForm(); saveCare(hCareForm); } hCareForm = null; render(); return; }
if (el.dataset.hcaredel) { var hc = healthState(); hc.care = hc.care.filter(function (x) { return x.id !== el.dataset.hcaredel; }); persist(); render(); return; }
if (el.dataset.hcareclose != null) { hCareForm = null; render(); return; }
if (el.dataset.hcareplan) { planCareVisit(el.dataset.hcareplan); render(); return; }
if (el.dataset.mkprofile) { var mm = marketsState(); mm.profile = el.dataset.mkprofile; mkView = null; mkForm = null; mkReaction = null; if (mm.profile === 'none') jTab = 'reflection'; persist(); render(); return; }
if (el.dataset.mkreopen != null) { jTab = 'markets'; mkView = 'setup'; mkReaction = null; render(); return; }
if (el.dataset.mktradeadd != null) { var ex = marketsState().tradingEntries.filter(function (e) { return e.date === jDate(); })[0]; mkForm = ex ? Object.assign({}, ex, { traded: ex.traded ? 'yes' : 'no' }) : { id: null, date: jDate(), traded: null, noTradeReason: null, followedPlan: null, emotionalState: null, numberOfTrades: null, pnlPercent: null, didWell: '', brokeDown: '', lesson: '', nextSessionRule: '' }; mkView = 'trade'; mkReaction = null; render(); return; }
if (el.dataset.mktrade) { var te = marketsState().tradingEntries.filter(function (e) { return e.id === el.dataset.mktrade; })[0]; if (te) { mkForm = Object.assign({}, te, { traded: te.traded ? 'yes' : 'no' }); mkView = 'trade'; mkReaction = null; render(); } return; }
if (el.dataset.mktraded) { if (mkForm) { syncMkForm(); mkForm.traded = el.dataset.mktraded; } render(); return; }
if (el.dataset.mkwhynot) { if (mkForm) { syncMkForm(); mkForm.noTradeReason = el.dataset.mkwhynot; } render(); return; }
if (el.dataset.mkplan) { if (mkForm) { syncMkForm(); mkForm.followedPlan = el.dataset.mkplan; } render(); return; }
if (el.dataset.mkfeel) { if (mkForm) { syncMkForm(); mkForm.emotionalState = (mkForm.emotionalState === el.dataset.mkfeel ? null : el.dataset.mkfeel); } render(); return; }
if (el.dataset.mktradesave != null) { if (mkForm && mkForm.traded) { syncMkForm(); var snap = Object.assign({}, mkForm); saveTradeEntry(mkForm); mkReaction = mkTraderReaction({ traded: snap.traded === 'yes', followedPlan: snap.followedPlan, pnlPercent: mkNum(snap.pnlPercent, false) }); mkForm = null; mkView = null; } render(); return; }
if (el.dataset.mktradedel) { var mt = marketsState(); mt.tradingEntries = mt.tradingEntries.filter(function (e) { return e.id !== el.dataset.mktradedel; }); mkForm = null; mkView = null; persist(); render(); return; }
if (el.dataset.mktradeclose != null) { mkForm = null; mkView = null; render(); return; }
if (el.dataset.mklearnadd != null) { mkLearnForm = { id: null, date: jDate(), topic: null, minutesStudied: null, learned: '', unclear: '', notes: '' }; mkView = 'learn'; mkReaction = null; render(); return; }
if (el.dataset.mklearn) { var le = marketsState().learningEntries.filter(function (e) { return e.id === el.dataset.mklearn; })[0]; if (le) { mkLearnForm = Object.assign({}, le); mkView = 'learn'; mkReaction = null; render(); } return; }
if (el.dataset.mktopic) { if (mkLearnForm) { syncMkLearn(); mkLearnForm.topic = el.dataset.mktopic; } render(); return; }
if (el.dataset.mklearnsave != null) { if (mkLearnForm && mkLearnForm.topic) { syncMkLearn(); saveLearnEntry(mkLearnForm); mkReaction = mkLearnReaction(); mkLearnForm = null; mkView = null; } render(); return; }
if (el.dataset.mklearndel) { var ml = marketsState(); ml.learningEntries = ml.learningEntries.filter(function (e) { return e.id !== el.dataset.mklearndel; }); mkLearnForm = null; mkView = null; persist(); render(); return; }
if (el.dataset.mklearnclose != null) { mkLearnForm = null; mkView = null; render(); return; }
if (el.dataset.vbadd != null) { vbPickAndAdd(); return; }
if (el.dataset.vberrorclose != null) { vbError = null; render(); return; }
if (el.dataset.vbopen) { vbSel = el.dataset.vbopen; vbConfirmDel = false; render(); return; }
if (el.dataset.vbmove) { var mp = el.dataset.vbmove.split('|'); visionMove(mp[0], mp[1]); render(); return; }
if (el.dataset.vbcaptionsave) { var cEl = document.getElementById('vb-caption'); visionSetCaption(el.dataset.vbcaptionsave, cEl ? cEl.value : ''); vbSel = null; vbConfirmDel = false; render(); return; }
if (el.dataset.vbdel != null) { vbConfirmDel = true; render(); return; }
if (el.dataset.vbdelno != null) { vbConfirmDel = false; render(); return; }
if (el.dataset.vbdelyes) { visionDelete(el.dataset.vbdelyes); vbSel = null; vbConfirmDel = false; render(); return; }
if (el.dataset.vbclose != null) { vbSel = null; vbConfirmDel = false; render(); return; }
if (el.dataset.ciopen) { ciSel = el.dataset.ciopen; ciView = 'ask'; ciReason = null; render(); return; }
if (el.dataset.ciclose != null) { ciSel = null; ciView = null; ciReason = null; render(); return; }
if (el.dataset.ci === 'yes') { if (ciSel) completeOccurrence(ciSel); ciView = 'result'; render(); return; }
if (el.dataset.ci === 'no') { ciView = 'reasons'; render(); return; }
if (el.dataset.cireason) {
ciReason = REASON_CAT[el.dataset.cireason] ? el.dataset.cireason : 'other';
if (ciSel) { missOccurrence(ciSel, ciReason); if (ciReason === 'voluntary') onVoluntaryMiss(); }
ciView = 'missresult'; render(); return;
}
if (el.dataset.gorecord != null) { goView = 'record'; render(); return; }
if (el.dataset.gonewarc != null) { goView = 'newarc'; render(); return; }
if (el.dataset.goback != null) { goView = 'main'; render(); return; }
if (el.dataset.pending === 'continue') { ensureGame(); state.game.pending = null; persist(); render(); return; }
if (el.dataset.pending === 'toconflict') { ensureGame(); state.game.pending = { type: 'conflict', strike: (state.game.pending && state.game.pending.strike) || (state.progress.guideStrikes || 1) }; persist(); render(); return; }
if (el.dataset.cfstay != null) { ensureGame(); state.game.pending = null; persist(); render(); return; }
if (el.dataset.cfchange != null) { ensureGame(); state.game.pending = { type: 'conflict_pick' }; persist(); render(); return; }
if (el.dataset.cfguide) { changeGuide(el.dataset.cfguide); ensureGame(); state.game.pending = null; persist(); render(); return; }
if (el.dataset.lang) {
state.lang = el.dataset.lang; persist(); render(); return;
}
if (el.dataset.togglemotion != null) {
if (!state.prefs) state.prefs = { reducedMotion: false };
state.prefs.reducedMotion = !state.prefs.reducedMotion; persist(); render(); return;
}
if (el.dataset.faithchoice) {
if (!state.faith) state.faith = { enabled: null, framework: null };
if (el.dataset.faithchoice === 'no') { state.faith.enabled = false; state.faith.framework = null; }
else { state.faith.enabled = true; }
persist(); render(); return;
}
if (el.dataset.fw) {
if (!state.faith) state.faith = { enabled: true, framework: null };
state.faith.enabled = true; state.faith.framework = el.dataset.fw;
persist(); render(); return;
}
if (el.dataset.appear) {
if (!state.character) state.character = { appearance: null, path: null, rank: 'E', characterAsset: null, characterEvolution: null };
state.character.appearance = el.dataset.appear; persist(); render(); return;
}
if (el.dataset.pathdot) { pathPreview = el.dataset.pathdot; render(); return; }
if (el.dataset.pathstep != null) {
var order = window.PATH_ORDER, cur = order.indexOf(pathPreview || order[0]);
pathPreview = order[(cur + (+el.dataset.pathstep) + order.length) % order.length]; render(); return;
}
if (el.dataset.guidedot) { guidePreview = el.dataset.guidedot; render(); return; }
if (el.dataset.guidestep != null) {
var go2 = window.GUIDE_ORDER, cg = go2.indexOf(guidePreview || go2[0]);
guidePreview = go2[(cg + (+el.dataset.guidestep) + go2.length) % go2.length]; render(); return;
}
if (el.dataset.ginext != null) {
giStep++;
if (giStep >= giBeats().length - 1 && state.guide) { state.guide.introSeen = true; persist(); }
render(); return;
}
if (el.dataset.giback != null) {
if (giStep > 0) { giStep--; render(); } else { go(-1); }
return;
}
if (el.dataset.area) {
if (!state.arcAreas) state.arcAreas = [];
var ix = state.arcAreas.indexOf(el.dataset.area);
if (ix >= 0) state.arcAreas.splice(ix, 1); else state.arcAreas.push(el.dataset.area);
persist(); render(); return;
}
if (el.dataset.gbarea) { gb.areaId = el.dataset.gbarea; gb.phase = 'intention'; render(); return; }
if (el.dataset.gbintent) {
var it = window.intentionsFor(gb.areaId, state.faith).filter(function (o) { return o.id === el.dataset.gbintent; })[0];
gb.intentionId = it.id; gb.intention = it; gb.unit = it.unit || null; gb.period = it.period || 'week';
gb.trackingType = it.trackingType; gb.asks = asksFor(it); gb.mIdx = 0; gb.mCustom = false;
gb.name = it.nameKey ? T(it.nameKey) : '';
gb.phase = gb.asks.length ? 'measure' : 'forged';
if (gb.phase === 'forged' && !gb.name) gb.name = T('g_custom');
render(); return;
}
function gbAdvance() {
gb.mCustom = false; gb.mIdx++;
if (gb.mIdx >= gb.asks.length) { gb.phase = 'forged'; }
render();
}
if (el.dataset.gbfreq != null) { if (el.dataset.gbfreq === '__custom') { gb.mCustom = true; render(); } else { gb.freq = el.dataset.gbfreq; gbAdvance(); } return; }
if (el.dataset.gbdur != null) { if (el.dataset.gbdur === '__custom') { gb.mCustom = true; render(); } else { gb.duration = el.dataset.gbdur; gbAdvance(); } return; }
if (el.dataset.gbqty != null) { if (el.dataset.gbqty === '__custom') { gb.mCustom = true; render(); } else { gb.qty = el.dataset.gbqty; gbAdvance(); } return; }
if (el.dataset.gbpray) { var pk0 = el.dataset.gbpray; gb.prayers = gb.prayers || []; var pi0 = gb.prayers.indexOf(pk0); if (pi0 >= 0) gb.prayers.splice(pi0, 1); else gb.prayers.push(pk0); render(); return; }
if (el.dataset.gbpraynext != null) { if (gb.prayers && gb.prayers.length) gbAdvance(); return; }
if (el.dataset.gbmcustom != null) {
var inp = document.getElementById('gb-mcustom'); var v = inp ? inp.value.trim() : '';
if (!v) return; var k = gb.asks[gb.mIdx];
if (k === 'frequency') gb.freq = v; else if (k === 'duration') gb.duration = v; else if (k === 'quantity') gb.qty = v;
gbAdvance(); return;
}
if (el.dataset.gbdeadline != null) { var d = document.getElementById('gb-deadline'); if (d) gb.deadline = d.value; gbAdvance(); return; }
if (el.dataset.gbcustom != null) { var c = document.getElementById('gb-custom'); gb.customText = c ? c.value.trim() : ''; gb.name = gb.customText; gbAdvance(); return; }
if (el.dataset.gbedit != null) { gb.phase = gb.asks.length ? 'measure' : 'intention'; gb.mIdx = 0; render(); return; }
if (el.dataset.gbconfirm != null) {
var nm = document.getElementById('gb-goalname'); if (nm && nm.value.trim()) gb.name = nm.value.trim();
gb.phase = 'important'; render(); return;
}
if (el.dataset.gbimp != null) { gb.isImportant = el.dataset.gbimp === '1'; render(); return; }
if (el.dataset.gbsave != null) {
if (!state.goals) state.goals = [];
var isCustom = gb.intention && gb.intention.descMode === 'custom';
var isPrayers = gb.intention && gb.intention.descMode === 'prayers';
var defName = (gb.intention && gb.intention.nameKey) ? T(gb.intention.nameKey) : '';
var custom = isCustom ? (gb.customText || gb.name) : (gb.name && gb.name !== defName ? gb.name : '');
var prayerSel = isPrayers ? (gb.prayers || []).slice().sort(function (a, b) { return window.PRAYERS_ORDER.indexOf(a) - window.PRAYERS_ORDER.indexOf(b); }) : null;
var fields = {
areaId: gb.areaId, templateId: (gb.intentionId || 'custom'),
nameKey: isCustom ? '' : ((gb.intention && gb.intention.nameKey) || ''),
customName: custom,
trackingType: gb.trackingType,
targetValue: isPrayers ? prayerSel.length : (gb.qty != null ? gb.qty : (gb.freq != null ? gb.freq : null)),
unit: gb.unit, period: gb.period, frequency: gb.freq, duration: gb.duration, deadline: gb.deadline,
isImportant: gb.isImportant
};
if (isPrayers) fields.prayers = prayerSel;
if (gb.editingId) {
state.goals = (state.goals || []).map(function (g) { return g.id === gb.editingId ? Object.assign({}, g, fields) : g; });
} else {
fields.id = 'g_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
fields.status = 'active'; fields.abandonReason = null; fields.abandonedAt = null;
fields.createdAt = Date.now();
state.goals.push(fields);
}
persist(); gb = gbFresh(); gb.phase = 'added'; render(); return;
}
if (el.dataset.gbadd != null) { gb = gbFresh(); render(); return; }
if (el.dataset.qtap) { qSel = el.dataset.qtap; qDel = null; render(); return; }
if (el.dataset.qclose != null) { qSel = null; qDel = null; render(); return; }
if (el.dataset.qdel) { qDel = el.dataset.qdel; qSel = null; render(); return; }
if (el.dataset.qdelconfirm) {
var did = el.dataset.qdelconfirm;
state.goals = (state.goals || []).filter(function (g) { return g.id !== did; });
state.schedules = (state.schedules || []).filter(function (s) { return s.goalId !== did; });
persist(); qDel = null; qSel = null; render(); return;
}
if (el.dataset.fixassign) {
var fid = el.dataset.fixassign, fs = (state.schedules || []).filter(function (s) { return s.id === fid; })[0];
var st1 = document.getElementById('fix-start-' + fid), en1 = document.getElementById('fix-end-' + fid);
if (fs) {
fs.anytime = false; fs.startTime = st1 ? st1.value : (fs.prayerKey ? '06:00' : '18:00');
fs.endTime = fs.prayerKey ? null : (en1 ? en1.value : '19:00');
persist(); render();
}
return;
}
if (el.dataset.qedit) {
var ge = goalById(el.dataset.qedit); if (!ge) { qSel = null; render(); return; }
gb = gbFresh();
gb.areaId = ge.areaId; gb.intentionId = ge.templateId; gb.intention = lookupIntention(ge.areaId, ge.templateId);
gb.unit = ge.unit; gb.period = ge.period; gb.trackingType = ge.trackingType;
gb.freq = ge.frequency; gb.duration = ge.duration; gb.qty = ge.targetValue; gb.deadline = ge.deadline;
gb.prayers = ge.prayers ? ge.prayers.slice() : [];
gb.isImportant = ge.isImportant; gb.editingId = ge.id;
gb.name = goalDisplayName(ge);
if (ge.templateId === 'custom') gb.customText = ge.customName || '';
gb.intention = gb.intention || { descMode: 'custom', nameKey: '' };
gb.asks = asksFor(gb.intention); gb.mIdx = 0;
gb.phase = gb.asks.length ? 'measure' : 'forged';
qSel = null; render(); return;
}
if (el.dataset.gbback != null) {
if (gb.phase === 'intention') { gb.phase = 'pick'; }
else if (gb.phase === 'measure') { if (gb.mCustom) { gb.mCustom = false; } else if (gb.mIdx > 0) { gb.mIdx--; } else { gb.phase = 'intention'; } }
else if (gb.phase === 'forged') { gb.phase = gb.asks.length ? 'measure' : 'intention'; gb.mIdx = Math.max(0, gb.asks.length - 1); }
else if (gb.phase === 'important') { gb.phase = 'forged'; }
else { go(-1); return; }
render(); return;
}
if (el.dataset.habit) {
if (!state.habits) state.habits = [];
var hid = el.dataset.habit, exist = state.habits.filter(function (h) { return h.id === hid; })[0];
if (exist) state.habits = state.habits.filter(function (h) { return h.id !== hid; });
else {
var meta = window.HABITS[hid];
state.habits.push({ id: hid, name: T(meta.labelKey), category: 'preset', goalType: 'reduce',
trackingType: 'yesno', integrityExempt: !!meta.integrityExempt, active: true, createdAt: Date.now() });
}
persist(); render(); return;
}
if (el.dataset.habitgt) {
var parts = el.dataset.habitgt.split(':'), hh = (state.habits || []).filter(function (h) { return h.id === parts[0]; })[0];
if (hh) { hh.goalType = parts[1]; persist(); render(); } return;
}
if (el.dataset.habitrm) { state.habits = (state.habits || []).filter(function (h) { return h.id !== el.dataset.habitrm; }); persist(); render(); return; }
if (el.dataset.habitadd) {
var kind = el.dataset.habitadd, inpId = kind === 'faith' ? 'habit-faith' : 'habit-custom';
var inp = document.getElementById(inpId), v = inp ? inp.value.trim() : '';
if (!v) return;
if (!state.habits) state.habits = [];
state.habits.push({ id: 'h_' + Date.now(), name: v, category: kind, goalType: 'stop',
trackingType: 'yesno', integrityExempt: false, active: true, createdAt: Date.now() });
persist(); render(); return;
}
if (el.dataset.scday != null) {
var dw = +el.dataset.scday, g0 = (state.goals || [])[gsIdx], dr = ensureDraft(g0, gsIdx);
var pos = dr.days.indexOf(dw); if (pos >= 0) dr.days.splice(pos, 1); else dr.days.push(dw);
render(); return;
}
if (el.dataset.scadd != null) {
var goal = (state.goals || [])[gsIdx], dr2 = ensureDraft(goal, gsIdx);
if (dr2.prayer) {
if (!state.schedules) state.schedules = [];
state.schedules = state.schedules.filter(function (s) { return s.goalId !== goal.id; });
dr2.prayerKeys.forEach(function (pk) {
var tm = dr2.prayerTimes[pk] || '';
state.schedules.push({ id: 's_' + Date.now() + '_' + pk, goalId: goal.id, prayerKey: pk,
recurrenceType: 'weekly', daysOfWeek: [1, 2, 3, 4, 5, 6, 0],
startTime: tm || null, endTime: null, anytime: !tm,
startDate: arcStartISO(), endDate: arcEndISO(), active: true, exceptions: {} });
});
persist(); gsDraft = null; gsIdx++;
if (gsIdx >= (state.goals || []).length) { go(1); } else { render(); }
return;
}
var sc = { id: dr2.editing || ('s_' + Date.now()), goalId: goal.id, recurrenceType: dr2.rec,
daysOfWeek: dr2.rec === 'once' ? [] : dr2.days.slice(), startTime: dr2.anytime ? null : dr2.start,
endTime: dr2.anytime ? null : dr2.end, anytime: !!dr2.anytime,
startDate: dr2.rec === 'once' ? dr2.date : arcStartISO(), endDate: dr2.rec === 'once' ? dr2.date : arcEndISO(),
active: true, exceptions: {} };
if (!state.schedules) state.schedules = [];
state.schedules = state.schedules.filter(function (s) { return s.goalId !== goal.id; });
state.schedules.push(sc); persist();
gsDraft = null; gsIdx++;
if (gsIdx >= (state.goals || []).length) { go(1); } else { render(); }
return;
}
if (el.dataset.scback != null) { if (gsIdx > 0) { gsIdx--; gsDraft = null; render(); } else { go(-1); } return; }
if (el.dataset.calview) { calView = el.dataset.calview; calAnchor = null; calDay = null; render(); return; }
if (el.dataset.calnav != null) {
var step = +el.dataset.calnav;
if (calView === 'day') calAnchor = clampArc(Schedules.iso(Schedules.addDays(Schedules.parse(calAnchor), step)));
else if (calView === 'week') calAnchor = Schedules.iso(Schedules.addDays(Schedules.parse(calAnchor), step * 7));
else { var d = Schedules.parse(calAnchor); calAnchor = Schedules.iso(new Date(d.getFullYear(), d.getMonth() + step, 1)); calDay = null; }
render(); return;
}
if (el.dataset.calday) { calDay = (calDay === el.dataset.calday ? null : el.dataset.calday); render(); return; }
if (el.dataset.occ) { calSel = el.dataset.occ; adResched = false; render(); return; }
if (el.dataset.adclose != null) { calSel = null; adResched = false; render(); return; }
if (el.dataset.adskip != null) {
var p = calSel.split('|'), s2 = (state.schedules || []).filter(function (s) { return s.id === p[0]; })[0];
if (s2) { s2.exceptions = s2.exceptions || {}; s2.exceptions[p[1]] = { status: 'skipped' }; persist(); }
calSel = null; render(); return;
}
if (el.dataset.addelete != null) {
var p2 = calSel.split('|'); state.schedules = (state.schedules || []).filter(function (s) { return s.id !== p2[0]; });
persist(); calSel = null; render(); return;
}
if (el.dataset.adresched != null) { adResched = !adResched; render(); return; }
if (el.dataset.adsave != null) {
var p3 = calSel.split('|'), s3 = (state.schedules || []).filter(function (s) { return s.id === p3[0]; })[0];
var nd = document.getElementById('ad-date'), ns = document.getElementById('ad-start'), ne = document.getElementById('ad-end');
if (s3) { s3.exceptions = s3.exceptions || {}; s3.exceptions[p3[1]] = { status: 'rescheduled', date: nd ? nd.value : p3[1], startTime: ns ? ns.value : s3.startTime, endTime: ne ? ne.value : s3.endTime }; persist(); }
calSel = null; adResched = false; render(); return;
}
if (el.dataset.adedit != null) {
var p4 = calSel.split('|'), s4 = (state.schedules || []).filter(function (s) { return s.id === p4[0]; })[0];
if (s4) { var gi = (state.goals || []).map(function (g) { return g.id; }).indexOf(s4.goalId); if (gi >= 0) { gsIdx = gi; gsDraft = null; calSel = null; state.onboarding.step = STEPS.map(function (s) { return s.id; }).indexOf('scheduleGoals'); persist(); render(); return; } }
calSel = null; render(); return;
}
if (el.dataset.nav != null) { go(+el.dataset.nav); return; }
var a = el.dataset.action;
if (a === 'knowtb') { go(2); return; }
if (a === 'whattb') { go(1); return; }
if (a === 'gottb') { go(1); return; }
if (a === 'sign') { doSign(); return; }
if (a === 'claim') {
if (!state.character) state.character = { appearance: null, path: null, rank: 'E', characterAsset: null, characterEvolution: null };
state.character.path = pathPreview; persist(); render(); return;
}
if (a === 'chooseguide') {
if (!state.guide) state.guide = { id: null, briefedAt: null };
state.guide.id = guidePreview; state.guide.briefedAt = Date.now(); persist();
go(1); return;
}
if (a === 'enterarc') {
ensureGame();
state.onboarding.complete = true;
if (!state.arcStartedAt) state.arcStartedAt = Date.now();
if (!state.game.introDone) state.game.introStep = 0;
persist(); render(); try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {} return;
}
if (a === 'begin') { state.onboarding.step = 1; persist(); render(); }
else if (a === 'continue') { state.onboarding.step = (state.onboarding.resume || 1); persist(); render(); }
else if (a === 'back-landing') { state.onboarding.step = 0; persist(); render(); }
});
document.addEventListener('keydown', function (e) {
if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
var el = e.target.closest('[data-lang],[data-faithchoice],[data-fw],[data-appear],[data-pathdot],[data-guidedot],[data-area],[data-habit]'); if (!el) return;
e.preventDefault(); el.click();
});
document.addEventListener('input', function (e) {
if (e.target.id === 'ct-name') { ensureContract(); state.contract.name = e.target.value; persist(); updateSign(); }
else if (e.target.id === 'gb-custom') { if (gb) gb.customText = e.target.value; var b = document.getElementById('gb-customnext'); if (b) b.disabled = !e.target.value.trim(); }
else if (e.target.id === 'gb-goalname') { if (gb) gb.name = e.target.value; }
else if (e.target.id === 'gb-mcustom' && gb) { gb._mval = e.target.value; }
else if ((e.target.id === 'ev-title' || e.target.id === 'ev-date' || e.target.id === 'ev-notes') && calForm) {
if (e.target.id === 'ev-title') calForm.title = e.target.value;
else if (e.target.id === 'ev-date') calForm.date = e.target.value;
else calForm.notes = e.target.value;
var sb = document.querySelector && document.querySelector('[data-evsave]');
if (sb) { sb.disabled = !(calForm.title && calForm.date && calForm.category); }
}
else if (e.target.id === 'h-mealname' && hMealForm) { hMealForm.name = e.target.value; var msb = document.querySelector && document.querySelector('[data-hmealsave]'); if (msb) msb.disabled = !e.target.value.trim(); }
else if ((e.target.id === 'h-cal' || e.target.id === 'h-prot' || e.target.id === 'h-carb' || e.target.id === 'h-fat') && hMealForm) { syncMealForm(); }
else if (e.target.id === 'h-carename' && hCareForm) { hCareForm.customName = e.target.value; }
else if (e.target.id === 'h-carenote' && hCareForm) { hCareForm.note = e.target.value; }
else if (e.target.id && e.target.id.indexOf('mk-') === 0) { syncMkForm(); syncMkLearn(); }
else if (e.target.dataset && (e.target.dataset.jfield || e.target.dataset.jfree)) {
var dt = e.target.dataset.jdate; if (!dt) return;
var en = jEnsure(dt, arcDayForDate(dt));
if (e.target.dataset.jfree) en.freeThoughts = e.target.value;
else { en.reflection[e.target.dataset.jfield] = e.target.value; }
en.updatedAt = Date.now();
clearTimeout(jSaveTimer);
jSaveTimer = setTimeout(function () {
persist();
var s = document.getElementById('j-autosave'); if (s) { s.textContent = T('j_saved'); }
}, 400);
}
});
document.addEventListener('change', function (e) {
var el = e.target;
if (el.id === 'ct-start') {
ensureContract();
var v = el.value;
if (WinterArc.isValidStart(v)) {
state.contract.startDate = v;
state.contract.endDate = WinterArc.endDateFor(v);
persist();
var ee = document.getElementById('ct-end'); if (ee) ee.textContent = WinterArc.formatDate(state.contract.endDate, state.lang || 'en');
var dd = document.getElementById('ct-days'); if (dd) dd.textContent = WinterArc.daysUntilEnd(state.contract.startDate);
} else { el.value = state.contract.startDate; }
updateSign();
} else if (el.id === 'ct-check') {
ensureContract(); state.contract.accepted = !!el.checked; persist(); updateSign();
}
else if (el.id === 'sc-date' && gsDraft) { gsDraft.date = el.value; }
else if (el.id === 'sc-start' && gsDraft) { gsDraft.start = el.value; }
else if (el.id === 'sc-end' && gsDraft) { gsDraft.end = el.value; }
else if (el.id === 'sc-anytime' && gsDraft) { gsDraft.anytime = !!el.checked; render(); }
else if (el.dataset && el.dataset.praytime && gsDraft && gsDraft.prayer) { gsDraft.prayerTimes[el.dataset.praytime] = el.value; render(); }
else if (el.id === 'ev-allday' && calForm) { syncEvForm(); render(); }
else if ((el.id === 'ev-start' || el.id === 'ev-end') && calForm) { syncEvForm(); render(); }
else if (el.id === 'h-bed' || el.id === 'h-wake') { var dys = hDay(hToday()); if (el.id === 'h-bed') dys.bedtime = el.value; else dys.wakeTime = el.value; dys.sleepMin = effectiveSleepMin(dys); dys.updatedAt = Date.now(); persist(); render(); }
else if (el.id === 'h-sleepman') { var dym = hDay(hToday()); var hrs = parseFloat(el.value); dym.sleepManualMin = (isFinite(hrs) && hrs > 0) ? Math.round(hrs * 60) : null; dym.sleepMin = effectiveSleepMin(dym); dym.updatedAt = Date.now(); persist(); render(); }
else if (el.id === 'h-water') { var dyw = hDay(hToday()); dyw.water = hNum(el.value); dyw.updatedAt = Date.now(); persist(); render(); }
else if ((el.id === 'h-carelast' || el.id === 'h-carenext' || el.id === 'h-carerem') && hCareForm) { syncCareForm(); }
else if (el.id && el.id.indexOf('mk-') === 0) { syncMkForm(); syncMkLearn(); }
});
(function snow() {
var c = document.getElementById('snow'); if (!c) return;
if (window.ARC01 && window.ARC01.snow === false) return;   // ARC01 : neige réservée à l'événement Winter Arc
if (reducedMotion()) return;
var ctx = c.getContext('2d'); if (!ctx) return;
var w, h, flakes, dpr, raf, vis = true;
function mk() {
return { x: Math.random() * w, y: Math.random() * h, r: (Math.random() * 1.6 + .5) * dpr,
s: (Math.random() * .5 + .2) * dpr, d: Math.random() * Math.PI * 2, o: Math.random() * .4 + .2 };
}
function resize() {
dpr = Math.min(2, window.devicePixelRatio || 1);
w = c.width = window.innerWidth * dpr; h = c.height = window.innerHeight * dpr;
c.style.width = window.innerWidth + 'px'; c.style.height = window.innerHeight + 'px';
var n = Math.round(window.innerWidth / 16); flakes = [];
for (var i = 0; i < n; i++) flakes.push(mk());
}
function loop() {
ctx.clearRect(0, 0, w, h);
for (var i = 0; i < flakes.length; i++) {
var f = flakes[i];
f.y += f.s; f.x += Math.sin(f.d) * .3 * dpr; f.d += 0.005;
if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fillStyle = 'rgba(210,225,245,' + f.o + ')'; ctx.fill();
}
if (vis) raf = requestAnimationFrame(loop);
}
document.addEventListener('visibilitychange', function () {
vis = !document.hidden; if (vis) { cancelAnimationFrame(raf); loop(); }
});
window.addEventListener('resize', resize);
resize(); loop();
})();
window.ARC01App = { getState: function () { return state; }, persist: persist, render: render };   // ARC01 : accès contrôlé pour les modules
render();
})();
