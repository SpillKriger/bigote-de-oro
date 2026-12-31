/* MINA ESTELAR: seguir juntando cristales o volver a la nave. El segundo peligro igual derrumba todo. */
(() => {
const de = (st, id) => st.js.find(j => j.id == id), PELIGRO = ['Lluvia de rocas', 'Gusano gigante', 'Gas tóxico', 'Descarga eléctrica', 'Lava'], CRISTAL = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
const dentro = st => st.js.filter(j => j.vivo && j.den);
function entra(st) {
  st.ronda++; st.paso = 0; st.camino = []; st.resto = 0; st.fuera = []; st.motivo = null; st.salen = [];
  const x = Math.ceil(enJuego(st).length / 5); // con más gente salen más cristales
  do st.mazo = mezcla([...CRISTAL.map(n => ({ n: n * x })), ...PELIGRO.flatMap((_, p) => [{ p }, { p }, { p }])]); while (st.mazo[0].p != null || st.mazo[1].p != null);
  st.js.forEach(j => { j.den = j.vivo; j.bolsa = 0; j.va = null; j.gano = 0; }); avanza(st); if (st.ronda == 1) suena(st, 'empieza');
}
function avanza(st) {
  const c = st.mazo[st.paso++], l = dentro(st), otra = c.p != null && st.camino.some(x => x.p === c.p); st.camino.push(c); st.js.forEach(j => j.va = null); st.cada = 0;
  if (c.n) { st.cada = Math.floor(c.n / l.length); st.resto += c.n % l.length; l.forEach(j => j.bolsa += st.cada); }
  if (otra) { l.forEach(j => { j.perdio = j.bolsa; j.bolsa = 0; j.den = false; }); return cierra(st, 'derrumbe'); }
  pasa(st, 'cava', 20); suena(st, c.n ? 'cofre' : 'misterio');
}
function decide(st) {
  const l = dentro(st), s = l.filter(j => j.va !== 1), x = s.length ? Math.floor(st.resto / s.length) : 0; if (s.length) st.resto %= s.length;
  s.forEach(j => { j.gano = j.bolsa + x; j.pts += j.gano; j.ult = j.gano; j.bolsa = 0; j.den = false; }); st.salen = s.map(j => j.nombre); st.extra = x;
  if (!dentro(st).length) return cierra(st, 'vacia');
  if (st.paso >= st.mazo.length) { dentro(st).forEach(j => { j.gano = j.bolsa; j.pts += j.bolsa; j.den = false; }); return cierra(st, 'vacia'); }
  if (s.length) { pasa(st, 'salen', 4, 1); suena(st, 'caja'); } else avanza(st);
}
function cierra(st, m) {
  st.motivo = m; if (st.elim && st.ronda < st.de) corte(st, enJuego(st).length > 6 ? 2 : 1); else st.fuera = [];
  pasa(st, 'cierre', st.fuera.length ? 11 : 9, 1); suena(st, m == 'derrumbe' ? 'golpe' : 'caja');
}
const sigue = st => { if (st.fase == 'cava') decide(st); else if (st.fase == 'salen') avanza(st); else if (st.fase == 'cierre') { if (st.ronda >= st.de) { puestos(st); pasa(st, 'fin', 0); suena(st, 'gana'); } else entra(st); } };
const cortes = n => { let k = 0; while (n > 2) { n -= n > 6 ? 2 : 1; k++; } return k; };
JUEGOS.mina = {
  nombre: 'Mina Estelar', min: 2, max: 12, maquinas: true, elimina: true, PELIGRO,
  crea(gente, op) {
    const elim = !!op.elim, st = { ritmo: op.ritmo, nivel: op.nivel, elim, ronda: 0, de: elim ? cortes(gente.length) + 1 : [3, 4, 6][op.largo], js: gente.map(g => ({ id: g.id, nombre: g.nombre, bot: g.bot, pts: 0, vivo: true })) };
    entra(st); return st;
  },
  accion(st, id, a) { const j = de(st, id); if (!j?.vivo || !j.den || st.fase != 'cava' || a.t != 'mina' || j.va != null || ![0, 1].includes(a.v)) return; j.va = a.v; if (dentro(st).every(x => x.va != null)) decide(st); },
  vence: sigue,
  maquina(st, id) { const j = de(st, id); if (st.fase != 'cava' || !j.vivo || !j.den || j.va != null) return; const p = st.camino.filter(c => c.p != null).length; return { t: 'mina', v: Math.random() < p * .11 + j.bolsa * (.012 + st.js.indexOf(j) % 3 * .008) ? 0 : 1 }; },
  vista(st, id) {
    const y = de(st, id);
    return { ronda: st.ronda, de: st.de, paso: st.paso, camino: st.camino, resto: st.resto, cada: st.cada, elim: st.elim, fuera: st.fuera, motivo: st.motivo, salen: st.salen, extra: st.extra, js: st.js.map(j => ({ id: j.id, nombre: j.nombre, bot: j.bot, pts: j.pts, vivo: j.vivo, salio: j.salio, rk: j.rk, den: j.den, gano: j.gano, bolsa: j.bolsa, listo: !j.den || j.va != null })), yo: y && { id, vivo: y.vivo, den: y.den, va: y.va, bolsa: y.bolsa, gano: y.gano, perdio: y.perdio, pts: y.pts } };
  },
  puntos: porPuesto
};
})();
