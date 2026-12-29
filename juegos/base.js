/* Piezas que comparten todos los juegos. Las reglas no tocan la pantalla: reciben acciones y devuelven vistas. */
const JUEGOS = {};
let RELOJ = () => Date.now();
const azar = n => Math.floor(Math.random() * n);
const saca = l => l[azar(l.length)];
const mezcla = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const k = azar(i + 1); [l[i], l[k]] = [l[k], l[i]]; } return l; };
/* Cambia de fase y pone el reloj. El ritmo (1 normal, 2 sin prisa) estira los tiempos de pensar. */
function pasa(st, fase, seg, fijo) {
  st.fase = fase;
  st.dura = seg * 1000 * (fijo ? 1 : st.ritmo || 1);
  st.fin = seg ? RELOJ() + st.dura : 0;
}
/* Suceso con sonido: las pantallas lo tocan una sola vez. */
const suena = (st, s) => { st.son = { n: (st.son?.n || 0) + 1, s }; };
const lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l.at(-1);
/* Eliminación: quien sigue en juego, el corte de los puntajes más bajos y el orden final. */
const enJuego = st => st.js.filter(j => j.vivo);
function corte(st, n = 1) {
  const fuera = [];
  while (st.elim && n-- > 0 && enJuego(st).length > 2) {
    const l = enJuego(st).sort((a, b) => a.pts - b.pts || (a.ult || 0) - (b.ult || 0));
    if (l[0].pts == l[1].pts && (l[0].ult || 0) == (l[1].ult || 0)) break; // empate exacto: nadie sale esta vez
    l[0].vivo = false; l[0].salio = st.ronda; fuera.push(l[0].nombre);
  }
  st.fuera = fuera; return fuera.length;
}
const puestos = st => st.js.forEach(j => j.rk = (j.vivo ? 1e6 : (j.salio || 0) * 1e3) + j.pts);
const porPuesto = st => st.js.map(j => ({ id: j.id, p: j.rk ?? j.pts }));
