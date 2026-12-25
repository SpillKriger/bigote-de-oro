// Estado compartido, pantallas y eventos.
const $=q=>document.querySelector(q),esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const mem={get(k){try{return JSON.parse(localStorage.getItem('bella-'+k))}catch{return null}},set(k,v){try{localStorage.setItem('bella-'+k,JSON.stringify(v))}catch{}}};
const limpiaLetras=s=>String(s).toUpperCase().normalize('NFD').replace(/[^A-Z]/g,'');
/* WEB = página abierta (salas con código, sin cuenta). Si no, artefacto de Claude (aparatos con la misma cuenta). */
const WEB=typeof RED!='undefined'&&!window.claude;
const cid=mem.get('cid')||Math.random().toString(36).slice(2,9);mem.set('cid',cid);
let D=mem.get('D')||{},ses=mem.get('ses')||null,db=null,red=null,conectado=false,vivo=false;
/* ses = {rol:'solo'|'tele'|'control', sala, anf} ; anf = este aparato creó la sala */
let sala=0,cerca=null,ventana='',luz=false,sordo=false,portada='inicio',seguro=false;

/* ---------- partida: un documento por acertijo resuelto; nada se borra dentro de una partida ---------- */
const run=()=>D.meta?.run||0,doc=id=>D[id]&&D[id].run==run()?D[id]:null;
const hecho=pid=>!!doc('s_'+pid),fallos=pid=>doc('f_'+pid)?.n||0,npis=pid=>doc('p_'+pid)?.n||0;
const SAL=SALAS.map((_,i)=>Object.keys(P).find(k=>P[k].s==i&&P[k].salida));
const ULT=SALAS.length-1;
const tope=()=>{let i=0;while(i<ULT&&hecho(SAL[i]))i++;return i};
const jugando=()=>ses&&run()&&(ses.rol=='solo'||vivo);
const cola=new Set;let escribiendo=false;
async function escribe(){if(!db||escribiendo)return;escribiendo=true;while(cola.size&&db){const id=[...cola][0];cola.delete(id);const d=D[id];if(!d)continue;try{await db.doc('partida/'+id).set({run:d.run,rev:d.rev,j:JSON.stringify(d)})}catch{cola.add(id);setTimeout(escribe,5000);break}}escribiendo=false}
function guarda(id,o){const d={...o,run:o.run??run(),rev:Math.max(Date.now(),(D[id]?.rev||0)+1)};aplica(id,d);if(ses?.rol!='solo'){cola.add(id);escribe()}}
function aplica(id,d,callado){const a=D[id];if(a&&(a.run>d.run||a.run==d.run&&a.rev>=d.rev))return;if(id!='meta'&&d.run<run())return;
 if(id=='meta'&&a?.run!=d.run){for(const k of Object.keys(D))if(k!='meta'&&D[k].run!=d.run)delete D[k];mem.set('b',{});sala=0;cerca=null;ventana=''}
 D[id]=d;mem.set('D',D);if(callado||d.run!=run())return;
 if(id=='meta'&&a?.run!=d.run)entra(0,true);
 else if(id.startsWith('s_')&&!(a?.run==d.run))resuelto(id.slice(2),d);
 else if(id.startsWith('f_')&&d.t&&d.n>(a?.run==d.run?a.n:0)){espera(id.slice(2),d.n);if(d.por!=cid&&cerca)pintaPrueba()}
 else if(id.startsWith('p_')&&cerca)pintaPistas()}

/* borradores: lo que cada aparato lleva a medias */
const borrador=(k,ini)=>{const t=mem.get('b')||{};const o={v:t[k]??ini(),guarda(){const t=mem.get('b')||{};t[k]=o.v;mem.set('b',t)}};return o};

