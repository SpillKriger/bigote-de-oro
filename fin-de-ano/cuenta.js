// Cuenta regresiva de fin de año. T = segundos respecto a la medianoche (negativo: falta).
const $=i=>document.getElementById(i),SHOW={"pre":60,"dur":126,"fuegos":[{"t":0.0,"g":1.0,"x":0,"b":1},{"t":0.35,"g":0.8,"x":-0.6,"b":0},{"t":0.62,"g":0.8,"x":0.6,"b":0},{"t":2.2,"g":0.45,"x":-0.19,"b":1},{"t":3.02,"g":0.67,"x":0.35,"b":0},{"t":4.26,"g":0.73,"x":-0.7,"b":1},{"t":4.82,"g":0.9,"x":-0.8,"b":0},{"t":6.01,"g":0.81,"x":-0.54,"b":0},{"t":8.21,"g":0.9,"x":-0.78,"b":1},{"t":10.11,"g":0.85,"x":-0.24,"b":1},{"t":10.81,"g":0.91,"x":-0.49,"b":0},{"t":11.26,"g":0.81,"x":-0.61,"b":0},{"t":11.62,"g":0.63,"x":0.24,"b":0},{"t":11.9,"g":0.5,"x":-0.33,"b":1},{"t":12.97,"g":0.62,"x":0.31,"b":0},{"t":16.55,"g":0.63,"x":0.33,"b":0},{"t":18.38,"g":0.74,"x":-0.37,"b":0},{"t":19.24,"g":0.81,"x":0.76,"b":0},{"t":19.9,"g":0.53,"x":0.66,"b":0},{"t":20.19,"g":0.88,"x":0.12,"b":0},{"t":20.85,"g":0.71,"x":0.42,"b":0},{"t":21.12,"g":0.56,"x":0.3,"b":0},{"t":21.78,"g":0.74,"x":0.3,"b":0},{"t":22.99,"g":0.79,"x":0.25,"b":1},{"t":23.63,"g":0.59,"x":0.78,"b":1},{"t":24.17,"g":0.63,"x":0.08,"b":0},{"t":25.0,"g":0.58,"x":0.14,"b":0},{"t":26.32,"g":0.93,"x":0.15,"b":0},{"t":26.56,"g":0.52,"x":-0.48,"b":0},{"t":26.84,"g":0.74,"x":-0.59,"b":0},{"t":27.1,"g":0.28,"x":-0.81,"b":1},{"t":31.94,"g":0.16,"x":0.03,"b":1},{"t":36.33,"g":0.27,"x":-0.17,"b":1},{"t":38.51,"g":0.27,"x":-0.52,"b":0},{"t":42.3,"g":0.29,"x":-0.63,"b":1},{"t":42.78,"g":0.17,"x":-0.63,"b":0},{"t":46.19,"g":0.2,"x":0.19,"b":1},{"t":53.58,"g":0.14,"x":0.39,"b":0},{"t":54.1,"g":0.3,"x":-0.32,"b":1},{"t":55.81,"g":0.14,"x":-0.28,"b":0},{"t":59.82,"g":0.18,"x":0.1,"b":0}],"campanas":[30.0,32.6,35.2,37.8,40.4,43.0,45.6,48.2,50.8,53.4,56.0,58.6]};
const REF=64,ZONAS=[[-5,'Cancún'],[-6,'Centro de México'],[-7,'Pacífico']],Q=new URLSearchParams(location.search);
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
  if(margen===null||T<-65||T>140){desf=(lo+hi)/2;margen=(hi-lo)/2}ultima=performance.now()}
 pintaEstado()}

/* ---------- objetivo y ensayo ---------- */
let sim=null,meta0=0,anio=2027;
function objetivo(){const z=ZONAS[zona][0]*36e5,l=new Date(ahora()+z),y=l.getUTCFullYear(),e=Date.UTC(y,0,1)-z;
 if(ahora()-e<12*36e5){anio=y;return e}anio=y+1;return Date.UTC(y+1,0,1)-z}
