/* Entrada, salas y repaso de cada partida. La casa es el aparato que abrió la sala: guarda el juego y reparte vistas. */
const $ = q => document.querySelector(q), lee = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, guarda = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const YO = lee('sk-id') || 'g' + Math.random().toString(36).slice(2, 11); guarda('sk-id', YO);
const PISTA = { cepa: 'infil', veinte: 'precio', fauna: 'tesoro', panal: 'verdad', aterriza: 'tesoro', eco: null, turbo: 'gamer', boveda: 'tension', medio: 'verdad', mina: 'tesoro', aduana: 'infil', apagon: 'precio' };
const NUEVO = ['medio', 'mina', 'aduana', 'apagon'];
const SECCION = [
  { n: 'Toda la familia', s: 'De 10 años a los abuelitos. Fáciles de entender y para jugar juntos.', j: ['medio', 'mina', 'aduana', 'apagon', 'aterriza', 'eco', 'panal', 'fauna'] },
  { n: 'Jóvenes', s: 'De 12 a 18 años. Reflejos, memoria y velocidad.', j: ['apagon', 'mina', 'aduana', 'turbo', 'eco', 'panal', 'cepa'] },
  { n: 'Adultos', s: 'Acertijos, apuestas y engaños para jugar en serio.', j: ['aduana', 'medio', 'mina', 'boveda', 'cepa', 'veinte', 'fauna', 'panal'] }];
const ALARMA = ['papel', 'charla', 'secreto', 'apuesta', 'formula', 'quita', 'trio', 'puja', 'coloca', 'busca', 'responde', 'elige', 'repite', 'problema', 'cava', 'carga', 'pregunta']; // fases en las que se acaba el tiempo de alguien
const solito = k => JUEGOS[k].maquinas || JUEGOS[k].min == 1;
const BOTS = ['Robo Tito', 'Robo Lupe', 'Robo Beto', 'Robo Nina', 'Robo Paco'];
let S = { p: 'inicio', nivel: 0, juego: 'aterriza', nombre: lee('sk-nombre') || '', cod: '' }, casa = null, red = null, V0 = null, fin = 0, conecta = false, visto = 0, cola = [], capa = null, hist = '';

