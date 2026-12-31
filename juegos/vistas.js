/* Lo que se ve de cada juego. Cada función recibe la vista que mandó la casa y devuelve {guia, cuerpo, pie}. tv = pantalla grande. */
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const bt = (t, a, cl = '', no) => `<button class="${cl}" data-a="${esc(JSON.stringify(a))}"${no ? ' disabled' : ''}>${t}</button>`;
let OCULTA = false; // quien modera decidió que no se vean los puntos
let L = {}; // elecciones locales de este aparato que todavía no se mandan
const nota = t => `<p class="nota">${t}</p>`;
const espera = (js, k = 'listo') => { const f = js.filter(j => !j[k] && j.vivo !== false && !j.bot); return f.length ? 'Faltan: ' + esc(lista(f.map(j => j.nombre))) : 'Ya están todos'; };
const podio = (js, yo, extra = () => '') => { const k = j => j.rk ?? j.pts, l = [...js].sort((a, b) => k(b) - k(a)); return `<ol class="podio">${l.map(j => `<li class="${k(j) == k(l[0]) ? 'uno' : ''} ${j.id == yo ? 'soy' : ''}"><b>${esc(j.nombre)}</b>${extra(j)}<strong>${j.pts}</strong></li>`).join('')}</ol>`; };

const INFO = {
  cepa: { lema: 'Un virus en la nave, papeles secretos y alguien miente', dura: '20 a 35 min', reglas: [
    'Cada quien recibe en su celular un <b>papel secreto</b> y un <b>número</b>. Los números forman un círculo.',
    'Sabotaje contagia a alguien. En cada ronda <b>el virus pasa a los dos números vecinos</b>, y quien lleva dos rondas con él queda fuera.',
    '<b>Platiquen</b> todo lo que quieran. Luego, en secreto, cada quien toca a una persona en su celular.',
    'Una persona Civil es <b>inmune y no lo sabe</b>. Si Laboratorio le toma dos muestras, hay cura y Sabotaje pierde.',
    'Sabotaje gana si saca a los demás. El resto gana con la cura o si Sabotaje queda fuera. El Coyote va por su cuenta.'],
    si: ['Mentir sobre tu papel, tu número o tu prueba.', 'Hacer alianzas y hablar en secreto en otro cuarto.', 'Hacerte la prueba del virus, una sola vez en todo el juego.', 'Pasar una ronda sin elegir a nadie.'],
    no: ['Enseñar tu pantalla, ni a tu propio equipo.', 'Mirar la pantalla de alguien más.', 'Hablar o dar pistas si ya quedaste fuera: ahora ves todos los papeles.', 'Arrestar en la ronda 1.'] },
  veinte: { lema: 'Apuestas con ecuaciones', dura: '10 a 25 min', reglas: [
    'Recibes cuatro números, uno de ellos <b>oculto</b>, y tres operaciones: suma, resta y división.',
    'Arma una cuenta con <b>todo lo que tienes</b> que quede lo más cerca posible de <b>1</b> o de <b>20</b>. Primero se multiplica y divide; luego se suma y resta.',
    'Hay dos rondas de apuestas: una con tres cartas y otra con cuatro.',
    'Al final eliges en secreto si vas al 1, al 20 o <b>a los dos</b>. El más cercano a cada meta se lleva medio bote. Si vas a los dos, es todo o nada.',
    'Si te sale <b>√</b>, úsala en uno de tus números. Si te sale <b>×</b>, cámbiala por otra operación o descártala. En empates mandan las cartas: para el 20 la más alta, para el 1 la más baja.'],
    elim: 'Con eliminación no hay préstamos: quien se queda sin fichas queda fuera, y la entrada sube cada tres manos.', sin: 'Si te quedan menos de 3 fichas, recibes 10 prestadas, que se descuentan al final.',
    si: ['Igualar, subir o retirarte cuando te toca.', 'Fingir que tienes una gran mano.', 'Acomodar tus cuentas mientras juegan los demás.'], no: ['Usar calculadora: la app ya hace la cuenta.', 'Decir o enseñar tu número oculto.', 'Dejar una carta o una operación sin usar.', 'Recuperar lo apostado si te retiras.'] },
  fauna: { lema: 'Subasta secreta de criaturas', dura: '10 a 20 min', reglas: n => [
    'Tienes un <b>trío secreto</b> de criaturas, en el orden que tú elijas. Ganas puntos cuando aparece en línea: horizontal, vertical o diagonal, al derecho o al revés.',
    'En cada turno salen dos criaturas. En secreto, pones créditos a la que quieras. Tienes <b>30 para todo el juego</b> y lo que pones se gasta, ganes o no.',
    'Entra la criatura que junte <b>más créditos entre todos</b>. Quien puso más en ese lado elige la columna, y nadie sabe quién fue.',
    'Las fichas caen hasta abajo de la columna.',
    n ? 'Cada trío vale <b>3 puntos</b>. Si al final se cumple tu condición secreta, valen el doble. Cumplir solo la condición vale 1. En empate gana quien guardó más créditos.' : 'Cada trío vale <b>3 puntos</b>. En empate gana quien guardó más créditos.'],
    si: ['Ponerte de acuerdo con alguien para juntar créditos.', 'Mentir sobre tu trío.', 'No poner nada en un turno y ahorrar.'], no: ['Enseñar tu trío en la pantalla.', 'Cambiar tu apuesta después de ponerla.', 'Poner fichas en una columna llena.'] },
  panal: { lema: 'Memoria y sumas a toda velocidad', dura: '5 a 15 min', reglas: n => [
    n ? 'Salen <b>19 números</b> en un panal. Memorízalos antes de que suene la alarma.' : 'Salen <b>10 números</b> en un panal. Memorízalos antes de que suene la alarma.',
    'Los números se tapan con letras y aparece una <b>meta</b>.',
    `Encuentra <b>${n ? 'tres celdas seguidas en línea recta' : 'dos celdas que se toquen'}</b> que sumen la meta. Cuando las tengas, toca «¡La tengo!».`,
    'Tienes 15 segundos para tocarlas. Si aciertas ganas 1 punto; si fallas pierdes 1 y esperas a que alguien más intente.',
    'Cada panal se usa para tres metas, así que no olvides los números.'],
    elim: 'Con eliminación, al terminar cada panal queda fuera quien tenga menos puntos, hasta que quedan dos.',
    si: ['Tocar «¡La tengo!» aunque no sea tu turno: aquí no hay turnos.', 'Repetir los números en voz alta para confundir a los demás.'], no: ['Escribir los números o tomarles foto.', 'Ayudar a alguien mientras responde.', 'Repetir una combinación que ya salió.'] },
  aterriza: { lema: 'Elige un planeta que nadie más elija', dura: '5 a 10 min', reglas: [
    'En cada ronda, todos eligen <b>un planeta en secreto</b> y al mismo tiempo.',
    'Si nadie más eligió el tuyo, aterrizas y ganas <b>los puntos que marca</b>.',
    'Si dos o más naves eligen el mismo, <b>chocan y nadie gana nada</b>.',
    'Desde la ronda 2, un planeta trae combustible extra y vale 3 puntos más.',
    'En la última ronda todos los planetas valen el doble.'],
    elim: 'Con eliminación, cada dos rondas queda fuera quien tenga menos puntos, hasta que quedan dos.',
    si: ['Anunciar a dónde vas, aunque sea mentira.', 'Hacer tratos para repartirse los planetas.', 'Romper un trato.'], no: ['Enseñar tu elección antes de que aterricen todos.', 'Cambiar de planeta después de tocarlo.'] },
  eco: { lema: 'Repite la señal de la nave', dura: '5 a 10 min', reglas: n => [
    'La nave enciende <b>luces en orden</b>. Cada luz tiene su color, su figura y su nota.',
    'Cuando se apagan, <b>repite la señal</b> en tu pantalla.',
    n ? 'Cada ronda la señal es más larga y cambia completa.' : 'Cada ronda se agrega una luz nueva a la misma señal.',
    'Si dice <b>al revés</b>, empieza por la última luz y termina con la primera.',
    'Cada señal bien repetida vale 1 punto.'],
    elim: 'Con eliminación tienes tres vidas. Cada error quita una, y sin vidas quedas fuera. Si juegas sin compañía siempre hay tres vidas.',
    si: ['Cantar, contar o mover las manos para acordarte.', 'Tocar a tu ritmo: solo cuenta el orden.'], no: ['Grabar la señal o apuntarla.', 'Copiar la pantalla de otra persona.', 'Corregir un toque: cada uno cuenta.'] },
  turbo: { lema: 'Lee, piensa y toca antes que nadie', dura: '5 a 10 min', reglas: [
    'Aparece una <b>orden</b> en tu celular. Cúmplela lo más rápido que puedas.',
    'Las órdenes cambian siempre: colores que engañan, sumas, números, flechas y figuras.',
    'Si dice <b>«NO toques nada»</b>, quien toque se equivoca.',
    'El más rápido gana 3 puntos, el segundo 2 y los demás 1. Equivocarse resta 1.',
    'El tiempo se mide en cada celular, así que la conexión no da ventaja.'],
    elim: 'Con eliminación tienes tres escudos. Quien se equivoca pierde uno, y si nadie se equivoca lo pierde quien llegó al último. Sin escudos quedas fuera.',
    si: ['Presionar a los demás con la voz.', 'Festejar.'], no: ['Tocar el celular de alguien más.', 'Tocar varias opciones: solo cuenta la primera.', 'Leer la orden en voz alta con trampa.'] },
  boveda: { lema: 'Acertijos que se abren pensando', dura: '15 a 35 min', reglas: [
    'En cada ronda aparece <b>un problema</b>: una clave, una balanza, testigos que mienten, un orden, una serie o un acertijo.',
    '<b>Todas las pistas están a la vista</b> y hay una sola respuesta correcta.',
    'Quien abre primero gana <b>5 puntos</b>, el segundo 4, luego 3, y 2 para los demás.',
    'Si fallas pierdes 1 punto y tu teclado se bloquea <b>15 segundos</b>.',
    'Al final de cada ronda se explica la solución.'],
    elim: 'Con eliminación, cada dos problemas queda fuera quien tenga menos puntos, hasta que quedan dos.',
    si: ['Usar papel y lápiz.', 'Volver a leer las pistas todas las veces que quieras.', 'Pedir más tiempo antes de empezar, en «Tiempo para pensar».'], no: ['Buscar la respuesta en internet.', 'Probar al azar: cada falla cuesta.', 'Decir la respuesta en voz alta antes de que termine la ronda.'] }
};

