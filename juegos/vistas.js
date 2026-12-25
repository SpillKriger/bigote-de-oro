/* Lo que se ve de cada juego. Cada función recibe la vista que mandó la casa y devuelve {guia, cuerpo, pie}. tv = pantalla grande. */
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const bt = (t, a, cl = '', no) => `<button class="${cl}" data-a="${esc(JSON.stringify(a))}"${no ? ' disabled' : ''}>${t}</button>`;
let L = {}; // elecciones locales de este aparato que todavía no se mandan
const nota = t => `<p class="nota">${t}</p>`;
const espera = (js, k = 'listo') => { const f = js.filter(j => !j[k] && j.vivo !== false && !j.bot); return f.length ? 'Faltan: ' + esc(lista(f.map(j => j.nombre))) : 'Ya están todos'; };
const podio = (js, yo, extra = () => '') => { const l = [...js].sort((a, b) => b.pts - a.pts); return `<ol class="podio">${l.map(j => `<li class="${j.pts == l[0].pts ? 'uno' : ''} ${j.id == yo ? 'soy' : ''}"><b>${esc(j.nombre)}</b>${extra(j)}<strong>${j.pts}</strong></li>`).join('')}</ol>`; };

const INFO = {
  cepa: { lema: 'Un virus, roles secretos y alguien miente', dura: '20 a 35 min', clave: 'Roles ocultos', reglas: [
    'Cada quien recibe en su celular un <b>papel secreto</b> y un <b>número</b>. Los números forman un círculo.',
    'Sabotaje contagia a alguien. En cada ronda <b>el virus pasa a los dos números vecinos</b>, y quien lleva dos rondas con él sale del juego.',
    '<b>Platiquen</b> todo lo que quieran, digan la verdad o mientan. Luego, en secreto, cada quien toca a una persona en su celular.',
    'Una persona Civil es <b>inmune y no lo sabe</b>. Si Laboratorio le toma dos muestras, hay cura y Sabotaje pierde.',
    'Sabotaje gana si saca a los demás. El resto gana con la cura o si Sabotaje queda fuera. El Coyote va por su cuenta.'] },
  veinte: { lema: 'Póker de ecuaciones', dura: '10 a 25 min', clave: 'Cartas y apuestas', reglas: [
    'Recibes cuatro números, uno de ellos <b>oculto</b>, y tres operaciones: suma, resta y división.',
    'Arma una cuenta con <b>todo lo que tienes</b> que quede lo más cerca posible de <b>1</b> o de <b>20</b>. Primero se multiplica y divide; luego se suma y resta.',
    'Hay dos rondas de apuestas: una con tres cartas y otra con cuatro. Puedes igualar, subir o retirarte.',
    'Al final eliges en secreto si vas al 1, al 20 o <b>a los dos</b>. El más cercano a cada meta se lleva medio bote. Si vas a los dos, ganas todo o nada.',
    'Si te sale <b>√</b>, úsala en uno de tus números. Si te sale <b>×</b>, cámbiala por otra operación o descártala. En empates mandan las cartas: para el 20 la más alta, para el 1 la más baja.'] },
  fauna: { lema: 'Subasta secreta de animales', dura: '10 a 20 min', clave: 'Pujas y engaños', reglas: [
    'Tienes un <b>trío secreto</b> de animales, en el orden que tú elijas. Ganas puntos cuando aparece en línea en el tablero: horizontal, vertical o diagonal, al derecho o al revés.',
    'En cada turno salen dos animales. En secreto, pones créditos al que quieras. Tienes <b>30 para todo el juego</b> y lo que pones se gasta, ganes o no.',
    'Entra el animal que junte <b>más créditos entre todos</b>. Quien puso más en ese lado elige la columna, y nadie sabe quién fue.',
    'Las fichas caen hasta abajo de la columna.',
    'Cada trío vale <b>3 puntos</b>. Si al final se cumple tu condición secreta, valen el doble. Cumplir solo la condición vale 1. En empate gana quien guardó más créditos.'] },
  panal: { lema: 'Memoria y suma a toda velocidad', dura: '5 a 15 min', clave: 'Memoria', reglas: [
    'Salen <b>19 números</b> en un panal. Tienes un minuto para memorizarlos.',
    'Los números se tapan con letras y aparece una <b>meta</b>.',
    'Encuentra <b>tres celdas seguidas en línea recta</b> que sumen la meta. Cuando las tengas, toca «¡La tengo!».',
    'Tienes 15 segundos para tocar las tres. Si aciertas ganas 1 punto; si fallas pierdes 1 y esperas a que alguien más intente.',
    'Cada panal se usa para tres metas, así que no olvides los números.'] }
};

