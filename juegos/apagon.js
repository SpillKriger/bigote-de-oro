/* APAGÓN: se memoriza lo que hay en la nave, se va la luz y algo cambia. */
(() => {
const de = (st, id) => st.js.find(j => j.id == id), COSAS = 20, TAM = [[6, 6, 9, 9, 9, 12], [9, 9, 12, 12, 16]];
const vidas = st => st.elim || st.js.length == 1;
function mira(st) {
  st.ronda++; const t = TAM[st.nivel ? 1 : 0], n = t[Math.min(t.length - 1, st.ronda - 1)], l = mezcla([...Array(COSAS).keys()]);
  st.antes = l.slice(0, n); st.ahora = [...st.antes]; st.fuera = []; st.cruce = !!st.nivel && st.ronda > 2 && Math.random() < .4;
  if (st.cruce) { const [a, b] = mezcla([...Array(n).keys()]); [st.ahora[a], st.ahora[b]] = [st.ahora[b], st.ahora[a]]; st.sol = [a, b]; } else { const a = azar(n); st.ahora[a] = l[n]; st.sol = [a]; }
  st.js.forEach(j => { j.va = null; j.ms = null; j.gano = 0; }); pasa(st, 'mira', (st.nivel ? 3 : 4.5) + n * .5); suena(st, st.ronda == 1 ? 'empieza' : 'voltea');
}
function cierra(st) {
  const l = enJuego(st), bien = l.filter(j => st.sol.includes(j.va)).sort((a, b) => a.ms - b.ms); bien.forEach((j, i) => { j.gano = i || l.length < 2 ? 2 : 3; j.pts += j.gano; });
  if (vidas(st)) for (const j of l) if (!bien.includes(j) && --j.vidas <= 0) { j.vivo = false; j.salio = st.ronda; st.fuera.push(j.nombre); }
  pasa(st, 'cierre', st.fuera.length ? 9 : 7, 1); suena(st, bien.length ? 'bien' : 'mal');
}
function sigue(st) {
  if (st.fase == 'mira') { pasa(st, 'oscuro', 2.2, 1); suena(st, 'misterio'); } else if (st.fase == 'oscuro') { pasa(st, 'busca', 15); suena(st, 'timbre'); } else if (st.fase == 'busca') cierra(st);
  else if (st.fase == 'cierre') { const n = enJuego(st).length; if (vidas(st) ? st.ronda >= 25 || n < (st.js.length > 1 ? 2 : 1) : st.ronda >= st.de) { puestos(st); pasa(st, 'fin', 0); suena(st, 'gana'); } else mira(st); }
}
JUEGOS.apagon = {
  nombre: 'Apagón', min: 1, max: 12, maquinas: false, elimina: true, COSAS,
  crea(gente, op) { const st = { ritmo: op.ritmo, nivel: op.nivel || 0, elim: !!op.elim, ronda: 0, de: [6, 9, 12][op.largo], js: gente.map(g => ({ id: g.id, nombre: g.nombre, pts: 0, vidas: 3, vivo: true })) }; mira(st); return st; },
  accion(st, id, a) { const j = de(st, id); if (!j?.vivo || st.fase != 'busca' || a.t != 'cosa' || j.va != null || !Number.isInteger(a.i) || !(a.i in st.ahora)) return; j.va = a.i; j.ms = Math.max(120, Math.min(+a.ms || 99999, st.dura)); if (enJuego(st).every(x => x.va != null)) cierra(st); },
  vence: sigue,
  vista(st, id) {
    const y = de(st, id), c = st.fase == 'cierre';
    return { ronda: st.ronda, de: vidas(st) ? 0 : st.de, n: st.antes.length, cosas: st.fase == 'mira' ? st.antes : st.fase == 'busca' || c ? st.ahora : null, vidas: vidas(st), fuera: st.fuera, ...(c ? { sol: st.sol, antes: st.antes, cruce: st.cruce } : {}), js: st.js.map(j => ({ id: j.id, nombre: j.nombre, pts: j.pts, vidas: j.vidas, vivo: j.vivo, salio: j.salio, rk: j.rk, listo: j.va != null, ...(c ? { gano: j.gano } : {}) })), yo: y && { id, vivo: y.vivo, vidas: y.vidas, va: y.va, gano: c ? y.gano : null } };
  },
  puntos: porPuesto
};
})();
