// Movimiento: destellos, chispas, cortina entre niveles y entradas suaves. No guarda nada ni cambia las reglas.
const MOV=(()=>{
const calma=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const capa=()=>{let n=document.getElementById('mov');if(!n){n=document.createElement('div');n.id='mov';n.setAttribute('aria-hidden','true');document.body.append(n)}return n};
const pon=(cls,css,ms,html='')=>{const i=document.createElement('i');i.className=cls;i.style.cssText=css;i.innerHTML=html;capa().append(i);setTimeout(()=>i.remove(),ms);return i};
const st=document.createElement('style');st.textContent=`
#mov{position:fixed;inset:0;pointer-events:none;z-index:70;overflow:hidden}
#mov .destello{position:absolute;inset:0;background:radial-gradient(circle at 50% 55%,transparent 30%,var(--c) 130%);opacity:0;animation:mDestello .7s ease-out}
@keyframes mDestello{15%{opacity:var(--o)}to{opacity:0}}
#mov .chispa{position:absolute;width:.7rem;height:.7rem;margin:-.35rem;border-radius:50%;background:var(--c);animation:mChispa .75s cubic-bezier(.1,.7,.3,1) forwards}
#mov .chispa.e{border-radius:0;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);width:1.3rem;height:1.3rem;margin:-.65rem}
@keyframes mChispa{to{transform:translate(var(--x),var(--y)) scale(.2) rotate(140deg);opacity:0}}
#mov .aro{position:absolute;width:2rem;height:2rem;margin:-1rem;border-radius:50%;border:.3rem solid var(--c);animation:mAro .6s ease-out forwards}
@keyframes mAro{to{transform:scale(4.5);opacity:0}}
#mov .cortina{position:absolute;inset:0;display:grid;place-content:center;gap:.4rem;text-align:center;background:var(--mf);color:var(--mt);font-style:normal;animation:mCortina 2.1s cubic-bezier(.7,0,.2,1) forwards}
#mov .cortina small{font:900 clamp(1rem,2.6vw,1.9rem)/1.1 inherit;letter-spacing:.3em;text-transform:uppercase;opacity:.85;animation:mSube .5s .25s both}
#mov .cortina b{font:400 clamp(2.2rem,7vw,5.5rem)/1.05 var(--titulo,inherit);padding:0 1.5rem;color:var(--ma);animation:mSube .5s .38s both}
#mov .cortina u{display:block;height:.35rem;width:min(40vw,22rem);margin:.6rem auto 0;border-radius:1rem;background:var(--ma);transform-origin:left;animation:mRaya .9s .5s both}
@keyframes mCortina{0%{clip-path:inset(0 100% 0 0)}22%,74%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(0 0 0 100%)}}
@keyframes mSube{from{transform:translateY(1.2rem);opacity:0}}@keyframes mRaya{from{transform:scaleX(0)}}
button{transition:transform .08s,filter .12s}button:not(:disabled):active{transform:translateY(2px) scale(.97);filter:brightness(.94)}
@media(prefers-reduced-motion:reduce){#mov .cortina{animation-duration:1.4s}#mov .chispa,#mov .aro{display:none}}`;
document.head.append(st);
let px=innerWidth/2,py=innerHeight/2;addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY},true);
return{
 // color de fondo, de texto y de acento de la cortina; fuente de títulos
 tema(f,t,a,titulo){const s=capa().style;s.setProperty('--mf',f);s.setProperty('--mt',t);s.setProperty('--ma',a);s.setProperty('--titulo',titulo)},
 destello(c,o=.4){pon('destello',`--c:${c};--o:${o}`,750)},
 chispas(x,y,n=14,cs=['#ffd23f','#fff4dc','#ff9d2e']){if(calma())return;pon('aro',`left:${x}px;top:${y}px;--c:${cs[0]}`,650);for(let i=0;i<n;i++){const a=Math.PI*2*i/n+Math.random()*.5,r=50+Math.random()*90;pon('chispa'+(i%3?'':' e'),`left:${x}px;top:${y}px;--c:${cs[i%cs.length]};--x:${Math.cos(a)*r}px;--y:${Math.sin(a)*r}px;animation-delay:${Math.random()*.08}s`,900)}},
 aqui(n,cs){this.chispas(px,py,n,cs)},
 en(el,n,cs){const r=(typeof el=='string'?document.querySelector(el):el)?.getBoundingClientRect();if(r)this.chispas(r.left+r.width/2,r.top+r.height/2,n,cs)},
 cortina(chico,grande){pon('cortina','',2150,`<small>${chico}</small><b>${grande}</b><u></u>`)},
 entra(q,de='abajo'){if(calma())return;requestAnimationFrame(()=>document.querySelector(q)?.animate?.([{opacity:.2,transform:de=='abajo'?'translateY(14px)':'scale(.96)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.2,.8,.3,1)'}))},
 pulso(q){if(calma())return;requestAnimationFrame(()=>document.querySelector(q)?.animate?.([{transform:'scale(1)'},{transform:'scale(1.035)'},{transform:'scale(1)'}],{duration:380,easing:'ease-out'}))}}
})();