/* ---------- resolver, fallar y esperar ---------- */
const hasta={};const PAUSA=[0,0,8,15,25,40,60];
const espera=(pid,n)=>{hasta[pid]=Date.now()+PAUSA[Math.min(n,6)]*1000};
function gana(pid){if(!hecho(pid))guarda('s_'+pid,{ok:1,por:cid,t:Date.now()})}
const sumaFallo=pid=>guarda('f_'+pid,{n:fallos(pid)+1,por:cid});
let nMal=0;
function prueba(pid,bien,limpia){if(hecho(pid))return;if((hasta[pid]||0)>Date.now())return;if(bien)return gana(pid);
 guarda('f_'+pid,{n:fallos(pid)+1,por:cid,t:1});SON.fx('mal');const n=nMal++;habla(FR.mal[n%2],'oso',n%4<2?'mal'+(n%2+1):'');limpia?.();
 $('#cerca .hoja')?.animate?.([{transform:'translateX(0)'},{transform:'translateX(-9px)'},{transform:'translateX(7px)'},{transform:'translateX(0)'}],{duration:260});pintaPrueba()}
let tPr=0;function pintaPrueba(){clearTimeout(tPr);let falta=0;document.querySelectorAll('[data-prueba]').forEach(b=>{const s=Math.ceil(((hasta[b.dataset.prueba]||0)-Date.now())/1000);b._t??=b.textContent;if(s>0){falta=1;b.disabled=true;b.textContent=`Bella está pensando… ${s}`}else if(b.textContent!=b._t){b.disabled=false;b.textContent=b._t}});if(falta)tPr=setTimeout(pintaPrueba,500)}
let nBien=0;
function resuelto(pid,d){const p=P[pid],i=p.s;if(pid=='nubes'){cierra();setTimeout(()=>{pinta();fiesta(150);SON.fx('gana');setTimeout(()=>SON.habla('voz11'),1200);musica()},500);return}
 const k=nBien++%3;fiesta(p.salida?120:40);SON.fx(p.salida?'gana':'cofre');
 if(p.salida){cierra();ventana='';pinta();if(i<ULT)setTimeout(()=>{if(!hecho(SAL[i]))return;ventana='premio:'+i;pintaVentana();SON.habla('bien3')},700)}
 else{habla(FR.bien[k%2],'salta',d.por==cid||ses?.rol=='tele'?'bien'+(k%2+1):'');pinta();if(cerca)abre(cerca,true);if(d.por!=cid)avisa(`Alguien resolvió: ${p.nom}.`)}}

/* ---------- voz y avisos ---------- */
let tH=0,tA=0;function habla(t,pose='mira',v){$('#habla').innerHTML=`<img src="img/${pose}.webp" alt=""><p>${t}</p>`;$('#habla').classList.add('on');clearTimeout(tH);tH=setTimeout(()=>$('#habla').classList.remove('on'),4500+t.length*55);if(v)SON.habla(v)}
function avisa(t){const a=$('#aviso');a.textContent=t;a.classList.add('on');clearTimeout(tA);tA=setTimeout(()=>a.classList.remove('on'),3200)}
function fiesta(n){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const f=$('#fiesta');f.innerHTML=Array.from({length:n},(_,i)=>`<i style="left:${Math.random()*100}%;background:${['#f4b62e','#e2483d','#3fb8a9','#8b4fc4','#fff3d6'][i%5]};animation-delay:${Math.random()*.7}s;--g:${Math.random()*900-450}deg;--x:${Math.random()*160-80}px"></i>`).join('');clearTimeout(fiesta.t);fiesta.t=setTimeout(()=>f.innerHTML='',4200)}
const musica=()=>SON.musica(!jugando()?'mus2':hecho('nubes')?'mus1':SALAS[sala].mus);

