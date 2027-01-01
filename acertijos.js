// OJO: aquí están las respuestas. Cada reto: ini() estado inicial, ver(e,c) dibujo, act acciones ('ok' resuelve, 'mal' falla, 'no' no se puede).
const B=(t,a,v='',c='',x='')=>`<button class="${c}" data-a="${a}" data-v="${v}" ${x}>${t}</button>`;
const veces=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const svg=(w,h,c,x='')=>`<svg viewBox="0 0 ${w} ${h}" ${x} aria-hidden="true">${c}</svg>`;
const cara=(k,x='')=>`<i class="cara ${x}" style="background-position:${(k%3)*50}% ${(k/3|0)*100}%"></i>`;
const igual=(a,b)=>a.every((x,i)=>x===b[i]);

/* piezas para acomodar a los seis: sillas y coartadas */
function acomoda(sol,burla){return{
 ini:()=>({s:Array(6).fill(-1),k:-1}),
 act:{toma(e,k){e.k=e.k==k?-1:k},pone(e,i){if(e.k<0){if(e.s[i]<0)return'no';e.k=e.s[i];e.s[i]=-1;return}const a=e.s.indexOf(e.k);const q=e.s[i];if(a>=0)e.s[a]=q;e.s[i]=e.k;e.k=-1},
  va(e){if(e.s.some(x=>x<0))return'no';return igual(e.s,sol)?'ok':'mal'}},
 burla:'Algo no cuadra. '+burla}}
const gente=e=>`<div class="gente">${GENTE.map((g,k)=>B(`${cara(k)}<span>${g[1]}</span>`,'toma',k,(e.k==k?'on ':'')+(e.s.includes(k)?'ya':''))).join('')}</div>`;
const hueco=(e,i,t)=>B(e.s[i]<0?`<i class="vacio">?</i><span>${t}</span>`:`${cara(e.s[i])}<span>${GENTE[e.s[i]][1]}</span><small>${t}</small>`,'pone',i,'lugar '+(e.s[i]<0?'':'lleno'));
const revisar=e=>B('Revisar','va','','grande',e.s.some(x=>x<0)?'disabled':'');

/* testigo: sombrero, lentes, bigote, bufanda, pelo, animal, pecas, sonrisa */
const CARAS=[];{const S=['copa','gorra','boina',0],F=['roja','azul','verde',0],P=['blanco','negro','rojo','güero'],M=['gato','perico',0];
 const T=['boina',1,0,'verde','rojo','gato',1,0],uno=[[0,'gorra'],[1,0],[3,'azul'],[4,'güero'],[5,'perico'],[6,0],[7,1]].map(([i,v])=>T.map((x,j)=>j==i?v:x));
 let r=77;const az=n=>(r=(r*1103515245+12345)%2147483648,(r>>8)%n);const otros=[];
 while(otros.length<16){const c=[S[az(4)],az(2),az(2),F[az(4)],P[az(4)],M[az(3)],az(2),az(2)];const d=c.filter((x,i)=>x!==T[i]).length;if(d>=3&&d<=6&&!otros.some(o=>igual(o,c)))otros.push(c)}
 const L=[...uno,...otros];for(let i=L.length;i>1;){const j=az(i--);[L[i],L[j]]=[L[j],L[i]]}L.splice(13,0,T);CARAS.push(...L)}
