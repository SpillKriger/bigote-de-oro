// Cuenta regresiva de fin de año. T = segundos respecto a la medianoche (negativo: falta).
const $=i=>document.getElementById(i),SHOW={"pre":156.5,"dur":276,"parte":60,"n":5,"ref":53};
const REF=SHOW.ref,FRASE=REF+66,FIN=SHOW.dur-SHOW.pre,INI=-SHOW.pre-7,ZONAS=[[-5,'Cancún'],[-6,'Centro de México'],[-7,'Pacífico']],Q=new URLSearchParams(location.search);
let zona=+(localStorage.getItem('zonaFin')??0)||0; if(!ZONAS[zona])zona=0;

/* ---------- hora por internet ----------
   El servidor manda su hora con precisión de un segundo. Cada consulta acota el desfase entre dos
   límites y la siguiente se lanza para caer justo en el cambio de segundo, así el margen se parte a la mitad. */
let desf=Date.now()-performance.now(),margen=null,ultima=-1e9,midiendo=false;
const ahora=()=>performance.now()+desf;
async function mide(n=12){
 if(midiendo)return;midiendo=true;let lo=-Infinity,hi=Infinity,mal=0;
 for(let i=0;i<n&&mal<3;i++){
  if(hi-lo<1e5){const c=(lo+hi)/2,viaje=mide.v||40;let e=1000-((performance.now()+c+viaje)%1000);if(e<5)e+=1000;await new Promise(r=>setTimeout(r,e))}
  try{const a=performance.now(),ab=new AbortController(),tt=setTimeout(()=>ab.abort(),4000);
   const r=await fetch('hora.txt?n='+Date.now()+i,{method:'HEAD',cache:'no-store',signal:ab.signal});clearTimeout(tt);const b=performance.now(),f=Date.parse(r.headers.get('date'));
   if(!f||b-a>1500){mal++;continue}
   mide.v=(b-a)/2;const L=f-b,H=f+1000-a;if(L>hi||H<lo){lo=L;hi=H;mal+=.5;continue}lo=Math.max(lo,L);hi=Math.min(hi,H);if(hi-lo<45)break}
  catch{mal++}
 }
 midiendo=false;if(hi-lo<1100){const T=falta();
  // en plena celebración no se mueve el reloj
  if(margen===null||T<INI-8||T>FIN){desf=(lo+hi)/2;margen=(hi-lo)/2}ultima=performance.now()}
 pintaEstado()}

/* ---------- objetivo y ensayo ---------- */
let sim=null,soloRefl=false,meta0=0,anio=2027;
function objetivo(){const z=ZONAS[zona][0]*36e5,l=new Date(ahora()+z),y=l.getUTCFullYear(),e=Date.UTC(y,0,1)-z;
 if(ahora()-e<12*36e5){anio=y;return e}anio=y+1;return Date.UTC(y+1,0,1)-z}
const falta=()=>(ahora()-meta0)/1000,T=()=>sim===null?falta():(performance.now()-sim)/1000;
if(Q.has('falta'))setTimeout(()=>{sim=performance.now()+Q.get('falta')*1000},0);

/* ---------- sonido ---------- */
const trae=async(u,como)=>{for(let i=0;;i++)try{const r=await fetch(u);if(!r.ok)throw r.status;return await r[como]()}catch(e){if(i>6)throw e;await new Promise(s=>setTimeout(s,800*2**i))}};
// la pieza va en partes de 60 s que se decodifican poco antes de sonar, para no llenar la memoria de la tele
const vid=$('show');let VB=null,VM=null,VE=null,ny=false;
const N2=n=>String(n).padStart(2,'0'),PARTES=Array.from({length:SHOW.n},(_,i)=>i),crudo={};
const blobs={};let guardados=0,listas=0;const TOTAL=SHOW.n+5;
const cuentaG=()=>{guardados++;pintaEstado()};
// primero el tramo de la medianoche, luego lo demás
(async()=>{for(const i of [2,3,1,0,...PARTES.slice(4)])try{crudo[i]=await trae(`audio/show${N2(i)}.mp3`,'arrayBuffer');listas++;cuentaG()}catch{}
 for(const n of ['fiesta1','fiesta2'])try{blobs[n]=URL.createObjectURL(await trae(`audio/${n}.mp3`,'blob'));cuentaG()}catch{}
 try{const b=await trae('show.mp4','blob');VB=URL.createObjectURL(b);cuentaG()}catch{}
 try{VM=URL.createObjectURL(await trae('mundo.mp4','blob'));cuentaG()}catch{}
 try{VE=URL.createObjectURL(await trae('espera.mp4','blob'));cuentaG()}catch{}})();
