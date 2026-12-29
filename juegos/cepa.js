/* CEPA CERO: roles ocultos y un virus que avanza por los números vecinos. */
(() => {
const ROLES = {
  sab: { n: 'Sabotaje', bando: 'mal', meta: 'Que solo queden en juego tu equipo y la persona inmune.' },
  lab: { n: 'Laboratorio', bando: 'bien', meta: 'Encuentra a la persona inmune y tómale dos muestras.' },
  pol: { n: 'Policía', bando: 'bien', meta: 'Arresta a todo el equipo de Sabotaje.' },
  per: { n: 'Periodista', bando: 'bien', meta: 'Averigua quién es quién y ayuda a tu bando.' },
  coy: { n: 'Coyote', bando: 'solo', meta: 'Logra que te saquen del juego. Mientras más pronto, más puntos.' },
  civ: { n: 'Civil', bando: 'bien', meta: 'Sobrevive y ayuda a descubrir a Sabotaje.' }
};
const reparto = n => {
  const l = ['sab', 'lab', 'pol'];
  if (n >= 6) l.push('coy');
  if (n >= 7) l.push('sab');
  if (n >= 8) l.push('lab');
  if (n >= 9) l.push('per');
  while (l.length < n) l.push('civ');
  return l;
};
const vivos = st => st.js.filter(j => j.vivo);
const de = (st, id) => st.js.find(j => j.id == id);
const enfermos = st => vivos(st).filter(j => j.inf);
const orden = (st, l) => [...l].sort((a, b) => a.num - b.num);
const tarea = (st, j) => j.rol == 'lab' ? 'muestra' : j.rol == 'pol' ? (st.ronda > 1 && j.esposas ? 'arresta' : 'sospecha') : j.rol == 'per' ? 'investiga' : j.rol == 'sab' && !enfermos(st).length ? 'contagia' : 'sospecha';

function secreto(st) { st.js.forEach(j => { j.plan = {}; j.listo = false; }); pasa(st, 'secreto', 60); suena(st, 'misterio'); }

function resuelve(st) {
  const r = st.ronda, parte = [], salen = new Map(), mal = st.js.filter(j => j.vivo && j.rol == 'sab'), habia = enfermos(st).length;
  for (const j of vivos(st)) j.ultimo = j.plan.meta || null;
  // 1. antídotos
  for (const j of mal) { const t = de(st, j.plan.antidoto); if (t?.vivo) { t.inf = 0; t.prot = true; j.antidoto = 0; } }
  // 2. dardos y arrestos, a la vez
  for (const j of mal) { const t = de(st, j.plan.dardo); if (t?.vivo) { salen.set(t, 'dardo'); j.dardo = 0; } }
  for (const j of vivos(st)) if (j.rol == 'pol' && st.ronda > 1 && j.esposas) { const t = de(st, j.plan.meta); if (t?.vivo) { salen.set(t, 'arresto'); j.esposas--; } }
  // 3. muestras y reportajes (solo de quien sigue en juego)
  let avance = false;
  for (const j of vivos(st)) {
    const t = de(st, j.plan.meta); if (!t || salen.has(j)) continue;
    if (j.rol == 'lab') { const ok = t.inmune && !salen.has(t); if (ok) avance = true; j.notas.push(`Ronda ${r}: muestra de ${t.nombre}, ${ok ? '¡sirve para la cura!' : salen.has(t) ? 'salió del juego antes del análisis' : 'no sirve'}`); }
    if (j.rol == 'per') j.notas.push(`Ronda ${r}: ${t.nombre} es ${ROLES[t.rol].n}`);
  }
  if (avance) st.cura++;
  for (const [t] of salen) t.vivo = false;
  // 4. el virus pasa a los números vecinos y quien lleva dos rondas sale
  const anillo = orden(st, vivos(st)), ya = anillo.filter(j => j.inf), nuevos = new Set();
  for (const j of ya) { const i = anillo.indexOf(j); for (const d of [1, -1]) { const v = anillo[(i + d + anillo.length) % anillo.length]; if (!v.inf && !v.prot) nuevos.add(v); } }
  for (const j of ya) if (r - j.inf >= 2) { if (j.inmune) { j.inf = 0; j.prot = true; } else { salen.set(j, 'virus'); j.vivo = false; } }
  for (const j of nuevos) j.inf = r;
  // 5. contagio nuevo de Sabotaje, si no había virus
  if (!habia) {
    const votos = mal.filter(j => j.plan.meta).map(j => de(st, j.plan.meta));
    let t = votos.length ? saca(votos) : saca(vivos(st).filter(j => j.rol != 'sab' && !j.prot).concat(vivos(st)));
    if (t && !t.vivo) t = orden(st, vivos(st)).find(j => j.num > t.num) || orden(st, vivos(st))[0];
    if (t && !t.prot) t.inf = r;
  }
  for (const [t, c] of salen) { t.salio = r; t.causa = c; parte.push({ c, quien: t.nombre, num: t.num, rol: ROLES[t.rol].n, k: t.rol }); }
  st.pub = { cont: enfermos(st).length, avance };
  st.parte = parte;
  // ¿Terminó?
  const sab = vivos(st).filter(j => j.rol == 'sab').length, otros = vivos(st).filter(j => j.rol != 'sab' && !j.inmune).length;
  if (st.cura >= 2) return acaba(st, 'bien', 'La cura está lista.');
  if (!sab) return acaba(st, 'bien', 'Todo Sabotaje quedó fuera.');
  if (!otros) return acaba(st, 'mal', 'Ya nadie puede detener a Sabotaje.');
  pasa(st, 'parte', 40); suena(st, salen.size ? 'mal' : 'redoble');
}
function acaba(st, gana, porque) {
  st.gana = gana; st.porque = porque;
  for (const j of st.js) {
    if (j.rol == 'sab') j.pts = gana == 'mal' ? 4 : 0;
    else if (j.rol == 'coy') j.pts = !j.salio ? 0 : j.salio <= 2 ? 3 : j.salio <= 4 ? 2 : 1;
    else {
      j.pts = gana == 'bien' ? 2 + (j.vivo ? 1 : 0) : 0;
      if (gana == 'bien' && (j.rol == 'lab' && st.cura >= 2 || j.rol == 'pol' && st.cura < 2)) j.pts++;
      if (j.rol == 'civ' && de(st, j.ultimo)?.rol == 'sab') j.pts++;
    }
  }
  pasa(st, 'fin', 0); suena(st, 'gana');
}
const sigue = st => { if (st.fase == 'papel') pasa(st, 'charla', st.nivel == 1 ? 60 : 90); else if (st.fase == 'charla') secreto(st); else if (st.fase == 'secreto') resuelve(st); else if (st.fase == 'parte') { st.ronda++; st.js.forEach(j => j.listo = false); pasa(st, 'charla', st.nivel == 1 ? 120 : 180); } };

JUEGOS.cepa = {
  nombre: 'Cepa Cero', min: 5, max: 12, maquinas: false, ROLES, reparto,
  crea(gente, op) {
    const roles = mezcla(reparto(gente.length)), nums = mezcla(gente.map((_, i) => i + 1));
    const st = { ritmo: op.ritmo, nivel: op.nivel, ronda: 1, cura: 0, parte: [], pub: { cont: 0 }, js: gente.map((g, i) => ({ id: g.id, nombre: g.nombre, num: nums[i], rol: roles[i], vivo: true, inf: 0, prot: false, notas: [], plan: {}, prueba: null, dardo: roles[i] == 'sab' ? 1 : 0, antidoto: roles[i] == 'sab' ? 1 : 0, listo: false, pts: 0, esposas: roles[i] == 'pol' ? 2 * roles.filter(r => r == 'sab').length : 0 })) };
    saca(st.js.filter(j => j.rol == 'civ')).inmune = true;
    pasa(st, 'papel', 60); suena(st, 'misterio'); return st;
  },
  accion(st, id, a) {
    const j = de(st, id); if (!j || !j.vivo) return;
    if (a.t == 'listo' && st.fase != 'fin') { j.listo = true; if (vivos(st).every(x => x.listo)) { st.js.forEach(x => x.listo = false); sigue(st); } }
    else if (a.t == 'prueba' && !j.prueba && (st.fase == 'charla' || st.fase == 'secreto')) j.prueba = { r: st.ronda, si: !!j.inf };
    else if (st.fase == 'secreto' && !j.listo) {
      const t = de(st, a.a);
      if (a.t == 'meta' && t?.vivo && t != j) j.plan.meta = t.id;
      else if ((a.t == 'dardo' || a.t == 'antidoto') && j[a.t]) { if (!a.a) delete j.plan[a.t]; else if (t?.vivo && (a.t == 'antidoto' || t != j)) j.plan[a.t] = t.id; }
    }
  },
  vence: sigue,
  vista(st, id) {
    const yo = de(st, id), fin = st.fase == 'fin', todo = fin || yo && !yo.vivo;
    return {
      ronda: st.ronda, cura: st.cura, cont: st.pub.cont, avance: st.pub.avance, parte: st.parte, gana: st.gana, porque: st.porque, roles: reparto(st.js.length),
      js: orden(st, st.js).map(j => ({ id: j.id, nombre: j.nombre, num: j.num, vivo: j.vivo, listo: j.listo, causa: j.causa, ...(todo || !j.vivo ? { rol: j.rol } : yo?.rol == j.rol && (j.rol == 'sab' || j.rol == 'lab') ? { rol: j.rol } : {}), ...(todo ? { inf: !!j.inf, inmune: fin || !j.vivo || todo ? !!j.inmune : undefined } : {}), ...(fin ? { pts: j.pts } : {}) })),
      yo: yo && { id, num: yo.num, rol: yo.rol, vivo: yo.vivo, listo: yo.listo, notas: yo.notas, prueba: yo.prueba, dardo: yo.dardo, antidoto: yo.antidoto, esposas: yo.esposas, plan: yo.plan, tarea: tarea(st, yo), meta: ROLES[yo.rol].meta }
    };
  },
  puntos: st => st.js.map(j => ({ id: j.id, p: j.pts }))
};
})();
