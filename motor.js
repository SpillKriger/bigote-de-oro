// Estado compartido, pantallas y eventos.
{
const $=q=>document.querySelector(q),esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
MOV.tema('#3b1430','#f8edd3','#ffd05c',"Ranchers,'Arial Black',sans-serif");
const mem={get(k){try{return JSON.parse(localStorage.getItem('sospecho-'+k))}catch{return null}},set(k,v){try{localStorage.setItem('sospecho-'+k,JSON.stringify(v))}catch{}}};
/* versión abierta (página web propia): sala con código en vez de cuenta */
const WEB=typeof RED!='undefined'&&!window.claude;let sala='',red=null,enRed=true,codigoMal=false;
const enlace=()=>location.origin+location.pathname+'#'+sala,corto=()=>(location.host+location.pathname).replace(/\/$/,'');
function enSala(c){if(mem.get('sala')!=c){D={};mem.set('D',D);mem.set('sala',c)}sala=c=='solo'?'':c}
function sueltaRed(){red?.cierra();red=null;db=null;room=null;vivo=false;cola.clear();hayTele=false}
function webRol(v){sueltaRed();if(v=='solo'){enSala('solo');vivo=true}
 else if(v=='tele'){const m=D.meta,sigue=RED.vale(mem.get('sala')||'')&&m&&m.fase!='fin'&&Date.now()-m.rev<8*36e5;enSala(sigue?mem.get('sala'):RED.nuevo())}
 mem.set('web',{rol:v,sala,t:Date.now()});if(v!='solo')conecta()}
function entraCodigo(c){c=RED.limpia(c);if(!RED.vale(c)){codigoMal=true;return false}codigoMal=false;enSala(c);try{history.replaceState(null,'','#'+c)}catch{}return true}
const cid=mem.get('cid')||Math.random().toString(36).slice(2,9);mem.set('cid',cid);
const ROLES=['tele','control','solo','invitado'];
let D={},db=null,sinCuenta=false,room=null,hayTele=false,rol=null,vivo=false,enInicio=true,equipo='',num=4,seguro=0;
let vista='busca',det=null,zona=0,zoom=1,fase2='',dice='',pose='presume',hallado=null,menu=false,ayudaB=0,nGrito=0,toques=0;
let verDatos=false,varios=false,comoVer=false,soloMira=false,carta=true,cual='',practico=false,inv=mem.get('inv')||{n:4,d:0,s:-1,h:[]};

/* ---------- partida: un documento por reto, por objeto hallado y por aparato ---------- */
const meta=()=>rol=='invitado'?{run:1,fase:'juego',sala:Math.max(0,inv.s),n:inv.n,eq:''}:D.meta;
const S=()=>Math.max(0,Math.min(4,+meta()?.sala||0)),nivel=()=>NIVELES[S()],N=()=>Math.max(1,Math.min(15,+meta()?.n||1));
const doc=id=>D[id]?.run===meta()?.run&&D[id]||{run:meta()?.run,rev:0,ok:0,pis:0,err:0,e:AC[id]?.ini?.()??{}};
const ok=id=>!!doc(id).ok;
const cola=new Set;let escribiendo=false;
async function escribe(){if(!db||escribiendo||!vivo||rol=='invitado')return;escribiendo=true;
 while(cola.size){const id=[...cola][0];cola.delete(id);const d=D[id];if(!d)continue;try{await db.doc('partida/'+id).set({run:d.run,rev:d.rev,j:JSON.stringify(d)})}catch(e){cola.add(id);aviso(/permission|denied|forbid/i.test(e?.code+' '+e?.message)?'Este aparato no usa la misma cuenta. Entra como invitado.':'Se cortó la conexión. Aquí pueden seguir jugando.');setTimeout(()=>{escribe()},5000);break}}
 escribiendo=false}
function guarda(id,d){d.rev=Math.max(Date.now(),(D[id]?.rev||0)+1);d.run??=meta()?.run;aplica(id,d,true);cola.add(id);escribe()}
function aplica(id,d,pasa){const a=D[id];if(id=='meta'){if(a&&a.run>d.run)return;if(a&&a.run==d.run&&a.rev>=d.rev)return;const otra=a?.run!=d.run;D.meta=d;if(otra&&a)for(const k of Object.keys(D))if(k!='meta'&&D[k].run!=d.run)delete D[k];mem.set('D',D);if(pasa)cambioMeta(otra?null:a,d);return}
 if(a&&a.run==d.run){if(a.rev>=d.rev)return;if(a.ok&&!d.ok&&AC[id])d.ok=a.ok}else if(a&&a.run>d.run)return;
 D[id]=d;mem.set('D',D);if(!pasa||d.run!=D.meta?.run)return;const v=a?.run==d.run?a:null;
 if(id[0]=='h'&&id[1]=='_'){if(!v&&+id.split('_')[1]==S()&&rol!='invitado')llego(d);return}
 if(AC[id]){if(d.ok&&!v?.ok)resuelto(id);else if((d.err||0)>(v?.err||0))fallo(id);else if(d.por!=cid&&rol=='tele'&&id!='melodia')SON.fx('clic')}}

/* ---------- datos ---------- */
const sabidos=()=>{const s=new Set;if(rol=='invitado'){for(const j of inv.h)susDatos(j,N()).forEach(i=>s.add(i));return s}
 for(const[k,d]of Object.entries(D))if(k.startsWith('h_'+S()+'_')&&d.run==D.meta?.run)(d.d||[]).forEach(i=>s.add(i));return s};
const hallada=(j,s=sabidos())=>susDatos(j,N()).every(i=>s.has(i));
const faltanDe=(d,s=sabidos())=>suyos(d,N()).filter(j=>!hallada(j,s));
const encuentra=(j,quien)=>{if(rol=='invitado'){inv.h.push(j);mem.set('inv',inv)}else guarda(`h_${S()}_${j}`,{ok:1,d:susDatos(j,N()),det:quien,por:cid})};
function llego(d){if(rol=='tele'){SON.fx('casi',1+sabidos().size/15*.35);MOV.pulso('#pizarra');aviso(`¡El detective ${d.det+1} encontró ${d.d.length>1?d.d.length+' datos':'un dato'}!`);if(sabidos().size==15)setTimeout(()=>{SON.fx('cofre');di('¡Ya están los 15 datos! Ahora sí, a pensar todos juntos.','presume')},900)}}
const mios=()=>{if(rol=='invitado')return[inv.d];if(rol=='solo')return[...Array(N()).keys()];const q=doc('q_'+cid).nums||[];return N()==1?[0]:q.filter(d=>d<N())};
const tomados=()=>{const m=new Map;for(const[k,d]of Object.entries(D))if(k.startsWith('q_')&&d.run==D.meta?.run)(d.nums||[]).forEach(x=>m.set(x,k.slice(2)));return m};
function eligeDet(){const l=mios(),s=sabidos();if(!l.length){det=null;return}if(det==null||!l.includes(det)||!faltanDe(det,s).length)det=l.find(d=>faltanDe(d,s).length)??det??l[0];if(!l.includes(det))det=l[0]}
/* qué objeto toca buscar ahora: primero los propios; al terminar, se puede ayudar a otro */
let ayudo=null;const objetivo=()=>{const s=sabidos();const q=ayudo!=null?faltanDe(ayudo,s):[];if(q.length)return[q[0],ayudo];ayudo=null;if(det==null)return null;const f=faltanDe(det,s);return f.length?[f[0],det]:null};

/* ---------- lo que pasa cuando algo cambia ---------- */
const gritos=()=>Object.entries(D).reduce((s,[k,d])=>k.startsWith('p_')&&d.run==D.meta?.run?s+(+d.n||0):s,0);
const ctx=()=>({ok,tv:rol=='tele',pis:0,gritos:gritos()});
const RETOS=()=>S()==4?['coartadas','acusado','objecion']:[nivel().a,nivel().b];
const reto=()=>RETOS().find(id=>!ok(id))||RETOS().at(-1);
let tDice=0;function di(t,p='presume',v){dice=t;pose=p;tDice=Date.now();clearTimeout(di.t);di.t=setTimeout(()=>pinta(),19e3);if(v)SON.habla(v)}
function musica(){const m=D.meta;if(rol=='invitado')return;SON.musica(!m||m.fase=='intro'||m.fase=='arma'?'mus1':m.fase=='fin'?'mus2':fase2=='melodia'&&!ok('melodia')?null:nivel().mus)}
function cambioMeta(a,d){if(rol=='invitado')return;$('#aviso').classList.remove('on');if(!a||a.fase!=d.fase||a.sala!=d.sala){vista='busca';zona=0;zoom=1;menu=false;hallado=null;ayudo=null;ayudaB=0;seguro=0;det=null;fase2='';frenos={}}
 if(!a){nGrito=0;if(rol)enInicio=false;if(d.fase=='intro')di(FRASES.intro,'presume','voz1')}
 else if(d.fase=='juego'&&(a.fase!='juego'||a.sala!=d.sala))entra();
 else if(d.fase=='fin'&&a.fase!='fin'){di(FRASES.final,'grita');SON.fx('gana');setTimeout(()=>SON.habla('voz8'),2200);fiesta(160)}musica()}
function entra(){MOV.cortina('Nivel '+(S()+1)+' de 5',nivel().n);SON.fx('abre');di(nivel().dice,'presume','voz'+nivel().voz);SON.precarga(['voz'+(nivel().voz+1),'voz8','voz7'].slice(0,S()==4?3:1))}
let nb=0,nm=0;
function resuelto(id){$('#aviso').classList.remove('on');delete frenos[id];MOV.destello('#ffd23f',.5);const ultimo=id==RETOS().at(-1);fiesta(ultimo?120:50);
 if(id=='objecion'){if(D.meta.fase!='fin')setTimeout(()=>{if(D.meta.fase!='fin')guarda('meta',{...D.meta,fase:'fin',fin:Date.now()})},700+Math.random()*500);return}
 if(id=='melodia'){SON.tonada(HIMNO);di(AC.melodia.fin,'presume');return}
 if(id=='coartadas'){SON.fx('misterio');di(FRASES.giro,'grita');setTimeout(()=>SON.habla('voz7'),1400);return}
 if(id=='acusado'){SON.fx('gana');di(FRASES.objecion,'grita');return}
 const k=nb++%2;SON.fx(ultimo?'gana':'cofre');di(FRASES.bien[k],'presume');setTimeout(()=>SON.habla('bien'+(k+1)),ultimo?1800:900)}
/* tras un error hay que esperar: conviene pensar y no adivinar */
let frenos={},tFreno=0,tic3=0;const freno=id=>Math.max(0,Math.ceil(((frenos[id]||0)-Date.now())/1000));
const espera=(id,n)=>id=='acusado'?3:id=='velas'?5:Math.min(30,2+n*6);
function cuenta(){clearInterval(tFreno);tFreno=setInterval(()=>{const n=freno(reto()),e=$('#espera');if(e&&n){if(e.textContent!=n&&n<=3)SON.fx('tic',1.5-n*.12);e.textContent=n}if(!Object.keys(frenos).some(freno)){clearInterval(tFreno);frenos={};pinta()}else if(!n&&e)pinta()},250)}
function fallo(id){SON.fx('mal');frenos[id]=Date.now()+espera(id,doc(id).err||1)*1000;cuenta();MOV.destello('#b3261e',.28);if(id==fase2||rol!='tele'&&vista=='reto')$('#panel').animate?.([{transform:'translateX(0)'},{transform:'translateX(-12px)'},{transform:'translateX(10px)'},{transform:'translateX(0)'}],{duration:280});
 const b=AC[id].burla;aviso(typeof b=='function'?b(doc(id).e):b||'Casi. Prueben otra vez.');const n=nm++;di(FRASES.mal[(n>>1)%2],'busca');if(n%2==0&&!SON.hablando())setTimeout(()=>SON.habla('mal'+((n>>1)%2+1)),700)}
/* la tele enseña el reto mientras alguien lo tenga abierto */
function mira(){const f=D.foco;fase2=rol=='tele'?(f?.run==D.meta?.run&&f?.v&&f.s==S()?reto():''):vista=='reto'?reto():'';musica()}
const foco=v=>{if(rol=='control'||rol=='solo'){if(v||D.foco?.por==cid)guarda('foco',{v:v?1:0,s:S(),por:cid})}};

/* ---------- acciones ---------- */
const G={
 rol(v){rol=v;mem.set('rol',v);if(WEB)webRol(v);const m=D.meta;if(v=='invitado'){enInicio=false;SON.activo(false);return}if(m&&m.fase!='fin'&&Date.now()-m.rev<8*36e5)enInicio=false;SON.activo(v!='control');SON.despierta();if(v=='tele')document.documentElement.requestFullscreen?.().catch?.(()=>{});room?.presence({rol:v})?.catch?.(()=>{});if(!enInicio&&m?.fase=='intro')SON.habla('voz1');if(!enInicio&&m?.fase=='juego'&&!dice)dice=nivel().dice;musica()},
 entrar(){const c=$('#codsala')?.value;if(entraCodigo(c)){G.rol('control');enInicio=false}else aviso('Ese código no está completo. Son 6 letras y sale en la tele.')},
 cambiarRol(){if(WEB){sueltaRed();mem.set('web',null);try{history.replaceState(null,'',location.pathname)}catch{}}rol=null;menu=false;enInicio=true;SON.calla();SON.activo(false)},
 mas(){num=Math.min(15,num+1)},menos(){num=Math.max(1,num-1)},
 nueva(){if(D.meta&&!seguro&&D.meta.fase!='fin'){seguro=1;return}seguro=0;guarda('meta',{run:Math.max(Date.now(),(D.meta?.run||0)+1),rev:0,fase:'intro',sala:0,n:num,eq:equipo.trim().slice(0,28)||'Los Sabuesos'});enInicio=false},
 volver(){enInicio=false;menu=false;seguro=0;if(D.meta?.fase=='juego')dice=nivel().dice;musica()},alInicio(){enInicio=true;menu=false;seguro=0;num=N()},
 soy(v){v=+v;const t=tomados(),q=doc('q_'+cid).nums||[];if(t.has(v)&&t.get(v)!=cid){aviso(`El detective ${v+1} ya está en otro aparato.`);return}guarda('q_'+cid,{nums:q.includes(v)?q.filter(x=>x!=v):[...q,v].sort((a,b)=>a-b)});det=null;SON.fx('clic')},
 jugar(){if(D.meta.fase=='intro'){SON.calla();guarda('meta',{...D.meta,fase:'juego',ini:Date.now()})}},
 sigue(){if(S()<4&&ok(nivel().b)){SON.calla();guarda('meta',{...D.meta,sala:S()+1});guarda('foco',{v:0,s:S()})}},
 ve(v){if(vista!=v)MOV.entra(v=='busca'?'#vista':v=='reto'?'#panel':'#pizarra');vista=v;menu=false;hallado=null;foco(v=='reto');mira();SON.fx('clic')},menu(){menu=!menu;seguro=0},datos(){verDatos=!verDatos},varios(){varios=!varios},como(){comoVer=!comoVer;menu=false},carta(){carta=!carta;SON.fx('tic')},jugarAqui(){soloMira=false;if(document.fullscreenElement)document.exitFullscreen?.().catch?.(()=>{});G.rol('solo');enInicio=false;vista='busca'},seguirTele(){soloMira=false},
 det(v){det=+v;ayudo=null;hallado=null;ayudaB=0;toques=0},ayudar(v){ayudo=+v;ayudaB=0;toques=0},zona(v){zona=+v},zoom(v){zoom=Math.max(1,Math.min(3,zoom+(v=='+'?.6:-.6)));if(zoom<1.1)zoom=1},
 listo(){hallado=null;ayudaB=0;toques=0;eligeDet();$('#aviso').classList.remove('on')},
 pistaB(){ayudaB=Math.min(3,ayudaB+1);if(ayudaB==3)carta=false;SON.fx('casi');const o=objetivo();if(ayudaB==3&&o)zona=zonaDe(o[0])},
 pista(){const id=reto(),d=structuredClone(doc(id));if(d.pis<3){d.pis++;d.por=cid;guarda(id,d);SON.fx('casi')}},
 anota(){const i=$('#codigo'),c=+i.value,j=deCodigo(S(),c);if(j<0||j>=totalObj(N())){aviso('Ese número no es de este nivel. Revísenlo.');return}i.value='';if(hallada(j)){aviso('Ese dato ya estaba en la pizarra.');return}encuentra(j,deQuien(j,N()));aviso('¡Anotado en la pizarra!')},
 inspector(){if(reto()=='acusado'&&S()==4){actua('inspector');return}SON.fx('tic');aviso(['¿Qué me ven? ¿Traigo algo en la cara?','No me toquen el bigote. Es… de familia.','Yo no soy pista. Yo soy el jefe.','¡Achú! Perdón. La brillantina.'][nm++%4])},
 invN(v){inv.n=Math.max(1,Math.min(15,inv.n+ +v));inv.d=Math.min(inv.d,inv.n-1);inv.h=[];mem.set('inv',inv)},invD(v){inv.d=(inv.d+ +v+inv.n)%inv.n;inv.h=[];mem.set('inv',inv)},
 clave(){const t=($('#clave').value||'').trim().toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),s=NIVELES.findIndex(n=>n.clave.normalize('NFD').replace(/[\u0300-\u036f]/g,'')==t);if(s<0){aviso('Esa clave no abre nada. Está escrita en la tele.');return}inv.s=s;inv.h=[];$('#aviso').classList.remove('on');mem.set('inv',inv);det=inv.d;zona=0;zoom=1;ayudaB=0;menu=false},
 invSal(){inv.s=-1;mem.set('inv',inv);menu=false},
 mudo(){SON.silencio(!SON.mudo())},repite(){SON.calla();const m=D.meta;SON.habla(m?.fase=='intro'?'voz1':m?.fase=='fin'?'voz8':S()==4&&ok('coartadas')?'voz7':'voz'+nivel().voz);if(m?.fase=='juego')di(S()==4&&ok('coartadas')?FRASES.giro:nivel().dice)},
 cuantos(v){const n=Math.max(1,Math.min(15,N()+ +v));guarda('meta',{...D.meta,n})},despierta(){SON.despierta()}};