const url=n=>blobs[n]||`audio/${n}.mp3`;
let c=null,base=null,gen=0,gM,gE,eE,pista=0,errA='';const vivos={};
const suena=()=>c?.state==='running';
function activa(){
 if(!c){try{c=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'playback'})}catch{errA='Este navegador no permite el sonido.';return pintaEstado()}
  const g=()=>{const x=c.createGain();x.connect(c.destination);return x};gM=g();gE=g();gE.gain.value=0;
  eE=new Audio(url('fiesta1'));c.createMediaElementSource(eE).connect(gE);
  eE.play().then(()=>{if(T()>INI&&T()<FIN)eE.pause()}).catch(()=>{});
  eE.onended=()=>{pista=(pista+1)%2;eE.src=url('fiesta'+(pista+1));eE.play().catch(()=>{})};
  c.onstatechange=pintaEstado}
 c.resume();$('despierta').play().catch(()=>{});vela();
 const d=document.documentElement;(d.requestFullscreen||d.webkitRequestFullscreen)?.call(d)?.catch?.(()=>{});pintaEstado()}
async function vela(){try{vela.l=await navigator.wakeLock?.request('screen')}catch{}}
function sube(g,v,s){const t=c.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(v,t+s)}
function para(){gen++;for(const i in vivos){try{vivos[i].s?.stop()}catch{}delete vivos[i]}base=null}
let quiereE=null;
function espera(si,s){if(quiereE===si)return;quiereE=si;if(si)eE.play().catch(()=>{});sube(gE,si?.62:0,s);if(!si)setTimeout(()=>{if(quiereE===false)eE.pause()},s*1000+100)}
// el video es mudo y sigue al reloj: si se adelanta o atrasa, cambia apenas de velocidad
let vSalto=0,vSrc='';
vid.onerror=()=>{if(vSrc)setTimeout(()=>{if(vSrc===VB)VB=null;if(vSrc===VM)VM=null;if(vSrc===VE)VE=null;vSrc=''},1500)};
function pone(src,l){if(src===vSrc)return;vSrc=src;vid.loop=l;vid.playbackRate=1;vid.src=src;vid.load()}
let clip='';
function video(t){const p=t+60,dentro=!ny&&p>-3&&p<117,q=t<-66?'espera':t>REF+4.8?'mundo':'show';
 if(q!==clip){clip=q;vid.pause();vid.classList.remove('ver');vSrc='';vid.removeAttribute('src');vid.load()}
 // en la espera y después de la celebración el video da vueltas sin fin
 if(q!=='show'){document.body.classList.remove('sinvideo');
  if(!vSrc)pone(q==='mundo'?VM||'mundo.mp4':VE||'espera.mp4',true);
  if(ny){if(!vid.paused)vid.pause()}else if(vid.paused)vid.play().catch(()=>{});
  return void vid.classList.toggle('ver',!ny&&vid.readyState>=2&&(q==='mundo'||t<-68.5))}
 const src=VB||(p>-30&&p<117?'show.mp4':'');
 if(src&&src!==vSrc&&(!vSrc||p<-3||p>117))pone(src,false);
 if(!dentro){if(!vid.paused)vid.pause();vid.classList.remove('ver');return}
 if(p<0){if(vid.readyState&&Math.abs(vid.currentTime)>.02&&!vid.seeking)vid.currentTime=0;return}
 if(vid.paused)vid.play().catch(()=>{});
 const e=vid.currentTime-p,h=performance.now();
 if(Math.abs(e)>.4){if(h-vSalto>2500&&vid.readyState){vSalto=h;vid.currentTime=p+(p>1?.15:0)}}
 else vid.playbackRate=Math.abs(e)>.025?1-Math.max(-.08,Math.min(.08,e*.6)):1;
 const bien=vid.readyState>=2&&Math.abs(e)<.45;vid.classList.toggle('ver',bien&&t<REF-.5);document.body.classList.toggle('sinvideo',!bien)}
