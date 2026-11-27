(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var KEY = "qf-kopf-stufe";
  var stage = 4, mode = "stud", cur = null, last = "", done = 0, good = 0;

  /* ---------- Zahlen und Gleichungen ---------- */
  function fmt(x) { var s = String(Math.round(x * 100) / 100).replace(".", ","); return s.replace("-", "−"); }
  function eqStr(p) {
    var a = p.a, d = p.d, e = p.e;
    var core = d === 0 ? "x²" : "(x " + (d > 0 ? "− " + fmt(d) : "+ " + fmt(-d)) + ")²";
    var ap = a === 1 ? "" : a === -1 ? "−" : fmt(a);
    var ep = e === 0 ? "" : e > 0 ? " + " + fmt(e) : " − " + fmt(-e);
    var pre = (p.y ? "y" : "f(x)") + " = ";
    return pre + ap + core + ep;
  }
  function fit(el, max) {
    if (!el || el.offsetParent === null) return;
    var s = max; el.style.fontSize = s + "px";
    while (el.scrollWidth > el.clientWidth && s > 16) { s -= 2; el.style.fontSize = s + "px"; }
  }
  function fitAll() { fit($("sEq"), 40); fit($("bEq"), Math.min(120, Math.max(48, innerHeight / 7))); }
  window.addEventListener("resize", fitAll);
  document.addEventListener("fullscreenchange", function () { setTimeout(fitAll, 50); });
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function rng(lo, hi) { var r = []; for (var i = lo; i <= hi; i++) r.push(i); return r; }
  function gen(s) {
    var p, k = 0;
    do {
      var t = s === 5 ? pick([2, 3, 4, 5, 5, 5]) : s;
      if (t === 2) p = { a: 1, d: 0, e: pick(rng(-5, 5)), y: true };
      else if (t === 3) p = { a: pick([-3, -2, -1, -0.5, 0.5, 2, 3]), d: 0, e: pick(rng(-4, 4)), y: true };
      else if (t === 4) p = { a: pick([1, 1, -1, -1, 2, -2]), d: pick([-4, -3, -2, -1, 1, 2, 3, 4]), e: pick(rng(-4, 4)) };
      else p = { a: pick([-3, -2, -1, -0.5, 0.5, 1, 2, 3]), d: pick(rng(-5, 5)), e: pick(rng(-5, 5)) };
      k++;
    } while (eqStr(p) === last && k < 20);
    last = eqStr(p);
    return p;
  }

  /* ---------- Eigenschaften ---------- */
  function lage(p) { return (p.d === 0 || p.e === 0) ? "ax" : (p.d > 0 ? "r" : "l") + (p.e > 0 ? "o" : "u"); }
  function form(p) { var m = Math.abs(p.a); return m === 1 ? "n" : m > 1 ? "g" : "s"; }
  function nst(p) { if (p.e === 0) return 1; return (p.a > 0) === (p.e < 0) ? 2 : 0; }
  var T = {
    lage: { lo: "oben links", ro: "oben rechts", lu: "unten links", ru: "unten rechts", ax: "auf einer Achse" },
    off: { o: "nach oben", u: "nach unten" },
    form: { n: "Normalparabel", g: "gestreckt (schmaler)", s: "gestaucht (breiter)" },
    nst: { 0: "keine", 1: "eine", 2: "zwei" }
  };
  function sTxt(p) { return "S(" + fmt(p.d) + " | " + fmt(p.e) + ")"; }
  function why(p) {
    var n = nst(p), o = p.a > 0 ? "nach oben" : "nach unten";
    if (n === 1) return "S liegt auf der x-Achse. Die Parabel berührt die x-Achse nur dort: <b>eine Nullstelle</b>.";
    var wo = p.e > 0 ? "oberhalb" : "unterhalb";
    if (n === 2) return "S liegt " + wo + " der x-Achse und die Parabel ist " + o + " geöffnet. Sie läuft also auf die x-Achse zu: <b>zwei Nullstellen</b>.";
    return "S liegt " + wo + " der x-Achse und die Parabel ist " + o + " geöffnet. Sie läuft also von der x-Achse weg: <b>keine Nullstelle</b>.";
  }
  function formWhy(p) {
    var m = Math.abs(p.a);
    if (m === 1) return p.a === 1 ? "a = 1: Normalparabel" : "a = −1: Normalparabel, nach unten geöffnet";
    return "a = " + fmt(p.a) + ": " + (m > 1 ? "gestreckt, schmaler als die Normalparabel" : "gestaucht, breiter als die Normalparabel") + (p.a < 0 ? ", nach unten geöffnet" : "");
  }

  /* ---------- Graph (SVG) ---------- */
  function svg(p) {
    var a = p.a, d = p.d, e = p.e, u = 28;
    var xmin = Math.min(d, 0) - 4, xmax = Math.max(d, 0) + 4, ymin, ymax;
    if (a > 0) { ymin = Math.min(e, 0) - 1.5; ymax = Math.max(ymin + 9, Math.max(e, 0) + 1.5); }
    else { ymax = Math.max(e, 0) + 1.5; ymin = Math.min(ymax - 9, Math.min(e, 0) - 1.5); }
    var W = (xmax - xmin) * u, H = (ymax - ymin) * u;
    var X = function (x) { return ((x - xmin) * u).toFixed(1); }, Y = function (y) { return ((ymax - y) * u).toFixed(1); };
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Graph von ' + eqStr(p) + '"><defs><clipPath id="pkc' + (p.id || 0) + '"><rect width="' + W + '" height="' + H + '"/></clipPath></defs>';
    for (var x = Math.ceil(xmin); x <= xmax; x++) s += '<line x1="' + X(x) + '" x2="' + X(x) + '" y1="0" y2="' + H + '" style="stroke:var(--grid)"/>';
    for (var y = Math.ceil(ymin); y <= ymax; y++) s += '<line y1="' + Y(y) + '" y2="' + Y(y) + '" x1="0" x2="' + W + '" style="stroke:var(--grid)"/>';
    s += '<line x1="0" x2="' + W + '" y1="' + Y(0) + '" y2="' + Y(0) + '" style="stroke:var(--fg)" stroke-width="1.5"/>';
    s += '<line y1="0" y2="' + H + '" x1="' + X(0) + '" x2="' + X(0) + '" style="stroke:var(--fg)" stroke-width="1.5"/>';
    s += '<text x="' + (W - 6) + '" y="' + (+Y(0) - 6) + '" text-anchor="end" font-style="italic" font-size="14" style="fill:var(--fg)">x</text>';
    s += '<text x="' + (+X(0) + 6) + '" y="14" font-style="italic" font-size="14" style="fill:var(--fg)">y</text>';
    for (x = Math.ceil(xmin + 0.5); x < xmax - 0.5; x++) if (x !== 0) s += '<text x="' + X(x) + '" y="' + (+Y(0) + 14) + '" text-anchor="middle" font-size="11" style="fill:var(--muted)">' + fmt(x) + "</text>";
    for (y = Math.ceil(ymin + 0.5); y < ymax - 0.5; y++) if (y !== 0) s += '<text x="' + (+X(0) - 5) + '" y="' + (+Y(y) + 4) + '" text-anchor="end" font-size="11" style="fill:var(--muted)">' + fmt(y) + "</text>";
    function path(f) {
      var d0 = "", pen = false;
      for (var i = 0; i <= 240; i++) {
        var xx = xmin + (xmax - xmin) * i / 240, yy = f(xx);
        if (yy < ymin - 2 || yy > ymax + 2) { pen = false; continue; }
        d0 += (pen ? "L" : "M") + X(xx) + " " + Y(yy); pen = true;
      }
      return d0;
    }
    var sg = a > 0 ? 1 : -1;
    if (Math.abs(a) !== 1) s += '<path clip-path="url(#pkc' + (p.id || 0) + ')" d="' + path(function (t) { return sg * (t - d) * (t - d) + e; }) + '" fill="none" style="stroke:var(--muted)" stroke-width="1.5" stroke-dasharray="5 4"/>';
    s += '<path clip-path="url(#pkc' + (p.id || 0) + ')" d="' + path(function (t) { return a * (t - d) * (t - d) + e; }) + '" fill="none" style="stroke:var(--blue)" stroke-width="3"/>';
    s += '<circle cx="' + X(d) + '" cy="' + Y(e) + '" r="5" style="fill:var(--orange)"/>';
    var lx = +X(d) + 8, anchor = "start";
    if (lx > W - 70) { lx = +X(d) - 8; anchor = "end"; }
    var ly = a > 0 ? +Y(e) + 20 : +Y(e) - 10;
    s += '<text x="' + lx + '" y="' + ly + '" text-anchor="' + anchor + '" font-size="15" font-weight="700" style="fill:var(--orange);paint-order:stroke;stroke:var(--paper);stroke-width:4px">' + sTxt(p) + "</text>";
    s += "</svg>";
    if (Math.abs(a) !== 1) s += '<p class="pk-cap">gestrichelt: Normalparabel zum Vergleich</p>';
    return s;
  }

  /* ---------- Schülermodus ---------- */
  var ans = {};
  function opts(scope) {
    scope.querySelectorAll(".pk-opts").forEach(function (g) {
      g.addEventListener("click", function (ev) {
        var b = ev.target.closest("button"); if (!b) return;
        g.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        ans[g.dataset.f] = b.dataset.v;
      });
    });
  }
  function showStep(k) {
    document.querySelectorAll(".pk-step").forEach(function (li) {
      var n = +li.dataset.k;
      li.classList.toggle("on", n <= k);
      li.classList.toggle("done", n < k);
    });
    var li = document.querySelector('.pk-step[data-k="' + k + '"]');
    if (li && k > 1) { var r = li.getBoundingClientRect(); if (r.top > innerHeight * 0.6) li.scrollIntoView({ behavior: "smooth", block: "start" }); }
  }
  function num(v) { v = (v || "").trim().replace(/[−–]/g, "-").replace(",", "."); if (v === "" || v === "-") return null; var n = Number(v); return isNaN(n) ? null : n; }
  function newStud() {
    cur = gen(stage); cur.id = 1; ans = {};
    $("sEq").textContent = eqStr(cur); fit($("sEq"), 40);
    document.querySelectorAll("#stud .pk-opts button").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
    $("sx").value = ""; $("sy").value = "";
    showStep(1);
  }
  function solve() {
    var p = cur, sx = num($("sx").value), sy = num($("sy").value);
    var rows = [
      ["Lage von S (grob)", T.lage[ans.lage], T.lage[lage(p)], ans.lage === lage(p)],
      ["Öffnung (grob)", T.off[ans.off1], T.off[p.a > 0 ? "o" : "u"], ans.off1 === (p.a > 0 ? "o" : "u")],
      ["Scheitelpunkt", (sx === null && sy === null) ? null : "S(" + (sx === null ? "?" : fmt(sx)) + " | " + (sy === null ? "?" : fmt(sy)) + ")", sTxt(p), sx === p.d && sy === p.e],
      ["Öffnung", T.off[ans.off], T.off[p.a > 0 ? "o" : "u"], ans.off === (p.a > 0 ? "o" : "u")],
      ["Form", T.form[ans.form], T.form[form(p)], ans.form === form(p)],
      ["Nullstellen", T.nst[ans.nst], T.nst[nst(p)], ans.nst !== undefined && +ans.nst === nst(p)]
    ];
    var h = "<tr><th></th><th>Du</th><th>Lösung</th></tr>", ok = 0;
    rows.forEach(function (r) {
      if (r[3]) ok++;
      h += "<tr><td>" + r[0] + '</td><td>' + (r[1] || "–") + ' <span class="' + (r[3] ? "pk-ok" : "pk-no") + '">' + (r[3] ? "✓" : "✗") + "</span></td><td><b>" + r[2] + "</b></td></tr>";
    });
    $("sTab").innerHTML = h;
    $("sWhy").innerHTML = formWhy(p) + ".<br>" + why(p);
    $("sFig").innerHTML = svg(p);
    done++; if (ok === rows.length) good++;
    $("sScore").textContent = "Heute: " + done + " Gleichung" + (done === 1 ? "" : "en") + ", davon " + good + " ganz richtig";
  }

  /* ---------- Beamer-Modus ---------- */
  var bi = 0;
  function bShow() {
    document.querySelectorAll("#bSteps li").forEach(function (li) {
      var n = +li.dataset.b; li.classList.toggle("on", n <= bi && bi < 5); li.classList.toggle("cur", n === bi);
    });
    $("bSol").hidden = bi < 5;
    $("bNext").textContent = bi < 4 ? "Weiter ▶" : bi === 4 ? "Lösung zeigen ▶" : "Nächste Gleichung ▶";
    if (bi === 5) {
      var p = cur;
      $("bFig").innerHTML = svg(p);
      $("bFacts").innerHTML = "<li><b>" + sTxt(p) + "</b></li><li>" + (p.a > 0 ? "nach oben geöffnet" : "nach unten geöffnet") + "</li><li>" + formWhy(p) + "</li><li>" + why(p) + "</li>";
    }
  }
  function newBeam(p) { cur = p || gen(stage); cur.id = 2; $("bEq").textContent = eqStr(cur); bi = 0; bShow(); fit($("bEq"), Math.min(120, Math.max(48, innerHeight / 7))); }
  function bNext() { if (bi >= 5) newBeam(); else { bi++; bShow(); } }

  /* ---------- Modus und Stufe ---------- */
  function setStage(s, keep) {
    stage = s;
    document.querySelectorAll(".pk-st").forEach(function (b) { b.setAttribute("aria-pressed", +b.dataset.s === s ? "true" : "false"); });
    try { localStorage.setItem(KEY, String(s)); } catch (e) {}
    if (!keep) { if (mode === "stud") newStud(); else newBeam(); }
  }
  function setMode(m) {
    mode = m;
    $("mStud").setAttribute("aria-pressed", m === "stud" ? "true" : "false");
    $("mBeam").setAttribute("aria-pressed", m === "beam" ? "true" : "false");
    $("stud").hidden = m !== "stud"; $("beam").hidden = m !== "beam";
    document.body.classList.toggle("pk-beamer", m === "beam");
    if (m === "stud") newStud(); else newBeam();
    fitAll();
  }

  /* ---------- Start ---------- */
  var q = new URLSearchParams(location.search);
  var s0 = parseInt(q.get("stufe"), 10);
  if (!(s0 >= 2 && s0 <= 8)) { try { s0 = parseInt(localStorage.getItem(KEY), 10); } catch (e) { s0 = NaN; } }
  if (!(s0 >= 2 && s0 <= 8)) s0 = 4;
  setStage(Math.min(s0, 5), true);
  document.querySelectorAll(".pk-st").forEach(function (b) { b.addEventListener("click", function () { setStage(+b.dataset.s); }); });
  $("mStud").addEventListener("click", function () { setMode("stud"); });
  $("mBeam").addEventListener("click", function () { setMode("beam"); });
  opts($("stud"));
  document.querySelectorAll("#stud [data-next]").forEach(function (b) {
    b.addEventListener("click", function () {
      var k = +b.closest(".pk-step").dataset.k;
      if (k === 4) solve();
      showStep(k + 1);
    });
  });
  document.querySelectorAll(".pk-pm").forEach(function (b) {
    b.addEventListener("click", function () {
      var i = $(b.dataset.for), v = i.value.trim().replace(/^[−–]/, "-");
      i.value = v.charAt(0) === "-" ? v.slice(1) : "−" + v; i.focus();
    });
  });
  $("sNew").addEventListener("click", function () { newStud(); window.scrollTo({ top: $("kopf").offsetTop, behavior: "smooth" }); });
  $("bNext").addEventListener("click", bNext);
  $("bNew").addEventListener("click", function () { newBeam(); });
  $("bFull").addEventListener("click", function () {
    var el = $("beam");
    if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen();
  });
  $("oGo").addEventListener("click", function () {
    var a = num($("oa").value), d = num($("od").value), e = num($("oe").value);
    if (a === null || a === 0) { $("oa").focus(); return; }
    newBeam({ a: a, d: d || 0, e: e || 0 });
  });
  document.addEventListener("keydown", function (ev) {
    if (mode !== "beam" || /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
    if (ev.key === " " || ev.key === "ArrowRight" || ev.key === "Enter") { ev.preventDefault(); bNext(); }
    else if (ev.key === "n" || ev.key === "N") newBeam();
    else if (ev.key === "f" || ev.key === "F") $("bFull").click();
  });
  setMode(q.get("modus") === "beamer" ? "beam" : "stud");
})();