function actua(a,v){const id=reto(),p=AC[id];if(!p?.act?.[a]||ok(id)||S()<4&&capaPremio())return;if(freno(id)){navigator.vibrate?.(30);return}const d=structuredClone(doc(id));if(/^\d+$/.test(v))v=+v;const r=p.act[a](d.e,v);
 if(id=='melodia'&&a=='toca'){if(rol=='control'){room?.emit('nota',{i:v})?.catch?.(()=>{});if(!hayTele)SON.campana(v,true)}else SON.campana(v)}
 else if(r=='no'){SON.fx('tic');return navigator.vibrate?.(40)}else if(!r)SON.fx(/mas|menos|sube|baja/.test(a)?'tic':'clic');
 if(r=='ok')d.ok=Date.now();if(r=='mal')d.err=(d.err||0)+1;d.por=cid;guarda(id,d)}
/* tocar el escenario; GEMELOS: objetos repetidos en el otro lugar, que también valen */
const GEMELOS={'0-0':[[1,[0,48,8,28]]]};
let lupa=0,malos=[];
function busca(e,cu){if(Date.now()<lupa){SON.fx('tic');return}const o=objetivo(),r=cu.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;const en=([a,b,c,d],m)=>x>a-m&&x<a+c+m&&y>b-m*1.6&&y<b+d+m*1.6;
 const an=document.createElement('i');an.className='toque';an.style.left=x+'%';an.style.top=y+'%';cu.append(an);setTimeout(()=>an.remove(),1300);if(!o){aviso(mios().length?'Ya tienes todo lo tuyo. ¡Ve a la pizarra!':'Primero elige arriba qué detective eres.');return}
 const[j,q]=o,obj=objeto(S(),j);if(zonaDe(j)==zona&&en(obj[1],2)||(GEMELOS[S()+'-'+j]||[]).some(([z,q])=>z==zona&&en(q,1))){$('#aviso').classList.remove('on');hallado={j,q};malos=[];MOV.chispas(e.clientX,e.clientY,18);encuentra(j,q);SON.fx('caja');navigator.vibrate?.(60);fiesta(22);pinta();return}
 an.classList.add('no');an.dataset.t='Aquí no';toques++;malos=[...malos.filter(t=>Date.now()-t<6000),Date.now()];if(malos.length>3&&!practica()){malos=[];lupa=Date.now()+4000;const L=$('.lienzo');L?.classList.add('empanada');setTimeout(()=>{$('.lienzo')?.classList.remove('empanada')},4000);SON.fx('tic');aviso('Se empañó la lupa de tanto picar. Lee otra vez la adivinanza mientras se limpia.');return}const otro=[...Array(15).keys()].find(k=>k!=j&&zonaDe(k)==zona&&en(objeto(S(),k)[1],0));SON.fx('tic');
 aviso(practica()?'Toca justo donde brilla.':toques%6==5&&!ayudaB?'¿Atorado? Toca “Ayuda”: no resta nada.':otro!=null?`Eso es ${objeto(S(),otro)[0]}. Bonito, pero no es lo que buscas.`:NADA[toques%NADA.length])}

