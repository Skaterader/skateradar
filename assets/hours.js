/* Skate Radar — opening hours (same rules as the iOS app's ParkHours, Park.swift v7). All dates in Tokyo time. */
(function (g) {
  "use strict";
  // Date helpers on plain {y,m,d} in Tokyo; weekday 1=Sun..7=Sat
  function mk(y, m, d) { var t = new Date(Date.UTC(y, m - 1, d)); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), w: t.getUTCDay() + 1 }; }
  function add(x, n) { return mk(x.y, x.m, x.d + n); }
  function iso(x) { return x.y + "-" + String(x.m).padStart(2, "0") + "-" + String(x.d).padStart(2, "0"); }
  function todayTokyo(now) {
    var p = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit" }).format(now || new Date()).split("-");
    return mk(+p[0], +p[1], +p[2]);
  }
  function baseHoliday(x) {
    var m = x.m, d = x.d, k = m * 100 + d;
    if ([101, 211, 223, 429, 503, 504, 505, 811, 1103, 1123].indexOf(k) >= 0) return true;
    var nth = Math.floor((d - 1) / 7) + 1;
    if (x.w === 2 && ((m === 1 && nth === 2) || (m === 7 && nth === 3) || (m === 9 && nth === 3) || (m === 10 && nth === 2))) return true;
    var e = x.y - 1980;
    var sp = Math.floor(20.8431 + 0.242194 * e) - Math.floor(e / 4), au = Math.floor(23.2488 + 0.242194 * e) - Math.floor(e / 4);
    return (m === 3 && d === sp) || (m === 9 && d === au);
  }
  function holiday(x) {
    if (baseHoliday(x)) return true;
    for (var k = 1; k <= 7; k++) { var p = add(x, -k); if (!baseHoliday(p)) break; if (p.w === 1) return true; }
    return baseHoliday(add(x, -1)) && baseHoliday(add(x, 1)) && x.w !== 1;
  }
  function inSpan(x, f, t) { var v = x.m * 100 + x.d, a = f[0] * 100 + f[1], b = t[0] * 100 + t[1]; return a <= b ? (v >= a && v <= b) : (v >= a || v <= b); }
  function rangeOn(h, x) {
    var s = iso(x), i, c;
    for (i = 0; i < (h.closedDates || []).length; i++) { c = h.closedDates[i]; if (c.from <= s && s <= c.to) return null; }
    for (i = 0; i < (h.dateHours || []).length; i++) { c = h.dateHours[i]; if (c.date === s) return [c.open, c.close]; }
    var suspended = h.noClosure.some(function (p) { return inSpan(x, p.from, p.to); });
    function shiftHol(y) { return holiday(y) || h.shiftExtra.some(function (e) { return e[0] === y.m && e[1] === y.d; }); }
    function matches(base, shift) {
      if (!shift) return base(x);
      if (base(x) && !shiftHol(x)) return true;
      var y = add(x, -1); return base(y) && shiftHol(y);
    }
    for (i = 0; i < h.closed.length; i++) {
      c = h.closed[i];
      if (c.type === "span" && inSpan(x, c.from, c.to)) return null;
      if (c.type === "weekly" && !suspended && matches(function (y) { return y.w === c.weekday; }, c.shift)) return null;
      if (c.type === "monthDay") {
        var t = mk(x.y, x.m, c.day);
        if (c.nextWeekday) { while (t.w === 1 || t.w === 7 || holiday(t)) t = add(t, 1); }
        if (t.y === x.y && t.m === x.m && t.d === x.d) return null;
      }
      if (c.type === "nth" && !suspended && matches(function (y) { return y.w === c.weekday && c.nth.indexOf(Math.floor((y.d - 1) / 7) + 1) >= 0; }, c.shift)) return null;
    }
    var b;
    if (holiday(x)) { if (h.holiday === "closed") return null; b = h.holiday === "sunday" ? h.weekly["1"] : h.weekly[String(x.w)]; }
    else b = h.weekly[String(x.w)];
    if (!b) return null;
    for (i = 0; i < h.seasonal.length; i++) {
      c = h.seasonal[i];
      if (inSpan(x, c.from, c.to)) return [c.open != null ? c.open : b[0], c.close != null ? c.close : b[1]];
    }
    return b;
  }
  function checkNote(h, x) { var s = iso(x), c = h.checkDates || []; for (var i = 0; i < c.length; i++) if (c[i].date === s) return c[i]; return null; }
  function isCheck(h, x) { var s = iso(x), dh = h.dateHours || []; for (var i = 0; i < dh.length; i++) if (dh[i].date === s) return false; return !!checkNote(h, x) || (h.checkWeekdays.length > 0 && !holiday(x) && h.checkWeekdays.indexOf(x.w) >= 0); }
  g.SRHours = { mk: mk, add: add, iso: iso, todayTokyo: todayTokyo, holiday: holiday, rangeOn: rangeOn, isCheck: isCheck, checkNote: checkNote };
  if (typeof module !== "undefined") module.exports = g.SRHours;
})(typeof window !== "undefined" ? window : globalThis);
