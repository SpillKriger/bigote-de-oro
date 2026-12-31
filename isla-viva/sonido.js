// Música y efectos producidos para este juego. Los archivos están en audio/.
const SON=(()=>{
const LAZO={base:[0,69.4],nav:[24.1,64.1],batalla:[6.98,39.98],victoria:null};
const TOMA={dados:[0.05,1.473],dados2:[1.643,1.407],cuerno:[3.17,3.071],campana:[6.3611,2.412],dragon:[8.8936,3.204],kraken:[12.2171,2.877],espada:[15.2137,0.586],espada2:[15.9194,0.62],canon:[16.6595,2.308],canon2:[19.0877,1.564],monedas:[20.7719,0.767],cofre:[21.6593,2.694],pala:[24.4729,0.386],revela:[24.9792,2.144],papel:[27.2429,0.688],toque:[28.0505,0.18],muerte:[28.3504,3.93],tambores:[32.4,3.253],trueno:[35.7733,2.14]};
let c=null,mu,duck,fxg,cual=null,puesta=null,fuente=null,nivel=2,callada=false,efx=null,avisa=()=>{};
const pide=new Map(),trae=n=>{if(!pide.has(n))pide.set(n,(async()=>{for(let i=0;;i++)try{const r=await fetch('audio/'+n+'.mp3');if(!r.ok)throw r.status;const x=await r.arrayBuffer();return await new Promise((a,b)=>c.decodeAudioData(x,a,b))}catch(e){if(i>3){pide.delete(n);throw e}await new Promise(s=>setTimeout(s,600*2**i))}})());return pide.get(n)};
const viva=()=>c?.state=='running';
const vol=()=>{if(c)mu.gain.setTargetAtTime(nivel==2&&!callada?.5:0,c.currentTime,.25)};
async function toca(){if(!c||!cual||nivel<2||puesta==cual)return;const k=cual;puesta=k;
 if(fuente){const f=fuente;fuente=null;f.g.gain.setTargetAtTime(0,c.currentTime,.5);f.s.stop(c.currentTime+3)}
 let b;try{b=await trae(k)}catch{if(puesta==k)puesta=null;return}if(cual!=k||puesta!=k)return;
 const s=c.createBufferSource(),g=c.createGain(),t=c.currentTime+.05;s.buffer=b;if(LAZO[k]){s.loop=true;[s.loopStart,s.loopEnd]=LAZO[k]}s.connect(g).connect(mu);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+(k=='victoria'?.02:.8));s.start(t);fuente={s,g}}
function despierta(){try{if(!c){c=new(window.AudioContext||window.webkitAudioContext)();const L=c.createDynamicsCompressor();L.threshold.value=-5;L.ratio.value=14;L.knee.value=4;L.attack.value=.002;L.release.value=.18;L.connect(c.destination);
  mu=c.createGain();mu.gain.value=0;duck=c.createGain();fxg=c.createGain();fxg.gain.value=.85;mu.connect(duck).connect(L);fxg.connect(L);trae('efectos').then(b=>efx=b).catch(()=>{});c.onstatechange=()=>{avisa();if(viva())toca()};vol();toca()}
 if(c.state!='running'&&!document.hidden)c.resume()?.catch?.(()=>{})}catch{}}
document.addEventListener('visibilitychange',()=>{if(!c)return;if(document.hidden)c.suspend();else c.resume()});
return{TOMA,LAZO,despierta,viva,avisar(f){avisa=f},
 pista(k){if(k!=cual){cual=k;toca()}else toca()},
 nivel(n){if(n==null)return nivel;nivel=n;vol();if(n==2)toca()},
 calla(v){callada=v;vol()},
 estado:()=>({cual,puesta,nivel,callada,efectos:!!efx,s:c?.state}),
 fx(n,o={}){if(!viva()||!nivel||!efx||!TOMA[n])return;const t=c.currentTime+.005+(o.en||0),s=c.createBufferSource(),g=c.createGain(),[a,d]=TOMA[n];s.buffer=efx;s.playbackRate.value=o.r||1;g.gain.value=o.v??1;s.connect(g).connect(fxg);s.start(t,a,d+.03);
  if(d<.8)return;const x=duck.gain;x.cancelScheduledValues(t);x.setTargetAtTime(.3,t,.03);x.setTargetAtTime(1,t+d*.75,.35)}}
})();
