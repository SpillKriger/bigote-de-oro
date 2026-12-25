// Acertijos que se manipulan y retos de habilidad. Cada MOD[x](el,pid) pinta dentro de el; gana(pid) y falla(pid) vienen de motor.js.
const MOD={};
const botonProbar=(pid,t='Probar')=>`<button class="probar grande" data-prueba="${pid}">${t}</button>`;
const listo=h=>`<p class="listo">${h}</p>`;

/* candado: números, dibujos o palabra */
MOD.cand=(el,pid)=>{const p=P[pid];
 if(hecho(pid)){el.innerHTML=`<p class="listo">¡Resuelto!</p>${p.dentro?p.dentro():''}`;return}
 if(!p.sol){el.innerHTML='';return}
 if(p.req?.some(r=>!hecho(r))){el.innerHTML=`<p>${p.falta}</p>`;return}
 const teclas=p.t=='num'?[1,2,3,4,5,6,7,8,9,'⌫',0]:p.t=='sim'?[...Object.keys(SIM),'⌫']:0,b=borrador(pid,()=>[]);
 el.innerHTML=`<p class="pide">${p.pide}</p><div class="casillas ${p.t}">${Array.from({length:p.n},(_,i)=>`<i class="t">${''}</i>${p.sep&&i%p.sep==p.sep-1&&i<p.n-1?'<u>:</u>':''}`).join('')}</div>${teclas?`<div class="teclas ${p.t}">${teclas.map(k=>`<button data-k="${k}" aria-label="${k=='⌫'?'Borrar':k}">${p.t=='sim'&&k!='⌫'?sim(k):k}</button>`).join('')}</div>`:`<input class="palabra" maxlength="${p.n}" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" aria-label="${p.pide}">`}${botonProbar(pid)}`;
 const cs=[...el.querySelectorAll('.casillas i')],inp=el.querySelector('input'),pr=el.querySelector('.probar');
 if(p.sep&&p.nom!='Caja fuerte'&&p.nom!='Despertador'&&p.nom!='Máquina de boletos')el.querySelectorAll('.casillas u').forEach(u=>u.textContent='–');
 const pinta=()=>{cs.forEach((c,i)=>{const v=b.v[i]??'';c.innerHTML=p.t=='sim'&&v?sim(v):'';if(p.t!='sim')c.textContent=v;c.classList.toggle('on',i==b.v.length)});pr.classList.toggle('falta',b.v.length<p.n)};
 el.querySelector('.teclas')?.addEventListener('click',e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(k==null)return;if(k=='⌫')b.v.pop();else if(b.v.length<p.n)b.v.push(k);b.guarda();SON.fx('tic');pinta()});
 if(inp){inp.value=b.v.join('');inp.oninput=()=>{b.v=[...limpiaLetras(inp.value)].slice(0,p.n);b.guarda();pinta()};inp.onkeydown=e=>{if(e.key=='Enter')pr.click()}}
 el.querySelector('.casillas').onclick=()=>inp?.focus();
 pr.onclick=()=>{if(b.v.length<p.n)return avisa(`Faltan ${p.t=='pal'?'letras':p.t=='sim'?'dibujos':'números'}.`);prueba(pid,p.sol.includes(b.v.join(p.t=='sim'?' ':'')),()=>{b.v=[];b.guarda();if(inp)inp.value='';pinta()})};pinta()};

/* 1. cartón con hoyos sobre las letras */
MOD.rejilla=el=>{const con=hecho('baul'),b=borrador('rejilla',()=>[2]);
 el.innerHTML=`<div class="sopa ${con?'con':''}"><div class="letras">${SOPA.flat().map(l=>`<b class="t">${l}</b>`).join('')}</div><i class="hl">${svg(50,50,huella(25,27,1.2,COL.rojo))}</i>${con?`<div class="carton">${svg(300,300,`<path fill-rule="evenodd" fill="#b98a56" stroke="${TI}" stroke-width="3" d="M0 0H300V300H0z${HOYOS.map(([r,c])=>`M${c*50+30} ${r*50+30}h40v40h-40z`).join('')}"/>${huella(14,16,.7,COL.rojo,-45)}`)}</div>`:''}</div>${con?'<button class="gira">Girar el cartón</button>':''}`;
 if(!con)return;const c=el.querySelector('.carton');const g=()=>c.style.transform=`rotate(${b.v[0]*90}deg)`;g();el.querySelector('.gira').onclick=()=>{b.v[0]++;b.guarda();SON.fx('clic');g()}};

/* intercambiar piezas: frascos y tubos */
const cambia=(el,lista,dib,alTocar)=>{let sel=-1;const p=()=>{el.innerHTML=lista.map((v,i)=>`<button data-i="${i}" class="${i==sel?'on':''}">${dib(v,i)}</button>`).join('')};
 el.onclick=e=>{const i=e.target.closest('[data-i]')?.dataset.i;if(i==null)return;alTocar?.(lista[+i]);if(sel<0)sel=+i;else{if(sel!=+i){[lista[sel],lista[+i]]=[lista[+i],lista[sel]];SON.fx('clic');el.dispatchEvent(new Event('cambio'))}sel=-1}p()};p()};
