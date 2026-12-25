// Comprueba que cada servidor de mensajes que usa red.js reciba y entregue un mensaje.
const mqtt = require('mqtt'), fs = require('fs');
const lista = [...fs.readFileSync('red.js', 'utf8').matchAll(/'(wss:[^']+)'/g)].map(m => m[1]);
const prueba = url => new Promise(ok => {
  const t0 = Date.now(), tema = 'bigote/prueba/' + Math.random().toString(36).slice(2);
  const a = mqtt.connect(url, { reconnectPeriod: 0, connectTimeout: 9000 });
  const fin = r => { clearTimeout(t); a.end(true); ok([url, r, Date.now() - t0 + ' ms']); };
  const t = setTimeout(() => fin('SIN RESPUESTA'), 15000);
  a.on('error', e => fin('ERROR ' + e.message));
  a.on('connect', () => a.subscribe(tema, { qos: 1 }, () => a.publish(tema, 'hola', { qos: 1 })));
  a.on('message', () => fin('BIEN'));
});
Promise.all(lista.map(prueba)).then(r => { r.forEach(x => console.log(x.join('  '))); process.exit(r.filter(x => x[1] == 'BIEN').length >= 2 ? 0 : 1); });