/* ---------- pantallas ---------- */
const pon=(q,h)=>{const n=$(q);if(n._h===h)return;const f=document.activeElement,k=n.contains(f)&&[f.dataset.a,f.dataset.v,f.id,f.value];n._h=h;n.innerHTML=h;if(k){const b=[...n.querySelectorAll('button,input')].find(b=>k[2]?b.id==k[2]:b.dataset.a==k[0]&&b.dataset.v==k[1]);if(b){if(b.tagName=='INPUT')b.value=k[3];b.focus({preventScroll:true})}}};
const Y=x=>x[0].toUpperCase()+x.slice(1),personas=n=>n==1?'1 persona':n+' personas';
const reloj=()=>{const m=D.meta;return m?.ini?Math.max(1,Math.round(((m.fin||Date.now())-m.ini)/60000)):0};
const cuantas=(n,a,b,t)=>`<div class="cuantas"><span>${t}</span>${B('−',a,b?-1:'','red','aria-label="Menos"')}<output>${n}</output>${B('+',b||'mas',b?1:'','red','aria-label="Más"')}</div>`;
const cabeza=x=>`<button class="cabeza ${x||''}" data-a="inspector" aria-label="Inspector Casimiro Sospecho"><img src="img/cabeza.webp" alt=""></button>`;
const como=()=>`<h2>Así se juega</h2><ol class="pasos"><li><i class="dib uno"></i><b>Busca</b><span>Lee la adivinanza y toca ese objeto en el dibujo.</span></li><li><i class="dib dos"><u>Es par.</u><u>Es menor que 5.</u></i><b>Junta datos</b><span>Cada objeto esconde datos. Se guardan en la pizarra.</span></li><li><i class="dib tres"><u>4</u><u>?</u><u>?</u></i><b>Resuelve el reto</b><span>Con los datos deduces la respuesta y pasas de nivel.</span></li></ol><p>Son cinco niveles. Piensen antes de probar: si fallan, toca esperar unos segundos. Si se atoran, pidan ayuda: no resta nada.</p>`;
/* qué toca hacer ahora, siempre a la vista */
function guia(){const s=sabidos().size,id=reto(),A=CONDATOS.includes(id),inv_=rol=='invitado';
 if(rol=='tele')return fase2?'':s<15&&A?['1','Busquen en sus aparatos: cada objeto da datos para la pizarra.']:['3',A?'¡Pizarra completa! Toquen “Reto” en un aparato y resuélvanlo juntos.':'Toquen “Reto” en un aparato para seguir.'];
 if(vista=='busca'){if(hallado)return['2','¡Bien! Ese dato sirve para el reto. Toca “Seguir”.'];if(objetivo())return['1','Lee la adivinanza y toca ese objeto en el dibujo.'];return inv_?['2','Lee tus datos en voz alta y mira la tele.']:s<15?['1','Falta que los demás encuentren sus objetos.']:['3','Ya tienes todos los datos. Toca “Reto”.']}
 if(vista=='pizarra')return s<15?['2',inv_?'Estos son tus datos. Léelos en voz alta.':`Con estos datos se resuelve el reto. Faltan ${15-s}: toca “Buscar”.`]:['3','La pizarra está completa. Toca “Reto”.'];
 return A&&s<15?['3',`Aún faltan ${15-s} datos. Es más fácil si primero los buscas todos.`]:['3',A?'Lee los datos y deduce la respuesta.':'Este reto no usa la pizarra: resuélvelo aquí mismo.']}
