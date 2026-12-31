/* ADUANA: por turnos, una persona es capitán y dice llevar carga legal. Los demás deciden si le creen. */
(() => {
const de = (st, id) => st.js.find(j => j.id == id);
const LEGAL = ['40 cajas de tacos', 'cobijas para la abuela', 'naranjas de Marte', 'juguetes de madera', 'libros viejos', 'galletas de avena', 'plantas de ornato', 'calcetines limpios', 'agua de jamaica', 'un piano usado', 'pan dulce para la tripulación', 'herramientas de jardín', 'sillas plegables', 'quesos de la Luna', 'piñatas sin dulces', 'champú para robots'];
const CONTRA = ['un alien bebé', 'oro robado', 'un gusano gigante dormido', 'una bomba de brillantina', 'el sillón del emperador', 'cien robots fugitivos', 'un meteorito prohibido', 'chile del más picoso de la galaxia', 'el mapa de un tesoro', 'una nave dentro de la nave', 'cristales falsos', 'un dinosaurio en su huevo', 'la corona de una reina', 'motores ilegales', 'un agujero negro chiquito', 'gatos espaciales sin permiso'];
function turno(st) {
  if (!st.cola.length) { st.vuelta++; st.cola = mezcla(enJuego(st).map(j => j.id)); if (st.cola.length > 1 && st.cola[0] == st.quien) st.cola.push(st.cola.shift()); }
  st.ronda++; st.fuera = []; st.quien = st.cola.shift(); st.contra = null; [st.legal, st.ilegal] = [saca(LEGAL.filter(x => x != st.legal)), saca(CONTRA.filter(x => x != st.ilegal))];
  st.js.forEach(j => { j.va = null; j.gano = 0; }); pasa(st, 'carga', 25); suena(st, st.ronda == 1 ? 'empieza' : 'voltea');
}
function pregunta(st) { st.contra ??= Math.random() < .5; pasa(st, 'pregunta', 75); suena(st, 'timbre'); }
function revela(st) {
  const cap = de(st, st.quien), l = enJuego(st).filter(j => j != cap && j.va != null);
  l.forEach(j => { j.bien = !!j.va == st.contra; j.gano = j.bien ? 1 : 0; j.pts += j.gano; }); cap.gano = l.filter(j => !j.bien).length * (st.contra ? 2 : 1); cap.pts += cap.gano;
  const cierra = !st.cola.length; if (st.elim && cierra && st.vuelta < st.de) corte(st, Math.ceil((enJuego(st).length - 2) / (st.de - st.vuelta))); else st.fuera = [];
  pasa(st, 'revela', st.fuera.length ? 13 : 11, 1); suena(st, st.contra ? 'casi' : 'cofre');
}
const sigue = st => { if (st.fase == 'carga') pregunta(st); else if (st.fase == 'pregunta') revela(st); else if (st.fase == 'revela') { if (!st.cola.length && st.vuelta >= st.de) { puestos(st); pasa(st, 'fin', 0); suena(st, 'gana'); } else turno(st); } };
JUEGOS.aduana = {
  nombre: 'Aduana', min: 3, max: 12, maquinas: true, elimina: true, LEGAL, CONTRA,
  crea(gente, op) {
    const elim = !!op.elim, st = { ritmo: op.ritmo, nivel: op.nivel, elim, ronda: 0, vuelta: 0, de: elim ? Math.min(3, gente.length - 1) : [1, 2, 3][op.largo], cola: [], js: gente.map(g => ({ id: g.id, nombre: g.nombre, bot: g.bot, pts: 0, vivo: true })) };
    turno(st); return st;
  },
  accion(st, id, a) {
    const j = de(st, id); if (!j?.vivo) return;
    if (st.fase == 'carga' && a.t == 'carga' && id == st.quien && [0, 1].includes(a.v)) { st.contra = !!a.v; pregunta(st); }
    else if (st.fase == 'pregunta' && a.t == 'juzga' && id != st.quien && j.va == null && [0, 1].includes(a.v)) { j.va = a.v; if (enJuego(st).every(x => x.id == st.quien || x.va != null)) revela(st); }
  },
  vence: sigue,
  maquina(st, id) { const j = de(st, id); if (!j.vivo) return; if (st.fase == 'carga' && id == st.quien) return { t: 'carga', v: Math.random() < .42 ? 1 : 0 }; if (st.fase == 'pregunta' && id != st.quien && j.va == null) return { t: 'juzga', v: azar(2) }; },
  vista(st, id) {
    const y = de(st, id), ver = st.fase == 'revela' || st.fase == 'fin', cap = id != null && id == st.quien;
    return { ronda: st.ronda, vuelta: st.vuelta, de: st.de, faltan: st.cola.length, elim: st.elim, fuera: st.fuera, cap: st.quien, legal: st.legal, ...(cap || ver ? { ilegal: st.ilegal, contra: st.contra } : {}), js: st.js.map(j => ({ id: j.id, nombre: j.nombre, bot: j.bot, pts: j.pts, vivo: j.vivo, salio: j.salio, rk: j.rk, listo: j.id == st.quien || j.va != null, ...(ver ? { va: j.va, gano: j.gano, bien: j.bien } : {}) })), yo: y && { id, vivo: y.vivo, cap, va: y.va, pts: y.pts } };
  },
  puntos: porPuesto
};
})();
