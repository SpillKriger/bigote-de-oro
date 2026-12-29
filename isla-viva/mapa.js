// Los mapas. base: caja roja, 19 losetas. base6: con la ampliación de 5 y 6, 30. base8: dos cajas rojas, 37 (propuesta propia, no hay caja oficial).
// nav: las dos cajas completas, 49. nav6: con las dos ampliaciones, 63 casillas y todas las losetas de tierra.
// Cada casilla es [columna, media altura], con losetas de lado plano arriba. Vecinas: misma columna a 2, o columna de al lado a 1.
const FORMAS=["0011111011111110111111001111000000001101100110110","0001100001101011000111111001111110001111011111011","0011110011111110111111101111000000000011011011011","0110111011011110000001011110001111100111110011110","0000111110111011000000001111010111111101111100111","0011101101101110000111011101001111000111110011110","0011010011011000000111111000111110111111011111001","1101111100110000000001111000111110101111011111011"];
const FORMAS6=["100101111011011111011011111001011111110011110000101111011011111", "101111111100000000001111011111111000111111011111111100111111011", "101100111111100011111101101111110110001111000110111011110111011", "011100111010011111101011111100011011001101111110001111111101111", "011011111000011111010101111101010111110100111100101111111011111", "101011110101011111001011111100001111101101111101101110111001111", "011101011000001011111110010111111100111111101101111001111111011", "110011111111011001111100010111101101111110100111011001011111011"];
const DIR={N:[0,-2],NE:[1,-1],SE:[1,1],S:[0,2],SO:[-1,1],NO:[-1,-1]};
const veces=(o,l=[])=>{for(const k in o)for(let i=0;i<o[k];i++)l.push(k);return l};
const lejos=([c,h],[d,k])=>{const q=c-d,r=(h-c-k+d)/2;return(Math.abs(q)+Math.abs(r)+Math.abs(q+r))/2};
const azar=n=>{const m=Math.floor(2**32/n)*n,b=new Uint32Array(1);do crypto.getRandomValues(b);while(b[0]>=m);return b[0]%n};
const baraja=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=azar(i+1);[l[i],l[j]]=[l[j],l[i]]}return l};
const cols=(l,q)=>{const H=Math.max(...l),r=[];l.forEach((n,c)=>{for(let k=0;k<n;k++)if(!q||c!=3||(k&&k<n-1))r.push([c,H-n+2*k])});return r};
const CEL={base:(()=>{const h=[];for(let r=-2;r<=2;r++)for(let q=-2;q<=2;q++)if(Math.abs(q+r)<=2)h.push([r+2,4-2*q-r]);return h})(),
 base6:cols([3,4,5,6,5,4,3]),base8:cols([4,5,6,7,6,5,4]),nav:cols([6,7,8,9,8,7,6],1),nav6:cols([8,9,10,11,10,9,8],1)};
const esNav=t=>t[0]=='n',tipoMapa=(nav,n)=>nav?n>4?'nav6':'nav':n>6?'base8':n>4?'base6':'base';
// Piezas de cada versión, contadas en las cajas y los reglamentos.
const PIEZAS={base:{t:{bosque:4,campo:4,pasto:4,colina:3,monte:3,desierto:1},n:[2,3,3,4,4,5,5,6,6,8,8,9,9,10,10,11,11,12],ptos:9},
 nav:{t:{mar:19,bosque:5,campo:5,pasto:5,colina:5,monte:5,oro:2,desierto:3},n:[2,2,3,3,3,4,4,4,5,5,5,6,6,6,8,8,8,9,9,9,10,10,10,11,11,11,12],ptos:9},
 base6:{t:{bosque:6,campo:6,pasto:6,colina:5,monte:5,desierto:2},n:[2,2,3,3,3,4,4,4,5,5,5,6,6,6,8,8,8,9,9,9,10,10,10,11,11,11,12,12],ptos:11},
 base8:{t:{bosque:8,campo:8,pasto:8,colina:6,monte:6,desierto:1},n:[2,2,3,3,3,3,4,4,4,4,5,5,5,5,6,6,6,6,8,8,8,8,9,9,9,9,10,10,10,10,11,11,11,11,12,12],ptos:12},
 nav6:{t:{mar:19,bosque:7,campo:7,pasto:7,colina:7,monte:7,oro:4,desierto:5},n:[2,2,2,3,3,3,3,4,4,4,4,4,5,5,5,5,6,6,6,6,8,8,8,8,9,9,9,9,10,10,10,10,11,11,11,11,12,12,12],ptos:11}};