/* ---------- cuarto ---------- */
function entra(i,nuevo){sala=i;cerca=null;ventana='';luz=luz&&hecho('cajon');mem.set('sala',i);pinta(true);if(nuevo)habla(SALAS[i].dice,SALAS[i].pose||'mira',VOZ[i]);musica();SON.precarga([VOZ[i+1]||'voz11',SALAS[Math.min(ULT,i+1)].mus])}
let pintado=-1;
function pinta(centra){const j=jugando();document.body.className=(j?'juego':'fuera')+(ses?.rol=='tele'?' tele':'')+(luz?' luz':'');$('#portada').hidden=!!j&&!hecho('nubes');if(!j||hecho('nubes')){pintaPortada();$('#cerca').hidden=true;$('#ventana').hidden=true;return}
 if(sala>tope())sala=tope();const s=SALAS[sala],k=Object.keys(P).filter(q=>P[q].s==sala);
 $('#tope').innerHTML=`<div><h1>${sala+1}. ${s.n}</h1><p>${hecho(SAL[sala])?'¡Resuelto! Puedes seguir o volver a mirar.':s.obj}</p></div><span class="cuenta" aria-label="${k.filter(hecho).length} de ${k.length} acertijos resueltos">${k.map(q=>`<i class="${hecho(q)?'on':''}"></i>`).join('')}</span>${ses.sala?`<b class="sala t">${ses.sala}</b>`:''}<button data-a="menu" class="redondo" aria-label="Menú">☰</button>`;
 const c=$('#cuadro');if(pintado!=sala){pintado=sala;centra=true;if(sala<ULT)new Image().src=`img/${SALAS[sala+1].img}.webp`;c.style.backgroundImage=`url(img/${s.img}.webp)`;$('#fondo').style.backgroundImage=`url(img/${s.img}.webp)`}
 $('#capa').innerHTML=s.capa();$('#uv').innerHTML=s.uv();$('#puntos').innerHTML=s.cosas.map(([id,n,[x,y,w,h]])=>`<button data-o="${id}" aria-label="${n}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"><i>${svg(50,50,huella(25,28,1.25,'#fff'))}<span>${n}</span></i></button>`).join('');
 const lin=hecho('cajon');$('#barra').innerHTML=`<button data-a="olfatea"><b>Olfatear</b></button>${lin?`<button data-a="luz" class="${luz?'on':''}"><b>Linterna</b></button>`:''}<button data-a="libreta"><b>Libreta</b></button><button data-a="cuartos"><b>Cuartos</b></button>${hecho(SAL[sala])&&sala<ULT?'<button data-a="sigue" class="grande"><b>Siguiente cuarto</b></button>':''}`;
 if(centra){const v=$('#vista');requestAnimationFrame(()=>v.scrollLeft=(v.scrollWidth-v.clientWidth)/2)}
 pintaVentana()}

/* acercamiento */
function abre(id,igual){const o=SALAS[sala].cosas.find(c=>c[0]==id);if(!o)return;const y=igual?$('#cerca .hoja')?.scrollTop:0;cerca=id;const[x,yy,w,h]=o[2],z=Math.max(1.05,Math.min(100/w,100/h*.42,5.5)),e=$('#cerca');e.hidden=false;
 const bx=Math.max(0,Math.min(100,(x+w/2-50/z)/(100-100/z)*100)),by=Math.max(0,Math.min(100,(yy+h/2-21/z*1)/(100-42/z)*100));
 e.innerHTML=`<div class="hoja" role="dialog" aria-label="${o[1]}"><button class="redondo cierra" data-a="cierra" aria-label="Cerrar">✕</button><div class="lupa" style="background-image:url(img/${SALAS[sala].img}.webp);background-size:${z*100}% auto;background-position:${bx}% ${by}%"><h2>${o[1]}</h2></div><div class="dentro">${o[3]()}</div><div id="pistas"></div></div>`;
 e.querySelectorAll('.mod').forEach(m=>MOD[m.dataset.m](m,m.dataset.p));pintaPrueba();pintaPistas();if(y)$('#cerca .hoja').scrollTop=y;if(!igual){SON.fx('abre');e.querySelector('.hoja').focus?.()}}
function cierra(){if(cerca==null)return;cerca=null;$('#cerca').hidden=true;$('#cerca').innerHTML=''}
/* pistas: tres por acertijo, con una espera entre una y otra */
const listoPista={};
const pidCerca=()=>{const l=[...document.querySelectorAll('#cerca .mod')].map(m=>m.dataset.p).filter(p=>P[p]&&!hecho(p));return l[0]};
let tP=0;function pintaPistas(){clearTimeout(tP);const b=$('#pistas');if(!b)return;const id=pidCerca();if(!id){b.innerHTML='';return}const p=P[id],n=npis(id),lib=p.req?.some(r=>!hecho(r));if(lib){b.innerHTML='';return}
 listoPista[id]??=n?Date.now():0;const s=Math.ceil((listoPista[id]-Date.now())/1000);
 b.innerHTML=`${n?'<img src="img/luna.webp" alt="Luna" class="consejera">':''}${p.pistas.slice(0,n).map((t,i)=>`<p><b>Pista ${i+1}.</b> ${t}</p>`).join('')}${n<3?`<button data-a="pista" class="suave" ${s>0?'disabled':''}>${s>0?`Otra pista en ${s}`:n==2?'Última pista (trae la respuesta)':n?'Otra pista':'Pídele una pista a Luna'}</button>`:''}`;if(s>0)tP=setTimeout(pintaPistas,1000)}