const TESTIGO=13,NOMBRES='Lola,Beto,Nacho,Paz,Tita,Hugo,Rita,Memo,Chelo,Paco,Luz,Toño,Inés,Ramón,Cuca,Pepe,Nina,Lalo,Flor,Quique,Meche,Tavo,Sara,Güicho'.split(',');
function rostro(c,i){const[so,le,bi,bu,pe,an,pc,ri]=c,P={blanco:'#f3f1ea',negro:'#2a2024',rojo:'#d2491c','güero':'#f2c445'}[pe],K=['#f3c9a0','#d99e6e','#f0bd93','#b97a4e'][i*7%4],BU={roja:'#d3202f',azul:'#1f62c9',verde:'#1d9a4a'}[bu];
 return svg(100,112,`<path d="M12 112Q14 84 50 84T88 112Z" fill="${['#6d5a7a','#4d6a6b','#7a5a45','#5b6478'][i%4]}"/>${bu?`<path d="M28 82Q50 98 72 82V94Q50 108 28 94Z" fill="${BU}"/><path d="M60 92 72 90V112H60Z" fill="${BU}"/>`:''}
<path d="M22 46Q20 18 50 18T78 46L80 66Q74 76 72 60L28 60Q26 76 20 66Z" fill="${P}"/><circle cx="24" cy="57" r="6" fill="${K}"/><circle cx="76" cy="57" r="6" fill="${K}"/><path d="M26 44Q26 28 50 28T74 44V62Q74 88 50 88T26 62Z" fill="${K}"/><path d="M26 46Q34 28 52 34 66 28 74 46 74 24 50 22 26 24 26 46Z" fill="${P}"/>
<circle cx="39" cy="54" r="3.4" fill="#231a1a"/><circle cx="61" cy="54" r="3.4" fill="#231a1a"/><path d="M50 56Q56 66 48 67" fill="none" stroke="#0004" stroke-width="2.6" stroke-linecap="round"/>
${pc?'<g fill="#9a4a1c"><circle cx="33" cy="64" r="1.7"/><circle cx="38" cy="67" r="1.7"/><circle cx="32" cy="69.500" r="1.7"/><circle cx="67" cy="64" r="1.7"/><circle cx="62" cy="67" r="1.7"/><circle cx="68" cy="69.500" r="1.7"/></g>':''}
${le?'<g fill="#fff6" stroke="#1c1c22" stroke-width="3"><circle cx="38" cy="54" r="10"/><circle cx="62" cy="54" r="10"/><path d="M48 53H52" /></g>':''}
${ri?'<path d="M38 74Q50 86 62 74Z" fill="#fff" stroke="#5a1f1a" stroke-width="2"/>':'<path d="M40 79Q50 73 60 79" fill="none" stroke="#5a1f1a" stroke-width="3" stroke-linecap="round"/>'}
${bi?`<path d="M50 69Q40 64 30 74 42 76 50 72 58 76 70 74 60 64 50 69Z" fill="${pe=='blanco'?'#dcd8cc':'#3a2418'}"/>`:''}
${so=='copa'?'<path d="M30 0H70V28H30Z" fill="#1d1b26"/><path d="M16 26H84V33H16Z" fill="#1d1b26"/><path d="M30 19H70V26H30Z" fill="#c8323c"/>':so=='gorra'?'<path d="M22 30Q22 10 50 10T78 30Z" fill="#fff" stroke="#23407c" stroke-width="2"/><path d="M20 28H80V36H20Z" fill="#23407c"/><path d="M34 36H66Q60 43 50 43T34 36Z" fill="#111d38"/>':so=='boina'?'<path d="M16 31Q12 12 48 11T86 28Q70 36 50 33T16 31Z" fill="#7a2a6b"/><path d="M50 5V12" stroke="#7a2a6b" stroke-width="5" stroke-linecap="round"/>':''}
${an=='gato'?'<g transform="translate(74 66)"><path d="M2 8 4-6 11 1H17L24-6 26 8Q27 26 14 26T2 8Z" fill="#f08a24" stroke="#5e2f08" stroke-width="1.500"/><circle cx="9" cy="10" r="2" fill="#231a1a"/><circle cx="19" cy="10" r="2" fill="#231a1a"/><path d="M11 16 14 18 17 16" stroke="#231a1a" stroke-width="1.800" fill="none"/></g>':an=='perico'?'<g transform="translate(76 62)"><path d="M4 12Q4-4 14-4T24 12L20 34H8Z" fill="#17a673" stroke="#0a4f38" stroke-width="1.500"/><circle cx="11" cy="6" r="2.300" fill="#231a1a"/><path d="M14 6Q22 8 15 15Z" fill="#ffc52e"/></g>':''}`)}

