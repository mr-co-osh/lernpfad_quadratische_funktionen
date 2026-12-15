/* Dunkelmodus und Vollbild für alle Seiten des Lernpfads.
   Die Wahl (hell/dunkel) bleibt nur in diesem Browser gespeichert (localStorage), sonst gilt die Einstellung des Geräts. */
(function () {
  var KEY = 'qf-theme', root = document.documentElement;
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  var s = saved();
  if (s === 'dark' || s === 'light') root.setAttribute('data-theme', s);

  function isDark() {
    var t = root.getAttribute('data-theme');
    if (t) return t === 'dark';
    return !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  }
  var fsEl = function () { return document.fullscreenElement || document.webkitFullscreenElement || null; };
  var fsOk = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);

  function build() {
    if (document.getElementById('qfUi')) return;
    var bar = document.createElement('div');
    bar.id = 'qfUi'; bar.className = 'qf-ui'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Anzeige');
    var bt = document.createElement('button'); bt.type = 'button'; bt.id = 'qfTheme';
    bar.appendChild(bt);
    var bf = null;
    if (fsOk) { bf = document.createElement('button'); bf.type = 'button'; bf.id = 'qfFull'; bar.appendChild(bf); }
    var host = document.querySelector('.mini-bar') || document.querySelector('.home-head');
    if (host) host.appendChild(bar); else { bar.className += ' float'; document.body.appendChild(bar); }

    function paint() {
      var d = isDark();
      bt.innerHTML = d ? '<span aria-hidden="true">☀</span><span class="qf-l">Hell</span>' : '<span aria-hidden="true">☾</span><span class="qf-l">Dunkel</span>';
      bt.title = d ? 'Hellen Modus einschalten' : 'Dunkelmodus einschalten';
      bt.setAttribute('aria-label', bt.title);
      if (bf) {
        var on = !!fsEl();
        bf.innerHTML = on ? '<span aria-hidden="true">✕</span><span class="qf-l">Vollbild aus</span>' : '<span aria-hidden="true">⛶</span><span class="qf-l">Vollbild</span>';
        bf.title = on ? 'Vollbild beenden' : 'Vollbild';
        bf.setAttribute('aria-label', bf.title);
        bf.setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    }
    bt.addEventListener('click', function () {
      var next = isDark() ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
      paint();
    });
    if (bf) bf.addEventListener('click', function () {
      try {
        if (fsEl()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
        else {
          var r = root.requestFullscreen ? root.requestFullscreen() : (root.webkitRequestFullscreen && root.webkitRequestFullscreen());
          if (r && r.catch) r.catch(function () {});
        }
      } catch (e) {}
    });
    document.addEventListener('fullscreenchange', paint);
    document.addEventListener('webkitfullscreenchange', paint);
    if (window.matchMedia) {
      var mq = matchMedia('(prefers-color-scheme: dark)');
      if (mq.addEventListener) mq.addEventListener('change', paint); else if (mq.addListener) mq.addListener(paint);
    }
    paint();
  }
  // Eingabefelder der Trainer wachsen mit der Eingabe
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t && t.classList && t.classList.contains('st-in') && !t.classList.contains('gt-free')) t.style.width = Math.max(3.6, t.value.length + 1.6) + 'ch';
  });
  // Reiter auf den Baustein-Seiten
  function tabs() {
    var bar = document.querySelector('.ptabs'); if (!bar) return;
    var btns = [].slice.call(bar.querySelectorAll('[role=tab]'));
    function sel(id, scroll) {
      btns.forEach(function (b) {
        var on = b.id === id; b.setAttribute('aria-selected', on ? 'true' : 'false');
        var p = document.getElementById(b.getAttribute('aria-controls')); if (p) p.hidden = !on;
      });
      try { sessionStorage.setItem('qf-tab-' + location.pathname, id); } catch (e) {}
      if (scroll) { var t = bar.getBoundingClientRect().top; if (t < 0 || t > innerHeight / 2) bar.scrollIntoView({ block: 'start' }); }
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { sel(b.id, true); }); });
    document.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { sel(b.getAttribute('data-go'), true); }); });
    function fromHash() {
      var h = location.hash.slice(1), el = h && document.getElementById(h), p = el && el.closest && el.closest('.ppanel');
      if (p) { var b = document.querySelector('[aria-controls="' + p.id + '"]'); if (b) { sel(b.id, false); setTimeout(function () { el.scrollIntoView(); }, 0); return true; } }
      return false;
    }
    if (!fromHash()) { var s = null; try { s = sessionStorage.getItem('qf-tab-' + location.pathname); } catch (e) {} if (s && document.getElementById(s)) sel(s, false); }
    window.addEventListener('hashchange', fromHash);
  }
  // Auf Handy und Tablet: „Verstehen“ als Schritte (eine Karte nach der anderen), „Üben“ nach Stufen
  function steps() {
    var pv = document.getElementById('pan-v');
    if (pv) {
      var items = [];
      [].slice.call(pv.children).forEach(function (c) {
        if (c.classList.contains('pnext') || c.classList.contains('pk-tip')) return;
        if (c.classList.contains('grid2')) [].slice.call(c.children).forEach(function (g) { items.push(g); });
        else items.push(c);
      });
      if (items.length > 1) {
        pv.classList.add('has-steps');
        var nav = document.createElement('div'); nav.className = 'stepnav';
        nav.innerHTML = '<button type="button" class="btn sb">← Zurück</button><span class="sn" aria-live="polite"></span><button type="button" class="btn primary sf">Weiter →</button>';
        pv.appendChild(nav);
        var i = 0, sb = nav.querySelector('.sb'), sf = nav.querySelector('.sf'), sn = nav.querySelector('.sn');
        var title = function (el) { var h = el.querySelector('h3,b,strong'); return h ? h.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) : ''; };
        function show(k, scroll) {
          i = Math.max(0, Math.min(items.length - 1, k));
          items.forEach(function (el, j) { el.classList.toggle('step-off', j !== i); });
          sn.textContent = (i + 1) + ' von ' + items.length;
          sb.disabled = i === 0;
          sf.textContent = i === items.length - 1 ? 'Weiter zum Üben →' : 'Weiter →';
          if (scroll) { var t = document.querySelector('.ptabs'); if (t && t.getBoundingClientRect().top < 0) t.scrollIntoView({ block: 'start' }); }
        }
        sb.addEventListener('click', function () { show(i - 1, true); });
        sf.addEventListener('click', function () {
          if (i === items.length - 1) { var u = document.getElementById('tab-u'); if (u) u.click(); }
          else show(i + 1, true);
        });
        show(0, false);
      }
    }
    [].slice.call(document.querySelectorAll('#pan-u .practice, .fuev-sol .practice')).forEach(function (pr) {
      var always = !!pr.closest('.fuev-sol');
      var cols = [].slice.call(pr.querySelectorAll(':scope > .lvlcol'));
      if (cols.length > 1) {
        var lv = document.createElement('div'); lv.className = 'lvltabs'; lv.setAttribute('role', 'group'); lv.setAttribute('aria-label', 'Schwierigkeit');
        cols.forEach(function (c, j) {
          var l = c.querySelector('.lvl'), b = document.createElement('button');
          b.type = 'button'; b.textContent = l ? l.textContent.trim() : 'Stufe ' + (j + 1);
          b.className = c.classList.contains('mild') ? 'mild' : c.classList.contains('medium') ? 'medium' : c.classList.contains('spicy') ? 'spicy' : '';
          b.addEventListener('click', function () { pick(j); });
          lv.appendChild(b);
        });
        pr.parentNode.insertBefore(lv, pr); pr.classList.add('has-lvl'); if (always) { pr.classList.add('lvl-all'); lv.classList.add('lvl-all'); }
        function pick(j) {
          cols.forEach(function (c, k) { c.classList.toggle('lvl-off', k !== j); });
          [].slice.call(lv.children).forEach(function (b, k) { b.setAttribute('aria-pressed', k === j ? 'true' : 'false'); });
        }
        pick(0);
      }
    });
    // Lösungen: Knopf-Text „Lösung zeigen / ausblenden“
    [].slice.call(document.querySelectorAll('.fuev-sol details')).forEach(function (d) {
      var s = d.querySelector('summary'); if (!s || s.querySelector('.solbtn')) return;
      // Abbildungen gehören zur Aufgabe: sichtbar machen, auch wenn die Lösung zu ist
      var sol = d.querySelector('.sol'), im = sol && sol.firstElementChild && sol.firstElementChild.tagName === 'IMG' ? sol.firstElementChild : null;
      var q = document.createElement('span'); q.className = 'sq';
      while (s.firstChild) q.appendChild(s.firstChild);
      if (im) { var fig = document.createElement('span'); fig.className = 'task-img'; fig.appendChild(im); q.appendChild(fig); }
      s.appendChild(q);
      var b = document.createElement('span'); b.className = 'solbtn'; b.textContent = 'Lösung zeigen';
      s.appendChild(b);
      d.addEventListener('toggle', function () { b.textContent = d.open ? 'Lösung ausblenden' : 'Lösung zeigen'; });
    });
  }
  function init() { build(); tabs(); steps(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