/* ================= La casa ================= */
const vivo = g => g.bot || g.id == YO && !casa.tele || Date.now() - g.visto < 14000;
const mando = () => casa.tele ? casa.gente.find(g => !g.bot && vivo(g))?.id : YO;
function abreCasa({ tele, solo, juego }) {
  casa = { codigo: RED.nuevo(), tele, solo, gente: [], elegido: juego || S.juego, juego: null, st: null, tut: null, al: 0, op: { largo: S.nivel ? 1 : 0, ritmo: 1, elim: S.nivel ? 1 : 0, video: 1, nivel: S.nivel } };
  if (!tele) casa.gente.push({ id: YO, nombre: S.nombre || 'Yo', visto: Date.now(), oro: 0 });
  if (solo && JUEGOS[casa.elegido].maquinas) BOTS.slice(0, 3).forEach((n, i) => casa.gente.push({ id: 'bot' + i, nombre: n, bot: true, oro: 0 }));
  prendeCasa(); 
}
function prendeCasa() {
  S.p = 'sala'; SON.activa(); despierto(); if (!casa.solo) RED.abre(casa.codigo, true, YO, recibeCasa, ok => { conecta = ok; pinta(); }).then(r => red = r);
  clearInterval(casa.lat); ultimo = Date.now(); casa.lat = setInterval(tic, 250); emite();
}
function recibeCasa(m) {
  if (!casa || typeof m.id != 'string') return; let g = casa.gente.find(x => x.id == m.id);
  if (!g && m.t == 'p') {
    const n = String(m.nombre || '').trim().slice(0, 12) || 'Jugador';
    // si alguien perdió su lugar (otro navegador, otro celular), lo recupera con el mismo nombre
    g = casa.gente.find(x => !x.bot && x.id != YO && x.nombre.toLowerCase() == n.toLowerCase() && !vivo(x));
    if (g) { casa.st?.js.forEach(j => { if (j.id == g.id) j.id = m.id; }); const s = casa.st; if (s) { if (s.quien == g.id) s.quien = m.id; if (s.cola) s.cola = s.cola.map(x => x == g.id ? m.id : x); } g.id = m.id; }
    else { if (casa.gente.length >= 16) return; let nn = n, k = 2; while (casa.gente.some(x => x.nombre.toLowerCase() == nn.toLowerCase())) nn = n.slice(0, 10) + ' ' + k++; casa.gente.push(g = { id: m.id, nombre: nn, oro: 0, seq: 0 }); SON.fx('abre'); }
  }
  if (!g) return; const antes = vivo(g); g.visto = Date.now();
  if (m.t == 'a') { if (m.s > (g.seq || 0)) { g.seq = m.s; actua(g.id, m.a); } red.manda(g.id, { t: 'k', s: g.seq }); }
  if (m.t == 'adios') { g.visto = 0; if (!casa.st && !casa.tut) casa.gente = casa.gente.filter(x => x != g); }
  if (m.t == 'p') { if (m.n != g.n) g.txt = ''; else red.manda(g.id, { t: 'k', s: g.seq || 0 }); }
  emite();
}
function actua(id, a) {
  if (!a || !casa) return;
  if (a.j) {
    if (id != YO && id != mando()) return; const J = JUEGOS[casa.elegido];
    if (a.j == 'elige' && JUEGOS[a.v]) { elige(a.v); }
    else if (a.j == 'nivel' && SECCION[a.v] && !casa.st) { casa.op.nivel = +a.v; casa.op.elim = +a.v ? 1 : 0; const l = SECCION[a.v].j.filter(k => !casa.solo || solito(k)); if (!l.includes(casa.elegido)) elige(l[0]); }
    else if (a.j == 'saltar') { if (casa.tut) comienza(); }
    else if (a.j == 'op' && a.k in casa.op) casa.op[a.k] = +a.v;
    else if (a.j == 'bot' && !casa.st) { const l = casa.gente.filter(g => g.bot); if (a.v > 0 && l.length < BOTS.length && J.maquinas) { const i = BOTS.findIndex(n => !l.some(g => g.nombre == n)); casa.gente.push({ id: 'bot' + i, nombre: BOTS[i], bot: true, oro: 0 }); } else if (a.v < 0 && l.length) casa.gente.splice(casa.gente.indexOf(l.at(-1)), 1); }
    else if (a.j == 'quita' && !casa.st) casa.gente = casa.gente.filter(g => g.id != a.v || g.id == YO);
    else if (a.j == 'empieza' && !casa.tut && (!casa.st || casa.st.fase == 'fin')) {
      const l = casa.gente.filter(vivo).slice(0, J.max); if (l.length < J.min) return;
      const otra = casa.st; casa.st = null; if (!otra && casa.op.video) { const d = TUT.dura(casa.elegido) * 1000; casa.juego = casa.elegido; casa.tut = { k: Date.now(), dura: d, fin: Date.now() + d }; } else comienza();
    } else if (a.j == 'termina') { casa.st = casa.juego = casa.tut = null; }
  } else if (casa.st) JUEGOS[casa.juego].accion(casa.st, id, a);
}
function elige(k) { casa.elegido = k; if (!JUEGOS[k].maquinas) casa.gente = casa.gente.filter(g => !g.bot); else if (casa.solo) for (let i = 0; casa.gente.length < 4; i++) casa.gente.push({ id: 'bot' + i, nombre: BOTS[i], bot: true, oro: 0 }); }
function comienza() {
  const J = JUEGOS[casa.elegido], l = casa.gente.filter(vivo).slice(0, J.max); casa.tut = null; if (l.length < J.min) { casa.juego = null; return; }
  casa.juego = casa.elegido; casa.oro = false; casa.st = J.crea(l.map(g => ({ id: g.id, nombre: g.nombre, bot: g.bot })), casa.op); casa.st.k = Date.now();
}
let ultimo = Date.now();
function tic() {
  const t = Date.now(), hueco = t - ultimo; ultimo = t; if (!casa) return; const st = casa.st;
  if (casa.tut) { if (hueco > 4000) casa.tut.fin += hueco; if (t >= casa.tut.fin) comienza(); }
  else if (st) {
    if (hueco > 4000 && st.fin) st.fin += hueco; // el aparato se durmió: no se pierde tiempo
    const J = JUEGOS[casa.juego];
    if (st.fin && t >= st.fin) { if (ALARMA.includes(st.fase)) { casa.al++; SON.fx('alarma'); } J.vence(st); }
    if (J.maquinas) for (const g of casa.gente) if (g.bot) { if (g.k != st.fase + st.fin) { g.k = st.fase + st.fin; g.t = t + 900 + Math.random() * 1800; } else if (t > g.t) { const a = J.maquina(st, g.id); g.t = t + 1500; if (a) { J.accion(st, g.id, a); break; } } }
    if (st.fase == 'fin' && !casa.oro) { casa.oro = true; const l = J.puntos(st), m = Math.max(...l.map(x => x.p)); if (l.length > 1) for (const x of l) if (x.p == m && (m > 0 || casa.juego != 'cepa')) { const g = casa.gente.find(g => g.id == x.id); if (g) g.oro++; } }
  }
  emite();
}
function vistaDe(id) {
  const st = casa.st, m = mando(), tu = casa.tut;
  return {
    sala: { codigo: casa.codigo, tele: casa.tele, solo: casa.solo, elegido: casa.elegido, op: casa.op, manda: id == null || id == m || id == YO, jefe: casa.gente.find(g => g.id == m)?.nombre, gente: casa.gente.map(g => ({ id: g.id, nombre: g.nombre, bot: g.bot, oro: g.oro, ok: vivo(g) })) },
    al: casa.al + (st?.son?.s == 'alarma' ? 1 : 0), ...(tu ? { fase: 'tutorial', juego: casa.juego, k: tu.k, dura: tu.dura, plazo: tu.fin, v: { js: [] } } : {
    juego: casa.juego, k: st?.k, fase: st?.fase, son: st?.son, dura: st?.dura, plazo: st?.fin || 0, v: st && JUEGOS[casa.juego].vista(st, id) })
  };
}
function emite() {
  if (!casa) return; const mia = vistaDe(casa.tele ? null : YO), plazo = casa.tut?.fin || casa.st?.fin, resta = () => plazo ? Math.max(0, plazo - Date.now()) : 0;
  const txt = JSON.stringify(mia); if (txt != casa.txt) { casa.txt = txt; toma(mia, resta()); const { lat, ...c } = casa; guarda('sk-casa', { ...c, resta: resta(), cuando: Date.now() }); }
  if (red) for (const g of casa.gente) if (!g.bot && g.id != YO && vivo(g)) { const v = vistaDe(g.id), x = JSON.stringify(v); if (x != g.txt) { g.txt = x; g.n = Math.max((g.n || 0) + 1, Date.now()); red.manda(g.id, { t: 'v', n: g.n, v, r: resta(), s: g.seq || 0 }); } }
}
/* ================= Quien entra con código ================= */
let latido = 0;
function entra() {
  S.p = 'sala'; V0 = null; visto = 0; cola = []; guarda('sk-sala', { c: S.cod, cuando: Date.now() }); guarda('sk-nombre', S.nombre); despierto(); pinta();
  RED.abre(S.cod, false, YO, m => {
    visto = Date.now(); if (m.s != null) cola = cola.filter(x => x.s > m.s);
    if (m.t == 'v' && m.n > (S.n || 0)) { S.n = m.n; toma(m.v, m.r); }
  }, ok => { conecta = ok; if (ok) late(); pinta(); }).then(r => { red = r; });
  S.n = 0; clearInterval(latido); let c = 0; latido = setInterval(() => { if (cola.length && Date.now() - cola[0].t > 1100) { cola[0].t = Date.now(); red?.manda('casa', { t: 'a', id: YO, s: cola[0].s, a: cola[0].a }); } if (++c % 8 == 0 || !V0 && c % 4 == 0) { late(); if (c % 24 == 0) pinta(); } }, 500);
}
const late = () => red?.manda('casa', { t: 'p', id: YO, nombre: S.nombre, n: S.n || 0 });
let seq = 0;
function manda(a) {
  if (casa) { actua(YO, a); emite(); return; }
  seq = Math.max(seq + 1, Date.now()); cola.push({ s: seq, a, t: Date.now() }); if (cola.length == 1) red?.manda('casa', { t: 'a', id: YO, s: seq, a }); 
}
function toma(v, resta) {
  const a = V0; V0 = v; fin = resta ? Date.now() + resta : 0;
  const clave = [v.k, v.v?.mano, v.v?.turno, v.v?.tab, v.v?.vuelta, v.v?.ronda].join(); if (clave != L.k) L = { k: clave }; 
  if (a?.fase != v.fase) { delete L.uso; delete L.sel; if (v.fase != 'responde') delete L.c; if (v.fase != 'secreto') delete L.ver; delete L.clave; delete L.ya; delete L.t0; scrollTo(0, 0); const m = $('#cuerpo'); if (m) m.scrollTop = 0; if (v.fase == 'fin' && v.v.js.length == 1) { const kr = 'sk-rec-' + v.juego + v.sala.op.nivel, r = lee(kr) ?? -99, p = v.v.js[0].pts; L.rec = p > r ? '¡Es tu mejor marca!' : `Tu mejor marca es ${r}.`; if (p > r) guarda(kr, p); } }
  if (casa) { if (v.son && (a?.k != v.k || a?.son?.n != v.son.n)) SON.fx(v.son.s); if (v.fase == 'tutorial') { if (a?.k != v.k || a.fase != 'tutorial') SON.narra(v.juego, (v.dura - resta) / 1000 - TUT.ANTES); } else if (a?.fase == 'tutorial') SON.calla(); SON.musica(!v.fase || v.fase == 'tutorial' ? 'aventura' : v.fase == 'fin' ? 'final' : PISTA[v.juego]); }
  if (a && v.al > a.al) destello();
  pinta();
}
function destello() { const e = $('#alarma'); e.className = ''; void e.offsetWidth; e.className = 'va'; if (!casa) navigator.vibrate?.([500, 120, 700]); }
function sal() {
  if (casa) { clearInterval(casa.lat); casa = null; guarda('sk-casa', null); } else if (red) { red.manda('casa', { t: 'adios', id: YO }); }
  clearInterval(latido); const r = red; red = null; setTimeout(() => r?.cierra(), 300); guarda('sk-sala', null); SON.apaga(); V0 = null; conecta = false; S.p = 'inicio'; S.n = 0; S.vid = null; capa = null; fin = 0; history.replaceState(0, '', location.pathname); pinta();
}
let candado; async function despierto() { try { candado = await navigator.wakeLock?.request('screen'); } catch {} }
document.addEventListener('visibilitychange', () => { if (!document.hidden) { SON.despierta(); if (S.p == 'sala') { despierto(); late(); } } });