const FRAS={galleta:'#c98a4b',res:'#c8413a',queso:'#f3dc94',higado:'#6d3d24',salmon:'#ef8f7a'},NFR={galleta:'Galleta',res:'Res',queso:'Queso',higado:'Hígado',salmon:'Salmón'};
MOD.frascos=(el,pid)=>{if(hecho(pid))return MOD.cand(el,pid);const b=borrador(pid,()=>['galleta','res','queso','higado','salmon']);
 el.innerHTML=`<p>Toca un frasco y luego otro para cambiarlos de lugar.</p><div class="repisa"></div>${botonProbar(pid,'Así van')}`;const r=el.querySelector('.repisa');
 cambia(r,b.v,k=>`${svg(80,120,`<path d="M22 8h36v12H22z" fill="#c8ced6" stroke="${TI}" stroke-width="3"/><path d="M12 30q0-10 12-10h32q12 0 12 10v74q0 10-10 10H22q-10 0-10-10z" fill="#e9f6f7" stroke="${TI}" stroke-width="3"/>${Array.from({length:11},(_,i)=>`<ellipse cx="${24+i%4*11+(i>>2)%2*5}" cy="${100-(i>>2)*17}" rx="9" ry="8" fill="${FRAS[k]}" stroke="${TI}" stroke-width="2"/>`).join('')}`)}<span>${NFR[k]}</span>`);
 r.addEventListener('cambio',b.guarda);el.querySelector('.probar').onclick=()=>prueba(pid,b.v.join()=='higado,galleta,res,salmon,queso')};
/* tubos: valor = nota 0..6 */
const ESC=[0,2,4,5,7,9,11,12];
const onda=n=>{const f=2+n*1.35;let d='M4 30';for(let x=4;x<=96;x+=1.5)d+=`L${x} ${(30-Math.sin((x-4)/92*Math.PI*2*f)*20).toFixed(1)}`;return svg(100,60,`<path d="${d}" fill="none" stroke="#7ff5e6" stroke-width="3"/>`)};
MOD.organo=(el,pid)=>{if(hecho(pid))return MOD.cand(el,pid);const b=borrador(pid,()=>[3,6,1,5,0,4,2]);
 el.innerHTML=`<p>Del más grave (izquierda) al más agudo (derecha). Toca un tubo para oírlo; toca otro y cambian de lugar.</p><div class="osc" aria-live="off"></div><div class="organo"></div>${botonProbar(pid,'Ya están en orden')}`;const o=el.querySelector('.osc'),r=el.querySelector('.organo');o.innerHTML='<span>Aquí se dibuja el sonido</span>';
 cambia(r,b.v,()=>svg(40,150,`<rect x="6" y="6" width="28" height="118" rx="10" fill="#e9b949" stroke="${TI}" stroke-width="3"/><path d="M11 92h18v12H11z" fill="${TI}"/><path d="M8 122h24l-8 24h-8z" fill="#c9922c" stroke="${TI}" stroke-width="3"/>`),n=>{SON.nota(ESC[n]);o.innerHTML=onda(n);atenua()});
 r.addEventListener('cambio',b.guarda);el.querySelector('.probar').onclick=()=>prueba(pid,b.v.every((v,i)=>v==i))};
let tAt=0;const atenua=()=>{SON.atenua(true);clearTimeout(tAt);tAt=setTimeout(()=>SON.atenua(false),4000)};
MOD.teclado=(el,pid)=>{if(hecho(pid)){el.innerHTML=listo('¡Bravo! El telón está abierto.');return}if(P[pid].req.some(r=>!hecho(r))){el.innerHTML=`<p>${hecho('organo')?'El teclado ya suena. Pero ¿qué canción hay que tocar? La cajita de música debe saberlo.':'El teclado no suena: los tubos de arriba están revueltos.'}</p>`;return}
 const b=borrador(pid,()=>[]);const N=['Do','Re','Mi','Fa','Sol','La','Si','Do'];el.innerHTML=`<p>Toca las seis notas de la canción.</p><div class="casillas">${'<i class="t n"></i>'.repeat(6)}</div><div class="piano">${N.map((n,i)=>`<button data-n="${i}"><span>${n}</span></button>`).join('')}</div><div class="fila"><button class="borra suave">Borrar</button>${botonProbar(pid,'Tocar para el público')}</div>`;
 const pinta=()=>el.querySelectorAll('.casillas i').forEach((c,i)=>c.textContent=b.v[i]==null?'':N[b.v[i]]);pinta();
 el.querySelector('.piano').onpointerdown=e=>{const n=e.target.closest('[data-n]')?.dataset.n;if(n==null)return;SON.nota(ESC[+n]);atenua();if(b.v.length<6)b.v.push(+n);b.guarda();pinta()};el.querySelector('.borra').onclick=()=>{b.v=[];b.guarda();pinta()};
 el.querySelector('.probar').onclick=()=>{if(b.v.length<6)return avisa('Son seis notas.');const bien=b.v.join()==CANCION.join();b.v.forEach((n,i)=>setTimeout(()=>SON.nota(ESC[n]),i*330));el.querySelector('.probar').disabled=true;setTimeout(()=>prueba(pid,bien,()=>{b.v=[];b.guarda();pinta()}),2200)}};

/* cavar en la cuadrícula */
MOD.cavar=(el,pid)=>{if(hecho(pid))return MOD.cand(el,pid);let s=-1;el.innerHTML=`<p>Elige un solo cuadro. Bella no quiere el jardín lleno de hoyos.</p><div class="tierra">${Array.from({length:54},(_,i)=>`<button data-c="${i}" aria-label="Columna ${i%9+1}, fila ${Math.floor(i/9)+1}">${i==19?svg(40,40,huella(20,22,.95,'#fff3d6')):''}</button>`).join('')}</div>${botonProbar(pid,'Cavar aquí')}`;
 const t=el.querySelector('.tierra');t.onclick=e=>{const c=e.target.closest('[data-c]');if(!c)return;s=+c.dataset.c;t.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));c.classList.add('on');SON.fx('tic')};
 el.querySelector('.probar').onclick=()=>{if(s<0)return avisa('Primero elige un cuadro.');prueba(pid,s==14)}};

