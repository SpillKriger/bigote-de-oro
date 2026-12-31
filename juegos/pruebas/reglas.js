// Juega miles de partidas al azar y revisa que ninguna se atore ni pierda fichas.  node pruebas/reglas.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const src = ['base', 'cepa', 'veinte', 'fauna', 'panal', 'aterriza', 'eco', 'turbo', 'boveda', 'medio', 'mina', 'aduana', 'apagon'].map(f => fs.readFileSync(path.join(__dirname, '..', f + '.js'), 'utf8')).join('\n');
let t = 0; const { JUEGOS } = vm.runInNewContext(src + '\nRELOJ=()=>T();({JUEGOS})', { T: () => t, Math, console });
const gente = (n, bot) => [...Array(n)].map((_, i) => ({ id: 'p' + i, nombre: 'P' + i, bot }));
const pick = l => l[Math.floor(Math.random() * l.length)];
// cuentas conocidas
const V = JUEGOS.veinte, c = (...v) => v.map(x => ({ v: x, c: 0 }));
assert.equal(V.cuenta({ cartas: c(4, 5, 2, 2), ops: ['*', '+', '-'] }, { n: [0, 1, 2, 3], o: [0, 1, 2], r: -1 }), 20);
assert.equal(V.cuenta({ cartas: c(9, 6, 3, 0), raiz: true, ops: ['-', '/', '+'] }, { n: [0, 1, 2, 3], o: [0, 1, 2], r: 0 }), 1);
assert(Number.isNaN(V.cuenta({ cartas: c(4, 0, 2, 2), ops: ['/', '+', '-'] }, { n: [0, 1, 2, 3], o: [0, 1, 2], r: -1 })));
assert.equal(JUEGOS.panal.MAPAS[1].LINEAS.length, 27); assert.equal(JUEGOS.panal.MAPAS[0].LINEAS.length, 19); assert.equal(JUEGOS.fauna.LINEAS.length, 48);
const M = +process.argv[2] || 300;
// Cepa Cero, con gente que juega más o menos con sentido
for (let n = 5; n <= 12; n++) {
  const g = { bien: 0, mal: 0 }, por = {}; let rondas = 0, coy = 0;
  for (let k = 0; k < M; k++) {
    const st = JUEGOS.cepa.crea(gente(n), { ritmo: 1 }); let pasos = 0;
    while (st.fase != 'fin') {
      assert(++pasos < 200, 'cepa atorada');
      if (st.fase == 'secreto') for (const j of st.js.filter(j => j.vivo)) {
        const v = JUEGOS.cepa.vista(st, j.id), ot = v.js.filter(x => x.vivo && x.id != j.id && !x.rol);
        assert(j.rol == 'sab' || v.js.filter(x => x.vivo && x.rol == 'sab').length == 0);
        if (ot.length) { const nv = ot.filter(x => !(j.vio ??= []).includes(x.id)), o = j.bueno && ot.find(x => x.id == j.bueno) || pick(nv.length ? nv : ot); j.vio.push(o.id); JUEGOS.cepa.accion(st, j.id, { t: 'meta', a: o.id }); j.prob = o.id; }
        if (j.rol == 'sab') { if (st.ronda == 3 && ot.length) JUEGOS.cepa.accion(st, j.id, { t: 'dardo', a: pick(ot).id }); if (j.inf && j.antidoto) JUEGOS.cepa.accion(st, j.id, { t: 'antidoto', a: j.id }); }
      }
      const a = st.cura; JUEGOS.cepa.vence(st); if (st.cura > a) st.js.forEach(j => { if (j.rol == 'lab' && st.js.find(x => x.id == j.prob)?.inmune) j.bueno = j.prob; });
      JUEGOS.cepa.vista(st, null);
    }
    g[st.gana]++; por[st.porque] = (por[st.porque] || 0) + 1; rondas += st.ronda; coy += st.js.some(j => j.rol == 'coy' && j.salio);
  }
  console.log('cepa', n, JSON.stringify(g), 'rondas', (rondas / M).toFixed(1), 'coyote sale', (coy / M).toFixed(2), JSON.stringify(por));
}
function maquinas(id, n, largo, revisa, mas) {
  const J = JUEGOS[id], st = J.crea(gente(n, true), { ritmo: 1, largo, ...mas }); let p = 0;
  while (st.fase != 'fin') {
    assert(++p < 5000, id + ' atorado en ' + st.fase); let hizo = false;
    for (const j of st.js) { const a = Math.random() < .97 && J.maquina(st, j.id); if (a) { J.accion(st, j.id, a); hizo = true; } revisa?.(st); }
    if (!hizo) J.vence(st);
    st.js.forEach(j => J.vista(st, j.id)); J.vista(st, null);
  }
  return st;
}
let pr = 0, ret = 0; for (let k = 0; k < M / 5; k++) { const n = 2 + k % 7, st = maquinas('veinte', n, k % 3, s => { assert.equal(s.js.reduce((a, j) => a + j.fichas - j.prest * 10, 0) + s.bote, n * 15); s.js.forEach(j => assert(j.fichas >= 0)); }); pr += st.js.reduce((a, j) => a + j.prest, 0) / n; }
console.log('veinte ok, préstamos por persona', (pr / (M / 5)).toFixed(2));
const pf = []; for (let k = 0; k < M; k++) { const st = maquinas('fauna', 3 + k % 8, k % 3); st.js.forEach(j => { assert(j.cred >= 0); pf.push(j.pts); }); }
console.log('fauna ok, puntos', JSON.stringify(pf.reduce((o, x) => (o[x] = (o[x] || 0) + 1, o), {})));
let so = [], ha = 0, tot = 0; for (let k = 0; k < M; k++) {
  const J = JUEGOS.panal, st = J.crea(gente(1 + k % 5), { ritmo: 1, largo: k % 3, nivel: k % 3, elim: k % 2 }); let p = 0;
  while (st.fase != 'fin') { assert(++p < 500, 'panal atorado'); if (st.fase != 'memoriza' && st.fase != 'cierre') assert(!J.vista(st, 'p0').num); if (st.fase == 'busca') { so.push(st.sol.length); if (Math.random() < .8) { const q = pick(st.js.filter(j => j.vivo)).id; J.accion(st, q, { t: 'zumba' }); if (st.fase == 'responde') { J.accion(st, q, { t: 'resp', c: Math.random() < .6 ? st.sol.find(l => !st.hechas.some(h => h.l.join() == l.join())) : [0, 1, 5].slice(0, st.chico ? 2 : 3) }); continue; } } } J.vence(st); }
}
console.log('panal ok, soluciones mín/máx', Math.min(...so), Math.max(...so));