const barraGuia=()=>{const g=guia();return g?`<p class="guia"><b>Paso ${g[0]} de 3</b> ${g[1]}</p>`:''};
/* el primer objeto de cada aparato es de práctica */
const practica=()=>rol!='tele'&&S()==0&&!hallado&&ayudo==null&&!practico&&(rol=='invitado'?!inv.h.length:!Object.values(D).some(d=>d.det!=null&&d.por==cid&&d.run==D.meta?.run));
function inicio(){const m=D.meta,hay=m&&m.fase!='fin';
 if(!rol&&comoVer)return `<section class="intro"><div class="hoja">${como()}${B('Volver','como','','grande')}</div></section>`;
 if(!rol)return `<section class="portada"><div class="titulo"><h1>El caso del Bigote de Oro</h1>${WEB&&varios?`<p><b>¿Qué es este aparato?</b></p><div class="roles">${B('<b>Es la tele</b><span>Muestra el juego y el código para entrar</span>','rol','tele','principal')}</div><div class="anota"><label for="codsala">¿Es un celular? Escanea el código de la tele, o escríbelo aquí</label><div><input id="codsala" maxlength="6" autocapitalize="characters" autocomplete="off" placeholder="CÓDIGO">${B('Entrar','entrar')}</div></div><div class="fila">${B('Volver','varios','','suave')}</div>`:varios?`<p><b>Cada aparato tiene un papel.</b> ¿Qué es este?</p><div class="roles">${B('<b>La tele</b><span>Muestra el juego a todos y suena</span>','rol','tele')}${B('<b>Celular o iPad con mi cuenta de Claude</b><span>Sirve para jugar y se conecta con la tele</span>','rol','control')}${B('<b>Celular de un invitado</b><span>Con otra cuenta, o sin cuenta</span>','rol','invitado')}</div><div class="fila">${B('Volver','varios','','suave')}</div>`:`<p>Busca objetos, junta datos y resuelve el caso. De 1 a 15 personas.</p><div class="roles">${sinCuenta?B('<b>Soy invitado</b><span>Ya hay una partida en la tele</span>','rol','invitado','principal'):''}${B('<b>Jugar en este aparato</b><span>Una persona, o varias juntas</span>','rol','solo',sinCuenta?'':'principal')}${sinCuenta?'':B('<b>Jugar con tele y celulares</b><span>Para grupos grandes</span>','varios')}${B('<b>¿Cómo se juega?</b><span>Tres pasos, un minuto</span>','como','','claro')}</div>`}</div></section>`;
 if(WEB&&rol=='control'&&!m)return `<section class="portada"><div class="titulo"><h1>¡Ya casi entras!</h1><p>${enRed?'Esperando a que la tele empiece el caso. Esta pantalla cambia sola.':'Conectando… Revisa que tengas internet.'}</p><p>Código: <b>${sala}</b></p>${B('Cambiar código','cambiarRol','','suave')}</div></section>`;
 return `<section class="portada"><div class="titulo"><h1>El caso del Bigote de Oro</h1><label for="equipo">Nombre del equipo<input id="equipo" maxlength="28" placeholder="Los Sabuesos" value="${esc(equipo)}" autocomplete="off"></label>${cuantas(num,'menos','','¿Cuántos detectives?')}<p>${num==1?'Buscas 6 objetos por nivel.':porCabeza(num)==1?'Cada quien busca 1 objeto por nivel.':`Cada quien busca ${porCabeza(num)} objetos por nivel.`}</p><div class="fila">${B(seguro?'¿Seguro? Se borra el avance':'Empezar el caso','nueva','','grande')}${hay?B('Seguir la partida','volver','','suave'):''}${B('Cambiar aparato','cambiarRol','','suave')}</div></div></section>`}