const V = {};
/* ---------- Cepa Cero ---------- */
V.cepa = (v, tv, fase) => {
  const R = JUEGOS.cepa.ROLES, yo = v.yo, G = { muestra: 'tomarle una muestra', arresta: 'arrestar', investiga: 'investigar', contagia: 'contagiar primero', sospecha: 'señalar como sospechoso' };
  const uso = L.uso, plan = yo?.plan || {}, elige = fase == 'secreto' && yo?.vivo && !yo.listo;
  const n = v.js.length, nodo = (j, i) => {
    const a = i / n * 2 * Math.PI - Math.PI / 2, sel = elige && (uso ? plan[uso] : plan.meta) == j.id, puede = elige && j.vivo && (j.id != yo.id || uso == 'antidoto');
    const dentro = `<em>${j.num}</em><span>${esc(j.nombre)}</span>${j.rol && (L.ver || !j.vivo || !yo || !yo.vivo || fase == 'fin') ? `<small>${ARTE.rol[j.rol]}</small>` : ''}`;
    const cl = `nodo ${j.vivo ? '' : 'fuera'} ${sel ? 'sel' : ''} ${j.id == yo?.id ? 'soy' : ''} ${j.inf && j.vivo ? 'inf' : ''} ${puede ? 'toca' : ''}`, st = `style="left:${50 + 40 * Math.cos(a)}%;top:${50 + 40 * Math.sin(a)}%"`;
    return puede ? `<button class="${cl}" ${st} data-a='${esc(JSON.stringify({ t: uso || 'meta', a: sel && uso ? null : j.id }))}'>${dentro}</button>` : `<div class="${cl}" ${st}>${dentro}</div>`;
  };
  const centro = fase == 'fin' ? '' : `<div class="centro"><b>${v.ronda > 1 || fase == 'parte' ? v.cont : '?'}</b><span>con virus</span><i class="cura"><u class="${v.cura > 0 ? 'on' : ''}"></u><u class="${v.cura > 1 ? 'on' : ''}"></u></i><span>cura</span></div>`;
  const anillo = `<div class="anillo ${fase == 'fin' ? 'final' : ''} n${n > 9 ? 'muchos' : ''}">${centro}${v.js.map(nodo).join('')}</div>`;
  const ficha = yo && fase != 'fin' ? (L.ver ? `<div class="papel" data-rol="${yo.rol}"><i>${ARTE.rol[yo.rol]}</i><div><h3>${R[yo.rol].n} <small>número ${yo.num}</small></h3><p>${yo.meta}</p>${['sab', 'lab'].includes(yo.rol) && v.js.some(j => j.rol == yo.rol && j.id != yo.id && j.vivo) ? `<p>Tu equipo: <b>${esc(lista(v.js.filter(j => j.rol == yo.rol && j.id != yo.id).map(j => j.nombre)))}</b></p>` : ''}${yo.rol == 'pol' ? `<p>Arrestos que te quedan: <b>${yo.esposas}</b>, desde la ronda 2.</p>` : ''}${yo.rol == 'sab' ? `<p>Una vez en el juego: ${yo.dardo ? 'dardo' : '<s>dardo</s>'} y ${yo.antidoto ? 'antídoto' : '<s>antídoto</s>'}.</p>` : ''}${yo.notas.map(t => `<p class="apunte">${esc(t)}</p>`).join('')}</div>${bt('Ocultar', { l: 'ver' }, 'suave')}</div>` : bt('Ver mi papel secreto', { l: 'ver' }, 'suave ancho')) : '';
  const prueba = yo?.vivo && (fase == 'charla' || fase == 'secreto') ? (yo.prueba ? (L.ver ? nota(`Tu prueba de la ronda ${yo.prueba.r}: <b>${yo.prueba.si ? 'tenías el virus' : 'no tenías el virus'}</b>.`) : nota('Tu prueba está guardada con tu papel.')) : bt('Hacerme la prueba (una vez en el juego)', { t: 'prueba', l: 'verya' }, 'suave ancho')) : '';
  const parte = `<ul class="parte">${v.parte.map(p => `<li><i>${ARTE.rol[p.k]}</i><p><b>${esc(p.quien)}</b> sale del juego: ${{ virus: 'el virus', dardo: 'un dardo', arresto: 'arresto' }[p.c]}. Su papel era <b>${p.rol}</b>.</p></li>`).join('') || '<li><p>Nadie salió del juego en esta ronda.</p></li>'}<li><p>${v.cont == 1 ? 'Hay <b>1 persona</b> con virus.' : `Hay <b>${v.cont} personas</b> con virus.`} ${v.avance ? 'Laboratorio encontró <b>una muestra que sirve</b>. Falta una.' : v.cura ? 'La cura sigue a la mitad.' : ''}</p></li></ul>`;
  const listo = t => yo?.vivo ? bt(yo.listo ? 'Esperando a los demás…' : t, { t: 'listo' }, 'grande', yo.listo) : '';
  if (yo && !yo.vivo && fase != 'fin') return { guia: 'Ya saliste del juego. Ahora ves todos los papeles: guarda el secreto.', cuerpo: anillo + (fase == 'parte' ? parte : '') };
  if (fase == 'papel') return { guia: yo ? 'Mira tu papel a solas. Que nadie vea tu pantalla.' : 'Cada quien mira su papel secreto en su celular.', cuerpo: tv ? `<div class="dos">${anillo}<div><h2>¿Quién hay en juego?</h2><ul class="reparto">${Object.keys(R).map(k => [k, v.roles.filter(r => r == k).length]).filter(x => x[1]).map(([k, c]) => `<li><i>${ARTE.rol[k]}</i><b>${R[k].n}${c > 1 ? ': ' + c : ''}</b><span>${R[k].meta}</span></li>`).join('')}</ul></div></div>` : ficha + (L.ver ? `<h3>¿Quién hay en juego?</h3><ul class="reparto">${Object.keys(R).map(k => [k, v.roles.filter(r => r == k).length]).filter(x => x[1]).map(([k, c]) => `<li><i>${ARTE.rol[k]}</i><b>${R[k].n}${c > 1 ? ': ' + c : ''}</b><span>${R[k].meta}</span></li>`).join('')}</ul>` : ''), pie: tv ? '' : listo('Ya lo vi') };
  if (fase == 'charla') return { guia: 'Platiquen: ¿quién miente? Pueden irse a otro cuarto a hacer alianzas.', cuerpo: tv ? `<div class="dos">${anillo}<div><h2>Ronda ${v.ronda}</h2><p class="lee">¿Quién dice la verdad? Cuando terminen, cada quien toca «Pasar a lo secreto» en su celular.</p>${nota(espera(v.js))}</div></div>` : anillo + ficha + prueba, pie: tv ? '' : listo('Pasar a lo secreto') };
  if (fase == 'secreto') return {
    guia: tv || !yo ? 'Todos eligen en secreto en su celular.' : yo.listo ? 'Tu elección está guardada.' : uso ? `Toca a quien le vas a ${uso == 'dardo' ? 'lanzar el dardo' : 'dar el antídoto (puedes ser tú)'}.` : `${L.ver ? `Toca a quien quieres <b>${G[yo.tarea]}</b>.` : 'Mira tu papel secreto y luego toca a una persona.'}`,
    cuerpo: tv ? `<div class="dos">${anillo}<div><h2>Momento secreto</h2><p class="lee">Nadie mire pantallas ajenas.</p>${nota(espera(v.js))}</div></div>` : anillo + (yo?.rol == 'sab' && elige && L.ver ? `<div class="fila">${bt(plan.dardo ? 'Dardo listo' : 'Usar dardo', { l: 'uso', v: 'dardo' }, uso == 'dardo' ? 'on' : 'suave', !yo.dardo)}${bt(plan.antidoto ? 'Antídoto listo' : 'Usar antídoto', { l: 'uso', v: 'antidoto' }, uso == 'antidoto' ? 'on' : 'suave', !yo.antidoto)}</div>` : '') + ficha + prueba,
    pie: tv ? '' : listo(plan.meta ? 'Confirmar' : 'Pasar sin elegir') };
  if (fase == 'parte') return { guia: 'Esto pasó durante el momento secreto.', cuerpo: tv ? `<div class="dos">${anillo}<div><h2>Reporte de la ronda ${v.ronda}</h2>${parte}</div></div>` : `<h2>Reporte de la ronda ${v.ronda}</h2>${parte}${ficha}`, pie: tv ? '' : listo('Siguiente ronda') };
  const fin = `<h2>${v.gana == 'mal' ? 'Gana Sabotaje' : 'Se salvó el pueblo'}</h2><p class="lee">${v.porque}</p>${podio(v.js, yo?.id, j => `<span>${R[j.rol].n}${j.inmune ? ', inmune' : ''}</span>`)}`;
  return { guia: 'Fin del juego. Ya pueden confesar.', cuerpo: tv ? `<div class="dos">${anillo}<div>${fin}</div></div>` : fin + anillo };
};
/* ---------- Uno o Veinte ---------- */
const SIG = { '+': '+', '-': '−', '*': '×', '/': '÷' };
const carta = (c, cl = '') => c ? `<span class="carta p${c.c} ${cl}"><b>${c.v}</b><i>${ARTE.palo[c.c]}</i></span>` : `<span class="carta tapa ${cl}"></span>`;
const num = x => { x = +x; return Number.isFinite(x) ? String(Math.round(x * 1000) / 1000).replace('-', '−') : 'no se puede'; };
const formula = (j, f) => f.n.map((k, i) => `${i ? `<u>${SIG[j.ops[f.o[i - 1]]]}</u>` : ''}${j.raiz && f.r == i ? '√' : ''}${j.cartas[k].v}`).join(' ');
V.veinte = (v, tv, fase) => {
  const yo = v.js.find(j => j.id == v.yo), t = v.js.find(j => j.id == v.turno), J = JUEGOS.veinte;
  const nom = id => esc(v.js.find(j => j.id == id)?.nombre), ops = j => `<span class="ops">${j.ops.map(o => `<u>${SIG[o]}</u>`).join('')}${j.raiz ? '<u class="r">√</u>' : ''}</span>`;
  const mesa = l => `<div class="mesa ${l.length < 4 ? 'pocas' : ''}">${l.map(j => `<div class="silla ${j.va ? '' : 'fuera'} ${j.id == v.turno ? 'turno' : ''} ${j.gano ? 'gana' : ''}"><p><b>${esc(j.nombre)}</b><strong>${j.fichas}</strong></p><div class="mano">${j.cartas.map(c => carta(c)).join('')}</div>${ops(j)}<small>${!j.va ? 'Se retiró' : j.formula ? '' : esc(j.dicho) || (j.puso > 1 ? 'Lleva ' + j.puso : '')}</small>${j.formula ? ['bajo', 'alto'].filter(k => j.formula.lado == k || j.formula.lado == 'ambos').map(k => `<p class="fo">${formula(j, j.formula[k])} = <b>${num(j.val[k])}</b> <span>al ${k == 'bajo' ? 1 : 20}</span></p>`).join('') : ''}${j.gano ? `<p class="mas">+${j.gano}</p>` : ''}</div>`).join('')}</div>`;
  const bote = `<div class="bote"><span>Mano ${v.mano} de ${v.de}</span><b>${fase == 'muestra' ? v.res.bote : v.bote}</b><span>fichas en el bote</span></div>`;
  if (fase == 'fin') { const p = podio(v.js, v.yo, j => `<span>${j.prest ? `${j.fichas} fichas menos ${j.prest * 10} prestadas` : j.fichas + ' fichas'}</span>`); return { guia: 'Fin del juego.', cuerpo: `<h2>Quedaron así</h2>${p}` }; }
  let ed = '';
  if (yo?.va) {
    if (yo.cartas.length == 4 && !yo.quita && fase != 'muestra') {
      L.f ??= {}; for (const k of ['bajo', 'alto']) L.f[k] ??= { n: [0, 1, 2, 3], o: [0, 1, 2], r: yo.raiz ? 0 : -1 };
      const fila = k => { const f = L.f[k], val = J.cuenta(yo, f), m = k == 'bajo' ? 1 : 20, es = (q, i) => L.sel?.k == k && L.sel.q == q && L.sel.i == i ? 'sel' : ''; const d = Math.abs(val - m); return `<div class="cuenta ${fase == 'formula' && (L.lado == k || L.lado == 'ambos') ? 'va' : ''}"><p>Para el <b>${m}</b><strong class="${d < 1e-9 ? 'exacto' : ''}">${num(val)}</strong></p><div class="arma">${f.n.map((c, i) => `${i ? bt(SIG[yo.ops[f.o[i - 1]]], { l: 'mueve', k, q: 'o', i: i - 1 }, 'op ' + es('o', i - 1), yo.cerro) : ''}${bt((yo.raiz && f.r == i ? '<em>√</em>' : '') + carta(yo.cartas[c]), { l: 'mueve', k, q: 'n', i }, 'num ' + es('n', i), yo.cerro)}`).join('')}</div>${yo.raiz ? bt('Mover la √ a otro número', { l: 'mueve', k, q: 'r', i: 0 }, 'suave chico ' + es('r', 0), yo.cerro) : ''}</div>`; };
      ed = `<div class="cuentas">${fila('bajo')}${fila('alto')}</div>`;
    } else if (fase != 'muestra') ed = `<div class="mimano">${yo.cartas.map((c, i) => `<span>${carta(c, 'gr')}<small>${i ? 'a la vista' : 'oculta'}</small></span>`).join('')}${ops(yo)}</div>`;
  }
  const otros = tv ? v.js : v.js.filter(j => j != yo), caja = yo ? `<p class="mias">Tienes <b>${yo.fichas}</b> fichas${yo.puso ? ` y llevas <b>${yo.puso}</b> en esta mano` : ''}</p>` : '';
  if (fase == 'quita') return { guia: yo?.quita ? 'Te tocó una ×. Elige cuál operación tiras.' : 'Alguien recibió una × y está eligiendo qué operación tira.', cuerpo: bote + ed + mesa(otros), pie: yo?.quita ? ['+', '-', '*'].map(o => bt('Tirar ' + SIG[o], { t: 'quita', o })).join('') : '' };
  if (fase == 'apuesta') {
    const mio = t && t == yo, falta = yo ? v.nivel - yo.puso : 0, max = v.tope - v.nivel, s = Math.max(1, Math.min(L.sube || 1, max));
    return { guia: mio ? (falta ? `Te toca. Para seguir pones <b>${falta}</b>.` : 'Te toca. Nadie te obliga a poner más todavía.') : `Le toca a <b>${esc(t?.nombre)}</b>.${ed && yo.cartas.length == 4 ? ' Mientras, acomoda tus cuentas: toca dos cartas o dos signos para cambiarlos de lugar.' : ''}`, cuerpo: bote + caja + ed + mesa(otros), pie: mio ? `${bt('Retirarme', { t: 'retira' }, 'suave')}${bt(falta ? 'Igualar ' + falta : 'Pasar', { t: 'iguala' }, 'grande')}${max > 0 ? `<span class="sube">${bt('−', { l: 'sube', v: s - 1 }, 'red', s <= 1)}${bt('Subir ' + s, { t: 'sube', n: s })}${bt('+', { l: 'sube', v: s + 1 }, 'red', s >= max)}</span>` : ''}` : '' };
  }
  if (fase == 'formula') return { guia: !yo?.va ? 'Cada quien termina su cuenta y elige su meta en secreto.' : yo.cerro ? 'Entregaste tu cuenta. Falta que los demás terminen.' : 'Toca dos cartas o dos signos para cambiarlos de lugar. Luego elige tu meta.', cuerpo: (ed ? '' : bote) + ed + (tv ? mesa(v.js) + nota(espera(v.js.filter(j => j.va), 'cerro')) : ''), pie: yo?.va && !yo.cerro ? `<div class="fila tres">${[['bajo', 'Voy al 1'], ['alto', 'Voy al 20'], ['ambos', 'A los dos']].map(([k, n]) => bt(n, { l: 'lado', v: k }, L.lado == k ? 'on' : 'suave')).join('')}</div>${bt('Entregar', { l: 'entrega' }, 'grande', !L.lado)}` : '' };
  const r = v.res || {}, txt = r.solo ? `Los demás se retiraron. <b>${nom(r.solo)}</b> gana ${r.bote}.` : r.bajo && r.bajo == r.alto ? `<b>${nom(r.bajo)}</b> gana los dos lados y todo el bote.` : [r.bajo && `<b>${nom(r.bajo)}</b> gana al 1`, r.alto && `<b>${nom(r.alto)}</b> gana al 20`].filter(Boolean).join(' y ') + '.';
  return { guia: txt + (r.fallo?.length ? ` ${esc(lista(r.fallo.map(nom)))} fue a los dos y no le salió.` : ''), cuerpo: bote + mesa([...v.js].sort((a, b) => b.gano - a.gano)), pie: yo ? bt(yo.listo ? 'Esperando a los demás…' : v.mano < v.de ? 'Siguiente mano' : 'Ver el final', { t: 'listo' }, 'grande', yo.listo) : '' };
};
/* ---------- Fauna ---------- */
const AN = (a, cl = '') => `<i class="ani a${a} ${cl}" title="${JUEGOS.fauna.ANIMALES[a]}">${ARTE.animal[a]}</i>`;
V.fauna = (v, tv, fase) => {
  const F = JUEGOS.fauna, yo = v.yo, nA = F.ANIMALES, mias = new Set(fase == 'fin' ? (v.js.find(j => j.id == (L.mira || yo?.id || v.js[0].id))?.ls || []).flat() : (yo?.va.ls || []).flat());
  const tab = `<div class="tablero ${v.tuyo ? 'elige' : ''}">${v.tuyo ? [0, 1, 2, 3, 4].map(c => bt('↓', { t: 'columna', c }, 'col', v.t[c * 5 + 4] != null)).join('') : ''}${[4, 3, 2, 1, 0].flatMap(f => [0, 1, 2, 3, 4].map(c => { const k = c * 5 + f; return `<span class="cas ${mias.has(k) ? 'mia' : ''} ${v.ult?.k == k ? 'cae' : ''}">${v.t[k] == null ? '' : AN(v.t[k])}</span>`; })).join('')}</div>`;
  const mio = yo && fase != 'fin' ? `<div class="secreto"><div><small>Tu trío</small><span class="trio">${yo.trio.map(a => AN(a)).join('')}</span></div><div><small>Vale doble si hay más</small><span class="trio">${AN(yo.cond[0])}<b>que</b>${AN(yo.cond[1])}</span></div><div><small>Vas con</small><strong>${yo.va.pts}</strong></div></div>` : '';
  if (fase == 'trio') {
    const t = L.trio ??= yo && [...yo.trio];
    return { guia: tv || !yo ? 'Cada quien ordena su trío secreto en su celular.' : yo.listo ? 'Trío guardado. Falta que los demás terminen.' : 'Este es tu trío secreto. Toca dos animales si quieres cambiar el orden.', cuerpo: tv || !yo ? `<div class="desfile">${[0, 1, 2, 3, 4].map(a => `<figure>${AN(a)}<figcaption>${nA[a]}</figcaption></figure>`).join('')}</div>${nota(espera(v.js))}` : `<div class="ordena">${t.map((a, i) => bt(AN(a) + `<span>${nA[a]}</span>`, { l: 'trio', i }, L.t1 === i ? 'sel' : '', yo.listo)).join('')}</div><p class="lee">Tu condición: que al final haya <b>más ${nA[yo.cond[0]]} que ${nA[yo.cond[1]]}</b>. Si se cumple, tus tríos valen el doble.</p>`, pie: tv || !yo ? '' : bt(yo.listo ? 'Esperando a los demás…' : 'Así lo quiero', { l: 'triolisto' }, 'grande', yo.listo) };
  }
  if (fase == 'fin') { const m = L.mira || yo?.id || v.js[0].id; return { guia: 'Fin del juego. Toca un nombre para ver sus tríos en el tablero.', cuerpo: `<div class="dos"><div>${tab}</div><ol class="podio">${[...v.js].sort((a, b) => b.pts - a.pts || b.cred - a.cred).map((j, i) => `<li class="${i ? '' : 'uno'} ${j.id == m ? 'soy' : ''}">${bt(`<b>${esc(j.nombre)}</b><span class="trio">${j.trio.map(a => AN(a)).join('')}</span><span class="trio ${j.doble ? '' : 'no'}">${AN(j.cond[0])}<b>&gt;</b>${AN(j.cond[1])}</span><strong>${j.pts}</strong>`, { l: 'mira', v: j.id })}</li>`).join('')}</ol></div>` }; }
  const lado = k => { const tot = v.ult && !v.ult.empate ? `<strong>${v.ult.tot[k]}</strong>` : '', c = `${AN(v.par[k])}<span>${nA[v.par[k]]}</span>${tot}`, on = yo?.puja ? yo.puja.n && yo.puja.g == k : L.g == k; return fase == 'puja' && yo && !yo.puja ? bt(c, { l: 'g', v: k }, 'lado ' + (on ? 'sel' : '')) : `<div class="lado ${on ? 'sel' : ''} ${v.ult && v.ult.g != k ? 'no' : ''}">${c}</div>`; };
  const par = `<div class="par">${lado(0)}<b>o</b>${lado(1)}</div>`, n = Math.max(1, Math.min(L.n ?? 1, yo?.cred || 0));
  const guia = fase == 'puja' ? (tv || !yo ? 'Pongan créditos en secreto: entra el animal que junte más.' : yo.puja ? `Listo. Faltan ${v.faltan}.` : yo.cred ? 'Toca un animal y decide cuántos créditos pones.' : 'Te quedaste sin créditos. Este turno solo miras.') : fase == 'coloca' ? (v.tuyo ? `Pusiste más que nadie. Elige la columna para <b>${nA[v.par[v.ult.g]]}</b>.` : `Ganó <b>${nA[v.par[v.ult.g]]}</b>. Alguien está eligiendo la columna…`) : v.ult?.empate ? `Empate: nadie gasta y <b>${nA[v.par[v.ult.g]]}</b> cae al azar.` : `Cayó <b>${nA[v.par[v.ult.g]]}</b>.`;
  const pie = fase == 'puja' && yo && !yo.puja ? (yo.cred ? `${bt('No poner', { t: 'puja', g: 0, n: 0 }, 'suave')}<span class="sube">${bt('−', { l: 'n', v: n - 1 }, 'red', n <= 1)}${bt('Poner ' + n, { t: 'puja', g: L.g || 0, n }, 'grande', L.g == null)}${bt('+', { l: 'n', v: n + 1 }, 'red', n >= yo.cred)}</span>` : bt('Seguir', { t: 'puja', g: 0, n: 0 }, 'grande')) : '';
  const cab = `<p class="mias">Turno <b>${v.turno}</b> de ${v.de}${yo ? `. Te quedan <b>${yo.cred}</b> créditos` : ''}</p>`;
  return { guia, cuerpo: tv ? `<div class="dos"><div>${tab}</div><div>${cab}${par}${fase == 'puja' ? nota(espera(v.js)) : ''}</div></div>` : cab + par + mio + tab, pie };
};
/* ---------- Panal ---------- */
V.panal = (v, tv, fase) => {
  const P = JUEGOS.panal, yo = v.yo, mio = v.quien && v.quien.id == yo?.id, r = v.resp, hechas = new Set(v.hechas.flat()), vio = v.sol ? v.sol.filter(l => !v.hechas.some(h => h.join() == l.join())) : [];
  const cel = ([q, f], i) => { const x = 50 + (q + f / 2) * 18.6, y = 50 + f * 18.4, sel = mio && L.c?.includes(i), en = r?.l.includes(i), cl = `hex ${sel ? 'sel' : ''} ${en ? r.bien ? 'bien' : 'mal' : ''} ${fase == 'cierre' && vio.flat().includes(i) ? 'vio' : ''} ${fase == 'cierre' && hechas.has(i) ? 'bien' : ''}`, st = `style="left:${x}%;top:${y}%"`, t = v.num ? `${v.num[i]}${fase == 'cierre' ? `<small>${P.LETRAS[i]}</small>` : ''}` : r?.nums && en ? r.nums[r.l.indexOf(i)] : P.LETRAS[i]; return mio ? `<button class="${cl}" ${st} data-a='${JSON.stringify({ l: 'celda', i })}'><b>${t}</b></button>` : `<div class="${cl}" ${st}><b>${t}</b></div>`; };
  const pan = `<div class="panal ${v.num ? 'visto' : ''}">${P.CELDAS.map(cel).join('')}</div>`, letras = l => l.map(i => P.LETRAS[i]).join('');
  const meta = v.meta && fase != 'memoriza' && fase != 'fin' ? `<div class="meta"><span>Meta</span><b>${v.meta}</b><span>${fase == 'cierre' ? v.hechas.length + ' de ' + v.sol.length + ' encontradas' : v.faltan == 1 ? 'Queda 1' : 'Quedan ' + v.faltan}${v.hechas.length ? ': ya van ' + v.hechas.map(letras).join(', ') : ''}</span></div>` : '';
  const marc = v.js.length > 1 ? `<ul class="marca">${[...v.js].sort((a, b) => b.pts - a.pts).map(j => `<li class="${j.id == yo?.id ? 'soy' : ''} ${v.quien?.id == j.id ? 'turno' : ''}">${esc(j.nombre)} <b>${j.pts}</b></li>`).join('')}</ul>` : '';
  if (fase == 'fin') return { guia: 'Fin del juego.', cuerpo: v.js.length > 1 ? `<h2>Quedaron así</h2>${podio(v.js, yo?.id)}${pan}` : `<h2>Hiciste ${v.js[0].pts} ${Math.abs(v.js[0].pts) == 1 ? 'punto' : 'puntos'}</h2>${L.rec ? `<p class="lee">${L.rec}</p>` : ''}${pan}` };
  const guia = fase == 'memoriza' ? `Memoricen los números. Panal ${v.tab} de ${v.de}.` : fase == 'busca' ? `Busca tres celdas seguidas en línea recta que sumen <b>${v.meta}</b>.` : fase == 'responde' ? (mio ? 'Toca tus tres celdas.' : `<b>${esc(v.quien.nombre)}</b> dice que la tiene…`) : fase == 'juicio' ? `<b>${esc(r.nombre)}</b>: ${r.bien ? `¡sí! ${r.nums.join(' + ')} = ${v.meta}` : r.ya ? 'esa ya había salido' : r.vacia ? 'se acabó el tiempo. Pierde 1' : !r.linea ? letras(r.l) + ' no está en línea. Pierde 1' : letras(r.l) + ' no suma ' + v.meta + '. Pierde 1'}.` : vio.length ? `Faltaron: <b>${vio.map(letras).join(', ')}</b>.` : '¡Encontraron todas!';
  const pie = !yo ? '' : fase == 'memoriza' ? bt(yo.listo ? 'Esperando a los demás…' : 'Ya me los sé', { t: 'listo' }, 'grande', yo.listo) : fase == 'busca' ? bt(yo.castigo ? 'Espera a que alguien más intente' : '¡La tengo!', { t: 'zumba' }, 'grande zumba', yo.castigo) : fase == 'cierre' ? bt(yo.listo ? 'Esperando a los demás…' : 'Seguir', { t: 'listo' }, 'grande', yo.listo) : '';
  return { guia: v.js.length > 1 ? guia : guia.replace('Memoricen', 'Memoriza').replace('Encontraron', 'Encontraste').replace('¡Encontraste', '¡Encontraste'), cuerpo: tv ? `<div class="dos">${pan}<div>${meta}${marc}</div></div>` : meta + pan + marc, pie };
};