const falta=()=>(ahora()-meta0)/1000,T=()=>sim===null?falta():(performance.now()-sim)/1000;
if(Q.has('falta'))setTimeout(()=>{sim=performance.now()+Q.get('falta')*1000},0);

/* ---------- sonido ---------- */
const trae=async(u,como)=>{for(let i=0;;i++)try{const r=await fetch(u);if(!r.ok)throw r.status;return await r[como]()}catch(e){if(i>6)throw e;await new Promise(s=>setTimeout(s,800*2**i))}};
const crudo=trae('audio/momento.mp3','arrayBuffer');crudo.catch(()=>{});
const blobs={};let guardados=0;
(async()=>{for(const n of ['reflexion','espera1','espera2','espera3','espera4','espera5'])try{blobs[n]=URL.createObjectURL(await trae(`audio/${n}.mp3`,'blob'));guardados++;pintaEstado()}catch{}})();
const url=n=>blobs[n]||`audio/${n}.mp3`;
let c=null,buf=null,src=null,ini=0,gM,gE,gR,eE,eR,pista=0,errA='';
const suena=()=>c?.state==='running';
function activa(){
 if(!c){try{c=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'playback'})}catch{errA='Este navegador no permite el sonido.';return pintaEstado()}
  const g=()=>{const x=c.createGain();x.connect(c.destination);return x};gM=g();gE=g();gR=g();gE.gain.value=0;
  eE=new Audio(url('espera1'));eR=new Audio(url('reflexion'));for(const [e,k] of [[eE,gE],[eR,gR]])c.createMediaElementSource(e).connect(k);
  eR.volume=0;eR.play().then(()=>{if(T()<REF)eR.pause();eR.volume=1}).catch(()=>{eR.volume=1});
  eE.play().then(()=>{if(T()>-70&&T()<REF+230)eE.pause()}).catch(()=>{});
  eE.onended=()=>{pista=(pista+1)%5;eE.src=url('espera'+(pista+1));eE.play().catch(()=>{})};
  crudo.then(b=>new Promise((a,z)=>{const p=c.decodeAudioData(b,a,z);p?.catch?.(z)})).then(b=>{buf=b;pintaEstado()}).catch(()=>{errA='No se pudo preparar el sonido. Recarga la página.';pintaEstado()});
  c.onstatechange=pintaEstado}
 c.resume();$('despierta').play().catch(()=>{});vela();
 const d=document.documentElement;(d.requestFullscreen||d.webkitRequestFullscreen)?.call(d)?.catch?.(()=>{});pintaEstado()}
async function vela(){try{vela.l=await navigator.wakeLock?.request('screen')}catch{}}
function sube(g,v,s){const t=c.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(v,t+s)}
function para(){if(src){try{src.stop()}catch{}src=null}if(eR&&!eR.paused)eR.pause()}
let quiereE=null;
function espera(si,s){if(quiereE===si)return;quiereE=si;if(si)eE.play().catch(()=>{});sube(gE,si?.62:0,s);if(!si)setTimeout(()=>{if(quiereE===false)eE.pause()},s*1000+100)}
function audio(t){if(!suena())return;
 const lat=Math.min(.3,c.outputLatency||0);
 if(buf&&t>-62&&t<SHOW.dur-61){const p=t+SHOW.pre+lat;
  if(src&&Math.abs(c.currentTime-ini-p)>.1&&(t<-11||Math.abs(c.currentTime-ini-p)>.4)){try{src.stop()}catch{}src=null}
  if(!src){src=c.createBufferSource();src.buffer=buf;src.connect(gM);const m=.06,k=c.currentTime;if(p<0){ini=k-p;src.start(ini)}else{ini=k-p;src.start(k+m,p+m)}}}
 else if(src&&t>=SHOW.dur-60)src=null;
 if(t>=REF&&t<REF+225){const p=t-REF;if(eR.paused){if(!audio.r||performance.now()-audio.r>1500){audio.r=performance.now();if(blobs.reflexion&&eR.src!==blobs.reflexion)eR.src=blobs.reflexion;if(Math.abs(eR.currentTime-p)>.4)eR.currentTime=p;eR.play().catch(()=>{})}}
  else if(Math.abs(eR.currentTime-p)>.7&&performance.now()-audio.r>4000){audio.r=performance.now();eR.currentTime=p}}
 espera(t<-66||t>REF+228,t<-66?2.5:5)}