/* tubería: todas las piezas conectadas, sin fugas */
const TUB=(()=>{let x=7;const az=()=>(x=x*16807%2147483647)/2147483647,g=Array(25).fill(0),v=new Set([12]),pila=[12];const V=[[-5,1,4],[1,2,8],[5,4,1],[-1,8,2]];
 while(v.size<25){const i=pila[Math.floor(az()*Math.min(pila.length,3)+Math.max(0,pila.length-3))],o=V.filter(([d])=>{const j=i+d;return j>=0&&j<25&&!v.has(j)&&(Math.abs(d)>1||Math.floor(j/5)==Math.floor(i/5))});if(!o.length){pila.splice(pila.indexOf(i),1);continue}const[d,a,b]=o[Math.floor(az()*o.length)];g[i]|=a;g[i+d]|=b;v.add(i+d);pila.push(i+d)}
 const r=g.map(()=>Math.floor(az()*4));return{g,r}})();
const giraT=(m,n)=>{for(let i=0;i<(n%4);i++)m=(m<<1&15)|(m>>3);return m};
const aguaT=r=>{const m=TUB.g.map((k,i)=>giraT(k,r[i])),ve=new Set([12]),q=[12];let fuga=false;const V=[[1,-5,4],[2,1,8],[4,5,1],[8,-1,2]];while(q.length){const i=q.pop();for(const[a,d,b]of V)if(m[i]&a){const j=i+d,vale=j>=0&&j<25&&(Math.abs(d)>1||Math.floor(j/5)==Math.floor(i/5))&&m[j]&b;if(!vale)fuga=true;else if(!ve.has(j)){ve.add(j);q.push(j)}}}return{ve,fuga}};
MOD.tubos=(el,pid)=>{if(hecho(pid))return;if(!hecho('cobertizo')){return}
 const b=borrador(pid,()=>[...TUB.r]);el.innerHTML='<p>Gira las piezas hasta que el agua llegue a todas, sin fugas. El agua sale del centro.</p><div class="tubos"></div>';const t=el.querySelector('.tubos');
 t.innerHTML=TUB.g.map((k,i)=>`<button data-i="${i}" aria-label="Pieza ${i+1}">${svg(60,60,`<g class="giro">${[['M30 30V0',1],['M30 30H60',2],['M30 30V60',4],['M30 30H0',8]].filter(q=>k&q[1]).map(q=>`<path d="${q[0]}"/>`).join('')}<circle cx="30" cy="30" r="${i==12?15:10}"/></g>`)}</button>`).join('');
 const pinta=()=>{const{ve,fuga}=aguaT(b.v);[...t.children].forEach((c,i)=>{c.classList.toggle('mojado',ve.has(i));c.querySelector('.giro').style.transform=`rotate(${b.v[i]*90}deg)`});if(ve.size==25&&!fuga){t.style.pointerEvents='none';setTimeout(()=>gana(pid),700)}};
 t.onclick=e=>{const i=e.target.closest('[data-i]')?.dataset.i;if(i==null)return;b.v[i]++;b.guarda();SON.fx('tic');pinta()};pinta()};

/* librero */
MOD.libros=el=>{let a=-1;const p=()=>{const l=LIBROS[a];el.innerHTML=`<div class="libros">${LIBROS.map(([n,c,h],i)=>`<button data-i="${i}" class="${i==a?'on':''}" style="height:${h/14}rem;background:${c}"><span>${n}</span></button>`).join('')}</div>${l?papel(`<h3>${l[0]}</h3>${l[3]=='banderas'?`<div class="codigo">${Object.keys(BAN).map(k=>`<span>${svg(64,48,bandera(k,2,2))}<b class="t">${k}</b></span>`).join('')}</div>`:`<ol>${l[3].map(x=>`<li>${x}</li>`).join('')}</ol>`}`):'<p>Ocho libros. Toca uno para abrirlo.</p>'}`};
 el.onclick=e=>{const b=e.target.closest('[data-i]');if(b){a=+b.dataset.i;SON.fx('abre');p()}};p()};

/* telégrafo de ladridos */
MOD.telegrafo=el=>{const W='TUNEL';let vivo=0;el.innerHTML=`<p>Un mensaje en ladridos, letra por letra. ${hecho('maquina')?'El boleto trae la tabla para entenderlo.':'Alguien debe tener la tabla para entenderlo.'}</p><div class="ladra"><b class="t"></b></div><div class="letras5">${[...W].map((_,i)=>`<button data-l="${i}">Letra ${i+1}</button>`).join('')}</div>`;
 const b=el.querySelector('.ladra b');el.querySelector('.letras5').onclick=async e=>{const l=e.target.closest('[data-l]')?.dataset.l;if(l==null)return;const y=++vivo;atenua();for(const x of MORSE[W[l]]){if(y!=vivo||!el.isConnected)return;const g=x=='-';SON.ladrido(g);b.textContent=g?'auuuuuu':'guau';b.className='t '+(g?'largo':'corto');await new Promise(r=>setTimeout(r,g?1500:650));if(y!=vivo)return;b.className='t';b.textContent='';await new Promise(r=>setTimeout(r,280))}if(y==vivo){b.textContent='fin de la letra';b.className='t fin'}}};