const MARCO={nav:[[3,0],[3,16]],nav6:[[3,0],[3,20]]};
const VEC={};for(const k in CEL)VEC[k]=CEL[k].map(a=>CEL[k].map((b,j)=>lejos(a,b)==1?j:-1).filter(j=>j>=0));
const PTOS=[[1,1,'N'],[3,1,'N'],[0,2,'NO'],[4,2,'NE'],[0,4,'SO'],[4,4,'SE'],[1,7,'SO'],[3,7,'SE'],[2,8,'S']];
const puntitos=n=>n?6-Math.abs(7-n):0,ROJO=n=>n==6||n==8,dist=(m,a,b)=>lejos(CEL[m.tipo][a],CEL[m.tipo][b]);
function islas(tipo,tierra){const v=new Set,o=[];tierra.forEach((x,i)=>{if(!x||v.has(i))return;const l=[],q=[i];v.add(i);while(q.length){const a=q.pop();l.push(a);for(const b of VEC[tipo][a])if(tierra[b]&&!v.has(b)){v.add(b);q.push(b)}}o.push(l)});return o.sort((a,b)=>b.length-a.length)}
// Reparte losetas y números y va intercambiando pares hasta que el mapa quede parejo.
function nuevoMapa(tipo){
 const cel=CEL[tipo],vec=VEC[tipo],N=cel.length,P=PIEZAS[tipo];let tierra;
 if(!esNav(tipo))tierra=cel.map(()=>1);else{const F=tipo=='nav6'?FORMAS6:FORMAS,Y=tipo=='nav6'?20:16,f=F[azar(F.length)],x=azar(2),y=azar(2);tierra=cel.map(([c,h])=>+f[cel.findIndex(p=>p[0]==(x?6-c:c)&&p[1]==(y?Y-h:h))])}
 const is=islas(tipo,tierra),de=Array(N).fill(-1);is.forEach((l,k)=>l.forEach(i=>de[i]=k));
 const ids=is.flat(),m=cel.map(()=>({t:'mar',n:0}));
 const lt={...P.t};delete lt.mar;let t=baraja(veces(lt)),n=baraja(P.n);const pon=()=>{let k=0;ids.forEach((i,a)=>{const x=t[a];m[i]={t:x,n:x=='desierto'?0:n[k++]}})};
 const prom=P.n.reduce((s,x)=>s+puntitos(x),0)/P.n.length;
 const mal=()=>{let e=0;const G={},D=[],S={};
  for(const i of ids){const a=m[i];if(a.t!='oro'&&a.t!='desierto'){(S[a.t]??=[]).push(puntitos(a.n))}
   if(a.t=='oro'){if(de[i]==0)e+=40;if(G[de[i]])e+=25;G[de[i]]=1;if(puntitos(a.n)>4)e+=6}
   if(a.t=='desierto')D.push(i);let ig=0;
   for(const j of vec[i]){if(!tierra[j])continue;const b=m[j];if(b.t==a.t)ig++;if(j<i)continue;if(ROJO(a.n)&&ROJO(b.n))e+=30;if(a.n&&a.n==b.n)e+=6}
   if(ig>1)e+=4;else if(ig)e+=.7;if(a.t=='desierto'&&ig)e+=15}
  for(const k in S)e+=Math.abs(S[k].reduce((x,y)=>x+y,0)/S[k].length-prom)*2.5;
  if(esNav(tipo)){const g=tipo=='nav6';e+=Math.abs(D.filter(i=>de[i]==0).length-(g?3:2))*12;
   const C={};let s=0;for(const i of is[0]){C[m[i].t]=(C[m[i].t]||0)+1;s+=puntitos(m[i].n)}for(const r of['bosque','campo','pasto','colina','monte'])e+=Math.max(0,(g?3:2)-(C[r]||0))*10+Math.max(0,(C[r]||0)-(g?6:4))*8;
   e+=Math.max(0,s*-1+is[0].length*3)*.5;
   is.slice(1).forEach(l=>{if(!l.some(i=>puntitos(m[i].n)>3))e+=3})}
  return e};
 let mejor=null,nota=1e9;
 for(let v=0;v<4&&nota>4;v++){t=baraja(t);n=baraja(n);pon();let e=mal();
  for(let s=0,T=5;s<(N>40?2600:N>25?3400:2600);s++,T*=.9975){const l=azar(2)?t:n,a=azar(l.length),b=azar(l.length);if(l[a]==l[b])continue;[l[a],l[b]]=[l[b],l[a]];pon();const x=mal();if(x<=e||Math.random()<Math.exp((e-x)/T))e=x;else{[l[a],l[b]]=[l[b],l[a]]}if(e<nota){nota=e;mejor=[[...t],[...n]]}}}
 [t,n]=mejor;pon();
 const M={tipo,h:m.map(x=>({...x})),isla:de};M.p=ponPuertos(M);return M}
