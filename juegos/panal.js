/* PANAL: memoriza 19 números y luego encuentra, de memoria, tres celdas en línea que sumen la meta. */
(() => {
/* Dos mapas: el chico (familia) pide dos celdas juntas; el grande, tres seguidas en línea. */
const mapa = (CELDAS, n) => { const en = (q, r) => CELDAS.findIndex(c => c[0] == q && c[1] == r), LINEAS = []; CELDAS.forEach(([q, r]) => { for (const [x, y] of [[1, 0], [0, 1], [1, -1]]) { const l = [...Array(n)].map((_, k) => en(q + x * k, r + y * k)); if (!l.includes(-1)) LINEAS.push(l.sort((a, b) => a - b)); } }); return { CELDAS, LINEAS, n }; };
const G = []; for (let r = -2; r <= 2; r++) for (let q = -2; q <= 2; q++) if (Math.abs(q + r) <= 2) G.push([q, r]);
const C = [[-1, -1], [0, -1], [1, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [-2, 1], [-1, 1], [0, 1]], MAPAS = [mapa(C, 2), mapa(G, 3)], M = st => MAPAS[st.chico ? 0 : 1];
const LETRAS = 'ABCDEFGHIJKLMNOPQRS', de = (st, id) => st.js.find(j => j.id == id);
const suma = (st, l) => l.reduce((s, k) => s + st.num[k], 0);
function tablero(st) { st.num = mezcla([...Array(M(st).CELDAS.length)].map((_, i) => i + 1)); st.vuelta = 0; st.usadas = []; st.meta = 0; st.hechas = []; st.fuera = []; st.js.forEach(j => { j.listo = false; j.ult = 0; }); pasa(st, 'memoriza', [45, 45, 60][st.nivel]); suena(st, 'empieza'); }
function meta(st) {
  const g = {}; for (const l of M(st).LINEAS) (g[suma(st, l)] ??= []).push(l);
  const buenas = Object.keys(g).map(Number).filter(m => !st.usadas.includes(m)), l = buenas.filter(m => g[m].length >= 2 && g[m].length <= 4);
  st.meta = saca(l.length ? l : buenas); st.usadas.push(st.meta); st.sol = g[st.meta]; st.hechas = []; st.vuelta++; st.resp = null; st.js.forEach(j => j.castigo = 0);
  st.quedan = [75000, 50000, 75000][st.nivel] * st.ritmo; busca(st); suena(st, st.vuelta == 1 ? 'alarma' : 'misterio');
}
function busca(st) { pasa(st, 'busca', 1, 1); st.dura = [75000, 50000, 75000][st.nivel] * st.ritmo; st.fin = RELOJ() + st.quedan; st.quien = null; }
function cierra(st) { if (st.vuelta == 3 && st.tab < st.de) { st.ronda = st.tab; corte(st, enJuego(st).length > 6 ? 2 : 1); } pasa(st, 'cierre', 14, 1); suena(st, st.hechas.length == st.sol.length ? 'gana2' : 'casi'); st.js.forEach(j => j.listo = false); }
function juzga(st, c) {
  const j = de(st, st.quien), l = (c || []).map(Number).sort((a, b) => a - b), k = l.join(), linea = M(st).LINEAS.some(x => x.join() == k), ya = st.hechas.some(h => h.l.join() == k);
  const bien = linea && !ya && suma(st, l) == st.meta;
  st.resp = { id: j.id, nombre: j.nombre, l, bien, ya, linea, vacia: l.length != M(st).n, ...(bien ? { nums: l.map(x => st.num[x]) } : {}) };
  if (bien) { j.pts++; j.ult++; st.hechas.push({ l, id: j.id }); suena(st, 'bien'); } else if (!ya) { j.pts--; j.ult--; j.castigo = enJuego(st).length > 1 ? 1 : 0; suena(st, 'mal'); }
  pasa(st, 'juicio', 3.5, 1);
}
function sigue(st) {
  if (st.fase == 'memoriza') meta(st);
  else if (st.fase == 'busca') cierra(st);
  else if (st.fase == 'responde') juzga(st, null);
  else if (st.fase == 'juicio') { if (st.hechas.length == st.sol.length) cierra(st); else busca(st); }
  else if (st.fase == 'cierre') { if (st.vuelta < 3) meta(st); else if (st.tab < st.de) { st.tab++; tablero(st); } else { puestos(st); pasa(st, 'fin', 0); suena(st, 'gana'); } }
}
JUEGOS.panal = {
  nombre: 'Panal Estelar', min: 1, max: 12, maquinas: false, elimina: true, MAPAS, LETRAS,
  crea(gente, op) { const st = { ritmo: op.ritmo, nivel: op.nivel ?? 2, chico: op.nivel === 0, elim: !!op.elim && gente.length > 2, tab: 1, de: op.elim && gente.length > 2 ? Math.min(4, Math.max(2, gente.length - 1)) : [1, 2, 3][op.largo], js: gente.map(g => ({ id: g.id, nombre: g.nombre, pts: 0, vivo: true })) }; tablero(st); return st; },
  accion(st, id, a) {
    const j = de(st, id); if (!j) return;
    if (a.t == 'listo' && (st.fase == 'memoriza' || st.fase == 'cierre')) { j.listo = true; if (st.js.every(x => x.listo || !x.vivo)) sigue(st); }
    else if (st.fase == 'busca' && a.t == 'zumba' && j.vivo && !j.castigo) { st.quedan = Math.max(6000, st.fin - RELOJ()); st.quien = id; st.js.forEach(x => x.castigo = 0); pasa(st, 'responde', 15); suena(st, 'timbre'); }
    else if (st.fase == 'responde' && a.t == 'resp' && st.quien == id && a.c?.length == M(st).n) juzga(st, a.c);
  },
  vence: sigue,
  vista(st, id) {
    const ver = st.fase == 'memoriza' || st.fase == 'fin' || st.fase == 'cierre' && st.vuelta == 3, y = de(st, id);
    return {
      chico: st.chico, n: M(st).n, elim: st.elim, fuera: st.fuera, tab: st.tab, de: st.de, vuelta: st.vuelta, meta: st.meta, faltan: st.sol ? st.sol.length - st.hechas.length : 0, num: ver ? st.num : null, resp: st.fase == 'juicio' ? st.resp : null, quien: st.fase == 'responde' ? { id: st.quien, nombre: de(st, st.quien).nombre } : null,
      hechas: st.hechas.map(h => h.l), sol: st.fase == 'cierre' ? st.sol : null,
      js: st.js.map(j => ({ id: j.id, nombre: j.nombre, pts: j.pts, vivo: j.vivo, salio: j.salio, rk: j.rk, listo: !!j.listo })), yo: y && { id, vivo: y.vivo, pts: y.pts, castigo: !!y.castigo, listo: !!y.listo }
    };
  },
  puntos: porPuesto
};
})();