/* ---------- rayos ---------- */
const NS='http://www.w3.org/2000/svg',rayos=[];
{const X=800,Y=905,P=(r,a)=>`${(X-r*Math.cos(a)).toFixed(1)} ${(Y-r*Math.sin(a)).toFixed(1)}`;let h=`<defs><radialGradient id="oro" gradientUnits="userSpaceOnUse" cx="800" cy="905" r="900"><stop offset=".22" stop-color="#ffe9b0"/><stop offset=".42" stop-color="#d9a94e"/><stop offset="1" stop-color="#6b4716" stop-opacity=".25"/></radialGradient><radialGradient id="luz" gradientUnits="userSpaceOnUse" cx="800" cy="905" r="620"><stop offset="0" stop-color="#ffdf96"/><stop offset=".3" stop-color="#b97f2c" stop-opacity=".6"/><stop offset="1" stop-color="#3a2408" stop-opacity="0"/></radialGradient></defs><circle class="disco" cx="800" cy="905" r="620"/>`;
 for(let i=0;i<60;i++){const w=Math.PI/60,a=w*(i+.5),e=w*.2,L=i%5==2?860:i%5==1||i%5==3?640:500;h+=`<path d="M${P(218,a-e*.7)}L${P(L,a-e)}L${P(L+26,a)}L${P(L,a+e)}L${P(218,a+e*.7)}Z"/>`}
 h+=`<path class="arco" style="opacity:.55;fill:none" d="M${P(204,0)}A204 204 0 0 1 ${P(204,Math.PI)}"/><path class="arco" style="opacity:.3;fill:none" d="M${P(194,0)}A194 194 0 0 1 ${P(194,Math.PI)}"/>`;$('sol').innerHTML=h;rayos.push(...$('sol').querySelectorAll('path:not(.arco)'))}
let enc=-1;const prende=n=>{if(n===enc)return;enc=n;rayos.forEach((r,i)=>r.classList.toggle('on',i<n))};

/* ---------- cielo: polvo de oro y fuegos ---------- */
const cv=$('cielo'),x=cv.getContext('2d');let W,H;
const mide2=()=>{const k=Math.min(1,1280/innerWidth);W=cv.width=innerWidth*k|0;H=cv.height=innerHeight*k|0};mide2();addEventListener('resize',mide2);
const TONOS=['#fff6d8','#ffe3a0','#f0c465','#d99e3c'],halo=TONOS.map(k=>{const q=document.createElement('canvas');q.width=q.height=24;const y=q.getContext('2d'),g=y.createRadialGradient(12,12,0,12,12,12);g.addColorStop(0,'#fff');g.addColorStop(.22,k);g.addColorStop(1,'transparent');y.fillStyle=g;y.fillRect(0,0,24,24);return q});
const polvo=Array.from({length:46},()=>({x:Math.random(),y:Math.random(),v:.006+Math.random()*.014,f:Math.random()*7,r:1.5+Math.random()*3}));
let ch=[],pr=0,hechos=new Set(),subidos=new Set(),lento=0;
function estalla(f){const gr=f.b?1.35:1,n=Math.round((f.b?150:95)*(.5+f.g*.5)*(lento>25?.55:1)),cx=W*(.5+f.x*.4),cy=H*(.40-.26*f.g),v0=H*.36*gr*(.45+f.g*.55),k0=Math.random()*4|0;
 for(let i=0;i<n&&ch.length<700;i++){const a=i/n*6.283+Math.random()*.1,v=v0*(f.b?(.35+.65*Math.sqrt(Math.random())):(.82+Math.random()*.18)*(i%3?1:.55));ch.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:0,m:1.5+Math.random()*1.1*gr,k:(k0+(i%2))%4,r:f.b?12:9.5})}}