const P32=(a,b)=>[...Array(a).fill('3:1'),...['madera','ladrillo','lana','trigo','mineral','lana'].slice(0,b)];
const PTO=['madera','ladrillo','lana','trigo','mineral'];
function ponPuertos(M){let l;
 if(M.tipo=='base')l=PTOS.map(([c,h,d])=>({i:CEL.base.findIndex(x=>x[0]==c&&x[1]==h),d}));
 else{// orillas de la isla grande que dan al mar abierto, lo más repartidas posible
  const cel=CEL[M.tipo],op=[],NP=PIEZAS[M.tipo].ptos;cel.forEach((a,i)=>{if(M.isla[i])return;for(const d in DIR){const b=[a[0]+DIR[d][0],a[1]+DIR[d][1]],j=cel.findIndex(x=>x[0]==b[0]&&x[1]==b[1]);if(j>=0&&M.h[j].t!='mar')continue;const A=XY(a,0),B=XY(b,0);op.push({i,d,x:A[0]+(B[0]-A[0])*.79,y:A[1]+(B[1]-A[1])*.79,q:[(A[0]+B[0])/2,(A[1]+B[1])/2]})}});
  let mb=-1;for(let v=0;v<60;v++){const s=[op[azar(op.length)]];while(s.length<NP){let g=null,gd=-1;for(const o of op){const e=Math.min(...s.map(p=>Math.min(Math.hypot(p.x-o.x,p.y-o.y),Math.hypot(p.q[0]-o.q[0],p.q[1]-o.q[1]))));if(e>gd){gd=e;g=o}}s.push(g);s.min=Math.min(s.min??99,gd)}if(s.min>mb){mb=s.min;l=s}}
  l=l.map(({i,d})=>({i,d}))}
 let mejor,nota=99;for(let k=0;k<40&&nota;k++){const p=baraja(l.length>9?P32(l.length-6,6):P32(4,5)),mal=p.filter((r,k)=>{const h=M.h[l[k].i];return TER[h.t][0]==r&&puntitos(h.n)>2}).length;if(mal<nota){nota=mal;mejor=p}}
 return l.map((q,k)=>({...q,r:mejor[k]}))}