/* ================= Toques propios de este aparato ================= */
const LOC = {
  va(a) { if (S.vid) { S.vid = null; SON.apaga(); } if (a.n != null) S.nivel = a.n; if (a.k) S.juego = a.k; if (a.p == 'pide' || a.p == 'solo') S.nombre = S.nombre.trim(); S.p = a.p; S.sig = a.sig; S.err = ''; },
  nombre() { S.nombre = S.nombre.trim().slice(0, 12); if (!S.nombre) return S.err = 'Escribe tu nombre para seguir.'; guarda('sk-nombre', S.nombre); if (S.sig == 'casa') abreCasa({ tele: false }); else { S.cod = RED.limpia(S.cod); if (!RED.vale(S.cod)) return S.err = 'El código son 6 letras. Está en la pantalla de quien abrió la sala.'; entra(); } },
  tele() { abreCasa({ tele: true }); }, solo() { abreCasa({ solo: true, juego: S.juego }); },
  video() { capa = null; S.p = 'video'; S.vid = { k: S.juego, t: Date.now() }; SON.activa(); SON.prepara('n-' + S.juego); SON.musica('aventura'); SON.narra(S.juego, -TUT.ANTES); },
  capa(a) { capa = a.v; if (a.r) S.reg = a.r; }, sal, mudo() { SON.silencio(!SON.mudo()); SON.despierta(); },
  sonido() { SON.despierta(); setTimeout(pinta, 400); },
  ver() { L.ver = !L.ver; }, verya() { L.ver = true; }, uso(a) { L.uso = L.uso == a.v ? null : a.v; L.ver = true; }, sube(a) { L.sube = a.v; }, g(a) { L.g = a.v; }, n(a) { L.n = a.v; }, mira(a) { L.mira = a.v; },
  lado(a) { L.lado = a.v; borrador(); }, entrega() { manda({ t: 'formula', ya: 1, lado: L.lado, bajo: L.f.bajo, alto: L.f.alto }); },
  mueve(a) {
    const f = L.f[a.k], s = L.sel;
    if (s && s.k == a.k && s.q == 'r' && a.q == 'n') { f.r = a.i; L.sel = null; }
    else if (s && s.k == a.k && s.q == a.q && a.q != 'r') { const l = f[a.q]; [l[s.i], l[a.i]] = [l[a.i], l[s.i]]; L.sel = null; }
    else L.sel = s && s.k == a.k && s.q == a.q ? null : { k: a.k, q: a.q, i: a.i };
    borrador();
  },
  trio(a) { if (L.t1 == null) L.t1 = a.i; else { const l = L.trio;[l[L.t1], l[a.i]] = [l[a.i], l[L.t1]]; L.t1 = null; manda({ t: 'trio', v: l }); } }, triolisto() { manda({ t: 'trio', v: L.trio, ya: 1 }); },
  celda(a) { L.c ??= []; L.c = L.c.includes(a.i) ? L.c.filter(x => x != a.i) : [...L.c, a.i]; if (L.c.length == V0.v.n) { manda({ t: 'resp', c: L.c }); } },
  pad(a) { const v = V0.v; if (L.e.length >= v.largo) return; L.e = [...L.e, a.v]; if (casa) SON.nota(a.v); navigator.vibrate?.(25); if (L.e.length == v.largo) manda({ t: 'eco', v: L.e }); },
  reflejo(a) { if (L.ya != null) return; L.ya = a.i; manda({ t: 'toca', i: a.i, ms: Math.round(performance.now() - L.t0) }); },
  cosa(a) { if (L.ya != null) return; L.ya = a.i; manda({ t: 'cosa', i: a.i, ms: Math.round(performance.now() - L.t0) }); }, elegir(a) { L.va = a.v; },
  digito(a) { const n = V0.v.q.num || 4; L.clave = a.v < 0 ? (L.clave || '').slice(0, -1) : ((L.clave || '') + a.v).slice(0, n); }, opta(a) { L.clave = a.v; }, abrir() { manda({ t: 'abre', v: L.clave }); delete L.clave; },
  copia() { navigator.clipboard?.writeText(enlace()).then(() => { S.copiado = true; pinta(); }).catch(() => {}); }
};
const borrador = () => { if (V0?.fase == 'formula') manda({ t: 'formula', lado: L.lado, bajo: L.f.bajo, alto: L.f.alto }); };
const enlace = () => location.origin + location.pathname + '?sala=' + V0.sala.codigo;

