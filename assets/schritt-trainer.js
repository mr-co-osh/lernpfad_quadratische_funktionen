/* Schritt-Trainer der Basis-Blöcke */
if(document.getElementById('stArea')){
  // ---------- Schritt-Trainer (Basis-Blöcke) ----------
  (function(){
    const R = (a,b) => a + Math.floor(Math.random()*(b-a+1));
    const NZ = (a,b) => { let v; do { v = R(a,b); } while(v === 0); return v; };
    const pick = a => a[Math.floor(Math.random()*a.length)];
    const f = v => { v = Math.round(v*10000)/10000; return (v < 0 ? '−' : '') + String(Math.abs(v)).replace('.', ','); };
    const par = v => v < 0 ? '(' + f(v) + ')' : f(v);
    const sgn = (v,t) => (v < 0 ? ' − ' : ' + ') + (t && Math.abs(v) === 1 ? '' : f(Math.abs(v))) + (t || '');
    const lead = (v,t) => (t && v === 1 ? '' : t && v === -1 ? '−' : f(v)) + (t || '');
    const lin = (a,b) => lead(a,'x') + (b ? sgn(b) : '');
    const poly = (a,b,c) => lead(a,'x²') + (b ? sgn(b,'x') : '') + (c ? sgn(c) : '');
    const r2 = v => Math.round(v*100)/100;
    const FR = (a,b) => '<span class="fr"><span>' + a + '</span><span>' + b + '</span></span>';
    const SH = {cx:v=>lead(v,'x'), cx2:v=>lead(v,'x²'), sx:v=>sgn(v,'x'), s:v=>sgn(v), n:v=>f(v)};
    const SIGNED = {sx:true, s:true};
    const PRE = {cx:'', cx2:'', sx:' ', s:' ', n:''}, POST = {cx:'x', cx2:'x²', sx:'x', s:'', n:''};
    const S = (a,fm,q,hh,tol) => ({slot:true, a, f:fm, q, h:hh, tol:tol || 1e-6});
    const row = (l,o,r,n) => ({l:[].concat(l), o:o || '=', r:[].concat(r), n:n || ''});
    const VZ = 'Vorzeichenregel: Plus mal Minus = Minus, Minus mal Minus = Plus.';

    const GEN = {
      zk(){
        const b = NZ(-9,9);
        if(Math.random() < 0.3){
          const k = NZ(-4,4), K = lead(k,'x');
          return {t: K + '(x' + sgn(b) + ')', rows:[
            row('', '=', [S(k,'cx2','Rechne ' + K + ' · x. Welche Zahl steht vor x²?','Jeder Teil in der Klammer wird mit ' + K + ' malgenommen. x · x = x², die Zahl bleibt stehen.'),
                          S(k*b,'sx','Rechne ' + K + ' · ' + par(b) + '. Welche Zahl steht vor x (mit Vorzeichen)?', VZ)], 'jeden Teil malnehmen')],
            fin: poly(k, k*b, 0)};
        }
        let a; do { a = NZ(-8,8); } while(a === 1);
        const c = pick([1,1,2,3]), A = a === -1 ? '−' : f(a);
        return {t: A + '(' + lin(c,b) + ')', rows:[
          row('', '=', [S(a*c,'cx','Welche Zahl steht vor x?','Jeder Teil in der Klammer wird mit ' + par(a) + ' malgenommen: ' + par(a) + ' · ' + lead(c,'x') + '. ' + VZ),
                        S(a*b,'s','Und die Zahl ohne x (mit Vorzeichen)?','Rechne ' + par(a) + ' · ' + par(b) + '. ' + VZ)], 'jeden Teil malnehmen')],
          fin: lin(a*c, a*b)};
      },
      kk(){
        let a, b; do { a = NZ(-9,9); b = NZ(-9,9); } while(a + b === 0);
        return {t:'(x' + sgn(a) + ')(x' + sgn(b) + ')', rows:[
          row('', '=', ['x²', S(b,'sx','Jeder mit jedem: x · x = x² steht schon da. Rechne x · ' + par(b) + ' = ?x','Das x aus der ersten Klammer mal die ' + par(b) + ' aus der zweiten.'),
                        S(a,'sx','Jetzt ' + par(a) + ' · x = ?x','Die Zahl aus der ersten Klammer mal das x aus der zweiten.'),
                        S(a*b,'s','Und ' + par(a) + ' · ' + par(b) + ' = ? (mit Vorzeichen)', VZ)], 'jeder mit jedem'),
          row('', '=', ['x²', S(a+b,'sx','Fasse die x-Glieder zusammen: ?x','Rechne ' + f(b) + sgn(a) + '.'), sgn(a*b)], 'zusammenfassen')],
          fin: poly(1, a+b, a*b)};
      },
      bin(){
        // Aufbau wie bei der Scheitelpunktform: a(x ± d)² + e  →  Normalform
        const d = R(1,9), m = pick([1,-1]), D = m*d;            // Klammer (x + D)
        const k = pick(['p','p','pe','pe','a','ae']);
        const a = (k === 'a' || k === 'ae') ? pick([2,3,-1,-2]) : 1;
        let e = (k === 'pe' || k === 'ae') ? NZ(-9,9) : 0;
        if(e && d*d*a + e === 0) e = e > 0 ? e + 1 : e - 1;
        const A = a === 1 ? '' : a === -1 ? '−' : f(a);
        const kl = '(x' + sgn(D) + ')²', task = A + kl + (e ? sgn(e) : '');
        const nr = D > 0 ? '1. binomische Formel' : '2. binomische Formel';
        const hm = (D > 0 ? '1. binomische Formel: (a + b)² = a² + 2ab + b². Hier: 2 · x · ' : '2. binomische Formel: (a − b)² = a² − 2ab + b². Hier: −2 · x · ') + d + '.';
        const hl = d + '² = ' + d + ' · ' + d + ' = ' + (d*d) + '. Ein Quadrat ist nie negativ.';
        const rows = [];
        if(a === 1){
          rows.push(row('', '=', ['x²', S(2*D,'sx','Rechne ' + kl + ' aus. Das x² steht schon da. Wie heißt das Mittelglied (mit Vorzeichen)?', hm),
                                  S(d*d,'s','Und das letzte Glied der Klammer (mit Vorzeichen)?', hl), e ? sgn(e) : ''], '① ' + nr));
          if(e) rows.push(row('', '=', ['x²', sgn(2*D,'x'), S(d*d + e,'s','Fasse zusammen: ' + sgn(d*d).trim() + ' ' + sgn(e).trim() + ' = ?', 'Rechne ' + (d*d) + sgn(e) + '.')], '③ zusammenfassen'));
        } else {
          rows.push(row('', '=', [A + '(x²', S(2*D,'sx','Rechne zuerst die Klammer ' + kl + ' aus. Mittelglied (mit Vorzeichen)?', hm),
                                  S(d*d,'s','Letztes Glied der Klammer (mit Vorzeichen)?', hl), ')' + (e ? sgn(e) : '')], '① ' + nr));
          rows.push(row('', '=', [S(a,'cx2','Nimm jedes Glied mit ' + par(a) + ' mal. Welche Zahl steht vor x²?','Das x² hat die Zahl 1 davor: ' + par(a) + ' · 1.'),
                                  S(2*D*a,'sx','Und vor x (mit Vorzeichen)?', par(a) + ' · ' + par(2*D) + '. ' + VZ),
                                  S(d*d*a,'s','Und die Zahl (mit Vorzeichen)?', par(a) + ' · ' + (d*d) + '. ' + VZ), e ? sgn(e) : ''], '② mit ' + par(a) + ' malnehmen'));
          if(e) rows.push(row('', '=', [lead(a,'x²'), sgn(2*D*a,'x'), S(d*d*a + e,'s','Fasse zusammen: ' + sgn(d*d*a).trim() + ' ' + sgn(e).trim() + ' = ?', 'Rechne ' + f(d*d*a) + sgn(e) + '.')], '③ zusammenfassen'));
        }
        return {t: task, rows, fin: poly(a, 2*D*a, d*d*a + e)};
      },
      gl(){
        const op = v => (v > 0 ? '− ' : '+ ') + f(Math.abs(v));
        if(Math.random() < 0.35) return GEN.glk();
        if(Math.random() < 0.5){
          const x = R(-9,9), b = NZ(-15,15); let a; do { a = NZ(-9,9); } while(Math.abs(a) === 1);
          const c = a*x + b;
          return {t: lin(a,b) + ' = ' + f(c), rows:[
            row(lin(a,b), '=', f(c), '| ' + op(b)),
            row(lead(a,'x'), '=', S(c-b,'n','Rechne auf beiden Seiten ' + op(b) + '. Was steht rechts?', f(c) + ' ' + op(b) + ' = ?'), '| : ' + par(a)),
            row('x', '=', S(x,'n','Teile durch ' + par(a) + '.', f(c-b) + ' : ' + par(a) + ' = ?  Minus durch Minus = Plus.'))],
            fin: 'x = ' + f(x)};
        }
        const x = R(-8,8), c = NZ(-6,6), g = pick([2,3,4,5,-2,-3]), a = c + g, b = NZ(-12,12);
        if(a === 0) return GEN.gl();
        const d = a*x + b - c*x;
        return {t: lin(a,b) + ' = ' + lin(c,d), rows:[
          row(lin(a,b), '=', lin(c,d), '| ' + (c > 0 ? '− ' : '+ ') + lead(Math.abs(c),'x')),
          row([S(g,'cx','Bringe die x-Glieder nach links: ' + lead(a,'x') + (c > 0 ? ' − ' : ' + ') + lead(Math.abs(c),'x') + ' = ?x','Rechne ' + f(a) + (c > 0 ? ' − ' : ' + ') + f(Math.abs(c)) + '.'), sgn(b)], '=', f(d), '| ' + op(b)),
          row(lead(g,'x'), '=', S(d-b,'n','Rechne auf beiden Seiten ' + op(b) + '.', f(d) + ' ' + op(b) + ' = ?'), '| : ' + par(g)),
          row('x', '=', S(x,'n','Teile durch ' + par(g) + '.', f(d-b) + ' : ' + par(g) + ' = ?'))],
          fin: 'x = ' + f(x)};
      },
      glk(){
        // Gleichung mit Klammer: a(x + b) = cx + d
        const op = v => (v > 0 ? '− ' : '+ ') + f(Math.abs(v));
        let a, c, x, b;
        do { a = NZ(-6,6); c = pick([0,0,NZ(-5,5)]); x = R(-8,8); b = NZ(-9,9); } while(Math.abs(a) < 2 || a - c === 0 || a - c === 1);
        const g = a - c, d = a*(x + b) - c*x, A = a === -1 ? '−' : f(a);
        const L = A + '(x' + sgn(b) + ')', Rt = c ? lin(c, d) : f(d);
        const rows = [row(L, '=', Rt, 'Klammer auflösen')];
        if(c){
          rows.push(row([S(a,'cx','Löse die Klammer auf: ' + par(a) + ' · x = ?x','Die Zahl vor der Klammer wird mit x malgenommen.'),
                         S(a*b,'s','Und ' + par(a) + ' · ' + par(b) + ' = ? (mit Vorzeichen)', VZ)], '=', Rt, '| ' + (c > 0 ? '− ' : '+ ') + lead(Math.abs(c),'x')));
          rows.push(row([S(g,'cx','Bringe die x-Glieder nach links: ' + lead(a,'x') + (c > 0 ? ' − ' : ' + ') + lead(Math.abs(c),'x') + ' = ?x','Rechne ' + f(a) + (c > 0 ? ' − ' : ' + ') + f(Math.abs(c)) + '.'), sgn(a*b)], '=', f(d), '| ' + op(a*b)));
        } else {
          rows.push(row([S(a,'cx','Löse die Klammer auf: ' + par(a) + ' · x = ?x','Die Zahl vor der Klammer wird mit x malgenommen.'),
                         S(a*b,'s','Und ' + par(a) + ' · ' + par(b) + ' = ? (mit Vorzeichen)', VZ)], '=', f(d), '| ' + op(a*b)));
        }
        rows.push(row(lead(g,'x'), '=', S(d - a*b,'n','Rechne auf beiden Seiten ' + op(a*b) + '.', f(d) + ' ' + op(a*b) + ' = ?'), '| : ' + par(g)));
        rows.push(row('x', '=', S(x,'n','Teile durch ' + par(g) + '.', f(d - a*b) + ' : ' + par(g) + ' = ?')));
        return {t: L + ' = ' + Rt, rows, fin: 'x = ' + f(x)};
      },
      sf(){
        const k = pick(['q','q0','aus']);
        if(k !== 'aus'){
          const n = pick([2,3,4,5,6,7,8,9,10,11,12,13,15,1.5,2.5,4.5]), q = n*n;
          const fin = [S(n,'n','Ziehe die Wurzel. Wie heißt die positive Lösung?','Welche Zahl mal sich selbst ergibt ' + f(q) + '?'), '  oder  x = ',
                       S(-n,'n','Es gibt noch eine zweite Lösung. Welche?','Auch (−' + f(n) + ')² = ' + f(q) + '.')];
          if(k === 'q') return {t:'x² = ' + f(q), rows:[row('x²', '=', f(q), '| √'), row('x', '=', fin)], fin:'x = ' + f(n) + '  oder  x = ' + f(-n)};
          return {t:'x² − ' + f(q) + ' = 0', rows:[row('x² − ' + f(q), '=', '0', '| + ' + f(q)),
            row('x²', '=', S(q,'n','Bringe die Zahl auf die rechte Seite.','Rechne auf beiden Seiten + ' + f(q) + '.'), '| √'), row('x', '=', fin)],
            fin:'x = ' + f(n) + '  oder  x = ' + f(-n)};
        }
        const a = pick([1,1,2,3]), r = NZ(-9,9), b = -a*r;
        return {t: poly(a,b,0) + ' = 0', rows:[
          row(poly(a,b,0), '=', '0', 'x ausklammern'),
          row(['x(' + lead(a,'x'), S(b,'s','Klammere x aus. Welche Zahl steht in der Klammer hinter ' + lead(a,'x') + '?','Teile jedes Glied durch x: ' + lead(a,'x²') + ' : x = ' + lead(a,'x') + ' und ' + lead(b,'x') + ' : x = ?'), ')'], '=', '0', 'ein Faktor muss 0 sein'),
          row('x', '=', ['0  oder  x = ', S(r,'n','Löse ' + lin(a,b) + ' = 0.','Rechne ' + op2(b) + ' und dann : ' + par(a) + '.')])],
          fin:'x = 0  oder  x = ' + f(r)};
        function op2(v){ return (v > 0 ? '− ' : '+ ') + f(Math.abs(v)); }
      },
      pq(){
        let x1, x2;
        do { x1 = NZ(-8,8); x2 = Math.random() < 0.15 ? x1 : NZ(-8,8); } while(((x1 + x2) % 2) || x1 + x2 === 0);
        if(x1 > x2) [x1, x2] = [x2, x1];
        const A = pick([1,1,1,-1,2]), p = -(x1+x2), q = x1*x2, hh = -p/2, D = hh*hh - q, w = Math.sqrt(D);
        const rows = [];
        if(A !== 1){
          rows.push(row(poly(A,A*p,A*q), '=', '0', '| : ' + par(A)));
          rows.push(row(['x²', S(p,'sx','Teile durch ' + par(A) + '. Welche Zahl steht jetzt vor x? (Das ist p.)','Rechne ' + f(A*p) + ' : ' + par(A) + '.'),
                         S(q,'s','Und die Zahl ohne x? (Das ist q.)','Rechne ' + f(A*q) + ' : ' + par(A) + '.')], '=', '0', 'Normalform: p und q ablesen'));
        } else {
          rows.push(row(poly(1,p,q), '=', '0', 'p und q ablesen'));
          rows.push(row('p', '=', S(p,'n','Lies p ab: die Zahl vor x, mit Vorzeichen.','Bei x² ' + (p < 0 ? '−' : '+') + ' ' + Math.abs(p) + 'x ist p = ' + (p < 0 ? '−' : '') + '…')));
          rows.push(row('q', '=', S(q,'n','Lies q ab: die Zahl ohne x, mit Vorzeichen.','Das Vorzeichen gehört dazu.')));
        }
        rows.push(row('x', '=', [S(hh,'n','Berechne −' + FR('p','2') + ' = −(' + f(p) + ') : 2.','Das Vorzeichen von p dreht sich um.'), ' ± <span class="rt">√</span><span class="rad">',
                                 S(D,'n','Berechne, was unter der Wurzel steht: (' + FR('p','2') + ')² − q = ' + par(p/2) + '² − ' + par(q) + '.','Erst ' + par(p/2) + '² = ' + f(p*p/4) + ', dann − ' + par(q) + '.'), '</span>']));
        rows.push(row('', '=', [f(hh) + ' ± ', S(w,'n','Ziehe die Wurzel aus ' + f(D) + '.','Welche Zahl mal sich selbst ergibt ' + f(D) + '?')]));
        if(D > 0){
          rows.push(row('x₁', '=', S(x1,'n','Rechne x₁ = ' + f(hh) + ' − ' + f(w) + '.','Minus-Rechnung zuerst.')));
          rows.push(row('x₂', '=', S(x2,'n','Rechne x₂ = ' + f(hh) + ' + ' + f(w) + '.','Plus-Rechnung.')));
        } else rows.push(row('x', '=', f(hh), 'unter der Wurzel 0: nur eine Lösung'));
        return {t: poly(A,A*p,A*q) + ' = 0', rows, fin: D > 0 ? 'x₁ = ' + f(x1) + ',  x₂ = ' + f(x2) : 'x = ' + f(hh)};
      },
      fw(){
        const a = pick([-0.05,-0.08,-0.12,-0.2,-0.25,-0.4,-0.6]), b = pick([0.5,0.8,1.2,1.6,2.4,2.5]), c = pick([0.4,1.5,2,2.3,1.8]), x = pick([1.5,2.5,3,3.5,4.2,5,6.5]);
        const t1 = a*x*x, t2 = b*x, y = t1 + t2 + c;
        return {t:'f(x) = ' + f(a) + 'x² + ' + f(b) + 'x + ' + f(c) + '.  Berechne f(' + f(x) + ').', rows:[
          row('f(' + f(x) + ')', '=', f(a) + ' · ' + f(x) + '² + ' + f(b) + ' · ' + f(x) + ' + ' + f(c), 'einsetzen'),
          row('', '=', [S(t1,'n','Rechne ' + f(a) + ' · ' + f(x) + '². (Erst ' + f(x) + '², dann mal ' + f(a) + '.)','Tippe ' + f(x) + '² = ' + f(x*x) + ' und dann · ' + par(a) + '. Das Ergebnis ist negativ.',0.0051),
                        ' + ', S(t2,'n','Rechne ' + f(b) + ' · ' + f(x) + '.','Taschenrechner: ' + f(b) + ' · ' + f(x) + '.',0.0051), ' + ' + f(c)], 'nicht zwischendurch runden'),
          row('', '≈', S(r2(y),'n','Addiere alles und runde auf 2 Nachkommastellen.','Rechne ' + f(r2(t1)) + ' + ' + f(r2(t2)) + ' + ' + f(c) + '.',0.0151), 'auf 2 Stellen')],
          fin:'f(' + f(x) + ') ≈ ' + f(r2(y))};
      }
    };

    let type = 'zk', task = null, slots = [], idx = 0, tries = 0, helped = false, ok = 0, all = 0;
    const area = document.getElementById('stArea'), q = document.getElementById('stQ'), fb = document.getElementById('stFb');
    const show = document.getElementById('stShow'), form = document.getElementById('stForm');
    function part(p){
      if(!p.slot) return p;
      const i = slots.indexOf(p);
      if(i < idx) return '<span class="st-done">' + SH[p.f](p.a) + '</span>';
      if(i === idx) return PRE[p.f] + '<input class="st-in' + (SIGNED[p.f] ? ' st-sign' : '') + '" id="stIn" inputmode="decimal" autocomplete="off" placeholder="' + (SIGNED[p.f] ? '±' : ' ') + '" aria-label="' + (SIGNED[p.f] ? 'Antwort mit Vorzeichen' : 'Antwort') + '">' + POST[p.f];
      return PRE[p.f] + '<span class="st-slot">?</span>' + POST[p.f];
    }
    function render(){
      const cur = idx < slots.length ? slots[idx] : null;
      let last = task.rows.length - 1;
      if(cur) last = task.rows.findIndex(r => r.l.includes(cur) || r.r.includes(cur));
      let h = '<div class="eqg">';
      task.rows.slice(0, last + 1).forEach(r => {
        h += '<span class="eqlab"></span><span class="eql">' + r.l.map(part).join('') + '</span><span class="eqo">' + r.o + '</span><span class="eqr">' + r.r.map(part).join('') + '</span><span class="eqn">' + r.n + '</span>';
      });
      h += '</div>';
      if(!cur) h += '<p class="st-fin">Ergebnis: ' + task.fin + '</p>';
      area.innerHTML = h;
      form.querySelectorAll('button[type="submit"], #stHint, #stNeg, #stPlus').forEach(b => b.hidden = !cur);
      show.hidden = !cur || tries < 2;
      q.innerHTML = cur ? '<b>Schritt ' + (idx + 1) + ' von ' + slots.length + ':</b> ' + cur.q : '';
      const inp = document.getElementById('stIn'); if(inp) inp.focus({preventScroll:true});
    }
    function fresh(){
      task = GEN[type]();
      if(task.rows[0].l.length === 1 && task.rows[0].l[0] === '') task.rows[0].l = [task.t];
      slots = []; task.rows.forEach(r => r.l.concat(r.r).forEach(p => { if(p.slot) slots.push(p); }));
      idx = 0; tries = 0; helped = false; fb.hidden = true;
      document.getElementById('stTask').textContent = (type === 'fw' ? '' : (type === 'gl' || type === 'sf' || type === 'pq' ? 'Löse: ' : 'Löse die Klammer auf: ')) + task.t;
      render();
    }
    function next(){
      idx++; tries = 0;
      if(idx >= slots.length){
        all++; if(!helped) ok++;
        document.getElementById('stScore').textContent = 'Ohne Hilfe gelöst: ' + ok + ' von ' + all;
        fb.hidden = false; fb.className = 'fb ok'; fb.innerHTML = helped ? 'Fertig! Rechne die Aufgabe jetzt noch einmal allein im Heft.' : 'Super, alles richtig! Klick auf „Neue Aufgabe“.';
      } else { fb.hidden = false; fb.className = 'fb ok'; fb.textContent = '✓ Richtig! Weiter mit dem nächsten Schritt.'; }
      render();
    }
    form.addEventListener('submit', e => {
      e.preventDefault();
      const inp = document.getElementById('stIn'); if(!inp) return;
      const raw = inp.value.trim().replace(/\s/g,'').replace(/−|–/g,'-').replace(',', '.');
      const v = parseFloat(raw);
      if(raw === '' || isNaN(v)){ fb.hidden = false; fb.className = 'fb'; fb.textContent = 'Bitte eine Zahl eingeben.'; return; }
      const s = slots[idx];
      if(SIGNED[s.f] && !/^[+-]/.test(raw)){ fb.hidden = false; fb.className = 'fb'; fb.innerHTML = '<b>Vorzeichen fehlt:</b> Schreib + oder − vor die Zahl (Tasten „+“ und „−“).'; inp.focus(); return; }
      if(Math.abs(v - s.a) <= s.tol) return next();
      tries++;
      fb.hidden = false; fb.className = 'fb'; fb.innerHTML = '✗ Noch nicht. <b>Tipp:</b> ' + s.h;
      show.hidden = tries < 2;
      inp.select();
    });
    document.getElementById('stHint').addEventListener('click', () => { const s = slots[idx]; if(!s) return; helped = true; fb.hidden = false; fb.className = 'fb'; fb.innerHTML = '<b>Tipp:</b> ' + s.h; });
    show.addEventListener('click', () => { helped = true; const s = slots[idx]; next(); fb.className = 'fb'; fb.innerHTML = 'Lösung: <b>' + SH[s.f](s.a).trim() + '</b>. ' + (idx >= slots.length ? 'Fertig! Rechne die Aufgabe jetzt noch einmal allein im Heft.' : 'Weiter geht es mit dem nächsten Schritt.'); });
    area.addEventListener('keydown', e => { if(e.key === 'Enter' && e.target.id === 'stIn'){ e.preventDefault(); if(form.requestSubmit) form.requestSubmit(); else form.dispatchEvent(new Event('submit', {cancelable:true})); } });
    document.getElementById('stNew').addEventListener('click', fresh);
    // Vorzeichen-Tasten: Auf Tablet- und Handy-Tastaturen fehlen oft + und −.
    function setSign(sg){
      const inp = document.getElementById('stIn'); if(!inp) return;
      const v = inp.value.trim().replace(/^[+\-−–]\s*/, '');
      inp.value = sg + v;
      inp.dispatchEvent(new Event('input', {bubbles:true}));
      inp.focus({preventScroll:true});
      try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch(e) {}
    }
    [['stPlus','+'],['stNeg','-']].forEach(([id, sg]) => {
      const bt = document.getElementById(id); if(!bt) return;
      bt.addEventListener('pointerdown', e => e.preventDefault());
      bt.addEventListener('click', () => setSign(sg));
    });
    function setType(t){
      type = t;
      document.querySelectorAll('#stTabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.st === t ? 'true' : 'false'));
      fresh();
    }
    document.querySelectorAll('#stTabs button').forEach(b => b.addEventListener('click', () => setType(b.dataset.st)));
    document.addEventListener('click', e => { const a = e.target.closest('a[data-st]'); if(a) setTimeout(() => setType(a.dataset.st), 0); });
    window.bbTrainer = {GEN, setType};
    var _q = new URLSearchParams(location.search).get('st');
    if (_q && GEN[_q]) {
      setType(_q);
      setTimeout(function(){ var el = document.getElementById('stTabs'); if (el) el.scrollIntoView({block:'start'}); }, 60);
    } else fresh();
  })();
}