// Eliminación en Uno o Veinte: nadie recibe préstamos y las fichas nunca se pierden
let fu = 0; for (let k = 0; k < M / 5; k++) { const n = 2 + k % 7, st = maquinas('veinte', n, k % 3, s => { assert.equal(s.js.reduce((a, j) => a + j.fichas, 0) + s.bote, n * 15); s.js.forEach(j => assert(j.fichas >= 0 && !j.prest)); }, { elim: 1 }); fu += st.js.filter(j => !j.vivo).length / n; }
console.log('veinte con eliminación ok, sale en promedio', (fu / (M / 5) * 100).toFixed(0) + '%');
for (let k = 0; k < M / 3; k++) { const st = maquinas('fauna', 3 + k % 8, k % 3, null, { nivel: 0 }); st.js.forEach(j => assert(!j.doble && j.cond === null)); }
// Aterrizaje y Hiperreflejos
for (const elim of [0, 1]) for (const id of ['aterriza', 'turbo']) { let r = 0, v = 0; for (let k = 0; k < M; k++) { const n = 3 + k % 10, st = maquinas(id, n, k % 3, null, { elim, nivel: 1 }); r += st.ronda; const w = st.js.filter(j => j.vivo).length; v += w; if (id == 'aterriza' && elim) assert(w >= 2); if (!elim) assert.equal(w, n); } console.log(id, elim ? 'con eliminación' : 'sin', 'rondas', (r / M).toFixed(1), 'quedan', (v / M).toFixed(1)); }
for (let k = 0; k < M * 20; k++) for (const [q, f] of Object.entries(JUEGOS.turbo.ORDEN)) { const o = f(); if (q == 'nada') { assert.equal(o.bien, -1); continue; } assert(o.bien in o.op, q); const t = o.op.map(x => x.t); if (q != 'distinto') assert.equal(new Set(t).size, 4, q + t); if (q == 'par') assert.equal(t.filter(x => x % 2 == t[o.bien] % 2).length, 1); if (q == 'distinto') assert.equal(t.filter(x => x == t[o.bien]).length, 1); }
// Eco: la señal nunca viaja mientras se repite
for (let k = 0; k < M; k++) { const J = JUEGOS.eco, n = 1 + k % 6, st = J.crea(gente(n), { ritmo: 1, largo: k % 3, nivel: k % 2, elim: k % 4 > 1 }); let p = 0; while (st.fase != 'fin') { assert(++p < 400, 'eco atorado'); if (st.fase == 'repite') { assert(!J.vista(st, 'p0').sec); const b = st.reves ? [...st.sec].reverse() : st.sec; for (const j of st.js) if (Math.random() < .9) J.accion(st, j.id, { t: 'eco', v: Math.random() < .8 ? [...b] : b.map(() => 0) }); if (st.fase != 'repite') continue; } J.vence(st); } }
console.log('eco ok');
// La Bóveda: cada problema tiene una respuesta y no se filtra
const tp = {}; for (const [q, f] of Object.entries(JUEGOS.boveda.T)) for (let k = 0; k < Math.min(M, 200); k++) { const o = f({}); assert(o.resp && o.porque && o.texto, q); if (o.op) assert.equal(o.op.filter(x => x == o.resp).length, 1); else assert(/^\d+$/.test(o.resp), q + o.resp); (tp[q] ??= []).push(o.pistas.length); if (!k) console.log(' ', q, JSON.stringify(o)); }
for (let k = 0; k < M; k++) { const J = JUEGOS.boveda, n = 1 + k % 8, st = J.crea(gente(n), { ritmo: 1, largo: k % 3, nivel: 2, elim: k % 2 }); let p = 0; while (st.fase != 'fin') { assert(++p < 100); if (st.fase == 'problema') { const v = J.vista(st, 'p0'); assert(!('resp' in v.q) && !('porque' in v.q)); for (const j of st.js) if (Math.random() < .7) J.accion(st, j.id, { t: 'abre', v: Math.random() < .6 ? st.q.resp : 'x' }); if (st.fase != 'problema') continue; } J.vence(st); } }
console.log('bóveda ok');