/* carritos: [horizontal, línea, largo, posición] ; el 0 es la carreta dorada y sale por la derecha */
const CARROS=[[1,2,2,0],[1,4,2,2],[1,4,2,4],[0,1,3,3],[0,4,2,2],[1,0,3,2],[0,2,2,1],[0,0,2,4],[0,5,2,2]];
const PINTA=['#f2b632','#b4432c','#2d7d8c','#5d3a7a','#3b7a3f','#a8602a','#c25277','#4b5a78','#7a4a2c'];
const celda=(i,p)=>{const[h,l,n]=CARROS[i];return Array.from({length:n},(_,k)=>h?l*6+p+k:(p+k)*6+l)};
const libreC=(p,i,d)=>{const[h,l,n]=CARROS[i],q=d>0?p[i]+n:p[i]-1;if(q<0||q>5)return false;const c=h?l*6+q:q*6+l;return !CARROS.some((_,j)=>j!=i&&celda(j,p[j]).includes(c))};
function rutaC(p0){const v=new Map([[p0.join(),null]]),q=[p0];for(let p;p=q.shift();){if(p[0]==4){let k=p.join(),u;while(v.get(k)){u=v.get(k);k=u[0]}return u?.[1]}for(let i=0;i<9;i++)for(const d of[-1,1])if(libreC(p,i,d)){const t=p.slice();t[i]+=d;const k=t.join();if(!v.has(k)){v.set(k,[p.join(),[i,d]]);q.push(t)}}}}

/* reflector */
const ESPEJOS=[[0,0],[1,0],[1,5],[2,1],[2,3],[3,1],[3,5],[4,3],[4,5]],MASCARAS=[[0,1],[1,2],[2,5]],LUZOK=[0,1,1,0,1,1,0,0,0],LUZ0=[1,1,0,0,0,1,1,1,1];
function rayo(g){let r=4,c=0,d=[0,1];const p=[];for(let n=0;n<80;n++){if(r<0||r>4||c<0||c>5)return{p,sale:r==0&&c==6,r,c};p.push([r,c]);const i=ESPEJOS.findIndex(m=>m[0]==r&&m[1]==c);if(i>=0)d=g[i]?[d[1],d[0]]:[-d[1],-d[0]];r+=d[0];c+=d[1]}return{p,r,c}}
const tocada=(p,m)=>p.some(x=>x[0]==m[0]&&x[1]==m[1]);

/* velas */
const VEC=i=>[i,...(i>2?[i-3]:[]),...(i<6?[i+3]:[]),...(i%3?[i-1]:[]),...(i%3<2?[i+1]:[])];
const sopla=(v,i)=>v.map((x,j)=>VEC(i).includes(j)?1-x:x);
const faltanV=v=>{for(let m=0;m<512;m++){let w=v;for(let i=0;i<9;i++)if(m>>i&1)w=sopla(w,i);if(w.every(x=>x))return[...Array(9).keys()].filter(i=>m>>i&1)}return[]};
const TOQUES=5,VELAS0=()=>[0,2,4,7].reduce(sopla,Array(9).fill(1));
const vela=(on,n)=>svg(60,110,`${on?'<circle cx="30" cy="28" r="27" fill="#ffd23f55"/><path d="M30 6Q46 26 30 40 14 26 30 6Z" fill="#ffb52e"/><path d="M30 18Q38 28 30 37 22 28 30 18Z" fill="#fff6c9"/>':'<path d="M30 34Q36 24 30 18T32 4" stroke="#9aa5ab" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>'}<path d="M30 46V36" stroke="#3a2418" stroke-width="3"/><rect x="18" y="45" width="24" height="46" rx="4" fill="${on?'#fff4dc':'#cfc3a8'}"/><path d="M8 90H52L46 104H14Z" fill="#c98f1b"/>${n?`<text x="30" y="76" text-anchor="middle" font-size="22" font-weight="900" fill="#7a2a6b">${n}</text>`:''}`);

const campana=()=>svg(100,120,`<path d="M42 2H58V18H42Z" fill="#6b3d12"/><path d="M50 14C24 14 26 50 20 72L8 92H92L80 72C74 50 76 14 50 14Z" fill="#c98f1b"/><path d="M50 14C34 16 36 52 30 74L22 92H8L20 72C26 50 24 14 50 14Z" fill="#f7d47c"/><rect x="4" y="88" width="92" height="12" rx="6" fill="#8a570a"/><circle cx="50" cy="108" r="10" fill="#5a3606"/>`);
const PIEZAS=[7,2,9,4,11,0,5,10,1,6,3,8],META_GRITOS=60;

