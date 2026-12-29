/* ECO: la nave toca una secuencia de luces y hay que repetirla de memoria; a veces, al revés. */
(() => {
const de = (st, id) => st.js.find(j => j.id == id), PASO = [820, 520, 600];
const luces = st => st.nivel ? 6 : 4, vidas = st => st.elim || st.js.length == 1;
function senal(st) {
  st.ronda++; const largo = st.ronda + (st.nivel ? 3 : 2);
  if (st.nivel || !st.sec) st.sec = []; // en familia la señal crece; en los demás niveles cambia completa
  while (st.sec.length < largo) { let k; do k = azar(luces(st)); while (st.sec.length > 1 && st.sec.at(-1) == k && st.sec.at(-2) == k); st.sec.push(k); }
  st.reves = st.nivel ? st.ronda > 2 && Math.random() < .4 : st.ronda > 3 && st.ronda % 3 == 1; st.fuera = [];
  st.js.forEach(j => { j.r = null; }); pasa(st, 'senal', 1.6 + largo * PASO[st.nivel] / 1000, 1);
}
function repite(st) { pasa(st, 'repite', 7 + st.sec.length * 1.7); suena(st, 'timbre'); }
function cierra(st) {
  let bien = 0; for (const j of enJuego(st)) { if (j.r) { j.pts++; bien++; } else { j.r = false; if (vidas(st)) j.vidas--; } }
  for (const j of enJuego(st)) if (vidas(st) && j.vidas <= 0) { j.vivo = false; j.salio = st.ronda; st.fuera.push(j.nombre); }
  pasa(st, 'cierre', 6, 1); suena(st, bien ? 'bien' : 'mal');
}
function sigue(st) {
  if (st.fase == 'senal') repite(st); else if (st.fase == 'repite') cierra(st);
  else if (st.fase == 'cierre') { const n = enJuego(st).length; if (vidas(st) ? st.ronda >= 25 || n < (st.js.length > 1 ? 2 : 1) : st.ronda >= st.de) { puestos(st); pasa(st, 'fin', 0); suena(st, 'gana'); } else senal(st); }
}
JUEGOS.eco = {
  nombre: 'Eco', min: 1, max: 12, maquinas: false, elimina: true, PASO,
  crea(gente, op) { const st = { ritmo: op.ritmo, nivel: op.nivel || 0, elim: !!op.elim, ronda: 0, de: [6, 9, 12][op.largo], js: gente.map(g => ({ id: g.id, nombre: g.nombre, pts: 0, vidas: 3, vivo: true })) }; senal(st); return st; },
  accion(st, id, a) {
    const j = de(st, id); if (!j?.vivo || st.fase != 'repite' || a.t != 'eco' || j.r != null || !Array.isArray(a.v)) return;
    const bien = st.reves ? [...st.sec].reverse() : st.sec; j.r = a.v.length == bien.length && a.v.every((x, i) => x === bien[i]);
    if (enJuego(st).every(x => x.r != null)) cierra(st);
  },
  vence: sigue,
  vista(st, id) {
    const y = de(st, id), ver = st.fase == 'senal' || st.fase == 'cierre';
    return { ronda: st.ronda, de: vidas(st) ? 0 : st.de, luces: luces(st), paso: PASO[st.nivel], largo: st.sec.length, reves: st.reves, sec: ver ? st.sec : null, vidas: vidas(st), fuera: st.fuera, js: st.js.map(j => ({ id: j.id, nombre: j.nombre, pts: j.pts, vidas: j.vidas, vivo: j.vivo, salio: j.salio, rk: j.rk, listo: j.r != null, ...(st.fase == 'cierre' ? { r: j.r } : {}) })), yo: y && { id, vivo: y.vivo, vidas: y.vidas, listo: j_listo(y), r: st.fase == 'cierre' ? y.r : null } };
  },
  puntos: porPuesto
};
const j_listo = j => j.r != null;
})();