Object.assign(INFO, {
  medio: { lema: 'No gana el más alto ni el más bajo: gana el de en medio', dura: '5 a 10 min', reglas: [
    'En cada ronda, todos eligen <b>un número del 1 al 30</b>, en secreto y al mismo tiempo.',
    'Si dos o más personas eligen <b>el mismo número, se cancela</b> y no ganan nada.',
    'Los números que quedan se forman de menor a mayor. El de <b>en medio gana 3 puntos</b> y los que están junto ganan 1.',
    'Si la fila es par hay <b>dos números en medio</b>, y los dos ganan 3.',
    'En la última ronda todo vale el doble.'],
    elim: 'Con eliminación, cada dos rondas queda fuera quien tenga menos puntos, hasta que quedan dos.',
    si: ['Anunciar tu número, aunque sea mentira.', 'Ponerte de acuerdo con alguien.', 'Cambiar de idea antes de tocar «Elegir».'], no: ['Enseñar tu número antes de que elijan todos.', 'Cambiarlo después de elegirlo.'] },
  mina: { lema: 'Junta cristales y sal antes del derrumbe', dura: '5 a 15 min', reglas: [
    'Todos entran juntos a la mina. En cada paso aparecen <b>cristales</b>, que se reparten por igual, o un <b>peligro</b>.',
    'El primer peligro de cada tipo es solo un aviso. Si sale <b>el mismo por segunda vez</b>, la mina se derrumba y quien siga adentro pierde lo que traía.',
    'Después de cada paso decides en secreto: <b>seguir</b> o <b>volver a la nave</b>.',
    'Al volver, guardas tus cristales. También te llevas los que <b>sobraron en el camino</b>, repartidos con quienes vuelvan contigo.',
    'Gana quien junte más cristales guardados al final de todas las minas.'],
    elim: 'Con eliminación, al terminar cada mina queda fuera quien tenga menos cristales, hasta que quedan dos.',
    si: ['Decir que vas a seguir y luego volver.', 'Animar a los demás a quedarse.', 'Volver desde el primer paso.'], no: ['Enseñar tu decisión antes de tiempo.', 'Volver a entrar a la misma mina.', 'Tardarte de más: si se acaba el tiempo, vuelves a la nave.'] },
  aduana: { lema: '¿Dice la verdad o esconde algo?', dura: '10 a 20 min', reglas: [
    'Por turnos, cada quien es <b>capitán</b>. En secreto elige si su nave lleva <b>carga legal</b> o <b>contrabando</b>.',
    'Siempre dice que su carga es legal. Los demás le hacen <b>preguntas en voz alta</b>.',
    'Luego cada quien decide en su celular: <b>dejarlo pasar</b> o <b>revisar la nave</b>.',
    'Aciertas si dejas pasar la carga legal o revisas el contrabando. Cada acierto vale <b>1 punto</b>.',
    'El capitán gana por cada persona que se equivoca: <b>1 punto</b> si su carga era legal y <b>2</b> si pasó contrabando.'],
    elim: 'Con eliminación, cuando todos ya fueron capitán quedan fuera los puntajes más bajos. En la última vuelta juegan dos.',
    si: ['Mentir, exagerar e inventar historias.', 'Portarte sospechoso aunque digas la verdad.', 'Preguntar lo que quieras.'], no: ['Enseñar la pantalla del capitán.', 'Que el capitán se quede callado: tiene que contestar.', 'Cambiar tu decisión después de tocarla.'] },
  apagon: { lema: 'Se va la luz y algo cambia', dura: '5 a 10 min', reglas: n => [
    'Aparecen varias cosas en la nave. <b>Memorízalas</b> con su lugar.',
    'Se va la luz unos segundos.',
    n ? 'Cuando regresa, <b>una cosa es distinta</b> o <b>dos cambiaron de lugar</b>. Toca lo que cambió; si fueron dos, basta con una.' : 'Cuando regresa, <b>una cosa es distinta</b>. Tócala.',
    'Acertar vale <b>2 puntos</b>, y quien lo encuentra primero gana 1 más.',
    'Cada vez hay más cosas en la nave.'],
    elim: 'Con eliminación tienes tres vidas. Cada error quita una, y sin vidas quedas fuera. Si juegas sin compañía siempre hay tres vidas.',
    si: ['Decir los nombres en voz baja para acordarte.', 'Tomarte tu tiempo: solo cuenta tu primer toque.'], no: ['Tomarle foto a la pantalla.', 'Apuntar las cosas en papel.', 'Decir la respuesta antes de que todos toquen.'] }
});
const marcador = (js, yo, x = () => '') => js.length > 1 ? `<ul class="marca">${[...js].sort((a, b) => (b.vivo !== false) - (a.vivo !== false) || (OCULTA ? 0 : b.pts - a.pts)).map(j => `<li class="${j.id == yo ? 'soy' : ''} ${j.vivo === false ? 'ya' : ''}">${esc(j.nombre)} ${OCULTA ? '' : `<b>${j.pts}</b>`}${OCULTA ? x(j).replace(/<em[^>]*>[+−]\d+<\/em>/, '') : x(j)}</li>`).join('')}</ul>` : '';
const seFue = v => v.fuera?.length ? `<p class="sefue"><i>${ARTE.nave}</i><span><b>${esc(lista(v.fuera))}</b> ${v.fuera.length > 1 ? 'quedan' : 'queda'} fuera del juego.</span></p>` : '';
const escudos = n => `<span class="vidas" role="img" aria-label="${n} de 3">${[0, 1, 2].map(i => `<i class="${i < n ? '' : 'no'}">${ARTE.escudo}</i>`).join('')}</span>`;
const finales = (v, uno) => ({ guia: 'Fin del juego.', cuerpo: v.js.length > 1 ? `<h2>Quedaron así</h2>${podio(v.js, v.yo?.id, j => j.vivo === false ? `<span>Fuera en la ronda ${j.salio}</span>` : '')}` : `<h2>${uno}</h2>${L.rec ? `<p class="lee">${L.rec}</p>` : ''}` });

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
  if (yo && !yo.vivo && fase != 'fin') return { guia: 'Quedaste fuera. Ahora ves todos los papeles: guarda el secreto.', cuerpo: anillo + (fase == 'parte' ? parte : '') };
  if (fase == 'papel') return { guia: yo ? 'Mira tu papel a solas. Que nadie vea tu pantalla.' : 'Cada quien mira su papel secreto en su celular.', cuerpo: tv ? `<div class="dos">${anillo}<div><h2>¿Quién hay en juego?</h2><ul class="reparto">${Object.keys(R).map(k => [k, v.roles.filter(r => r == k).length]).filter(x => x[1]).map(([k, c]) => `<li><i>${ARTE.rol[k]}</i><b>${R[k].n}${c > 1 ? ': ' + c : ''}</b><span>${R[k].meta}</span></li>`).join('')}</ul></div></div>` : ficha + (L.ver ? `<h3>¿Quién hay en juego?</h3><ul class="reparto">${Object.keys(R).map(k => [k, v.roles.filter(r => r == k).length]).filter(x => x[1]).map(([k, c]) => `<li><i>${ARTE.rol[k]}</i><b>${R[k].n}${c > 1 ? ': ' + c : ''}</b><span>${R[k].meta}</span></li>`).join('')}</ul>` : ''), pie: tv ? '' : listo('Ya lo vi') };
  if (fase == 'charla') return { guia: 'Platiquen: ¿quién miente? Pueden irse a otro cuarto a hacer alianzas.', cuerpo: tv ? `<div class="dos">${anillo}<div><h2>Ronda ${v.ronda}</h2><p class="lee">¿Quién dice la verdad? Cuando terminen, cada quien toca «Pasar a lo secreto» en su celular.</p>${nota(espera(v.js))}</div></div>` : anillo + ficha + prueba, pie: tv ? '' : listo('Pasar a lo secreto') };
  if (fase == 'secreto') return {
    guia: tv || !yo ? 'Todos eligen en secreto en su celular.' : yo.listo ? 'Tu elección está guardada.' : uso ? `Toca a quien le vas a ${uso == 'dardo' ? 'lanzar el dardo' : 'dar el antídoto (puedes ser tú)'}.` : `${L.ver ? `Toca a quien quieres <b>${G[yo.tarea]}</b>.` : 'Mira tu papel secreto y luego toca a una persona.'}`,
    cuerpo: tv ? `<div class="dos">${anillo}<div><h2>Momento secreto</h2><p class="lee">Nadie mire pantallas ajenas.</p>${nota(espera(v.js))}</div></div>` : anillo + (yo?.rol == 'sab' && elige && L.ver ? `<div class="fila">${bt(plan.dardo ? 'Dardo listo' : 'Usar dardo', { l: 'uso', v: 'dardo' }, uso == 'dardo' ? 'on' : 'suave', !yo.dardo)}${bt(plan.antidoto ? 'Antídoto listo' : 'Usar antídoto', { l: 'uso', v: 'antidoto' }, uso == 'antidoto' ? 'on' : 'suave', !yo.antidoto)}</div>` : '') + ficha + prueba,
    pie: tv ? '' : listo(plan.meta ? 'Confirmar' : 'Pasar sin elegir') };
  if (fase == 'parte') return { guia: 'Esto pasó durante el momento secreto.', cuerpo: tv ? `<div class="dos">${anillo}<div><h2>Reporte de la ronda ${v.ronda}</h2>${parte}</div></div>` : `<h2>Reporte de la ronda ${v.ronda}</h2>${parte}${ficha}`, pie: tv ? '' : listo('Siguiente ronda') };
  const fin = `<h2>${v.gana == 'mal' ? 'Gana Sabotaje' : 'La nave se salvó'}</h2><p class="lee">${v.porque}</p>${podio(v.js, yo?.id, j => `<span>${R[j.rol].n}${j.inmune ? ', inmune' : ''}</span>`)}`;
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
  const mesa = l => `<div class="mesa ${l.length < 4 ? 'pocas' : ''}">${l.map(j => `<div class="silla ${j.va ? '' : 'fuera'} ${j.id == v.turno ? 'turno' : ''} ${j.gano ? 'gana' : ''}"><p><b>${esc(j.nombre)}</b><strong>${j.fichas}</strong></p><div class="mano">${j.cartas.map(c => carta(c)).join('')}</div>${ops(j)}<small>${j.vivo === false ? 'Fuera del juego' : !j.va ? 'Se retiró' : j.formula ? '' : esc(j.dicho) || (j.puso > 1 ? 'Lleva ' + j.puso : '')}</small>${j.formula ? ['bajo', 'alto'].filter(k => j.formula.lado == k || j.formula.lado == 'ambos').map(k => `<p class="fo">${formula(j, j.formula[k])} = <b>${num(j.val[k])}</b> <span>al ${k == 'bajo' ? 1 : 20}</span></p>`).join('') : ''}${j.gano ? `<p class="mas">+${j.gano}</p>` : ''}</div>`).join('')}</div>`;
  const bote = `<div class="bote"><span>Mano ${v.mano}${v.elim ? '' : ` de ${v.de}`}</span><b>${fase == 'muestra' ? v.res.bote : v.bote}</b><span>fichas en el bote</span></div>`;
  if (fase == 'fin') { const p = podio(v.js, v.yo, j => `<span>${j.vivo === false ? 'Sin fichas en la mano ' + j.salio : j.prest ? `${j.fichas} fichas menos ${j.prest * 10} prestadas` : j.fichas + ' fichas'}</span>`); return { guia: 'Fin del juego.', cuerpo: `<h2>Quedaron así</h2>${p}` }; }
  let ed = '';
  if (yo?.va) {
    if (yo.cartas.length == 4 && !yo.quita && fase != 'muestra') {
      L.f ??= {}; for (const k of ['bajo', 'alto']) L.f[k] ??= { n: [0, 1, 2, 3], o: [0, 1, 2], r: yo.raiz ? 0 : -1 };
      const fila = k => { const f = L.f[k], val = J.cuenta(yo, f), m = k == 'bajo' ? 1 : 20, es = (q, i) => L.sel?.k == k && L.sel.q == q && L.sel.i == i ? 'sel' : ''; const d = Math.abs(val - m); return `<div class="cuenta ${fase == 'formula' && (L.lado == k || L.lado == 'ambos') ? 'va' : ''}"><p>Para el <b>${m}</b><strong class="${d < 1e-9 ? 'exacto' : ''}">${num(val)}</strong></p><div class="arma">${f.n.map((c, i) => `${i ? bt(SIG[yo.ops[f.o[i - 1]]], { l: 'mueve', k, q: 'o', i: i - 1 }, 'op ' + es('o', i - 1), yo.cerro) : ''}${bt((yo.raiz && f.r == i ? '<em>√</em>' : '') + carta(yo.cartas[c]), { l: 'mueve', k, q: 'n', i }, 'num ' + es('n', i), yo.cerro)}`).join('')}</div>${yo.raiz ? bt('Mover la √ a otro número', { l: 'mueve', k, q: 'r', i: 0 }, 'suave chico ' + es('r', 0), yo.cerro) : ''}</div>`; };
      ed = `<div class="cuentas">${fila('bajo')}${fila('alto')}</div>`;
    } else if (fase != 'muestra') ed = `<div class="mimano">${yo.cartas.map((c, i) => `<span>${carta(c, 'gr')}<small>${i ? 'a la vista' : 'oculta'}</small></span>`).join('')}${ops(yo)}</div>`;
  }
  const otros = tv ? v.js : v.js.filter(j => j != yo), caja = yo && !yo.vivo ? '<p class="mias">Te quedaste sin fichas. Puedes seguir mirando.</p>' : yo ? `<p class="mias">Tienes <b>${yo.fichas}</b> fichas${yo.puso ? ` y llevas <b>${yo.puso}</b> en esta mano` : ''}</p>` : '';
  if (fase == 'quita') return { guia: yo?.quita ? 'Te tocó una ×. Elige cuál operación tiras.' : 'Alguien recibió una × y está eligiendo qué operación tira.', cuerpo: bote + ed + mesa(otros), pie: yo?.quita ? ['+', '-', '*'].map(o => bt('Tirar ' + SIG[o], { t: 'quita', o })).join('') : '' };
  if (fase == 'apuesta') {
    const mio = t && t == yo, falta = yo ? v.nivel - yo.puso : 0, max = v.tope - v.nivel, s = Math.max(1, Math.min(L.sube || 1, max));
    return { guia: mio ? (falta ? `Te toca. Para seguir pones <b>${falta}</b>.` : 'Te toca. Nadie te obliga a poner más todavía.') : `Le toca a <b>${esc(t?.nombre)}</b>.${ed && yo.cartas.length == 4 ? ' Mientras, acomoda tus cuentas: toca dos cartas o dos signos para cambiarlos de lugar.' : ''}`, cuerpo: bote + caja + ed + mesa(otros), pie: mio ? `${bt('Retirarme', { t: 'retira' }, 'suave')}${bt(falta ? 'Igualar ' + falta : 'Pasar', { t: 'iguala' }, 'grande')}${max > 0 ? `<span class="sube">${bt('−', { l: 'sube', v: s - 1 }, 'red', s <= 1)}${bt('Subir ' + s, { t: 'sube', n: s })}${bt('+', { l: 'sube', v: s + 1 }, 'red', s >= max)}</span>` : ''}` : '' };
  }
  if (fase == 'formula') return { guia: !yo?.va ? 'Cada quien termina su cuenta y elige su meta en secreto.' : yo.cerro ? 'Entregaste tu cuenta. Falta que los demás terminen.' : 'Toca dos cartas o dos signos para cambiarlos de lugar. Luego elige tu meta.', cuerpo: (ed ? '' : bote) + ed + (tv ? mesa(v.js) + nota(espera(v.js.filter(j => j.va), 'cerro')) : ''), pie: yo?.va && !yo.cerro ? `<div class="fila tres">${[['bajo', 'Voy al 1'], ['alto', 'Voy al 20'], ['ambos', 'A los dos']].map(([k, n]) => bt(n, { l: 'lado', v: k }, L.lado == k ? 'on' : 'suave')).join('')}</div>${bt('Entregar', { l: 'entrega' }, 'grande', !L.lado)}` : '' };
  const r = v.res || {}, txt = r.solo ? `Los demás se retiraron. <b>${nom(r.solo)}</b> gana ${r.bote}.` : r.bajo && r.bajo == r.alto ? `<b>${nom(r.bajo)}</b> gana los dos lados y todo el bote.` : [r.bajo && `<b>${nom(r.bajo)}</b> gana al 1`, r.alto && `<b>${nom(r.alto)}</b> gana al 20`].filter(Boolean).join(' y ') + '.';
  return { guia: txt + (r.fallo?.length ? ` ${esc(lista(r.fallo.map(nom)))} fue a los dos y no le salió.` : ''), cuerpo: bote + mesa([...v.js].sort((a, b) => b.gano - a.gano)), pie: yo?.vivo ? bt(yo.listo ? 'Esperando a los demás…' : v.mano < v.de ? 'Siguiente mano' : 'Ver el final', { t: 'listo' }, 'grande', yo.listo) : '' };
};
/* ---------- Fauna ---------- */
const AN = (a, cl = '') => `<i class="ani a${a} ${cl}" title="${JUEGOS.fauna.ANIMALES[a]}">${ARTE.animal[a]}</i>`;
V.fauna = (v, tv, fase) => {
  const F = JUEGOS.fauna, yo = v.yo, nA = F.ANIMALES, mias = new Set(fase == 'fin' ? (v.js.find(j => j.id == (L.mira || yo?.id || v.js[0].id))?.ls || []).flat() : (yo?.va.ls || []).flat());
  const tab = `<div class="tablero ${v.tuyo ? 'elige' : ''}">${v.tuyo ? [0, 1, 2, 3, 4].map(c => bt('↓', { t: 'columna', c }, 'col', v.t[c * 5 + 4] != null)).join('') : ''}${[4, 3, 2, 1, 0].flatMap(f => [0, 1, 2, 3, 4].map(c => { const k = c * 5 + f; return `<span class="cas ${mias.has(k) ? 'mia' : ''} ${v.ult?.k == k ? 'cae' : ''}">${v.t[k] == null ? '' : AN(v.t[k])}</span>`; })).join('')}</div>`;
  const mio = yo && fase != 'fin' ? `<div class="secreto"><div><small>Tu trío</small><span class="trio">${yo.trio.map(a => AN(a)).join('')}</span></div>${yo.cond ? `<div><small>Vale doble si hay más</small><span class="trio">${AN(yo.cond[0])}<b>que</b>${AN(yo.cond[1])}</span></div>` : ''}<div><small>Vas con</small><strong>${yo.va.pts}</strong></div></div>` : '';
  if (fase == 'trio') {
    const t = L.trio ??= yo && [...yo.trio];
    return { guia: tv || !yo ? 'Cada quien ordena su trío secreto en su celular.' : yo.listo ? 'Trío guardado. Falta que los demás terminen.' : 'Este es tu trío secreto. Toca dos criaturas si quieres cambiar el orden.', cuerpo: tv || !yo ? `<div class="desfile">${[0, 1, 2, 3, 4].map(a => `<figure>${AN(a)}<figcaption>${nA[a]}</figcaption></figure>`).join('')}</div>${nota(espera(v.js))}` : `<div class="ordena">${t.map((a, i) => bt(AN(a) + `<span>${nA[a]}</span>`, { l: 'trio', i }, L.t1 === i ? 'sel' : '', yo.listo)).join('')}</div>${yo.cond ? `<p class="lee">Tu condición: que al final haya <b>más ${F.VARIOS[yo.cond[0]]} que ${F.VARIOS[yo.cond[1]]}</b>. Si se cumple, tus tríos valen el doble.</p>` : ''}`, pie: tv || !yo ? '' : bt(yo.listo ? 'Esperando a los demás…' : 'Así lo quiero', { l: 'triolisto' }, 'grande', yo.listo) };
  }
  if (fase == 'fin') { const m = L.mira || yo?.id || v.js[0].id; return { guia: 'Fin del juego. Toca un nombre para ver sus tríos en el tablero.', cuerpo: `<div class="dos"><div>${tab}</div><ol class="podio">${[...v.js].sort((a, b) => b.pts - a.pts || b.cred - a.cred).map((j, i) => `<li class="${i ? '' : 'uno'} ${j.id == m ? 'soy' : ''}">${bt(`<b>${esc(j.nombre)}</b><span class="trio">${j.trio.map(a => AN(a)).join('')}</span>${j.cond ? `<span class="trio ${j.doble ? '' : 'no'}">${AN(j.cond[0])}<b>&gt;</b>${AN(j.cond[1])}</span>` : ''}<strong>${j.pts}</strong>`, { l: 'mira', v: j.id })}</li>`).join('')}</ol></div>` }; }
  const lado = k => { const tot = v.ult && !v.ult.empate ? `<strong>${v.ult.tot[k]}</strong>` : '', c = `${AN(v.par[k])}<span>${nA[v.par[k]]}</span>${tot}`, on = yo?.puja ? yo.puja.n && yo.puja.g == k : L.g == k; return fase == 'puja' && yo && !yo.puja ? bt(c, { l: 'g', v: k }, 'lado ' + (on ? 'sel' : '')) : `<div class="lado ${on ? 'sel' : ''} ${v.ult && v.ult.g != k ? 'no' : ''}">${c}</div>`; };
  const par = `<div class="par">${lado(0)}<b>o</b>${lado(1)}</div>`, n = Math.max(1, Math.min(L.n ?? 1, yo?.cred || 0));
  const guia = fase == 'puja' ? (tv || !yo ? 'Pongan créditos en secreto: entra la criatura que junte más.' : yo.puja ? `Listo. Faltan ${v.faltan}.` : yo.cred ? 'Toca una criatura y decide cuántos créditos pones.' : 'Te quedaste sin créditos. Este turno solo miras.') : fase == 'coloca' ? (v.tuyo ? `Pusiste más que nadie. Elige la columna para <b>${nA[v.par[v.ult.g]]}</b>.` : `Ganó <b>${nA[v.par[v.ult.g]]}</b>. Alguien está eligiendo la columna…`) : v.ult?.empate ? `Empate: nadie gasta y <b>${nA[v.par[v.ult.g]]}</b> cae al azar.` : `Cayó <b>${nA[v.par[v.ult.g]]}</b>.`;
  const pie = fase == 'puja' && yo && !yo.puja ? (yo.cred ? `${bt('No poner', { t: 'puja', g: 0, n: 0 }, 'suave')}<span class="sube">${bt('−', { l: 'n', v: n - 1 }, 'red', n <= 1)}${bt('Poner ' + n, { t: 'puja', g: L.g || 0, n }, 'grande', L.g == null)}${bt('+', { l: 'n', v: n + 1 }, 'red', n >= yo.cred)}</span>` : bt('Seguir', { t: 'puja', g: 0, n: 0 }, 'grande')) : '';
  const cab = `<p class="mias">Turno <b>${v.turno}</b> de ${v.de}${yo ? `. Te quedan <b>${yo.cred}</b> créditos` : ''}</p>`;
  return { guia, cuerpo: tv ? `<div class="dos"><div>${tab}</div><div>${cab}${par}${fase == 'puja' ? nota(espera(v.js)) : ''}</div></div>` : cab + par + mio + tab, pie };
};
/* ---------- Panal ---------- */
V.panal = (v, tv, fase) => {
  const P = JUEGOS.panal, yo = v.yo, mio = v.quien && v.quien.id == yo?.id, r = v.resp, hechas = new Set(v.hechas.flat()), vio = v.sol ? v.sol.filter(l => !v.hechas.some(h => h.join() == l.join())) : [];
  const cel = ([q, f], i) => { const e = v.chico ? 1.3 : 1, x = 50 + (q + f / 2 + (v.chico ? .5 : 0)) * 18.6 * e, y = 50 + f * (v.chico ? 30.8 : 18.4), sel = mio && L.c?.includes(i), en = r?.l.includes(i), cl = `hex ${sel ? 'sel' : ''} ${en ? r.bien ? 'bien' : 'mal' : ''} ${fase == 'cierre' && vio.flat().includes(i) ? 'vio' : ''} ${fase == 'cierre' && hechas.has(i) ? 'bien' : ''}`, st = `style="left:${x}%;top:${y}%"`, t = v.num ? `${v.num[i]}${fase == 'cierre' ? `<small>${P.LETRAS[i]}</small>` : ''}` : r?.nums && en ? r.nums[r.l.indexOf(i)] : P.LETRAS[i]; return mio ? `<button class="${cl}" ${st} data-a='${JSON.stringify({ l: 'celda', i })}'><b>${t}</b></button>` : `<div class="${cl}" ${st}><b>${t}</b></div>`; };
  const pan = `<div class="panal ${v.num ? 'visto' : ''} ${v.chico ? 'chico' : ''}">${P.MAPAS[v.chico ? 0 : 1].CELDAS.map(cel).join('')}</div>`, letras = l => l.map(i => P.LETRAS[i]).join('');
  const meta = v.meta && fase != 'memoriza' && fase != 'fin' ? `<div class="meta"><span>Meta</span><b>${v.meta}</b><span>${fase == 'cierre' ? v.hechas.length + ' de ' + v.sol.length + ' encontradas' : v.faltan == 1 ? 'Queda 1' : 'Quedan ' + v.faltan}${v.hechas.length ? ': ya van ' + v.hechas.map(letras).join(', ') : ''}</span></div>` : '';
  const marc = v.js.length > 1 ? `<ul class="marca">${[...v.js].sort((a, b) => OCULTA ? 0 : b.pts - a.pts).map(j => `<li class="${j.id == yo?.id ? 'soy' : ''} ${v.quien?.id == j.id ? 'turno' : ''} ${j.vivo ? '' : 'ya'}">${esc(j.nombre)} ${OCULTA ? '' : `<b>${j.pts}</b>`}</li>`).join('')}</ul>` : '';
  if (fase == 'fin') return { guia: 'Fin del juego.', cuerpo: v.js.length > 1 ? `<h2>Quedaron así</h2>${podio(v.js, yo?.id, j => j.vivo ? '' : `<span>Fuera en el panal ${j.salio}</span>`)}${pan}` : `<h2>Hiciste ${v.js[0].pts} ${Math.abs(v.js[0].pts) == 1 ? 'punto' : 'puntos'}</h2>${L.rec ? `<p class="lee">${L.rec}</p>` : ''}${pan}` };
  const guia = fase == 'memoriza' ? `Memoricen los números. Panal ${v.tab} de ${v.de}.` : fase == 'busca' ? `Busca ${v.chico ? 'dos celdas que se toquen y' : 'tres celdas seguidas en línea recta que'} sumen <b>${v.meta}</b>.` : fase == 'responde' ? (mio ? `Toca tus ${v.chico ? 'dos' : 'tres'} celdas.` : `<b>${esc(v.quien.nombre)}</b> dice que la tiene…`) : fase == 'juicio' ? `<b>${esc(r.nombre)}</b>: ${r.bien ? `¡sí! ${r.nums.join(' + ')} = ${v.meta}` : r.ya ? 'esa ya había salido' : r.vacia ? 'se acabó el tiempo. Pierde 1' : !r.linea ? letras(r.l) + (v.chico ? ' no se tocan. Pierde 1' : ' no está en línea. Pierde 1') : letras(r.l) + ' no suma ' + v.meta + '. Pierde 1'}.` : vio.length ? `Faltaron: <b>${vio.map(letras).join(', ')}</b>.` : '¡Encontraron todas!';
  const pie = !yo?.vivo ? '' : fase == 'memoriza' ? bt(yo.listo ? 'Esperando a los demás…' : 'Ya me los sé', { t: 'listo' }, 'grande', yo.listo) : fase == 'busca' ? bt(yo.castigo ? 'Espera a que alguien más intente' : '¡La tengo!', { t: 'zumba' }, 'grande zumba', yo.castigo) : fase == 'cierre' ? bt(yo.listo ? 'Esperando a los demás…' : 'Seguir', { t: 'listo' }, 'grande', yo.listo) : '';
  return { guia: v.js.length > 1 ? guia : guia.replace('Memoricen', 'Memoriza').replace('Encontraron', 'Encontraste').replace('¡Encontraste', '¡Encontraste'), cuerpo: tv ? `<div class="dos">${pan}<div>${meta}${fase == 'cierre' ? seFue(v) : ''}${marc}</div></div>` : (fase == 'cierre' ? seFue(v) : '') + meta + pan + marc, pie };
};
/* ---------- Aterrizaje ---------- */
const MUNDOS = ['cepa', 'aterriza', 'panal', 'fauna', 'veinte', 'eco', 'turbo', 'boveda'];
V.aterriza = (v, tv, fase) => {
  const yo = v.yo, ver = fase == 'llegada', ult = v.ronda == v.de;
  if (fase == 'fin') return finales(v);
  const en = i => ver ? v.js.filter(j => j.va === i) : [], orbita = ver ? v.js.filter(j => j.vivo && j.va == null || !j.vivo && j.salio == v.ronda && j.va == null) : [];
  const mundo = (p, i) => { const l = en(i), c = `<i class="bola">${ARTE.j[MUNDOS[i % 8]]}</i><b>${p}</b>${i == v.bono ? '<small class="extra">+3</small>' : ''}${l.length ? `<span class="quien ${l.length > 1 ? 'choque' : ''}">${l.length > 1 ? '<em>¡Choque!</em>' : ''}${l.map(j => esc(j.nombre)).join(', ')}</span>` : ''}`, cl = `mundo ${yo?.va === i ? 'sel' : ''} ${l.length == 1 ? 'bien' : l.length ? 'mal' : ver ? 'solo' : ''}`; return fase == 'elige' && yo?.vivo && yo.va == null ? bt(c, { t: 'planeta', i }, cl) : `<div class="${cl}">${c}</div>`; };
  const mapa = `<div class="mapa">${v.mapa.map(mundo).join('')}</div>`, m = marcador(v.js, yo?.id, j => ver && j.gano ? `<em>+${j.gano}</em>` : ''), cab = `<p class="mias">Ronda <b>${v.ronda}</b> de ${v.de}${ult ? '. <b>Todo vale el doble</b>' : v.bono >= 0 ? '. Hay un planeta con combustible extra' : ''}</p>`;
  const mio = yo && v.js.find(j => j.id == yo.id);
  const guia = fase == 'elige' ? (!yo || tv ? 'Elijan un planeta en secreto. Si coinciden, chocan.' : !yo.vivo ? 'Quedaste fuera. Puedes seguir mirando.' : yo.va == null ? 'Toca un planeta. Si alguien más lo elige, chocan.' : `Vas al planeta de <b>${v.mapa[yo.va]}</b>. ${espera(v.js)}.`) : mio?.vivo || mio?.salio == v.ronda ? (mio.gano ? `¡Aterrizaste! Ganas <b>${mio.gano}</b>.` : mio.va == null ? 'No elegiste planeta y te quedaste en órbita.' : 'Chocaste. Esta ronda no ganas puntos.') : 'Así aterrizaron todos.';
  return { guia, cuerpo: cab + seFue(ver ? v : {}) + mapa + (orbita.length ? nota('En órbita: ' + esc(lista(orbita.map(j => j.nombre)))) : '') + (tv && !ver ? nota(espera(v.js.filter(j => j.vivo))) : '') + m };
};
/* ---------- Eco ---------- */
const LUZ = [['#ff3d4f', '◆', 'roja'], ['#3f8cff', '●', 'azul'], ['#2fd07a', '▲', 'verde'], ['#ffd23f', '■', 'amarilla'], ['#ff7ac0', '★', 'rosa'], ['#f4f7ff', '⬟', 'blanca']];
V.eco = (v, tv, fase) => {
  const yo = v.yo, solo = v.js.length == 1, juega = yo?.vivo && fase == 'repite' && !yo.listo; L.e ??= [];
  if (fase == 'fin') return finales(v, `Repetiste ${v.js[0].pts} ${v.js[0].pts == 1 ? 'señal' : 'señales'}`);
  const pads = `<div class="pads n${v.luces}">${LUZ.slice(0, v.luces).map(([c, s, n], i) => juega ? `<button class="pad" style="--c:${c}" data-k="${i}" aria-label="Luz ${n}" data-a='{"l":"pad","v":${i}}'>${s}</button>` : `<div class="pad ${fase == 'senal' ? '' : 'quieta'}" style="--c:${c}" data-k="${i}">${s}</div>`).join('')}</div>`;
  const puntos = `<div class="llevas">${[...Array(v.largo)].map((_, i) => { const k = fase == 'cierre' ? (v.reves ? [...v.sec].reverse() : v.sec)[i] : juega ? L.e[i] : null; return `<i ${k != null ? `style="--c:${LUZ[k][0]}" class="si"` : ''}>${k != null ? LUZ[k][1] : ''}</i>`; }).join('')}</div>`;
  const cab = `<p class="mias">Señal <b>${v.ronda}</b>${v.de ? ` de ${v.de}` : ''}, de ${v.largo} luces${yo && v.vidas ? escudos(yo.vidas) : ''}</p>`, rev = v.reves ? '<p class="reves">Al revés</p>' : '';
  const m = solo ? '' : marcador(v.js, yo?.id, j => (v.vidas && j.vivo ? escudos(j.vidas) : '') + (fase == 'cierre' && j.r != null ? `<em class="${j.r ? '' : 'mal'}">${j.r ? '✓' : '✗'}</em>` : fase == 'repite' && j.listo ? '<em>listo</em>' : ''));
  const guia = fase == 'senal' ? (v.reves ? 'Mira bien: esta se repite <b>al revés</b>.' : 'Mira el orden de las luces.') : fase == 'repite' ? (tv || !yo ? `Repitan la señal en su celular${v.reves ? ', <b>al revés</b>' : ''}.` : !yo.vivo ? 'Quedaste fuera. Puedes seguir mirando.' : yo.listo ? 'Listo. Falta que terminen los demás.' : v.reves ? 'Repítela <b>al revés</b>: empieza por la última luz.' : 'Repite la señal en el mismo orden.') : yo?.vivo || yo?.r === false ? (yo.r ? '¡Bien! La señal era esa.' : 'No era así. Esta era la señal:') : 'Esta era la señal:';
  return { guia, cuerpo: cab + seFue(fase == 'cierre' ? v : {}) + rev + (fase == 'senal' ? '' : puntos) + (tv && fase == 'repite' ? nota(espera(v.js.filter(j => j.vivo))) : pads) + m };
};
/* ---------- Hiperreflejos ---------- */
V.turbo = (v, tv, fase) => {
  const yo = v.yo; if (fase == 'fin') return finales(v);
  const m = marcador(v.js, yo?.id, j => (v.elim && j.vivo ? escudos(j.vidas) : '') + (fase == 'cierre' && j.gano ? `<em class="${j.gano > 0 ? '' : 'mal'}">${j.gano > 0 ? '+' : '−'}${Math.abs(j.gano)}</em>` : '')), cab = `<p class="mias">Reto <b>${v.ronda}</b>${v.de ? ` de ${v.de}` : ''}${yo && v.elim && yo.vivo ? escudos(yo.vidas) : ''}</p>`;
  if (fase == 'listos') return { guia: yo && !yo.vivo ? 'Quedaste fuera. Puedes seguir mirando.' : 'Prepárate. La orden sale en cualquier momento.', cuerpo: cab + `<div class="listos"><i>${ARTE.j.turbo}</i><b>Atención…</b></div>` + m };
  const abre = fase == 'orden' && yo?.vivo && yo.i == null && L.ya == null; if (fase == 'orden') L.t0 ??= performance.now();
  const op = v.o.op.map((o, i) => { const cl = `tecla ${o.c && !/¡/.test(o.t) ? 'tinta' : ''} ${(yo?.i ?? L.ya) === i ? 'sel' : ''} ${fase == 'cierre' ? v.o.bien == i ? 'bien' : 'no' : ''}`, st = o.c ? ` style="--c:${o.c}"` : ''; return abre ? `<button class="${cl}"${st} data-a='{"l":"reflejo","i":${i}}'>${o.t}</button>` : `<div class="${cl}"${st}>${o.t}</div>`; }).join('');
  const l = v.js.filter(j => j.gano > 0 && j.ms).sort((a, b) => a.ms - b.ms), pri = l[0], mal = v.js.filter(j => j.gano < 0), tarde = v.js.find(j => j.id == v.tarde);
  const guia = fase == 'orden' ? (yo && !yo.vivo ? 'Quedaste fuera. Puedes seguir mirando.' : yo && (yo.i != null || L.ya != null) ? 'Listo. A ver quién más.' : '¡Ya!') : (pri ? `<b>${esc(pri.nombre)}</b> fue más rápido: ${(pri.ms / 1000).toFixed(2)} segundos.` : v.o.bien < 0 ? (mal.length ? `Cayó en la trampa: <b>${esc(lista(mal.map(j => j.nombre)))}</b>.` : 'Nadie cayó en la trampa.') : 'Nadie acertó.') + (tarde && v.elim ? ` <b>${esc(tarde.nombre)}</b> llegó al último y pierde un escudo.` : '');
  return { guia, cuerpo: cab + seFue(fase == 'cierre' ? v : {}) + `<p class="orden ${v.o.txt.startsWith('NO') ? 'quieto' : ''}">${v.o.txt}</p><div class="teclas ${v.o.op.length > 4 ? 'nueve' : ''}">${op}</div>` + m };
};
/* ---------- La Bóveda ---------- */
V.boveda = (v, tv, fase) => {
  const yo = v.yo, q = v.q; if (fase == 'fin') return finales(v, `Hiciste ${v.js[0].pts} puntos`);
  const m = marcador(v.js, yo?.id, j => fase == 'solucion' && j.gano ? `<em class="${j.gano > 0 ? '' : 'mal'}">${j.gano > 0 ? '+' : '−'}${Math.abs(j.gano)}</em>` : fase == 'problema' && j.ok ? `<em>${j.ok}.º</em>` : '');
  const caso = `<div class="caso"><small>Problema ${v.ronda} de ${v.de}</small><h2>${q.titulo}</h2><p class="lee">${q.texto}</p>${q.pistas.length ? `<ul class="pistas ${q.pistas[0].t ? '' : 'serie'}">${q.pistas.map(p => `<li><b>${p.k}</b>${p.t ? `<span>${p.t}</span>` : ''}</li>`).join('')}</ul>` : ''}${q.pregunta && (tv || fase == 'solucion' || !yo?.vivo || yo.ok) ? `<p class="pregunta">${q.pregunta}</p>` : ''}</div>`;
  if (fase == 'solucion') return { guia: yo?.ok ? '¡La abriste!' : yo?.vivo ? 'Esta se quedó cerrada.' : 'Así se resolvía.', cuerpo: `<div class="abierta"><span>Respuesta</span><b>${q.resp}</b><p>${q.porque}</p></div>${seFue(v)}${tv ? `<div class="dos">${caso}<div>${m}</div></div>` : m + caso}`, pie: yo ? bt(yo.listo ? 'Esperando a los demás…' : v.ronda < v.de ? 'Siguiente problema' : 'Ver el final', { t: 'listo' }, 'grande', yo.listo) : '' };
  const puede = yo?.vivo && !yo.ok, val = L.clave || '', no = yo?.traba > 0, lleno = q.op ? L.clave != null : val.length >= (q.num || 1);
  const pie = !puede ? '' : no ? `<p class="trabado">Teclado bloqueado: <b>${yo.traba}</b></p>` : `${q.pregunta ? `<p class="pregunta">${q.pregunta}</p>` : ''}${q.op ? `<div class="opciones">${q.op.map(o => bt(o, { l: 'opta', v: o }, L.clave == o ? 'on' : 'suave')).join('')}</div>` : `<div class="teclado">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => bt(n, { l: 'digito', v: n }, 'suave')).join('')}</div>`}<div class="fila">${q.op ? '' : bt('Borrar', { l: 'digito', v: -1 }, 'suave', !val) + `<output class="visor">${val || '…'}</output>`}${bt('Abrir', { l: 'abrir' }, 'grande', !lleno)}</div>`;
  const guia = tv || !yo ? 'Resuelvan en su celular. Quien abre primero gana más.' : !yo.vivo ? 'Quedaste fuera. Puedes intentar resolverlo en tu cabeza.' : yo.ok ? `La abriste en ${yo.ok}.º lugar. No digas la respuesta.` : no ? 'Esa no era. Vuelve a leer las pistas.' : 'Piensa antes de tocar: si fallas pierdes un punto.';
  return { guia, cuerpo: tv ? `<div class="dos">${caso}<div>${m}</div></div>` : caso + m, pie };
};