const AC={
caja:{t:'La caja fuerte',ini:()=>({n:[0,0,0,0,0]}),
 ver:e=>`<p>Deduce los cinco números con los datos de la pizarra. Por ejemplo: si el 1.º es par y menor que 5, solo puede ser 0, 2 o 4. Pon cada número con las flechas.</p><div class="caja">${e.n.map((n,i)=>`<div class="disco">${B('▲','sube',i,'','aria-label="Subir"')}<output>${n}</output>${B('▼','baja',i,'','aria-label="Bajar"')}<small>${i+1}.º</small></div>`).join('')}</div>${B('Abrir la caja','va','','grande')}`,
 act:{sube(e,i){e.n[i]=(e.n[i]+1)%10},baja(e,i){e.n[i]=(e.n[i]+9)%10},va:e=>igual(e.n,COMBO)?'ok':'mal'},burla:'La caja hizo “clonc”. Eso es un no.',fin:'¡Se abrió! Adentro está la lista… hecha pedacitos.'},
lista:{t:'La lista rota',ini:()=>({p:PIEZAS.slice(),k:-1}),
 ver:e=>`<p>Toquen dos pedazos para cambiarlos de lugar.</p><div class="rompe">${e.p.map((p,i)=>B('','t',i,(e.k==i?'on ':'')+(p==i?'bien':''),`aria-label="Pedazo ${i+1}" style="background-position:${(p%4)*100/3}% ${(p/4|0)*50}%"`)).join('')}</div>`,
 act:{t(e,i){if(e.k<0){e.k=i;return}[e.p[e.k],e.p[i]]=[e.p[i],e.p[e.k]];e.k=-1;if(e.p.every((x,j)=>x==j))return'ok'}},gala:()=>`<div class="gente quieta">${GENTE.map((g,k)=>`<div>${cara(k)}<b>${g[1]}</b><small>${g[2]}</small></div>`).join('')}</div>`},
mesa:{t:'¿Quién se sentó dónde?',...acomoda(SILLAS,'Vuelvan a leer la pizarra.'),
 ver:e=>`<p>Toquen a una persona y luego su silla.</p>${gente(e)}<div class="mesa"><b>Lado de las ventanas</b><div>${veces(3,i=>hueco(e,i,'Silla '+(i+1)))}</div><i class="mantel"></i><div>${veces(3,i=>hueco(e,i+3,'Silla '+(i+4)))}</div><b>Lado del pasillo</b></div>${revisar(e)}`,
 fin:'¡Todos en su lugar! Pero la luz es malísima. Prendan el candelabro.'},
velas:{t:'El candelabro',ini:()=>({v:VELAS0(),n:0}),
 ver:(e,c)=>{const f=c.pis>2?faltanV(e.v):[];return `<p>Prendan las nueve velas. Cada una prende o apaga también a sus vecinas. El cerillo alcanza para <b>${TOQUES} toques</b>: piensen cuáles antes de tocar.</p><div class="cerillo" aria-label="Toques que quedan: ${TOQUES-(e.n||0)}">${veces(TOQUES,i=>`<i class="${i<(e.n||0)?'ya':''}"></i>`)}</div><div class="velas">${e.v.map((x,i)=>B(vela(x,f.includes(i)?'!':''),'t',i,x?'on':'',`aria-label="Vela ${i+1} ${x?'prendida':'apagada'}"`)).join('')}</div>`},
 act:{t(e,i){e.v=sopla(e.v,i);e.n=(e.n||0)+1;if(e.v.every(x=>x))return'ok';if(e.n>=TOQUES){e.v=VELAS0();e.n=0;return'mal'}}},burla:'Se acabó el cerillo. Las velas quedaron como al principio.'},
testigo:{t:'¿Quién es el testigo?',ini:()=>({x:[]}),
 ver:e=>{const q=24-e.x.length;return `<p>Toquen a quien <b>no</b> sea el testigo para descartarlo. ${q==1?'¡Solo queda una persona!':`Quedan ${q}.`}</p><div class="caras">${CARAS.map((c,i)=>B(`${rostro(c,i)}<span>${NOMBRES[i]}</span>`,'t',i,e.x.includes(i)?'fuera':'')).join('')}</div>${B('¡Ese es el testigo!','va','','grande',q==1?'':'disabled')}`},
 act:{t(e,i){const k=e.x.indexOf(i);if(k>=0)e.x.splice(k,1);else{if(e.x.length>22)return'no';e.x.push(i)}},va(e){if(e.x.length<23)return'no';if(!e.x.includes(TESTIGO))return'ok';e.x=[];return'mal'}},
 burla:'“¿Yo? Yo solo vine por cebollas.” Descartaron al bueno: empiecen otra vez.',fin:'¡Era Ramón! Quiere hablar, pero los carritos no lo dejan pasar.'},
carritos:{t:'¡Paso, por favor!',ini:()=>({p:CARROS.map(c=>c[3])}),
 ver:(e,c)=>{const r=c.pis>2?rutaC(e.p):null;return `<p>Saquen la carreta dorada por la derecha. Cada carrito se mueve con sus flechas.</p><div class="puestos">${CARROS.map(([h,l,n],i)=>{const p=e.p[i],m=r?.[0]==i;return `<div class="carro ${h?'h':'v'} ${i?'':'oro'} ${m?'pista':''}" style="--c:${PINTA[i]};${h?`left:${p*100/6}%;top:${l*100/6}%;width:${n*100/6}%;height:${100/6}%`:`top:${p*100/6}%;left:${l*100/6}%;height:${n*100/6}%;width:${100/6}%`}">${B(h?'◀':'▲','m',i+',-1',m&&r[1]<0?'ya':'','aria-label="Mover"')}${B(h?'▶':'▼','m',i+',1',m&&r[1]>0?'ya':'','aria-label="Mover"')}</div>`}).join('')}<b class="salida">Salida</b></div>${B('Regresar todo a su lugar','otra','','suave')}`},
 act:{m(e,v){const[i,d]=v.split(',').map(Number);if(!libreC(e.p,i,d))return'no';e.p[i]+=d;if(e.p[0]==4)return'ok'},otra(e){e.p=CARROS.map(c=>c[3])}}},
melodia:{t:'La melodía de las campanas',ini:()=>({s:[]}),
 ver:(e,c)=>`<p>Toquen las ocho campanadas en orden.</p><div class="notas">${veces(8,i=>`<i class="${i<e.s.length?'on':''}">${e.s[i]==null?'':e.s[i]+1}</i>`)}</div><div class="bronces">${veces(5,i=>B(`${campana()}<b>${i+1}</b>`,'toca',i,'',`style="--t:${1-i*.1}" aria-label="Campana ${i+1}"`))}</div><p class="chico">La 1 es la más grande y grave. La 5, la más chica y aguda.</p>${e.s.length?B('Empezar de nuevo','limpia','','suave'):''}`,
 act:{toca(e,i){e.s.push(i);if(e.s.length<8)return;if(igual(e.s,HIMNO))return'ok';e.s=[];return'mal'},limpia(e){e.s=[]}},burla:'La bóveda se tapó los oídos. Otra vez.',fin:'¡Himno a la alegría! La bóveda despertó, pero solo abre con luz.'},
reflector:{t:'Luz, luz, más luz',ini:()=>({g:LUZ0.slice(),on:0}),
 ver:(e,c)=>{const Q=rayo(e.g),R=e.on?Q:{p:[],r:4,c:0},xy=([r,k])=>`${k*100+50} ${r*100+50}`;return `<p>El reflector está apagado. Acomoden los espejos <b>a oscuras</b>, imaginando por dónde rebotará la luz, y luego préndanlo. La luz debe pasar por las tres máscaras y entrar a la bóveda.</p><div class="foro">${svg(760,500,`<g transform="translate(80 0)">${veces(30,i=>`<rect x="${i%6*100+3}" y="${(i/6|0)*100+3}" width="94" height="94" rx="12" fill="#ffffff10"/>`)}${e.on?`<path d="M-60 450L${R.p.map(xy).join('L')}L${R.c*100+50} ${R.r*100+50}" fill="none" stroke="#ffd23f55" stroke-width="26" stroke-linejoin="round"/><path class="haz" pathLength="1" d="M-60 450L${R.p.map(xy).join('L')}L${R.c*100+50} ${R.r*100+50}" fill="none" stroke="#fff3b8" stroke-width="8" stroke-linejoin="round"/>`:''}
<path d="M-78 420H-40L-20 405V495L-40 480H-78Z" fill="#c98f1b"/><rect x="606" y="8" width="70" height="84" rx="10" fill="#8f99a3"/><circle cx="641" cy="50" r="24" fill="${R.sale?'#ffd23f':'#4a525b'}" stroke="#2a2f35" stroke-width="6"/>
${MASCARAS.map(m=>{const y=tocada(R.p,m);return `<g transform="translate(${m[1]*100+50} ${m[0]*100+50})"><path d="M-30-30Q0-40 30-30V2Q28 34 0 38-28 34-30 2Z" fill="${y?'#ffd23f':'#e9e0cc'}" stroke="#3b1430" stroke-width="5"/><path d="M-18-10H-6M6-10H18" stroke="#3b1430" stroke-width="6" stroke-linecap="round"/><path d="M-14 ${y?8:20}Q0 ${y?28:4} 14 ${y?8:20}" stroke="#3b1430" stroke-width="5" fill="none" stroke-linecap="round"/></g>`}).join('')}
${ESPEJOS.map((m,i)=>`<g transform="translate(${m[1]*100+50} ${m[0]*100+50}) rotate(${e.g[i]?45:-45})">${c.pis>2&&e.g[i]!=LUZOK[i]?'<circle r="48" fill="none" stroke="#ff7a4d" stroke-width="7"/>':''}<rect x="-46" y="-9" width="92" height="18" rx="8" fill="#6fd3e6" stroke="#fff" stroke-width="4"/></g>`).join('')}</g>`)}${ESPEJOS.map((m,i)=>B('','t',i,'',`aria-label="Espejo ${i+1}" style="left:${(m[1]*100+80)/7.6}%;top:${m[0]*20}%"`)).join('')}</div>${B(e.on?'Probar otra vez':'Prender el reflector','va','','grande')}`},
 act:{t(e,i){e.g[i]=1-e.g[i];e.on=0},va(e){e.on=1;const R=rayo(e.g);return R.sale&&MASCARAS.every(m=>tocada(R.p,m))?'ok':'mal'}},burla:'La luz se fue por otro lado. Miren por dónde pasó y muevan los espejos.'},
coartadas:{t:'¿Dónde estaba cada quien?',...acomoda(COARTADA,'Revisen la pizarra otra vez.'),
 ver:e=>`<p>El robo fue a las 10. Toquen a cada sospechoso y luego el lugar donde estaba.</p>${gente(e)}<div class="coartadas">${LUGARES.map((l,i)=>hueco(e,i,l)).join('')}</div>${revisar(e)}`,
 fin:'¡Todas las coartadas son ciertas! Los seis son inocentes. Los SEIS.'},
acusado:{t:'¿Quién fue?',ini:()=>({}),
 ver:()=>`<p class="fuerte">Los seis son inocentes. Repasen las pruebas y toquen en la pantalla a quien se llevó el bigote.</p><ul class="pruebas">${NIVELES.slice(0,4).map(n=>`<li>${n.prueba}</li>`).join('')}<li>El ladrón <b>estuvo en todos los lugares</b>. Y no ve muy bien.</li></ul><div class="gente">${GENTE.map((g,k)=>B(`${cara(k)}<span>${g[1]}</span><small class="sello">Inocente</small>`,'acusa',k)).join('')}</div>`,
 act:{acusa:()=>'mal',inspector:()=>'ok'},burla:'Esa persona tiene coartada. ¡Y muy buena!'},
objecion:{t:'¡Objeción!',ini:()=>({}),
 ver:(e,c)=>`<p class="fuerte">${FRASES.objecion}</p><p>¡No lo dejen hablar! Toquen <b>todos</b> hasta que confiese.</p><div class="grito"><div class="barra"><b style="width:${Math.min(100,c.gritos/META_GRITOS*100)}%"></b></div>${c.tv?`<strong class="culpa" style="--k:${Math.min(1,c.gritos/META_GRITOS)}">¡Fuiste tú!</strong>`:'<button class="dedo" data-grito>¡Fuiste tú!</button>'}</div>`,act:{}}
};
