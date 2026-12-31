// El control de cada jugador. Solo pide acciones: la partida vive en el aparato que abrió la sala.
window.ESCEL=/^#(sala=|entrar)/i.test(location.hash)&&typeof mqtt!='undefined';
if(window.ESCEL){
const $=s=>document.querySelector(s),app=$('#app'),hoja=$('#hoja');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]),pl=(n,a,b)=>n+' '+(n==1?a:b);
const local={get(k){try{return JSON.parse(localStorage.getItem('isla2-'+k))}catch{return null}},set(k,v){try{localStorage.setItem('isla2-'+k,JSON.stringify(v))}catch{}}};
let yo=local.get('yo');if(!yo){yo='c'+[...crypto.getRandomValues(new Uint32Array(3))].map(x=>x.toString(36)).join('');local.set('yo',yo)}
let sala=RED.limpia(location.hash.match(/^#sala=(\w+)/i)?.[1]||local.get('celsala')||''),red=null,en=false,L=null,v=null,ultimo=0,desfase=0,error='',pide=false,tapado=false,tiroYa=0,rueda=false,turnoYa=null,eventoYa=0,espera=0,puesto={};
const son=(n,o)=>{try{SON.fx(n,o)}catch{}},vibra=p=>{try{navigator.vibrate?.(p)}catch{}};
let avT;const aviso=t=>{const a=$('#aviso');a.textContent=t;a.classList.add('si');clearTimeout(avT);avT=setTimeout(()=>a.classList.remove('si'),3200)};
const ficha=c=>`<i class="ficha" style="--c:${COL[c]}"></i>`,nom=k=>MODOS[k][v.nav?'nav':'base'],arte=k=>`img/${k}-${v.nav?'nav':'base'}.webp`;
const PIP=[,[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]],cara=n=>`<svg viewBox="0 0 60 60" aria-hidden="true">${PIP[n].map(k=>`<circle cx="${15+k%3*15}" cy="${15+(k/3|0)*15}" r="5.6"/>`).join('')}</svg>`;
const manda=m=>red?.manda?.('casa',{...m,de:yo}),acc=(a,x)=>{manda({k:'acc',a,v:x});espera=Date.now()};

async function conecta(){if(red||!RED.vale(sala))return;red={};local.set('celsala',sala);if(location.hash.toUpperCase()!='#SALA='+sala)history.replaceState(null,'','#sala='+sala);
 const c=sala;red=await RED.abre(sala,false,yo,llega,x=>{en=x;if(x)manda({k:'hola'});pinta()});manda({k:'hola'});if(c!=sala)red.cierra()}
function llega(m){ultimo=Date.now();
 if(m.k=='v'){pide=false;error='';const antes=v;v=m.v;L=null;desfase=Date.now()-v.reloj;espera=0;novedades(antes);pinta()}
 else if(m.k=='l'){v=null;L=m;pinta()}
 else if(m.k=='av'){espera=0;ya='';pinta();aviso(String(m.t||''))}
 else if(m.k=='no'){pide=false;error=m.t;pinta()}
 else if(m.k=='fin'){v=null;L=null;error='Cerraron la sala.';sala='';local.set('celsala',null);red.cierra();red=null;hoja.open&&hoja.close();pinta()}}
function novedades(a){
 if(v.vista=='juego'){
  if(v.tiro&&v.tiro.id!=tiroYa){const nuevo=tiroYa||a;tiroYa=v.tiro.id;if(nuevo&&v.tiro.a&&Date.now()-desfase-v.tiro.id<6000){rueda=true;if(v.ac==v.yo)son('dados');setTimeout(()=>{rueda=false;pinta()},1000)}}
  const t=v.ronda+'-'+v.turno+'-'+!!v.seg;if(t!=turnoYa){turnoYa=t;if(v.ac==v.yo){hoja.open&&hoja.close();scrollTo({top:0,behavior:'smooth'});vibra([90,60,160]);son(v.nav?'campana':'cuerno',{v:.9});tapado=false}}
  if(v.esc&&v.esc.id!=eventoYa){eventoYa=v.esc.id;const s=v.esc.l.at(-1);if(v.ac!=v.yo)vibra(50);if(!s)return}
 }else if(a?.vista=='juego'&&v.vista=='fin'){vibra([80,50,80,50,220]);son(v.gana==v.yo?'cofre':'tambores');hoja.open&&hoja.close()}
 if(v.vista=='listos'&&a?.vista!='listos'){vibra(120);son('papel');puesto={}}}

/* ---------- acciones ---------- */
const A={
 unir(){const c=RED.limpia($('#cod').value);if(!RED.vale(c)){error='El código son 6 letras.';return pinta()}error='';sala=c;conecta();pinta()},
 tele(){const c=RED.limpia($('#cod').value);if(!RED.vale(c)){error='Escribe primero el código de 6 letras.';return pinta()}location.hash='tele='+c;location.reload()},
 entra(){const n=$('#nombre').value.trim();if(!n){error='Escribe tu nombre.';return pinta()}local.set('nombre',n);error='';pide=true;manda({k:'entra',n});pinta()},
 lugar(i){error='';pide=true;manda({k:'entra',n:'',lu:+i});pinta()},
 otra(){red?.cierra?.();red=null;en=false;L=null;v=null;sala='';error='';local.set('celsala',null);history.replaceState(null,'','#entrar');pinta()},
 salir(){hoja.close();manda({k:'sal'});setTimeout(A.otra,250)},
 inicio(){local.set('celsala',null);location.hash='inicio';location.reload()},
 color(c){acc('color',c);son('toque')},elige(k){acc('elige',+k);son('papel')},
 tirar(){acc('tirar');b('tirar')},fisico(n){hoja.open&&hoja.close();acc('fisico',+n)},pasar(){acc('pasar');son('toque')},
 suma(x){acc('suma',isNaN(+x)?x:+x);if(x!='-1')son('monedas',{v:.8})},
 cobra(k){const m=v.mis[k];abre(`<h2>¿Ya lo cumpliste?</h2><p class="grande">${esc(m[0])}</p><p class="nota">Enséñalo en la mesa. Ganas ${pl(m[1],'punto','puntos')} y 1 recurso a tu elección, y todos lo verán.</p><button class="gran solo" data-a="cobrasi" data-v="${k}">Sí, cobrar</button>`)},
 cobrasi(k){hoja.close();acc('cobra',+k)},
 tapa(){tapado=!tapado;pinta()},
 atacar(){abre(`<div class="ataque"><img src="img/${v.nav?'kraken':'dragon'}.webp" alt=""><h2>Atacar ${v.nav?'al kraken':'al dragón'}</h2><p>Le quedan ${v.be.hp} de ${v.be.max}. Cada carta que pagas es un dado, y con 4, 5 o 6 aciertas.</p><label class="palanca"><input type="checkbox" id="gratis"><span>Tengo una pieza tocando ${esc(v.be.donde)}: +1 dado gratis</span></label><div class="cartas-n">${[1,2,3].map(n=>`<button data-a="golpe" data-v="${n}"><b>${n}</b>${n==1?'carta':'cartas'}</button>`).join('')}</div></div>`)},
 golpe(n){const g=$('#gratis').checked;hoja.close();acc('golpe',{n:+n,g})},
 cavar(){abre(`<h2>¿Dónde excavas?</h2><p>Paga 1 carta y toca una loseta donde tengas una pieza. Las oscuras ya están descartadas.</p><div class="mapa-c cavando">${dibujaMapa(v.mapa,{giro:esNav(v.mapa.tipo)?0:1,id:'c'})}</div><div id="elegida"></div>`);const si=new Set(v.te.si);hoja.querySelectorAll('.lo').forEach(e=>e.classList.toggle('fuera',!si.has(+e.dataset.l)));marca()},
 cava(i){if(v.te.hoyos[i]!=null)return aviso('Ahí ya excavaron. Elige otra.');hoja.querySelectorAll('.lo').forEach(e=>e.classList.toggle('brilla',e.dataset.l==i));const h=v.mapa.h[i];$('#elegida').innerHTML=`<button class="gran solo" data-a="cavasi" data-v="${i}">Excavar en ${TER[h.t][1]} ${h.n||''}</button>`;son('toque')},
 cavasi(i){hoja.close();acc('cava',+i);son('pala')},
 gana(){acc('gana')},sigue(){acc('sigue')},
 reglas(k){abre(`<h2>${nom(k)}</h2><video class="video" controls playsinline preload="none" poster="video/${k}-${v.nav?'nav':'base'}.jpg" src="video/${k}-${v.nav?'nav':'base'}.mp4"></video><ol class="pasos">${MODOS[k].pasos(v.nav).map(([t,d])=>`<li><b>${t}</b><p>${d}</p></li>`).join('')}</ol>`)},
 menu(){abre(`<h2>${ficha(v.jug[v.yo].c)}${esc(v.jug[v.yo].n)}</h2><div class="lista">${v.modos.map(k=>`<button data-a="reglas" data-v="${k}">Reglas: ${nom(k)}</button>`).join('')}<button data-a="sonido">Sonido de este celular: ${SON.nivel()?'encendido':'apagado'}</button><button data-a="salir">Salir de la partida en este celular</button></div>`)},
 sonido(){SON.nivel(SON.nivel()?0:1);local.set('celson',SON.nivel());A.menu()},
 cerrar(){hoja.close()}
};
const b=a=>{const e=$(`[data-a="${a}"]`);if(e)e.disabled=true};
function marca(){const g=esNav(v.mapa.tipo)?0:1;$('.mapa-c .c-hoyos').innerHTML=Object.entries(v.te.hoyos).map(([i,d])=>{const[x,y]=XY(CEL[v.mapa.tipo][i],g);return`<g transform="translate(${x} ${y})"><circle r="19" fill="${d==1?'#b3261e':d==2?'#b5701a':'#24435c'}" stroke="#f3e6c4" stroke-width="2.500"/><text class="hoyo" y="7" style="font-size:20px">${d}</text></g>`}).join('')}
const abre=h=>{hoja.innerHTML=`<div class="hoja-c">${h}<button class="cierra" data-a="cerrar">Cerrar</button></div>`;if(!hoja.open)hoja.showModal();hoja.scrollTop=0};
hoja.addEventListener('close',()=>{hoja.innerHTML=''});

/* ---------- pantallas ---------- */
const cab=(t,p)=>`<header class="cab"><h1>${t}</h1>${p?`<p>${p}</p>`:''}</header>`,err=()=>error?`<p class="mal" role="alert">${esc(error)}</p>`:'';
function pantalla(){
 if(!sala||!red)return`<section class="cuerpo cel">${cab('Entrar a la partida','Escribe el código que sale en la pantalla principal.')}<div class="panel"><input id="cod" class="cod" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCDEF" aria-label="Código de la sala" value="${esc(sala)}">${err()}<button class="gran solo" data-a="unir">Entrar como jugador</button><button class="sutil" data-a="tele">Es la tele</button></div><button class="sutil" data-a="inicio">Abrir yo una partida nueva</button></section>`;
 if(!v&&!L)return`<section class="cuerpo cel">${cab('Buscando la partida',en?'La pantalla principal debe estar abierta en esta página.':'Conectando…')}<div class="panel"><p>Sala <b>${sala}</b></p><button class="sutil" data-a="otra">Usar otro código</button></div></section>`;
 if(!v){const antes=['portada','modos','mesa'].includes(L.vista),l=L.jug.map((j,i)=>({...j,i})).filter(j=>!j.cel&&(j.id||!antes||!/^Jugador \d$/.test(j.n)));
  return`<section class="cuerpo cel">${cab('¿Quién eres?')}${antes?`<div class="panel"><input id="nombre" maxlength="14" autocomplete="off" placeholder="Tu nombre" aria-label="Tu nombre" value="${esc(local.get('nombre')||'')}">${err()}<button class="gran solo" data-a="entra" ${pide?'disabled':''}>${pide?'Entrando…':'Sentarme a la mesa'}</button></div>`:err()}${l.length?`<div class="panel"><h2>${antes?'¿Ya estabas en la lista?':'Toca tu nombre'}</h2><div class="lista">${l.map(j=>`<button data-a="lugar" data-v="${j.i}">${ficha(j.c)}${esc(j.n)}</button>`).join('')}</div></div>`:antes?'':'<p>Todos los lugares están ocupados.</p>'}<button class="sutil" data-a="otra">Usar otro código</button></section>`}
 const j=v.jug[v.yo];
 if(['portada','modos','mesa'].includes(v.vista))return`<section class="cuerpo cel">${cab(esc(j.n),'Ya estás en la mesa. Falta que preparen la partida en la pantalla principal.')}<div class="panel"><h2>Tu color</h2><div class="colores">${v.col.map(c=>`<button data-a="color" data-v="${c}" aria-label="${c}" aria-pressed="${c==j.c}">${ficha(c)}</button>`).join('')}</div></div><div class="panel"><h2>En la mesa</h2>${v.jug.map(x=>`<div class="cuenta">${ficha(x.c)}<b>${esc(x.n)}</b><i class="cel${x.cel?' si':''}"></i></div>`).join('')}</div><button class="sutil" data-a="menu">Menú</button></section>`;
 if(v.vista=='mapa')return`<section class="cuerpo cel">${cab('Armen el tablero','Copien el mapa que sale en la pantalla principal.')}</section>`;
 if(v.vista=='listos'){if(!v.ofr)return`<section class="cuerpo cel">${cab('Coloquen sus piezas','En la pantalla principal dice cómo empezar.')}</section>`;const n=v.eli.length;
  return`<section class="cuerpo cel">${cab(n==2?'Listo':'Elige 2',n==2?'Guarda el secreto. Puedes cambiarlos hasta que empiece la partida.':`Son ${v.nav?'pactos':'juramentos'} secretos. Que nadie más mire.`)}${v.ofr.map(([t,p],k)=>`<button class="mision" data-a="elige" data-v="${k}" aria-pressed="${v.eli.includes(k)}"><p>${t}</p><small>${pl(p,'punto','puntos')}</small></button>`).join('')}</section>`}
 if(v.vista=='fin'){const g=v.jug[v.gana];return`<section class="cuerpo cel fin"><div class="lauro" style="--c:${COL[g.c]}"><small>${v.gana==v.yo?'¡Ganaste!':'Ganó'}</small><h1>${esc(g.n)}</h1><p>Con ${pl(g.p,'punto','puntos')}</p></div><div class="panel">${v.jug.map((x,i)=>[x,i]).sort((a,b)=>(b[1]==v.gana)-(a[1]==v.gana)||b[0].p-a[0].p).map(([x])=>`<div class="cuenta">${ficha(x.c)}<b>${esc(x.n)}</b><output>${x.p}</output></div>`).join('')}</div></section>`}
 return juego()}
const botones=()=>`<div class="suma"><button data-a="suma" data-v="1"><b>+1</b>Poblado nuevo</button><button data-a="suma" data-v="1"><b>+1</b>Subí a ciudad</button><button data-a="suma" data-v="1"><b>+1</b>Carta de punto</button>${v.nis?`<button data-a="suma" data-v="isla" ${v.is>=v.nis?'disabled':''}><b>+1</b>Primer poblado en una isla pequeña</button>`:''}<button data-a="suma" data-v="ruta" aria-pressed="${v.ruta}"><b>+2</b>Ruta más larga</button><button data-a="suma" data-v="ejer" aria-pressed="${v.ejer}"><b>+2</b>Ejército más grande</button><button data-a="suma" data-v="-1"><b>−1</b>Quitar un punto</button></div>`;
function juego(){const j=v.jug[v.yo],mio=v.vista=='juego'&&v.ac==v.yo,tur=mio&&!v.seg,o=v.jug[v.ac],t=v.tiro,n=v.jug.length,falta=v.seg?(v.yo-v.turno-1+n)%n:(v.yo-v.turno+n)%n,extra=v.par&&!v.seg&&(v.turno+v.par)%n==v.yo,puede=tur&&t&&!rueda;
 if(v.vista=='cierre')return`<section class="cuerpo cel">${cab('Se acabó el tiempo','Enseña tus cartas de punto ocultas y súmalas aquí.')}<div class="panel"><h2>Llevas ${pl(j.p,'punto','puntos')}</h2>${botones()}</div></section>`;
 const ev=v.esc?.l.map(([a,b])=>`<p><b>${esc(a)}.</b> ${esc(b)}</p>`).join('');
 return`<header class="yo" style="--c:${COL[j.c]}"><button data-a="menu" aria-label="Menú">${ficha(j.c)}<b>${esc(j.n)}</b></button><output>${j.p}<small> de ${v.meta}</small></output></header>
 <section class="cel vivo">
 <div class="estado${mio?' mio':''}"><small>${v.ult?'Última ronda':'Ronda '+v.ronda} <span id="hora"></span></small><h1>${tur?'¡Es tu turno!':mio?'Tu acción extra':`${v.seg?'Acción extra de':'Turno de'} ${esc(o.n)}`}</h1><p>${tur?(t?'Comercia y construye. Al terminar, pasa el turno.':'Tira los dados.'):mio?'Construye y cambia solo con el banco. No comercias con los demás.':extra?'Prepárate: al terminar te toca una acción extra.':falta==0?'Sigues tú.':falta==1?(v.seg?'Falta 1 turno para el tuyo.':'Después sigues tú.'):`Faltan ${falta} turnos para el tuyo.`}</p>
 ${t?`<div class="tirada">${t.a?[t.a,t.b].map(x=>`<i class="dd${rueda?' rueda':''}">${cara(rueda?1+Math.floor(Math.random()*6):x)}</i>`).join(''):''}${rueda?'':`<output class="${t.s==7?'siete':''}">${t.s}</output><p>${esc(v.dice)}</p>`}</div>`:''}</div>
 ${ev?`<div class="panel suceso">${ev}</div>`:''}
 ${v.mis?`<div class="panel"><h2>Mis ${v.nav?'pactos':'juramentos'} <button class="ojo" data-a="tapa">${tapado?'Ver':'Tapar'}</button></h2>${v.mis.map(([t,p,ok],k)=>`<div class="mision${ok?' ok':''}"><p>${tapado?'Secreto':t}</p><small>${pl(p,'punto','puntos')}</small>${ok?'<b>Cumplido</b>':tapado?'':`<button data-a="cobra" data-v="${k}" ${mio&&t&&!rueda?'':'disabled'}>${mio?t?'¡Ya lo cumplí!':'Primero tira los dados':'Se cobra en tu turno'}</button>`}</div>`).join('')}</div>`:''}
 ${v.te&&v.te.k<3?`<div class="panel accion"><img src="${arte('tesoro')}" alt=""><div><h2>${nom('tesoro')}</h2><p>${v.te.k+1} de 3. ${v.te.si.length==1?'Queda 1 loseta posible.':`Quedan ${v.te.si.length} losetas posibles.`}</p></div><button data-a="cavar" ${puede&&!v.te.ya?'':'disabled'}>${v.te.ya&&tur?'Ya excavaste':'Excavar'}</button></div>`:''}
 ${v.be&&v.be.llego&&!v.be.muerta?`<div class="panel accion"><img src="${arte('bestia')}" alt=""><div><h2>${nom('bestia')}</h2><p>Vida: ${v.be.hp} de ${v.be.max}. Llevas ${pl(v.be.yo,'golpe','golpes')}.</p></div><button data-a="atacar" ${puede&&!v.be.ya?'':'disabled'}>${v.be.ya&&tur?'Ya atacaste':'Atacar'}</button></div>`:''}
 ${v.carta?`<div class="panel"><h2>${nom('augurio')}</h2><h3>${esc(v.carta.t)}</h3><p>${esc(v.carta.d)}</p></div>`:''}
 <div class="panel"><h2>Sumar mis puntos</h2>${botones()}</div>
 <div class="panel"><h2>La mesa</h2>${v.jug.map((x,i)=>`<div class="cuenta">${ficha(x.c)}<b>${esc(x.n)}</b>${i==v.ac?'<span>Juega ahora</span>':''}<output>${x.p}</output></div>`).join('')}</div></section>
 ${mio?`<footer class="pie-c">${v.esc&&v.esc.l.length&&!t?'':''}${tur&&v.tira?(v.fis?`<div class="nums">${[2,3,4,5,6,7,8,9,10,11,12].map(n=>`<button data-a="fisico" data-v="${n}" class="${ROJO(n)?'rojo':''}">${n}</button>`).join('')}</div>`:`<button class="gran" data-a="tirar" ${rueda?'disabled':''}>${t?'Tirar otra vez':'Tirar los dados'}</button>`):t&&!rueda&&j.p>=v.meta?'<button class="gran oro" data-a="gana">¡Gané la partida!</button><button class="sec" data-a="pasar">Terminar turno</button>':`<button class="gran" data-a="pasar" ${rueda?'disabled':''}>${v.seg?'Terminé mi acción extra':'Terminar turno'}</button>`}</footer>`:''}`}
let ya='',claveYa='';
function pinta(){const h=pantalla(),k=v?v.vista:L?'quien':sala?'busca':'codigo';document.body.className=`celu v-cel ${v?v.nav?'nav':'base':L?L.nav?'nav':'base':'neutro'}${v?.vista=='juego'&&v.ac==v.yo?' miturno':''}`;
 if(h==ya){tic();return}ya=h;const f=document.activeElement,id=f?.id,val=f?.value,y=scrollY,cambia=k!=claveYa;claveYa=k;app.innerHTML=h;app.classList.toggle('entra',cambia);if(cambia)scrollTo(0,0);else{scrollTo(0,y);if(id&&/^(cod|nombre)$/.test(id)){const e=$('#'+id);if(e){e.value=val;e.focus()}}}tic()}
const min=ms=>Math.floor(ms/6e4)+':'+String(Math.floor(ms/1e3)%60).padStart(2,'0');
function tic(){const e=$('#hora');if(e&&v?.ini)e.textContent='· '+min(Math.max(0,Date.now()-desfase-v.ini))+(v.min?` de ${v.min}:00`:'');
 const mal=!!(v||L)&&(!en||Date.now()-ultimo>22e3);let c=$('#corte');if(mal&&!c){c=document.createElement('p');c.id='corte';c.setAttribute('role','status');c.textContent='Sin respuesta de la pantalla principal. Revisen que siga abierta.';document.body.append(c)}else if(!mal&&c)c.remove()}
setInterval(tic,1000);setInterval(()=>{if(en&&!document.hidden)manda({k:'hola'})},8000);
setInterval(()=>{if(espera&&Date.now()-espera>2500&&en){espera=0;ya='';manda({k:'hola'});pinta()}},900);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){manda({k:'hola'});despierto()}});
document.addEventListener('click',e=>{SON.despierta();const x=e.target.closest('[data-a]');if(x&&!x.disabled)A[x.dataset.a]?.(x.dataset.v);else if(e.target==hoja)hoja.close()});
document.addEventListener('keydown',e=>{if(e.key!='Enter')return;if(e.target.id=='cod')A.unir();if(e.target.id=='nombre')A.entra()});
addEventListener('hashchange',()=>location.reload());
let bloqueo;const despierto=async()=>{try{bloqueo=await navigator.wakeLock?.request('screen')}catch{}};document.addEventListener('pointerdown',()=>{if(!bloqueo||bloqueo.released)despierto()});
SON.nivel(local.get('celson')??1);pinta();if(RED.vale(sala))conecta();
}