/* mapa: ruta que pasa una vez por cada estación */
MOD.mapa=(el,pid)=>{const ya=hecho(pid),lib=hecho('maleta'),b=borrador(pid,()=>[0]),hay=(x,y)=>VIAS.some(([p,q])=>p==x&&q==y||p==y&&q==x);if(ya)b.v=[0,1,2,3,6,5,4,7,8,9,10];
 el.innerHTML=`<p>${ya?'¡Ruta lista! El portón está abierto.':lib?'Toca las estaciones en orden. Toca la última para quitarla.':P[pid].falta}</p><div class="mapa"></div>${ya||!lib?'':`<div class="fila"><button class="borra suave">Empezar de nuevo</button>${botonProbar(pid,'¡Arrancar!')}</div>`}`;const m=el.querySelector('.mapa');
 const p=()=>{const r=b.v;m.innerHTML=`${svg(100,100,`${VIAS.map(([x,y])=>`<path d="M${EST[x][0]} ${EST[x][1]}L${EST[y][0]} ${EST[y][1]}" stroke="#b39a6a" stroke-width="1.4" stroke-dasharray="2 1.6"/>`).join('')}${lib?`<path d="M${r.map(i=>EST[i][0]+' '+EST[i][1]).join('L')}" fill="none" stroke="${COL.rojo}" stroke-width="2.2" stroke-linejoin="round"/>`:''}`)}${EST.map(([x,y,n],i)=>`<button data-i="${i}" style="left:${x}%;top:${y}%" class="${lib&&r.includes(i)?'on':''} ${lib&&r.at(-1)==i?'fin':''}"><span>${n}</span></button>`).join('')}`};p();if(ya||!lib)return;
 m.onclick=e=>{const i=e.target.closest('[data-i]')?.dataset.i;if(i==null)return;const r=b.v,u=r.at(-1);if(+i==u&&r.length>1)r.pop();else if(r.includes(+i))return avisa('Por ahí ya pasó el tren.');else if(!hay(u,+i))return avisa(`No hay vía directa de ${EST[u][2]} a ${EST[i][2]}.`);else r.push(+i);b.guarda();SON.fx('clic');p()};
 el.querySelector('.borra').onclick=()=>{b.v=[0];b.guarda();p()};el.querySelector('.probar').onclick=()=>b.v.length<11||b.v.at(-1)!=10?avisa(b.v.at(-1)!=10?'El tren debe terminar en Despertar.':`Faltan ${11-b.v.length} estaciones.`):prueba(pid,true)};

/* tres vidrios que se giran */
MOD.vidrios=el=>{const b=borrador('vidrios',()=>[1,3,2]),D4=[[7,52,14],[3,118,14],[6,52,112],[4,118,112]];
 const q=[0,1,2].map(k=>D4.map(([d,x,y],j)=>segs(d,x,y,.92,['#ff8f7a','#ffe27a','#8fd0ff'][k],s=>('abcdefg'.indexOf(s)+j*2)%3==k)).join(''));
 el.innerHTML=`<div class="vidrios">${q.map((h,k)=>`<div class="v">${svg(220,220,`<circle cx="110" cy="110" r="106" fill="${['#e2483d','#f4b62e','#2f6fd0'][k]}" opacity=".13" stroke="#fff" stroke-width="3"/>${h}`)}</div>`).join('')}</div><div class="fila">${['rojo','amarillo','azul'].map((c,k)=>`<button data-v="${k}" style="background:${COL[c]};color:${k==1?TI:'#fff'}">Girar ${c}</button>`).join('')}</div>`;
 const v=[...el.querySelectorAll('.v')],p=()=>v.forEach((x,k)=>x.style.transform=`rotate(${b.v[k]*90}deg)`);p();el.querySelector('.fila').onclick=e=>{const k=e.target.closest('[data-v]')?.dataset.v;if(k==null)return;b.v[k]++;b.guarda();SON.fx('clic');p()}};

/* losa: nonograma */
const cuenta=l=>l.join('').split('0').filter(Boolean).map(x=>x.length);
MOD.losa=(el,pid)=>{const ya=hecho(pid),lib=hecho('cajaluna'),G=HUESO.map(f=>[...f].map(c=>c=='#'?1:0)),R=G.map(cuenta),C=G[0].map((_,c)=>cuenta(G.map(f=>f[c]))),b=borrador(pid,()=>Array(56).fill(0));
 if(ya)G.flat().forEach((v,i)=>b.v[i]=v);el.innerHTML=`<p>${ya?'Un hueso, clarito.':lib?'Un toque pinta. Otro toque pone un punto (aquí no va). Otro lo borra.':P[pid].falta}</p><div class="nono"><i></i>${C.map(c=>`<u class="c">${c.join('<br>')}</u>`).join('')}${R.map((r,y)=>`<u>${r.join(' ')}</u>${G[0].map((_,x)=>`<button data-i="${y*8+x}" aria-label="Fila ${y+1}, columna ${x+1}"></button>`).join('')}`).join('')}</div>${ya||!lib?'':'<button class="borra suave">Borrar todo</button>'}`;
 const bs=[...el.querySelectorAll('[data-i]')],p=()=>bs.forEach((x,i)=>{x.className=b.v[i]==1?'on':b.v[i]==2?'pt':''});p();if(ya||!lib)return;
 el.querySelector('.nono').onclick=e=>{const i=e.target.dataset?.i;if(i==null)return;b.v[i]=(b.v[i]+1)%3;b.guarda();SON.fx('tic');p();if(G.flat().every((v,k)=>v==(b.v[k]==1?1:0)))setTimeout(()=>gana(pid),500)};el.querySelector('.borra').onclick=()=>{b.v.fill(0);b.guarda();p()}};

