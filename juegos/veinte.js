/* UNO O VEINTE: apuestas con ecuaciones. Gana quien llega más cerca de 1 o de 20. */
(() => {
const de = (st, id) => st.js.find(j => j.id == id);
const PALOS = ['Piedra', 'Estrella', 'Luna', 'Sol']; // de menor a mayor
const OPS = { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => b ? a / b : NaN };
/* f = {n:[orden de las 4 cartas], o:[orden de las 3 operaciones], r: posición de la raíz} */
function cuenta(j, f) {
  const n = f.n.map((k, i) => j.raiz && i == f.r ? Math.sqrt(j.cartas[k].v) : j.cartas[k].v), o = f.o.map(k => j.ops[k]);
  for (const nivel of ['*/', '+-']) for (let i = 0; i < o.length;) if (nivel.includes(o[i])) { n.splice(i, 2, OPS[o[i]](n[i], n[i + 1])); o.splice(i, 1); } else i++;
  return n[0];
}
const lejos = (v, meta) => Number.isFinite(v) ? Math.round(Math.abs(v - meta) * 1e9) / 1e9 : 1e9;
const permuta = l => l.length < 2 ? [l] : l.flatMap((x, i) => permuta([...l.slice(0, i), ...l.slice(i + 1)]).map(p => [x, ...p]));
const P4 = permuta([0, 1, 2, 3]), P3 = permuta([0, 1, 2]);
function mejores(j, parte = 1) {
  const b = { bajo: { d: 2e9 }, alto: { d: 2e9 } };
  for (const n of P4) for (const o of P3) for (let r = 0; r < (j.raiz ? 4 : 1); r++) {
    if (parte < 1 && Math.random() > parte) continue;
    const f = { n, o, r: j.raiz ? r : -1 }, v = cuenta(j, f);
    for (const [k, m] of [['bajo', 1], ['alto', 20]]) { const d = lejos(v, m); if (d < b[k].d) b[k] = { d, f }; }
  }
  return b;
}
const permutacion = (l, n) => Array.isArray(l) && l.length == n && new Set(l).size == n && l.every(x => Number.isInteger(x) && x >= 0 && x < n);
const vale = (j, f) => f && permutacion(f.n, 4) && permutacion(f.o, 3) && (j.raiz ? Number.isInteger(f.r) && f.r >= 0 && f.r < 4 : true);
const dentro = st => st.js.filter(j => j.va);

function reparte(st) {
  st.mazo = mezcla([...PALOS.flatMap((_, c) => [...Array(11)].map((_, v) => ({ v, c }))), ...Array(4).fill('√'), ...Array(4).fill('*')]);
  if (st.elim) for (const j of st.js) if (j.vivo && j.fichas < 1) { j.vivo = false; j.salio = st.mano; }
  for (const j of st.js) {
    if (!j.vivo) { Object.assign(j, { cartas: [], ops: [], raiz: false, quita: false, puso: 0, va: false, formula: null, gano: 0, dicho: '' }); continue; }
    if (!st.elim && j.fichas < 3) { j.fichas += 10; j.prest++; }
    Object.assign(j, { cartas: [], raiz: false, por: false, quita: false, ops: ['+', '-', '/'], puso: 1, va: true, hablo: false, dicho: '', formula: null, gano: 0 });
  }
  const vivos = enJuego(st); st.tope = Math.min(...vivos.map(j => j.fichas)); st.res = null;
  const ante = st.nivel = st.elim ? Math.min(st.tope, 1 + Math.floor((st.mano - 1) / 3)) : 1; // con eliminación, la entrada sube cada tres manos
  for (const j of vivos) { j.fichas -= ante; j.puso = ante; st.bote += ante; let c; do c = st.mazo.pop(); while (typeof c == 'string'); j.cartas.push(c); }
  for (const j of vivos) { abre(st, j); abre(st, j); }
  st.paso = 1; quitaOApuesta(st); suena(st, 'empieza');
}
function abre(st, j) {
  for (;;) {
    const c = st.mazo.pop();
    if (typeof c == 'object') { j.cartas.push(c); return; }
    if (c == '√') j.raiz = true;
    else if (!j.por) { j.por = j.quita = true; j.ops.push('*'); }
  }
}
function quitaOApuesta(st) { if (dentro(st).some(j => j.quita)) pasa(st, 'quita', 25); else apuestas(st); }
function apuestas(st) {
  st.js.forEach(j => j.hablo = false);
  if (st.nivel >= st.tope) return cierra(st);
  st.turno = (st.mano - 1) % st.js.length; st.nadie = true; if (!st.js[st.turno].va) avanza(st);
  pasa(st, 'apuesta', 35);
}
const avanza = st => { do st.turno = (st.turno + 1) % st.js.length; while (!st.js[st.turno].va); };
function habla(st, j, a) {
  const falta = st.nivel - j.puso;
  if (a.t == 'retira') { j.va = false; j.dicho = 'Se retira'; suena(st, 'nieve'); }
  else {
    let n = falta;
    if (a.t == 'sube') { const s = Math.max(1, Math.min(Math.floor(+a.n) || 1, st.tope - st.nivel)); if (st.nivel < st.tope) { n += s; st.nivel += s; st.js.forEach(x => x.hablo = false); j.dicho = 'Sube ' + s; suena(st, 'caja'); } }
    else { j.dicho = falta ? 'Iguala' : 'Pasa'; suena(st, 'clic'); }
    j.fichas -= n; j.puso += n; st.bote += n;
  }
  j.hablo = true;
  if (dentro(st).length == 1) { const g = dentro(st)[0]; g.fichas += st.bote; g.gano = st.bote; st.res = { solo: g.id, bote: st.bote }; st.bote = 0; suena(st, 'cofre'); return pasa(st, 'muestra', 25); }
  if (dentro(st).every(x => x.hablo && x.puso == st.nivel)) return cierra(st);
  avanza(st); pasa(st, 'apuesta', 35);
}
function cierra(st) {
  if (st.paso == 1) { st.paso = 2; dentro(st).forEach(j => { abre(st, j); j.dicho = ''; }); suena(st, 'abre'); quitaOApuesta(st); }
  else { pasa(st, 'formula', 90); suena(st, 'misterio'); }
}
function compara(st, l, lado) {
  const alto = lado == 'alto', m = alto ? 20 : 1;
  const llave = j => { const cs = [...j.cartas].sort((a, b) => (a.v - b.v || a.c - b.c) * (alto ? -1 : 1))[0]; return [lejos(j.val[lado], m), (cs.v * 4 + cs.c) * (alto ? -1 : 1)]; };
  return [...l].sort((a, b) => { const x = llave(a), y = llave(b); return x[0] - y[0] || x[1] - y[1]; })[0];
}
function destapa(st) {
  for (const j of dentro(st)) {
    const f = j.formula || {}, b = { n: [0, 1, 2, 3], o: [0, 1, 2], r: j.raiz ? 0 : -1 };
    j.formula = { lado: f.lado, bajo: vale(j, f.bajo) ? f.bajo : b, alto: vale(j, f.alto) ? f.alto : b };
    j.val = { bajo: cuenta(j, j.formula.bajo), alto: cuenta(j, j.formula.alto) };
    if (!['bajo', 'alto', 'ambos'].includes(j.formula.lado)) j.formula.lado = lejos(j.val.bajo, 1) <= lejos(j.val.alto, 20) ? 'bajo' : 'alto';
  }
  let l = dentro(st), gb, ga; const fallo = [];
  for (;;) {
    gb = compara(st, l.filter(j => j.formula.lado != 'alto'), 'bajo'); ga = compara(st, l.filter(j => j.formula.lado != 'bajo'), 'alto');
    const x = l.find(j => j.formula.lado == 'ambos' && (gb != j || ga != j)); if (!x) break;
    if (l.length == 1) break; fallo.push(x.id); l = l.filter(j => j != x);
  }
  const bote = st.bote; st.bote = 0;
  if (ga && gb && ga != gb) { const m = Math.floor(bote / 2); ga.gano = gb.gano = m; ga.fichas += m; gb.fichas += m; st.bote = bote % 2; }
  else { const g = ga || gb; g.gano = bote; g.fichas += bote; }
  st.res = { bote, bajo: gb?.id, alto: ga?.id, fallo }; suena(st, 'cofre'); pasa(st, 'muestra', 45);
}
function sigue(st) {
  if (st.fase == 'quita') { dentro(st).forEach(j => { if (j.quita) { j.ops = j.ops.filter(o => o != '*'); j.quita = false; } }); apuestas(st); }
  else if (st.fase == 'apuesta') { const j = st.js[st.turno]; habla(st, j, { t: st.nivel > j.puso ? 'retira' : 'iguala' }); }
  else if (st.fase == 'formula') destapa(st);
  else if (st.fase == 'muestra') { if (st.mano >= st.de || st.elim && st.js.filter(j => j.fichas > 0).length < 2) { st.js.forEach(j => { j.pts = j.fichas - j.prest * 10; if (st.elim && j.vivo && !j.fichas) { j.vivo = false; j.salio = st.mano; } }); puestos(st); pasa(st, 'fin', 0); suena(st, 'gana'); } else { st.mano++; st.js.forEach(j => j.listo = false); reparte(st); } }
}
/* Fuerza de una mano para la máquina: solo mira sus propias cartas. */
function fuerza(j) {
  if (j.cartas.length == 4) { const b = mejores(j, .35); return Math.min(b.bajo.d, b.alto.d); }
  let s = 0; for (const v of [1, 3, 5, 7, 9]) { const b = mejores({ ...j, cartas: [...j.cartas, { v, c: 0 }] }, .3); s += Math.min(b.bajo.d, b.alto.d); } return s / 5;
}
JUEGOS.veinte = {
  nombre: 'Uno o Veinte', min: 2, max: 8, maquinas: true, elimina: true, PALOS, cuenta, mejores,
  crea(gente, op) {
    const st = { ritmo: op.ritmo, elim: !!op.elim, mano: 1, de: (op.elim ? [6, 10, 15] : [4, 7, 10])[op.largo], bote: 0, js: mezcla(gente).map(g => ({ id: g.id, nombre: g.nombre, bot: g.bot, vivo: true, fichas: 15, prest: 0, pts: 0 })) };
    reparte(st); return st;
  },
  accion(st, id, a) {
    const j = de(st, id); if (!j) return;
    if (st.fase == 'quita' && a.t == 'quita' && j.quita && ['+', '-', '*'].includes(a.o)) { j.ops = j.ops.filter(o => o != a.o); j.quita = false; if (!dentro(st).some(x => x.quita)) apuestas(st); }
    else if (st.fase == 'apuesta' && st.js[st.turno] == j && ['iguala', 'sube', 'retira'].includes(a.t)) habla(st, j, a);
    else if (st.fase == 'formula' && j.va && a.t == 'formula' && !j.cerro) { j.formula = { lado: a.lado, bajo: a.bajo, alto: a.alto }; if (a.ya) { j.cerro = true; if (dentro(st).every(x => x.cerro)) { dentro(st).forEach(x => x.cerro = false); destapa(st); } } }
    else if (st.fase == 'muestra' && a.t == 'listo') { j.listo = true; if (st.js.every(x => x.listo || x.bot || !x.vivo)) sigue(st); }
  },
  vence(st) { st.js.forEach(j => j.cerro = false); sigue(st); },
  maquina(st, id) {
    const j = de(st, id);
    if (st.fase == 'quita' && j.quita) return { t: 'quita', o: saca(['+', '-', '*', '-']) };
    if (st.fase == 'apuesta' && st.js[st.turno] == j) {
      const f = fuerza(j), falta = st.nivel - j.puso, puede = st.tope - st.nivel, buena = st.paso == 1 ? .35 : .12, floja = st.paso == 1 ? 1.6 : 1;
      if (puede && (f < buena ? Math.random() < .55 : Math.random() < .07) && st.nivel < 8) return { t: 'sube', n: 1 + azar(Math.min(3, puede)) };
      return { t: falta && f > floja && Math.random() < .3 + falta * .12 ? 'retira' : 'iguala' };
    }
    if (st.fase == 'formula' && j.va && !j.cerro) { const b = mejores(j, .35); return { t: 'formula', ya: 1, lado: b.bajo.d < .05 && b.alto.d < .05 ? 'ambos' : b.bajo.d <= b.alto.d ? 'bajo' : 'alto', bajo: b.bajo.f, alto: b.alto.f }; }
  },
  vista(st, id) {
    const abierto = st.fase == 'muestra' && !st.res?.solo || st.fase == 'fin';
    return {
      mano: st.mano, de: st.de, elim: st.elim, bote: st.bote, nivel: st.nivel, tope: st.tope, paso: st.paso, turno: st.fase == 'apuesta' ? st.js[st.turno].id : null, res: st.res,
      js: st.js.map(j => ({ id: j.id, nombre: j.nombre, bot: j.bot, vivo: j.vivo, salio: j.salio, rk: j.rk, fichas: j.fichas, prest: j.prest, va: j.va, puso: j.puso, dicho: j.dicho, raiz: j.raiz, ops: j.ops, quita: j.quita, cerro: !!j.cerro, listo: !!j.listo, gano: j.gano, pts: j.pts, cartas: j.cartas.map((c, i) => i || j.id == id || abierto && j.va ? c : null), ...(abierto && j.va && j.val ? { formula: j.formula, val: { bajo: String(j.val.bajo), alto: String(j.val.alto) } } : {}) })),
      yo: id
    };
  },
  corta(st) { st.js.forEach(j => { j.pts = j.fichas - j.prest * 10 + (st.fase == 'muestra' ? 0 : j.puso || 0); }); puestos(st); }, // lo apostado en la mano abierta se regresa
  puntos: porPuesto
};
})();