/* ---------- dibujo ---------- */
// giro 1: mapa acostado, lados con punta arriba. giro 0: parado, como el reglamento de Navegantes.
const LADO=46,PASO=LADO+1.2,XY=([c,h],w)=>{const x=c*PASO*1.5,y=h*PASO*.866;return w?[-y,x]:[x,y]};
const VERT=(s,w)=>[0,1,2,3,4,5].map(i=>{const a=Math.PI/3*i-(w?Math.PI/2:0);return[s*Math.cos(a),s*Math.sin(a)]}),P6=(s,w)=>VERT(s,w).map(p=>p.map(x=>x.toFixed(1)).join()).join(' ');
const casco=l=>{l=[...l].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const v=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),m=q=>{const r=[];for(const p of q){while(r.length>1&&v(r.at(-2),r.at(-1),p)<=.01)r.pop();r.push(p)}r.pop();return r};return[...m(l),...m([...l].reverse())]};
const ICO={madera:'<path d="M0-11l8 11H-8z"/><path d="M-1.8 0h3.6v5h-3.6z"/>',ladrillo:'<path d="M-9-7H-.8v5H-9zM.8-7H9v5H.8zM-5-.4h10v5H-5z"/>',lana:'<path d="M-9-2a4 4 0 0 1 4-5 5 5 0 0 1 9 0 4 4 0 0 1 3 7h-2v4H3V1h-6v3h-2V1a5 5 0 0 1-4-3z"/>',trigo:'<path d="M-1 6v-14h2V6zM-1.5-2l-5-4 .5-3 4.5 3.5zM1.5-2l5-4-.5-3L1.5-5.5zM-1.5 3l-5-4 .5-3L-1.5-.5zM1.5 3l5-4-.5-3L1.5-.5z"/>',mineral:'<path d="M-9 4l3-9 6-3 5 2 4 6-3 5z"/><path d="M-6-5L0-1l5-5M0-1v6" stroke="#0005" fill="none"/>'};
const TIN={madera:'#1f5a35',ladrillo:'#9d3f22',lana:'#5b8a26',trigo:'#a8740c',mineral:'#545f6b','3:1':'#4b3420'};
function dibujaMapa(m,o={}){
 const w=o.giro??1,cel=CEL[m.tipo],T=p=>XY(p,w).map(x=>x.toFixed(1)).join(' '),tr=p=>`translate(${T(p)})`;
 const nav=esNav(m.tipo),MR=MARCO[m.tipo]||[],cs=nav?casco([...cel,...MR].flatMap(p=>{const[x,y]=XY(p,w);return VERT(LADO+33,w).map(v=>[x+v[0],y+v[1]])})):m.tipo=='base'?VERT(274,!w).map(([x,y])=>{const c=XY([2,4],w);return[x+c[0],y+c[1]]}):(()=>{const L=Math.max(...cel.map(p=>p[0])),H=Math.max(...cel.map(p=>p[1])),o=XY([L/2,H/2],w),d=casco(cel.flatMap(p=>Object.values(DIR).map(v=>XY([p[0]+v[0],p[1]+v[1]],w))));return d.map(([x,y])=>{const a=x-o[0],b=y-o[1],r=Math.hypot(a,b);return[o[0]+a*(r+30)/r,o[1]+b*(r+30)/r]})})(),xs=cs.map(p=>p[0]),ys=cs.map(p=>p[1]),x0=Math.min(...xs)-9,y0=Math.min(...ys)-9,an=Math.max(...xs)-x0+9,al=Math.max(...ys)-y0+9,pol='M'+cs.map(p=>p.map(x=>x.toFixed(1)).join()).join('L')+'z';
 const loseta=(h,i)=>`<image href="img/t-${h.t}-${w}.webp" x="${-LADO-1.4}" y="${-LADO-1.4}" width="${2*LADO+2.8}" height="${2*LADO+2.8}"/>`;
 const puerto=q=>{const a=cel[q.i],d=DIR[q.d],A=XY(a,w),B=XY([a[0]+d[0],a[1]+d[1]],w),u=[(B[0]-A[0])/2,(B[1]-A[1])/2],L=Math.hypot(...u),e=[u[0]/L,u[1]/L],M=[A[0]+u[0],A[1]+u[1]],C=[M[0]+e[0]*24,M[1]+e[1]*24],n=[-e[1]*LADO/2,e[0]*LADO/2];
  return`<g><title>Puerto ${q.r=='3:1'?'3:1':'2:1 de '+q.r}</title>${[1,-1].map(s=>`<path d="M${C}L${M[0]+n[0]*s} ${M[1]+n[1]*s}" stroke="#2c1a0d" stroke-width="7.5" stroke-linecap="round"/><path d="M${C}L${M[0]+n[0]*s} ${M[1]+n[1]*s}" stroke="#b98b52" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="3.5 1.5"/>`).join('')}<g transform="translate(${C})"><circle r="17.5" fill="#e9d6a6" stroke="#5a3a1a" stroke-width="2.5"/>${q.r=='3:1'?'<text class="pto" y="5">3:1</text>':`<circle r="17.5" fill="${TIN[q.r]}" stroke="#e9d6a6" stroke-width="2.5"/><g transform="translate(0 -4) scale(.9)" fill="#fff6dd">${ICO[q.r]}</g><text class="pto mini" y="12.5">2:1</text>`}</g></g>`};
 const lista=m.h.map((h,i)=>({h,i}));
 return`<svg class="mapa-svg" data-giro="${w}" viewBox="${x0.toFixed(0)} ${y0.toFixed(0)} ${an.toFixed(0)} ${al.toFixed(0)}" role="img" aria-label="Mapa con ${lista.filter(x=>x.h.t!='mar').length} losetas de tierra${nav?' y 19 de mar':''}">
 <defs><pattern id="agua${o.id||''}" width="360" height="360" patternUnits="userSpaceOnUse"><image href="img/agua.webp" width="360" height="360"/></pattern></defs>
 <g class="c-marco"><path d="${pol}" fill="#3a2614" stroke="#3a2614" stroke-width="14" stroke-linejoin="round"/><path d="${pol}" fill="url(#agua${o.id||''})" stroke="#c79a4e" stroke-width="3" stroke-linejoin="round"/>${nav?MR.map((p,i)=>`<g transform="${tr(p)}"><polygon points="${P6(LADO-1,w)}" fill="none" stroke="#c79a4e88" stroke-width="1.5" stroke-dasharray="4 5"/>${i?'<g class="pirata"><title>Aquí empieza el pirata</title><circle r="19" fill="#0b0d0f" stroke="#c79a4e" stroke-width="2"/><path d="M-9-3a9 9 0 0 1 18 0q0 5-4 6v5H-5V3q-4-1-4-6z" fill="#efe6cf"/><circle cx="-3.5" cy="-3" r="2.300"/><circle cx="3.5" cy="-3" r="2.300"/></g>':''}</g>`).join(''):''}</g>
 <g class="c-mar">${lista.filter(x=>x.h.t=='mar').map(({h,i})=>`<g transform="${tr(cel[i])}">${loseta(h)}</g>`).join('')}</g>
 <g class="c-tierra">${lista.filter(x=>x.h.t!='mar').map(({h,i})=>`<g class="lo" data-l="${i}" transform="${tr(cel[i])}">${loseta(h)}<polygon class="velo" points="${P6(LADO-1,w)}"/><polygon class="aro" points="${P6(LADO-3,w)}"/></g>`).join('')}</g>
 <g class="c-puertos">${m.p.map(puerto).join('')}</g>
 <g class="c-num">${lista.filter(x=>x.h.n).map(({h,i})=>{const c=ROJO(h.n)?'#b3201a':'#2a1c10',a=puntitos(h.n);return`<g class="fi" data-f="${i}" transform="${tr(cel[i])}"><circle r="18" cy="1.5" fill="#0006"/><circle r="17.5" fill="#f3e6c4" stroke="#8a6a3c" stroke-width="1.2"/><text class="num" y="5.5" fill="${c}">${h.n}</text><g fill="${c}">${Array.from({length:a},(_,k)=>`<circle cx="${(k-(a-1)/2)*4.2}" cy="11.5" r="1.5"/>`).join('')}</g></g>`}).join('')}</g>
 <g class="c-hoyos"></g><g class="c-bestia"></g>
 <g class="c-toques">${lista.filter(x=>x.h.t!='mar').map(({h,i})=>`<polygon class="pica" data-a="cava" data-v="${i}" transform="${tr(cel[i])}" points="${P6(LADO,w)}" tabindex="-1" role="button" aria-label="Excavar ${TER[h.t][1]} ${h.n||''}"/>`).join('')}</g></svg>`}