/* libreta, cuartos, menú y premio */
function pintaVentana(){const v=$('#ventana');v.hidden=!ventana;if(!ventana){v.innerHTML='';return}const[k,a]=ventana.split(':');let h='';
 if(k=='libreta'){const l=Object.entries(P).filter(([q,p])=>p.papel&&hecho(q)).reverse();h=`<h2>Libreta</h2><label for="notas">Mis notas</label><textarea id="notas" rows="3" placeholder="Apunta aquí números, letras o ideas">${esc(mem.get('notas')||'')}</textarea><h3>Lo que han encontrado</h3>${l.length?l.map(([q,p])=>`<details><summary>${p.papel}<small>${SALAS[p.s].n}</small></summary>${p.dentro()}</details>`).join(''):'<p>Todavía nada. Aquí se guardan los papelitos de cada candado que abran.</p>'}`}
 if(k=='cuartos')h=`<h2>Cuartos</h2><p>Puedes regresar cuando quieras. A veces hace falta.</p><div class="cuartos">${SALAS.map((s,i)=>i<=tope()?`<button data-a="ir" data-v="${i}" class="${i==sala?'on':''}" style="background-image:url(img/${s.img}.webp)"><b>${i+1}. ${s.n}</b></button>`:`<i><b>${i+1}. ?</b></i>`).join('')}</div>`;
 if(k=='menu')h=`<h2>El sueño de Bella</h2>${ses.sala?entrada():''}<div class="col"><button data-a="mudo">${SON.mudo()?'Poner música':'Quitar música'}</button><button data-a="repite">Repetir lo que dijo Bella</button><button data-a="como">¿Cómo se juega?</button><button data-a="otra" class="suave">${seguro?'¿Seguro? Se borra el avance':'Empezar de cero'}</button><button data-a="salir" class="suave">Salir a la portada</button></div>`;
 if(k=='como')h=como()+'<button data-a="cierraV" class="grande">Entendido</button>';
 if(k=='premio'){const i=+a;h=`<div class="premio">${medalla(i)}<h2>¡Cuarto ${i+1} resuelto!</h2><p>Ganaron una medalla para el collar de Bella. Van ${i+1} de ${ULT}.</p><button data-a="sigue" class="grande">Seguir: ${SALAS[i+1].n.toLowerCase().replace('la luna','la Luna').replace('holbox','Holbox')}</button><button data-a="cierraV" class="suave">Quedarme a mirar</button></div>`}
 v.innerHTML=`<div class="hoja" role="dialog">${k=='premio'?'':'<button class="redondo cierra" data-a="cierraV" aria-label="Cerrar">✕</button>'}<div class="dentro">${h}</div></div>`;const n=$('#notas');if(n)n.oninput=()=>mem.set('notas',n.value.slice(0,3000))}
const como=()=>`<h2>¿Cómo se juega?</h2><ol class="como"><li><b>Mira el cuarto y toca las cosas.</b> Si es más ancho que tu pantalla, deslízalo. “Olfatear” te enseña qué se puede tocar.</li><li><b>Junta pistas.</b> Un reloj da una hora, la hora abre una caja, y la caja trae otra pista. Todo se guarda en la libreta.</li><li><b>Piensa antes de probar.</b> Si fallas varias veces, el candado se queda dormido un ratito.</li><li><b>Regresa si hace falta.</b> En “Cuartos” puedes volver a los anteriores.</li></ol><p>Son doce cuartos. No hay reloj ni sustos, y pedirle pistas a Luna no resta nada: es quien le enseñó todo a Bella.</p>`;

