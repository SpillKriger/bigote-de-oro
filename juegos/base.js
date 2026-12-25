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
