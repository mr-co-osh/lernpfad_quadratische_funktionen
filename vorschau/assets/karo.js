/* Karo-Trainer: Gleichungen lösen (Prototyp)
   Ein Zeichen pro Kästchen. Komma und Klammern liegen auf der Kästchenlinie.
   „=“ steht immer unter „=“. Rechts: Umformungsstrich (pro Zeile), danach die Umformung. */
(function () {
  'use strict';
  var M = '−';
  function r9(v) { return Math.round(v * 1e9) / 1e9; }
  function fmt(v) { v = r9(v); return (v < 0 ? M : '') + String(Math.abs(v)).replace('.', ','); }
  function lin(a, b) { return { a: r9(a), b: r9(b) }; }
  function eq(p, q) { return Math.abs(p.a - q.a) < 1e-9 && Math.abs(p.b - q.b) < 1e-9; }
  function norm(s) { return s.replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/,/g, '.').replace(/[·*]/g, '*').replace(/:/g, '/'); }

  /* ---------- lineare Terme lesen ---------- */
  function parse(str) {
    var s = norm(str), i = 0;
    if (!s) throw 0;
    function pk() { return s[i]; }
    function mul(p, q) { if (p.a && q.a) throw 0; return lin(p.a * q.b + q.a * p.b, p.b * q.b); }
    function div(p, q) { if (q.a || !q.b) throw 0; return lin(p.a / q.b, p.b / q.b); }
    function atom() {
      var c = pk();
      if (c === '(') { i++; var v = expr(); if (s[i++] !== ')') throw 0; return v; }
      if (c === 'x') { i++; return lin(1, 0); }
      var m = /^(\d+(\.\d+)?)/.exec(s.slice(i));
      if (m) { i += m[0].length; return lin(0, parseFloat(m[0])); }
      throw 0;
    }
    function unary() {
      if (pk() === '-') { i++; var v = unary(); return lin(-v.a, -v.b); }
      if (pk() === '+') { i++; return unary(); }
      return atom();
    }
    function term() {
      var v = unary();
      for (;;) {
        var c = pk();
        if (c === '*' || c === '/') { i++; var t = unary(); v = c === '*' ? mul(v, t) : div(v, t); }
        else if (c === '(' || c === 'x' || (c && /\d/.test(c))) { v = mul(v, atom()); }
        else break;
      }
      return v;
    }
    function expr() {
      var v = term();
      while (pk() === '+' || pk() === '-') { var o = s[i++], t = term(); v = o === '+' ? lin(v.a + t.a, v.b + t.b) : lin(v.a - t.a, v.b - t.b); }
      return v;
    }
    var v = expr(); if (i !== s.length) throw 0; return v;
  }
  function tryParse(s) { try { return parse(s); } catch (e) { return null; } }
  function lstr(v) {
    var a = r9(v.a), b = r9(v.b), s = '';
    if (a) s = a === 1 ? 'x' : a === -1 ? M + 'x' : fmt(a) + 'x';
    if (b || !a) s = s ? s + (b < 0 ? M : '+') + fmt(Math.abs(b)) : fmt(b);
    return s;
  }
  /* zusammengefasst? höchstens ein x-Glied und eine Zahl, keine Klammern, kein · oder : */
  function simple(str) {
    var s = norm(str);
    var m = /^-?(\d+(\.\d+)?)?x?([+-](\d+(\.\d+)?)?x?)?$/.exec(s);
    if (!m || /[()*/]/.test(s)) return false;
    var parts = s.replace(/^-/, '').split(/[+-]/);
    if (parts.length === 2) return /x/.test(parts[0]) !== /x/.test(parts[1]) && parts.every(function (p) { return p !== '' && p !== 'x' ? true : p === 'x'; });
    return parts[0] !== '';
  }

  /* ---------- Umformungen ---------- */
  var OPS = { '+': '+', '-': M, '*': '·', '/': ':' };
  function parseOp(str) {
    var s = str.trim(); if (!s) throw 0;
    var c = s[0], t = c === '+' ? '+' : /[−–-]/.test(c) ? '-' : /[·*]/.test(c) ? '*' : /[:/]/.test(c) ? '/' : null;
    if (!t) throw 0;
    var v = parse(s.slice(1));
    if ((t === '*' || t === '/') && (v.a || !v.b)) throw 0;
    if ((t === '+' || t === '-') && !v.a && !v.b) throw 0;
    return { t: t, v: v };
  }
  function apply(v, op) {
    var k = op.v.b;
    if (op.t === '+') return lin(v.a + op.v.a, v.b + op.v.b);
    if (op.t === '-') return lin(v.a - op.v.a, v.b - op.v.b);
    if (op.t === '*') return lin(v.a * k, v.b * k);
    return lin(v.a / k, v.b / k);
  }
  function opStr(op) {
    var val = lstr(op.v);
    if ((op.t === '*' || op.t === '/') && op.v.b < 0) val = '(' + val + ')';
    return OPS[op.t] + val;
  }
  function flip(op) { return { t: op.t === '+' ? '-' : op.t === '-' ? '+' : op.t === '*' ? '/' : '*', v: op.v }; }

  /* nächster Musterschritt */
  function next(L, R) {
    var l = parse(L), r = parse(R);
    if (/(^|[^·:])\(/.test(L + R)) return { hint: 'ausmult.', L: lstr(l), R: lstr(r) };
    if (!simple(L) || !simple(R)) return { hint: 'zus.fass.', L: lstr(l), R: lstr(r) };
    var op = null;
    if (r.a) op = { t: r.a > 0 ? '-' : '+', v: lin(Math.abs(r.a), 0) };
    else if (l.b) op = { t: l.b > 0 ? '-' : '+', v: lin(0, Math.abs(l.b)) };
    else if (l.a !== 1) op = { t: '/', v: lin(0, l.a) };
    if (!op) return null;
    return { op: op, opS: opStr(op), L: lstr(apply(l, op)), R: lstr(apply(r, op)) };
  }
  /* Zwischenzeile beim Ausmultiplizieren: 3(x − 2) → 3·x − 3·2 */
  function midLine(L) {
    var m = /^([^(]*)\(([^()]*)\)(.*)$/.exec(L); if (!m) return null;
    var kS = m[1] === '' ? '1' : (m[1] === M || m[1] === '-') ? '-1' : m[1], k, inn, rest;
    try { k = parse(kS); inn = parse(m[2]); rest = m[3] ? parse(m[3]) : null; } catch (e) { return null; }
    if (k.a || inn.a !== 1) return null;
    var K = k.b, p = inn.b, out = fmt(K) + '·x';
    if (p) {
      if (K > 0) out += (p < 0 ? M : '+') + fmt(K) + '·' + fmt(Math.abs(p));          /* 3(x − 2) → 3·x − 3·2 */
      else out += M + fmt(-K) + '·' + (p < 0 ? '(' + fmt(p) + ')' : fmt(p));      /* −3(x − 4) → −3·x − 3·(−4) */
    }
    if (m[3]) out += m[3];
    return out;
  }
  function solved(L, R) { return norm(L) === 'x' && tryParse(R) && !parse(R).a; }

  /* ---------- Aufgaben ---------- */
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function nz(a, b) { var v; do { v = rnd(a, b); } while (!v); return v; }
  var GEN = {
    e: function () { var a = pick([2, 3, 4, 5, 6, 7, 8, 9, -2, -3, -4, -5]), x = nz(-9, 9), b = nz(-12, 12); return [lstr(lin(a, b)), fmt(a * x + b)]; },
    b: function () { var a, c; do { a = nz(-6, 9); c = nz(-5, 8); } while (a === c || a === 1 && c === 0); var x = nz(-8, 8), b = nz(-12, 12), d = a * x + b - c * x; return [lstr(lin(a, b)), lstr(lin(c, d))]; },
    k: function () {
      var k = pick([2, 3, 4, 5, -2, -3]), p = nz(-6, 6), x = nz(-8, 8), c = pick([0, 0, 1, 2, -1, 3].filter(function (v) { return v !== k; }));
      var L = (k === -1 ? M : fmt(k)) + '(' + lstr(lin(1, p)) + ')', d = k * (x + p) - c * x;
      if (Math.random() < .3) { var q = nz(-9, 9); L += (q < 0 ? M : '+') + fmt(Math.abs(q)); d += q; }
      return [L, lstr(lin(c, d))];
    },
    d: function () {
      if (Math.random() < .4) {
        var k = pick([0.5, 1.5, 2.5, -0.5]), p = nz(-5, 5), x = 2 * nz(-4, 4), c = pick([0, 1, 2].filter(function (v) { return v !== k; }));
        return [fmt(k) + '(' + lstr(lin(1, p)) + ')', lstr(lin(c, k * (x + p) - c * x))];
      }
      var a = pick([0.5, 1.5, 2.5, -0.5, -1.5, 0.2, 1.2]), x = a === 0.2 || a === 1.2 ? 5 * nz(-3, 3) : 2 * nz(-5, 5), b = pick([0.5, -0.5, 1.5, -1.5, 2, -3, 3.5, -2.5]);
      if (Math.random() < .5) { var c2 = pick([1, 0.5, -1, 2].filter(function (v) { return v !== a; })), d = a * x + b - c2 * x; return [lstr(lin(a, b)), lstr(lin(c2, d))]; }
      return [lstr(lin(a, b)), fmt(a * x + b)];
    }
  };
  function makeTask(kind) {
    for (var n = 0; n < 50; n++) {
      var g = GEN[kind === 'all' ? pick(['e', 'b', 'k', 'd']) : kind](), steps = [], L = g[0], R = g[1], ok = true;
      for (var s = 0; s < 8; s++) { var st = next(L, R); if (!st) break; steps.push(st); L = st.L; R = st.R; }
      if (solved(L, R) && steps.length >= 2 && steps.length <= 5 && Math.abs(parse(R).b) <= 99) return { L0: g[0], R0: g[1], steps: steps };
    }
    return { L0: '3x+5', R0: '17', steps: [next('3x+5', '17'), next('3x', '12')] };
  }

  /* ---------- Kästchen ---------- */
  function cellsOf(str) {
    var out = [], lp = false;
    for (var i = 0; i < str.length; i++) {
      var ch = str[i];
      if (ch === ' ') continue;
      if (ch === '(') { lp = true; continue; }
      if (ch === ')') { if (out.length) out[out.length - 1].rp = (out[out.length - 1].rp || 0) + 1; continue; }
      if (ch === ',') { if (out.length) out[out.length - 1].cm = true; continue; }
      if (ch === '-') ch = M;
      if (ch === '*') ch = '·';
      out.push({ ch: ch, lp: lp }); lp = false;
    }
    if (lp) out.push({ ch: '', lp: true, ghost: true });
    return out;
  }

  /* ---------- Trainer ---------- */
  function Trainer(root) {
    var self = this;
    this.root = root;
    this.level = 1; this.kind = 'all'; this.count = 0;
    try { this.level = +(localStorage.getItem('qf-karo-lv') || 1); this.kind = localStorage.getItem('qf-karo-kind') || 'all'; } catch (e) {}
    root.innerHTML =
      '<div class="k-lv" role="group" aria-label="Stufe">' +
      '<button type="button" data-l="1"><b>1</b> Auswählen</button><button type="button" data-l="2"><b>2</b> Ergänzen</button><button type="button" data-l="3"><b>3</b> Selbst</button></div>' +
      '<button type="button" class="k-kindbtn" aria-expanded="false">Aufgabenart: <b class="k-kindname">Gemischt</b> ▾</button>' +
      '<div class="k-kind" role="group" aria-label="Aufgabenart" hidden>' +
      '<button type="button" data-k="all">Gemischt</button><button type="button" data-k="e">x auf einer Seite</button><button type="button" data-k="b">x auf beiden Seiten</button><button type="button" data-k="k">mit Klammer</button><button type="button" data-k="d">Dezimalzahlen</button></div>' +
      '<div class="k-paper"><div class="k-grid" aria-live="polite"></div></div>' +
      '<p class="k-fb" role="status"></p>' +
      '<div class="k-ctl"></div>' +
      '<div class="k-act"><button type="button" class="btn k-tip">💡 Tipp</button><button type="button" class="btn k-new">Neue Aufgabe ↻</button></div>' +
      '<p class="k-score"></p>';
    this.grid = root.querySelector('.k-grid'); this.ctl = root.querySelector('.k-ctl'); this.fb = root.querySelector('.k-fb');
    root.querySelectorAll('.k-lv button').forEach(function (b) { b.addEventListener('click', function () { self.level = +b.dataset.l; self.save(); self.newTask(); }); });
    var kb = root.querySelector('.k-kindbtn'), kd = root.querySelector('.k-kind');
    kb.addEventListener('click', function () { kd.hidden = !kd.hidden; kb.setAttribute('aria-expanded', String(!kd.hidden)); });
    root.querySelectorAll('.k-kind button').forEach(function (b) { b.addEventListener('click', function () { self.kind = b.dataset.k; self.save(); kd.hidden = true; kb.setAttribute('aria-expanded', 'false'); self.newTask(); }); });
    root.querySelector('.k-new').addEventListener('click', function () { self.newTask(); });
    root.querySelector('.k-tip').addEventListener('click', function () { self.tip(); });
    document.addEventListener('keydown', function (e) { if (!root.offsetParent || e.ctrlKey || e.metaKey || e.altKey) return; if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; if (self.key(e.key)) e.preventDefault(); });
    window.addEventListener('resize', function () { self.draw(); });
    root.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button'); if (b) setTimeout(function () { b.blur(); }, 0); });
    this.newTask();
  }
  Trainer.prototype.save = function () { try { localStorage.setItem('qf-karo-lv', this.level); localStorage.setItem('qf-karo-kind', this.kind); } catch (e) {} };
  Trainer.prototype.newTask = function () {
    var r = this.root, self = this;
    r.querySelectorAll('.k-lv button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.l === self.level ? 'true' : 'false'); });
    r.querySelectorAll('.k-kind button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === self.kind ? 'true' : 'false'); });
    var kn = r.querySelector('.k-kind button[data-k="' + self.kind + '"]'); if (kn) r.querySelector('.k-kindname').textContent = kn.textContent;
    this.task = makeTask(this.kind);
    this.lines = [{ L: this.task.L0, R: this.task.R0, op: '' }];
    this.done = false;
    this.startStep();
  };
  Trainer.prototype.cur = function () { return this.lines[this.lines.length - 1]; };
  Trainer.prototype.startStep = function () {
    var c = this.cur();
    this.tipN = 0; this.msg('', '');
    this.exp = next(c.L, c.R);
    if (!this.exp) { this.finish(); return; }
    if (this.level === 1) this.mkChoices();
    if (this.level === 2) {
      var mid = this.exp.hint === 'ausmult.' && !/\(/.test(c.R) ? midLine(c.L) : null;
      if (mid) this.exp = { hint: 'ausmult.', L: mid, R: c.R, mid: true };
      this.mkGaps();
    }
    if (this.level === 3) { this.inp = { hint: '', t: '', v: '', L: '', R: '' }; this.ph = 'op'; this.bad = null; }
    this.draw(); this.drawCtl();
  };
  Trainer.prototype.finish = function () {
    this.done = true; this.count++;
    var c = this.cur();
    this.msg('ok', '✓ Geschafft! Die Lösung ist x = ' + c.R + '.');
    this.root.querySelector('.k-score').textContent = 'Gelöst in dieser Sitzung: ' + this.count;
    this.ctl.innerHTML = ''; this.draw();
  };
  Trainer.prototype.msg = function (cls, t) { this.fb.className = 'k-fb ' + cls; this.fb.innerHTML = t; };

  /* Stufe 1: Auswahl */
  Trainer.prototype.mkChoices = function () {
    var c = this.cur(), e = this.exp, l = parse(c.L), r = parse(c.R), opts = [], seen = {};
    function add(o) { var k = (o.hint || o.opS) + '|' + o.L + '=' + o.R; if (seen[k]) return; seen[k] = 1; opts.push(o); }
    add({ ok: true, hint: e.hint, opS: e.opS, L: e.L, R: e.R });
    var why;
    if (e.hint === 'ausmult.') {
      var m = /^(.*?)\((.*?)\)(.*)$/.exec(c.L);
      if (m) {
        var k = parse(m[1] === M || m[1] === '-' ? '-1' : m[1] || '1'), inn = parse(m[2]), rest = m[3] ? parse(m[3]) : lin(0, 0);
        add({ hint: e.hint, L: lstr(lin(k.b * inn.a + rest.a, inn.b + rest.b)), R: e.R, why: 'Beim Ausmultiplizieren wird <b>jedes</b> Glied in der Klammer mit ' + fmt(k.b) + ' malgenommen.' });
        add({ hint: e.hint, L: lstr(lin(k.b * inn.a + rest.a, -k.b * inn.b + rest.b)), R: e.R, why: 'Achte auf das Vorzeichen: ' + fmt(k.b) + ' · (' + fmt(inn.b) + ') = ' + fmt(k.b * inn.b) + '.' });
      }
    } else if (e.op) {
      var f = flip(e.op);
      if (e.op.t === '+' || e.op.t === '-') {
        add({ opS: e.opS, L: e.L, R: lstr(apply(r, f)), why: 'Rechts falsch gerechnet: Bei ' + e.opS.replace(/^./, function (s) { return s === '+' ? '+ ' : s + ' '; }) + ' muss auch rechts genau das gerechnet werden.' });
        add({ opS: e.opS, L: e.L, R: c.R, why: 'Du musst auf <b>beiden</b> Seiten dasselbe rechnen. Rechts fehlt die Umformung.' });
        add({ opS: opStr(f), L: lstr(apply(l, f)), R: lstr(apply(r, f)), why: 'Mit ' + opStr(f) + ' wird es schlimmer statt besser. Nimm die <b>Gegenrechnung</b> zu dem, was stört.' });
      } else {
        var sub = { t: e.op.v.b > 0 ? '-' : '+', v: lin(0, Math.abs(e.op.v.b)) };
        add({ opS: opStr(sub), L: lstr(apply(l, sub)), R: lstr(apply(r, sub)), why: fmt(e.op.v.b) + 'x heißt ' + fmt(e.op.v.b) + ' · x. Die Gegenrechnung zu „mal“ ist <b>geteilt</b>.' });
        add({ opS: e.opS, L: e.L, R: fmt(-parse(e.R).b), why: 'Vorzeichen prüfen: ' + c.R + ' : ' + (e.op.v.b < 0 ? '(' + fmt(e.op.v.b) + ')' : fmt(e.op.v.b)) + ' = ' + e.R + '.' });
      }
    }
    var fill = 0;
    while (opts.length < 3 && fill++ < 10) add({ opS: e.opS, hint: e.hint, L: e.L, R: lstr(lin(parse(e.R).a, parse(e.R).b + pick([1, -1, 2]))), why: 'Rechne die rechte Seite noch einmal nach.' });
    opts = opts.slice(0, 3).sort(function () { return Math.random() - .5; });
    this.opts = opts;
  };
  /* Stufe 2: Lücken */
  Trainer.prototype.mkGaps = function () {
    var e = this.exp, zones = { L: cellsOf(e.L), R: cellsOf(e.R), op: e.hint ? [] : cellsOf(e.opS) };
    var gaps = [];
    function cand(z) { var idx = []; zones[z].forEach(function (c, i) { if (/[0-9x−+]/.test(c.ch)) idx.push(i); }); return idx; }
    ['op', 'L', 'R'].forEach(function (z) { var c = cand(z); if (!c.length) return; var n = z === 'L' && !e.hint ? 1 : 1; for (var k = 0; k < n; k++) gaps.push({ z: z, i: pick(c) }); });
    if (gaps.length < 3) { var c = cand('R'); if (c.length > 1) gaps.push({ z: 'R', i: c.filter(function (i) { return !gaps.some(function (g) { return g.z === 'R' && g.i === i; }); })[0] }); }
    gaps = gaps.filter(function (g, k) { return g.i !== undefined && gaps.findIndex(function (h) { return h.z === g.z && h.i === g.i; }) === k; });
    if (e.mid) {
      var dots = []; zones.L.forEach(function (c, i) { if (c.ch === '·') dots.push(i); });
      gaps = [];
      if (dots.length > 1) { gaps.push({ z: 'L', i: dots[1] - 1 }); gaps.push({ z: 'L', i: dots[1] + 1 }); var sg = dots[1] - 2; while (sg > 0 && zones.L[sg].cm) sg--; if (/[−+]/.test(zones.L[dots[1] - 2] && zones.L[dots[1] - 2].ch)) gaps.push({ z: 'L', i: dots[1] - 2 }); }
      else if (dots.length) gaps.push({ z: 'L', i: dots[0] - 1 });
    }
    gaps.forEach(function (g) { g.want = zones[g.z][g.i].ch; g.val = ''; });
    this.zones = zones; this.gaps = gaps; this.gi = 0;
  };

  /* Eingabe */
  var HINTS = /^(ausmult\.|zus\.fass\.)$/;
  Trainer.prototype.opText = function () { var I = this.inp; return I.hint || (I.t ? I.t + I.v : ''); };
  Trainer.prototype.key = function (k) {
    if (this.done || this.level === 1) return false;
    var map = { '-': M, '–': M, '−': M, '*': '·', '·': '·', '/': ':', ':': ':', '.': ',', 'X': 'x' };
    if (map[k]) k = map[k];
    if (k === 'Enter' || k === 'weiter') { this.weiter(); return true; }
    if (k === 'Escape' || k === 'zurueck') { this.zurueck(); return true; }
    if (this.level === 2) {
      var g = this.gaps[this.gi]; if (!g) return false;
      if (k === 'Backspace') { if (!g.val && this.gi > 0) this.gi--; this.gaps[this.gi].val = ''; this.draw(); return true; }
      if (k === 'ArrowRight' || k === 'Tab') { this.gi = (this.gi + 1) % this.gaps.length; this.draw(); return true; }
      if (k === 'ArrowLeft') { this.gi = (this.gi + this.gaps.length - 1) % this.gaps.length; this.draw(); return true; }
      if (!/^[0-9x+−·:]$/.test(k)) return false;
      g.val = k; g.bad = false; if (this.gi < this.gaps.length - 1) this.gi++;
      this.msg('', ''); this.draw(); return true;
    }
    var I = this.inp; this.bad = null;
    if (this.ph === 'op') {
      if (k === 'Backspace') { if (I.hint) I.hint = ''; else if (I.v) I.v = I.v.slice(0, -1); else I.t = ''; this.redraw(); return true; }
      if (HINTS.test(k)) { I.hint = k; I.t = I.v = ''; this.redraw(); this.weiter(); return true; }
      if (/^[+−·:]$/.test(k) && (!I.t || !I.v)) { I.hint = ''; I.t = k; this.msg('', ''); this.redraw(); return true; }
      if (!/^[0-9x(),+−]$/.test(k)) return false;
      if (!I.t) { this.msg('no', 'Wähle zuerst die Rechenart: <b>+</b>, <b>−</b>, <b>·</b> oder <b>:</b>'); return true; }
      I.v += k; this.msg('', ''); this.draw(); return true;
    }
    if (k === 'Backspace') { I[this.ph] = I[this.ph].slice(0, -1); this.draw(); return true; }
    if (k === '=' && this.ph === 'L') { this.weiter(); return true; }
    if (!/^[0-9x+−·:(),]$/.test(k)) return false;
    I[this.ph] += k; this.msg('', ''); this.draw(); return true;
  };
  Trainer.prototype.redraw = function () { this.draw(); this.drawCtl(); };
  Trainer.prototype.zurueck = function () {
    if (this.level === 2) { if (this.gi > 0) { this.gi--; this.draw(); } return; }
    if (this.level !== 3) return;
    this.bad = null; this.msg('', '');
    if (this.ph === 'R') this.ph = 'L'; else if (this.ph === 'L') this.ph = 'op';
    this.redraw();
  };
  /* eine Seite beurteilen */
  function diag(u, prev, want, op) {
    if (op && eq(u, prev)) return ' Du musst auch hier <b>' + opStr(op) + '</b> rechnen.';
    if (op && eq(u, apply(prev, flip(op)))) return ' Achte auf das Vorzeichen: gerechnet wird <b>' + opStr(op) + '</b>.';
    if (eq(u, lin(-want.a, -want.b))) return ' Prüfe das <b>Vorzeichen</b>.';
    if (u.a === want.a && Math.abs(u.b - want.b) <= 3) return ' Die Zahl stimmt noch nicht. Rechne sie noch einmal nach.';
    if (u.b === want.b && u.a !== want.a) return ' Das Glied mit x stimmt noch nicht.';
    return '';
  }
  Trainer.prototype.weiter = function () {
    if (this.done) { this.newTask(); return; }
    var c = this.cur(), e = this.exp;
    if (this.level === 1) { this.msg('', 'Tippe auf die passende nächste Zeile.'); return; }
    if (this.level === 2) {
      if (this.gaps.some(function (g) { return !g.val; })) {
        var free = this.gaps.findIndex(function (g) { return !g.val; });
        if (this.gaps[this.gi].val && this.gi !== free) { this.gi = free; this.draw(); return; }
        this.msg('no', 'Fülle zuerst alle blauen Kästchen aus.'); return;
      }
      var bad = this.gaps.filter(function (g) { return g.val !== g.want; });
      this.gaps.forEach(function (g) { g.bad = g.val !== g.want; });
      if (bad.length) { this.msg('no', bad.length === 1 ? 'Ein Kästchen stimmt noch nicht (rot).' : bad.length + ' Kästchen stimmen noch nicht (rot).'); this.gi = this.gaps.indexOf(bad[0]); this.draw(); return; }
      return this.accept(e.hint || e.opS, e.L, e.R);
    }
    var I = this.inp, pl = parse(c.L), pr = parse(c.R), op = null;
    if (!I.hint && I.t) { try { op = parseOp(I.t + I.v); } catch (x) { op = null; } }
    if (this.ph === 'op') {
      if (I.hint === 'ausmult.' && !/(^|[^·:])\(/.test(c.L + c.R)) { this.msg('no', 'Hier gibt es keine Klammer zum Ausmultiplizieren.'); return; }
      if (I.hint === 'zus.fass.' && simple(c.L) && simple(c.R)) { this.msg('no', 'Hier gibt es nichts zusammenzufassen. Wähle eine Rechenart.'); return; }
      if (!I.hint) {
        if (!I.t) { this.msg('no', 'Wähle zuerst, was du rechnest: <b>+ − · :</b>, <b>ausmultiplizieren</b> oder <b>zusammenfassen</b>.'); return; }
        if (!I.v) { this.msg('no', 'Schreibe hinter ' + I.t + ' die Zahl oder den Term, z. B. ' + I.t + '3 oder ' + I.t + '2x.'); return; }
        if (!op) { this.msg('no', 'Diese Umformung geht nicht. Beispiele: <b>−3</b>, <b>+2x</b>, <b>·2</b>, <b>:4</b>.'); return; }
        var tL = apply(pl, op), tR = apply(pr, op);
        if (!tL.a && !tR.a) { this.msg('no', 'Danach wäre das x verschwunden. Nimm eine andere Umformung.'); return; }
        if (/\(/.test(c.L + c.R) && /(^|[^·:])\(/.test(c.L + c.R)) { this.msg('tip', 'Das geht, aber löse zuerst die Klammer auf: <b>ausmultiplizieren</b>.'); }
      }
      this.ph = 'L'; this.msg('', ''); this.redraw(); return;
    }
    var side = this.ph, str = I[side], prev = side === 'L' ? pl : pr;
    if (!str) { this.msg('no', 'Schreibe die neue ' + (side === 'L' ? 'linke' : 'rechte') + ' Seite in die blauen Kästchen.'); return; }
    var u = tryParse(str);
    if (!u) { this.bad = side; this.draw(); this.msg('no', 'Das kann ich nicht lesen. Prüfe Zeichen und Klammern.'); return; }
    var want = op ? apply(prev, op) : prev;
    if (!eq(u, want)) {
      this.bad = side; this.draw();
      this.msg('no', (side === 'L' ? 'Die linke' : 'Die rechte') + ' Seite stimmt noch nicht.' + (I.hint ? ' Beim ' + (I.hint === 'ausmult.' ? 'Ausmultiplizieren' : 'Zusammenfassen') + ' ändert sich der Wert nicht.' : diag(u, prev, want, op)));
      return;
    }
    if (side === 'L') { this.ph = 'R'; this.msg('ok', '✓ Linke Seite stimmt. Jetzt die rechte Seite.'); this.redraw(); return; }
    if (I.hint && norm(I.L) === norm(c.L) && norm(I.R) === norm(c.R)) { this.msg('no', 'Die Zeile ist noch genauso wie vorher.'); return; }
    var note = '';
    if (op && !want.a && apply(pl, op).a === 0) note = 'Das x steht jetzt rechts. Das geht, ist aber ungewohnt.';
    if (!simple(I.L) || !simple(I.R)) note = 'Fasse in der nächsten Zeile zusammen.';
    this.accept(this.opText(), I.L, I.R, note);
  };
  Trainer.prototype.check = Trainer.prototype.weiter;
  Trainer.prototype.accept = function (op, L, R, note) {
    var c = this.cur();
    c.op = op;
    this.lines.push({ L: L, R: R, op: '' });
    this.startStep();
    if (!this.done) this.msg('ok', '✓ Richtig. ' + (note || 'Weiter mit der nächsten Zeile.'));
  };
  Trainer.prototype.tip = function () {
    if (this.done) return;
    var c = this.cur(), e = this.exp, l = parse(c.L), r = parse(c.R), t;
    this.tipN++;
    if (this.tipN === 1) {
      t = e.hint === 'ausmult.' ? 'Zuerst die Klammer auflösen: jedes Glied in der Klammer malnehmen.' :
        e.hint ? 'Fasse zuerst die x-Glieder und die Zahlen zusammen.' :
        r.a ? 'Ziel: x allein auf einer Seite. Zuerst müssen alle x auf eine Seite.' :
        l.b ? 'Das x steht schon links. Jetzt muss die Zahl ohne x auf die andere Seite.' :
        'Vor dem x steht noch ' + fmt(l.a) + '. Teile beide Seiten durch diese Zahl.';
    } else if (this.tipN === 2) {
      t = e.hint ? 'Wähle <b>' + (e.hint === 'ausmult.' ? 'ausmultiplizieren' : 'zusammenfassen') + '</b>. Die neue linke Seite beginnt mit ' + e.L.slice(0, 2) + ' …' : 'Rechne auf beiden Seiten <b>' + e.opS + '</b>.';
    } else {
      t = 'So geht die Zeile: <b>' + e.L + ' = ' + e.R + '</b> &nbsp;(' + (e.hint || '| ' + e.opS) + ')';
      if (this.level === 3) { this.inp = e.hint ? { hint: e.hint, t: '', v: '', L: e.L, R: e.R } : { hint: '', t: e.opS[0], v: e.opS.slice(1), L: e.L, R: e.R }; this.ph = 'R'; this.redraw(); }
      if (this.level === 2) { this.gaps.forEach(function (g) { g.val = g.want; g.bad = false; }); this.draw(); }
    }
    this.msg('tip', '💡 ' + t);
  };

  /* Zeichnen */
  Trainer.prototype.draw = function () {
    var self = this, lv = this.level, rows = [];
    this.lines.forEach(function (ln, k) {
      var last = k === self.lines.length - 1;
      var row = { L: cellsOf(ln.L), R: cellsOf(ln.R), op: ln.op ? (/^(ausmult\.|zus\.fass\.)$/.test(ln.op) ? { hint: ln.op } : cellsOf(ln.op)) : [] };
      if (last && !self.done) {
        if (lv === 2) { row.op = self.exp.hint ? { hint: self.exp.hint } : self.zones.op; row.opZone = 'op'; }
        if (lv === 3) { var ot = self.opText(); row.op = HINTS.test(ot) ? { hint: ot } : cellsOf(ot); row.input = 'op'; }
      }
      rows.push(row);
    });
    if (!this.done) {
      if (lv === 1) rows.push({ L: [], R: [], op: [], empty: true });
      if (lv === 2) rows.push({ L: this.zones.L, R: this.zones.R, op: [], gapRow: true });
      if (lv === 3) rows.push({ L: cellsOf(this.inp.L), R: cellsOf(this.inp.R), op: [], input: 'LR', leftAlign: this.ph === 'L' });
    }
    var lw = 2, rw = 2, ow = 4;
    rows.forEach(function (r) { lw = Math.max(lw, r.L.length + 1); rw = Math.max(rw, r.R.length + 1); if (r.op.length) ow = Math.max(ow, r.op.length + 1); });
    if (lv === 3) { lw = Math.max(lw, 7, this.inp.L.length + 2); rw = Math.max(rw, 5); ow = Math.max(ow, 6); }
    if (lv === 1) { var e = this.exp || {}; lw = Math.max(lw, 7); rw = Math.max(rw, 5); }
    var EQ = lw, BAR = EQ + 1 + rw + 1, W = BAR + ow;
    var avail = this.grid.parentNode.clientWidth - 4, k = Math.max(22, Math.min(40, Math.floor(avail / W)));
    var g = this.grid; g.style.setProperty('--k', k + 'px'); g.style.gridTemplateColumns = 'repeat(' + W + ', var(--k))';
    g.innerHTML = '';
    var gapMap = {};
    if (lv === 2 && this.gaps) this.gaps.forEach(function (gp, n) { gapMap[gp.z + gp.i] = { g: gp, n: n }; });
    rows.forEach(function (r, ri) {
      var cells = []; for (var i = 0; i < W; i++) cells.push({});
      var lastRow = ri === rows.length - 1;
      var L0 = r.leftAlign ? 0 : EQ - r.L.length;
      r.L.forEach(function (c, i) { cells[L0 + i] = Object.assign({ z: 'L', zi: i }, c); });
      if (!r.empty || true) cells[EQ] = { ch: '=' };
      r.R.forEach(function (c, i) { cells[EQ + 1 + i] = Object.assign({ z: 'R', zi: i }, c); });
      cells[BAR].bar = true;
      if (r.op.hint) cells[BAR].hint = r.op.hint;
      else r.op.forEach(function (c, i) { cells[BAR + i] = Object.assign({ bar: i === 0, op: true, z: 'op', zi: i }, c); });
      /* Eingabezonen markieren */
      
      if (r.input === 'op' && self.ph === 'op') { for (var j2 = BAR; j2 < W; j2++) cells[j2].zone = 'op'; var p = BAR + (r.op.hint ? 0 : r.op.length); if (p < W && !r.op.hint) cells[p].cur = true; }
      if (r.input === 'LR') {
        if (self.ph === 'L') { for (var j3 = 0; j3 < EQ; j3++) cells[j3].zone = 'L'; if (r.L.length < EQ) cells[r.L.length].cur = true; }
        if (self.ph === 'R') { for (var j4 = EQ + 1; j4 < BAR - 1; j4++) cells[j4].zone = 'R'; var q = EQ + 1 + r.R.length; if (q < BAR - 1) cells[q].cur = true; }
      }
      if (lv === 2 && !self.done && (r.gapRow || (r.opZone && ri === rows.length - 2))) {
        cells.forEach(function (c) { var m = c.z && gapMap[(r.opZone ? 'op' : c.z) + c.zi]; if (m && (r.opZone ? c.z === 'op' : c.z !== 'op')) { c.gap = m; c.ch = m.g.val; } });
      }
      cells.forEach(function (c, ci) {
        var d = document.createElement('div'); d.className = 'kc';
        if (c.bar) d.classList.add('kbar');
        if (c.op) d.classList.add('kop');
        if (c.blank) d.classList.add('kin');
        if (c.zone) d.classList.add('kin');
        if (c.zone && self.bad === c.zone) d.classList.add('kbad2');
        if (c.gap) { d.classList.add('kin'); if (c.gap.n === self.gi) d.classList.add('kcur'); if (c.gap.g.bad) d.classList.add('kbad'); d.addEventListener('click', function () { self.gi = c.gap.n; self.draw(); }); }
        if (c.cur) d.classList.add(c.cur === 'end' ? 'kend' : 'kcur');
        var t = document.createElement('span'); t.className = 'kt'; if (c.ch === M) t.innerHTML = '<span class="kmin" aria-label="minus"></span>'; else t.textContent = c.ch || ''; d.appendChild(t);
        if (c.lp) { var a = document.createElement('i'); a.className = 'km lp'; a.textContent = '('; d.appendChild(a); }
        if (c.rp) { var b = document.createElement('i'); b.className = 'km rp'; b.textContent = c.rp > 1 ? '))' : ')'; d.appendChild(b); }
        if (c.cm) { var m = document.createElement('i'); m.className = 'km cm'; m.textContent = ','; d.appendChild(m); }
        if (c.hint) { var h = document.createElement('i'); h.className = 'khint'; h.textContent = c.hint; d.appendChild(h); }
        g.appendChild(d);
      });
    });
  };
  Trainer.prototype.drawCtl = function () {
    var self = this, c = this.ctl; c.innerHTML = '';
    if (this.done) return;
    if (this.level === 1) {
      var box = document.createElement('div'); box.className = 'k-opts';
      this.opts.forEach(function (o) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'k-opt';
        b.innerHTML = '<span class="k-op">' + (o.hint ? o.hint : '| ' + o.opS) + '</span><span class="k-ln">' + o.L + ' = ' + o.R + '</span>';
        b.addEventListener('click', function () {
          if (o.ok) self.accept(o.hint || o.opS, o.L, o.R);
          else { b.classList.add('wrong'); self.msg('no', '✗ ' + (o.why || 'Diese Zeile stimmt nicht.')); }
        });
        box.appendChild(b);
      });
      var lab = document.createElement('p'); lab.className = 'k-q'; lab.textContent = 'Welche Umformung und welche Zeile kommen als Nächstes?';
      c.appendChild(lab); c.appendChild(box); return;
    }
    function btn(parent, label, k, cls) {
      var b = document.createElement('button'); b.type = 'button'; b.innerHTML = label; if (cls) b.className = cls;
      b.addEventListener('click', function () { self.key(k); }); parent.appendChild(b); return b;
    }
    if (this.level === 3) {
      var ph = this.ph, st = document.createElement('div'); st.className = 'k-steps';
      [['op', '① Umformung'], ['L', '② linke Seite'], ['R', '③ rechte Seite']].forEach(function (p) {
        var sp = document.createElement('span'); sp.textContent = p[1]; if (p[0] === ph) sp.className = 'on'; st.appendChild(sp);
      });
      c.appendChild(st);
      var q = document.createElement('p'); q.className = 'k-q';
      q.innerHTML = ph === 'op' ? 'Was rechnest du auf <b>beiden</b> Seiten? Erst die Rechenart, dann die Zahl oder den Term.' : ph === 'L' ? 'Schreibe die neue <b>linke</b> Seite (bis zum „=“).' : 'Schreibe die neue <b>rechte</b> Seite.';
      c.appendChild(q);
      if (ph === 'op') {
        var ops = document.createElement('div'); ops.className = 'k-ops';
        ['+', '−', '·', ':'].forEach(function (o) { var b = btn(ops, o, o, 'k-optype'); if (self.inp.t === o) b.classList.add('on'); });
        var b1 = btn(ops, 'ausmultiplizieren', 'ausmult.', 'k-optype txt'), b2 = btn(ops, 'zusammenfassen', 'zus.fass.', 'k-optype txt');
        if (self.inp.hint === 'ausmult.') b1.classList.add('on'); if (self.inp.hint === 'zus.fass.') b2.classList.add('on');
        c.appendChild(ops);
      }
    }
    var keys = this.level === 2 ? ['7', '8', '9', 'x', '+', '−', '⌫', '4', '5', '6', '1', '2', '3', '0'] :
      this.ph === 'op' ? ['7', '8', '9', 'x', '(', ')', '⌫', '4', '5', '6', '', '', '', '', '1', '2', '3', '0', ','] :
      ['7', '8', '9', 'x', '(', ')', '⌫', '4', '5', '6', '+', '−', '·', ':', '1', '2', '3', '0', ','];
    var kb = document.createElement('div'); kb.className = 'k-kb';
    keys.forEach(function (k) { if (!k) { var sp = document.createElement('span'); kb.appendChild(sp); return; } btn(kb, k === '−' ? '<span class="kmin"></span>' : k, k === '⌫' ? 'Backspace' : k, k === '⌫' ? 'kdel' : ''); });
    c.appendChild(kb);
    var nav = document.createElement('div'); nav.className = 'k-nav';
    btn(nav, '◂ Zurück', 'zurueck', 'k-back');
    btn(nav, 'Weiter ▸', 'weiter', 'k-go');
    c.appendChild(nav);
  };

  /* Beispiel (statisch) */
  function renderStatic(el, lines) {
    var lw = 2, rw = 2, ow = 4;
    lines.forEach(function (l) { lw = Math.max(lw, cellsOf(l[0]).length + 1); rw = Math.max(rw, cellsOf(l[1]).length + 1); if (l[2] && !/\./.test(l[2])) ow = Math.max(ow, cellsOf(l[2]).length + 1); });
    var EQ = lw, BAR = EQ + 1 + rw + 1, W = BAR + ow + 2, html = '';
    lines.forEach(function (l) {
      var L = cellsOf(l[0]), R = cellsOf(l[1]), cells = []; for (var i = 0; i < W; i++) cells.push({});
      L.forEach(function (c, i) { cells[EQ - L.length + i] = c; }); cells[EQ] = { ch: '=' }; R.forEach(function (c, i) { cells[EQ + 1 + i] = c; });
      cells[BAR].bar = true;
      if (l[2]) { if (/\./.test(l[2])) cells[BAR].hint = l[2]; else cellsOf(l[2]).forEach(function (c, i) { cells[BAR + i] = Object.assign({ bar: i === 0, op: true }, c); }); }
      cells.forEach(function (c) {
        html += '<div class="kc' + (c.bar ? ' kbar' : '') + (c.op ? ' kop' : '') + '"><span class="kt">' + chHTML(c.ch) + '</span>' + (c.lp ? '<i class="km lp">(</i>' : '') + (c.rp ? '<i class="km rp">)</i>' : '') + (c.cm ? '<i class="km cm">,</i>' : '') + (c.hint ? '<i class="khint">' + c.hint + '</i>' : '') + '</div>';
      });
    });
    el.innerHTML = '<div class="k-paper"><div class="k-grid" style="--k:30px;grid-template-columns:repeat(' + W + ',var(--k))">' + html + '</div></div>';
  }

  /* ---------- Rechenwege der Seiten (.eqg) als Kästchen ---------- */
  function tokenize(el) {
    var out = [], lp = false, root = false, bold = false;
    function last() { for (var i = out.length - 1; i >= 0; i--) if (!out[i].word) return out[i]; return null; }
    function push(t) { if (lp) { t.lp = true; lp = false; } if (root && !t.fr && /[0-9]/.test(t.ch || '')) { t.root = true; t.rootStart = root === 'start'; root = true; } else root = false; if (bold) t.b = true; out.push(t); }
    function text(str) {
      var i = 0;
      while (i < str.length) {
        var ch = str[i], w = /^[A-Za-zÄÖÜäöüß]{2,}/.exec(str.slice(i));
        if (w && !/^x[SN]?$/.test(w[0])) { out.push({ word: w[0], b: bold }); i += w[0].length; root = false; continue; }
        i++;
        if (/\s| /.test(ch)) continue;
        if (ch === '(') { lp = true; root = false; continue; }
        if (ch === ')') { var l = last(); if (l) l.rp = (l.rp || 0) + 1; root = false; continue; }
        if (ch === ',') { var l2 = last(); if (l2) l2.cm = true; continue; }
        if (ch === '√') { root = 'start'; continue; }
        if (ch === '²' || ch === '³') { var l3 = last(); if (l3) { l3.sup = (l3.sup || '') + ch; continue; } }
        if (ch === '-' || ch === '–') ch = M;
        if (ch === '*') ch = '·';
        push({ ch: ch });
      }
    }
    function walk(n) {
      if (n.nodeType === 3) { text(n.nodeValue); return; }
      if (n.nodeType !== 1) return;
      if (n.classList.contains('fr')) {
        var k = n.children; push({ fr: true, num: tokenize(k[0] || n), den: tokenize(k[1] || n) }); return;
      }
      if (n.tagName === 'SUB') { var l = last(); if (l) l.sub = (l.sub || '') + n.textContent; return; }
      var ob = bold; if (n.tagName === 'B' || n.tagName === 'STRONG') bold = true;
      for (var c = n.firstChild; c; c = c.nextSibling) walk(c);
      bold = ob;
    }
    walk(el);
    if (lp) push({ ch: '', ghost: true });
    return out;
  }
  function tw(t) { return t.fr ? Math.max(width(t.num), width(t.den)) : t.word ? Math.ceil(t.word.length * 0.42) + 1 : 1; }
  function width(a) { return a.reduce(function (s, t) { return s + tw(t); }, 0); }
  function cellHTML(t, cls) {
    var c = 'kc' + (cls ? ' ' + cls : '') + (t.b ? ' kbold' : '') + (t.root ? ' kroot' : '') + (t.rootStart ? ' krs' : '');
    var h = '<span class="kt">' + chHTML(t.ch) + '' + (t.sub ? '<sub>' + t.sub + '</sub>' : '') + '</span>';
    if (t.lp) h += '<i class="km lp">(</i>';
    if (t.rp) h += '<i class="km rp">' + (t.rp > 1 ? '))' : ')') + '</i>';
    if (t.cm) h += '<i class="km cm">,</i>';
    if (t.sup) h += '<i class="km sq' + (t.rp ? ' after' : '') + '">' + t.sup + '</i>';
    if (t.rootStart) h += '<i class="km rt">√</i>';
    return { c: c, h: h };
  }
  function chHTML(ch) { return ch === M ? '<span class="kmin" aria-label="minus"></span>' : (ch || ''); }
  function fit(box) {
    var av = box.parentNode && box.parentNode.clientWidth; if (!av) return;
    var base = window.innerWidth <= 640 ? 24 : 28, k = Math.max(22, Math.min(base, Math.floor((av - 16) / box._W)));
    box.querySelector('.k-grid').style.setProperty('--k', k + 'px');
  }
  function karoize(g) {
    var kids = [].slice.call(g.children), rows = [], cur = null;
    kids.forEach(function (k) {
      var cl = k.className;
      if (/\beqlab\b/.test(cl) || !cur) { cur = { lab: '', L: [], R: [], op: [], hint: '', eq: false }; rows.push(cur); }
      if (/\beqlab\b/.test(cl)) cur.lab = k.textContent.trim();
      else if (/\beql\b/.test(cl)) cur.L = tokenize(k);
      else if (/\beqo\b/.test(cl)) cur.eq = !!k.textContent.trim();
      else if (/\beqr\b/.test(cl)) cur.R = tokenize(k);
      else if (/\beqn\b/.test(cl)) {
        var t = k.textContent.trim();
        if (/^\|/.test(t)) { var sp = document.createElement('span'); sp.innerHTML = k.innerHTML.replace(/^\s*\|/, ''); cur.op = tokenize(sp); if (!cur.op.length && /√/.test(t)) cur.op = [{ ch: '√' }]; if (cur.op.some(function (o) { return o.word; })) { cur.op = []; cur.hint = t.replace(/^\|\s*/, ''); } }
        else cur.hint = t;
      }
    });
    if (!rows.length) return;
    var hasLab = rows.some(function (r) { return r.lab; }), lw = 1, rw = 1, ow = 0, hw = 0;
    rows.forEach(function (r) { lw = Math.max(lw, width(r.L)); rw = Math.max(rw, width(r.R)); ow = Math.max(ow, width(r.op) + 1); if (r.hint) hw = Math.max(hw, Math.ceil(r.hint.length * 0.38) + 2); });
    var isEq = rows.some(function (r) { return r.op.length; });
    var C0 = hasLab ? 1 : 0, EQ = C0 + lw + 1, BAR = EQ + 1 + rw + 1, W = BAR + Math.max(ow, hw, 2);
    var html = '', row = 1;
    rows.forEach(function (r) {
      var two = r.L.concat(r.R, r.op).some(function (t) { return t.fr; }), h = two ? 2 : 1;
      function place(arr, col, cls) {
        arr.forEach(function (t) {
          var w = tw(t);
          if (t.fr) {
            var nw = width(t.num), dw = width(t.den), nc = col + Math.floor((w - nw) / 2), dc = col + Math.floor((w - dw) / 2);
            t.num.forEach(function (u, i) { var x = cellHTML(u, cls); html += '<div class="' + x.c + '" style="grid-area:' + row + '/' + (nc + i + 1) + '">' + x.h + '</div>'; });
            t.den.forEach(function (u, i) { var x = cellHTML(u, cls); html += '<div class="' + x.c + '" style="grid-area:' + (row + 1) + '/' + (dc + i + 1) + '">' + x.h + '</div>'; });
            html += '<div class="kfrbar" style="grid-area:' + row + '/' + (col + 1) + '/span 1/span ' + w + '"></div>';
          } else if (t.word) {
            html += '<div class="kword' + (t.b ? ' kbold' : '') + '" style="grid-area:' + row + '/' + (col + 1) + '/span ' + h + '/span ' + w + '">' + t.word + '</div>';
          } else {
            var x = cellHTML(t, cls + (cls && col === BAR ? ' kbarpad' : '')); html += '<div class="' + x.c + '" style="grid-area:' + row + '/' + (col + 1) + '/span ' + h + '">' + x.h + '</div>';
          }
          col += w;
        });
      }
      if (r.lab) html += '<div class="kc klab" style="grid-area:' + row + '/1/span ' + h + '">' + r.lab + '</div>';
      place(r.L, EQ - width(r.L), '');
      if (r.eq) html += '<div class="kc" style="grid-area:' + row + '/' + (EQ + 1) + '/span ' + h + '">=</div>';
      place(r.R, EQ + 1, '');
      if (isEq && (r.op.length || r.hint || r.eq)) html += '<div class="kc kbar' + (r.op.length ? ' kop' : '') + '" style="grid-area:' + row + '/' + (BAR + 1) + '/span ' + h + '"></div>';
      if (r.op.length) place(r.op, BAR, 'kop kopx');
      if (r.hint) html += '<div class="khint2" style="grid-area:' + row + '/' + (BAR + 1) + '/span ' + h + '/span ' + (W - BAR) + '">' + r.hint + '</div>';
      row += h;
    });
    var box = document.createElement('div'); box.className = 'k-static';
    box.setAttribute('role', 'img'); box.setAttribute('aria-label', g.textContent.replace(/\s+/g, ' ').trim());
    box.innerHTML = '<div class="k-paper"><div class="k-grid" style="grid-template-columns:repeat(' + W + ',var(--k));grid-template-rows:repeat(' + (row - 1) + ',var(--k))">' + html + '</div></div>';
    g.parentNode.insertBefore(box, g); g.classList.add('eqg-src');
    box._W = W; fit(box);
    if (window.ResizeObserver) new ResizeObserver(function () { fit(box); }).observe(box.parentNode);
  }

  function init() {
    document.querySelectorAll('.eqg:not(.eqg-src)').forEach(function (g) { try { karoize(g); } catch (e) { if (window.console) console.warn('karo', e); } });

    document.querySelectorAll('[data-karo]').forEach(function (el) { window.KaroT = new Trainer(el); });
    document.querySelectorAll('[data-karo-ex]').forEach(function (el) { renderStatic(el, JSON.parse(el.getAttribute('data-karo-ex'))); });
  }
  window.KaroTest = { midLine: midLine, parse: parse, lstr: lstr, next: next, makeTask: makeTask, simple: simple, parseOp: parseOp, apply: apply, cellsOf: cellsOf };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