/* ---------- portada ---------- */
const enlace=()=>location.origin+location.pathname+'#'+ses.sala;
const entrada=()=>WEB&&ses?.sala?`<div class="entrada">${RED.qr(enlace())}<p>Escaneen el código con la cámara. No necesitan cuenta.<br>O abran <b>${esc((location.host+location.pathname).replace(/\/$/,''))}</b> y escriban <b class="t cod">${ses.sala}</b></p></div>`:'';
let codMal='';
function pintaPortada(){const p=$('#portada'),hay=run()&&!hecho('nubes');let h='';p.className='';
 if(jugando()&&hecho('nubes')){p.className='final';const m=Math.max(1,Math.round((doc('s_nubes').t-D.meta.ini)/60000)),pi=Object.keys(P).reduce((s,q)=>s+npis(q),0);h=`<h1>¡Bella despertó!</h1><p class="gr">${FR.fin}</p><p>Doce cuartos en ${m>=60?`${Math.floor(m/60)} h ${m%60} min`:m==1?'1 minuto':m+' minutos'}, con ${pi} ${pi==1?'pista':'pistas'}.</p><p><b>Premio:</b> un paseo de verdad. Bella y Luna ya están en la puerta.</p><button data-a="otra" class="suave">${seguro?'¿Seguro? Empieza desde cero':'Jugar otra vez'}</button>`}
 else if(portada=='como')h=como()+'<button data-a="aInicio" class="grande">Volver</button>';
 else if(ses&&ses.rol!='solo'){h=ses.anf||!WEB&&ses.rol=='tele'?`<h1>El sueño de Bella</h1>${entrada()||'<p>Abre este mismo juego en los otros aparatos, con tu misma cuenta, y elige “Jugar en grupo” y luego “Celular o iPad”.</p>'}<button data-a="empieza" class="grande">¡A soñar!</button>${hay?'<button data-a="continua">Seguir la partida</button>':''}<button data-a="salir" class="suave">Volver</button>`:`<h1>¡Ya casi entras!</h1><p>${conectado?'Esperando a que empiece la partida. Esta pantalla cambia sola.':'Conectando… revisa que tengas internet.'}</p>${ses.sala?`<p>Sala <b class="t cod">${ses.sala}</b></p>`:''}<button data-a="salir" class="suave">Volver</button>`}
 else if(portada=='grupo')h=`<h1>Jugar en grupo</h1><p>Cada quien explora en su aparato. Lo que uno resuelve se abre para todos.</p><div class="col"><button data-a="crea" data-v="tele"><b>Esta es la tele</b><small>Enseña el juego a todos, con música</small></button><button data-a="${WEB?'crea':'une'}" data-v="control"><b>Celular o iPad</b><small>${WEB?'Crear una sala sin tele, desde aquí':'Con la misma cuenta de Claude'}</small></button></div>${WEB?`<label for="cod">¿Ya hay una sala? Escribe su código</label><div class="fila"><input id="cod" maxlength="6" autocomplete="off" autocapitalize="characters" placeholder="CÓDIGO"><button data-a="une" data-v="control">Entrar</button></div>${codMal?`<p class="error">${codMal}</p>`:''}`:''}<button data-a="aInicio" class="suave">Volver</button>`;
 else h=`<h1>El sueño de Bella</h1><p class="gr">Se quedó dormida y ustedes están adentro de su sueño. Doce cuartos, casi cuarenta acertijos y una sola forma de salir: despertarla.</p><div class="col">${hay&&mem.get('solo')?'<button data-a="sigueSolo" class="grande">Seguir donde me quedé</button>':''}<button data-a="solo" class="${hay&&mem.get('solo')?'':'grande'}">${seguro?'¿Seguro? Se borra el avance':'Jugar en este aparato'}</button><button data-a="grupo">Jugar en grupo</button><button data-a="verComo" class="suave">¿Cómo se juega?</button></div>`;
 const f=document.activeElement?.id=='cod'?$('#cod').value:null;p.innerHTML=`<div class="caja">${h}</div>`;if(f!=null&&$('#cod')){$('#cod').value=f;$('#cod').focus()}}