// Punto Medio: cuentas conocidas
{ const m = JUEGOS.medio.medio, f = l => JSON.stringify([m(l).centro, m(l).junto]); assert.equal(f([5, 9, 17, 21, 28]), '[[17],[9,21]]'); assert.equal(f([4, 8, 10, 20]), '[[8,10],[4,20]]'); assert.equal(f([7, 7, 3]), '[[3],[]]'); assert.equal(f([7, 7]), '[[],[]]'); assert.equal(f([]), '[[],[]]'); }
for (const elim of [0, 1]) for (const id of ['medio', 'mina', 'aduana']) {
  let r = 0, q = 0, pts = 0, caen = 0, minas = 0, u = null, cap = 0, otros = 0;
  for (let k = 0; k < M; k++) {
    const n = (id == 'mina' ? 2 : 3) + k % 10; u = null;
    const st = maquinas(id, n, k % 3, s => {
      if (id == 'mina') { if (s.fase == 'cierre' && u != s.ronda) { u = s.ronda; minas++; caen += s.motivo == 'derrumbe'; } if (s.fase == 'cava') { const cr = s.camino.reduce((a, c) => a + (c.n || 0), 0), en = s.js.reduce((a, j) => a + j.bolsa + (j.den ? 0 : j.gano), 0) + s.resto; assert.equal(cr, en, 'se pierden cristales'); } }
      if (id == 'aduana') { const o = s.js.find(j => j.vivo && j.id != s.quien), v = J => JUEGOS.aduana.vista(s, J); if (s.fase == 'pregunta') { assert(!('contra' in v(o.id)) && !('ilegal' in v(null)) && 'contra' in v(s.quien)); } if (s.fase == 'revela' && u != s.ronda) { u = s.ronda; const c = s.js.find(j => j.id == s.quien); cap += c.gano; } }
      if (id == 'medio' && s.fase == 'elige') assert(!('va' in JUEGOS.medio.vista(s, 'p0').js[1]));
    }, { elim, nivel: k % 3 });
    r += st.ronda; q += st.js.filter(j => j.vivo).length; pts += st.js.reduce((a, j) => a + j.pts, 0) / n;
    if (elim) assert(st.js.filter(j => j.vivo).length >= 2); else assert.equal(st.js.filter(j => j.vivo).length, n);
  }
  console.log(id, elim ? 'con eliminación' : 'sin', 'rondas', (r / M).toFixed(1), 'quedan', (q / M).toFixed(1), 'puntos', (pts / M).toFixed(1), id == 'mina' ? 'derrumbes ' + (caen / minas).toFixed(2) : id == 'aduana' ? 'por capitanía ' + (cap / r).toFixed(1) : '');
}
// Apagón: siempre cambia algo, la solución es esa y no se filtra
for (let k = 0; k < M; k++) { const J = JUEGOS.apagon, n = 1 + k % 6, st = J.crea(gente(n), { ritmo: 1, largo: k % 3, nivel: k % 3, elim: k % 4 > 1 }); let p = 0; while (st.fase != 'fin') { assert(++p < 400, 'apagón atorado'); assert.deepEqual([...st.antes.keys()].filter(i => st.antes[i] != st.ahora[i]).join(), [...st.sol].sort((a, b) => a - b).join()); assert.equal(new Set(st.ahora).size, st.ahora.length); if (st.fase == 'busca') { const v = J.vista(st, 'p0'); assert(!('sol' in v) && !('antes' in v)); for (const j of st.js) if (Math.random() < .9) J.accion(st, j.id, { t: 'cosa', i: Math.random() < .8 ? st.sol[0] : 0, ms: 900 }); if (st.fase != 'busca') continue; } if (st.fase == 'oscuro') assert(!J.vista(st, 'p0').cosas); J.vence(st); } }
console.log('apagón ok');