function cielo(dt,t,ms){x.globalCompositeOperation='source-over';x.clearRect(0,0,W,H);x.globalCompositeOperation='lighter';
 for(const p of polvo){p.y+=p.v*dt;if(p.y>1.02){p.y=-.02;p.x=Math.random()}x.globalAlpha=.18+.3*(.5+.5*Math.sin(ms/1400+p.f));const s=p.r*2.4;x.drawImage(halo[2],(p.x+.012*Math.sin(ms/3100+p.f))*W-s/2,p.y*H-s/2,s,s)}
 if(t>-2&&t<64)SHOW.fuegos.forEach((f,i)=>{const d=t-f.t;if(d>=0&&!hechos.has(i)){hechos.add(i);if(d<.6)estalla(f)}
  else if(d<0&&d>-1.1&&f.t>1.5){const q=1+d/1.1,y=H*(1-(1-(.42-.26*f.g))*(1-(1-q)**2)),X=W*(.5+f.x*.4);x.globalAlpha=.8*(1-q*.6);x.drawImage(halo[1],X-4,y-4,8,8);x.globalAlpha*=.5;x.drawImage(halo[3],X-2,y,4,H*.05)}});
 if(ch.length){const fr=Math.exp(-1.9*dt);ch=ch.filter(p=>(p.l+=dt)<p.m);x.lineCap='round';
  for(const p of ch){p.vx*=fr;p.vy=p.vy*fr+H*.085*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const q=1-p.l/p.m;x.globalAlpha=q*(q<.45?.35+.65*Math.random():1);const s=p.r*(.7+q);x.strokeStyle=TONOS[p.k];x.lineWidth=1.8;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-p.vx*.055,p.y-p.vy*.055);x.stroke();x.drawImage(halo[p.k],p.x-s/2,p.y-s/2,s,s)}}
 x.globalAlpha=1}

/* ---------- textos ---------- */
const FRASES=()=>[[1,8.2,`Se cierra ${anio-1}.\nGracias por cada día que nos regaló.`],[9.4,16.8,'Hubo días que pesaron y días que nos hicieron reír hasta llorar.'],[18,25,'Todos nos trajeron hasta esta noche, con quienes amamos.'],[26.2,33,'Lo que viene no lo sabemos.\nLo ponemos en las manos de Dios.'],[34.2,72,'«Enséñanos de tal modo a contar nuestros días, que traigamos al corazón sabiduría».','Salmo 90:12',39.8],[74,1e9,`Que ${anio} nos encuentre agradecidos, unidos y en paz.`,'Feliz Año Nuevo',76]];
const MES='enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' '),dos=n=>String(n).padStart(2,'0'),pon=(i,v)=>{const e=$(i);if(e.textContent!==String(v))e.textContent=v};
let fase='',numero=null,frase=-1,ult=performance.now(),segA=null;
function cuadro(ms){requestAnimationFrame(cuadro);const dt=Math.min(.05,(ms-ult)/1000);lento=lento*.95+(ms-ult)*.05;ult=ms;
 if(sim===null||falta()>-75&&falta()<130)meta0=objetivo();
 // si se acerca la medianoche de verdad, el ensayo termina solo
 if(sim!==null&&!Q.has('falta')&&falta()>-75&&falta()<0)finEnsayo();
 const t=T();
 const F=t<-60?'espera':t<-10?'minuto':t<0?'diez':t<30?'feliz':t<REF-.5?'campanas':'refl';
 if(F!==fase){fase=F;document.body.dataset.fase=F;if(t<0){hechos.clear();ch=[]}numero=null;frase=-1;$('sol').classList.remove('alba');pon('anio',anio);if(F!=='espera')panel(!suena());pintaEstado()}
 const l=new Date(ahora()+ZONAS[zona][0]*36e5),seg=Math.floor(ahora()/1000);
 if(seg!==segA){segA=seg;const h=l.getUTCHours();pon('local',`${ZONAS[zona][1]}, ${h%12||12}:${dos(l.getUTCMinutes())}:${dos(l.getUTCSeconds())} ${h<12?'a.m.':'p.m.'}`);pon('fecha',`${l.getUTCDate()} de ${MES[l.getUTCMonth()]} de ${l.getUTCFullYear()}`)}
 if(t<0){const r=Math.ceil(-t),d=r/86400|0;$('gd').hidden=!d;$('reloj').classList.toggle('dias',d>0);pon('d',d);pon('ld',d==1?'día':'días');pon('h',dos((r/3600|0)%24));pon('m',dos((r/60|0)%60));pon('s',dos(r%60));
  if(F==='diez'){if(r!==numero){numero=r;pon('num',r);const n=$('num');n.classList.remove('t');void n.offsetWidth;n.classList.add('t')}prende((11-r)*6)}
  else prende((60-r%60)%60||(r%60?0:60))}
 else if(F==='feliz')prende(60);
 else if(F==='campanas'){const k=SHOW.campanas.filter(b=>b<=t).length;if(k!==numero){numero=k;pon('toque',k||'')}prende(k*5)}
 else{const p=t-REF,L=FRASES();let i=L.findIndex(f=>p>=f[0]&&p<f[1]);if(i!==frase){frase=i;const e=$('frase');if(i<0){e.classList.remove('ver');$('cita').classList.remove('ver')}else{e.textContent=L[i][2];e.className=(L[i][3]&&i==4?'v ':'')+'ver';$('cita').textContent=L[i][3]||''}}
  if(i>=0&&L[i][4])$('cita').classList.toggle('ver',p>=L[i][4]);$('sol').classList.toggle('alba',p>45)}
 cielo(dt,t,ms);audio(t)}