function intro(){const m=D.meta,t=tomados(),n=N(),faltan=[...Array(n).keys()].filter(d=>!t.has(d));
 if(rol=='control')return `<section class="intro"><div class="hoja"><h2>¿Quién juega en este aparato?</h2><p>Toca tu número. Si comparten el aparato, toquen varios.</p><div class="numeros">${veces(n,d=>B(d+1,'soy',d,t.get(d)==cid?'on':t.has(d)?'otro':''))}</div><p>${faltan.length?`Faltan: ${faltan.map(d=>d+1).join(', ')}`:'¡Están todos!'}</p>${B('¡A investigar!','jugar','','grande')}</div></section>`;
 return `<section class="intro"><img src="img/presume.webp" alt=""><div class="hoja ${WEB&&rol=='tele'?'conqr':''}"><p class="cuento">Desapareció el Bigote de Oro y el inspector casi no ve. Tú vas a resolver el caso.</p>${como()}${rol=='tele'&&WEB?`<div class="entrar"><div><p><b>Escaneen el código con la cámara de su celular.</b> No necesitan cuenta.</p><p>O abran ${esc(corto())} y escriban <strong class="cod">${sala}</strong></p><p>Cada quien elige su número. Somos ${n}:</p><div class="numeros">${veces(n,d=>`<i class="${t.has(d)?'on':''}">${d+1}</i>`)}</div></div>${RED.qr(enlace())}</div>`:rol=='tele'?`<div class="entrar"><div><p><b>Con la cuenta de Claude de quien organiza:</b> abran el enlace y elijan “Jugar con tele y celulares” y luego “Celular o iPad con mi cuenta”.</p><p><b>Invitados con su propio celular:</b> ${QR?'escaneen el código y elijan':'abran el enlace y elijan'} “Soy invitado” o “Celular de un invitado”. Somos ${n}.</p><div class="numeros">${veces(n,d=>`<i class="${t.has(d)?'on':''}">${d+1}</i>`)}</div></div>${QR}</div>`:''}${B('¡A investigar!','jugar','','grande')}</div></section>`}
const capaPremio=()=>rol!='invitado'&&S()<4&&ok(nivel().b);
function capa(){const m=D.meta;if(m.fase=='fin'){const n=N(),r=m.run%15,pi=Object.entries(D).reduce((s,[k,d])=>AC[k]&&d.run==m.run?s+(+d.pis||0):s,0);
  return `<section class="final"><div class="cinta"><h1>¡Caso cerrado!</h1><p class="fuerte">${FRASES.final}</p><div class="diploma"><h2>${esc(m.eq)}</h2><p>${reloj()==1?'1 minuto':reloj()+' minutos'} de investigación, ${pi} ${pi==1?'pista pedida':'pistas pedidas'} y un inspector sin bigote.</p><ul class="titulos">${veces(n,d=>`<li><b>Detective ${d+1}</b> ${TITULOS[(d*4+r)%15]}</li>`)}</ul></div><p class="foto">¡Foto de todo el equipo con un dedo de bigote!</p>${rol!='tele'?`<div class="fila">${B('Jugar otra vez','alInicio','','suave')}</div>`:''}</div></section>`}
 if(capaPremio())return `<section class="premio"><div class="hoja"><h2>${['¡Nivel 1 resuelto!','¡Nivel 2 resuelto!','¡Nivel 3 resuelto!','¡Nivel 4 resuelto!'][S()]}</h2>${AC[nivel().b].gala?.()||''}<p class="fuerte">${nivel().fin}</p><p class="prueba">Prueba ${S()+1}: ${nivel().prueba}</p>${B('Vamos: '+NIVELES[S()+1].n[0].toLowerCase()+NIVELES[S()+1].n.slice(1),'sigue','','grande')}</div></section>`;return''}
/* la pizarra */
function pizarra(){const s=sabidos(),n=N(),q=[];for(let d=0;d<n;d++){const f=faltanDe(d,s).length;if(f)q.push([d,f])}const l=[...s].sort((a,b)=>a-b);
 return `<h2>La pizarra <small>${s.size} de 15</small></h2>${l.length?`<ul class="datos ${l.length>9?'muchos':''}">${l.map(i=>`<li>${nivel().datos[i]}</li>`).join('')}</ul>`:`<p>${rol=='invitado'?'Aquí se guardan los datos que encuentres.':'Aquí llegan los datos que encuentre cada detective.'}</p>`}${rol=='invitado'||!q.length?'':`<p class="faltan"><b>Falta${q.length>1?'n':''}:</b> ${q.map(([d,f])=>`<i>Detective ${d+1}${f>1?` (${f})`:''}</i>`).join('')}</p>`}${rol=='control'||rol=='solo'?`<div class="anota"><label for="codigo">¿Un invitado encontró algo? Escribe su número</label><div>${`<input id="codigo" inputmode="numeric" maxlength="3" placeholder="000" autocomplete="off">`}${B('Anotar','anota')}</div></div>`:''}`}
/* buscar */
function tarjeta(){const o=objetivo(),l=mios(),s=sabidos();
 const tabs=l.length>1?`<div class="tabs">${l.map(d=>B(`${d+1}`,'det',d,(d==det&&ayudo==null?'on ':'')+(faltanDe(d,s).length?'':'ya'),`aria-label="Detective ${d+1}"`)).join('')}</div>`:'';
 if(!l.length)return `<div class="tarjeta"><h2>¿Qué detective eres?</h2><div class="numeros">${veces(N(),d=>B(d+1,'soy',d,tomados().has(d)?'otro':''))}</div></div>`;
 if(hallado){const{j,q}=hallado,ob=objeto(S(),j)[0],x=PAPEL[(j+S())%PAPEL.length].replace('{x}',ob).replace('{X}',Y(ob)).replace(/\b([Dd])e el /,'$1el ');return `<div class="tarjeta hallazgo"><h2>¡Lo encontraste!</h2><p>${x}</p>${susDatos(j,N()).map(i=>`<p class="papel">${nivel().datos[i]}</p>`).join('')}${rol=='invitado'?`<p><b>Léelo en voz alta</b> y di tu número: <strong class="cod">${codigo(S(),j)}</strong></p>`:'<p>Ya está en la pizarra. Léelo en voz alta.</p>'}${B('Seguir','listo','','grande')}</div>`}
 if(!o){const otros=rol=='invitado'?[]:[...Array(N()).keys()].filter(d=>!l.includes(d)&&faltanDe(d,s).length);return `<div class="tarjeta">${tabs}<h2>¡Ya encontraste lo tuyo!</h2>${rol=='invitado'?`<p>Tus números: <b>${inv.h.map(j=>codigo(S(),j)).join(', ')}</b></p><p>Ayuda a resolver el reto en la tele. Cuando pasen de nivel, escribe la clave nueva.</p>${claveForm()}`:otros.length?`<p>Todavía hay quien busca. ¿Le echas una mano?</p><div class="fila">${otros.slice(0,6).map(d=>B(`Ayudar al ${d+1}`,'ayudar',d,'suave')).join('')}</div>`:`<p>La pizarra está completa.</p>${B('Ir al reto','ve','reto','grande')}`}</div>`}
 const[j,q]=o,t=suyos(q,N()),k=t.length-faltanDe(q,s).length,ob=objeto(S(),j);
 return `<button class="tira" data-a="carta" aria-label="Ver la adivinanza"><span>${ayudaB>2?`Es ${ob[0]}. ¡Ya brilla!`:ob[2]}</span><b>Ver ▾</b></button><div class="tarjeta plega">${tabs}<h2>${ayudo!=null?'Ayudando al detective':'Detective'} ${q+1} <small>objeto ${k+1} de ${t.length}</small></h2><p class="riddle">${ob[2]}</p>${practica()?`<p class="ayuda">Para practicar, la respuesta es <b>${ob[0]}</b>. Tócalo donde brilla.</p>`:''}${ayudaB?`<p class="ayuda">${['',`Está en ${nivel().z[zonaDe(j)].toLowerCase()}.`,`Está en ${nivel().z[zonaDe(j)].toLowerCase()}. Fíjate bien ${PARTE(ob[1])}.`,`Es ${ob[0]}. Ya brilla en el escenario.`][ayudaB]}</p>`:''}<div class="pie">${practica()?'':ayudaB<3?`<div class="fila">${B(ayudaB?'Más ayuda':'Ayuda','pistaB','','suave')}${S()==0&&k==0&&!ayudaB?'<span>Arrastra para explorar y toca lo que descubras. Hay dos lugares.</span>':''}</div>`:''}${B('Esconder ▴','carta','','esconde')}</div></div>`}