function audio(t){if(!suena())return;
 if(ny){if(base!==null)para();return espera(false,1)}
 const lat=Math.min(.3,c.outputLatency||0),p=t+SHOW.pre+lat,P=SHOW.parte;
 if(p>-40&&p<SHOW.dur){
  if(base!==null){const e=Math.abs(c.currentTime-base-p);if(e>.4||(e>.1&&t<-11))para()}
  if(base===null)base=c.currentTime-p;
  for(const i of PARTES){const a=i*P;if(vivos[i]||!crudo[i]||p<a-35||p>a+P-.1)continue;
   const v=vivos[i]={},mia=gen;new Promise((ok,no)=>{const q=c.decodeAudioData(crudo[i].slice(0),ok,no);q?.catch?.(no)}).then(buf=>{
    if(mia!==gen||base===null)return;const s=c.createBufferSource(),g=c.createGain(),k=c.currentTime,x=.05,t0=base+a;s.buffer=buf;s.connect(g).connect(gM);
    if(t0>k+.02){if(i){g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(1,t0+x)}s.start(t0)}
    else{const q=k+.06;if(q-t0>=buf.duration)return;g.gain.setValueAtTime(0,q);g.gain.linearRampToValueAtTime(1,q+x);s.start(q,q-t0)}
    if(i<SHOW.n-1){g.gain.setValueAtTime(1,Math.max(t0+P,k+.12));g.gain.linearRampToValueAtTime(0,Math.max(t0+P,k+.12)+x)}
    v.s=s;s.onended=()=>{s.disconnect();g.disconnect();v.s=null}}).catch(()=>{if(mia===gen)setTimeout(()=>{if(mia===gen)delete vivos[i]},1000)})}
 }else if(base!==null&&p>=SHOW.dur+1)para();
 espera(t<INI,t<INI?2.5:5)}

/* ---------- textos ---------- */
const MES='enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' '),dos=n=>String(n).padStart(2,'0'),pon=(i,v)=>{const e=$(i);if(e.textContent!==String(v))e.textContent=v};
let segT=null,fase='',numero=null,modo='',vista='',segA=null;
function cuadro(ms){requestAnimationFrame(cuadro);
 if(sim===null||falta()>INI-20&&falta()<FIN)meta0=objetivo();
 // si se acerca la medianoche de verdad, el ensayo termina solo
 if(sim!==null&&!Q.has('falta')&&falta()>INI-15&&falta()<0)finEnsayo();
 const t=T();
 const F=t<-60?'espera':t<-10?'minuto':t<0?'diez':t<REF-.5?'feliz':'refl';
 if(F!==fase){fase=F;document.body.dataset.fase=F;numero=null;modo='';pon('anio',anio);if(F!=='espera')panel(ny||!suena()&&t<FIN);pintaEstado();if(F==='refl'&&!ny)$('bmodo').focus()}
 const l=new Date(ahora()+ZONAS[zona][0]*36e5),seg=Math.floor(ahora()/1000);
 if(seg!==segA){segA=seg;const h=l.getUTCHours();pon('local',`${ZONAS[zona][1]}, ${h%12||12}:${dos(l.getUTCMinutes())}:${dos(l.getUTCSeconds())} ${h<12?'a.m.':'p.m.'}`);pon('fecha',`${l.getUTCDate()} de ${MES[l.getUTCMonth()]} de ${l.getUTCFullYear()}`)}
 if(t<0){const r=Math.ceil(-t),d=r/86400|0;$('gd').hidden=!d;$('reloj').classList.toggle('dias',d>0);pon('d',d);pon('ld',d==1?'día':'días');pon('h',dos((r/3600|0)%24));pon('m',dos((r/60|0)%60));pon('s',dos(r%60));if(r!==segT){segT=r;const e=$('s');e.classList.remove('tic');void e.offsetWidth;e.classList.add('tic')}
  if(F==='diez'){if(r!==numero){numero=r;pon('num',r);const n=$('num');n.classList.remove('t');void n.offsetWidth;n.classList.add('t')}}}
 else{pon('h','00');pon('m','00');pon('s','00')}
 const v=F!=='refl'?'':modo||(t<FRASE?'frase':'mundo');if(v!==vista){vista=v;document.body.dataset.ver=v;pintaEstado()}
 video(t);audio(t)}

