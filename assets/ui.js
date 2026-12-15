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
    document.body.appendChild(bar);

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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
