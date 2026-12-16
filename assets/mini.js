/* Kleine Parabel-Labore: immer nur EIN Regler (a, d, e oder c), damit die Wirkung direkt sichtbar wird.
   Markup: <div class="mini" data-k="e|a|d|c|n" data-v="0"></div> */
(function () {
  var css = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };
  var fz = function (v) { var r = Math.round(v * 100) / 100; if (Object.is(r, -0)) r = 0; return String(r).replace('.', ',').replace('-', '−'); };
  var K = {
    e: { min: -5, max: 5, step: 0.5, v: 2, t: 'Verschiebe mit e nach oben oder unten',
         f: function (v) { return function (x) { return x * x + v; }; }, eq: function (v) { return 'y = x²' + (v ? (v > 0 ? ' + ' : ' − ') + fz(Math.abs(v)) : ''); },
         s: function (v) { return [0, v]; }, say: function (v) { return v === 0 ? 'e = 0: genau die Normalparabel.' : 'e = ' + fz(v) + ': Die Parabel ist um ' + fz(Math.abs(v)) + (v > 0 ? ' nach oben' : ' nach unten') + ' verschoben. S(0 | ' + fz(v) + ')'; } },
    a: { min: -3, max: 3, step: 0.25, v: 2, t: 'Verändere a: schmaler, breiter, nach unten',
         f: function (v) { return function (x) { return v * x * x; }; }, eq: function (v) { return 'y = ' + (v === 1 ? '' : v === -1 ? '−' : fz(v)) + 'x²'; },
         s: function () { return [0, 0]; }, say: function (v) { return v === 0 ? 'a = 0: keine Parabel mehr, sondern die x-Achse.' : 'a = ' + fz(v) + ': ' + (v < 0 ? 'nach unten geöffnet, ' : 'nach oben geöffnet, ') + (Math.abs(v) > 1 ? 'gestreckt (schmaler).' : Math.abs(v) < 1 ? 'gestaucht (breiter).' : 'so breit wie die Normalparabel.'); } },
    d: { min: -5, max: 5, step: 0.5, v: 2, t: 'Verschiebe mit d nach links oder rechts',
         f: function (v) { return function (x) { return (x - v) * (x - v); }; }, eq: function (v) { return v === 0 ? 'y = x²' : 'y = (x ' + (v > 0 ? '− ' : '+ ') + fz(Math.abs(v)) + ')²'; },
         s: function (v) { return [v, 0]; }, say: function (v) { return v === 0 ? 'd = 0: genau die Normalparabel.' : 'd = ' + fz(v) + ': um ' + fz(Math.abs(v)) + (v > 0 ? ' nach rechts' : ' nach links') + ' verschoben. Achtung: In der Klammer steht ' + (v > 0 ? '„x − ' : '„x + ') + fz(Math.abs(v)) + '“. S(' + fz(v) + ' | 0)'; } },
    c: { min: -5, max: 5, step: 0.5, v: 3, t: 'Verändere c: Wo schneidet die Parabel die y-Achse?',
         f: function (v) { return function (x) { return x * x - 2 * x + v; }; }, eq: function (v) { return 'y = x² − 2x' + (v ? (v > 0 ? ' + ' : ' − ') + fz(Math.abs(v)) : ''); },
         s: function (v) { return [0, v]; }, pt: 'y', say: function (v) { return 'c = ' + fz(v) + ': Der Graph schneidet die y-Achse bei (0 | ' + fz(v) + '). Die Form bleibt gleich.'; } },
    n: { min: -5, max: 5, step: 0.5, v: -4, t: 'Verändere e: Wie viele Nullstellen gibt es?',
         f: function (v) { return function (x) { return x * x + v; }; }, eq: function (v) { return 'y = x²' + (v ? (v > 0 ? ' + ' : ' − ') + fz(Math.abs(v)) : ''); },
         s: function (v) { return [0, v]; }, roots: true,
         say: function (v) { if (v > 0) return 'Der Scheitelpunkt liegt über der x-Achse: keine Nullstelle.'; if (v === 0) return 'Der Scheitelpunkt liegt auf der x-Achse: genau eine Nullstelle, x = 0.'; var r = Math.sqrt(-v); return 'Der Scheitelpunkt liegt unter der x-Achse: zwei Nullstellen, x ≈ ' + fz(-r) + ' und x ≈ ' + fz(r) + '.'; } }
  };
  function draw(cv, k, v) {
    var c = cv.getContext('2d'), dpr = window.devicePixelRatio || 1, Wc = cv.clientWidth, Hc = cv.clientHeight;
    if (cv.width !== Math.round(Wc * dpr)) { cv.width = Math.round(Wc * dpr); cv.height = Math.round(Hc * dpr); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var xmin = -6, xmax = 6, ymin = -6, ymax = 7;
    var X = function (x) { return (x - xmin) / (xmax - xmin) * Wc; }, Y = function (y) { return Hc - (y - ymin) / (ymax - ymin) * Hc; };
    c.fillStyle = css('--paper'); c.fillRect(0, 0, Wc, Hc);
    c.strokeStyle = css('--grid'); c.lineWidth = 1;
    for (var x = xmin; x <= xmax; x++) { c.beginPath(); c.moveTo(X(x), 0); c.lineTo(X(x), Hc); c.stroke(); }
    for (var y = ymin; y <= ymax; y++) { c.beginPath(); c.moveTo(0, Y(y)); c.lineTo(Wc, Y(y)); c.stroke(); }
    c.strokeStyle = css('--fg'); c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, Y(0)); c.lineTo(Wc, Y(0)); c.moveTo(X(0), 0); c.lineTo(X(0), Hc); c.stroke();
    c.fillStyle = css('--muted'); c.font = '12px ' + css('--f-mono'); c.textAlign = 'center';
    for (x = xmin; x <= xmax; x += 2) if (x) c.fillText(String(x).replace('-', '−'), X(x), Y(0) + 15);
    c.textAlign = 'right'; for (y = -6; y <= 6; y += 2) if (y) c.fillText(String(y).replace('-', '−'), X(0) - 5, Y(y) + 4);
    function curve(f, col, w, dash) {
      c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash || []); c.beginPath(); var st = false;
      for (var i = 0; i <= 400; i++) { var xx = xmin + (xmax - xmin) * i / 400, yy = f(xx); if (yy < ymin - 3 || yy > ymax + 3) { st = false; continue; } if (!st) { c.moveTo(X(xx), Y(yy)); st = true; } else c.lineTo(X(xx), Y(yy)); }
      c.stroke(); c.setLineDash([]);
    }
    if (k !== 'c') curve(function (x) { return x * x; }, css('--muted'), 2, [6, 5]);
    curve(K[k].f(v), css('--blue'), 3.5);
    var p = K[k].s(v); c.fillStyle = css('--red'); c.beginPath(); c.arc(X(p[0]), Y(p[1]), 6, 0, 7); c.fill();
    if (K[k].roots && v <= 0) { var r = Math.sqrt(-v); c.fillStyle = css('--green'); [-r, r].forEach(function (q) { c.beginPath(); c.arc(X(q), Y(0), 6, 0, 7); c.fill(); }); }
  }
  function build(el) {
    var k = el.getAttribute('data-k'), d = K[k]; if (!d) return;
    var v = el.hasAttribute('data-v') ? parseFloat(el.getAttribute('data-v')) : d.v;
    el.classList.add('block');
    el.innerHTML = '<h3>Ausprobieren: ' + d.t + '</h3>' +
      '<p class="mini-eq" aria-live="polite"></p><canvas class="mini-cv" role="img" aria-label="Graph"></canvas>' +
      '<div class="mini-ctl"><button type="button" class="btn mini-m" aria-label="kleiner">−</button>' +
      '<label class="mini-l"><span>' + (k === 'n' ? 'e' : k) + ' =</span> <b class="mini-val"></b><input type="range" min="' + d.min + '" max="' + d.max + '" step="' + d.step + '"></label>' +
      '<button type="button" class="btn mini-p" aria-label="größer">+</button></div><p class="mini-say"></p>' +
      '<p class="mini-key"><span class="k1"></span> Normalparabel y = x² · <span class="k2"></span> deine Parabel · <span class="k3"></span> ' + (k === 'c' ? 'Schnittpunkt mit der y-Achse' : 'Scheitelpunkt') + (k === 'n' ? ' · <span class="k4"></span> Nullstellen' : '') + '</p>';
    if (k === 'c') el.querySelector('.k1').parentNode.innerHTML = '<span class="k2"></span> deine Parabel · <span class="k3"></span> Schnittpunkt mit der y-Achse';
    var cv = el.querySelector('canvas'), inp = el.querySelector('input'), eq = el.querySelector('.mini-eq'), val = el.querySelector('.mini-val'), say = el.querySelector('.mini-say');
    function upd() { v = parseFloat(inp.value); eq.textContent = d.eq(v); val.textContent = fz(v); say.textContent = d.say(v); draw(cv, k, v); }
    inp.value = v; inp.addEventListener('input', upd);
    el.querySelector('.mini-m').addEventListener('click', function () { inp.value = Math.max(d.min, parseFloat(inp.value) - d.step); upd(); });
    el.querySelector('.mini-p').addEventListener('click', function () { inp.value = Math.min(d.max, parseFloat(inp.value) + d.step); upd(); });
    upd();
    new MutationObserver(function () { draw(cv, k, parseFloat(inp.value)); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    window.addEventListener('resize', function () { draw(cv, k, parseFloat(inp.value)); });
    // sichtbar geworden (Reiter/Schritt): neu zeichnen
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) draw(cv, k, parseFloat(inp.value)); }); }).observe(cv);
  }
  function init() { document.querySelectorAll('.plab[data-k]').forEach(build); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
