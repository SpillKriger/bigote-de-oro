// Música, efectos y la voz de Bella (archivos en audio/).
// "lleno": este aparato lleva música y voz (tele o quien juega solo). Los demás solo suenan en los acertijos de oído.
const SON=(()=>{
const LAZO={mus1:[.3,112.8],mus2:[.3,108.3]};
const TOMA={caja:[[10.184,1.16]],cofre:[[12.865,1.68],[14.72,1.58]],tic:[[19.88,.16]],clic:[[27.318,.21],[27.707,.2]],abre:[[28.09,.82],[29.094,.77]],casi:[[42.677,1.12]],gana:[[45.919,6.36]]};
const VOL={musica:.42,tic:.35,clic:.4,caja:.55,cofre:.6,abre:.55,casi:.5,gana:.6};
let c=null,mu,baja,fxg,voz,quiere=null,suena=null,fuente=null,lleno=false,mudo=false,hablando=null;const vez={},buf={};
const trae=n=>buf[n]??=(async()=>{for(let i=0;;i++)try{const r=await fetch('audio/'+n+'.mp3');if(!r.ok)throw r.status;const x=await r.arrayBuffer();return await new Promise((a,b)=>c.decodeAudioData(x,a,b))}catch(e){if(i>2){delete buf[n];throw e}await new Promise(s=>setTimeout(s,700*2**i))}})();
function una(b,t,a,d,out,v=1,tono=1){const s=c.createBufferSource(),g=c.createGain();g.gain.value=v;s.buffer=b;s.playbackRate.value=tono;s.connect(g).connect(out);s.start(t,a,d);return s}
async function pon(){if(!c)return;const k=lleno?quiere:null;if(suena==k)return;suena=k;if(fuente){fuente.g.gain.setTargetAtTime(0,c.currentTime,.4);fuente.s.stop(c.currentTime+2);fuente=null}if(!k)return;
 let b;try{b=await trae(k)}catch{if(suena==k)suena=null;return}if(suena!=k)return;const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;[s.loopStart,s.loopEnd]=LAZO[k];s.connect(g).connect(baja);g.gain.setValueAtTime(0,c.currentTime);g.gain.linearRampToValueAtTime(1,c.currentTime+1.5);s.start(0,.3);fuente={s,g}}
return{
 despierta(){try{if(!c){c=new(window.AudioContext||window.webkitAudioContext)();const f=c.createDynamicsCompressor();f.threshold.value=-10;f.connect(c.destination);mu=c.createGain();mu.gain.value=mudo?0:VOL.musica;baja=c.createGain();baja.connect(mu).connect(f);fxg=c.createGain();fxg.connect(f);voz=c.createGain();voz.connect(f);['efectos','mal'].forEach(n=>trae(n).catch(()=>{}));pon()}if(c.state!='running')c.resume()?.catch?.(()=>{})}catch{}},
 lleno(v){lleno=v;pon()},musica(k){quiere=k;pon()},
 silencio(v){mudo=v;if(c)mu.gain.setTargetAtTime(v?0:VOL.musica,c.currentTime,.1)},mudo:()=>mudo,
 async fx(n){if(!c||c.state!='running')return;try{if(n=='mal'){una(await trae('mal'),c.currentTime,0,2,fxg,.55);return}const l=TOMA[n],b=await trae('efectos'),[a,d]=l[vez[n]=((vez[n]??-1)+1)%l.length];una(b,c.currentTime,a,d+.02,fxg,VOL[n]||.5)}catch{}},
 /* suena en cualquier aparato: acertijos de oído. semis = semitonos desde Do */
 async nota(semis){this.despierta();if(!c)return;try{una(await trae('nota'),c.currentTime,0,3,fxg,.9,2**(semis/12))}catch{}},
 async ladrido(largo){this.despierta();if(!c)return;try{largo?una(await trae('aullido'),c.currentTime,.05,1.5,fxg,.9):una(await trae('ladra2'),c.currentTime,0,.5,fxg,.9)}catch{}},
 atenua(v){if(c)baja.gain.setTargetAtTime(v?.12:1,c.currentTime,.3)},
 async habla(n){if(!lleno||!c)return;try{const b=await trae(n);if(hablando){hablando.onended=null;hablando.stop()}baja.gain.setTargetAtTime(.3,c.currentTime,.15);const s=hablando=una(b,c.currentTime+.1,0,b.duration,voz,1.05);s.onended=()=>{if(hablando==s){hablando=null;baja.gain.setTargetAtTime(1,c.currentTime,.6)}}}catch{}},
 calla(){if(hablando){hablando.onended=null;try{hablando.stop()}catch{}hablando=null;baja.gain.setTargetAtTime(1,c.currentTime,.3)}},
 precarga(l){if(lleno&&c)l.forEach(n=>trae(n).catch(()=>{}))}}
})();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)SON.despierta();else SON.calla()});
