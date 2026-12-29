/* ATERRIZAJE: todos eligen planeta a la vez y en secreto. Solo puntúa quien aterriza sin compañía. */
(() => {
const de = (st, id) => st.js.find(j => j.id == id);
function ronda(st) {
  st.ronda++; const n = Math.max(5, enJuego(st).length + 2), bono = azar(n); st.fuera = [];
  st.mapa = [...Array(n)].map((_, i) => (i + 1 + (i == bono && st.ronda > 1 ? 3 : 0)) * (st.ronda == st.de ? 2 : 1)); st.bono = st.ronda > 1 ? bono : -1;
  st.js.forEach(j => { j.va = null; j.gano = 0; }); pasa(st, 'elige', 30); suena(st, st.ronda == 1 ? 'empieza' : 'voltea');
}
function aterriza(st) {
  const c = {}; enJuego(st).forEach(j => { if (j.va != null) c[j.va] = (c[j.va] || 0) + 1; });
  enJuego(st).forEach(j => { j.gano = j.va != null && c[j.va] == 1 ? st.mapa[j.va] : 0; j.pts += j.gano; j.ult = j.gano; });
  if (st.elim && st.ronda % 2 == 0 && st.ronda < st.de) corte(st, enJuego(st).length > 6 ? 2 : 1); else st.fuera = [];
  pasa(st, 'llegada', st.fuera.length ? 10 : 8, 1); suena(st, Object.values(c).some(x => x > 1) ? 'golpe' : 'cofre');
}
const sigue = st => { if (st.fase == 'elige') aterriza(st); else if (st.fase == 'llegada') { if (st.ronda >= st.de) { puestos(st); pasa(st, 'fin', 0); suena(st, 'gana'); } else ronda(st); } };
const cortes = n => { let k = 0; while (n > 2) { n -= n > 6 ? 2 : 1; k++; } return k; };
JUEGOS.aterriza = {
  nombre: 'Aterrizaje', min: 3, max: 12, maquinas: true, elimina: true,
  crea(gente, op) {
    const elim = !!op.elim, st = { ritmo: op.ritmo, nivel: op.nivel, elim, ronda: 0, de: elim ? cortes(gente.length) * 2 + 2 : [5, 8, 12][op.largo], js: gente.map(g => ({ id: g.id, nombre: g.nombre, bot: g.bot, pts: 0, vivo: true })) };
    ronda(st); return st;
  },
  accion(st, id, a) { const j = de(st, id); if (!j?.vivo || st.fase != 'elige' || a.t != 'planeta' || j.va != null || !Number.isInteger(a.i) || !(a.i in st.mapa)) return; j.va = a.i; if (enJuego(st).every(x => x.va != null)) aterriza(st); },
  vence: sigue,
  maquina(st, id) {
    const j = de(st, id); if (st.fase != 'elige' || !j.vivo || j.va != null) return;
    const p = st.mapa.map(v => Math.pow(v, .4 + (st.js.indexOf(j) % 3) * .45)); let r = Math.random() * p.reduce((a, b) => a + b, 0), i = 0; while ((r -= p[i]) > 0) i++; return { t: 'planeta', i };
  },
  vista(st, id) {
    const ver = st.fase != 'elige', y = de(st, id);
    return { ronda: st.ronda, de: st.de, mapa: st.mapa, bono: st.bono, elim: st.elim, fuera: st.fuera, js: st.js.map(j => ({ id: j.id, nombre: j.nombre, bot: j.bot, pts: j.pts, vivo: j.vivo, salio: j.salio, rk: j.rk, listo: j.va != null, ...(ver ? { va: j.va, gano: j.gano } : {}) })), yo: y && { id, va: y.va, vivo: y.vivo, pts: y.pts } };
  },
  puntos: porPuesto
};
})();
