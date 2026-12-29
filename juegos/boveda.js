/* LA BÓVEDA: problemas que se abren pensando. Cada uno se fabrica al momento y se comprueba que tenga una sola respuesta. */
(() => {
const de = (st, id) => st.js.find(j => j.id == id);
const GENTE = ['Nova', 'Rigel', 'Vega', 'Orión', 'Lira', 'Altair', 'Cometa'];
const perm = l => l.length < 2 ? [l] : l.flatMap((x, i) => perm([...l.slice(0, i), ...l.slice(i + 1)]).map(p => [x, ...p]));
const CLAVES = []; for (let i = 0; i < 1000; i++) { const s = String(i).padStart(3, '0'); if (new Set(s).size == 3) CLAVES.push(s); }
const mide = (c, g) => { let b = 0, m = 0; for (let i = 0; i < 3; i++) if (c[i] == g[i]) b++; else if (c.includes(g[i])) m++; return [b, m]; };
const dime = ([b, m]) => !b && !m ? 'Ningún dígito es correcto' : [b && `${['', 'Un dígito correcto', 'Dos dígitos correctos'][b]} y en su lugar`, m && `${b ? ['', 'otro correcto', 'otros dos correctos'][m] : ['', 'Un dígito correcto', 'Dos dígitos correctos', 'Tres dígitos correctos'][m]}, pero en otro lugar`].filter(Boolean).join('; ');
const ord = ['primer', 'segundo', 'tercer', 'cuarto', 'quinto'];
const T = {
  clave() {
    for (;;) {
      const s = saca(CLAVES), l = []; let q = CLAVES;
      while (q.length > 1 && l.length < 9) { const g = saca(CLAVES); if (g == s) continue; const r = mide(s, g), x = q.filter(c => mide(c, g).join() == r.join()); if (x.length < q.length && r[0] < 3) { l.push([g, r]); q = x; } }
      if (q.length > 1) continue;
      for (let i = l.length - 1; i >= 0; i--) { const m = l.filter((_, k) => k != i); if (CLAVES.filter(c => m.every(([g, r]) => mide(c, g).join() == r.join())).length == 1) l.splice(i, 1); }
      if (l.length < 4 || l.length > 5) continue;
      return { titulo: 'La clave de tres dígitos', texto: 'La clave tiene tres dígitos diferentes. Estos intentos fallaron, pero dejaron pistas:', pistas: l.map(([g, r]) => ({ k: g, t: dime(r) })), num: 3, resp: s, porque: `${s} es la única clave que cumple con todas las pistas a la vez.` };
    }
  },
  balanza() {
    const F = ['☀', '☾', '★'];
    for (;;) {
      const v = [2 + azar(9), 2 + azar(9), 2 + azar(9)]; if (new Set(v).size < 3) continue;
      const e = [...Array(3)].map(() => [azar(3), azar(3), azar(3)]); if (e.some(x => x.filter(Boolean).length < 2 || x[0] + x[1] + x[2] > 4) || new Set(e.map(String)).size < 3) continue;
      const tot = x => x.reduce((s, n, i) => s + n * v[i], 0); let c = 0; for (let a = 1; a < 31; a++) for (let b = 1; b < 31; b++) for (let d = 1; d < 31; d++) if (e.every(x => x[0] * a + x[1] * b + x[2] * d == tot(x))) c++;
      if (c != 1) continue; const p = [1 + azar(2), 1 + azar(2), 1 + azar(2)], dib = x => x.map((n, i) => F[i].repeat(n)).join(' ').trim().replace(/ +/g, ' ');
      return { titulo: 'La balanza', texto: 'Cada figura pesa siempre lo mismo, en kilos enteros. La balanza marcó esto:', pistas: e.map(x => ({ k: dib(x), t: `${tot(x)} kilos` })), pregunta: `¿Cuánto pesan juntas ${dib(p)}?`, num: 0, resp: String(tot(p)), porque: `${F[0]} pesa ${v[0]}, ${F[1]} pesa ${v[1]} y ${F[2]} pesa ${v[2]}. En total, ${tot(p)}.` };
    }
  },
  testigos() {
    for (;;) {
      const g = mezcla(GENTE).slice(0, 4), d = g.map((n, i) => { const o = g.filter(x => x != n), t = azar(4), [a, b] = mezcla(o); return t == 0 ? { t: `Fue ${a}`, f: c => c == a } : t == 1 ? { t: 'No fui yo', f: c => c != n } : t == 2 ? { t: `No fue ${a}`, f: c => c != a } : { t: `Fue ${a} o fue ${b}`, f: c => c == a || c == b }; });
      const uno = azar(2), quiere = uno ? 1 : 3, l = g.filter(c => d.filter(x => x.f(c)).length == quiere); if (l.length != 1 || new Set(d.map(x => x.t)).size < 3) continue;
      const c = l[0], si = g.filter((_, i) => d[i].f(c)), no = g.filter((_, i) => !d[i].f(c));
      return { titulo: 'Los testigos', texto: `Alguien robó el cristal de la nave. De estas cuatro personas, <b>${uno ? 'solo una dice la verdad' : 'solo una miente'}</b>.`, pistas: g.map((n, i) => ({ k: n, t: `«${d[i].t}»` })), pregunta: '¿Quién lo robó?', op: g, resp: c, porque: `Fue ${c}. ${uno ? `Así, solo ${si[0]} dice la verdad` : `Así, solo ${no[0]} miente`}; con cualquier otra persona la cuenta no sale.` };
    }
  },
  llegada() {
    const n = 5, g = mezcla(GENTE).slice(0, n), P = perm(g), s = saca(P), en = (p, x) => p.indexOf(x);
    const F = [];
    for (const a of g) { if (en(s, a) && en(s, a) < n - 1) F.push([`${a} no llegó ni al principio ni al final`, p => en(p, a) > 0 && en(p, a) < n - 1]);
      for (const b of g) if (a != b) { const x = en(s, b) - en(s, a); if (x == 1) F.push([`${a} llegó justo antes que ${b}`, p => en(p, b) - en(p, a) == 1]); else if (x > 1) F.push([`${a} llegó antes que ${b}`, p => en(p, a) < en(p, b)]); if (x == 2 || x == -2) F.push([`Entre ${a} y ${b} llegó exactamente una nave`, p => Math.abs(en(p, a) - en(p, b)) == 2]); } }
    let q = P, l = []; for (const f of mezcla(F)) { const x = q.filter(f[1]); if (x.length < q.length) { l.push(f); q = x; } if (q.length == 1) break; }
    for (let i = l.length - 1; i >= 0; i--) { const m = l.filter((_, k) => k != i); if (P.filter(p => m.every(f => f[1](p))).length == 1) l.splice(i, 1); }
    const k = azar(n); return { titulo: 'Orden de llegada', texto: 'Cinco naves llegaron a la estación, una por una.', pistas: l.map((f, i) => ({ k: i + 1, t: f[0] })), pregunta: `¿Quién llegó en ${ord[k]} lugar?`, op: g, resp: s[k], porque: `El orden fue: ${s.join(', ')}.` };
  },
  serie() {
    const a = 2 + azar(6), b = 2 + azar(4), c = 1 + azar(5);
    const [s, por] = saca([
      () => { const l = [a]; while (l.length < 6) l.push(l.at(-1) * 2 + (c % 2 ? c : -1)); return [l, `Cada número es el doble del anterior ${c % 2 ? 'más ' + c : 'menos 1'}.`]; },
      () => { const l = [a, a + b]; while (l.length < 7) l.push(l.at(-1) + l.at(-2)); return [l, 'Cada número es la suma de los dos anteriores.']; },
      () => { const l = [a]; for (let i = 0; l.length < 7; i++) l.push(l.at(-1) + b + i * 2); return [l, `Primero se suma ${b}, y cada vez se suman 2 más.`]; },
      () => { const l = []; for (let i = 1; i < 8; i++) l.push(i * i + c); return [l, `Son 1×1, 2×2, 3×3 y así, más ${c}.`]; },
      () => { const l = [a * 2]; while (l.length < 7) l.push(l.length % 2 ? l.at(-1) + b + 4 : l.at(-1) - b); return [l, `Se suma ${b + 4}, se resta ${b}, y se repite.`]; },
      () => { const l = [a]; while (l.length < 7) l.push(l.length % 2 ? l.at(-1) * 2 : l.at(-1) + c); return [l, `Se multiplica por 2, se suma ${c}, y se repite.`]; }
    ])();
    return { titulo: 'La señal numérica', texto: 'Los números siguen una regla. ¿Cuál es el que sigue?', pistas: [{ k: s.slice(0, -1).join(', ') + ', …', t: '' }], num: 0, resp: String(s.at(-1)), porque: por + ` Sigue ${s.at(-1)}.` };
  },
  dicho(st) {
    const v = JUEGOS.boveda.visto; if (v.length >= DICHO.length) v.length = 0;
    const i = saca(DICHO.map((_, i) => i).filter(i => !v.includes(i))); v.push(i); const [texto, resp, porque, op] = DICHO[i];
    return { titulo: 'Piénsalo dos veces', texto, pistas: [], op, num: 0, resp, porque };
  }
};
const DICHO = [
  ['El combustible de un tanque se duplica cada minuto. El tanque se llena en 30 minutos. ¿En qué minuto iba exactamente a la mitad?', '29', 'Si se duplica cada minuto, un minuto antes de llenarse iba a la mitad.'],
  ['Cinco robots arman cinco naves en cinco minutos. ¿Cuántos minutos tardan cien robots en armar cien naves?', '5', 'Cada robot tarda 5 minutos en armar su nave. Cien robots arman cien naves en esos mismos 5 minutos.'],
  ['Un casco y una capa cuestan 110 créditos. El casco cuesta 100 créditos más que la capa. ¿Cuánto cuesta la capa?', '5', 'La capa cuesta 5 y el casco 105: juntos son 110 y la diferencia es 100.'],
  ['En un cajón a oscuras hay 10 calcetas negras y 10 blancas. ¿Cuántas tienes que sacar, como mínimo, para asegurar dos del mismo color?', '3', 'Con dos podrían salir una de cada color. La tercera siempre repite alguno.'],
  ['En una reunión hay seis comandantes. Cada quien le da la mano una sola vez a cada uno de los demás. ¿Cuántos apretones de mano hay?', '15', 'Son 5 + 4 + 3 + 2 + 1 = 15.'],
  ['Un caracol lunar sube una antena de 10 metros. Cada día sube 3 metros y cada noche resbala 2. ¿En qué día llega hasta arriba?', '8', 'Después de 7 días y 7 noches va en el metro 7. El día 8 sube 3 y llega.'],
  ['Tienes nueve monedas idénticas, pero una pesa menos. Con una balanza de dos platos, ¿cuántas pesadas bastan para encontrarla siempre?', '2', 'Pesas tres contra tres y sabes en qué trío está. Luego pesas una contra una de ese trío.'],
  ['La campana de la nave tarda 5 segundos en dar 6 campanadas, a ritmo parejo. ¿Cuántos segundos tarda en dar 12?', '11', 'Entre 6 campanadas hay 5 espacios de un segundo. Entre 12 hay 11.'],
  ['Una capitana tiene cuatro hijas, y cada hija tiene un hermano. ¿Cuántos hijos e hijas tiene en total, como mínimo?', '5', 'Las cuatro hijas comparten al mismo hermano: 4 + 1 = 5.'],
  ['Si 3 pilotos comen 3 raciones en 3 días, ¿cuántas raciones comen 9 pilotos en 9 días?', '27', 'Cada piloto come una ración cada 3 días. En 9 días come 3, y 9 pilotos comen 27.'],
  ['Un cable de 12 metros se corta en tramos de 2 metros, sin doblarlo ni encimarlo. ¿Cuántos cortes se hacen?', '5', 'Salen 6 tramos, y para separarlos bastan 5 cortes.'],
  ['En un torneo de duelos, quien pierde queda fuera. Empiezan 32 pilotos. ¿Cuántos duelos hay hasta tener campeón?', '31', 'Cada duelo elimina a uno, y hay que eliminar a 31.'],
  ['Si escribes todos los números del 1 al 100, ¿cuántas veces escribes el dígito 7?', '20', 'Diez veces en las unidades (7, 17… 97) y diez en las decenas (70 a 79).'],
  ['Hace dos días Nova tenía 17 años, y el año que viene cumplirá 20. ¿Qué día es hoy?', '1 de enero', 'Cumple el 31 de diciembre. El 30 tenía 17, ayer cumplió 18, este año cumplirá 19 y el que viene, 20.', ['31 de diciembre', '1 de enero', '29 de febrero', '30 de junio']],
  ['En una fila de naves, la tuya es la quinta contando desde adelante y la novena contando desde atrás. ¿Cuántas naves hay?', '13', 'Hay 4 adelante, 8 atrás y la tuya: 13.'],
  ['Tres cajas dicen «Oro», «Plata» y «Oro y plata», pero todas las etiquetas están mal. ¿De cuál sacas una sola moneda para saber qué hay en las tres?', 'Oro y plata', 'Como la etiqueta miente, esa caja tiene de un solo metal. La moneda te dice cuál, y las otras dos se deducen.', ['Oro', 'Plata', 'Oro y plata', 'No se puede saber']]
];
function abre(st) {
  st.ronda++; if (!st.tipos.length) st.tipos = mezcla(Object.keys(T).filter(k => k != st.tipo)); st.tipo = st.tipos.pop(); st.q = T[st.tipo](st); st.fuera = [];
  st.js.forEach(j => { j.ok = 0; j.ult = 0; j.traba = 0; j.listo = false; j.falla = 0; }); st.abren = 0; pasa(st, 'problema', st.tipo == 'serie' || st.tipo == 'dicho' ? 100 : 180); suena(st, 'misterio');
}
function cierra(st) { if (st.elim && st.ronda % 2 == 0 && st.ronda < st.de) corte(st, enJuego(st).length > 6 ? 2 : 1); pasa(st, 'solucion', 40); suena(st, st.abren ? 'cofre' : 'casi'); }
function sigue(st) { if (st.fase == 'problema') cierra(st); else if (st.fase == 'solucion') { if (st.ronda >= st.de) { puestos(st); pasa(st, 'fin', 0); suena(st, 'gana'); } else abre(st); } }
JUEGOS.boveda = {
  nombre: 'La Bóveda', min: 1, max: 12, maquinas: false, elimina: true, T, DICHO, visto: [],
  crea(gente, op) { const st = { ritmo: op.ritmo, nivel: op.nivel, elim: !!op.elim, ronda: 0, tipos: [], de: [4, 6, 10][op.largo], js: gente.map(g => ({ id: g.id, nombre: g.nombre, pts: 0, vivo: true })) }; abre(st); return st; },
  accion(st, id, a) {
    const j = de(st, id); if (!j) return;
    if (st.fase == 'solucion' && a.t == 'listo') { j.listo = true; if (st.js.every(x => x.listo)) sigue(st); }
    else if (st.fase == 'problema' && a.t == 'abre' && j.vivo && !j.ok && RELOJ() >= j.traba) {
      if (String(a.v) == st.q.resp) { j.ok = ++st.abren; const p = Math.max(2, 6 - st.abren); j.ult += p; j.pts += p; suena(st, 'bien'); if (enJuego(st).every(x => x.ok)) cierra(st); }
      else { j.pts--; j.ult--; j.falla++; j.traba = RELOJ() + 15000; suena(st, 'mal'); }
    }
  },
  vence: sigue,
  vista(st, id) {
    const y = de(st, id), c = st.fase == 'solucion', { resp, porque, ...q } = st.q;
    return { ronda: st.ronda, de: st.de, elim: st.elim, q: c ? st.q : q, fuera: st.fuera, js: st.js.map(j => ({ id: j.id, nombre: j.nombre, pts: j.pts, vivo: j.vivo, salio: j.salio, rk: j.rk, ok: j.ok, listo: c ? j.listo : !!j.ok, ...(c ? { gano: j.ult } : {}) })), yo: y && { id, vivo: y.vivo, ok: y.ok, falla: y.falla, listo: j_l(y), traba: Math.max(0, Math.ceil((y.traba - RELOJ()) / 1000)) } };
  },
  puntos: porPuesto
};
const j_l = j => !!j.listo;
})();