/* ================= Pantallas ================= */
const marca = `<span class="marca-sk"><i>${ARTE.casco}</i><span>Los juegos de <b>SpillKriger</b></span></span>`;
const cuantos = k => { const J = JUEGOS[k]; return `${J.min == J.max ? J.min : J.min + ' a ' + J.max} personas`; };
const losa = (k, a, on) => bt(`${NUEVO.includes(k) ? '<em class="nuevo">Nuevo</em>' : ''}<i>${ARTE.j[k]}</i><h2>${JUEGOS[k].nombre}</h2><p>${INFO[k].lema}</p><small>${cuantos(k)}</small>`, a, `losa j-${k} ${on ? 'on' : ''}`);
const reglas = (k, n = 2, el) => { const I = INFO[k], r = typeof I.reglas == 'function' ? I.reglas(n) : I.reglas, ul = (t, l, c) => `<div class="puede ${c}"><h3>${t}</h3><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></div>`; return `<div class="reglas j-${k}"><header><i>${ARTE.j[k]}</i><h2>${JUEGOS[k].nombre}</h2></header><ol>${r.map(x => `<li>${x}</li>`).join('')}</ol>${I.elim && el !== 0 ? `<p class="aviso">${I.elim}</p>` : ''}${I.sin && !el ? `<p class="aviso">${I.sin}</p>` : ''}${ul('Se puede', I.si, 'si')}${ul('No se puede', I.no, 'no')}${k == 'cepa' ? `<h3>Los papeles</h3><ul class="reparto">${Object.entries(JUEGOS.cepa.ROLES).map(([r, o]) => `<li><i>${ARTE.rol[r]}</i><b>${o.n}</b><span>${{ sab: 'Se conocen entre sí. Eligen a quién contagiar primero y tienen un dardo y un antídoto por persona.', lab: 'Cada ronda toma una muestra. Dos muestras de la persona inmune hacen la cura.', pol: 'Desde la ronda 2 puede arrestar. Tiene dos arrestos por cada persona de Sabotaje.', per: 'Cada ronda averigua el papel de alguien. La persona inmune le aparece como Civil.', coy: 'Gana puntos si queda fuera: 3 en las rondas 1 y 2, 2 en las rondas 3 y 4, y 1 después.', civ: 'No tiene poderes. Señala sospechosos: atinarle en la última ronda da un punto extra.' }[r]}</span></li>`).join('')}</ul>` : ''}</div>`; };
const P = {
  inicio: () => `<section class="inicio"><h1>${marca}</h1><nav><h2>¿Quiénes van a jugar?</h2>${SECCION.map((s, n) => bt(`<span class="orbitas">${[s.j[0], s.j[1], s.j[s.j.length - 2]].map(k => `<i>${ARTE.j[k]}</i>`).join('')}</span><span><b>${s.n}</b><small>${s.s}</small></span>`, { l: 'va', p: 'seccion', n }, 'sistema')).join('')}${bt('Tengo un código', { l: 'va', p: 'pide', sig: 'entra' }, 'suave')}</nav></section>`,
  seccion: () => `<section class="paso ancha"><header>${bt('Volver', { l: 'va', p: 'inicio' }, 'suave chico')}<h2>${SECCION[S.nivel].n}</h2></header><p class="lee">${SECCION[S.nivel].s} Toca un planeta.</p><div class="losas">${SECCION[S.nivel].j.map(k => losa(k, { l: 'va', p: 'ficha', k })).join('')}</div></section>`,
  ficha: () => { const k = S.juego, I = INFO[k]; return `<section class="paso ficha j-${k}"><header>${bt('Volver', { l: 'va', p: 'seccion' }, 'suave chico')}</header><i class="mundote">${ARTE.j[k]}</i><h2>${JUEGOS[k].nombre}</h2><p class="lee">${I.lema}. ${cuantos(k)}, ${I.dura}.</p>${bt('Jugar en grupo', { l: 'va', p: 'grupo' }, 'grande')}${solito(k) ? bt(JUEGOS[k].maquinas ? 'Jugar contra la máquina' : 'Jugar sin compañía', { l: 'solo' }, 'suave') : nota(`Necesita al menos ${JUEGOS[k].min} personas.`)}<div class="fila">${bt('Ver el video', { l: 'video' }, 'suave')}${bt('Leer las reglas', { l: 'capa', v: 'reglas', r: k }, 'suave')}</div></section>`; },
  video: () => tutorial(S.vid.k, bt('Volver al juego', { l: 'va', p: 'ficha' }, 'suave')),
  grupo: () => `<section class="paso"><h2>¿Este aparato es la pantalla de todos?</h2>${bt('<b>Sí, es la tele o la pantalla grande</b><span>Todos entran con su celular y aquí se ve la mesa.</span>', { l: 'tele' }, 'opcion')}${bt('<b>No, es mi celular y yo también juego</b><span>Cada quien ve todo en el suyo. No hace falta tele.</span>', { l: 'va', p: 'pide', sig: 'casa' }, 'opcion')}${bt('Volver', { l: 'va', p: 'ficha' }, 'suave')}</section>`,
  pide: () => `<section class="paso"><h2>${S.sig == 'casa' ? '¿Cómo te llamas?' : 'Entrar a la sala'}</h2>${S.sig == 'casa' ? '' : `<label>Código de la sala<input id="cod" value="${esc(S.cod)}" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" class="codigo"></label>`}<label>Tu nombre<input id="nom" value="${esc(S.nombre)}" maxlength="12" autocomplete="off"></label>${S.err ? `<p class="error" role="alert">${S.err}</p>` : ''}${bt(S.sig == 'casa' ? 'Abrir la sala' : 'Entrar', { l: 'nombre' }, 'grande')}${bt('Volver', { l: 'va', p: S.sig == 'casa' ? 'grupo' : 'inicio' }, 'suave')}</section>`,
  sala() {
    if (!V0) return `<section class="paso"><h2>Entrando a ${esc(S.cod)}…</h2><p class="lee">${conecta ? 'Buscando la sala. Revisa que la pantalla de quien la abrió siga encendida y que el código sea ese.' : 'Conectando…'}</p>${bt('Cambiar código', { l: 'sal' }, 'suave')}</section>`;
    const s = V0.sala; if (V0.fase == 'tutorial') return tutorial(V0.juego, s.manda ? bt('Saltar el video', { j: 'saltar' }, 'suave') : ''); if (V0.fase) return mesa(); const J = JUEGOS[s.elegido], bots = s.gente.filter(g => g.bot).length, van = s.gente.filter(g => g.ok).length, falta = J.min - van, tv = casa?.tele;
    const gente = `<ul class="gente">${s.gente.map(g => `<li class="${g.ok ? '' : 'ido'}">${esc(g.nombre)}${g.oro ? ` <b class="oro">${g.oro}</b>` : ''}${s.manda && !g.bot && g.id != YO && !g.ok ? bt('Quitar', { j: 'quita', v: g.id }, 'mini') : ''}</li>`).join('') || '<li class="ido">Todavía no entra nadie</li>'}</ul>`;
    const invita = s.solo ? '' : `<div class="invita">${RED.qr(enlace())}<div><p>Escaneen con la cámara del celular</p><b class="codigo">${s.codigo}</b>${tv ? `<small>${esc(location.host + location.pathname)}</small>` : bt(S.copiado ? 'Enlace copiado' : 'Copiar enlace', { l: 'copia' }, 'suave chico')}</div></div>`;
    const ops = (k, n, l, m = 0) => `<div class="ops-sala"><span>${n}</span>${l.map((t, i) => bt(t, { j: 'op', k, v: i + m }, s.op[k] == i + m ? 'on' : 'suave')).join('')}</div>`, el = J.elimina && !(s.solo && !J.maquinas), sec = SECCION[s.op.nivel], son = sec.j.filter(k => !s.solo || solito(k));
    const elige = s.manda ? `<div class="niveles">${SECCION.map((x, i) => bt(x.n, { j: 'nivel', v: i }, s.op.nivel == i ? 'on' : 'suave')).join('')}</div><div class="losas chicas">${son.map(k => losa(k, { j: 'elige', v: k }, s.elegido == k)).join('')}</div><div class="ajustes">${el ? ops('elim', 'Eliminación', ['No, juegan todos', 'Sí, van saliendo']) : ''}${s.elegido == 'cepa' || el && s.op.elim && s.elegido != 'veinte' ? '' : ops('largo', 'Duración', ['Corta', 'Normal', 'Larga'])}${ops('ritmo', 'Tiempo para pensar', ['Normal', 'Doble'], 1)}${ops('video', 'Video de cómo se juega', ['No', 'Sí'])}${J.maquinas ? `<div class="ops-sala"><span>Rivales de la máquina</span>${bt('−', { j: 'bot', v: -1 }, 'red', !bots)}<b>${bots}</b>${bt('+', { j: 'bot', v: 1 }, 'red', bots >= BOTS.length)}</div>` : ''}</div>` : `<p class="lee">${s.jefe ? `<b>${esc(s.jefe)}</b> elige el juego.` : 'Se elige el juego en la pantalla.'} Ahora: <b>${J.nombre}</b>.</p>${reglas(s.elegido, s.op.nivel, el ? s.op.elim : 0)}`;
    return marco({ titulo: s.solo ? 'Sin compañía' : 'Sala ' + s.codigo, guia: !s.manda ? 'Ya estás dentro. Lee las reglas mientras empiezan.' : falta > 0 ? `Falta${falta > 1 ? 'n' : ''} ${falta} para ${J.nombre}.` : 'Todo listo. Elige un juego y empieza.', cuerpo: `<div class="lobby">${invita || ''}<div>${s.solo ? '' : `<h3>En la sala: ${s.gente.length}</h3>${gente}`}${tv && s.jefe ? nota(`${esc(s.jefe)} también puede elegir desde su celular.`) : ''}</div><div class="eleccion">${elige}</div></div>`, pie: s.manda ? `${bt('Empezar ' + J.nombre, { j: 'empieza' }, 'grande', falta > 0)}` : '' }, 'sala', tv);
  }
};
function mesa() {
  const s = V0.sala, tv = !!casa?.tele, k = V0.juego, r = V[k](V0.v, tv, V0.fase), v = V0.v, juega = tv || v.js.some(j => j.id == YO);
  if (!juega) r.guia = 'Entras en la siguiente partida. ' + r.guia;
  if (V0.fase == 'fin') r.pie = s.manda ? `${bt('Otro juego', { j: 'termina' }, 'suave')}${bt('Jugar otra vez', { j: 'empieza' }, 'grande')}` : nota('Quien lleva la sala elige qué sigue.');
  return marco({ titulo: JUEGOS[k].nombre, icono: ARTE.j[k], ...r }, 'j-' + k, tv);
}
function tutorial(k, boton) { return `<section class="video j-${k}"><div id="escena"></div><p id="sub"></p><div id="prog"><i></i></div><footer><b>${JUEGOS[k].nombre}</b>${boton}</footer></section>`; }
/* Lo que se mueve solo: el video y las luces de Eco. Se calcula con el reloj, así todos los aparatos van a la par. */
let nota0 = -1;
function anima() {
  const v = S.p == 'video' ? S.vid : V0?.fase == 'tutorial' && S.p == 'sala' ? { k: V0.juego, t: fin - V0.dura } : null;
  if (v) {
    const e = $('#escena'); if (!e) return; const seg = (Date.now() - v.t) / 1000, d = TUT.dura(v.k); if (S.p == 'video' && seg > d) { LOC.va({ p: 'ficha' }); return pinta(); }
    const c = TUT.cuadro(v.k, seg); if (e.dataset.i != c.i) { e.dataset.i = c.i; e.innerHTML = typeof c.svg == 'function' ? c.svg() : c.svg; $('#sub').textContent = c.sub; } $('#prog i').style.transform = `scaleX(${Math.min(1, seg / d)})`; return;
  }
  if (V0?.fase == 'senal' && S.p == 'sala' && V0.v.sec) {
    const x = V0.v, paso = x.paso, t = V0.dura - (fin - Date.now()) - 1100, n = Math.floor(t / paso), on = t >= 0 && n < x.largo && t % paso < paso * .72, k = on ? x.sec[n] : -1;
    document.querySelectorAll('.pad').forEach(p => p.classList.toggle('luz', p.dataset.k == k)); if (on && nota0 != n + '/' + x.ronda + V0.k) { nota0 = n + '/' + x.ronda + V0.k; if (casa) SON.nota(k); }
  }
}
setInterval(anima, 50);
function marco({ titulo, icono, guia, cuerpo, pie }, cl, tv) {
  const perdido = casa ? !casa.solo && !conecta : visto && Date.now() - visto > 16000;
  return `<section class="marco ${cl} ${tv ? 'tv' : ''}"><header><button class="menu" data-a='{"l":"capa","v":"menu"}' aria-label="Opciones"><i>${icono || ARTE.casco}</i></button><h1>${titulo}</h1>${fin ? '<b id="seg"></b>' : ''}${bt('Reglas', { l: 'capa', v: 'reglas', r: V0.juego || V0.sala.elegido }, 'salir reg')}${bt('Salir', { l: 'capa', v: 'salir' }, 'salir')}</header>${fin ? '<div id="reloj"><i></i></div>' : ''}<p class="guia" aria-live="polite">${guia}</p>${perdido ? `<p class="error">${casa ? 'Sin conexión a internet. En cuanto vuelva, la sala sigue.' : 'No responde la pantalla que abrió la sala. Que la dejen encendida y a la vista.'}</p>` : ''}<div id="cuerpo">${cuerpo}</div>${pie ? `<footer>${pie}</footer>` : ''}</section>`;
}
const CAPA = {
  salir() {
    const s = V0?.sala, juega = V0?.fase, solo = s?.solo;
    return `<h2>¿Qué quieres hacer?</h2>${juega && s.manda ? `${bt('Dejar esta partida y elegir otro juego', { j: 'termina' }, 'grande')}${solo ? '' : nota('La partida se termina para todos, pero siguen en la sala.')}` : ''}${bt('Ir al inicio', { l: 'sal' }, juega && s.manda ? '' : 'grande')}${casa && !solo ? nota('La sala se cierra para todos.') : !casa ? nota('Los demás siguen jugando. Puedes volver con el mismo código y nombre.') : ''}${bt(juega ? 'Seguir jugando' : 'Quedarme aquí', { l: 'capa' }, 'suave')}`;
  },
  reglas: () => { const o = V0?.sala.op; return `${reglas(S.reg, o ? o.nivel : S.nivel, !o ? undefined : V0.sala.solo && !JUEGOS[S.reg].maquinas ? 0 : o.elim)}${bt(V0?.fase ? 'Volver al juego' : 'Cerrar', { l: 'capa' }, 'grande')}`; },
  menu: () => `<h2>Opciones</h2>${bt('Reglas del juego', { l: 'capa', v: 'reglas', r: V0?.juego || V0?.sala.elegido })}${casa ? bt(SON.mudo() ? 'Encender el sonido' : 'Apagar el sonido', { l: 'mudo' }, 'suave') : ''}${bt('Salir', { l: 'capa', v: 'salir' }, 'suave')}${bt('Seguir jugando', { l: 'capa' }, 'grande')}`
};
let capa0 = null, dedo = false, pend = false;
function pinta() {
  if (dedo) { pend = true; return; } pend = false; // nunca cambiar la pantalla debajo de un dedo: el toque se perdería
  let h = P[S.p]() + (casa && SON.on() && !SON.mudo() && !navigator.userActivation?.hasBeenActive ? bt('Toca para encender el sonido', { l: 'sonido' }, 'flota') : '') + (capa ? `<div class="capa"><div>${CAPA[capa]()}</div></div>` : '');
  if (h != hist) { const m = $('#cuerpo')?.scrollTop, cx = $('.capa>div'), c = cx?.scrollTop, mismo = capa == capa0; capa0 = capa; hist = h; $('#app').innerHTML = h; anima(); if (m && $('#cuerpo')) $('#cuerpo').scrollTop = m; if (c && mismo && $('.capa>div')) $('.capa>div').scrollTop = c; }
  hora();
}
function hora() { if (!fin || !$('#seg')) return; const r = Math.max(0, fin - Date.now()), s = Math.ceil(r / 1000), t = s > 59 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : s; if ($('#seg').textContent != t) { $('#seg').textContent = t; $('.marco').classList.toggle('prisa', s <= 10 && V0.dura > 12000); if (casa && s <= 5 && s > 0 && V0.dura > 12000) SON.fx('tic'); } $('#reloj i').style.transform = `scaleX(${Math.min(1, r / V0.dura)})`; }
setInterval(hora, 200);
addEventListener('pointerdown', () => { dedo = true; }, true);
for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => setTimeout(() => { dedo = false; if (pend) pinta(); }, 60), true);
$('#app').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; dedo = false; const a = JSON.parse(b.dataset.a); SON.despierta();
  if (a.j) capa = null; if (a.l) LOC[a.l](a); if (a.t || a.j) { manda(a); if (!casa) { b.classList.add('mandado'); } } pinta();
});
$('#app').addEventListener('input', e => { if (e.target.id == 'nom') S.nombre = e.target.value; if (e.target.id == 'cod') { S.cod = e.target.value = RED.limpia(e.target.value); } });
$('#app').addEventListener('keydown', e => { if (e.key == 'Enter' && e.target.tagName == 'INPUT') { LOC.nombre(); pinta(); } });

