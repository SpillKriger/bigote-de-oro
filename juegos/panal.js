/* PANAL: memoriza 19 números y luego encuentra, de memoria, tres celdas en línea que sumen la meta. */
(() => {
const CELDAS = []; // coordenadas axiales, de arriba abajo
for (let r = -2; r <= 2; r++) for (let q = -2; q <= 2; q++) if (Math.abs(q + r) <= 2) CELDAS.push([q, r]);
const en = (q, r) => CELDAS.findIndex(c => c[0] == q && c[1] == r), LINEAS = [];
CELDAS.forEach(([q, r]) => { for (const [x, y] of [[1, 0], [0, 1], [1, -1]]) { const l = [0, 1, 2].map(k => en(q + x * k, r + y * k)); if (!l.includes(-1)) LINEAS.push(l.sort((a, b) => a - b)); } });
const LETRAS = 'ABCDEFGHIJKLMNOPQRS', de = (st, id) => st.js.find(j => j.id == id);
const suma = (st, l) => l.reduce((s, k) => s + st.num[k], 0);
function tablero(st) { st.num = mezcla([...Array(19)].map((_, i) => i + 1)); st.vuelta = 0; st.usadas = []; st.meta = 0; st.hechas = []; st.js.forEach(j => j.listo = false); pasa(st, 'memoriza', 60); suena(st, 'empieza'); }
function meta(st) {
  const g = {}; for (const l of LINEAS) (g[suma(st, l)] ??= []).push(l);
  const buenas = Object.keys(g).map(Number).filter(m => !st.usadas.includes(m)), l = buenas.filter(m => g[m].length >= 2 && g[m].length <= 4);
  st.meta = saca(l.length ? l : buenas); st.usadas.push(st.meta); st.sol = g[st.meta]; st.hechas = []; st.vuelta++; st.resp = null; st.js.forEach(j => j.castigo = 0);
  st.quedan = 75000 * st.ritmo; busca(st); suena(st, 'misterio');
}
function busca(st) { pasa(st, 'busca', 1, 1); st.dura = 75000 * st.ritmo; st.fin = RELOJ() + st.quedan; st.quien = null; }
function cierra(st) { pasa(st, 'cierre', 14, 1); suena(st, st.hechas.length == st.sol.length ? 'gana2' : 'casi'); st.js.forEach(j => j.listo = false); }
function juzga(st, c) {
  const j = de(st, st.quien), l = (c || []).map(Number).sort((a, b) => a - b), k = l.join(), linea = LINEAS.some(x => x.join() == k), ya = st.hechas.some(h => h.l.join() == k);
  const bien = linea && !ya && suma(st, l) == st.meta;
  st.resp = { id: j.id, nombre: j.nombre, l, bien, ya, linea, vacia: l.length != 3, ...(bien ? { nums: l.map(x => st.num[x]) } : {}) };
  if (bien) { j.pts++; st.hechas.push({ l, id: j.id }); suena(st, 'bien'); } else if (!ya) { j.pts--; j.castigo = st.js.length > 1 ? 1 : 0; suena(st, 'mal'); }
  pasa(st, 'juicio', 3.5, 1);
}
function sigue(st) {
  if (st.fase == 'memoriza') meta(st);
  else if (st.fase == 'busca') cierra(st);
  else if (st.fase == 'responde') juzga(st, null);
  else if (st.fase == 'juicio') { if (st.hechas.length == st.sol.length) cierra(st); else busca(st); }
  else if (st.fase == 'cierre') { if (st.vuelta < 3) meta(st); else if (st.tab < st.de) { st.tab++; tablero(st); } else { pasa(st, 'fin', 0); suena(st, 'gana'); } }
}
JUEGOS.panal = {
  nombre: 'Panal', min: 1, max: 12, maquinas: false, CELDAS, LINEAS, LETRAS,
  crea(gente, op) { const st = { ritmo: op.ritmo, tab: 1, de: [1, 2, 3][op.largo], total: 0, js: gente.map(g => ({ id: g.id, nombre: g.nombre, pts: 0 })) }; tablero(st); return st; },
  accion(st, id, a) {
    const j = de(st, id); if (!j) return;
    if (a.t == 'listo' && (st.fase == 'memoriza' || st.fase == 'cierre')) { j.listo = true; if (st.js.every(x => x.listo)) sigue(st); }
    else if (st.fase == 'busca' && a.t == 'zumba' && !j.castigo) { st.quedan = Math.max(6000, st.fin - RELOJ()); st.quien = id; st.js.forEach(x => x.castigo = 0); pasa(st, 'responde', 15); suena(st, 'timbre'); }
    else if (st.fase == 'responde' && a.t == 'resp' && st.quien == id && a.c?.length == 3) juzga(st, a.c);
  },
  vence: sigue,
  vista(st, id) {
    const ver = st.fase == 'memoriza' || st.fase == 'fin' || st.fase == 'cierre' && st.vuelta == 3, y = de(st, id);
    return {
      tab: st.tab, de: st.de, vuelta: st.vuelta, meta: st.meta, faltan: st.sol ? st.sol.length - st.hechas.length : 0, num: ver ? st.num : null, resp: st.fase == 'juicio' ? st.resp : null, quien: st.fase == 'responde' ? { id: st.quien, nombre: de(st, st.quien).nombre } : null,
      hechas: st.hechas.map(h => h.l), sol: st.fase == 'cierre' ? st.sol : null,
      js: st.js.map(j => ({ id: j.id, nombre: j.nombre, pts: j.pts, listo: !!j.listo })), yo: y && { id, pts: y.pts, castigo: !!y.castigo, listo: !!y.listo }
    };
  },
  puntos: st => st.js.map(j => ({ id: j.id, p: j.pts }))
};
})();
