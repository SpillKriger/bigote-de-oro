/* FAUNA: subasta secreta por bandos. Cada quien busca formar su propio trío oculto en un tablero de 5 x 5. */
(() => {
const ANIMALES = ['Ojón', 'Pulpón', 'Antenas', 'Colmillo', 'Plumón'], VARIOS = ['Ojones', 'Pulpones', 'Antenas', 'Colmillos', 'Plumones'];
const de = (st, id) => st.js.find(j => j.id == id), N = 5;
const LINEAS = []; // tríos de casillas; casilla = columna * 5 + altura
for (let c = 0; c < N; c++) for (let f = 0; f < N; f++) for (const [x, y] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const l = [0, 1, 2].map(k => [c + x * k, f + y * k]); if (l.every(([a, b]) => a >= 0 && a < N && b >= 0 && b < N)) LINEAS.push(l.map(([a, b]) => a * N + b)); }
const altura = (t, c) => { for (let f = 0; f < N; f++) if (t[c * N + f] == null) return f; return -1; };
const libres = t => [...Array(N).keys()].filter(c => altura(t, c) >= 0);
const casa = (t, l, trio) => l.every((k, i) => t[k] === trio[i]) || l.every((k, i) => t[k] === trio[2 - i]);
const cuantos = (t, a) => t.filter(x => x === a).length;
function nota(t, j) { const ls = LINEAS.filter(l => casa(t, l, j.trio)), doble = !!j.cond && cuantos(t, j.cond[0]) > cuantos(t, j.cond[1]); return { ls, doble, pts: ls.length ? ls.length * 3 * (doble ? 2 : 1) : doble ? 1 : 0 }; }
function pareja(st) {
  if (st.turno > st.de) { st.js.forEach(j => Object.assign(j, nota(st.t, j))); pasa(st, 'fin', 0); return suena(st, 'gana'); }
  const a = st.bolsa.pop(), i = st.bolsa.findLastIndex(x => x != a); st.par = [a, i < 0 ? (a + 1) % 5 : st.bolsa.splice(i, 1)[0]];
  st.js.forEach(j => j.puja = null); st.ult = null; pasa(st, 'puja', 40); suena(st, 'voltea');
}
function remata(st) {
  const g = [0, 1].map(k => st.js.filter(j => j.puja?.g == k && j.puja.n > 0)), tot = g.map(l => l.reduce((s, j) => s + j.puja.n, 0));
  if (tot[0] == tot[1]) { const k = azar(2); st.ult = { tot, empate: true, g: k }; st.quien = null; return cae(st, saca(libres(st.t))); }
  const k = tot[0] > tot[1] ? 0 : 1; g.flat().forEach(j => j.cred -= j.puja.n);
  st.quien = g[k].sort((a, b) => b.puja.n - a.puja.n || a.puja.o - b.puja.o)[0].id; st.ult = { tot, g: k }; pasa(st, 'coloca', 30); suena(st, 'caja');
}
function cae(st, c) { const f = altura(st.t, c); st.t[c * N + f] = st.par[st.ult.g]; st.ult.k = c * N + f; pasa(st, 'cae', 5, 1); suena(st, 'golpe'); }
const sigue = st => { if (st.fase == 'trio') { st.turno = 1; pareja(st); } else if (st.fase == 'puja') remata(st); else if (st.fase == 'coloca') cae(st, saca(libres(st.t))); else if (st.fase == 'cae') { st.turno++; pareja(st); } };
/* Cuánto le sirve un tablero a alguien: tríos hechos y tríos que van en camino. */
const promesa = (t, j) => LINEAS.reduce((s, l) => { let m = 0; for (const tr of [j.trio, [...j.trio].reverse()]) { let n = 0; for (let i = 0; i < 3; i++) { const v = t[l[i]]; if (v == null) continue; if (v !== tr[i]) { n = -1; break; } n++; } m = Math.max(m, n); } return s + [0, .12, 1, 6][m]; }, 0) + (j.cond && cuantos(t, j.cond[0]) > cuantos(t, j.cond[1]) ? .5 : 0);
const jugada = (t, j, a) => libres(t).map(c => { const x = [...t]; x[c * N + altura(t, c)] = a; return { c, v: promesa(x, j) }; }).sort((x, y) => y.v - x.v)[0];
JUEGOS.fauna = {
  nombre: 'Fauna Estelar', min: 3, max: 10, maquinas: true, ANIMALES, VARIOS, LINEAS,
  crea(gente, op) {
    const cartas = mezcla([0, 1, 2, 3, 4].flatMap(a => Array(6).fill(a))), conds = mezcla([0, 1, 2, 3, 4].flatMap(a => [0, 1, 2, 3, 4].filter(b => b != a).map(b => [a, b])));
    const st = { ritmo: op.ritmo, turno: 0, de: (op.nivel === 0 ? [8, 12, 16] : [10, 15, 20])[op.largo], t: Array(25).fill(null), bolsa: mezcla([0, 1, 2, 3, 4].flatMap(a => Array(10).fill(a))), js: gente.map((g, i) => ({ id: g.id, nombre: g.nombre, bot: g.bot, cred: 30, trio: cartas.splice(0, 3), cond: op.nivel === 0 ? null : conds[i], puja: null, pts: 0 })) };
    pasa(st, 'trio', 60); suena(st, 'empieza'); return st;
  },
  accion(st, id, a) {
    const j = de(st, id); if (!j) return;
    if (st.fase == 'trio' && !j.listo) {
      if (a.t == 'trio' && Array.isArray(a.v) && [...a.v].sort().join() == [...j.trio].sort().join()) j.trio = a.v.map(Number);
      if (a.t == 'trio' && a.ya) { j.listo = true; if (st.js.every(x => x.listo || x.bot)) sigue(st); }
    } else if (st.fase == 'puja' && a.t == 'puja' && !j.puja) {
      j.puja = { g: a.g ? 1 : 0, n: Math.max(0, Math.min(Math.floor(+a.n) || 0, j.cred)), o: st.js.filter(x => x.puja).length };
      if (st.js.every(x => x.puja)) remata(st);
    } else if (st.fase == 'coloca' && a.t == 'columna' && st.quien == id && libres(st.t).includes(a.c)) cae(st, a.c);
  },
  vence: sigue,
  maquina(st, id) {
    const j = de(st, id);
    if (st.fase == 'puja' && !j.puja) {
      const b = promesa(st.t, j), v = st.par.map(a => jugada(st.t, j, a).v - b), g = v[1] > v[0] ? 1 : 0, quedan = st.de - st.turno + 1, base = j.cred / quedan;
      return { t: 'puja', g, n: Math.min(j.cred, Math.round(v[g] > 3 ? base * 2 + 4 + azar(5) : v[g] > .6 ? base + 1 + azar(3) : Math.random() < .5 ? 0 : 1)) };
    }
    if (st.fase == 'coloca' && st.quien == id) return { t: 'columna', c: jugada(st.t, j, st.par[st.ult.g]).c };
  },
  vista(st, id) {
    const yo = de(st, id), fin = st.fase == 'fin';
    return {
      turno: st.turno, de: st.de, t: st.t, par: st.par, ult: st.fase == 'puja' ? null : st.ult, tuyo: st.fase == 'coloca' && st.quien == id, faltan: st.js.filter(j => !j.puja).length,
      js: st.js.map(j => ({ id: j.id, nombre: j.nombre, bot: j.bot, listo: st.fase == 'trio' ? !!j.listo || !!j.bot : !!j.puja, ...(fin ? { trio: j.trio, cond: j.cond, pts: j.pts, ls: j.ls, doble: j.doble, cred: j.cred } : {}) })),
      yo: yo && { id, cred: yo.cred, trio: yo.trio, cond: yo.cond, puja: yo.puja, listo: !!yo.listo, va: nota(st.t, yo) }
    };
  },
  corta(st) { st.js.forEach(j => Object.assign(j, nota(st.t, j))); },
  puntos: st => st.js.map(j => ({ id: j.id, p: j.pts + j.cred / 1000 }))
};
})();
