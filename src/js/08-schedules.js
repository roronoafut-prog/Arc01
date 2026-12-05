
window.WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];
window.DOW_KEYS = { 0: 'dow_sun', 1: 'dow_mon', 2: 'dow_tue', 3: 'dow_wed', 4: 'dow_thu', 5: 'dow_fri', 6: 'dow_sat' };
window.Schedules = (function () {
function pad(n) { return (n < 10 ? '0' : '') + n; }
function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function parse(s) { var p = String(s).split('-'); return new Date(+p[0], (+p[1]) - 1, +p[2]); }
function addDays(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
function todayISO() { var n = new Date(); return iso(new Date(n.getFullYear(), n.getMonth(), n.getDate())); }
function targetDays(goal) {
if (!goal) return 1;
if (goal.trackingType === 'daily') return 7;
var f = goal.frequency;
if (f == null) return 1;
if (String(f).indexOf('+') >= 0) return parseInt(f, 10) || 1;
var n = parseInt(f, 10); return isNaN(n) ? 1 : n;
}
function recurrenceFor(goal) { return (goal && (goal.trackingType === 'milestone')) ? 'once' : 'weekly'; }
function occurrences(sc, fromISO, toISO) {
if (!sc || sc.active === false) return [];
var res = [];
var lo = parse(fromISO), hi = parse(toISO);
var s0 = sc.startDate ? parse(sc.startDate) : lo, s1 = sc.endDate ? parse(sc.endDate) : hi;
if (s0 > lo) lo = s0; if (s1 < hi) hi = s1;
var ex = sc.exceptions || {};
if (sc.recurrenceType === 'once') {
var d = sc.startDate;
if (d && d >= fromISO && d <= toISO) pushOcc(res, sc, d, ex[d]);
return res;
}
for (var t = new Date(lo); t <= hi; t = addDays(t, 1)) {
if ((sc.daysOfWeek || []).indexOf(t.getDay()) < 0) continue;
if (sc.times && sc.times.length && !sc.anytime && !(ex[iso(t)] && ex[iso(t)].status)) {
sc.times.forEach(function (tm) { res.push(mkOcc(sc, iso(t), tm.start, tm.end, dayStatus(iso(t)), iso(t))); });
continue;
}
pushOcc(res, sc, iso(t), ex[iso(t)]);
}
Object.keys(ex).forEach(function (k) {
var e = ex[k];
if (e && e.status === 'rescheduled' && e.date && e.date >= fromISO && e.date <= toISO) {
res.push(mkOcc(sc, e.date, e.startTime, e.endTime, 'rescheduled', k));
}
});
return res;
}
function pushOcc(res, sc, dateISO, ex) {
if (ex && ex.status === 'skipped') { res.push(mkOcc(sc, dateISO, sc.startTime, sc.endTime, 'skipped', dateISO)); return; }
if (ex && ex.status === 'rescheduled') return;
res.push(mkOcc(sc, dateISO, sc.startTime, sc.endTime, dayStatus(dateISO), dateISO));
}
function mkOcc(sc, dateISO, st, et, status, srcKey) {
return { scheduleId: sc.id, goalId: sc.goalId, prayerKey: sc.prayerKey || null,
date: dateISO, startTime: sc.anytime ? null : st,
endTime: sc.anytime ? null : et, anytime: !!sc.anytime, status: status, srcKey: srcKey };
}
function dayStatus(dateISO) {
var t = todayISO();
if (dateISO === t) return 'due';
return dateISO < t ? 'past' : 'upcoming';
}
function rangeByDay(schedules, fromISO, toISO) {
var map = {};
(schedules || []).forEach(function (sc) {
occurrences(sc, fromISO, toISO).forEach(function (o) {
(map[o.date] = map[o.date] || []).push(o);
});
});
Object.keys(map).forEach(function (d) {
map[d].sort(function (a, b) {
if (a.anytime && !b.anytime) return 1; if (!a.anytime && b.anytime) return -1;
return (a.startTime || '') < (b.startTime || '') ? -1 : 1;
});
});
return map;
}
function countInRange(schedules, fromISO, toISO) {
var n = 0; (schedules || []).forEach(function (sc) { n += occurrences(sc, fromISO, toISO).filter(function (o) { return o.status !== 'skipped'; }).length; });
return n;
}
function weekStart(dateISO) {
var d = parse(dateISO), dow = d.getDay(), diff = (dow === 0 ? -6 : 1 - dow);
return iso(addDays(d, diff));
}
return {
iso: iso, parse: parse, addDays: addDays, todayISO: todayISO,
targetDays: targetDays, recurrenceFor: recurrenceFor,
occurrences: occurrences, rangeByDay: rangeByDay, countInRange: countInRange,
weekStart: weekStart, dayStatus: dayStatus
};
})();