const PARTE=([x,y,w,h])=>{const a=x+w/2,b=y+h/2;return (b<38?'arriba':b>62?'abajo':'a media altura')+(a<34?', a la izquierda':a>66?', a la derecha':', hacia el centro')};
const claveForm=()=>`<div class="anota"><label for="clave">Clave del nivel (está en la tele)</label><div><input id="clave" maxlength="8" autocapitalize="characters" autocomplete="off" placeholder="CLAVE">${B('Entrar','clave')}</div></div>`;
function escena(){const s=sabidos(),o=objetivo();return `<div class="zonas">${nivel().z.map((z,i)=>B(z,'zona',i,i==zona?'on':'')).join('')}<span>${B('−','zoom','-','red','aria-label="Alejar"')}${B('+','zoom','+','red','aria-label="Acercar"')}</span></div><div class="lienzo"><div class="cuadro"><img src="img/${S()+1}${'ab'[zona]}.jpg" alt="${nivel().z[zona]}" draggable="false">${[...Array(totalObj(N())).keys()].filter(j=>zonaDe(j)==zona&&(rol=='invitado'?inv.h.includes(j):hallada(j,s))).map(j=>{const r=objeto(S(),j)[1];return `<i class="hecho" style="left:${r[0]+r[2]/2}%;top:${r[1]+r[3]/2}%">✓</i>`}).join('')}${(ayudaB>2||practica())&&o&&zonaDe(o[0])==zona?(r=>`<i class="brilla" style="left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%"></i>`)(objeto(S(),o[0])[1]):''}</div></div>`}
function mide(){const l=$('.lienzo'),c=$('.cuadro');if(!l||!c)return;const w=Math.max(l.clientWidth,l.clientHeight*16/9)*zoom,a=c.offsetWidth;if(Math.abs(a-w)<1)return;const cx=(l.scrollLeft+l.clientWidth/2)/Math.max(a,1),cy=(l.scrollTop+l.clientHeight/2)/Math.max(a,1),nuevo=!c.style.width;c.style.width=w+'px';if(nuevo&&!l._x){const o=objetivo(),q=o&&(practica()||ayudaB>2)&&zonaDe(o[0])==zona?objeto(S(),o[0])[1]:null;l.scrollLeft=q?w*(q[0]+q[2]/2)/100-l.clientWidth/2:(w-l.clientWidth)/2;if(q)l.scrollTop=w*9/16*(q[1]+q[3]/2)/100-l.clientHeight/2}else{l.scrollLeft=cx*w-l.clientWidth/2;l.scrollTop=cy*w-l.clientHeight/2}}
/* reto */
function panel(){const id=reto(),p=AC[id],d=doc(id),c={...ctx(),pis:d.pis};let h;try{h=p.ver(d.e,c)}catch{h='<p>Algo se enredó aquí. Salgan y vuelvan a entrar.</p>'}
 const l=RETOS(),i=l.indexOf(id),P=PISTAS[id].map(t=>t=='@velas'?'Toquen las velas marcadas, una vez cada una.':t=='@carritos'?'Sigan las flechas que brillan, una por una.':t=='@reflector'?'Toquen los espejos con círculo naranja.':t.replace(' @testigo',''));
 const datos=rol!='tele'&&CONDATOS.includes(id)&&sabidos().size?`<div class="util">${B(verDatos?'Ocultar los datos':'Ver los datos aquí','datos','','suave')}${verDatos?`<ul class="datos">${[...sabidos()].sort((a,b)=>a-b).map(i=>`<li>${nivel().datos[i]}</li>`).join('')}</ul>`:''}</div>`:'';
 const previo=i&&AC[l[i-1]].fin?`<p class="previo">${AC[l[i-1]].fin}</p>`:'',fr=ok(id)?0:freno(id);if(fr)h=`<p class="freno">El inspector se quedó pensando. Aprovechen ustedes también: <b id="espera">${fr}</b></p><div class="quieto">${h}</div>`;
 return `<div class="cabezal"><h2>${p.t}</h2><span>Reto ${i+1} de ${l.length}</span></div><div class="cuerpo p-${id}">${previo}${datos}${h}<div class="pistas">${P.slice(0,d.pis).map((t,i)=>`<p><b>Pista ${i+1}.</b> ${t}</p>`).join('')}${d.pis<3&&rol!='tele'&&id!='objecion'?B(d.pis==2?'Dígannos ya la respuesta':d.pis?'Otra pista':'Pedir una pista','pista','','suave'):''}</div></div>`}