/* collar: una medalla por cuarto */
MOD.collar=(el,pid)=>{const ya=hecho(pid),b=borrador(pid,()=>Array(RANURAS.length).fill(-1));if(b.v.length!=RANURAS.length)b.v=Array(RANURAS.length).fill(-1);if(ya)RANURAS.forEach(([s],i)=>b.v[i]=s);let sel=-1;
 const p=()=>{el.innerHTML=`${ya?'':`<p>Toca una medalla y luego el hueco donde va. Ganaste una en cada cuarto.</p><div class="medallas">${ICO.map((_,i)=>b.v.includes(i)?'':`<button data-m="${i}" class="${sel==i?'on':''}" aria-label="Medalla: ${SALAS[i].n}">${medalla(i)}</button>`).join('')}</div>`}<ol class="ranuras">${RANURAS.map(([s,t],i)=>`<li><button data-r="${i}" aria-label="Hueco ${i+1}">${b.v[i]<0?'':medalla(b.v[i],ya?MEDALLA_LETRA[b.v[i]]:'')}</button><span>${t}</span></li>`).join('')}</ol>${ya?P[pid].dentro():botonProbar(pid,'Abrochar el collar')}`;
  const pr=el.querySelector('.probar');if(pr)pr.onclick=()=>b.v.includes(-1)?avisa('Faltan medallas por poner.'):prueba(pid,RANURAS.every(([s],i)=>b.v[i]==s))};p();if(ya)return;
 el.onclick=e=>{const m=e.target.closest('[data-m]'),r=e.target.closest('[data-r]');if(m&&m!=el&&m.dataset.m.length<3){sel=sel==+m.dataset.m?-1:+m.dataset.m;SON.fx('tic');p()}else if(r){const i=+r.dataset.r;if(sel>=0){b.v[i]=sel;sel=-1;SON.fx('clic')}else if(b.v[i]>=0){sel=b.v[i];b.v[i]=-1}else return avisa('Primero toca una medalla.');b.guarda();p()}}};

/* ---------- retos de habilidad: un lienzo de 720 x 540 ---------- */
function lienzo(el,pid,txt,arma){if(hecho(pid)){MOD.cand(el,pid);if(!P[pid].dentro)el.innerHTML=listo('¡Reto superado!');return}if(P[pid].req?.some(r=>!hecho(r))){el.innerHTML=`<p>${P[pid].falta}</p>`;return}
 el.innerHTML=`<p>${txt}</p><canvas width="720" height="540" class="reto"></canvas><div class="mandos"></div>`;const cv=el.querySelector('canvas'),x=cv.getContext('2d');let fin=false,t0=0,ac=0;
 const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*720,(e.clientY-r.top)/r.height*540]};
 const J=arma({x,cv,el,pos,man:el.querySelector('.mandos'),nivel:Math.min(6,fallos(pid)),pierde:()=>sumaFallo(pid),gana:()=>{if(!fin){fin=true;setTimeout(()=>gana(pid),900)}}});
 window.__reto=J;const f=t=>{if(!cv.isConnected||window.__reto!=J)return;const d=Math.min(.05,(t-(t0||t))/1000);t0=t;ac+=d;while(ac>=1/60){if(!fin)J.paso(1/60);ac-=1/60}x.save();J.pinta();x.restore();requestAnimationFrame(f)};requestAnimationFrame(f)}
const img=n=>{const i=new Image;i.src='img/'+n+'.webp';return i};
const letrero=(x,t,y=60,s=40,c='#fff')=>{x.font=`${s}px "Bagel Fat One",sans-serif`;x.textAlign='center';x.lineWidth=8;x.strokeStyle=TI;x.lineJoin='round';x.strokeText(t,360,y);x.fillStyle=c;x.fillText(t,360,y)};
const bola=(x,a,b,r,g=0)=>{x.save();x.translate(a,b);x.rotate(g);x.fillStyle='#c8dc3c';x.strokeStyle=TI;x.lineWidth=3;x.beginPath();x.arc(0,0,r,0,7);x.fill();x.stroke();x.strokeStyle='#fff';x.beginPath();x.arc(-r*1.15,0,r*.9,-.75,.75);x.stroke();x.beginPath();x.arc(r*1.15,0,r*.9,2.4,3.9);x.stroke();x.restore()};