/* ---------- conexión ---------- */
function sesion(s){red?.cierra?.();red=null;db=null;vivo=false;conectado=false;cola.clear();if(s&&s.rol!='solo'&&(s.sala!=ses?.sala||mem.get('solo'))&&mem.get('de')!=(s.sala||'claude')){D={};mem.set('D',D)}ses=s;mem.set('ses',s&&{...s,t:Date.now()});if(s){mem.set('solo',s.rol=='solo');mem.set('de',s.rol=='solo'?'solo':s.sala||'claude')}SON.lleno(!s||s.rol!='control'||!!s.anf);if(s&&s.rol!='solo')conecta();else vivo=true;pinta();musica()}
async function conecta(){const este=ses;let x=null;
 if(WEB){try{const R=await RED.abre(este.sala,cid,este.anf?'tele':'control',b=>{conectado=b;if(!b&&jugando())avisa('Se cortó la conexión. Vuelve sola en unos segundos.');if(!jugando())pinta()});if(ses!=este)return R.cierra();red=R;x=R.db}catch{avisa('No se pudo abrir la sala.');return}}
 else{x=await window.claude?.use?.('db').catch(()=>null);if(ses!=este)return;if(!x){avisa('Aquí no se puede jugar en grupo. Usa “Jugar en este aparato”.');return sesion(null)}conectado=true}
 let primera=true;const llega=q=>{if(ses!=este)return;const l=q.docs.map(d=>{try{return[d.id,JSON.parse(d.data().j)]}catch{return null}}).filter(d=>d&&/^(meta|[sfp]_\w+)$/.test(d[0])&&+d[1]?.run>0&&(d[0]=='meta'||P[d[0].slice(2)])).sort((a,b)=>(b[0]=='meta')-(a[0]=='meta'));
  const callado=primera;if(primera&&q.metadata?.fromCache)return;primera=false;l.forEach(([i,d])=>aplica(i,d,callado));
  if(callado){db=x;const r=new Map(l);for(const k in D)if(D[k].run==run()&&(!r.has(k)||r.get(k).run<D[k].run||r.get(k).run==D[k].run&&r.get(k).rev<D[k].rev))cola.add(k);if(run()&&!este.anf&&!(ses.rol=='tele')){vivo=true;sala=Math.min(mem.get('sala')||tope(),tope());entra(sala,sala==0&&!hecho('caja'))}escribe();pinta()}
  else if(run()&&!vivo&&!este.anf&&ses.rol!='tele'){vivo=true;pinta();musica()}};
 x.collection('partida').onSnapshot(llega,()=>avisa('No se pudo leer la partida compartida.'));if(este.anf||!WEB)db??=x;pinta()}
const nueva=()=>{vivo=true;guarda('meta',{run:Math.max(Date.now(),run()+1),ini:Date.now()})};

/* ---------- acciones ---------- */
const A={
 solo(){if(run()&&mem.get('solo')&&!hecho('nubes')&&!seguro){seguro=true;return pinta()}seguro=false;D={};mem.set('D',D);sesion({rol:'solo'});nueva();SON.calla()},
 sigueSolo(){sesion({rol:'solo'});sala=Math.min(mem.get('sala')??0,tope());entra(sala)},
 grupo(){portada='grupo';seguro=false;pinta()},verComo(){portada='como';pinta()},aInicio(){portada='inicio';codMal='';pinta()},
 crea(v){if(v=='tele')document.documentElement.requestFullscreen?.().catch?.(()=>{});sesion({rol:v,anf:1,sala:WEB?RED.nuevo():''})},
 une(v){if(WEB){const c=RED.limpia($('#cod')?.value);if(!RED.vale(c)){codMal='Ese código no está completo: son seis letras.';return pinta()}codMal='';try{history.replaceState(null,'','#'+c)}catch{}sesion({rol:v,sala:c})}else sesion({rol:v})},
 empieza(){nueva()},continua(){vivo=true;sala=tope();entra(sala);musica()},
 salir(){const r=ses;sesion(null);portada='inicio';ventana='';cerca=null;seguro=false;luz=false;$('#cerca').hidden=true;SON.calla();if(WEB)try{history.replaceState(null,'',location.pathname)}catch{}pinta()},
 otra(){if(!seguro){seguro=true;return ventana?pintaVentana():pinta()}seguro=false;ventana='';nueva()},
 cierra(){cierra()},cierraV(){ventana='';seguro=false;pintaVentana()},menu(){ventana='menu';seguro=false;pintaVentana()},libreta(){ventana='libreta';pintaVentana();SON.fx('abre')},cuartos(){ventana='cuartos';pintaVentana()},como(){ventana='como';pintaVentana()},
 ir(v){SON.calla();entra(+v)},sigue(){SON.calla();const n=Math.min(ULT,sala<tope()?(ventana.startsWith('premio')?+ventana.split(':')[1]:sala)+1:sala),k='vi'+n,nuevo=!Object.keys(P).some(q=>P[q].s==n&&hecho(q));entra(n,nuevo)},
 olfatea(){const p=$('#puntos');p.classList.remove('huele');void p.offsetWidth;p.classList.add('huele');SON.fx('casi');clearTimeout(A.t);A.t=setTimeout(()=>p.classList.remove('huele'),3200)},
 luz(){luz=!luz;document.body.classList.toggle('luz',luz);SON.fx('clic');pinta();if(luz)avisa('Mueve el dedo o el ratón sobre el cuarto para alumbrar.')},
 pista(){const id=pidCerca();if(!id||npis(id)>2)return;listoPista[id]=Date.now()+45e3;guarda('p_'+id,{n:npis(id)+1});SON.fx('casi')},
 mudo(){SON.silencio(!SON.mudo());pintaVentana()},repite(){ventana='';pintaVentana();habla(SALAS[sala].dice,SALAS[sala].pose||'mira',VOZ[sala])}};