function menuH(){return `<section class="cajon"><div class="hoja"><h2>Menú</h2>${rol=='invitado'?`<p>Eres el detective ${inv.d+1} de ${inv.n}.</p>${B('Cambiar mi número o la clave','invSal')}`:`${rol!='control'?B(SON.mudo()?'Prender la música':'Apagar la música','mudo')+B('Repetir lo que dijo el inspector','repite'):''}${rol=='control'&&D.meta.fase=='juego'?`<p>Detectives en este aparato:</p><div class="numeros">${veces(N(),d=>B(d+1,'soy',d,tomados().get(d)==cid?'on':tomados().has(d)?'otro':''))}</div>`:''}${cuantas(N(),'cuantos','cuantos','Detectives en total')}${B('Ir a la portada','alInicio')}`}${B('¿Cómo se juega?','como')}${B('Cambiar este aparato','cambiarRol','','suave')}${B('Cerrar','menu','','grande')}</div></section>`}
function invitado(){return `<section class="portada"><div class="titulo"><h1>Invitado</h1><p>Mira en la tele cuántos son y elige un número que nadie tenga.</p>${cuantas(inv.n,'invN','invN','Somos')}${cuantas(inv.d+1,'invD','invD','Soy el detective')}${claveForm()}${B('Cambiar aparato','cambiarRol','','suave')}</div></section>`}
const CONDATOS=['caja','mesa','testigo','melodia','coartadas'];
const TODO=['#fondo','#tope','#vista','#panel','#pizarra','#habla','#nav'],vacia=()=>TODO.forEach(q=>pon(q,''));
let zt=0;
function pinta(){const m=meta(),b=document.body,ini=!rol||rol!='invitado'&&(!m||enInicio);mira();eligeDet();if(vista=='busca'&&m?.fase=='juego'&&practica()){const o=objetivo();if(o)zona=zonaDe(o[0])}const premio=!ini&&m.fase=='juego'&&capaPremio();
 {const o=objetivo(),k=S()+'-'+o;if(k!=cual){cual=k;carta=true}}
 b.className=[rol||'sinrol',carta?'':'plegada',!ini&&m.fase=='juego'&&practica()?'practica':'',rol&&rol!='tele'?'mando':'',ini?'inicio':m.fase,rol=='tele'?(fase2?'conreto r-'+fase2+(CONDATOS.includes(fase2)?' condatos':' sindatos'):''):'v-'+vista,premio?'conpremio':'',hallado?'conhallazgo':'',rol=='tele'&&Date.now()-tDice>18e3?'callado':''].join(' ');
 if(ini){pon('#capa',inicio());vacia();return ajusta()}
 if(rol=='invitado'&&inv.s<0){pon('#capa',invitado());return vacia()}
 if(m.fase=='intro'){pon('#capa',intro()+(menu?menuH():''));vacia();return ajusta()}
 if(m.fase=='fin'){pon('#capa',capa());vacia();return ajusta()}
 pon('#capa',(rol=='invitado'?'':capa())+(menu?menuH():soloMira&&rol=='tele'?`<section class="cajon"><div class="hoja"><h2>Esta pantalla solo muestra el juego</h2><p>Está puesta como tele, por eso los objetos no responden aquí. ¿Quieres jugar en este aparato?</p>${B('Sí, jugar aquí','jugarAqui','','grande')}${B('No, es la tele','seguirTele','','suave')}</div></section>`:comoVer?`<section class="cajon"><div class="hoja">${como()}${B('Seguir jugando','como','','grande')}</div></section>`:''));
 if(rol=='tele'){const z=zt%2,con=CONDATOS.includes(fase2);pon('#fondo',`<img src="img/${S()+1}${'ab'[z]}.jpg" alt="">`);
  pon('#tope',`<h1>${nivel().n}</h1><p>${nivel().obj}</p>${barraGuia()}`);pon('#pizarra',pizarra());pon('#panel',fase2?panel():'');
  pon('#habla',`${con?cabeza():cabeza('entero '+pose).replace('cabeza.webp',pose+'.webp')}<p class="${(dice||nivel().dice).length>130?'largo':''}">${dice||nivel().dice}</p>`);
  pon('#nav',`<span>${esc(m.eq)}</span><span>Somos <b>${N()}</b></span><span>Nivel ${S()+1} de 5</span><span>${WEB?`Para entrar: ${esc(corto())} <b>${sala}</b>`:`Clave para invitados: <b>${nivel().clave}</b>`}</span>${SON.listo()?'':B('Activar el sonido','despierta','','suena')}`);vacia1('#vista')}
 else{vacia1('#fondo','#habla');const f=sabidos().size;
  pon('#tope',`${cabeza()}<div><h1>${nivel().n}</h1><p>${nivel().obj}</p></div>${B('Menú','menu','','suave')}${barraGuia()}`);
  pon('#vista',vista=='busca'?`${tarjeta()}<div class="escena">${escena()}</div>`:'');pon('#panel',vista=='reto'?panel():'');pon('#pizarra',vista=='busca'?'':pizarra());
  const p=rol=='invitado'?mios().reduce((s,d)=>s+faltanDe(d).length,0):0;pon('#nav',B('1. Buscar','ve','busca',vista=='busca'?'on':'')+B(`2. Pizarra <small>${f}${rol=='invitado'?'':' de 15'}</small>`,'ve','pizarra',vista=='pizarra'?'on':'')+(rol=='invitado'?'':B('3. Reto','ve','reto',(vista=='reto'?'on':sabidos().size>14?'late':''))));mide()}
 ajusta()}
const vacia1=(...q)=>q.forEach(x=>pon(x,''));
/* Agranda o encoge el reto y la pizarra para que quepan completos en tele y iPad. */
function cabe(caja,c,a,b){const f=z=>{c.style.zoom=z;return caja.scrollHeight<=caja.clientHeight+1&&c.scrollWidth<=c.clientWidth+1};if(f(b))return;for(let i=0;i<7;i++){const m=(a+b)/2;f(m)?a=m:b=m}c.style.zoom=a}
let zK='';function ajusta(){const tv=rol=='tele',ancho=innerWidth>760&&innerWidth>innerHeight&&innerHeight>520;const p=$('#panel'),c=p.querySelector('.cuerpo'),z=$('#pizarra'),u=z.querySelector('.datos');const k=[rol,vista,innerWidth,innerHeight,p._h,z._h,$('#capa')._h].join('|');if(k==zK)return;zK=k;
 if(tv)for(const q of document.querySelectorAll('#capa .hoja,#capa .cinta')){const x=q.parentElement;let g=1.15;do q.style.zoom=g-=.05;while(g>.55&&x.scrollHeight>x.clientHeight+1)}
 if(c){if(tv||ancho)cabe(p,c,.45,1.5);else c.style.zoom=''}if(u){if(tv)cabe(z,u,.5,1.5);else if(ancho&&vista=='reto')cabe(z,u,.82,1.15);else u.style.zoom=''}}
if(WEB)addEventListener('hashchange',()=>{const c=RED.limpia(location.hash.slice(1));if(RED.vale(c)&&c!=sala)location.reload()});
addEventListener('resize',()=>{zK='';ajusta();mide()});document.fonts?.ready.then(()=>{zK='';ajusta()});

/* ---------- gritos del final ---------- */
let mandaP=0;function grita(){if(rol=='invitado'||reto()!='objecion'||ok('objecion')||S()!=4)return;const id='p_'+cid;nGrito=Math.max(nGrito,doc(id).n||0)+1;D[id]={run:D.meta.run,rev:Math.max(Date.now(),(D[id]?.rev||0)+1),n:nGrito};SON.fx('tic');navigator.vibrate?.(15);if(!mandaP)mandaP=setTimeout(()=>{mandaP=0;cola.add(id);escribe()},450);lleno();pinta()}
function lleno(){if(D.meta&&S()==4&&ok('acusado')&&!ok('objecion')&&gritos()>=META_GRITOS){const d=structuredClone(doc('objecion'));d.ok=Date.now();guarda('objecion',d)}}

