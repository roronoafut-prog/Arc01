
window.WinterArc = (function () {
function pad(n) { return (n < 10 ? '0' : '') + n; }
function parse(iso) { var p = String(iso).split('-'); return new Date(+p[0], (+p[1]) - 1, +p[2]); }
function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function today() { return iso(new Date()); }
function currentYear() { return new Date().getFullYear(); }
function minStart() { return currentYear() + '-01-01'; }
function maxStart() { return today(); }
function arcYear(startISO) { return parseInt(String(startISO || today()).slice(0, 4), 10); }
function endDateFor(startISO) { return arcYear(startISO) + '-12-31'; }
function daysBetween(aISO, bISO) {
return Math.round((parse(bISO) - parse(aISO)) / 86400000);
}
function daysUntilEnd(startISO) { return Math.max(0, daysBetween(startISO, endDateFor(startISO))); }
function isFuture(startISO) { return String(startISO) > today(); }
function isValidStart(startISO) {
return !!startISO && startISO >= minStart() && startISO <= maxStart();
}
function formatDate(startISO, lang) {
try {
return new Intl.DateTimeFormat(lang || 'en', { day: 'numeric', month: 'long', year: 'numeric' }).format(parse(startISO));
} catch (e) { return String(startISO); }
}
return {
today: today, currentYear: currentYear, minStart: minStart, maxStart: maxStart,
arcYear: arcYear, endDateFor: endDateFor, daysBetween: daysBetween, daysUntilEnd: daysUntilEnd,
isFuture: isFuture, isValidStart: isValidStart, formatDate: formatDate
};
})();