/* ---------- controles ---------- */
let tP;function panel(si){$('panel').classList.toggle('fuera',!si);document.body.classList.toggle('quieto',!si);clearTimeout(tP);if(si&&(suena()||fase==='refl')&&!ny)tP=setTimeout(()=>panel(false),7000)}
function verNY(si){ny=si;if(si&&zona){zona=0;localStorage.setItem('zonaFin',0);meta0=objetivo();segA=null}document.body.classList.toggle('ny',si);if(si&&sim!==null)finEnsayo();$('marco').innerHTML=si?'<iframe src="https://balldropshere.com/embed/balldropshere?only=live-video" title="Transmisión oficial de Times Square" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>':'';panel(true);pintaEstado()}
function reflexion(){verNY(false);activa();para();soloRefl=true;sim=performance.now()-REF*1000;fase='';panel(false)}
function ensayo(){soloRefl=false;activa();para();if(quiereE)espera(false,1);sim=performance.now()+(SHOW.pre+2)*1000;fase='';setTimeout(()=>panel(false),1500);pintaEstado()}
function finEnsayo(){sim=null;para();fase='';pintaEstado();panel(true)}
function pintaEstado(){const ok=suena(),f=falta();$('bson').hidden=ok||ny||fase==='refl'&&T()>FIN;$('bmodo').hidden=ny||fase!=='refl';$('bmodo').textContent=vista==='frase'?'Ver el 2027':'Ver nuestra frase';$('bny').textContent=ny?'Volver a nuestro show':'Nueva York en vivo';$('bny').hidden=sim!==null&&!ny;$('brefl').hidden=!ny||f<0;
 $('bens').textContent=sim!==null?(soloRefl?'Terminar':'Terminar ensayo'):f>FIN?'Repetir la celebración':'Ver ensayo';$('bens').hidden=ny||sim===null&&f>-660&&f<=FIN;
 $('bzona').textContent='Hora: '+ZONAS[zona][1];$('bzona').hidden=ny||sim!==null;
 $('aviso').textContent=ny?f>0?'¡Feliz Año Nuevo! Cuando quieran, pasen a nuestra frase.':'La transmisión empieza a las 6 p. m. y puede venir unos segundos atrasada. Esta cuenta lleva la hora exacta.':errA||(ok?(sim!==null&&!soloRefl?'Esto es un ensayo.':''):fase==='refl'?'':'Activa el sonido antes de la medianoche.');
 $('estado').textContent=(margen!==null?`Hora sincronizada por internet, margen de ${Math.max(.01,margen/1000).toFixed(2)} s`:midiendo?'Consultando la hora por internet…':'Sin internet: se usa la hora de este aparato')+(ok?(listas>=4?guardados>=TOTAL?'. Sonido listo y guardado.':'. Sonido listo.':'. Preparando el sonido…'):'')}
$('bson').onclick=()=>{activa();panel(true)};
$('bens').onclick=()=>sim!==null?finEnsayo():ensayo();
$('bzona').onclick=()=>{zona=(zona+1)%3;localStorage.setItem('zonaFin',zona);meta0=objetivo();segA=null;pintaEstado();panel(true)};
$('bmodo').onclick=()=>{modo=vista==='frase'?'mundo':'frase'};
$('bny').onclick=()=>verNY(!ny);$('brefl').onclick=reflexion;
$('bcred').onclick=()=>$('cred').showModal();$('bcierra').onclick=()=>$('cred').close();
for(const e of ['pointermove','pointerdown','keydown'])addEventListener(e,()=>{if($('panel').classList.contains('fuera'))panel(true);else if(suena()||fase==='refl')panel(true);if(c&&c.state!=='running')c.resume()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(c){vela();c.resume();$('despierta').play().catch(()=>{})}mide()}});
addEventListener('online',()=>mide());
setInterval(()=>{const h=performance.now()-ultima;if(h>(margen===null?2e4:6e5))mide()},5000);
meta0=objetivo();mide();pintaEstado();$('bson').focus();requestAnimationFrame(cuadro);