/* cubetas: resortera */
MOD.cubetas=(el,pid)=>lienzo(el,pid,'Jala la pelota hacia atrás y suéltala. Que caiga por arriba en cada cubeta.',({x,cv,pos,nivel,pierde,gana})=>{const F=img('r3');
 /* recorte del jardín: x 190-560, y 150-427 (de 1000 x 562) */
 const K=720/370,Q=[283,350,399,446,494].map(a=>({x:(a-190)*K,y:(184-150)*K,ok:0})),O={x:360,y:440};let b=null,j=null,ti=0;const W=()=>25+Math.min(18,(nivel+ti*.35)*3),g=900;
 cv.style.touchAction='none';cv.onpointerdown=e=>{if(b)return;cv.setPointerCapture?.(e.pointerId);j=pos(e)};cv.onpointermove=e=>{if(j)j=pos(e)};
 const vel=()=>{const dx=O.x-j[0],dy=O.y-j[1];return[Math.max(-420,Math.min(420,dx*2.6)),Math.max(-1120,Math.min(0,dy*9)),Math.hypot(dx,dy)]};
 cv.onpointerup=()=>{if(!j)return;const[vx,vy,l]=vel();j=null;if(l<25||vy>-150)return;b={x:O.x,y:O.y,vx,vy,g:0};SON.fx('tic')};
 return{Q,O,tira(vx,vy){b={x:O.x,y:O.y,vx,vy,g:0}},paso(d){if(!b)return;const y0=b.y;b.vy+=g*d;b.x+=b.vx*d;b.y+=b.vy*d;b.g+=b.vx*d*.02;for(const q of Q)if(!q.ok&&b.vy>0&&y0<=q.y&&b.y>q.y&&Math.abs(b.x-q.x)<W()){q.ok=1;b=null;SON.fx(Q.every(q=>q.ok)?'gana':'casi');if(Q.every(q=>q.ok))gana();return}if(b.y>560||b.x<-40||b.x>760){b=null;if(++ti%4==0)pierde()}},
 pinta(){if(F.complete&&F.naturalWidth){const e=F.naturalWidth/1000;x.drawImage(F,190*e,150*e,370*e,277*e,0,0,720,540)}for(const q of Q){if(q.ok){bola(x,q.x,q.y+2,17);x.fillStyle='#2f9e52';x.beginPath();x.arc(q.x,q.y+75,15,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.moveTo(q.x-7,q.y+75);x.lineTo(q.x-1,q.y+81);x.lineTo(q.x+8,q.y+69);x.stroke()}else{x.strokeStyle='#ffe27a';x.lineWidth=5;x.beginPath();x.ellipse(q.x,q.y,W(),9,0,0,7);x.stroke()}}
  if(j){const[vx,vy]=vel();x.fillStyle='#fff';for(let i=1;i<9;i++){const t=i*.055;x.beginPath();x.arc(O.x+vx*t,O.y+vy*t+g*t*t/2,6-i*.4,0,7);x.fill()}x.strokeStyle='#7a4a22';x.lineWidth=7;x.beginPath();x.moveTo(O.x-30,O.y);const p=[O.x-vx/2.6,O.y-vy/9*.7];x.lineTo(p[0],Math.min(520,p[1]));x.lineTo(O.x+30,O.y);x.stroke();bola(x,p[0],Math.min(520,p[1]),20)}else if(b)bola(x,b.x,b.y,18,b.g);else{bola(x,O.x,O.y,22)}letrero(x,`${Q.filter(q=>q.ok).length} de 5`,522,30)}}});

/* puesto de tiro: atinarles en orden */
MOD.puesto=(el,pid)=>lienzo(el,pid,'Toca donde quieras lanzar. La pelota tarda un poquito en llegar.',({x,cv,pos,nivel,pierde,gana})=>{const F=img('r7'),META=[3,9,15,21];let k=0,b=null,av='',tav=0;
 const v=1-nivel*.09,T=[[3,6,15,10,21],[12,9,18,5,27],[21,4,15,8,24]].flatMap((l,f)=>l.map((n,i)=>({n,f,x:i*165+(f%2?70:0),y:150+f*105,d:f%2?-1:1,s:(70+f*22)*v,c:[COL.rojo,COL.azul,COL.morado,COL.verde,'#ee7b30'][(i+f)%5],m:0})));
 cv.style.touchAction='manipulation';cv.onpointerdown=e=>{if(b)return;const[a,c]=pos(e);if(c>430)return;b={a,c,t:0};SON.fx('tic')};
 return{T,META,k:()=>k,dispara(a,c){b={a,c,t:0}},paso(d){for(const o of T){o.x+=o.d*o.s*d;if(o.x>800)o.x-=825;if(o.x<-80)o.x+=825;if(o.m>0)o.m-=d}tav-=d;if(b){b.t+=d/.38;if(b.t>=1){const o=T.find(o=>o.m<=0&&Math.hypot(o.x-b.a,o.y-b.c)<43);b=null;if(!o)return;o.m=1.6;if(o.n==META[k]){k++;SON.fx(k==4?'gana':'casi');av=k==4?'¡Premio!':`¡${o.n}! Llevas ${k}`;tav=1.4;if(k==4)gana()}else{k=0;SON.fx('mal');av=`El ${o.n} no tocaba. De nuevo.`;tav=2;pierde()}}}},
 pinta(){x.fillStyle='#17254e';x.fillRect(0,0,720,540);for(let i=0;i<12;i++){x.fillStyle=i%2?'#1c2d5e':'#192852';x.fillRect(i*60,90,60,340)}for(let i=0;i<9;i++){x.fillStyle=i%2?'#fff3e0':'#d8372f';x.beginPath();x.moveTo(i*80,0);x.lineTo(i*80+80,0);x.lineTo(i*80+80,62);x.arc(i*80+40,62,40,0,Math.PI);x.closePath();x.fill();x.strokeStyle=TI;x.lineWidth=3;x.stroke()}
  for(let f=0;f<3;f++){x.fillStyle='#7a4a22';x.fillRect(0,196+f*105,720,10)}for(const o of T){if(o.m>0&&o.m<1.3)continue;x.globalAlpha=o.m>0?.4:1;x.fillStyle=o.c;x.strokeStyle=TI;x.lineWidth=4;x.beginPath();x.arc(o.x,o.y,38,0,7);x.fill();x.stroke();x.fillStyle='#fff3d6';x.beginPath();x.arc(o.x,o.y,25,0,7);x.fill();x.fillStyle=TI;x.font='30px "Bagel Fat One",sans-serif';x.textAlign='center';x.fillText(o.n,o.x,o.y+11);x.globalAlpha=1}
  x.fillStyle='#d8372f';x.fillRect(0,440,720,100);for(let i=0;i<9;i+=2){x.fillStyle='#fff3e0';x.fillRect(i*80,456,80,84)}x.fillStyle='#9a5f2c';x.fillRect(0,432,720,24);if(b){const t=b.t,h=Math.sin(t*Math.PI)*60;bola(x,360+(b.a-360)*t,470+(b.c-470)*t-h,30-13*t,t*9)}else bola(x,360,470,28);
  for(let i=0;i<4;i++){x.fillStyle=i<k?'#f4b62e':'#ffffffaa';x.strokeStyle=TI;x.lineWidth=3;x.beginPath();x.arc(255+i*70,515,14,0,7);x.fill();x.stroke()}if(tav>0)letrero(x,av,265,44)}}});

/* timón: pasar cada boya por el lado correcto */
MOD.timon=(el,pid)=>lienzo(el,pid,'Mueve el barco hacia los lados. Pasa cada boya por el lado que manda la carta de navegación.',({x,cv,pos,nivel,pierde,gana,man})=>{let bv,ob,bx,bvx,fin,av,ta,vel,esp,on=false;
 const B=[[4,0,360],[7,0,430],[2,0,300],[9,1,400],[6,1,340],[5,0,420],[8,0,310],[3,1,380]].map(([n,c,a])=>({n,c,x:a,der:(n%2==0)!=!!c}));let niv=nivel;
 const reset=()=>{vel=115-niv*8;bv=B.map((b,i)=>({...b,y:-250-i*330,p:0}));bx=360;ob=360;fin=0;esp=1.4};reset();av='';ta=0;
 cv.style.touchAction='none';const mv=e=>{ob=Math.max(50,Math.min(670,pos(e)[0]))};cv.onpointerdown=e=>{on=true;cv.setPointerCapture?.(e.pointerId);mv(e)};cv.onpointermove=e=>on&&mv(e);cv.onpointerup=()=>on=false;
 man.innerHTML='<span>Arrastra el barco con el dedo o el ratón.</span>';
 const mal=t=>{av=t;ta=2;SON.fx('mal');pierde();niv=Math.min(6,niv+1);reset()};
 return{B:()=>bv,guia(v){ob=v},x:()=>bx,paso(d){ta-=d;if(esp>0){esp-=d;return}bx+=Math.max(-330*d,Math.min(330*d,ob-bx));for(const b of bv){b.y+=vel*d;if(!b.p&&Math.abs(b.y-430)<46&&Math.abs(b.x-bx)<46)return mal('¡Pum! Chocamos con la boya');if(!b.p&&b.y>470){b.p=1;if((bx>b.x)!=b.der)return mal(`La boya ${b.n} era por el otro lado`);SON.fx('casi')}}if(bv.every(b=>b.p)&&!fin){fin=1;av='¡Tierra a la vista!';ta=5;SON.fx('gana');gana()}},
 pinta(){const t=performance.now()/1000;x.fillStyle='#1f9fb5';x.fillRect(0,0,720,540);x.strokeStyle='#7fd8de';x.lineWidth=4;for(let i=0;i<26;i++){const a=(i*137)%720,y=((i*89+(esp>0?0:t*vel))%600)-30;x.beginPath();x.arc(a,y,16,3.5,5.9);x.arc(a+28,y,16,3.5,5.9);x.stroke()}
  for(const b of bv){if(b.y<-60||b.y>600)continue;x.fillStyle='#0f7f95';x.beginPath();x.ellipse(b.x,b.y+30,44,13,0,0,7);x.fill();x.fillStyle=b.p?'#58b368':'#e2483d';x.strokeStyle=TI;x.lineWidth=4;x.beginPath();x.moveTo(b.x-36,b.y+30);x.lineTo(b.x-24,b.y-34);x.lineTo(b.x+24,b.y-34);x.lineTo(b.x+36,b.y+30);x.closePath();x.fill();x.stroke();x.fillStyle='#fff3d6';x.beginPath();x.arc(b.x,b.y-2,22,0,7);x.fill();x.stroke();x.fillStyle=TI;x.font='32px "Bagel Fat One",sans-serif';x.textAlign='center';x.fillText(b.n,b.x,b.y+9);
   if(b.c){x.fillStyle='#fff';x.lineWidth=3;x.beginPath();x.arc(b.x,b.y-54,17,0,7);x.fill();x.stroke();x.fillRect(b.x-9,b.y-44,18,13);x.strokeRect(b.x-9,b.y-44,18,13);x.fillStyle=TI;x.beginPath();x.arc(b.x-6,b.y-55,4.5,0,7);x.arc(b.x+6,b.y-55,4.5,0,7);x.fill()}}
  x.save();x.translate(bx,440);x.rotate(Math.max(-.3,Math.min(.3,(ob-bx)*.006)));x.fillStyle='#ffffff66';x.beginPath();x.ellipse(0,52,26,20,0,0,7);x.fill();x.fillStyle='#9a5f2c';x.strokeStyle=TI;x.lineWidth=4;x.beginPath();x.moveTo(0,-56);x.quadraticCurveTo(36,-16,28,46);x.lineTo(-28,46);x.quadraticCurveTo(-36,-16,0,-56);x.fill();x.stroke();x.fillStyle='#d99a55';x.beginPath();x.ellipse(0,8,17,32,0,0,7);x.fill();x.fillStyle='#fff3d6';x.beginPath();x.moveTo(-34,-6);x.quadraticCurveTo(0,-30,34,-6);x.lineTo(30,8);x.quadraticCurveTo(0,-14,-30,8);x.closePath();x.fill();x.stroke();x.restore();if(ta>0)letrero(x,av,250,38);else if(esp>0)letrero(x,'¿Listos?',250,48);letrero(x,`${bv.filter(b=>b.p).length} de 8`,42,28)}}});

/* cohete: aterrizaje suave */
MOD.cohete=(el,pid)=>lienzo(el,pid,'Aterriza sobre el tapete, despacito. “Motor” frena la caída.',({x,cv,nivel,pierde,gana,man})=>{const F=img('salta');let n=nivel,s,av='',ta=0,fin=0,esp;const c={i:0,m:0,d:0};
 const reset=()=>{const k=Math.random()<.5?-1:1;s={x:360-k*230,y:60,vx:k*50,vy:10,g:0};esp=1.2;av2()};let pad;const av2=()=>{pad={x:430-(n%2)*150,w:62+n*9}};reset();
 man.innerHTML='<button data-c="i" aria-label="Izquierda">◀</button><button data-c="m" class="grande">Motor</button><button data-c="d" aria-label="Derecha">▶</button>';
 man.querySelectorAll('button').forEach(b=>{const k=b.dataset.c;b.style.touchAction='none';b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);c[k]=1};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>c[k]=0;b.oncontextmenu=e=>e.preventDefault()});
 const kd=v=>e=>{const k={ArrowLeft:'i',ArrowRight:'d',ArrowUp:'m',' ':'m'}[e.key];if(!k)return;if(!man.isConnected){removeEventListener('keydown',D);removeEventListener('keyup',U);return}e.preventDefault();c[k]=v},D=kd(1),U=kd(0);addEventListener('keydown',D);addEventListener('keyup',U);
 const mal=t=>{av=t;ta=2.2;SON.fx('mal');pierde();n=Math.min(6,n+1);reset()};
 return{s:()=>s,pad:()=>pad,c,paso(d){ta-=d;if(fin)return;if(esp>0){esp-=d;return}s.vy+=(62-n*4)*d;if(c.m)s.vy-=165*d;s.vx+=(c.d-c.i)*95*d;s.vx*=1-.12*d;s.x+=s.vx*d;s.y+=s.vy*d;s.g+=((c.d-c.i)*.22-s.g)*4*d;if(s.y<20){s.y=20;s.vy=Math.max(0,s.vy)}if(s.x<30||s.x>690){s.vx*=-.5;s.x=Math.max(30,Math.min(690,s.x))}
  if(s.y>=430){if(Math.abs(s.x-pad.x)>pad.w)return mal('Fuera del tapete');if(s.vy>62+n*5)return mal('Muy rápido: ¡más despacio!');if(Math.abs(s.vx)>48+n*5)return mal('Muy de lado: derechito');fin=1;s.y=430;s.g=0;av='¡Aterrizaje perfecto!';ta=9;SON.fx('gana');gana()}},
 pinta(){const h=x.createLinearGradient(0,0,0,540);h.addColorStop(0,'#141a4e');h.addColorStop(.7,'#6b4fa0');h.addColorStop(1,'#f29a76');x.fillStyle=h;x.fillRect(0,0,720,540);x.fillStyle='#ffe9a3';for(let i=0;i<40;i++)x.fillRect((i*173)%720,(i*97)%330,i%3?3:5,i%3?3:5);x.fillStyle='#3f8a48';x.beginPath();x.moveTo(0,540);x.lineTo(0,478);x.quadraticCurveTo(360,452,720,478);x.lineTo(720,540);x.fill();x.fillStyle=COL.rojo;x.strokeStyle=TI;x.lineWidth=4;x.beginPath();x.ellipse(pad.x,478,pad.w,15,0,0,7);x.fill();x.stroke();x.fillStyle='#ffd772';x.beginPath();x.ellipse(pad.x,478,pad.w*.55,8,0,0,7);x.fill();
  x.save();x.translate(s.x,s.y);x.rotate(s.g);if(c.m&&!fin&&esp<=0){x.fillStyle='#ffb13d';x.beginPath();x.moveTo(-13,40);x.lineTo(0,70+Math.random()*22);x.lineTo(13,40);x.fill()}x.fillStyle=COL.rojo;x.strokeStyle=TI;x.lineWidth=4;for(const k of[-1,1]){x.beginPath();x.moveTo(k*22,8);x.lineTo(k*40,44);x.lineTo(k*20,36);x.closePath();x.fill();x.stroke()}x.fillStyle='#fff3d6';x.beginPath();x.moveTo(-24,-22);x.lineTo(24,-22);x.quadraticCurveTo(30,10,18,40);x.lineTo(-18,40);x.quadraticCurveTo(-30,10,-24,-22);x.fill();x.stroke();x.fillStyle=COL.rojo;x.beginPath();x.moveTo(-34,-18);x.lineTo(0,-56);x.lineTo(34,-18);x.closePath();x.fill();x.stroke();x.fillStyle='#24324f';x.beginPath();x.arc(0,4,15,0,7);x.fill();if(F.complete&&F.naturalWidth){x.save();x.clip();x.drawImage(F,F.naturalWidth*.28,0,F.naturalWidth*.6,F.naturalWidth*.6,-16,-12,32,32);x.restore()}x.stroke();x.restore();
  const ok=s.vy<=62+n*5;x.fillStyle='#0008';x.fillRect(14,14,150,40);x.fillStyle=ok?'#8df0a0':'#ff9d8a';x.font='22px "Bagel Fat One",sans-serif';x.textAlign='left';x.fillText(ok?'Velocidad: bien':'¡Muy rápido!',24,42);if(ta>0)letrero(x,av,220,38);else if(esp>0)letrero(x,'¿Listos?',220,48)}}});
