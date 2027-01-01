// Estado compartido, pantallas y eventos.
{
const $=q=>document.querySelector(q),esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
MOV.tema('#08343a','#fff4dc','#f2b632',"'Titan One','Arial Black',sans-serif");
const mem={get(k){try{return JSON.parse(localStorage.getItem('chiripa2-'+k))}catch{return null}},set(k,v){try{localStorage.setItem('chiripa2-'+k,JSON.stringify(v))}catch{}}};
const cid=mem.get('cid')||Math.random().toString(36).slice(2,9);mem.set('cid',cid);
/* versión abierta (página web propia): sala con código en vez de cuenta */
const WEB=typeof RED!='undefined'&&!window.claude,HORAS=8*36e5;let codigo='',red=null,enRed=true;
const enlace=()=>location.origin+location.pathname+'#'+codigo,corto=()=>(location.host+location.pathname).replace(/\/$/,'');
const ROLES=['tele','control','solo'];
let D={},db=null,room=null,rol=null,abre=null,lente=false,libreta=false,menu=false,dice='',pose='risa',hayTele=false,vivo=false,equipo='',nPorra=0,seguro=0;
let cu=null,todos=false,varios=false,comoVer=false,enInicio=true,nombre=mem.get('nombre')||'',cuantos=mem.get('cuantos')||1,hallado=null,charla=true;
function enSala(c){if(mem.get('sala')!=c){D={};mem.set('D',D);mem.set('sala',c)}codigo=c=='solo'?'':c}
function sueltaRed(){red?.cierra();red=null;db=null;room=null;vivo=false;cola.clear();hayTele=false}
function webRol(v){sueltaRed();if(v=='solo'){enSala('solo');vivo=true}
 else if(v=='tele'){const m=D.meta,sigue=RED.vale(mem.get('sala')||'')&&m&&m.fase!='fin'&&Date.now()-m.rev<HORAS;enSala(sigue?mem.get('sala'):RED.nuevo())}
 mem.set('web',{rol:v,sala:codigo,t:Date.now()});if(v!='solo')conecta()}

/* ---------- partida: un documento por acertijo, por papelito hallado y por aparato ---------- */
const meta=()=>D.meta,S=()=>Math.max(0,Math.min(4,+meta()?.sala||0)),sala=()=>SALAS[S()];
const C=()=>Math.min(cu??S(),S()),cuarto=()=>SALAS[C()];
const doc=id=>D[id]?.run===meta()?.run&&D[id]||{run:meta()?.run,rev:0,ok:0,pis:0,err:0,e:AC[id]?.ini?.()??{}};
const ok=id=>!!doc(id).ok;
const cola=new Set;let escribiendo=false;
async function escribe(){if(!db||escribiendo||!vivo)return;escribiendo=true;
 while(cola.size){const id=[...cola][0];cola.delete(id);const d=D[id];if(!d)continue;try{await db.doc('partida2/'+id).set({run:d.run,rev:d.rev,j:JSON.stringify(d)})}catch{cola.add(id);aviso('Se cortó la conexión. Aquí pueden seguir jugando.');setTimeout(()=>{escribe()},4000);break}}
 escribiendo=false}
function guarda(id,d){d.rev=Math.max(Date.now(),(D[id]?.rev||0)+1);d.run??=meta()?.run;aplica(id,d,true);cola.add(id);escribe()}
function aplica(id,d,pasa){const a=D[id];if(id=='meta'){if(a&&a.run>d.run)return;if(a&&a.run==d.run&&a.rev>=d.rev)return;const otra=a?.run!=d.run;D.meta=d;if(otra&&a)for(const k of Object.keys(D))if(k!='meta'&&D[k].run!=d.run)delete D[k];mem.set('D',D);if(pasa)cambioMeta(otra?null:a,d);return}
 if(a&&a.run==d.run){if(a.rev>=d.rev)return;if(a.ok&&!d.ok&&AC[id])d.ok=a.ok}
 else if(a&&a.run>d.run)return;
 D[id]=d;mem.set('D',D);if(!pasa||d.run!=meta()?.run)return;const v=a?.run==d.run?a:null;
 if(id=='foco')cambioFoco();else if(id.startsWith('h_')){if(!v)llego(id,d)}else if(id.startsWith('q_')){if(!v&&rol=='tele')SON.fx('casi')}else if(id=='campanas'&&!d.ok&&d.e.s?.length&&rol!='control'&&d.por!=cid&&!room)SON.campana(d.e.s.at(-1));
 if(AC[id]){if(d.ok&&!v?.ok)resuelto(id);else if((d.err||0)>(v?.err||0))fallo(id,d);else if(d.por!=cid&&rol=='tele'&&id!='campanas')SON.fx(id=='canelo'?'nieve':'clic')}}

/* ---------- quién juega y qué papelitos le tocan ---------- */
const equipoDe=()=>Object.entries(D).filter(([k,d])=>k.startsWith('q_')&&d.run==meta()?.run).map(([k,d])=>({c:k.slice(2),...d})).sort((a,b)=>a.t-b.t||(a.c<b.c?-1:1));
const lugares=()=>rol=='solo'?[cid]:equipoDe().flatMap(q=>Array(Math.max(1,Math.min(15,+q.n||1))).fill(q.c));
const somos=()=>Math.max(1,lugares().length);
const nom=c=>D['q_'+c]?.nom||'Un duende';
/* piezas del cuarto: 8 papelitos; si hay más gente, algunos salen rotos en dos */
const piezas=()=>{const rotos=Math.max(0,Math.min(7,somos()-8)),l=[];for(let k=0;k<8;k++)k<rotos?l.push([k,'a'],[k,'b']):l.push([k,'ab']);return l};
const tengo=(s,k,h)=>[...h].every(x=>['ab',x].some(y=>{const d=D[`h_${s}_${k}${y}`];return d&&d.run==meta()?.run}));
const mias=s=>{const L=lugares(),yo=rol=='solo'||todos;return piezas().map(([k,h],j)=>({k,h,j,de:L[j%Math.max(1,L.length)]})).filter(p=>(yo||p.de==cid)&&!tengo(s,p.k,p.h))};
const faltan=s=>{const L=lugares();return piezas().map(([k,h],j)=>({k,h,de:L[j%Math.max(1,L.length)]})).filter(p=>!tengo(s,p.k,p.h))};
const texto=(s,k)=>{const[a,b]=NOTAS[s][k].split(' | '),x=tengo(s,k,'a'),y=tengo(s,k,'b');return x&&y?a+' '+b:x?a+' <em>… falta la otra mitad</em>':y?'<em>falta la otra mitad …</em> '+b:null};
const notasDe=s=>NOTAS[s].map((_,k)=>texto(s,k)).filter(Boolean);
/* un dato repartido entre k lentes: ¿este aparato ve la parte i? */
const ve=(i,k)=>{if(rol=='tele')return false;const L=lugares();return rol=='solo'||todos||!L.length||L.some((c,j)=>c==cid&&(L.length>=k?j%k==i%k:i%k%L.length==j))};
function llego(id,d){const s=+id[2];if(rol=='tele'){SON.fx('caja',1+(8-Math.min(8,faltan(s).length))/8*.3);MOV.pulso('#lado');aviso(`¡${d.nom||'Alguien'} encontró un papelito!`);if(!faltan(s).length&&s==S())setTimeout(()=>{SON.fx('cofre');di('¡Ya tienen todos mis papelitos! Ahora sí, a pensar.','piensa')},900)}}

const metaPorras=()=>12+4*somos();
const ctx=()=>({ok,tv:rol=='tele',lente,porras:porras(),meta:metaPorras(),ve,varios:rol!='solo'&&lugares().length>1,pis:abre?doc(abre).pis:0});
const porras=()=>Object.entries(D).reduce((s,[k,d])=>k.startsWith('p_')&&d.run==meta()?.run?s+(+d.n||0):s,0);

/* ---------- lo que pasa cuando algo cambia ---------- */
let tDice=0;
function di(t,p='risa',v){dice=t;pose=p;charla=true;tDice=Date.now();clearTimeout(di.t);di.t=setTimeout(()=>pinta(),16500);if(v)SON.habla(v)}
function musica(){const m=meta();SON.musica(!m||m.fase=='intro'?'navidad':m.fase=='fin'?'final':abre=='campanas'&&!ok('campanas')&&rol!='control'?null:sala().mus)}
function cambioMeta(a,d){$('#aviso').classList.remove('on');if(!a||a.fase!=d.fase||a.sala!=d.sala){abre=null;cu=null;libreta=menu=false;hallado=null;lente=false;seguro=0;frenos={}}
 if(!a){nPorra=0;todos=false;if(rol)enInicio=false;if(d.fase=='intro')di(FRASES.intro,'risa','voz1')}
 else if(a.fase!=d.fase&&d.fase=='juego')entra();else if(d.fase=='fin'&&a.fase!='fin'){di(FRASES.fin,'salta');SON.fx('gana');setTimeout(()=>SON.habla('voz9'),2600);fiesta(160)}
 else if(a.sala!=d.sala)entra();
 musica()}
function entra(){MOV.cortina('Cuarto '+(S()+1)+' de 5',sala().n);SON.fx('abre');di(sala().dice,'risa','voz'+sala().voz);SON.precarga(['voz'+(sala().voz+1),SALAS[S()+1]?.mus||'final']);document.body.classList.remove('entra');void document.body.offsetWidth;document.body.classList.add('entra');setTimeout(()=>document.body.classList.remove('entra'),1300)}
let nb=0,nm=0;
function resuelto(id){$('#aviso').classList.remove('on');MOV.destello('#ffd23f',.5);fiesta(id==sala().meta?120:45);
 if(id=='porras'){if(meta().fase!='fin')setTimeout(()=>{if(meta().fase!='fin')guarda('meta',{...meta(),fase:'fin',fin:Date.now()})},900+Math.random()*500);return}
 if(id=='campanas'&&rol!='control')SON.tonada(TONADA);
 if(id=='carga'){SON.fx('caja');di(FRASES.clave,'piensa');setTimeout(()=>SON.habla('voz7'),900);return}
 if(id=='tablero'){SON.fx('cofre');di(FRASES.porras,'salta');setTimeout(()=>SON.habla('voz8'),700);return}
 const k=nb++%3;SON.fx(id==sala().meta?'gana':id=='campanas'?'caja':'cofre');di(FRASES.bien[k],'salta');setTimeout(()=>SON.habla('bien'+(k+1)),id=='campanas'?4200:id==sala().meta?1800:900)}
/* tras un error hay que esperar: así conviene pensar y no adivinar */
let frenos={},tFreno=0;const freno=id=>Math.max(0,Math.ceil(((frenos[id]||0)-Date.now())/1000));
const espera=(id,n)=>id=='canelo'||id=='granero'?4:Math.min(30,2+n*6);
function cuenta(){clearInterval(tFreno);tFreno=setInterval(()=>{const n=freno(abre);const e=$('#espera');if(e&&n){if(e.textContent!=n&&n<=3)SON.fx('tic',1.5-n*.12);e.textContent=n}if(!Object.keys(frenos).some(freno)){clearInterval(tFreno);frenos={}}if(!n&&e)pinta()},250)}
function fallo(id,d){SON.fx('mal');MOV.destello('#b3261e',.26);frenos[id]=Date.now()+espera(id,d.err||1)*1000;cuenta();if(abre==id)$('#panel').animate?.([{transform:'translateX(0)'},{transform:'translateX(-8px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:280});
 aviso(AC[id].burla||'Casi. Prueben otra vez.');const n=nm++;di(FRASES.mal[(n>>1)%3],'risa');if(n%2==0&&!SON.hablando())setTimeout(()=>SON.habla('mal'+((n>>1)%3+1)),900)}
const cuartoDe=id=>SALAS.findIndex(s=>s.o.some(o=>o[0]==id));
function cambioFoco(){if(rol!='tele')return;const f=D.foco,s=f?.id?cuartoDe(f.id):-1;abre=s>=0&&s<=S()?f.id:null;cu=abre?s:null;musica()}

/* ---------- acciones ---------- */
const enPantalla=()=>document.documentElement.requestFullscreen?.()?.catch?.(()=>{});
const G={
 rol(v){rol=v;mem.set('rol',v);if(WEB)webRol(v);const m=meta();if(v=='control'||m&&m.fase!='fin'&&Date.now()-m.rev<HORAS)enInicio=v!='control';if(m&&m.fase!='fin'&&Date.now()-m.rev<HORAS)enInicio=false;SON.activo(v!='control');SON.despierta();if(v=='tele'){cambioFoco();enPantalla()}room?.presence({rol:v})?.catch?.(()=>{});if(!enInicio&&m?.fase=='intro')SON.habla('voz1');musica()},
 entrar(){const c=RED.limpia($('#codsala')?.value);if(!RED.vale(c)){aviso('Ese código no está completo. Son 6 letras y sale en la tele.');return}enSala(c);try{history.replaceState(null,'','#'+c)}catch{}G.rol('control')},
 varios(){varios=!varios},como(){comoVer=!comoVer;menu=false},
 cambiarRol(){if(WEB){sueltaRed();mem.set('web',null);try{history.replaceState(null,'',location.pathname)}catch{}}rol=null;menu=false;abre=null;enInicio=true;SON.calla();SON.activo(false);if(!WEB&&!vivo)conecta()},
 nueva(){if(meta()&&!seguro&&meta().fase!='fin'){seguro=1;return}seguro=0;abre=null;guarda('meta',{run:Math.max(Date.now(),(meta()?.run||0)+1),rev:0,fase:'intro',sala:0,eq:equipo.trim().slice(0,28)||'Los Cascabeleros'});enInicio=false},
 menosYo(){cuantos=Math.max(1,cuantos-1)},masYo(){cuantos=Math.min(15,cuantos+1)},
 soy(){nombre=nombre.trim().slice(0,16);mem.set('nombre',nombre);mem.set('cuantos',cuantos);guarda('q_'+cid,{nom:nombre||'Duende '+(equipoDe().length+1),n:cuantos,t:D['q_'+cid]?.run==meta().run?D['q_'+cid].t:Date.now()});SON.fx('casi');if(meta().fase=='juego')dice=sala().dice},
 editar(){guarda('q_'+cid,{...D['q_'+cid],run:meta().run,edita:1})},
 jugar(){if(meta().fase=='intro'){SON.calla();guarda('meta',{...meta(),fase:'juego',ini:Date.now()})}},
 sigue(){if(S()<4&&ok(sala().meta)){SON.calla();guarda('meta',{...meta(),sala:S()+1});guarda('foco',{id:null})}},
 abre(v){const s=cuartoDe(v);if(s<0||s>S())return;abre=v;cu=s;libreta=false;hallado=null;MOV.entra('#panel','zoom');SON.fx('abre');guarda('foco',{id:v,por:cid});musica()},
 cierra(){const v=abre;abre=null;libreta=menu=false;hallado=null;seguro=0;if(D.foco?.id==v&&v)guarda('foco',{id:null,por:cid});musica()},
 cuarto(v){if(cu!=+v)MOV.entra('#escena','zoom');cu=+v;abre=null;hallado=null;libreta=false;SON.fx('clic')},
 lente(){lente=!lente;charla=false;SON.fx('misterio')},libreta(){libreta=!libreta;menu=false;hallado=null},menu(){menu=!menu;libreta=false;seguro=0},
 todos(){todos=!todos;menu=false;if(todos)aviso('Listo: con los lentes ya ves los papelitos de todos.')},
 papel(v){const[k,h]=v.split('-');if(!lente||tengo(C(),k,h))return;guarda(`h_${C()}_${k}${h}`,{ok:1,por:cid,nom:rol=='solo'?'':nom(cid)});hallado=[C(),+k];SON.fx('caja');navigator.vibrate?.(40);MOV.aqui(16,['#7df0d0','#fff4dc','#ffd23f'])},
 leido(){hallado=null},
 pista(){const d=structuredClone(doc(abre));if(d.pis<3){d.pis++;d.por=cid;guarda(abre,d);SON.fx('casi')}},
 oro(v){if(!lente||ok(v))return;guarda(v,{ok:Date.now(),por:cid});SON.fx('caja');aviso(`¡Galleta dorada! Llevan ${oros()} de 10.`);MOV.aqui(22);fiesta(12)},
 mudo(){SON.silencio(!SON.mudo())},repite(){SON.calla();menu=false;charla=true;tDice=Date.now();const v=vozDe();if(v)SON.habla(v)},despierta(){SON.despierta()}};
const vozDe=()=>meta()?.fase=='intro'?'voz1':meta()?.fase=='fin'?'voz9':dice==FRASES.clave?'voz7':dice==FRASES.porras?'voz8':(dice=sala().dice,'voz'+sala().voz);
const oros=()=>Object.keys(D).filter(k=>k.startsWith('g_')&&ok(k)).length;
function actua(a,v){const p=AC[abre];if(!p?.act||!Object.hasOwn(p.act,a)||ok(abre)||p.cerrado?.(ctx()))return;if(freno(abre))return;const d=structuredClone(doc(abre));if(/^\d+$/.test(v))v=+v;const r=p.act[a](d.e,v);
 if(abre=='campanas'&&a=='toca'){if(rol=='control'){room?.emit('nota',{i:v})?.catch?.(()=>{});if(!hayTele)SON.campana(v,true)}else SON.campana(v)}
 else if(r=='no'){SON.fx('tic');return navigator.vibrate?.(40)}
 else if(!r)SON.fx(abre=='canelo'?'nieve':a=='mas'||a=='menos'?'tic':'clic');
 if(r=='bien')SON.fx('bien');if(r=='dio')SON.fx('nieve');if(r=='ok')d.ok=Date.now();if(r=='mal')d.err=(d.err||0)+1;d.por=cid;guarda(abre,d)}

/* ---------- pantallas ---------- */
const pon=(q,h)=>{const n=$(q);if(n._h===h)return;const f=document.activeElement,k=n.contains(f)&&[f.dataset.a,f.dataset.v,f.id,f.value];n._h=h;n.innerHTML=h;if(k){const b=[...n.querySelectorAll('button,input')].find(b=>k[2]?b.id==k[2]:b.dataset.a==k[0]&&b.dataset.v==k[1]);if(b){if(b.tagName=='INPUT')b.value=k[3];b.focus({preventScroll:true})}}};
const chiri=(p,t)=>`<div class="chiri"><img src="img/${p}.webp" alt=""><p>${t}</p></div>`;
const reloj=()=>{const m=meta();return m?.ini?Math.max(0,Math.round(((m.fin||Date.now())-m.ini)/60000)):0};
const minus=x=>x.replace(/^./,l=>l.toLowerCase());
const cascabeles=()=>`<span class="cuenta" aria-label="${S()} de 4 cascabeles">${veces(4,i=>`<i class="${i<S()||i==S()&&S()<4&&ok(sala().meta)?'':'no'}">${casca()}</i>`)}</span>`;
const como=()=>`<h2>Así se juega</h2><ol class="pasos"><li><i>${papelito()}</i><p><b>Pónganse los lentes</b> y toquen los papelitos que brillan. Cada quien ve solo los suyos.</p></li><li><i>${forma('circulo','#f2b632')}</i><p><b>Toquen los puntos del cuarto</b> para abrir los retos. Los papelitos dicen cómo resolverlos.</p></li><li><i>${relojDib()}</i><p><b>Piensen antes de probar.</b> Si fallan hay que esperar unos segundos, así que adivinar no conviene.</p></li></ol><p>Son cinco cuartos y se puede regresar a los anteriores. ¿Atorados? Cada reto tiene tres pistas, sin castigo.</p>`;
function inicio(){const m=meta(),hay=m&&m.fase!='fin';
 if(comoVer)return `<section class="intro"><div class="hoja">${como()}${B('Volver','como','','grande')}</div></section>`;
 if(!rol)return `<section class="portada"><div class="titulo"><h1>La travesura de Chiripa</h1>${varios?`<p><b>¿Qué es este aparato?</b></p><div class="roles">${B(`<b>Es la tele</b><span>Aquí se ve y se oye todo${WEB?', y sale el código para entrar':''}</span>`,'rol','tele')}${WEB?'':B('<b>Es un celular o iPad</b><span>Con la misma cuenta de Claude que la tele</span>','rol','control','suave')}</div>${WEB?`<div class="anota"><label for="codsala">¿Es un celular? Escanea el código de la tele, o escríbelo aquí</label><div><input id="codsala" maxlength="6" autocapitalize="characters" autocomplete="off" placeholder="CÓDIGO">${B('Entrar','entrar')}</div></div>`:''}<div class="fila">${B('Volver','varios','','suave')}</div>`:`<p>Un escape room navideño para toda la banda. De 1 a 15 personas, sin sustos y sin reloj.</p><div class="roles">${B('<b>Jugar en este aparato</b><span>Una persona, o varias juntas</span>','rol','solo')}${B('<b>Jugar con tele y celulares</b><span>Cada quien encuentra algo distinto</span>','varios')}${B('<b>¿Cómo se juega?</b><span>Tres pasos, un minuto</span>','como','','suave')}</div>`}</div></section>`;
 if(rol=='control'&&(!m||WEB&&!enRed&&!vivo))return `<section class="portada"><div class="titulo"><h1>¡Ya casi entras!</h1><p>${enRed?'Esperando a que la tele empiece el juego. Esta pantalla cambia sola.':'Conectando… Revisa que tengas internet.'}</p>${codigo?`<p>Código: <b>${codigo}</b></p>`:''}${B(WEB?'Cambiar código':'Cambiar aparato','cambiarRol','','suave')}</div></section>`;
 return `<section class="portada"><div class="titulo"><h1>La travesura de Chiripa</h1><label for="equipo">Nombre del equipo<input id="equipo" maxlength="28" placeholder="Los Cascabeleros" value="${esc(equipo)}" autocomplete="off"></label><div class="fila">${B(seguro?'¿Seguro? Se borra el avance':'Empezar','nueva','','grande')}${hay?B('Seguir la partida','volver','','suave'):''}${B('Cambiar aparato','cambiarRol','','suave')}</div></div></section>`}
G.volver=()=>{enInicio=false;menu=false;seguro=0;if(meta()?.fase=='juego')dice=sala().dice;musica()};G.alInicio=()=>{enInicio=true;menu=false;seguro=0;abre=null};
const listo=()=>D['q_'+cid]?.run==meta()?.run&&!D['q_'+cid].edita;
const quienes=()=>{const l=equipoDe();return l.length?`<ul class="quienes">${l.map(q=>`<li>${esc(q.nom)}${q.n>1?` <small>(${q.n})</small>`:''}</li>`).join('')}</ul>`:''};
const registro=()=>`<section class="intro"><img src="img/salta.webp" alt=""><div class="hoja"><h2>¿Quién eres?</h2><label for="nombre">Tu nombre o apodo<input id="nombre" maxlength="16" placeholder="Duende ${equipoDe().length+1}" value="${esc(nombre)}" autocomplete="off"></label><div class="cuantas"><span>¿Cuántas personas usan este aparato?</span>${B('−','menosYo','','red','aria-label="Menos"')}<output>${cuantos}</output>${B('+','masYo','','red','aria-label="Más"')}</div>${B('Listo','soy','','grande')}</div></section>`;
function intro(){const m=meta();
 if(rol=='control')return !listo()?registro():`<section class="intro"><img src="img/risa.webp" alt=""><div class="hoja"><h2>¡Ya estás dentro!</h2>${como()}<p><b>Ya llegaron:</b></p>${quienes()}<div class="fila">${B('¡Ya estamos todos!','jugar','','grande')}${B('Cambiar mi nombre','editar','','suave')}</div></div></section>`;
 const tv=rol=='tele';
 return `<section class="intro ${tv?'conqr':''}"><img src="img/risa.webp" alt=""><div class="hoja"><h2>${esc(m.eq)}</h2><p class="grande">${tv?'¡Hola! Soy Chiripa y escondí los cuatro cascabeles del trineo. ¿Los quieren? ¡Búsquenlos!':FRASES.intro}</p>${tv?`<div class="entrar"><div>${WEB?`<p><b>Escaneen el código con la cámara de su celular.</b> No necesitan cuenta.</p><p>O abran ${esc(corto())} y escriban <strong class="cod">${codigo}</strong></p>`:'<p><b>En los celulares y iPads:</b> abran este mismo enlace con la misma cuenta de Claude, y elijan “Jugar con tele y celulares” y “Es un celular o iPad”.</p>'}<p><b>${lugares().length?`Ya son ${lugares().length}:`:'Aquí van a salir sus nombres.'}</b></p>${quienes()}</div>${WEB?RED.qr(enlace()):''}</div>`:como()}${B('¡A jugar!','jugar','','grande')}</div></section>`}
const POSRELOJ=[81.6,29,5.4,10.6];
function escena(){const s=cuarto(),n=C();return `<i class="halo" style="background-image:url(img/${s.img}.jpg)"></i><div class="cuadro"><img class="fondo" src="img/${s.img}.jpg" alt="${s.n}" draggable="false">${s.img=='cocina'?`<i class="pared" style="left:${POSRELOJ[0]}%;top:${POSRELOJ[1]}%;width:${POSRELOJ[2]}%;height:${POSRELOJ[3]}%">${relojDib()}</i>`:''}${s.o.map(([id,nn,r])=>{const c=AC[id].cerrado?.(ctx()),l=ok(id);return `<button class="cosa ${r[0]+r[2]/2>89?'orilla':r[0]+r[2]/2<8?'orilla2':''} ${l?'lista':c?'cerrada':''} ${AC[id].info?'info':''}" data-a="abre" data-v="${id}" style="left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%"><span>${nn}${l?' ✓':''}</span></button>`}).join('')}${rol!='tele'&&lente?s.oro.map(([x,y],i)=>{const g=`g_${n}_${i}`;return ok(g)?'':`<button class="oro" data-a="oro" data-v="${g}" style="left:${x}%;top:${y}%" aria-label="Galleta dorada">${galleta('estrella')}</button>`}).join('')+mias(n).map(p=>{const[x,y]=s.pap[p.j];return `<button class="papel" data-a="papel" data-v="${p.k}-${p.h}" style="left:${x}%;top:${y}%;rotate:${(p.j*47)%40-20}deg" aria-label="Papelito">${papelito(p.h!='ab')}</button>`}).join(''):''}${s.img=='nieve'||s.img=='hangar'?`<div class="copos">${veces(18,i=>`<i style="left:${(i*37)%100}%;animation-duration:${7+i%5}s;animation-delay:-${(i*1.7)%9}s"></i>`)}</div>`:''}</div>`}
const items=s=>SALAS[s].o.map(o=>o[0]).filter(id=>COSAS[id]&&ok(id));
const cosita=id=>`<article class="cosita"><h3>${COSAS[id].n}</h3>${id=='horno'?mensajeros():''}<p>${COSAS[id].t}</p></article>`;
const listaNotas=s=>{const l=notasDe(s);return l.length?`<ul class="notas">${l.map(t=>`<li>${t}</li>`).join('')}</ul>`:''};
const hojaLibreta=s=>{const f=faltan(s),q=[...new Set(f.map(p=>p.de))].filter(c=>c&&c!=cid);return `${listaNotas(s)||'<p>Aquí se guardan los papelitos que encuentren. Pónganse los lentes para buscarlos.</p>'}${rol!='solo'&&f.length&&q.length?`<p class="faltan">Le${q.length>1?'s':''} falta encontrar: <b>${q.map(c=>esc(nom(c))).join(', ')}</b></p>`:''}${items(s).map(cosita).join('')}`};
/* en la tele, con un reto abierto, solo se ven en grande los papelitos y objetos de ese reto */
const PREF={horno:'Del horno',olla:'Del ponche',puerta:'Del vidrio',ventana:'Del vidrio',reloj:'Del reloj',alacena:'De la alacena|Del reloj',tren:'Del tren',campanas:'De las campanas',robot:'De Tuercas',repisa:'De Tuercas',cartas:'De las cartas',paquete:'Del paquetote|De los niños',munecos:'De los muñecos',granero:'Del granero',canelo:'De Canelo',carga:'De los regalos',estrella:'De la estrella',tablero:'De la contraseña',porras:'Del trineo'},TRAIDO={puerta:['horno'],robot:['tren','campanas'],paquete:['telegrafo']};
const hojaReto=()=>{const s=cuartoDe(abre),l=notasDe(s).filter(t=>PREF[abre]?.split('|').some(p=>t.replace(/^<em>.*?<\/em> /,'').startsWith(p)||t.startsWith('<em>')));return `${l.length?`<ul class="notas">${l.map(t=>`<li>${t}</li>`).join('')}</ul>`:''}${(TRAIDO[abre]||[]).filter(ok).map(cosita).join('')}`};
const chips=()=>S()?`<div class="cuartos" role="group" aria-label="Cuartos">${veces(S()+1,i=>B(['Cocina','Taller','Correo','Nieve','Trineo'][i],'cuarto',i,i==C()?'on':''))}</div>`:'';
function guia(){const m=mias(C()).length,f=faltan(C());
 if(rol=='tele')return f.length?'Pónganse los lentes en sus aparatos y busquen sus papelitos.':'Lean los papelitos y abran los retos desde sus aparatos.';
 if(m)return lente?`Toca ${m>1?`los ${m} papelitos que brillan`:'el papelito que brilla'}. ${innerWidth<761?'Arrastra el cuarto de lado para verlo todo.':''}`:`Te falta${m>1?`n ${m} papelitos`:' 1 papelito'} en este cuarto. Ponte los lentes.`;
 return f.length?'Ya tienes los tuyos. Lee la libreta mientras los demás buscan.':'Ya están los papelitos. Lee la libreta y toca los puntos del cuarto.'}
function panel(){const cab=t=>`<div class="cabeza"><h2>${t}</h2>${B('Cerrar','cierra','','cerrar')}</div>`;
 if(menu)return `${cab('Menú')}<div class="cuerpo menu">${rol!='control'?B(SON.mudo()?'Prender la música':'Apagar la música','mudo')+B('Repetir lo que dijo Chiripa','repite'):''}${B('¿Cómo se juega?','como')}${rol=='control'?B(todos?'Ver solo mis papelitos':'¿Falta alguien? Ver los papelitos de todos','todos')+B('Cambiar mi nombre','editar'):''}${codigo?`<p>Código de la sala: <b>${codigo}</b></p>`:''}${rol!='control'?B('Ir a la portada','alInicio'):''}${B('Cambiar este aparato','cambiarRol','','suave')}</div>`;
 if(hallado){const t=texto(...hallado);return `${cab('¡Un papelito!')}<div class="cuerpo"><div class="hallazgo">${t}</div><p>${rol=='solo'?'Ya quedó en la libreta.':'Léelo en voz alta. También quedó en la libreta de todos.'}</p>${B('Seguir','leido','','grande')}</div>`}
 if(libreta)return `${cab('Libreta: '+minus(cuarto().n))}<div class="cuerpo">${S()?`<div class="fila">${veces(S(),i=>`<i class="cas">${casca(SALAS[i].cas)}</i>`)}</div>`:''}${hojaLibreta(C())}</div>`;
 const p=AC[abre];if(!p)return'';const d=doc(abre),c=ctx(),x=p.cerrado?.(c),fr=freno(abre);let h;
 if(p.info)h=p.ver(null,c);else if(d.ok)h=`<div class="hecho"><img src="img/salta.webp" alt=""><p class="grande">${p.fin}</p></div>${p.gala?p.gala(d.e):''}${COSAS[abre]?cosita(abre):''}${abre=='cartas'?cartasLeidas():''}`;
 else if(x)h=chiri('piensa',x);else{try{h=p.ver(d.e,c)}catch{h='<p>Algo se enredó aquí. Cierren y vuelvan a abrir.</p>'}
  if(fr)h=`<p class="freno">Chiripa se está riendo. Aprovechen para pensar: <b id="espera">${fr}</b></p>`+h;
  const P=PISTAS[abre],t=x=>x=='@tren'?'Pongan las vías marcadas de verde, en ese orden, hasta el túnel.':x=='@canelo'?'Ahora todos ven todo el hielo con los lentes.':x;h+=`<div class="pistas">${P.slice(0,d.pis).map((x,i)=>`<p><b>Pista ${i+1}.</b> ${t(x)}</p>`).join('')}${d.pis<3&&rol!='tele'?B(d.pis==2?'Díganos ya la respuesta':d.pis?'Otra pista':'Una pista, Chiripa','pista','','pista'):''}</div>`}
 const n=rol!='tele'&&!d.ok&&!x&&listaNotas(cuartoDe(abre));
 return `${cab(p.t)}<div class="cuerpo p-${abre} ${fr&&!d.ok?'frenado':''}">${n&&!p.info?`<details class="ojo" ${ojo?'open':''}><summary>Papelitos de este cuarto</summary>${n}</details>`:''}${h}</div>`}
let ojo=false;
function capa(){const m=meta(),s=sala();if(m.fase=='fin'){const o=oros(),pi=Object.entries(D).reduce((n,[k,d])=>AC[k]&&d.run==m.run?n+(+d.pis||0):n,0),t=o>=10?'Leyendas del taller':o>=6?'Duendes de primera':o>=3?'Ayudantes oficiales de Santa':'Compas de Chiripa';
  return `<section class="final"><div class="cinta"><h1>¡El trineo voló!</h1><p class="grande">${FRASES.fin}</p><div class="diploma"><h2>${esc(m.eq)}</h2><b>${t}</b>${quienes()}<p>${reloj()==1?'1 minuto':reloj()+' minutos'} jugando, ${o} de 10 galletas doradas y ${pi} ${pi==1?'pista':'pistas'} de Chiripa.</p></div><p class="foto">Tradición de escape room: ¡foto de todo el equipo frente a la tele!</p>${rol!='tele'?`<div class="fila">${B('Jugar otra vez',WEB&&rol=='control'?'cambiarRol':'alInicio','','suave')}</div>`:''}</div></section>`}
 if(comoVer)return `<section class="intro"><div class="hoja">${como()}${B('Seguir jugando','como','','grande')}</div></section>`;
 if(S()<4&&ok(s.meta))return `<section class="premio"><div class="hoja"><div class="festejo"><div class="girito">${casca(s.cas)}</div>${AC[s.meta].gala?AC[s.meta].gala(doc(s.meta).e):'<img src="img/salta.webp" alt="">'}</div><h2>${['¡El primer cascabel!','¡El segundo cascabel!','¡El tercer cascabel!','¡El cuarto cascabel!'][S()]}</h2><p>${AC[s.meta].fin}</p><p>Trae algo grabado. Guárdenlo bien.</p>${B('Vamos: '+minus(SALAS[S()+1].n),'sigue','','grande')}</div></section>`;return''}
const LUGARES=['#escena','#panel','#barra','#lado'];
function pinta(){const m=meta(),ini=!rol||!m||enInicio,b=document.body,callado=!charla||Date.now()-tDice>16e3,panelOn=abre||libreta||menu||hallado;
 b.className=[rol||'sinrol',ini?'inicio':m.fase,lente&&!ini?'lente':'',!ini&&panelOn?'conpanel':'',b.classList.contains('entra')?'entra':'',callado&&!(rol=='tele'&&abre)?'callado':''].join(' ');
 const sola=h=>{pon('#capa',h);LUGARES.forEach(q=>pon(q,''));ajusta()};
 if(ini)return sola(inicio());
 if(m.fase=='intro')return sola(intro());
 if(m.fase=='fin')return sola(capa());
 if(rol=='control'&&!listo())return sola(registro());
 pon('#capa',capa());pon('#escena',escena());
 const tv=rol=='tele';
 pon('#lado',`<header><h1>${cuarto().n}</h1><p>${cuarto().obj}</p>${cascabeles()}</header>${tv?'':chips()}<p class="guia">${guia()}</p>${chiri(pose,dice||sala().dice)}<div class="hojita"><div class="jugo">${tv&&abre?hojaReto():hojaLibreta(C())}</div></div>`);
 pon('#panel',panel());
 const n=notasDe(C()).length+items(C()).length,mi=mias(C()).length;
 pon('#barra',tv?`<span>${esc(m.eq)}</span><span>${reloj()} min</span><span>Galletas doradas: ${oros()} de 10</span>${codigo?`<span>Para entrar: ${esc(corto())} <b>${codigo}</b></span>`:''}${SON.listo()?'':B('Activar el sonido','despierta','','suena')}`:B(lente?'Quitarse los lentes':'Ponerse los lentes','lente','','lentes '+(lente?'on':mi?'llama':''))+B(`Libreta${n?` (${n})`:''}`,'libreta','',libreta?'on':'')+B('Menú','menu','',menu?'on':''));
 if(!tv)b.style.setProperty('--barra',$('#barra').offsetHeight+'px');
 ajusta();centra();if($('[data-tiro],.aro')&&!cuadro)cuadro=requestAnimationFrame(mueve)}
/* en el teléfono el cuarto empieza centrado */
let vistoC='';function centra(){const e=$('#escena'),k=C()+'-'+S();if(vistoC!=k&&e.scrollWidth>e.clientWidth+4){vistoC=k;e.scrollLeft=(e.scrollWidth-e.clientWidth)*(C()==0?.18:.5)}}
/* Agranda o encoge para que quepa completo: siempre en la tele, y en iPad para llenar la pantalla. */
let zK='',zA='',zMin=9,zL='';
function ajusta(){const tv=rol=='tele';
 if(tv||innerWidth>760)for(const q of document.querySelectorAll('#capa .hoja')){const x=q.parentElement;if(q._k==q.innerHTML.length+'x'+innerHeight+'x'+innerWidth)continue;q._k=q.innerHTML.length+'x'+innerHeight+'x'+innerWidth;let g=1.1;do q.style.zoom=g-=.05;while(g>.5&&x.scrollHeight>x.clientHeight+1)}
 if(tv){const h=$('.hojita'),j=$('.jugo'),k=h&&h.innerHTML.length+abre+innerHeight+$('#lado')._h.length;if(h&&k!=zL){zL=k;let g=1.5;do j.style.zoom=g-=.05;while(g>.45&&h.scrollHeight>h.clientHeight+1)}}
 const p=$('#panel'),c=p.querySelector('.cuerpo');if(!c)return;const id=abre+ok(abre)+libreta+menu+!!hallado+innerWidth+'x'+innerHeight;
 if(!tv&&innerWidth<761){c.style.zoom='';return}const k=id+p._h+lente;if(k==zK&&c.style.zoom)return;zK=k;if(id!=zA){zA=id;zMin=9}
 let a=tv?.45:.85,b=Math.min(zMin,1.5);const cabe=z=>{c.style.zoom=z;return p.scrollHeight<=p.clientHeight+1&&c.scrollWidth<=c.clientWidth+1};if(!cabe(b)){for(let i=0;i<6;i++){const m=(a+b)/2;cabe(m)?a=m:b=m}c.style.zoom=zMin=a}else zMin=b}
addEventListener('resize',()=>{vistoC='';zL='';ajusta()});document.fonts?.ready.then(()=>{zK='';zL='';zMin=9;ajusta()});

/* ---------- tiro al granero y porras con ritmo ---------- */
let cuadro=0,tiro=null;const RITMO=1300;
const blanco=(i,t)=>[50+39*Math.sin(t*[.8,1.05,.7,.95,1.15][i]+i*1.9),[13,29,45,61,77][i]];
function mueve(){cuadro=0;const z=$('[data-tiro]'),aro=$('.aro'),t=performance.now()/1000;if(!z&&!aro){tiro=null;return}
 if(z){z.querySelectorAll('.blanco').forEach((b,i)=>{const[x,y]=blanco(i,t);b.style.left=x+'%';b.style.top=y+'%'});const bola=z.querySelector('.bola');
  if(tiro){const f=(t-tiro.t)/.5;bola.style.cssText=`opacity:1;left:${50+(tiro.x-50)*f}%;top:${104+(tiro.y-104)*f}%;scale:${2-1.1*f}`;if(f>=1){const{x,y}=tiro;tiro=null;bola.style.opacity=0;const i=BLANCOS.findIndex((_,i)=>{const[a,b]=blanco(i,t);return Math.hypot(a-x,(b-y)*1.05)<9});if(i>=0){z.querySelectorAll('.blanco')[i].animate?.([{scale:1},{scale:1.6,rotate:'40deg'},{scale:1}],{duration:320});actua('da',BLANCOS[i])}else SON.fx('nieve');pinta()}}}
 if(aro)aro.style.scale=1+1.6*(1-(Date.now()%RITMO)/RITMO);
 cuadro=requestAnimationFrame(mueve)}
function lanza(e,z){if(rol=='tele'||tiro||freno('granero')||ok('granero'))return;const r=z.getBoundingClientRect();tiro={x:(e.clientX-r.left)/r.width*100,y:(e.clientY-r.top)/r.height*100,t:performance.now()/1000};SON.fx('tic')}
let mandaP=0,ultimoG=0;function porra(b){if(abre!='porras'||ok('porras')||AC.porras.cerrado(ctx())||rol=='tele')return;const f=Date.now()/RITMO,g=Math.round(f),lejos=Math.abs(f-g)*RITMO,bien=lejos<190&&g!=ultimoG;if(bien)ultimoG=g;nPorra=Math.max(0,Math.max(nPorra,doc('p_'+cid).n||0)+(bien?1:-1));
 b.classList.remove('si','nop');void b.offsetWidth;b.classList.add(bien?'si':'nop');D['p_'+cid]={run:meta().run,rev:Math.max(Date.now(),(D['p_'+cid]?.rev||0)+1),n:nPorra};if(!bien)D['p_'+cid].n=nPorra;SON.fx(bien?'casi':'tic');navigator.vibrate?.(bien?30:8);if(!mandaP)mandaP=setTimeout(()=>{mandaP=0;cola.add('p_'+cid);escribe()},400);llenas();pinta()}
function llenas(){if(meta()&&!ok('porras')&&ok('tablero')&&porras()>=metaPorras()){const d=structuredClone(doc('porras'));d.ok=Date.now();guarda('porras',d)}}

addEventListener('pointerdown',e=>{SON.despierta();const p=e.target.closest?.('[data-porra]');if(p){e.preventDefault();porra(p)}const z=e.target.closest?.('[data-tiro]');if(z){e.preventDefault();lanza(e,z)}});
addEventListener('contextmenu',e=>{if(e.target.closest?.('[data-tiro],[data-porra],.cuadro'))e.preventDefault()});
/* arrastrar con el ratón también mueve el cuarto */
addEventListener('pointermove',e=>{const l=e.pointerType=='mouse'&&e.buttons==1&&e.target.closest?.('#escena');if(l)l.scrollLeft-=e.movementX});
addEventListener('toggle',e=>{if(e.target.matches?.('.ojo')){ojo=e.target.open;zK='';ajusta()}},true);
addEventListener('click',e=>{SON.despierta();if(!e.detail){const p=e.target.closest('[data-porra]');if(p)porra(p)}
 const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const{a,v}=b.dataset,enReto=b.closest('.cuerpo')&&!b.closest('.pistas,.menu')&&abre&&!hallado&&!libreta&&!menu;if(enReto)actua(a,v);else if(Object.hasOwn(G,a))G[a](v);pinta()});
addEventListener('input',e=>{if(e.target.id=='equipo')equipo=e.target.value;if(e.target.id=='nombre')nombre=e.target.value});
addEventListener('keydown',e=>{if(e.key=='Escape'&&(abre||libreta||menu||hallado)){G.cierra();pinta()}if(e.key=='Enter'){const a={codsala:'entrar',nombre:'soy',equipo:'nueva'}[e.target.id];if(a){G[a]();pinta()}}});
let ta;function aviso(t){const n=$('#aviso');n.textContent=t;n.classList.add('on');clearTimeout(ta);ta=setTimeout(()=>n.classList.remove('on'),3800)}
function fiesta(n){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const f=$('#fiesta');f.innerHTML=veces(n,i=>`<i style="left:${Math.random()*100}%;background:${['#f2b632','#e2412b','#2c9a4b','#fff4dc','#1f7fd6'][i%5]};animation-duration:${1.8+Math.random()*2}s;animation-delay:${Math.random()*.7}s;--g:${Math.random()*900|0}deg"></i>`);clearTimeout(fiesta.t);fiesta.t=setTimeout(()=>f.innerHTML='',4800)}

/* ---------- arranque ---------- */
if(WEB)addEventListener('hashchange',()=>{const c=RED.limpia(location.hash.slice(1));if(RED.vale(c)&&c!=codigo)location.reload()});
SON.avisar(()=>{musica();pinta()});setInterval(()=>{if(rol=='tele'&&meta()?.fase=='juego')pinta()},20000);
async function conecta(){const lim=setTimeout(()=>{if(!db){vivo=true;pinta()}},12000),solo=()=>{clearTimeout(lim);vivo=true;pinta()};
 if(WEB&&(!codigo||rol=='solo'||!rol))return solo();const este=rol;let R=null;
 if(WEB){R=await RED.abre(codigo,cid,rol,b=>{if(b==enRed)return;enRed=b;if(!b&&vivo)aviso('Se cortó la conexión. Vuelve sola en unos segundos.');pinta()});if(rol!=este){R.cierra();return clearTimeout(lim)}red=R}
 if(!WEB&&!window.claude?.use)return solo();
 (WEB?Promise.resolve(R.room):claude.use('room')).then(r=>{room=r;if(!r)return;r.on('nota',m=>{const i=(m?.data??m)?.i;if(rol!='control'&&i>=0&&i<5)SON.campana(i|0)});r.onPeers(c=>{hayTele=c.peers.some(p=>p.presence?.rol=='tele')});if(rol)r.presence({rol})?.catch?.(()=>{})}).catch(()=>{});
 const x=WEB?R.db:await claude.use('db').catch(()=>null);if(!x)return solo();
 x.collection('partida2').onSnapshot(q=>{if(WEB&&red!=R)return;const fresco=!q.metadata?.fromCache,docs=q.docs.map(d=>{try{return[d.id,JSON.parse(d.data().j)]}catch{return null}}).filter(d=>d&&d[1]?.run).sort((a,b)=>(b[0]=='meta')-(a[0]=='meta'));
  const primera=!vivo;if(primera&&!fresco)return;docs.forEach(([id,d])=>{if(id=='p_'+cid&&!primera)return;aplica(id,d,!primera)});
  if(primera){clearTimeout(lim);db=x;vivo=true;const r=new Map(docs);for(const k of Object.keys(D))if(D[k].run==meta()?.run&&(r.get(k)?.run!=D[k].run||r.get(k).rev<D[k].rev))cola.add(k);if(rol=='control')enInicio=false;cambioFoco();musica();if(meta()?.fase=='juego'&&!dice)dice=sala().dice;escribe()}
  else if(!db){db=x;escribe()}
  llenas();pinta()},solo)}
function arranca(h){D=mem.get('D')||{};if(!D.meta?.run)D={};rol=h?.rol??(ROLES.includes(location.hash.slice(1))?location.hash.slice(1):null);equipo=h?.equipo||'';
 if(WEB){const w=mem.get('web'),c=RED.limpia(location.hash.slice(1)),viva=w&&Date.now()-w.t<HORAS;rol=null;if(RED.vale(c)){rol=viva&&w.sala==c?w.rol:'control';enSala(c);if(rol!='solo')mem.set('web',{rol,sala:c,t:Date.now()})}else if(viva&&(w.rol=='solo'||RED.vale(w.sala))){rol=w.rol;enSala(w.sala||'solo')}}
 enInicio=h?.enInicio??(!rol||!D.meta);if(rol=='control')enInicio=false;lente=!!h?.lente;abre=h?.abre||null;cu=h?.cu??null;if(D.meta)dice=sala().dice;if(rol){SON.activo(rol!='control');musica()}pinta();conecta()}
try{window.claude?.hot?.snapshot(()=>({rol,equipo,enInicio,lente,abre,cu}))}catch{}
window.claude?.hot?.ready?window.claude.hot.ready(arranca):arranca(window.claude?.hot?.data);
}
