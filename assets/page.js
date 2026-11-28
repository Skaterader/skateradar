/* Skate Radar — language toggle + this-week calendar + today's hours on the list */
(function () {
  "use strict";
  var H = window.SRHours;
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function setLang(l) {
    document.documentElement.lang = l;
    document.querySelectorAll(".lang button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === l)); });
    store("sr-lang", l); render();
  }
  function lang() { return document.documentElement.lang === "en" ? "en" : "ja"; }
  function hm(m, l) {
    var x = m % 1440, s = Math.floor(x / 60) + ":" + String(x % 60).padStart(2, "0");
    return m >= 1440 ? (l === "ja" ? "翌" + s : s + "+1") : s;
  }
  var WJ = ["日", "月", "火", "水", "木", "金", "土"], WE = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  function render() {
    var l = lang(), today = H.todayTokyo();
    var el = document.getElementById("week");
    if (el) {
      var h = JSON.parse(document.getElementById("hours-data").textContent), html = "";
      for (var i = 0; i < 14; i++) {
        var x = H.add(today, i), r = H.rangeOn(h, x), hol = H.holiday(x) || x.w === 1;
        html += '<div class="day' + (i === 0 ? " today" : "") + (hol ? " hol" : "") + '">' +
          '<div class="w">' + (l === "ja" ? WJ[x.w - 1] : WE[x.w - 1]) + "</div>" +
          '<div class="d">' + ((i === 0 || x.d === 1) ? '<small>' + x.m + "/</small>" : "") + x.d + "</div>" +
          (r ? '<div class="t">' + hm(r[0], l) + "<br>" + hm(r[1], l) + "</div>" + (H.isCheck(h, x) ? '<div class="chk">' + (l === "ja" ? "要確認" : "check") + "</div>" : "")
             : '<div class="t off">' + (l === "ja" ? "休" : "Closed") + "</div>") + "</div>";
      }
      el.innerHTML = html;
      el.setAttribute("aria-label", l === "ja" ? "これから14日間の営業時間" : "Opening hours for the next 14 days");
    }
    document.querySelectorAll("[data-hours]").forEach(function (n) {
      var h = JSON.parse(n.getAttribute("data-hours")), r = H.rangeOn(h, today);
      n.innerHTML = r ? (l === "ja" ? "今日 " : "Today ") + hm(r[0], l) + "–" + hm(r[1], l)
                      : '<span class="off">' + (l === "ja" ? "本日休み" : "Closed today") + "</span>";
    });
  }

  // list filters
  function applyFilters() {
    var on = {}; document.querySelectorAll(".filters button").forEach(function (b) { on[b.dataset.f] = b.getAttribute("aria-pressed") === "true"; });
    document.querySelectorAll(".plist li").forEach(function (li) {
      var ok = (!on.free || li.dataset.free === "1") && (!on.indoor || li.dataset.indoor === "1");
      li.hidden = !ok;
    });
    document.querySelectorAll(".region").forEach(function (s) { s.hidden = !s.querySelector("li:not([hidden])"); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var saved = store("sr-lang");
    var l = saved === "en" ? "en" : "ja";
    document.querySelectorAll(".lang button").forEach(function (b) { b.addEventListener("click", function () { setLang(b.dataset.lang); }); });
    document.querySelectorAll(".filters button").forEach(function (b) {
      b.addEventListener("click", function () { b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); applyFilters(); });
    });
    setLang(l);
    document.querySelectorAll(".plist a[data-slug]").forEach(function (a) {
      var pin = document.querySelector('.kmap .pin[data-slug="' + a.getAttribute("data-slug") + '"]'); if (!pin) return;
      ["mouseenter", "focus"].forEach(function (e) { a.addEventListener(e, function () { pin.classList.add("hot"); }); });
      ["mouseleave", "blur"].forEach(function (e) { a.addEventListener(e, function () { pin.classList.remove("hot"); }); });
    });
  });
})();
