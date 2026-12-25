/* Sala compartida para la versión abierta (sin cuenta de Claude).
   Los aparatos se hablan por servidores públicos de mensajes (MQTT). Nada se queda guardado ahí:
   cada aparato tiene su copia y se la pasa a quien llega. Los mensajes van cifrados con el código de la sala. */
const RED=(()=>{
const SERVIDORES=window.SERVIDORES||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://mqtt.eclipseprojects.io:443/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const LETRAS='ABCDEFGHJKLMNPRSTUVWXYZ',nuevo=()=>[...crypto.getRandomValues(new Uint32Array(6))].map(n=>LETRAS[n%LETRAS.length]).join('');
const limpia=c=>String(c||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,6),vale=c=>/^[A-HJ-NPR-Z]{6}$/.test(c);
const tx=new TextEncoder,rx=new TextDecoder;
async function abre(sala,yo,rol,alEstado){
 const hash=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',tx.encode(s)));
 const tema='bigote/v1/'+[...(await hash('tema '+sala)).slice(0,10)].map(b=>b.toString(16).padStart(2,'0')).join('');
 const llave=await crypto.subtle.importKey('raw',await hash('llave '+sala),'AES-GCM',false,['encrypt','decrypt']);
 const docs=new Map,vistos=new Set,oye={nota:[]},cl=[];let avisa=null,lista=false,cerrado=false,tTele=0,tTodo=0,pend=0,prog=0,quienes=()=>{};
 const manda=async m=>{if(cerrado)return;m.i=Math.random().toString(36).slice(2);m.de=yo;m.rol=rol;const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},llave,tx.encode(JSON.stringify(m)))),b=new Uint8Array(12+c.length);b.set(iv);b.set(c,12);
  for(const k of cl)if(k.connected)k.publish(tema,b,{qos:m.t=='nota'?0:1},()=>{})};
 const mete=(id,d)=>{if(typeof id!='string'||!/^[\w]{1,40}$/.test(id)||!(+d?.run>0)||typeof d.j!='string'||d.j.length>6000)return false;const a=docs.get(id);if(a&&(a.run>d.run||a.run==d.run&&a.rev>=d.rev))return false;docs.set(id,{run:+d.run,rev:+d.rev||0,j:d.j});
  if(id=='meta')for(const[k,x]of docs)if(x.run<d.run)docs.delete(k);return true};
 const cuenta=()=>{if(!avisa||!lista||prog)return;prog=setTimeout(()=>{prog=0;avisa({metadata:{fromCache:false},docs:[...docs].map(([id,d])=>({id,exists:true,data:()=>d}))})},15)};
 const todo=()=>{pend=0;if(docs.size)manda({t:'todo',l:[...docs]})};
 const llega=async b=>{let m;try{m=JSON.parse(rx.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},llave,b.slice(12))))}catch{return}
  if(m.de==yo||vistos.has(m.i))return;vistos.add(m.i);if(vistos.size>4000)vistos.clear();if(m.rol=='tele'){tTele=Date.now();quienes({peers:[{presence:{rol:'tele'}}]})}
  if(m.t=='d'){if(m.id=='meta')lista=true;if(mete(m.id,m.d))cuenta()}
  else if(m.t=='todo'){tTodo=Date.now();let n=0;for(const[id,d]of(m.l||[]).slice(0,300))n+=mete(id,d);if(!lista){lista=true;n=1}if(n)cuenta();
   /* si yo tengo algo más nuevo que quien habló, lo comparto */
   const suyo=new Map(m.l||[]);if(!pend&&[...docs].some(([id,d])=>{const x=suyo.get(id);return !x||x.run<d.run||x.run==d.run&&x.rev<d.rev}))pend=setTimeout(todo,150+Math.random()*700)}
  else if(m.t=='hola'){if(!pend)pend=setTimeout(()=>{if(rol=='tele'||Date.now()-tTodo>700)todo();else pend=0},rol=='tele'?60:500+Math.random()*900)}
  else if(m.t=='nota')oye.nota.forEach(f=>f({i:+m.n}))};
 const saluda=()=>{manda({t:'hola'});todo()};
 for(const u of SERVIDORES){let k;try{k=mqtt.connect(u,{clientId:'bigote_'+Math.random().toString(36).slice(2,12),clean:true,reconnectPeriod:3000,connectTimeout:9000,keepalive:25,queueQoSZero:false})}catch{continue}cl.push(k);
  k.on('connect',()=>k.subscribe(tema,{qos:1},()=>{alEstado?.(true);saluda()}));k.on('message',(t,b)=>llega(new Uint8Array(b)));k.on('error',()=>{});k.on('close',()=>{if(!cl.some(x=>x.connected))alEstado?.(false)})}
 const lat=setInterval(()=>{if(document.hidden)return;if(rol=='tele')todo();else if(!lista)manda({t:'hola'})},rol=='tele'?15000:4000);
 const vuelve=()=>{if(!document.hidden){for(const k of cl)if(!k.connected)k.reconnect();saluda()}};document.addEventListener('visibilitychange',vuelve);
 if(rol=='tele')lista=true;
 return{db:{doc:p=>({async set(d){const id=p.split('/')[1];if(mete(id,d))manda({t:'d',id,d:docs.get(id)})}}),collection:()=>({onSnapshot(f){avisa=f;cuenta()}})},
  room:{on(t,f){oye[t]?.push(f)},emit:async(t,m)=>manda({t,n:m.i}),presence:async()=>{},onPeers(f){quienes=f}},
  cierra(){cerrado=true;clearInterval(lat);document.removeEventListener('visibilitychange',vuelve);cl.forEach(k=>k.end(true))}}}
const qr=t=>{const q=qrcode(0,'M');q.addData(t);q.make();const n=q.getModuleCount();let p='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))p+=`M${x+3} ${y+3}h1v1h-1z`;return `<svg viewBox="0 0 ${n+6} ${n+6}" class="segno" role="img" aria-label="Código para entrar"><path fill="#fff" d="M0 0h${n+6}v${n+6}H0z"/><path fill="#1c0a17" d="${p}"/></svg>`};
return{abre,nuevo,limpia,vale,qr}})();
