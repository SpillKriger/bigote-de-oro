if(!window.ESCEL){
const HAY=typeof mqtt!='undefined',HS=location.hash,RT=HAY&&/^#tele=[A-Z]{6}$/i.test(HS)?HS.slice(6).toUpperCase():null;
const $=s=>document.querySelector(s),app=$('#app'),hoja=$('#hoja'),escena=$('#escena');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const pl=(n,a,b)=>n+' '+(n==1?a:b),junta=u=>u.length>1?u.slice(0,-1).join(', ')+' y '+u.at(-1):u[0]||'';
const local={get(k){try{return JSON.parse(localStorage.getItem('isla2-'+k))}catch{return null}},set(k,v){try{localStorage.setItem('isla2-'+k,JSON.stringify(v))}catch{}}};
const tele=()=>location.hash.startsWith('#tele'),quieto=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const COLN=Object.keys(COL),CADUCA=12*36e5;
const nuevo=()=>({v:2,rev:0,vista:'portada',nav:false,modos:[],dados:'app',dura:'normal',reloj:false,meta:10,jug:['Jugador 1','Jugador 2','Jugador 3','Jugador 4'].map((n,i)=>({n,c:COLN[i]}))});
let S=local.get('estado')||nuevo(),undo=[],db=null,leido=false,pendiente=false,ver=null,cavando=false,vistaYa=null;
let pasoT=0,tiroVisto=S.tiroId||0,girando=false,escVista=S.esc?.id||0,turnoVisto='';
const tiene=m=>S.modos.includes(m),V01=s=>s.nav?1:0,nom=(k,s=S)=>MODOS[k][s.nav?'nav':'base'],bicho=(s=S)=>s.nav?'el kraken':'el dragón',txt=(x,s=S)=>typeof x=='function'?x(s.nav):x;
const act=f=>{undo.push(JSON.stringify(S));if(undo.length>40)undo.shift();if(f(S)===false){undo.pop();return false}guarda();pinta();return true};
let cola=Promise.resolve();
function guarda(){if(RT)return;S.rev=Math.max(Date.now(),S.rev+1);local.set('estado',S);avisaSala();if(!db)return;if(!leido){pendiente=true;return}const rev=S.rev,j=JSON.stringify(S);cola=cola.then(()=>rev==S.rev?db.doc('partida/estado').set({rev,j}):0).catch(()=>aviso('No se pudo sincronizar con la tele. Aquí pueden seguir jugando.'))}
let avT;function aviso(t){const a=$('#aviso');a.textContent=t;a.classList.add('si');clearTimeout(avT);avT=setTimeout(()=>a.classList.remove('si'),4200)}
const son=(n,o)=>{try{SON.fx(n,o)}catch{}};

/* ---------- reglas ---------- */
const total=(s,i)=>{const j=s.jug[i];return j.p+(s.ruta==i?2:0)+(s.ejer==i?2:0)+j.x};
const metaDe=s=>META[s.nav?'nav':'base'][s.dura],ciudad=s=>s.dura!='clasica';
const carta=(s=S)=>{const a=s.ev?.act;if(!a)return null;const e=CARTAS[a.i],x=t=>t.replace('{n}',a.n).replace('{r}',a.r);return{...e,t:x(s.nav?e.v:e.b),d:x(e.d),num:e.m=='doble'?a.n:0}};
const marca=(s,m)=>carta(s)?.m==m;
function sorteaCarta(s){if(!s.ev.mazo.length)s.ev.mazo=baraja(CARTAS.map((_,i)=>i).filter(i=>s.nav||!CARTAS[i].nav));s.ev.act={i:s.ev.mazo.pop(),n:[4,5,6,8,9,10][azar(6)],r:REC[azar(5)]}}
const nombreLoseta=(s,i)=>{const h=s.mapa.h[i];return TER[h.t][1]+(h.n?' '+h.n:'')};
// La bestia cae y se mueve entre losetas con número; prefiere las que más producen.
function posa(s){const b=s.be,m=s.mapa,ok=m.h.map((h,i)=>i).filter(i=>m.h[i].n&&i!=b.pos);let l=b.pos==null?ok.filter(i=>puntitos(m.h[i].n)>3&&!m.isla[i]):[];for(let d=2;b.pos!=null&&l.length<3;d++)l=ok.filter(i=>dist(m,i,b.pos)<=d&&i!=b.antes);
 const p=l.flatMap(i=>Array(puntitos(m.h[i].n)).fill(i));b.antes=b.pos;b.pos=p[azar(p.length)];cubre(s)}
function cubre(s){const b=s.be;b.ex=null;if(b.hp>b.max/2)return;const l=VEC[s.mapa.tipo][b.pos].filter(i=>s.mapa.h[i].n);if(l.length)b.ex=l[azar(l.length)]}
const tapadas=s=>s.be&&!s.be.muerta&&s.be.pos!=null?[s.be.pos,s.be.ex].filter(x=>x!=null):[];
function escondeTesoro(s){const m=s.mapa,t=s.te,l=m.h.map((_,i)=>i).filter(i=>m.h[i].t!='mar'&&!t.ant?.includes(i)&&(!s.nav||(t.k==0)==(m.isla[i]==0)));t.en=l[azar(l.length)];t.hoyos={}}
// Losetas que siguen siendo posibles con las distancias que ya se saben.
const posibles=s=>{const t=s.te,m=s.mapa;return m.h.map((_,i)=>i).filter(i=>m.h[i].t!='mar'&&!t.ant?.includes(i)&&Object.entries(t.hoyos).every(([j,d])=>dist(m,i,+j)==d)&&(!s.nav||(t.k==0)==(m.isla[i]==0)))};
const muestra=(s,...l)=>{s.esc={id:Date.now(),l}};
function empieza(s){
 s.vista='juego';s.seg=false;s.ronda=1;s.turno=0;s.tiro=null;s.nt=0;s.hist=[];s.mazo=[];s.ini=Date.now();s.tIni=Date.now();s.tiroId=0;s.ruta=s.ejer=null;s.ult=false;s.esc=null;s.gana=null;
 s.jug.forEach((j,i)=>{j.p=ciudad(s)?3:2;j.x=0;j.is=0;delete j.mis;if(s.modos.includes('secreto'))j.mis=s.eli[i].map(k=>({m:s.mis[i][k],ok:false}))});
 delete s.ev;delete s.te;delete s.be;
 if(s.modos.includes('augurio'))s.ev={mazo:[],act:null};
 if(s.modos.includes('tesoro')){s.te={k:0,ant:[],hechos:[]};escondeTesoro(s)}
 if(s.modos.includes('bestia')){const n=s.jug.length*3;s.be={hp:n,max:n,pos:null,ex:null,g:s.jug.map(()=>0),ya:false}}
}
const limite=s=>DURA[s.dura].m*6e4;
function nuevaRonda(s){
 if(s.ult){s.vista='cierre';s.fin=Date.now();return}
 s.ronda++;const l=[],r={k:'ronda',n:s.ronda};
 if(s.ev){sorteaCarta(s);r.c=1}
 if(s.be&&!s.be.muerta){const llega=s.be.pos==null;posa(s);if(llega)l.push({k:'llega',i:s.be.pos});else r.b=s.be.pos}
 if(r.c||r.b!=null)l.unshift(r);
 // La última ronda se anuncia a tiempo para no pasarse de la duración elegida.
 const L=limite(s),va=Date.now()-s.ini;if(L&&va+va/(s.ronda-1)*1.4>=L){s.ult=true;l.push({k:'ultima'})}
 if(l.length)muestra(s,...l)}
function pasa(s){if(par(s.jug.length)&&!s.seg&&s.tiro){s.seg=true;s.tIni=Date.now();return}s.seg=false;s.tiro=null;s.nt=0;if(s.te){s.te.ya=false}if(s.be)s.be.ya=false;s.turno=(s.turno+1)%s.jug.length;s.tIni=Date.now();if(!s.turno)nuevaRonda(s)}
// Con 5 o más, la regla oficial de turno doble: al terminar, otra persona hace una acción extra sin tirar ni comerciar con los demás.
const par=n=>n<5?0:n<7?3:4,pareja=s=>s.jug[(s.turno+par(s.jug.length))%s.jug.length],actor=s=>s.seg?(s.turno+par(s.jug.length))%s.jug.length:s.turno;
const puedeTirar=s=>!s.tiro||(marca(s,'dos')&&s.nt<2);
function tira(s,suma){
 if(!puedeTirar(s))return false;let a=0,b=0;const saca=()=>{if(s.dados=='mazo'){if(s.mazo.length<6)s.mazo=baraja([...Array(36).keys()]);const k=s.mazo.pop();a=k%6+1;b=(k/6|0)+1}else{a=azar(6)+1;b=azar(6)+1}return a+b};
 if(!suma)do suma=saca();while(suma==7&&marca(s,'tregua'));
 s.tiro={a,b,s:suma};s.nt=(s.nt||0)+1;s.tiroId=Date.now();s.hist.push(suma)}
function golpea(s,cartas,gratis){const b=s.be,i=s.turno;if(!b||b.muerta||b.ya||b.pos==null||!s.tiro||s.seg)return false;
 const d=Array.from({length:cartas+(gratis?1:0)},()=>azar(6)+1),g=Math.min(b.hp,d.filter(x=>x>3).length),antes=b.hp;b.hp-=g;b.g[i]+=g;b.ya=true;const r={k:'golpe',d,g,j:i,antes};
 if(!b.hp){const m=Math.max(...b.g),top=b.g.map((x,k)=>x==m?k:-1).filter(k=>k>=0);top.forEach(k=>s.jug[k].x+=top.length>1?1:2);s.jug[i].x+=1;b.muerta=true;b.top=top;b.fin=i;muestra(s,r,{k:'muerte'})}
 else{if(antes>b.max/2&&b.hp<=b.max/2){cubre(s);r.furia=1}muestra(s,r)}}

/* ---------- acciones ---------- */
const va=v=>{act(s=>{s.vista=v});scrollTo(0,0)};
const A={
 caja:v=>{act(s=>{s.nav=v=='1';delete s.mis;delete s.eli;s.meta=metaDe(s);s.vista='modos'});son(S.nav?'campana':'cuerno',{v:.7});scrollTo(0,0)},
 va:v=>{son('papel');va(v)},
 modo:k=>{act(s=>{delete s.mis;delete s.eli;s.modos=s.modos.includes(k)?s.modos.filter(m=>m!=k):ORDEN.filter(m=>m==k||s.modos.includes(m))});son(tiene(k)?'espada2':'toque',{v:.55})},
 reglas:k=>{son('papel');abre(hojaModo(k),'larga')},
 guia:()=>{son('papel');abre(`<h2>Qué es Isla viva</h2>${video('guia')}<ul class="puntos-l"><li><b>Ustedes ponen el Catan de verdad:</b> tablero, cartas, piezas y tratos entre jugadores.</li><li><b>La app hace lo demás:</b> arma el mapa, tira los dados, abre las cartas de ronda, esconde los tesoros, mueve a la bestia y lleva puntos y tiempo.</li><li><b>Las reglas de Catan no cambian.</b> Los modos se suman encima y dan puntos extra, así que la partida termina antes.</li></ul>`,'larga')},
 cuantos:v=>act(s=>{const n=+v;delete s.mis;delete s.eli;while(s.jug.length>n){let k=s.jug.length-1;while(k>=0&&s.jug[k].id)k--;s.jug.splice(k<0?s.jug.length-1:k,1)}while(s.jug.length<n)s.jug.push({n:'Jugador '+(s.jug.length+1),c:COLN.find(c=>!s.jug.some(j=>j.c==c))})}),
 color:v=>act(s=>{const j=s.jug[v],k=COLN[(COLN.indexOf(j.c)+1)%COLN.length],o=s.jug.find(x=>x.c==k);if(o)o.c=j.c;j.c=k}),
 sube:v=>act(s=>{const i=+v,[j]=s.jug.splice(i,1);s.jug.splice(i-1,0,j)}),
 dura:v=>act(s=>{s.dura=v;s.meta=metaDe(s)}),dados:v=>act(s=>{s.dados=v}),reloj:()=>act(s=>{s.reloj=!s.reloj}),
 meta:v=>act(s=>{s.meta=Math.max(5,Math.min(20,s.meta+ +v))}),
 mapa:()=>{act(s=>{s.jug.forEach((j,i)=>j.n=j.n.trim()||'Jugador '+(i+1));s.vista='mapa';s.paso=0;const t=tipoMapa(s.nav,s.jug.length);if(s.mapa?.tipo!=t)s.mapa=nuevoMapa(t)});son('papel');scrollTo(0,0)},
 otro:()=>{act(s=>{s.mapa=nuevoMapa(s.mapa.tipo)});son('revela',{v:.5})},
 paso:v=>{act(s=>{const n=s.paso+ +v;if(n<0){s.vista='mesa';return}if(n>=pasosMapa(s).length){s.vista='listos';if(s.modos.includes('secreto')&&(!s.mis||s.mis.length!=s.jug.length))reparte(s);return}s.paso=n});son('toque');if(S.vista!='mapa')scrollTo(0,0)},
 secreto:v=>{if(red&&S.jug[+v].id&&vivo(S.jug[+v]))return aviso('Los secretos de '+S.jug[+v].n+' están en su celular.');ver={i:+v,abierta:false};pintaSecreto()},mostrar:()=>{ver.abierta=true;son('papel');pintaSecreto()},
 elige:v=>{act(s=>{const e=s.eli[ver.i],k=+v;if(e.includes(k))s.eli[ver.i]=e.filter(x=>x!=k);else if(e.length<2)e.push(k);else return false});son('toque');pintaSecreto()},
 cerrar:()=>{ver=null;hoja.close()},
 jugar:()=>{if(!act(s=>{if(s.modos.includes('secreto')&&s.eli.some(e=>e.length<2))return false;empieza(s)}))return;son(S.nav?'campana':'cuerno');son('tambores',{en:1.2,v:.7});scrollTo(0,0)},
 tirar:()=>{act(s=>tira(s))},fisico:v=>{if(+v==7&&marca(S,'tregua'))return aviso((S.nav?'Bandera blanca':'Tregua')+': el 7 no cuenta. Tiren otra vez.');act(s=>tira(s,+v))},
 pasar:()=>{if(marca(S,'dos')&&S.nt<2)return aviso('Esta ronda se tira dos veces por turno.');cavando=false;pasoT=Date.now();act(s=>pasa(s));son('toque')},
 puntos:v=>{const i=+v;abre(hojaPuntos(i));hoja.dataset.p=i},
 suma:v=>{const[i,d,x]=v.split(',').map(Number);act(s=>{const j=s.jug[i];if(j.p+d<0||j.p>25)return false;j.p+=d;if(x)j.is=(j.is||0)+1});if(d>0)son('monedas',{v:.8});refPuntos()},
 ruta:v=>{act(s=>{s.ruta=s.ruta==+v?null:+v});son('monedas',{v:.8});refPuntos()},ejer:v=>{act(s=>{s.ejer=s.ejer==+v?null:+v});son('espada2',{v:.7});refPuntos()},
 misMis:()=>{if(red&&S.jug[actor(S)].id&&vivo(S.jug[actor(S)]))return aviso('Los secretos de '+S.jug[actor(S)].n+' están en su celular.');ver={i:actor(S),abierta:false,juego:true};pintaSecreto()},
 cobra:v=>{act(s=>{const a=actor(s),j=s.jug[a],m=j.mis?.[v];if(!m||m.ok||!s.tiro)return false;m.ok=true;j.x+=MISIONES[m.m].p;muestra(s,{k:'jura',j:a,m:m.m})});ver=null;hoja.close()},
 cavar:()=>{cavando=!cavando;son('toque');pinta();if(cavando)$('#mapa')?.scrollIntoView({block:'center',behavior:quieto()?'auto':'smooth'})},
 cava:v=>{const i=+v,t=S.te;if(!cavando||!t||t.ya||!S.tiro||S.seg||t.k>2)return;if(t.hoyos[i]!=null)return aviso('Ahí ya excavaron. Elige otra loseta.');cavando=false;
  act(s=>{const t=s.te,d=dist(s.mapa,i,t.en);t.ya=true;t.hoyos[i]=d;const r={k:'cava',i,d,j:s.turno};if(!d){r.p=t.k<2?1:2;s.jug[s.turno].x+=r.p;t.hechos.push(s.turno);t.ant.push(i);t.k++;r.quedan=3-t.k;if(t.k<3)escondeTesoro(s)}else t.res={i,d,j:s.turno};if(!d)t.res=null;muestra(s,r)})},
 atacar:()=>{abre(hojaAtaque())},
 golpe:v=>{const g=$('#gratis')?.checked;hoja.close();act(s=>golpea(s,+v,g))},
 gana:v=>{hoja.close();act(s=>{s.vista='fin';s.gana=+v;s.fin=s.fin||Date.now()});scrollTo(0,0)},
 corona:()=>{const t=S.jug.map((_,i)=>total(S,i)),m=Math.max(...t),l=t.map((x,i)=>x==m?i:-1).filter(i=>i>=0);if(l.length==1)return A.gana(l[0]);abre(`<h2>Empate en ${m}</h2><p>Gana quien tenga más cartas de recurso en la mano. Si también empatan ahí, tiren un dado.</p><div class="lista">${l.map(i=>`<button data-a="gana" data-v="${i}">${ficha(S.jug[i].c)}Gana ${esc(S.jug[i].n)}</button>`).join('')}</div>`)},
 deshacer:()=>{if(!undo.length)return aviso('No hay nada que deshacer.');const rev=S.rev,ju=S.jug;S=JSON.parse(undo.pop());S.rev=rev;if(S.jug.length==ju.length)S.jug.forEach((j,i)=>{if(ju[i].id)j.id=ju[i].id});tiroVisto=S.tiroId||0;escVista=S.esc?.id||0;cierraEscena();guarda();pinta();refPuntos();aviso('Listo, regresamos un paso.')},
 menu:()=>{abre(`<h2>Menú</h2><div class="lista"><button data-a="ayuda">Reglas de esta partida</button><button data-a="sonido">Sonido: ${['apagado','solo efectos','música y efectos'][SON.nivel()]}</button><button data-a="grafica">Cómo han salido los dados</button>${HAY?'<button data-a="sala">Conectar celulares o tele</button>':''}${HAY?'':'<button data-a="verTele">Ver en la tele</button>'}<button data-a="acabar">Terminar la partida</button></div>`)},
 ayuda:()=>abre(`<h2>Reglas de esta partida</h2>${turnero(S)}${S.modos.map(k=>`<button class="fila-m" data-a="reglas" data-v="${k}"><img src="img/${k}-${S.nav?'nav':'base'}.webp" alt=""><b>${nom(k)}</b><span>Video y reglas</span></button>`).join('')}`,'larga'),
 grafica:()=>abre(`<h2>Los dados hasta ahora</h2>${grafica()}`),
 sonido:()=>{const n=(SON.nivel()+1)%3;SON.nivel(n);local.set('sonido',n);if(S.vista=='juego')A.menu();else pinta()},
 verTele:()=>abre(`<h2>Ver la partida en la tele</h2><p>Abre este mismo enlace en el navegador de la tele, con tu misma cuenta de Claude, y agrégale <b>#tele</b> al final. Muestra el mapa, los dados y los puntos en grande, y nunca enseña los secretos.</p><p>También puedes duplicar la pantalla del iPad.</p><div class="lista"><button data-a="esTele">Usar este aparato como pantalla</button></div>`),
 esTele:()=>{hoja.close();location.hash='tele'},noTele:()=>{location.hash='inicio';if(RT)location.reload()},
 sala:()=>{hoja.open&&hoja.close();abreSala();abre(hojaSala(),'larga')},cierraSala:()=>{hoja.close();dejaSala()},entrar:()=>{location.hash='entrar'},
 acabar:()=>abre(`<h2>¿Quién ganó?</h2><p>Sumen antes sus cartas de punto ocultas.</p><div class="lista">${S.jug.map((j,i)=>`<button data-a="gana" data-v="${i}">${ficha(j.c)}${esc(j.n)}, con ${total(S,i)}</button>`).join('')}<button data-a="nueva">Salir sin ganador</button></div>`),
 nueva:()=>{hoja.open&&hoja.close();act(s=>{const o=nuevo(),c={};for(const k of['nav','modos','dados','dura','reloj','meta','rev'])c[k]=s[k];const j=s.jug.map(j=>({n:j.n,c:j.c,id:j.id}));for(const k in s)delete s[k];Object.assign(s,o,c,{jug:j,vista:'modos'})});scrollTo(0,0)},
 sigue:()=>sigueEscena()
};
function reparte(s){const b=MISIONES.map((_,i)=>i).filter(i=>(!MISIONES[i].nav||s.nav)&&(!MISIONES[i].con||s.modos.includes(MISIONES[i].con)));
 // A cada quien le tocan dos de 1 punto y una de 2, nunca dos de la misma familia (como 3 y 4 ciudades).
 const saca=p=>{const t=b.filter(i=>MISIONES[i].p==p);let q=[];return ya=>{const fam=ya.map(i=>MISIONES[i].f),sirve=x=>!fam.includes(MISIONES[x].f);if(!q.some(sirve))q=q.concat(baraja(t.filter(x=>!q.includes(x))));let k=q.findIndex(sirve);if(k<0)k=0;return q.splice(k,1)[0]}},f=saca(1),d=saca(2);
 s.mis=s.jug.map(()=>{const a=f([]),c=f([a]);return[a,c,d([a,c])]});s.eli=s.jug.map(()=>[])}
const abre=(h,x='')=>{hoja.innerHTML=`<div class="hoja-c ${x}">${h}<button class="cierra" data-a="cerrar">Cerrar</button></div>`;delete hoja.dataset.p;if(!hoja.open)hoja.showModal();hoja.scrollTop=0};
hoja.addEventListener('close',()=>{ver=null;delete hoja.dataset.p;hoja.innerHTML='';SON.calla(false)});
const refPuntos=()=>{if(hoja.open&&hoja.dataset.p!=null){const i=hoja.dataset.p;hoja.innerHTML=`<div class="hoja-c">${hojaPuntos(+i)}<button class="cierra" data-a="cerrar">Cerrar</button></div>`}};

/* ---------- la sala: este aparato lleva la partida y cada celular recibe solo lo suyo ---------- */
const visto={},vivo=j=>!!j.id&&Date.now()-(visto[j.id]||0)<26e3;
let red=null,salaC=local.get('sala'),enLinea=false,pubT;
const enlace=()=>location.origin+location.pathname+'#sala='+salaC;
async function abreSala(){if(red||RT||!HAY)return;if(!RED.vale(salaC)){salaC=RED.nuevo();local.set('sala',salaC)}red={manda(){}};red=await RED.abre(salaC,true,'casa',oye,v=>{enLinea=v;if(v)publica();pintaSala()});publica();pintaSala()}
function dejaSala(){S.jug.forEach(j=>j.id&&red?.manda(j.id,{k:'fin'}));red?.manda('tele',{k:'fin'});setTimeout(()=>{red?.cierra?.();red=null;salaC=null;local.set('sala',null);act(s=>{s.jug.forEach(j=>delete j.id)})},300)}
const avisaSala=()=>{if(red){clearTimeout(pubT);pubT=setTimeout(publica,40)}};
function publica(){if(!red)return;S.jug.forEach((j,i)=>{if(j.id)red.manda(j.id,{k:'v',v:vistaDe(i)})});red.manda('tele',{k:'t',s:paraTele()})}
const paraTele=()=>({...S,mis:null,eli:S.eli?.map(e=>e.map(()=>0)),mazo:null,jug:S.jug.map(({id,...j})=>({...j,mis:j.mis?.map(m=>({ok:m.ok,m:m.ok?m.m:0}))})),te:S.te&&{...S.te,en:null},ev:S.ev&&{...S.ev,mazo:null}});
const suceso=()=>{if(!S.esc||Date.now()-S.esc.id>12e3||S.vista!='juego')return null;const n=i=>S.jug[i].n;return{id:S.esc.id,l:S.esc.l.map(e=>({ronda:()=>['Ronda '+e.n,e.c&&carta()?carta().t:S.nav?'El kraken cambió de presa':'El dragón cambió de lugar'],llega:()=>[S.nav?'Despertó el kraken':'Llegó el dragón','Tapa '+nombreLoseta(S,e.i)],golpe:()=>[n(e.j)+' atacó',(e.g?pl(e.g,'golpe','golpes'):'Ni un rasguño')+(e.furia?'. ¡Se enfureció!':'')],muerte:()=>[S.nav?'El kraken se hundió':'Cayó el dragón','Quienes lo hirieron toman 1 recurso'],cava:()=>[n(e.j)+' excavó en '+nombreLoseta(S,e.i),e.d?'Está a '+pl(e.d,'loseta','losetas')+(e.d==1?'. Toma 1 recurso':''):'¡Lo encontró! Gana '+pl(e.p,'punto','puntos')+' y 2 recursos'],jura:()=>[n(e.j)+' cumplió un secreto',misionT(e.m,S.nav)],ultima:()=>['Última ronda','Cada quien juega un turno más']})[e.k]())}};
// Lo que ve cada celular. Nunca lleva los secretos de los demás ni el lugar del tesoro.
function vistaDe(i){const s=S,j=s.jug[i],e=carta(),en=s.vista=='juego',m=s.modos.includes('secreto'),t=s.te;
 return{yo:i,vista:s.vista,nav:s.nav,modos:s.modos,meta:s.meta,fis:s.dados=='fisicos',reloj:Date.now(),ini:s.ini,min:DURA[s.dura].m,col:COLN.filter(c=>c==j.c||!s.jug.some(x=>x.c==c)),
 jug:s.jug.map((x,k)=>({n:x.n,c:x.c,p:en||s.vista=='fin'||s.vista=='cierre'?total(s,k):0,cel:vivo(x),ok:x.mis?.filter(q=>q.ok).length||0})),
 ...(s.vista=='listos'&&m&&s.mis?{ofr:s.mis[i].map(k=>[misionT(k,S.nav),MISIONES[k].p]),eli:s.eli[i]}:{}),
 ...(en||s.vista=='cierre'?{ronda:s.ronda,ult:s.ult,turno:s.turno,seg:s.seg,ac:actor(s),par:par(s.jug.length),tiro:s.tiro&&{...s.tiro,id:s.tiroId},tira:!s.seg&&puedeTirar(s),dice:s.tiro?produce():'',ruta:s.ruta==i,ejer:s.ejer==i,is:j.is||0,nis:s.nav?new Set(s.mapa.isla.filter(x=>x>0)).size:0,mis:j.mis?.map(q=>[misionT(q.m,S.nav),MISIONES[q.m].p,q.ok]),
  carta:e&&{t:e.t,d:e.d,ya:e.ya},te:t&&{k:t.k,ya:t.ya,hoyos:t.hoyos,si:t.k<3?posibles(s):[]},be:s.be&&{hp:s.be.hp,max:s.be.max,ya:s.be.ya,muerta:!!s.be.muerta,llego:s.be.pos!=null,yo:s.be.g[i],tapa:tapadas(s),donde:junta(tapadas(s).map(k=>nombreLoseta(s,k)))},mapa:t&&s.mapa,esc:suceso()}:{}),
 ...(s.vista=='fin'?{gana:s.gana}:{})}}
function produce(){const s=S,t=s.tiro,T=tapadas(s);if(t.s==7)return'Más de 7 cartas: descarta la mitad';const l=s.mapa.h.map((h,i)=>({h,i})).filter(x=>x.h.n==t.s&&!T.includes(x.i)).map(x=>TER[x.h.t][1]),c={};l.forEach(x=>c[x]=(c[x]||0)+1);return(Object.keys(c).map(k=>k+(c[k]>1?' ×'+c[k]:'')).join(', ')||'Ninguna loseta produce')+(carta()?.num==t.s?' (doble)':'')}
const limpio=n=>String(n||'').replace(/\s+/g,' ').trim().slice(0,14);
function oye(m){
 if(m.k=='tele'){red.manda('tele',{k:'t',s:paraTele()});return}
 const id=m.de;if(typeof id!='string'||id.length>40)return;let i=S.jug.findIndex(j=>j.id==id);const nuevoV=i>=0&&!vivo(S.jug[i]);visto[id]=Date.now();
 const lugares=()=>red.manda(id,{k:'l',nav:S.nav,vista:S.vista,jug:S.jug.map(j=>({n:j.n,c:j.c,id:!!j.id,cel:vivo(j)}))});
 if(m.k=='hola'){if(i<0)lugares();else{red.manda(id,{k:'v',v:vistaDe(i)});if(nuevoV){pintaSala();avisaSala()}}return}
 if(m.k=='sal'&&i>=0){act(s=>{delete s.jug[i].id});pintaSala();return}
 if(m.k=='entra'){const n=limpio(m.n),antes=['portada','modos','mesa'].includes(S.vista);if(i<0){
   let k=Number.isInteger(m.lu)&&S.jug[m.lu]&&!vivo(S.jug[m.lu])?m.lu:-1;
   if(k<0&&n)k=S.jug.findIndex(j=>!j.id&&j.n.toLowerCase()==n.toLowerCase());
   if(k<0&&antes){k=S.jug.findIndex(j=>!j.id&&/^Jugador \d$/.test(j.n));if(k<0&&S.jug.length<8){act(s=>{delete s.mis;delete s.eli;s.jug.push({n,c:COLN.find(c=>!s.jug.some(j=>j.c==c))})});k=S.jug.length-1}}
   if(k<0)return red.manda(id,{k:'no',t:antes?'La mesa ya tiene 8 personas.':'La partida ya empezó. Toca tu nombre en la lista para tomar tu lugar.'});
   act(s=>{s.jug[k].id=id;if(n&&antes)s.jug[k].n=n});i=k;son('espada2',{v:.6});aviso(`${S.jug[k].n} ya está en la mesa.`)}
  else if(n&&antes)act(s=>{s.jug[i].n=n});
  pintaSala();red.manda(id,{k:'v',v:vistaDe(i)});return}
 if(m.k=='acc'&&i>=0&&typeof m.a=='string'){hazDe(i,m.a,m.v);avisaSala()}}
// Acciones que un celular puede pedir. Todo se revisa aquí: de quién es el turno y qué se puede.
function hazDe(i,a,v){const s=S,mio=s.vista=='juego'&&actor(s)==i,tur=mio&&!s.seg,n=Number(v);
 if(a=='color'&&['portada','modos','mesa'].includes(s.vista)){if(COLN.includes(v)&&!s.jug.some(j=>j.c==v))act(s=>{s.jug[i].c=v});return}
 if(a=='elige'&&s.vista=='listos'&&s.eli){if(![0,1,2].includes(n))return;act(s=>{const e=s.eli[i];if(e.includes(n))s.eli[i]=e.filter(x=>x!=n);else if(e.length<2)e.push(n);else return false});return}
 if(a=='sigue'){if(mio&&!escena.hidden)sigueEscena();return}
 if(a=='suma'&&['juego','cierre'].includes(s.vista)){if(v=='ruta')A.ruta(i);else if(v=='ejer')A.ejer(i);else if(v=='isla'){if(s.nav&&s.mapa&&(s.jug[i].is||0)<new Set(s.mapa.isla.filter(x=>x>0)).size)A.suma(i+',1,1')}else if(v==1||v==-1)A.suma(i+','+v);return}
 if(!mio)return;if(girando){if(a!='tirar'&&(v?.z||0)<6)setTimeout(()=>hazDe(i,a,a=='golpe'?{...v,z:(v.z||0)+1}:v),300);return}
 if(a=='tirar'&&tur&&s.dados!='fisicos'&&!girando){cierraEscena();A.tirar()}
 else if(a=='fisico'&&tur&&s.dados=='fisicos'&&n>1&&n<13){if(n==7&&marca(s,'tregua'))return red.manda(s.jug[i].id,{k:'av',t:(s.nav?'Bandera blanca':'Tregua')+': el 7 no cuenta. Tira otra vez.'});cierraEscena();A.fisico(n)}
 else if(a=='pasar'&&s.tiro&&!(tur&&puedeTirar(s))){cierraEscena();A.pasar()}
 else if(a=='cobra')A.cobra(v);
 else if(a=='cava'&&tur&&s.te&&!s.te.ya&&s.mapa.h[n]?.t&&s.mapa.h[n].t!='mar'&&s.te.hoyos[n]==null){cavando=true;A.cava(n);cavando=false}
 else if(a=='golpe'&&tur&&[1,2,3].includes(v?.n))act(s=>golpea(s,v.n,!!v.g));
 else if(a=='gana'&&s.tiro&&total(s,i)>=s.meta)A.gana(i)}
const panelSala=()=>`<div class="sala" id="sala">${salaHTML()}</div>`;
const salaHTML=()=>!red?`<button class="gran" data-a="sala">Conectar celulares</button><p>Cada quien pone su nombre, ve sus secretos y juega desde su celular.</p>`:!enLinea||!salaC?'<p>Abriendo la sala…</p>':`<button class="qr-b" data-a="sala" aria-label="Ver el código en grande">${RED.qr(enlace())}</button><div><b class="codigo">${salaC}</b><p>Escaneen con la cámara, o abran esta página en su celular y escriban el código.</p><p class="con">${pl(S.jug.filter(vivo).length,'celular conectado','celulares conectados')}</p></div>`;
const hojaSala=()=>`<h2>Conectar celulares</h2><div id="sala2" class="sala grande">${red?salaHTML():''}</div><p class="nota">Dejen esta pantalla abierta: aquí vive la partida. Para verla en la tele, abran la misma página ahí, toquen "Entrar con mi celular", escriban el código y elijan "Es la tele".</p><div class="lista"><button data-a="cierraSala">Cerrar la sala</button></div>`;
let conYa='';function pintaSala(){for(const k of['#sala','#sala2']){const e=$(k);if(e)e.innerHTML=salaHTML()}const c=S.jug.map(j=>(j.id||'')+vivo(j)).join();if(c!=conYa){conYa=c;if(['mesa','listos'].includes(S.vista)&&!document.activeElement?.dataset?.nom&&!hoja.open)pinta();avisaSala()}}
if(HAY)setInterval(()=>{if(red)pintaSala()},7000);

/* ---------- piezas de pantalla ---------- */
const ficha=c=>`<i class="ficha" style="--c:${COL[c]}"></i>`;
const seg=(a,l,v)=>`<div class="seg">${l.map(([k,t,d])=>`<button data-a="${a}" data-v="${k}" aria-pressed="${k==v}"><b>${t}</b>${d?`<small>${d}</small>`:''}</button>`).join('')}</div>`;
const arte=k=>`img/${k}-${S.nav?'nav':'base'}.webp`;
const video=k=>{const f=k=='guia'?k:k+(V01(S)?'-nav':'-base');return`<video class="video" controls playsinline preload="none" poster="video/${f}.jpg" src="video/${f}.mp4"></video>`};
const pasosDe=k=>`<ol class="pasos">${MODOS[k].pasos(S.nav).map(([t,d])=>`<li><b>${t}</b><p>${d}</p></li>`).join('')}</ol>`;
const hojaModo=k=>`<h2>${nom(k)}</h2><p class="lema">${MODOS[k].lema[V01(S)]}</p>${video(k)}${pasosDe(k)}<p class="nota">${txt(MODOS[k].nota)}</p>`;
// Resumen de la partida: qué pasa al empezar la ronda y en cada turno, según los modos elegidos.
const turnero=s=>{const r=s.modos.filter(k=>MODOS[k].ronda),t=s.modos.filter(k=>MODOS[k].turno);return`<div class="turnero">${r.length?`<section><h3>Al empezar cada ronda</h3><ul>${r.map(k=>`<li>${txt(MODOS[k].ronda,s)}</li>`).join('')}</ul></section>`:''}<section><h3>En tu turno</h3><ol><li>Tira los dados y todos cobran.</li><li>Comercia y construye como siempre.</li>${t.length?`<li>Si quieres, una vez por turno:<ul>${t.map(k=>`<li>${txt(MODOS[k].turno,s)}</li>`).join('')}</ul></li>`:''}<li>Toca "Terminar turno".</li>${par(s.jug.length)?`<li>Entonces otra persona, ${par(s.jug.length)==3?'la tercera':'la cuarta'} hacia adelante en el orden, hace su <b>acción extra</b>: construye y cambia solo con el banco. No tira, no comercia con los demás y no excava ni ataca.</li>`:''}</ol></section><section><h3>Para ganar</h3><p>Llega a ${s.meta} puntos en tu turno.${limite(s)?` Si a los ${DURA[s.dura].m} minutos nadie llega, la app avisa la última ronda y gana quien tenga más.`:''}</p></section></div>`};
function pasosMapa(s){const k=s.mapa?.tipo||'base',P=PIEZAS[k],T=['bosque','campo','pasto','colina','monte','oro','desierto'].filter(t=>P.t[t]).map(t=>[t,P.t[t]]),L=T.reduce((a,x)=>a+x[1],0),N=P.n.length,B=['c-marco','c-puertos'],M=['c-marco','c-mar'];
 const X={base:{m:'Armen el marco azul y dejen libre el centro. Pongan sus 9 puertos como aquí. Si su marco ya los trae impresos, respeten los suyos.',l:'Pónganlas igual que en el mapa.',n:'Un número en cada loseta, menos en el desierto. Ahí empieza el ladrón.'},
 base6:{m:'Abran el marco de la caja roja y metan las 4 piezas de la ampliación. Son 11 puertos. Si su marco ya los trae impresos, respeten los suyos.',l:'Son las 19 de la caja roja y las 11 de la ampliación.',n:'Usen las fichas de la ampliación y completen con las de la caja roja si hace falta. Los dos desiertos no llevan número y el ladrón empieza en uno.'},
 base8:{m:'Este tamaño no existe en las cajas oficiales. Formen el borde con el marco que les alcance y pongan 12 puertos como aquí.',l:'Son las de dos cajas rojas juntas. Sobra un desierto.',n:'Son los de las dos cajas rojas. El desierto no lleva número y ahí empieza el ladrón.'},
 nav:{m:'Unan las 6 piezas de marco de Navegantes con las 6 de su Catan base, estas por el lado de puro mar. Las dos casillas punteadas son parte del marco.',a:'Todo el mar de la caja de Navegantes. El pirata empieza en la casilla con la calavera.',l:'Son todas las de las dos cajas juntas. El oro siempre cae en islas pequeñas.',n:'Junten los de las dos cajas. Sobra una ficha con el 12. Los desiertos no llevan número y el ladrón empieza en uno de ellos.',p:'Usen las fichas de puerto de Navegantes, alrededor de la isla grande. Si les sobra una de 3:1, guárdenla.'},
 nav6:{m:'Unan los marcos de Catan y Navegantes con las piezas de marco de las dos ampliaciones. Las dos casillas punteadas son parte del marco.',a:'Con las ampliaciones tienen 26 de mar. En el marco más grande caben 19, así que guarden 7. El pirata empieza en la calavera.',l:'Son todas las de las cuatro cajas. El oro siempre cae en islas pequeñas.',n:'Junten las 28 fichas de la ampliación y las 10 de Navegantes. Falta un 4: tómenlo de la caja roja.',p:'Usen las fichas de puerto, alrededor de la isla grande.'}}[k],mar=esNav(k);
 return[{t:mar?'El marco grande':'El marco',d:X.m,c:mar?['c-marco']:B},...(mar?[{t:'Las 19 losetas de mar',d:X.a,c:M,p:[['mar',19]]}]:[]),
 {t:`Las ${L} losetas${mar?' de tierra':''}`,d:X.l,c:[...(mar?M:B),'c-tierra'],p:T},{t:`Los ${N} números`,d:X.n,c:[...(mar?M:B),'c-tierra','c-num']},...(mar?[{t:`Los ${P.ptos} puertos`,d:X.p,c:[...M,'c-tierra','c-num','c-puertos']}]:[])]}
const hojaPuntos=i=>{const s=S,j=s.jug[i],n=s.nav&&s.mapa?new Set(s.mapa.isla.filter(x=>x>0)).size:0;return`<h2>${ficha(j.c)}${esc(j.n)}: ${pl(total(s,i),'punto','puntos')}</h2><div class="suma"><button data-a="suma" data-v="${i},1"><b>+1</b>Poblado nuevo</button><button data-a="suma" data-v="${i},1"><b>+1</b>Subió a ciudad</button><button data-a="suma" data-v="${i},1"><b>+1</b>Carta de punto</button>${n?`<button data-a="suma" data-v="${i},1,1" ${(j.is||0)>=n?'disabled':''}><b>+1</b>Primer poblado en una isla pequeña${j.is?` (lleva ${j.is})`:''}</button>`:''}<button data-a="ruta" data-v="${i}" aria-pressed="${s.ruta==i}"><b>+2</b>Ruta más larga</button><button data-a="ejer" data-v="${i}" aria-pressed="${s.ejer==i}"><b>+2</b>Ejército más grande</button><button data-a="suma" data-v="${i},-1"><b>−1</b>Quitar un punto</button></div>${j.x?`<p class="nota">${pl(j.x,'punto viene','puntos vienen')} de los modos. La app los suma sola.</p>`:''}${n?'<p class="nota">El poblado en una isla pequeña vale su punto normal y, la primera vez en cada isla, 1 más.</p>':''}`};
const vida=b=>`<div class="vida" role="img" aria-label="Vida: ${b.hp} de ${b.max}">${Array.from({length:b.max},(_,i)=>`<i class="${i<b.hp?'si':''}"></i>`).join('')}</div>`;
const hojaAtaque=()=>{const b=S.be;return`<div class="ataque"><img src="img/${S.nav?'kraken':'dragon'}.webp" alt=""><h2>Atacar ${S.nav?'al kraken':'al dragón'}</h2>${vida(b)}<p>¿Cuántas cartas pagas al banco? Cada una es un dado, y con 4, 5 o 6 aciertas.</p><label class="palanca"><input type="checkbox" id="gratis"><span>Tengo una pieza tocando ${esc(junta(tapadas(S).map(i=>nombreLoseta(S,i))))}: +1 dado gratis</span></label><div class="cartas-n">${[1,2,3].map(n=>`<button data-a="golpe" data-v="${n}"><b>${n}</b>${n==1?'carta':'cartas'}</button>`).join('')}</div></div>`};
const PIP=[,[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
const cara=n=>`<svg viewBox="0 0 60 60" aria-hidden="true">${PIP[n].map(k=>`<circle cx="${15+k%3*15}" cy="${15+(k/3|0)*15}" r="5.6"/>`).join('')}</svg>`;
const cubo=id=>`<div class="cubo-m"><div class="cubo" id="${id}">${[1,2,3,4,5,6].map(n=>`<div class="k k${n}">${cara(n)}</div>`).join('')}</div></div>`;
const GIRO=[,[0,0],[0,-90],[-90,0],[90,0],[0,90],[0,180]],vueltas={};
function ponCubo(e,n,rueda){if(!e)return;const v=vueltas[e.id]??={x:0,y:0};if(rueda){v.x+=360*2;v.y+=360*(e.id=='da'?2:3)}const[x,y]=GIRO[n];e.style.transition=rueda&&!quieto()?'':'none';e.style.transform=`translateZ(-30px) rotateX(${v.x+x}deg) rotateY(${v.y+y}deg)`}
const grafica=()=>{const h=S.hist||[],c=[2,3,4,5,6,7,8,9,10,11,12].map(n=>h.filter(x=>x==n).length),m=Math.max(1,...c);return`<div class="barras">${c.map((x,i)=>`<div><span>${x||''}</span><i style="height:${x/m*100}%"></i><b>${i+2}</b></div>`).join('')}</div><p class="nota">${pl(h.length,'tirada','tiradas')} en total.</p>`};

/* ---------- vistas de preparación ---------- */
const barra=(at,tx,bt)=>`<nav class="barra"><button class="atras" data-a="va" data-v="${at}" aria-label="Regresar">‹</button><p>${tx}</p>${bt}</nav>`;
const V={
portada(){return`<section class="portada"><header><h1>Isla viva</h1><p>Tu Catan de mesa, con dragones, juramentos y tesoros.</p></header><div class="cajas"><button class="caja base" data-a="caja" data-v="0"><b>Catan</b><span>La caja roja. 19 losetas y una tierra por reclamar.</span></button><button class="caja nav" data-a="caja" data-v="1"><b>Navegantes</b><span>Las dos cajas completas, con todo el mar y el oro.</span></button></div><footer>${HAY?'<button class="sutil fuerte" data-a="entrar">Entrar con mi celular</button>':''}<button class="sutil" data-a="guia">Qué es y cómo se usa</button><button class="sutil" data-a="sonido">Sonido: ${['apagado','efectos','completo'][SON.nivel()]}</button></footer></section>`},
modos(){const s=S,n=s.modos.length;return`<section class="cuerpo ancho"><header class="cab"><h1>Elijan sus modos</h1><p>Se suman entre sí: uno, dos, tres o los cuatro. Sin ninguno, juegan ${s.nav?'Navegantes':'Catan'} normal.</p></header><div class="modos">${ORDEN.map(k=>{const si=s.modos.includes(k);return`<article class="modo${si?' si':''}"><button class="lamina" data-a="modo" data-v="${k}" aria-pressed="${si}"><img src="${arte(k)}" alt=""><span class="sello" aria-hidden="true"></span><span class="tx"><b>${nom(k)}</b><span>${MODOS[k].lema[V01(s)]}</span><em>${MODOS[k].suma}</em></span></button><button class="como" data-a="reglas" data-v="${k}"><i></i>Cómo se juega</button></article>`}).join('')}</div></section>${barra('portada',n?junta(s.modos.map(k=>nom(k))):'Sin modos',`<button class="gran" data-a="va" data-v="mesa">Seguir</button>`)}`},
mesa(){const s=S;return`<section class="cuerpo"><header class="cab"><h1>La mesa</h1></header>
<div class="panel"><h2>Quiénes juegan</h2>${HAY?panelSala():'<p class="nota">Para que cada quien use su celular, jueguen en <a href="https://spillkriger.github.io/bigote-de-oro/isla-viva/" target="_blank" rel="noopener">spillkriger.github.io/bigote-de-oro/isla-viva</a></p>'}<p class="cuan">¿Cuántos son?</p>${seg('cuantos',[3,4,5,6,7,8].map(n=>[n,n]),s.jug.length)}${s.jug.length>4?`<p class="nota">${s.jug.length<7?`Necesitan la ampliación oficial de 5 y 6 jugadores${s.nav?', la de Catan y la de Navegantes':''}.`:s.nav?'No hay caja oficial para 7 u 8. Usen el tablero de 6 y marquen con cinta las piezas de otra caja para los colores morado y negro.':'No hay caja oficial para 7 u 8. Junten dos cajas rojas y marquen con cinta las piezas repetidas.'} Después de cada turno, otra persona hace una acción extra.${limite(s)?' Con tanta gente el reloj alcanza para pocas rondas: si quieren jugar hasta los puntos, elijan Sin reloj.':''}</p>`:''}<ul class="gente">${s.jug.map((j,i)=>`<li><button class="col" data-a="color" data-v="${i}" aria-label="Cambiar color, ahora ${j.c}">${ficha(j.c)}</button><input id="nom${i}" data-nom="${i}" maxlength="14" value="${esc(j.n)}" aria-label="Nombre del jugador ${i+1}">${j.id?`<i class="cel${vivo(j)?' si':''}" title="Con su celular"></i>`:''}${i?`<button class="sube" data-a="sube" data-v="${i}" aria-label="Subir a ${esc(j.n)} en el orden">↑</button>`:'<small>Empieza</small>'}</li>`).join('')}</ul></div>
<div class="panel"><h2>Cuánto dura</h2>${seg('dura',Object.entries(DURA).map(([k,d])=>[k,d.n,d.d]),s.dura)}<p class="nota">${ciudad(s)?'Cada quien empieza con 1 poblado y 1 ciudad, para arrancar fuerte. La app cuida el tiempo y avisa la última ronda.':'Empiezan con 2 poblados y nadie los apura.'}</p>
<div class="meta"><span>Se gana con</span><button data-a="meta" data-v="-1" aria-label="Menos">−</button><output>${s.meta}</output><button data-a="meta" data-v="1" aria-label="Más">+</button><span>puntos</span></div>
<label class="palanca"><input type="checkbox" data-c="reloj" ${s.reloj?'checked':''}><span>Avisar cuando un turno pase de 90 segundos</span></label></div>
<div class="panel"><h2>Los dados</h2>${seg('dados',[['app','De la app','Al azar'],['mazo','Más parejos','Menos mala suerte'],['fisicos','Los suyos','Tocan el número']],s.dados)}</div></section>${barra('modos',`${s.jug.length} jugadores, a ${s.meta} puntos`,`<button class="gran" data-a="mapa">Armar el tablero</button>`)}`},
mapa(){const s=S,P=pasosMapa(s),k=Math.min(s.paso||0,P.length-1),p=P[k];return`<section class="armado"><div id="mapa" class="mapa"></div><div class="guia"><div class="hitos">${P.map((_,i)=>`<i class="${i<k?'ya':i==k?'es':''}"></i>`).join('')}</div><small>Paso ${k+1} de ${P.length}</small><h1>${p.t}</h1><p>${p.d}</p>${p.p?`<ul class="piezas">${p.p.map(([t,n])=>`<li><img src="img/t-${t}-1.webp" alt=""><b>${n}</b><span>${TER[t][1]}</span></li>`).join('')}</ul>`:''}<div class="dos"><button class="sec" data-a="paso" data-v="-1">Regresar</button><button class="gran" data-a="paso" data-v="1">${k<P.length-1?'Siguiente':'Tablero listo'}</button></div><button class="sutil" data-a="otro">Quiero otro mapa</button></div></section>`},
listos(){const s=S,m=s.modos.includes('secreto'),f=m?s.eli.findIndex(e=>e.length<2):-1;return`<section class="cuerpo"><header class="cab"><h1>${s.nav?'Antes de zarpar':'Antes de partir'}</h1></header>
<div class="panel"><h2>Coloquen sus piezas</h2>${ciudad(s)?`<ol class="pasos"><li><b>Primera vuelta</b><p>Empezando por ${esc(s.jug[0].n)}, cada quien pone 1 poblado y 1 carretera.</p></li><li><b>De regreso</b><p>En orden inverso, cada quien pone 1 ciudad y 1 carretera, y toma 1 recurso por cada loseta que toque esa ciudad.</p></li></ol>`:`<ol class="pasos"><li><b>Como siempre</b><p>2 poblados y 2 carreteras por persona, de ida y de regreso. Tomen los recursos del segundo poblado.</p></li></ol>`}${s.nav?'<p class="nota">Todos empiezan en la isla grande. Si un poblado está en la costa, pueden poner un barco en lugar de la carretera.</p>':''}</div>
${m?`<div class="panel"><h2>${s.nav?'Pactos secretos':'Juramentos secretos'}</h2><p>${s.jug.every(j=>j.id)?'Cada quien ve 3 en su celular y se queda con 2.':s.jug.some(j=>j.id)?'Quien tiene celular elige ahí. Los demás, pasen el aparato sin que nadie más mire.':'Pasen el aparato. Cada quien ve 3 y se queda con 2, sin que nadie más mire.'}</p><div class="lista fila">${s.jug.map((j,i)=>`<button data-a="secreto" data-v="${i}" class="${s.eli[i].length==2?'hecho':''}">${ficha(j.c)}${esc(j.n)}<small>${s.eli[i].length==2?'Listo':j.id?'En su celular':'Pendiente'}</small></button>`).join('')}</div></div>`:''}
<div class="panel"><h2>Así será esta partida</h2>${turnero(s)}${s.modos.length?`<div class="mini-m">${s.modos.map(k=>`<button data-a="reglas" data-v="${k}"><img src="${arte(k)}" alt=""><span>${nom(k)}</span></button>`).join('')}</div>`:''}</div></section>${barra('mapa','',`<button class="gran" data-a="jugar" ${f>=0?'disabled':''}>${f>=0?'Falta '+esc(s.jug[f].n):'Empezar la partida'}</button>`)}`},
juego(){return`<header class="mesa-c"><div id="ronda"></div><div id="tropas"></div><nav>${tele()?'<button class="ico" data-a="noTele" aria-label="Salir de la vista de tele">✕</button>':'<button class="ico" data-a="deshacer" aria-label="Deshacer"><svg viewBox="0 0 24 24"><path d="M9 5L4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3"/></svg></button><button class="ico" data-a="menu" aria-label="Menú"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>'}</nav></header>
<div class="tablero"><div class="lado-m"><div id="mapa" class="mapa"></div><p id="pide"></p></div><aside><section id="tiro"><div class="dados-c">${cubo('da')}${cubo('db')}<output id="suma"></output></div><div id="dice"></div></section><div id="paneles">${S.modos.map(k=>`<article class="carta m-${k}" id="p-${k}"></article>`).join('')}</div></aside></div>${tele()?'':'<footer id="pie"></footer>'}`},
cierre(){const s=S;return`<section class="cuerpo"><header class="cab"><h1>Se acabó el tiempo</h1><p>Enseñen sus cartas de punto ocultas y súmenlas aquí.</p></header><div class="panel">${s.jug.map((j,i)=>`<div class="cuenta">${ficha(j.c)}<b>${esc(j.n)}</b><button data-a="suma" data-v="${i},-1" aria-label="Quitar un punto a ${esc(j.n)}">−</button><output>${total(s,i)}</output><button data-a="suma" data-v="${i},1" aria-label="Sumar un punto a ${esc(j.n)}">+</button></div>`).join('')}</div>${tele()?'':'<button class="gran solo" data-a="corona">Coronar a quien ganó</button><button class="sutil" data-a="deshacer">Regresar a la partida</button>'}</section>`},
fin(){const s=S,g=s.gana,j=s.jug[g];return`<section class="cuerpo fin"><div class="lauro" style="--c:${COL[j.c]}"><small>${s.nav?'El mar tiene dueño':'La tierra tiene dueño'}</small><h1>${esc(j.n)}</h1><p>${pl(total(s,g),'punto','puntos')} en ${pl(s.ronda,'ronda','rondas')} y ${pl(Math.max(1,Math.round((s.fin-s.ini)/6e4)),'minuto','minutos')}</p></div><div class="panel podio">${s.jug.map((x,i)=>[x,total(s,i),i]).sort((a,b)=>(b[2]==g)-(a[2]==g)||b[1]-a[1]).map(([x,n,i])=>`<div class="cuenta">${ficha(x.c)}<b>${esc(x.n)}</b><span>${[s.te?.hechos.filter(k=>k==i).length?pl(s.te.hechos.filter(k=>k==i).length,'tesoro','tesoros'):'',s.be?.g[i]?pl(s.be.g[i],'golpe','golpes'):'',x.mis?.filter(m=>m.ok).length?pl(x.mis.filter(m=>m.ok).length,'secreto cumplido','secretos cumplidos'):''].filter(Boolean).join(', ')}</span><output>${n}</output></div>`).join('')}</div>${tele()?'':'<button class="gran solo" data-a="nueva">Jugar otra</button><button class="sutil" data-a="grafica">Cómo salieron los dados</button><button class="sutil" data-a="deshacer">Regresar a la partida</button>'}</section>`}
};

/* ---------- la partida, por zonas: solo cambia lo que cambió ---------- */
const puesto={};
function pon(id,h){const e=document.getElementById(id);if(!e)return null;if(puesto[id]?.e===e&&puesto[id].h===h)return e;const nuevo=puesto[id]?.e!==e;puesto[id]={e,h};e.innerHTML=h;if(!nuevo&&e.classList.contains('carta')){e.classList.remove('llega');void e.offsetWidth;e.classList.add('llega')}return e}
const RI={bosque:'madera',colina:'ladrillo',pasto:'lana',campo:'trigo',monte:'mineral'};
function dice(){const s=S,t=s.tiro,ev=carta(s),j=esc(s.jug[s.turno].n);
 if(girando)return'<p class="tenue">Ruedan los dados…</p>';
 if(!t)return s.dados=='fisicos'&&!tele()?`<p>Tiren sus dados y toquen el número.</p><div class="nums">${[2,3,4,5,6,7,8,9,10,11,12].map(n=>`<button data-a="fisico" data-v="${n}" class="${ROJO(n)?'rojo':''}">${n}</button>`).join('')}</div>`:`<p class="tenue">${j} tira los dados.</p>`;
 const l=[];
 if(t.s==7){l.push(`Quien tenga más de 7 cartas descarta la mitad. ${j} mueve al ladrón${s.nav?' o al pirata':''} y roba 1 carta.`)}
 else{const T=tapadas(s),q=s.mapa.h.map((h,i)=>({h,i})).filter(x=>x.h.n==t.s),si=q.filter(x=>!T.includes(x.i)),no=q.filter(x=>T.includes(x.i));const c={};si.forEach(x=>c[x.h.t]=(c[x.h.t]||0)+1);
  l.push(si.length?`<span class="da">${Object.keys(c).map(t=>`<span><img src="img/t-${t}-1.webp" alt="">${TER[t][1]}${c[t]>1?' ×'+c[t]:''}</span>`).join('')}</span>`:'Ninguna loseta produce.');
  if(no.length)l.push(`${s.nav?'El kraken':'El dragón'} tapa ${junta(no.map(x=>nombreLoseta(s,x.i)))}: no produce.`);
  if(si.some(x=>x.h.t=='oro'))l.push('Oro: 1 recurso a elegir por poblado y 2 por ciudad.');
  if(ev?.num==t.s&&si.length)l.push(`<b>${ev.t}:</b> producen el doble.`)}
 if(s.dados=='fisicos'&&puedeTirar(s)&&!tele())l.push(`<b>Segunda tirada:</b><span class="nums">${[2,3,4,5,6,7,8,9,10,11,12].map(n=>`<button data-a="fisico" data-v="${n}">${n}</button>`).join('')}</span>`);
 return l.map(x=>`<p>${x}</p>`).join('')}
const cabeza=(k,x='')=>`<header><img src="${arte(k)}" alt=""><h2>${nom(k)}</h2>${x}</header>`;
const P={
augurio(T){const e=carta();return cabeza('augurio')+(e?`<h3>${e.t}</h3><p>${e.d}</p><small>${e.ya?'Se cumple al empezar la ronda':'Vale toda la ronda'}</small>`:`<p class="tenue">La primera carta se abre en la ronda 2.</p>`)},
secreto(T){const j=S.jug[S.turno];return cabeza('secreto')+`<p class="marcas">${S.jug.map(x=>`<span>${ficha(x.c)}${x.mis.map(m=>`<i class="${m.ok?'si':''}"></i>`).join('')}</span>`).join('')}</p>${T?'':`<button data-a="misMis">Ver o cobrar</button>`}`},
tesoro(T){const t=S.te,r=t.res,c=S.nav?'cofre':'reliquia';if(t.k>2)return cabeza('tesoro')+`<p>${S.nav?'Ya encontraron los 3 cofres.':'Ya encontraron las 3 reliquias.'}</p>`;const n=posibles(S).length;
 return cabeza('tesoro')+`<p>${t.k+1} de 3. ${r&&Object.keys(t.hoyos).length?`${esc(S.jug[r.j].n)} excavó en ${nombreLoseta(S,r.i)}: ${r.d==1?'está pegado, a 1 loseta':`está a ${r.d} losetas`}. `:''}${n==1?'Solo queda una loseta posible.':`Quedan ${n} losetas posibles.`} Vale ${pl(t.k<2?1:2,'punto','puntos')}.</p>${T?'':`<button data-a="cavar" ${t.ya||!S.tiro||S.seg||girando?'disabled':''}>${t.ya?'Ya excavaste':cavando?'Mejor no':'Excavar'}</button>`}`},
bestia(T){const b=S.be;if(b.muerta)return cabeza('bestia')+`<p>Cayó. Más golpes: ${esc(junta(b.top.map(i=>S.jug[i].n)))}. Último golpe: ${esc(S.jug[b.fin].n)}.</p>`;if(b.pos==null)return cabeza('bestia')+`<p class="tenue">Llega en la ronda 2.</p>`;
 return cabeza('bestia')+vida(b)+`<p>Tapa ${junta(tapadas(S).map(i=>nombreLoseta(S,i)))}.${b.g.some(x=>x)?` Golpes: ${S.jug.map((j,i)=>b.g[i]?`${esc(j.n)} (${b.g[i]})`:'').filter(Boolean).join(', ')}.`:''}</p>${T?'':`<button data-a="atacar" ${b.ya||!S.tiro||S.seg||girando?'disabled':''}>${b.ya?'Ya atacaste':'Atacar'}</button>`}`}
};
const min=ms=>Math.floor(ms/6e4)+':'+String(Math.floor(ms/1e3)%60).padStart(2,'0');
const giroMapa=()=>!esNav(S.mapa.tipo)?1:tele()||innerWidth>innerHeight&&innerWidth>760?1:0;
let mapaYa='';
function ponMapa(){const c=$('#mapa');if(!c||!S.mapa)return;const g=giroMapa(),k=g+JSON.stringify([S.mapa.h.map(h=>h.t[0]+h.t[1]+h.n),S.mapa.p]);if(c.dataset.k!=k){c.dataset.k=k;c.innerHTML=dibujaMapa(S.mapa,{giro:g});c.style.setProperty('--ra',c.firstChild.viewBox.baseVal.width/c.firstChild.viewBox.baseVal.height)}return c.firstElementChild}
function vistaMapa(){const v=ponMapa();if(!v)return;const s=S,g=giroMapa(),T=tapadas(s),n=s.tiro&&!cavando&&!girando&&s.tiro.s!=7?s.tiro.s:0,ho=s.te&&s.te.k<3?s.te.hoyos:{},pos=s.te&&s.te.k<3&&(cavando||Object.keys(ho).length&&!n)?new Set(posibles(s)):null;
 v.classList.toggle('cavando',cavando);v.classList.toggle('sale',!!n);
 v.querySelectorAll('.lo').forEach(e=>{const i=+e.dataset.l;e.classList.toggle('brilla',!!n&&s.mapa.h[i].n==n&&!T.includes(i));e.classList.toggle('tapada',T.includes(i));e.classList.toggle('fuera',!!pos&&!pos.has(i))});
 v.querySelectorAll('.fi').forEach(e=>{const i=+e.dataset.f;e.classList.toggle('brilla',!!n&&s.mapa.h[i].n==n&&!T.includes(i))});
 const lug=i=>XY(CEL[s.mapa.tipo][i],g);
 const hs=Object.entries(ho).map(([i,d])=>{const[x,y]=lug(+i);return`<g transform="translate(${(x+(g?22:25)).toFixed(1)} ${(y-(g?27:22)).toFixed(1)})"><circle r="12.5" fill="${d==1?'#b3261e':d==2?'#b5701a':'#24435c'}" stroke="#f3e6c4" stroke-width="2"/><text class="hoyo" y="5">${d}</text></g>`}).join('');const H=v.querySelector('.c-hoyos');if(H.dataset.h!=hs){H.dataset.h=hs;H.innerHTML=hs}
 const B=v.querySelector('.c-bestia');if(!s.be||s.be.muerta||s.be.pos==null){B.innerHTML='';return}
 if(!B.firstChild)B.innerHTML=`<g class="ex"><polygon points="${P6(LADO-3,g)}"/></g><g class="bicho"><circle r="38"/><image href="img/${s.nav?'kraken':'dragon'}.webp" x="-41" y="-47" width="82" height="82"/></g>`;
 const[x,y]=lug(s.be.pos);B.querySelector('.bicho').style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;const e=B.querySelector('.ex');if(s.be.ex==null)e.style.display='none';else{const[a,b]=lug(s.be.ex);e.style.display='';e.setAttribute('transform',`translate(${a.toFixed(1)} ${b.toFixed(1)})`)}}
function zonas(){const s=S,ac=actor(s),j=s.jug[ac],T=tele(),t=s.tiro;
 pon('ronda',`<b>${s.ult?'Última ronda':'Ronda '+s.ronda}</b><span id="hora"></span>`);
 pon('tropas',s.jug.map((x,i)=>`<${T?'div':'button data-a="puntos" data-v="'+i+'"'} class="tropa${i==ac?' toca':''}" style="--c:${COL[x.c]}"><span>${esc(x.n)}</span><output>${total(s,i)}</output>${s.seg&&i==ac||s.ruta==i||s.ejer==i?`<small>${[s.seg&&i==ac?'Acción extra':'',s.ruta==i?'Ruta':'',s.ejer==i?'Ejército':''].filter(Boolean).join(' · ')}</small>`:''}</${T?'div':'button'}>`).join('')+`<p>a ${s.meta}</p>`);
 pon('dice',dice());pon('suma',girando||!t?'':`<b class="${t.s==7?'siete':''}">${t.s}</b>`);
 $('.dados-c').classList.toggle('sin',!!t&&!t.a||s.dados=='fisicos');
 for(const k of s.modos)pon('p-'+k,P[k](T));
 const p=$('#pide');if(p)p.textContent=cavando?`Toca una loseta que toque alguna de tus piezas, ${j.n}.`:s.seg?`${j.n}: construye y cambia con el banco.`:'';
 pon('pie',total(s,ac)>=s.meta&&t&&!girando?`<button class="gran oro" data-a="gana" data-v="${ac}">¡${esc(j.n)} gana con ${total(s,ac)}!</button><button class="sec" data-a="pasar">Todavía no</button>`:!t||puedeTirar(s)&&!s.seg?s.dados=='fisicos'?`<p class="tenue">Turno de ${esc(j.n)}</p>`:`<button class="gran" data-a="tirar" ${girando?'disabled':''}>${t?'Tirar otra vez':`${esc(j.n)}, tira los dados`}</button>`:`<button class="sec" data-a="puntos" data-v="${ac}">Sumar puntos</button><button class="gran" data-a="pasar" ${girando?'disabled':''}>${s.seg?`${esc(j.n)} terminó su acción extra`:'Terminar turno'}</button>`);
 app.style.setProperty('--j',COL[j.c]);vistaMapa()}

/* ---------- escenas a pantalla completa ---------- */
let cola2=[],escT,escK=null;
function cierraEscena(){clearTimeout(escT);cola2=[];escK=null;escena.hidden=true;escena.innerHTML='';musica()}
function sigueEscena(){clearTimeout(escT);if(!cola2.length)return cierraEscena();const e=cola2.shift();escK=e.k;const E=ESC[e.k](e);escena.className='es-'+e.k;escena.innerHTML=`<div class="es-c">${E}${tele()?'':'<button class="gran" data-a="sigue">Seguir</button>'}</div>`;escena.hidden=false;musica();if(tele()||S.jug.some(vivo))escT=setTimeout(sigueEscena,e.k=='golpe'?5200:7500);if(!tele())escena.querySelector('button').focus({preventScroll:true})}
function lanzaEscena(){if(!S.esc||S.esc.id==escVista)return;const reciente=Date.now()-S.esc.id<20000;escVista=S.esc.id;if(!reciente||S.vista!='juego')return;cola2=S.esc.l.slice();sigueEscena()}
const bichoImg=()=>`img/${S.nav?'kraken':'dragon'}.webp`;
const ESC={
ronda(e){const c=carta();son(S.nav?'campana':'cuerno',{v:.8});if(c)son('revela',{en:.9});return`<small>Ronda ${e.n}</small>${e.c&&c?`<img class="cuadro" src="${arte('augurio')}" alt=""><h1>${c.t}</h1><p class="g">${c.d}</p><em>${c.ya?'Ahora mismo, todos':'Toda la ronda'}</em>`:`<img class="cuadro" src="${arte('bestia')}" alt=""><h1>${S.nav?'El kraken cambia de presa':'El dragón levanta el vuelo'}</h1>`}${e.b!=null?`<p class="pie-b"><img src="${bichoImg()}" alt="">${S.nav?'El kraken atrapa':'El dragón tapa'} ${junta(tapadas(S).map(i=>nombreLoseta(S,i)))}</p>`:''}`},
llega(e){son(S.nav?'kraken':'dragon');return`<img class="fiera" src="${bichoImg()}" alt=""><h1>${S.nav?'Despertó el kraken':'Llegó el dragón'}</h1><p class="g">${S.nav?'Atrapa':'Se posa en'} ${nombreLoseta(S,e.i)}, que deja de producir. Pongan ahí una moneda para recordarlo.</p><p>Atáquenlo en su turno: una carta, un dado.</p>`},
golpe(e){const n=S.nav?'canon':'espada';son('dados');setTimeout(()=>{e.d.filter(x=>x>3).forEach((_,i)=>son(i%2?n+'2':n,{en:i*.28}));if(e.g)son(S.nav?'kraken':'dragon',{en:.35,v:.6});else son('trueno',{v:.4});const f=escena.querySelector('.fiera'),v=escena.querySelector('.vida');if(escK!='golpe'||!f)return;if(e.g)f.classList.add('duele');v&&[...v.children].forEach((x,i)=>{if(i>=e.antes-e.g&&i<e.antes)x.className='cae'});escena.querySelector('.res')?.classList.add('si');escena.querySelector('.tirados')?.classList.add('si')},quieto()?100:1150);
 const b={hp:e.antes,max:S.be.max};return`<small>${esc(S.jug[e.j].n)} ataca</small><img class="fiera" src="${bichoImg()}" alt="">${vida(b)}<div class="tirados">${e.d.map((x,i)=>`<i class="dd ${x>3?'bien':''}" style="--k:${i}">${cara(x)}</i>`).join('')}</div><div class="res"><h1>${e.g?pl(e.g,'golpe','golpes'):'Falló'}</h1><p class="g">${e.furia?`¡${S.nav?'El kraken':'El dragón'} se enfurece! Ahora tapa también ${S.be.ex!=null?nombreLoseta(S,S.be.ex):'otra loseta'}.`:e.g?`Le quedan ${e.antes-e.g} de vida.`:'Ni un rasguño. Otra vez será.'}</p></div>`},
muerte(){const b=S.be;son('muerte');son('monedas',{en:3});return`<img class="fiera caida" src="${bichoImg()}" alt=""><h1>${S.nav?'El kraken se hunde':'Cayó el dragón'}</h1><p class="g">${b.top.length>1?`${junta(b.top.map(i=>esc(S.jug[i].n)))} empataron en golpes y ganan 1 punto cada uno.`:`${esc(S.jug[b.top[0]].n)} le dio más golpes: 2 puntos.`} ${esc(S.jug[b.fin].n)} dio el último: 1 punto.</p><p>${junta(b.g.map((x,i)=>x?esc(S.jug[i].n):'').filter(Boolean))}: ${b.g.filter(x=>x).length>1?'tomen 1 recurso a su elección cada uno':'toma 1 recurso a tu elección'}.</p>`},
cava(e){son('pala');son('pala',{en:.45,r:.92});if(!e.d){son('cofre',{en:.9});son('monedas',{en:2.4})}else son('revela',{en:.8,v:.5});const c=S.nav?'cofre':'reliquia';return e.d?`<small>${esc(S.jug[e.j].n)} excavó en ${nombreLoseta(S,e.i)}</small><div class="lejos d${Math.min(3,e.d)}"><b>${e.d}</b></div><h1>${e.d==1?'¡Está pegado!':e.d==2?'Anda cerca':'Todavía lejos'}</h1><p class="g">${S.nav?'El cofre':'La reliquia'} está a ${pl(e.d,'loseta','losetas')} de ahí.${e.d==1?' Toma 1 recurso de consuelo.':''}</p>`:`<img class="cuadro gana" src="${arte('tesoro')}" alt=""><h1>${S.nav?'¡El cofre!':'¡La reliquia!'}</h1><p class="g">${esc(S.jug[e.j].n)} gana ${pl(e.p,'punto','puntos')} y toma 2 recursos a su elección.</p><p>${e.quedan?(e.quedan==1?`Falta la última${S.nav?', en una isla pequeña':''}, y vale 2 puntos.`.replace('la última',S.nav?'el último':'la última'):`Empieza la búsqueda ${S.nav?'del siguiente, en las islas pequeñas':'de la siguiente'}.`):'Ya no queda nada enterrado.'}</p>`},
jura(e){son('papel');son('monedas',{en:.5});son(S.nav?'campana':'cuerno',{en:.6,v:.6});const m=MISIONES[e.m];return`<img class="cuadro" src="${arte('secreto')}" alt=""><small>${esc(S.jug[e.j].n)}</small><h1>${S.nav?'Pacto cumplido':'Juramento cumplido'}</h1><p class="g">${misionT(e.m,S.nav)}</p><p>${pl(m.p,'punto','puntos')} y 1 recurso a su elección.</p>`},
ultima(){son('tambores');son('trueno',{en:2.8,v:.7});return`<small>${min(Date.now()-S.ini)} de partida</small><h1>Última ronda</h1><p class="g">Cada quien juega un turno más. Al terminar gana quien tenga más puntos.</p>`}
};
function musica(){const k=S.vista=='fin'?'victoria':S.vista=='juego'&&(S.ult||['llega','golpe','muerte'].includes(escK))?'batalla':S.nav?'nav':'base';SON.pista(k)}

function pintaSecreto(){if(!ver)return;const j=S.jug[ver.i],n=esc(j.n),que=S.nav?'pactos':'juramentos';if(!ver.abierta)return abre(`<h2>${ficha(j.c)}Solo ${n}</h2><p>Pásale el aparato a ${n}. Que nadie más mire.</p><button class="gran solo" data-a="mostrar">Soy ${n}, abrir mis ${que}</button>`);
 if(ver.juego){const p=!!S.tiro;return abre(`<h2>Tus ${que}, ${n}</h2>${j.mis.map((m,k)=>`<div class="mision${m.ok?' ok':''}"><p>${misionT(m.m,S.nav)}</p><small>${pl(MISIONES[m.m].p,'punto','puntos')}</small>${m.ok?'<b>Cumplido</b>':`<button data-a="cobra" data-v="${k}" ${p?'':'disabled'}>${p?'Lo cumplí, cobrar':'Primero tira los dados'}</button>`}</div>`).join('')}`)}
 const e=S.eli[ver.i];abre(`<h2>Elige 2, ${n}</h2>${S.mis[ver.i].map((m,k)=>`<button class="mision" data-a="elige" data-v="${k}" aria-pressed="${e.includes(k)}"><p>${misionT(m,S.nav)}</p><small>${pl(MISIONES[m].p,'punto','puntos')}</small></button>`).join('')}<p class="nota">${e.length==2?'Listo. Cierra y pasa el aparato.':'Te '+(e.length==1?'falta 1':'faltan 2')+'.'}</p>`)}

/* ---------- pintar ---------- */
function arma(){const T=tele(),v=S.vista;document.body.className=`v-${v} ${v=='portada'?'neutro':S.nav?'nav':'base'}${T?' tele':''}`;
 const prep=T&&['portada','modos','mesa','listos'].includes(v);
 app.innerHTML=prep?`<section class="portada espera"><header><h1>Isla viva</h1><p>Preparen la partida en el iPad o el celular. Aquí la verán en grande.</p></header><footer><button class="sutil" data-a="noTele">Salir de la vista de tele</button></footer></section>`:V[v]();for(const k in puesto)delete puesto[k]}
const clave=()=>S.vista+tele()+(S.vista=='juego'?S.modos.join()+S.ini:'');
function pinta(){const k=clave(),cambia=k!=vistaYa;
 const f=document.activeElement,fa=f?.dataset?.a&&app.contains(f)?`[data-a="${f.dataset.a}"]${f.dataset.v!=null?`[data-v="${CSS.escape(f.dataset.v)}"]`:''}`:null;
 const hace=()=>{vistaYa=clave();if(cambia||S.vista!='juego'){arma()}despues()};
 if(cambia&&vistaYa!=null&&document.startViewTransition&&!quieto()&&!document.hidden){const t=document.startViewTransition(hace);t.finished.catch(()=>{});t.ready.catch(()=>{});t.updateCallbackDone.then(()=>{lanzaEscena();musica()}).catch(()=>{})}
 else{hace();if(fa&&!hoja.open&&escena.hidden)$('#app '+fa)?.focus({preventScroll:true});lanzaEscena();musica()}}
function despues(){
 if(S.vista=='mapa'){const v=ponMapa(),p=pasosMapa(S)[S.paso||0];if(v)for(const c of['c-marco','c-mar','c-tierra','c-puertos','c-num']){const e=v.querySelector('.'+c),on=p.c.includes(c);e.classList.toggle('no',!on);e.classList.toggle('nueva',on&&!(pasosMapa(S)[S.paso-1]?.c.includes(c)))}}
 if(S.vista!='juego')return;
 const t=S.tiro,nuevoTiro=S.tiroId&&S.tiroId!=tiroVisto;if(nuevoTiro){tiroVisto=S.tiroId;const rec=Date.now()-S.tiroId<8000;if(t&&rec){if(t.a){girando=true;son(S.nt%2?'dados':'dados2');ponCubo($('#da'),t.a,1);ponCubo($('#db'),t.b,1);setTimeout(()=>{girando=false;if(S.vista!='juego')return;if(S.tiro?.s==7)son('trueno',{v:.8});zonas()},quieto()?60:1150)}else if(t.s==7)son('trueno',{v:.8})}}
 else if(t?.a&&!girando){ponCubo($('#da'),t.a);ponCubo($('#db'),t.b)}else if(!t&&!vueltas.da){ponCubo($('#da'),3);ponCubo($('#db'),4)}
 zonas();
 const q=S.ronda+'-'+actor(S);if(q!=turnoVisto){if(turnoVisto&&!(S.esc&&S.esc.id!=escVista)){const c=$('#cinta'),j=S.jug[actor(S)];c.innerHTML=`<span style="--c:${COL[j.c]}">${S.seg?'Acción extra de':'Turno de'} ${esc(j.n)}</span>`;c.classList.remove('pasa');void c.offsetWidth;c.classList.add('pasa')}turnoVisto=q}
 tic();ajusta()}
// En la tele, la columna de la derecha se encoge hasta que todo quepa.
function ajusta(){const d=$('.tele aside');if(!d)return;for(let z=1.25;z>.5;z-=.05){d.style.zoom=z;const u=d.lastElementChild?.lastElementChild||d.lastElementChild;if(u.getBoundingClientRect().bottom<=innerHeight-10)break}}
let sonoTurno='';
function tic(){const e=$('#hora');if(!e||S.vista!='juego')return;const L=limite(S),t=Date.now()-S.ini,u=Date.now()-S.tIni;const h=(L?`${min(t)} de ${DURA[S.dura].m}:00`:min(t));if(e.textContent!=h)e.textContent=h;const r=$('#ronda');const tarde=S.reloj&&u>9e4;r.classList.toggle('tarde',tarde);if(tarde&&sonoTurno!=turnoVisto&&u<12e4){sonoTurno=turnoVisto;son(S.nav?'campana':'cuerno',{v:.5});aviso(`${S.jug[actor(S)].n}, ya van 90 segundos.`)}}
setInterval(tic,500);

const usa=b=>{SON.despierta();if(b.disabled)return;if(b.dataset.a=='tirar'&&!window.PRUEBA&&Date.now()-pasoT<700)return;const f=A[b.dataset.a];if(f)f(b.dataset.v)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)usa(b);else{SON.despierta();if(e.target==hoja)A.cerrar()}});
document.addEventListener('keydown',e=>{const b=e.target.closest?.('polygon[data-a]');if(b&&(e.key=='Enter'||e.key==' ')){e.preventDefault();usa(b)}});
document.addEventListener('change',e=>{const c=e.target.dataset?.c;if(c)A[c]();if(e.target.dataset?.nom!=null)guarda()});
document.addEventListener('input',e=>{const i=e.target.dataset?.nom;if(i!=null){S.jug[i].n=e.target.value;local.set('estado',S)}});
for(const[n,v]of[['play',true],['pause',false],['ended',false]])document.addEventListener(n,e=>{if(e.target.matches?.('video'))SON.calla(v)},true);
addEventListener('hashchange',()=>{if(/^#(sala=|entrar|tele=)/i.test(location.hash))return location.reload();hoja.open&&hoja.close();cierraEscena();pinta()});
const lupa=()=>document.body.style.setProperty('--z',Math.max(1,Math.min(innerWidth/1200,innerHeight/675)).toFixed(3));lupa();addEventListener('resize',lupa);
let anchoYa=innerWidth>innerHeight;addEventListener('resize',()=>{const a=innerWidth>innerHeight;if(S.vista=='juego'||S.vista=='mapa'){if(a!=anchoYa)$('#mapa')&&delete $('#mapa').dataset.k;S.vista=='juego'?zonas():despues();ajusta()}anchoYa=a});
document.fonts?.ready.then(ajusta);
let bloqueo;const despierto=async()=>{try{bloqueo=await navigator.wakeLock?.request('screen')}catch{}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)despierto()});document.addEventListener('pointerdown',()=>{if(!bloqueo||bloqueo.released)despierto()});

// La tele de una sala: recibe la partida sin los secretos.
async function tele2(){const n=local.get('sonido');SON.nivel(n??0);const id='t'+Math.random().toString(36).slice(2);S=nuevo();pinta();const c=await RED.abre(RT,false,'tele',m=>{if(m.k=='fin')return;if(m.k!='t'||!m.s||m.s.rev<S.rev)return;const prim=!S.rev;S=m.s;if(prim){tiroVisto=S.tiroId||0;escVista=S.esc?.id||0}pinta()},v=>{if(v)c2()}),c2=()=>c?.manda?.('casa',{k:'tele',de:id});c2();setInterval(c2,15e3)}
async function arranca(d){
 if(RT)return tele2();
 if(d?.s?.v==2&&d.s.rev>S.rev)S=d.s;
 const n=local.get('sonido');if(n!=null)SON.nivel(n);
 if(S.rev&&Date.now()-S.rev>CADUCA&&(S.vista=='fin'||S.vista=='cierre'))S={...nuevo(),jug:S.jug.map(j=>({n:j.n,c:j.c,id:j.id}))};
 tiroVisto=S.tiroId||0;escVista=S.esc?.id||0;pinta();if(HAY&&salaC)abreSala();if(!window.claude?.use)return;
 db=await claude.use('db').catch(()=>null);if(!db)return;
 db.doc('partida/estado').onSnapshot(q=>{if(!q.exists&&q.metadata?.fromCache)return;
  const antes=leido;leido=true;let s=null;if(q.exists)try{s=JSON.parse(q.data().j)}catch{}if(s?.v!=2)s=null;
  if(s&&s.rev>S.rev){if(antes)undo=[];S=s;local.set('estado',S);cavando=false;if(!(document.activeElement?.dataset?.nom!=null))pinta();if(ver&&S.vista!='juego')pintaSecreto();refPuntos()}
  else if(!antes&&(pendiente||S.rev&&S.rev>(s?.rev||0))&&!tele()){pendiente=false;guarda()}
 },()=>aviso('Sin conexión con la tele. Aquí pueden seguir jugando.'))}
window.claude?.hot?.snapshot?.(()=>({s:S}));
window.claude?.hot?.ready?window.claude.hot.ready(arranca):arranca(window.claude?.hot?.data);
}