/* ---------- controles ---------- */
let tP;function panel(si){$('panel').classList.toggle('fuera',!si);document.body.classList.toggle('quieto',!si);clearTimeout(tP);if(si&&suena())tP=setTimeout(()=>panel(false),7000)}
function ensayo(){activa();para();hechos.clear();ch=[];if(quiereE)espera(false,1);sim=performance.now()+66000;fase='';setTimeout(()=>panel(false),1500);pintaEstado()}
function finEnsayo(){sim=null;para();hechos.clear();ch=[];fase='';pintaEstado();panel(true)}
function pintaEstado(){const ok=suena(),f=falta();$('bson').hidden=ok;
 $('bens').textContent=sim!==null?'Terminar ensayo':f>126?'Repetir la celebración':'Ver ensayo';$('bens').hidden=sim===null&&f>-300&&f<=126;
 $('bzona').textContent='Hora: '+ZONAS[zona][1];$('bzona').hidden=sim!==null;
 $('aviso').textContent=errA||(ok?(sim!==null?'Esto es un ensayo.':''):'Activa el sonido antes de la medianoche.');
 $('estado').textContent=(margen!==null?`Hora sincronizada por internet, margen de ${Math.max(.01,margen/1000).toFixed(2)} s`:midiendo?'Consultando la hora por internet…':'Sin internet: se usa la hora de este aparato')+(ok?(buf?guardados>=6?'. Sonido listo y guardado.':'. Sonido listo.':'. Preparando el sonido…'):'')}
$('bson').onclick=()=>{activa();panel(true)};
$('bens').onclick=()=>sim!==null?finEnsayo():ensayo();
$('bzona').onclick=()=>{zona=(zona+1)%3;localStorage.setItem('zonaFin',zona);meta0=objetivo();segA=null;pintaEstado();panel(true)};
$('bcred').onclick=()=>$('cred').showModal();$('bcierra').onclick=()=>$('cred').close();
for(const e of ['pointermove','pointerdown','keydown'])addEventListener(e,()=>{if($('panel').classList.contains('fuera'))panel(true);else if(suena())panel(true);if(c&&c.state!=='running')c.resume()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(c){vela();c.resume();$('despierta').play().catch(()=>{})}mide()}});
addEventListener('online',()=>mide());
setInterval(()=>{const h=performance.now()-ultima;if(h>(margen===null?2e4:6e5))mide()},5000);
meta0=objetivo();mide();pintaEstado();$('bson').focus();requestAnimationFrame(cuadro);