/* ---------- Punto Medio ---------- */
V.medio = (v, tv, fase) => {
  const yo = v.yo, ver = fase == 'llegada'; if (fase == 'fin') return finales(v);
  const cab = `<p class="mias">Ronda <b>${v.ronda}</b> de ${v.de}${v.ronda == v.de ? '. <b>Todo vale el doble</b>' : ''}</p>`, m = marcador(v.js, yo?.id, j => ver && j.gano ? `<em>+${j.gano}</em>` : ''), mio = yo && v.js.find(j => j.id == yo.id);
  if (!ver) {
    const abre = yo?.vivo && yo.va == null, pie = abre ? bt(L.va ? `Elegir el ${L.va}` : 'Toca un número', { t: 'numero', n: L.va }, 'grande', !L.va) : '';
    return { guia: !yo || tv ? 'Cada quien elige un número en secreto. Gana el que quede en medio.' : !yo.vivo ? 'Quedaste fuera. Puedes seguir mirando.' : abre ? 'Elige un número. Gana el de en medio, y los repetidos se cancelan.' : `Elegiste el <b>${yo.va}</b>. ${espera(v.js)}.`, cuerpo: cab + (abre ? `<div class="numeros">${[...Array(v.tope)].map((_, i) => bt(i + 1, { l: 'elegir', v: i + 1 }, L.va == i + 1 ? 'on' : 'suave')).join('')}</div>` : `<div class="listos medio"><i>${ARTE.j.medio}</i></div>${nota(espera(v.js))}`) + m, pie };
  }
  const l = v.js.filter(j => j.va != null).sort((a, b) => a.va - b.va), max = Math.max(...l.map(j => j.gano)), no = v.js.filter(j => j.va == null && (j.vivo || j.salio == v.ronda));
  const grupos = []; for (const j of l) { const g = grupos.at(-1); if (g && g.n == j.va) g.l.push(j); else grupos.push({ n: j.va, l: [j] }); }
  const fila = `<ol class="hilera">${grupos.map((g, i) => { const a = g.l[0]; return `<li class="${a.rep ? 'rep' : a.gano == max && max ? 'enmedio' : a.gano ? 'junto' : ''}" style="--i:${i}"><b>${g.n}</b><span>${g.l.map(j => esc(j.nombre)).join(', ')}</span><em>${a.rep ? 'Se cancelan' : a.gano ? '+' + a.gano : ''}</em></li>`; }).join('')}</ol>`;
  return { guia: !mio || mio.va == null ? (max > 0 ? 'Estos son los números, de menor a mayor.' : 'Nadie quedó en medio.') : mio.rep ? 'Alguien más eligió tu número: se cancelan.' : mio.gano == max ? `¡Quedaste en medio! Ganas <b>${mio.gano}</b>.` : mio.gano ? `Quedaste junto al de en medio. Ganas <b>${mio.gano}</b>.` : 'Quedaste lejos del centro.', cuerpo: cab + seFue(v) + fila + (no.length ? nota('No eligieron: ' + esc(lista(no.map(j => j.nombre)))) : '') + m };
};
/* ---------- Mina Estelar ---------- */
V.mina = (v, tv, fase) => {
  const yo = v.yo; if (fase == 'fin') return finales(v);
  const P = JUEGOS.mina.PELIGRO, u = v.camino.at(-1), cae = v.motivo == 'derrumbe', den = v.js.filter(j => j.den), van = v.camino.filter(c => c.p != null);
  const casilla = (c, i) => `<li class="${c.n ? 'cris' : 'pel'} ${i == v.camino.length - 1 ? 'ult' : ''} ${cae && c.p != null && c.p == u.p ? 'mal' : ''}"><i>${c.n ? ARTE.cristal : ARTE.peligro[c.p]}</i>${c.n ? `<b>${c.n}</b>` : ''}</li>`;
  const cab = `<p class="mias">Mina <b>${v.ronda}</b> de ${v.de}, paso ${v.paso}</p>`, camino = `<ul class="camino">${v.camino.map(casilla).join('')}</ul>`;
  const carta = `<div class="hallazgo ${u.n ? '' : 'pel'} ${cae ? 'cae' : ''}"><i>${u.n ? ARTE.cristal : ARTE.peligro[u.p]}</i><div><h2>${u.n ? `${u.n} cristales` : P[u.p]}</h2><p>${u.n ? `${v.cada} para cada quien` : cae ? 'Salió por segunda vez: ¡derrumbe!' : 'Es un aviso. Si sale otra vez, se derrumba.'}</p></div></div>`;
  const avisos = van.length && !cae ? `<div class="avisos"><span>${van.length == 1 ? 'Un peligro ya avisó' : van.length + ' peligros ya avisaron'}</span>${van.map(c => `<i>${ARTE.peligro[c.p]}</i>`).join('')}</div>` : '';
  const bolsa = yo?.vivo && (yo.den || fase == 'cierre') && fase != 'cierre' ? `<div class="bolsa"><div><span>Traes contigo</span><b>${yo.bolsa}</b></div><div><span>Guardados</span><b>${OCULTA ? '?' : yo.pts}</b></div><div><span>En el camino</span><b>${v.resto}</b></div></div>` : '';
  const m = marcador(v.js, yo?.id, j => (j.den ? `<i class="mini-i" title="En la mina">${ARTE.cristal}</i>` : '') + (fase == 'cierre' && j.gano ? `<em>+${j.gano}</em>` : ''));
  const puede = fase == 'cava' && yo?.den && yo.va == null;
  const guia = fase == 'cava' ? (!yo || tv ? `Siguen adentro: ${esc(lista(den.map(j => j.nombre)))}.` : !yo.vivo ? 'Quedaste fuera. Puedes seguir mirando.' : !yo.den ? `Ya estás en la nave con tus cristales. Adentro ${den.length == 1 ? 'queda' : 'quedan'} ${den.length}.` : yo.va == null ? '¿Sigues adentro o vuelves a la nave?' : `${yo.va ? 'Sigues adentro' : 'Vas de regreso'}. ${espera(v.js)}.`) : fase == 'salen' ? `<b>${esc(lista(v.salen))}</b> ${v.salen.length > 1 ? 'vuelven' : 'vuelve'} a la nave${v.extra ? ` con ${v.extra} ${v.extra == 1 ? 'cristal' : 'cristales'} extra${v.salen.length > 1 ? ' cada quien' : ''}` : ''}.` : cae ? (yo?.vivo && !yo.gano && yo.perdio ? `Derrumbe. Perdiste los <b>${yo.perdio}</b> que traías.` : yo?.gano ? `Derrumbe, pero tú ya habías guardado <b>${yo.gano}</b>.` : '¡Se derrumbó la mina!') : 'Todos volvieron a la nave.';
  return { guia, cuerpo: tv ? `<div class="dos"><div>${cab}${carta}${avisos}</div><div>${seFue(fase == 'cierre' ? v : {})}${camino}${m}${fase == 'cava' ? nota(espera(v.js)) : ''}</div></div>` : cab + seFue(fase == 'cierre' ? v : {}) + (fase == 'cierre' && !cae ? '' : carta) + bolsa + avisos + camino + m, pie: puede && !tv ? bt('Volver a la nave', { t: 'mina', v: 0 }, 'suave volver') + bt('Seguir adentro', { t: 'mina', v: 1 }, 'grande') : '' };
};
/* ---------- Aduana ---------- */
V.aduana = (v, tv, fase) => {
  const yo = v.yo; if (fase == 'fin') return finales(v);
  const cap = v.js.find(j => j.id == v.cap), nom = esc(cap.nombre), ver = fase == 'revela', l = v.js.filter(j => j != cap && j.va != null), bot = cap.bot;
  const cab = `<p class="mias">${v.de > 1 ? `Vuelta <b>${v.vuelta}</b> de ${v.de}. ` : ''}${v.faltan ? `Después ${v.faltan == 1 ? 'falta 1 capitán' : `faltan ${v.faltan} capitanes`}` : v.vuelta == v.de ? 'Es la última nave' : 'Última nave de esta vuelta'}</p>`;
  const m = marcador(v.js, yo?.id, j => ver && j.gano ? `<em>+${j.gano}</em>` : ''), dice = `<div class="dice"><i>${ARTE.nave}</i><div><span>${yo?.cap ? 'Tú dices' : `${nom} dice`}</span><p>«Solo llevo ${v.legal}»</p></div></div>`;
  if (fase == 'carga') return yo?.cap && !tv ? { guia: 'Te toca ser capitán. Elige tu carga sin que nadie vea.', cuerpo: cab + `<div class="cargas">${bt(`<i>${ARTE.caja}</i><b>Carga legal</b><span>Llevas ${v.legal}.</span><small>1 punto por cada persona que te revise</small>`, { t: 'carga', v: 0 }, 'legal')}${bt(`<i>${ARTE.foto('a0')}</i><b>Contrabando</b><span>Escondes ${v.ilegal}.</span><small>2 puntos por cada persona que te deje pasar</small>`, { t: 'carga', v: 1 }, 'ilegal')}</div>` + nota('Elijas lo que elijas, vas a decir que tu carga es legal.') } : { guia: `<b>${nom}</b> es capitán y está cargando su nave.`, cuerpo: cab + `<div class="listos medio"><i>${ARTE.j.aduana}</i><b>Cargando…</b></div>` + m };
  if (fase == 'pregunta') {
    const puede = yo?.vivo && !yo.cap && yo.va == null && !tv;
    return { guia: yo?.cap && !tv ? 'Convéncelos. Contesta todo lo que te pregunten.' : !yo || tv ? (bot ? `¿Le creen a <b>${nom}</b>?` : `Háganle preguntas a <b>${nom}</b> y decidan en su celular.`) : !yo.vivo ? 'Quedaste fuera. Puedes seguir mirando.' : yo.va == null ? (bot ? `¿Le crees a <b>${nom}</b>?` : `Pregúntale a <b>${nom}</b> lo que quieras y decide.`) : `${yo.va ? 'Vas a revisar la nave' : 'La dejas pasar'}. ${espera(v.js)}.`,
      cuerpo: cab + dice + (yo?.cap && !tv ? `<div class="mialma ${v.contra ? 'ilegal' : 'legal'}"><i>${v.contra ? ARTE.foto('a0') : ARTE.caja}</i><p>${v.contra ? `Pero escondes <b>${v.ilegal}</b>. Que no se den cuenta.` : 'Y es <b>verdad</b>. Haz que sospechen para que te revisen.'}</p></div>` : '') + (puede ? '' : nota(espera(v.js))) + m, pie: puede ? bt('Dejar pasar', { t: 'juzga', v: 0 }, 'pasa grande') + bt('Revisar la nave', { t: 'juzga', v: 1 }, 'revisa grande') : '' };
  }
  const mio = yo && v.js.find(j => j.id == yo.id), col = (t, x) => { const q = l.filter(j => !!j.va == x); return `<div class="voto ${x == v.contra ? 'si' : 'no'}"><h3>${t}</h3><p>${q.length ? esc(lista(q.map(j => j.nombre))) : 'Nadie'}</p></div>`; };
  return { guia: yo?.cap ? (mio.gano ? `Engañaste a ${mio.gano / (v.contra ? 2 : 1)}. Ganas <b>${mio.gano}</b>.` : 'Nadie cayó. Esta vez no ganas puntos.') : mio?.va != null ? (mio.bien ? '¡Le atinaste! Ganas <b>1</b>.' : `<b>${nom}</b> te engañó.`) : v.contra ? `<b>${nom}</b> mentía.` : `<b>${nom}</b> decía la verdad.`, cuerpo: cab + seFue(v) + `<div class="revelado ${v.contra ? 'ilegal' : 'legal'}"><i>${v.contra ? ARTE.foto('a0') : ARTE.caja}</i><div><h2>${v.contra ? '¡Contrabando!' : 'Carga legal'}</h2><p>${v.contra ? `${nom} escondía ${v.ilegal}.` : `De verdad eran ${v.legal}.`.replace('eran un ', 'era un ').replace('eran agua', 'era agua').replace('eran pan', 'era pan').replace('eran champú', 'era champú')}</p></div></div><div class="votos">${col('La dejaron pasar', false)}${col('La revisaron', true)}</div>` + m };
};
/* ---------- Apagón ---------- */
V.apagon = (v, tv, fase) => {
  const yo = v.yo, solo = v.js.length == 1; if (fase == 'fin') return finales(v, `Hiciste ${v.js[0].pts} puntos`);
  const cab = `<p class="mias">Apagón <b>${v.ronda}</b>${v.de ? ` de ${v.de}` : ''}${yo && v.vidas ? escudos(yo.vidas) : ''}</p>`, m = solo ? '' : marcador(v.js, yo?.id, j => (v.vidas && j.vivo ? escudos(j.vidas) : '') + (fase == 'cierre' && j.gano ? `<em>+${j.gano}</em>` : fase == 'busca' && j.listo ? '<em>listo</em>' : ''));
  const toca = fase == 'busca' && yo?.vivo && yo.va == null && L.ya == null && !tv; if (fase == 'busca') L.t0 ??= performance.now();
  const cosa = (c, i) => { const s = v.sol?.includes(i), cl = `cosa ${fase == 'cierre' ? s ? 'bien' : yo?.va === i ? 'mal' : 'no' : (yo?.va ?? L.ya) === i && fase == 'busca' ? 'sel' : ''}`, d = `<i>${ARTE.cosas[c]}</i>${s && !v.cruce ? `<small><span>antes</span>${ARTE.cosas[v.antes[i]]}</small>` : ''}`; return toca ? `<button class="${cl}" aria-label="Cosa ${i + 1}" data-a='{"l":"cosa","i":${i}}'>${d}</button>` : `<div class="${cl}">${d}</div>`; };
  const sala = `<div class="cuarto n${v.n} ${fase}">${v.cosas ? v.cosas.map(cosa).join('') : [...Array(v.n)].map(() => '<div class="cosa"></div>').join('')}${fase == 'oscuro' ? '<b>Se fue la luz…</b>' : ''}</div>`;
  const guia = fase == 'mira' ? (yo && !yo.vivo ? 'Quedaste fuera. Puedes seguir mirando.' : 'Memoriza las cosas y su lugar.') : fase == 'oscuro' ? 'No te muevas…' : fase == 'busca' ? (!yo || tv ? 'Algo cambió. Tóquenlo en su celular.' : !yo.vivo ? 'Quedaste fuera. Puedes buscarlo con la vista.' : toca ? 'Algo cambió. ¡Tócalo!' : 'Listo. Falta que terminen los demás.') : (yo?.gano ? `¡Lo encontraste! Ganas <b>${yo.gano}</b>. ` : yo?.vivo || yo?.va != null ? 'No era esa. ' : '') + (v.cruce ? 'Estas dos cambiaron de lugar.' : 'Esto fue lo que cambió.');
  return { guia, cuerpo: tv ? `<div class="dos">${sala}<div>${cab}${seFue(fase == 'cierre' ? v : {})}${m}</div></div>` : cab + seFue(fase == 'cierre' ? v : {}) + sala + m };
};
