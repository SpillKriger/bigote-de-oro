/* HIPERREFLEJOS: aparece una orden y hay que cumplirla antes que nadie. El tiempo se mide en cada celular. */
(() => {
const de = (st, id) => st.js.find(j => j.id == id);
const COLOR = [['rojo', '#ff3d4f'], ['azul', '#3f8cff'], ['verde', '#2fd07a'], ['amarillo', '#ffd23f'], ['blanco', '#f4f7ff'], ['rosa', '#ff7ac0']];
const FLE = [['arriba', 'abajo', '↑'], ['abajo', 'arriba', '↓'], ['izquierda', 'derecha', '←'], ['derecha', 'izquierda', '→']], SIMB = ['◆', '●', '▲', '■', '★', '⬟'];
const nums = (n, a, b) => { const s = new Set(); while (s.size < n) s.add(a + azar(b - a + 1)); return [...s]; };
/* cada orden: {txt, op:[{t, c?}], bien: índice o -1} */
const ORDEN = {
  pinta() { const c = mezcla(COLOR).slice(0, 4), t = mezcla(c), b = azar(4); return { txt: `Toca el que está PINTADO de ${c[b][0]}`, op: c.map((x, i) => ({ t: t[i][0], c: x[1] })), bien: b }; },
  palabra() { const c = mezcla(COLOR).slice(0, 4), t = mezcla(c), b = azar(4); return { txt: `Toca donde DICE ${t[b][0]}`, op: c.map((x, i) => ({ t: t[i][0], c: x[1] })), bien: b }; },
  mayor() { const n = nums(4, 11, 99), m = azar(2) ? Math.max(...n) : Math.min(...n); return { txt: `Toca el número más ${m == Math.max(...n) ? 'GRANDE' : 'CHICO'}`, op: n.map(t => ({ t })), bien: n.indexOf(m) }; },
  suma() { const a = 3 + azar(12), b = 3 + azar(12), r = a + b, o = mezcla([r, r + 1 + azar(3), r - 1 - azar(3), r + 10]); return { txt: `¿Cuánto es ${a} + ${b}?`, op: o.map(t => ({ t })), bien: o.indexOf(r) }; },
  distinto() { const [a, b] = mezcla(SIMB), k = azar(9); return { txt: 'Toca el DIFERENTE', op: Array(9).fill(0).map((_, i) => ({ t: i == k ? b : a })), bien: k }; },
  flecha() { const f = mezcla(FLE), b = azar(4); return { txt: `Toca lo CONTRARIO de ${f[b][1]}`, op: f.map(x => ({ t: x[2] })), bien: b }; },
  par() { const p = azar(2), b = azar(4), n = nums(12, 11, 99), si = n.find(x => x % 2 == p) ?? 20 + p, no = n.filter(x => x % 2 != p); while (no.length < 3) { const x = 31 + azar(30) * 2 + (p ? 1 : 0); if (x % 2 != p && !no.includes(x)) no.push(x); } const o = no.slice(0, 3); o.splice(b, 0, si); return { txt: `Toca el número ${p ? 'IMPAR' : 'PAR'}`, op: o.map(t => ({ t })), bien: b }; },
  nada() { const c = mezcla(COLOR).slice(0, 4); return { txt: 'NO toques nada', op: c.map(x => ({ t: saca(['¡aquí!', '¡ya!', '¡tócame!', '¡rápido!']), c: x[1] })), bien: -1 }; }
};
function listos(st) { st.ronda++; st.o = null; st.fuera = []; st.js.forEach(j => { j.i = null; j.ms = null; j.gano = 0; }); pasa(st, 'listos', 1.8 + Math.random() * 1.8, 1); if (st.ronda == 1) suena(st, 'empieza'); }
function orden(st) { let k; do k = saca(Object.keys(ORDEN)); while (k == st.k || k == 'nada' && st.ronda < 3); st.k = k; st.o = ORDEN[k](); pasa(st, 'orden', k == 'nada' ? 3.4 : 7, k == 'nada'); suena(st, 'voltea'); }
function cierra(st) {
  const l = enJuego(st), bien = l.filter(j => (j.i ?? -1) === st.o.bien).sort((a, b) => (a.ms ?? 0) - (b.ms ?? 0)), mal = l.filter(j => !bien.includes(j)); st.tarde = null;
  if (st.o.bien < 0) bien.forEach(j => j.gano = 1); else bien.forEach((j, i) => j.gano = [3, 2][i] || 1);
  mal.forEach(j => { j.gano = -1; j.vidas--; });
  if (st.o.bien >= 0 && !mal.length && bien.length > 1) { const u = bien.at(-1); st.tarde = u.id; u.vidas--; }
  l.forEach(j => { j.pts += j.gano; if (st.elim && j.vidas <= 0) { j.vivo = false; j.salio = st.ronda; st.fuera.push(j.nombre); } });
  pasa(st, 'cierre', st.fuera.length ? 6 : 4.5, 1); suena(st, bien.length ? 'bien' : 'mal');
}
function sigue(st) {
  if (st.fase == 'listos') orden(st); else if (st.fase == 'orden') cierra(st);
  else if (st.fase == 'cierre') { if (st.elim ? enJuego(st).length < 2 || st.ronda >= 60 : st.ronda >= st.de) { puestos(st); pasa(st, 'fin', 0); suena(st, 'gana'); } else listos(st); }
}
JUEGOS.turbo = {
  nombre: 'Hiperreflejos', min: 2, max: 12, maquinas: true, elimina: true, ORDEN,
  crea(gente, op) { const st = { ritmo: op.ritmo, nivel: op.nivel, elim: !!op.elim, ronda: 0, de: [10, 16, 24][op.largo], js: gente.map(g => ({ id: g.id, nombre: g.nombre, bot: g.bot, pts: 0, vidas: 3, vivo: true })) }; listos(st); return st; },
  accion(st, id, a) {
    const j = de(st, id); if (!j?.vivo || st.fase != 'orden' || a.t != 'toca' || j.i != null || !(a.i in st.o.op)) return;
    j.i = a.i; j.ms = Math.max(120, Math.min(+a.ms || 9999, st.dura)); if (enJuego(st).every(x => x.i != null)) cierra(st);
  },
  vence: sigue,
  maquina(st, id) { const j = de(st, id); if (st.fase != 'orden' || !j.vivo || j.i != null) return; const b = st.o.bien, ms = 1100 + azar(1900); if (b < 0) return Math.random() < .12 ? { t: 'toca', i: 0, ms } : null; return { t: 'toca', i: Math.random() < .88 ? b : azar(st.o.op.length), ms }; },
  vista(st, id) {
    const y = de(st, id), c = st.fase == 'cierre';
    return { ronda: st.ronda, de: st.elim ? 0 : st.de, elim: st.elim, o: st.o && { txt: st.o.txt, op: st.o.op, ...(c ? { bien: st.o.bien } : {}) }, fuera: st.fuera, tarde: c ? st.tarde : null, js: st.js.map(j => ({ id: j.id, nombre: j.nombre, bot: j.bot, pts: j.pts, vidas: j.vidas, vivo: j.vivo, salio: j.salio, rk: j.rk, listo: j.i != null, ...(c ? { ms: j.ms, gano: j.gano } : {}) })), yo: y && { id, vivo: y.vivo, vidas: y.vidas, i: y.i, ...(c ? { gano: y.gano, ms: y.ms } : {}) } };
  },
  puntos: porPuesto
};
})();
