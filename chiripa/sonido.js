// La música va por su propio camino y muy por debajo; voz y efectos pasan por un limitador suave.
// Música, efectos y voz de Chiripa (archivos en audio/). Solo suenan en la tele o en un aparato que juega solo.
const SON=(()=>{
const LAZO={navidad:[.491,58.676],tesoro:[7.666,40.21],pistas:[1.375,44.522],sintonia:[23.922,56.465],emojis:[12.487,56.794],final:[5.748,36.224]};
const TOMA={bien:[[.1,1.12],[2.648,1.01]],caja:[[10.184,1.16]],cofre:[[12.865,1.68],[14.72,1.58]],tic:[[19.88,.16]],clic:[[27.318,.21],[27.707,.2]],abre:[[28.09,.82],[29.094,.77]],empieza:[[30.039,1.45]],redoble:[[34.782,1.6]],nieve:[[37.499,.73],[38.407,.64]],casi:[[42.677,1.12]],misterio:[[43.979,1.76]],gana:[[45.919,6.36]]};
const MUSICA=.11;let c=null,mu,fxg,voz,baja,quiere=null,suena=null,fuente=null,on=false,mudo=false,hablando=null,vez={},avisa=()=>{};
const buf={},trae=n=>buf[n]??=(async()=>{for(let i=0;;i++)try{const r=await fetch('audio/'+n+'.mp3');if(!r.ok)throw r.status;const x=await r.arrayBuffer();return await new Promise((a,b)=>c.decodeAudioData(x,a,b))}catch(e){if(i>2){delete buf[n];throw e}await new Promise(s=>setTimeout(s,700*2**i))}})();
async function pon(){if(!c||!on||suena==quiere)return;const k=suena=quiere;if(fuente){fuente.g.gain.setTargetAtTime(0,c.currentTime,.3);fuente.s.stop(c.currentTime+1.5);fuente=null}if(!k)return;
 let b;try{b=await trae(k)}catch{if(suena==k)suena=null;return}if(suena!=k)return;const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;[s.loopStart,s.loopEnd]=LAZO[k];s.connect(g).connect(baja);g.gain.setValueAtTime(0,c.currentTime);g.gain.linearRampToValueAtTime(1,c.currentTime+.4);s.start();fuente={s,g}}
function una(b,t,a,d,out,v=1,r=1){const s=c.createBufferSource(),g=c.createGain();g.gain.value=v;s.buffer=b;s.playbackRate.value=r;s.connect(g).connect(out);s.start(t,a,d);return s}
return{
 despierta(){if(!on)return;try{if(!c){c=new(window.AudioContext||window.webkitAudioContext)();const f=c.createDynamicsCompressor();f.threshold.value=-8;f.knee.value=8;f.ratio.value=4;f.attack.value=.004;f.release.value=.2;f.connect(c.destination);mu=c.createGain();mu.gain.value=mudo?0:MUSICA;baja=c.createGain();baja.connect(mu).connect(c.destination);fxg=c.createGain();fxg.gain.value=.7;fxg.connect(f);voz=c.createGain();voz.gain.value=1.1;voz.connect(f);trae('efectos').catch(()=>{});trae('campanas').catch(()=>{});trae('error').catch(()=>{});c.onstatechange=()=>avisa();pon()}if(c.state!='running')c.resume()?.catch?.(()=>{})}catch{}},
 activo(v){on=v;if(!v&&c)c.suspend();else if(v&&c)c.resume()},
 listo:()=>!on||c?.state=='running',avisar(f){avisa=f},
 musica(k){quiere=k;pon()},silencio(v){mudo=v;if(c)mu.gain.setTargetAtTime(v?0:MUSICA,c.currentTime,.1)},mudo:()=>mudo,
 async fx(n,r=1){if(!on||!c||c.state!='running')return;try{if(n=='mal'){una(await trae('error'),c.currentTime,0,1.4,fxg,.5);return}const b=await trae('efectos'),l=TOMA[n],[a,d]=l[vez[n]=((vez[n]??-1)+1)%l.length];una(b,c.currentTime,a,d+.02,fxg,n=='tic'?.6:.9,r)}catch{}},
 async campana(i,local){if(local&&!on){on=true;this.despierta();on=false}if(!c)return;try{const b=await trae('campanas');una(b,c.currentTime,i*2.4,2.38,fxg,.9)}catch{}},
 async tonada(l){if(!on||!c)return;try{const b=await trae('campanas'),t=c.currentTime+.4,r=[0,1,2,4,5,6,8,9,10,11.5,12];l.forEach((n,i)=>una(b,t+r[i]*.27,n*2.4,2.38,fxg,.8))}catch{}},
 atenua(v){if(c)baja.gain.setTargetAtTime(v,c.currentTime,.2)},
 async habla(n,alFin){if(!on||!c)return;try{const b=await trae(n);if(hablando){hablando.onended=null;hablando.stop()}baja.gain.setTargetAtTime(.3,c.currentTime,.12);const s=hablando=una(b,c.currentTime+.1,0,b.duration,voz);s.onended=()=>{if(hablando==s){hablando=null;baja.gain.setTargetAtTime(1,c.currentTime,.5)}alFin?.()}}catch{}},
 calla(){if(hablando){hablando.onended=null;try{hablando.stop()}catch{}hablando=null;baja?.gain.setTargetAtTime(1,c.currentTime,.3)}},
 hablando:()=>!!hablando,precarga(l){if(on&&c)l.forEach(n=>trae(n).catch(()=>{}))}}
})();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)SON.despierta()});