document.addEventListener('click',e=>{SON.despierta();const b=e.target.closest('[data-a]');if(b)return void A[b.dataset.a]?.(b.dataset.v);const o=e.target.closest('[data-o]');if(o){if(luz&&arrastre)return;return abre(o.dataset.o)}
 if(e.target.id=='cerca')return cierra();if(e.target.id=='ventana'&&!ventana.startsWith('premio'))return A.cierraV();if(e.target.closest('#habla'))return $('#habla').classList.remove('on')});
document.addEventListener('keydown',e=>{if(e.key=='Escape'){if(cerca)cierra();else if(ventana)A.cierraV()}});
/* toque en un lugar sin nada: siempre hay respuesta visible. En pointerup, porque iPhone no manda click en dibujos */
let px=0,py=0,arrastre=false;const NADA=['Aquí nada','Ni un pelo','Nada por aquí','Solo aire'];let nn=0;
$('#vista').addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY;arrastre=false;alumbra(e)});
$('#vista').addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-px,e.clientY-py)>12)arrastre=true;alumbra(e)});
$('#vista').addEventListener('pointerup',e=>{if(arrastre||e.target.closest('[data-o]')||!jugando())return;const r=$('#cuadro').getBoundingClientRect(),i=document.createElement('i');i.className='nada';i.textContent=NADA[nn++%4];i.style.left=e.clientX-r.left+'px';i.style.top=e.clientY-r.top+'px';$('#cuadro').append(i);setTimeout(()=>i.remove(),1100)});
function alumbra(e){if(!luz)return;const c=$('#cuadro'),r=c.getBoundingClientRect();c.style.setProperty('--lx',e.clientX-r.left+'px');c.style.setProperty('--ly',e.clientY-r.top+'px');if(e.pointerType!='mouse'&&(e.buttons||e.pressure)){const v=$('#vista'),w=v.getBoundingClientRect(),q=(e.clientX-w.left)/w.width;if(q<.18)v.scrollLeft-=7;if(q>.82)v.scrollLeft+=7}}

/* ---------- arranque ---------- */
function arranca(){const c=WEB?RED.limpia(location.hash.slice(1)):'';const fresca=ses&&Date.now()-ses.t<8*36e5;
 if(WEB&&RED.vale(c)&&!(fresca&&ses.sala==c))return sesion({rol:'control',sala:c});
 if(fresca&&ses.rol!='solo'){const s=ses,ya=run();sesion(s);if(s.anf&&ya||!WEB&&s.rol=='tele'&&ya){vivo=true;sala=Math.min(mem.get('sala')||0,tope());entra(sala)}return}
 if(fresca&&ses.rol=='solo'&&run()&&!hecho('nubes')){vivo=true;SON.lleno(true);sala=Math.min(mem.get('sala')||0,tope());entra(sala);return}
 ses=null;SON.lleno(true);pinta();musica()}
arranca();
