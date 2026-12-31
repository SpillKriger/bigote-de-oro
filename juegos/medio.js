/* PUNTO MEDIO: cada quien elige un número en secreto. Los repetidos se cancelan y gana el que queda en medio de la fila. */
(() => {
const de = (st, id) => st.js.find(j => j.id == id), TOPE = 30;
function ronda(st) { st.ronda++; st.fuera = []; st.js.forEach(j => { j.va = null; j.gano = 0; j.rep = false; }); pasa(st, 'elige', 30); suena(st, st.ronda == 1 ? 'empieza' : 'voltea'); }
/* Los que quedan en medio (uno, o dos si la fila es par) y sus vecinos. */
function medio(nums) {
  const c = {}; nums.forEach(n => c[n] = (c[n] || 0) + 1); const f = nums.filter(n => c[n] == 1).sort((a, b) => a - b), a = Math.floor((f.length - 1) / 2), b = Math.floor(f.length / 2);
  return { fila: f, centro: f.length ? [...new Set([f[a], f[b]])] : [], junto: f.length ? [f[a - 1], f[b + 1]].filter(n => n != null) : [] };
}
function abre(st) {
  const l = enJuego(st).filter(j => j.va != null), m = medio(l.map(j => j.va)), x = st.ronda == st.de ? 2 : 1;
  l.forEach(j => { j.rep = !m.fila.includes(j.va); j.gano = m.centro.includes(j.va) ? 3 * x : m.junto.includes(j.va) ? x : 0; });
  enJuego(st).forEach(j => { j.pts += j.gano; j.ult = j.gano; });
  if (st.elim && st.ronda % 2 == 0 && st.ronda < st.de) corte(st, enJuego(st).length > 6 ? 2 : 1); else st.fuera = [];
  pasa(st, 'llegada', st.fuera.length ? 13 : 11, 1); suena(st, m.centro.length ? 'cofre' : 'golpe');
}
const sigue = st => { if (st.fase == 'elige') abre(st); else if (st.fase == 'llegada') { if (st.ronda >= st.de) { puestos(st); pasa(st, 'fin', 0); suena(st, 'gana'); } else ronda(st); } };
const cortes = n => { let k = 0; while (n > 2) { n -= n > 6 ? 2 : 1; k++; } return k; };
JUEGOS.medio = {
  nombre: 'Punto Medio', min: 3, max: 12, maquinas: true, elimina: true, medio, TOPE,
  crea(gente, op) {
    const elim = !!op.elim, st = { ritmo: op.ritmo, nivel: op.nivel, elim, ronda: 0, de: elim ? cortes(gente.length) * 2 + 2 : [5, 8, 12][op.largo], js: gente.map(g => ({ id: g.id, nombre: g.nombre, bot: g.bot, pts: 0, vivo: true })) };
    ronda(st); return st;
  },
  accion(st, id, a) { const j = de(st, id); if (!j?.vivo || st.fase != 'elige' || a.t != 'numero' || j.va != null || !Number.isInteger(a.n) || a.n < 1 || a.n > TOPE) return; j.va = a.n; if (enJuego(st).every(x => x.va != null)) abre(st); },
  vence: sigue,
  maquina(st, id) { const j = de(st, id); if (st.fase != 'elige' || !j.vivo || j.va != null) return; return { t: 'numero', n: Math.max(1, Math.min(TOPE, 9 + azar(7) + azar(7))) }; },
  vista(st, id) {
    const ver = st.fase != 'elige', y = de(st, id);
    return { ronda: st.ronda, de: st.de, tope: TOPE, elim: st.elim, fuera: st.fuera, js: st.js.map(j => ({ id: j.id, nombre: j.nombre, bot: j.bot, pts: j.pts, vivo: j.vivo, salio: j.salio, rk: j.rk, listo: j.va != null, ...(ver ? { va: j.va, gano: j.gano, rep: j.rep } : {}) })), yo: y && { id, va: y.va, vivo: y.vivo, pts: y.pts } };
  },
  puntos: porPuesto
};
})();