/* un toque solo se ignora si de verdad se arrastró el dibujo */
/* última señal de este aparato, para poder revisar una falla a distancia */
let tDiag=0,falla='';const senal=(e)=>{if(WEB||!db||rol=='invitado'||Date.now()-tDiag<1500)return;tDiag=Date.now();const t=e?.target;db.doc('partida/z_'+cid).set({j:JSON.stringify({v:5,rol,ini:enInicio,fase:D.meta?.fase,vista,zona,det,hallado:!!hallado,toco:t?(t.id||t.className||t.tagName)+'':'',x:e?.clientX|0,y:e?.clientY|0,w:innerWidth,h:innerHeight,falla})}).catch(()=>{})};
addEventListener('error',e=>{falla=(e.message+' '+e.lineno).slice(0,200);tDiag=0;senal()});addEventListener('click',e=>setTimeout(()=>senal(e),150),true);
/* iPhone y iPad no mandan "click" en un dibujo que no es botón: el toque se toma al levantar el dedo y se descarta el click que pueda llegar después */
let toque0=null,tToque=0,xT=0,yT=0;for(const q of['#vista','#fondo'])$(q).addEventListener('click',()=>{});
addEventListener('pointerup',e=>{const p=toque0;toque0=null;if(!p||p.id!=e.pointerId||e.pointerType=='mouse')return;const l=p.cu.closest('.lienzo');if(!p.cu.isConnected||hallado||Math.hypot(e.clientX-p.x,e.clientY-p.y)>18||Math.hypot(l.scrollLeft-sx,l.scrollTop-sy)>14)return;tToque=Date.now();xT=e.clientX;yT=e.clientY;busca(e,p.cu);pliega();setTimeout(()=>senal(e),150)});
/* en el teléfono, al arrastrar o tocar el dibujo la adivinanza se esconde sola */
const pliega=()=>{if(carta&&!hallado&&!practica()&&objetivo()&&innerWidth<761&&innerHeight>innerWidth){carta=false;pinta()}};
addEventListener('pointercancel',()=>{if(toque0)pliega();toque0=null});
addEventListener('click',e=>{if(Date.now()-tToque<600&&Math.hypot(e.clientX-xT,e.clientY-yT)<20){e.stopImmediatePropagation();e.preventDefault()}},true);
let sx=0,sy=0;addEventListener('pointerdown',e=>{const cu0=e.target.closest?.('.cuadro');toque0=cu0?{id:e.pointerId,x:e.clientX,y:e.clientY,cu:cu0}:null;const l=e.target.closest?.('.lienzo');if(l){sx=l.scrollLeft;sy=l.scrollTop}SON.despierta();if(e.target.closest?.('[data-grito]')){e.preventDefault();grita()}});
addEventListener('contextmenu',e=>{if(e.target.closest?.('[data-grito],.cuadro'))e.preventDefault()});
/* arrastrar con el ratón también mueve el escenario */
addEventListener('pointermove',e=>{const l=e.pointerType=='mouse'&&e.buttons==1&&e.target.closest?.('.lienzo');if(l){l.scrollLeft-=e.movementX;l.scrollTop-=e.movementY}});
addEventListener('click',e=>{SON.despierta();if(!e.detail&&e.target.closest('[data-grito]'))return grita();const cu=e.target.closest('.cuadro');if(cu){const l=cu.closest('.lienzo');if(!hallado&&Math.hypot(l.scrollLeft-sx,l.scrollTop-sy)<14)busca(e,cu);return}
 const b=e.target.closest('[data-a]');if(!b&&rol=='tele'&&!enInicio&&D.meta?.fase=='juego'&&!e.target.closest('#capa .hoja')){soloMira=true;pinta();return}if(!b||b.disabled)return;const{a,v}=b.dataset,enReto=b.closest('.cuerpo')&&!b.closest('.pistas,.util');if(enReto)actua(a,v);else if(Object.hasOwn(G,a))G[a](v);pinta()});
addEventListener('input',e=>{if(e.target.id=='equipo')equipo=e.target.value});
addEventListener('keydown',e=>{if(e.key=='Escape'&&(menu||comoVer||hallado)){menu=comoVer=false;if(hallado)G.listo();pinta()}if(e.key=='Enter'&&/^codigo$|clave|codsala/.test(e.target.id)){G[{codigo:'anota',clave:'clave',codsala:'entrar'}[e.target.id]]();pinta()}});
let ta;function aviso(t){const n=$('#aviso');n.textContent=t;n.classList.add('on');clearTimeout(ta);ta=setTimeout(()=>n.classList.remove('on'),3600)}
function fiesta(n){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const f=$('#fiesta');f.innerHTML=veces(n,i=>`<i style="left:${Math.random()*100}%;background:${['#f2b632','#7a2a6b','#1d9a8a','#fff4dc','#d2491c'][i%5]};animation-duration:${1.8+Math.random()*2}s;animation-delay:${Math.random()*.6}s;--g:${Math.random()*900|0}deg"></i>`);clearTimeout(fiesta.t);fiesta.t=setTimeout(()=>f.innerHTML='',4800)}

/* ---------- arranque ---------- */
SON.avisar(()=>{musica();pinta()});setInterval(()=>{if(rol=='tele'&&D.meta?.fase=='juego'){zt++;pinta()}},16000);
async function conecta(){const lim=setTimeout(()=>{if(!db){vivo=true;pinta()}},12000);const solo=()=>{clearTimeout(lim);vivo=true;pinta()};
 if(WEB&&(!sala||rol=='solo'||!rol))return solo();const este=rol;let R=null;
 if(WEB){R=await RED.abre(sala,cid,rol,b=>{if(b==enRed)return;enRed=b;if(!b&&vivo)aviso('Se cortó la conexión. Vuelve sola en unos segundos.');pinta()});if(rol!=este){R.cierra();return clearTimeout(lim)}red=R}
 if(!WEB&&!window.claude?.use)return solo();
 (WEB?Promise.resolve(R.room):claude.use('room')).then(r=>{room=r;if(!r)return;r.on('nota',m=>{const i=(m?.data??m)?.i;if(rol!='control'&&i>=0&&i<5)SON.campana(i|0)});r.onPeers(c=>{hayTele=c.peers.some(p=>p.presence?.rol=='tele')});if(rol)r.presence({rol})?.catch?.(()=>{})}).catch(()=>{});
 const x=WEB?R.db:await claude.use('db').catch(()=>null);if(!x){sinCuenta=true;return solo()}
 x.collection('partida').onSnapshot(q=>{if(WEB&&red!=R)return;const fresco=!q.metadata?.fromCache,docs=q.docs.map(d=>{try{return[d.id,JSON.parse(d.data().j)]}catch{return null}}).filter(d=>d&&d[1]?.run).sort((a,b)=>(b[0]=='meta')-(a[0]=='meta'));
  const primera=!vivo;if(primera&&!fresco)return;docs.forEach(([id,d])=>{if(id=='p_'+cid&&!primera)return;aplica(id,d,!primera)});
  if(primera){clearTimeout(lim);db=x;vivo=true;const r=new Map(docs);for(const k of Object.keys(D))if(D[k].run==D.meta?.run&&(r.get(k)?.run!=D[k].run||r.get(k).rev<D[k].rev))cola.add(k);if(D.meta?.fase=='juego'&&!dice)dice=nivel().dice;escribe()}
  else if(!db){db=x;escribe()}lleno();pinta()},solo)}
function arranca(h){D=mem.get('D')||{};if(!D.meta?.run)D={};rol=h?.rol??(ROLES.includes(location.hash.slice(1))?location.hash.slice(1):null);equipo=h?.equipo||'';if(WEB){const w=mem.get('web'),c=RED.limpia(location.hash.slice(1)),viva=w&&Date.now()-w.t<8*36e5;rol=null;if(RED.vale(c)){rol=viva&&w.sala==c?w.rol:'control';enSala(c);if(rol!='solo')mem.set('web',{rol,sala:c,t:Date.now()})}else if(viva&&(w.rol=='solo'||RED.vale(w.sala))){rol=w.rol;enSala(w.sala||'solo')}}enInicio=h?.enInicio??(!rol||!D.meta);if(rol=='invitado'||WEB&&rol=='control')enInicio=false;vista=h?.vista||'busca';det=h?.det??null;if(D.meta){num=N();dice=nivel().dice}if(rol&&rol!='invitado')SON.activo(rol!='control');pinta();conecta()}
try{window.claude?.hot?.snapshot(()=>({rol,equipo,enInicio,vista,det}))}catch{}
window.claude?.hot?.ready?window.claude.hot.ready(arranca):arranca(window.claude?.hot?.data);
}