/* ================= Arranque: por QR, o de vuelta a donde estaba ================= */
(() => {
  const q = RED.limpia(new URLSearchParams(location.search).get('sala')), c = lee('sk-casa'), a = lee('sk-sala'), hace = x => Date.now() - (x?.cuando || 0);
  if (RED.vale(q) && c?.codigo != q) { S.cod = q; if (a?.c == q && S.nombre && hace(a) < 144e5) return entra(); S.p = 'pide'; S.sig = 'entra'; }
  else if (c && hace(c) < 72e5) { casa = c; casa.txt = ''; casa.al ??= 0; casa.op = { elim: 0, video: 1, nivel: 2, ...casa.op }; if (casa.tut) casa.tut.fin = Date.now() + (c.resta || 0); casa.gente.forEach(g => { g.txt = ''; g.visto = Date.now(); }); if (casa.st?.fin) casa.st.fin = Date.now() + Math.max(8000, c.resta); prendeCasa(); return; }
  pinta();
})();

/* El cielo: estrellas dibujadas una sola vez, sin gastar batería. */
(() => {
  const c = $('#cielo'), dib = () => { const w = c.width = innerWidth, h = c.height = innerHeight, x = c.getContext('2d'); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < w * h / 2600; i++) { const g = r(); x.globalAlpha = .25 + r() * .7; x.fillStyle = ['#eaf2ff', '#eaf2ff', '#ffe9b0', '#9fd0ff'][i % 4]; x.beginPath(); x.arc(r() * w, r() * h, g > .97 ? 1.7 : g > .8 ? 1 : .6, 0, 7); x.fill(); } };
  dib(); let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(dib, 200); });
})();
