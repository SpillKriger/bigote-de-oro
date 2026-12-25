/* Sala por código, sin cuentas. La casa (quien abrió la sala) manda a cada quien solo su propia vista.
   Los mensajes viajan cifrados con el código de la sala por servidores MQTT públicos; ahí no se guarda nada. */
const RED = (() => {
  const SERVIDORES = window.SERVIDORES || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
  const LETRAS = 'ABCDEFGHJKLMNPRSTUVWXYZ', tx = new TextEncoder, rx = new TextDecoder;
  const nuevo = () => [...crypto.getRandomValues(new Uint32Array(6))].map(n => LETRAS[n % LETRAS.length]).join('');
  const limpia = c => String(c || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6);
  const vale = c => /^[A-HJ-NPR-Z]{6}$/.test(c);
  async function abre(sala, casa, yo, llega, estado) {
    const hash = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', tx.encode(s)));
    const base = 'spillkriger/v1/' + [...(await hash('tema ' + sala)).slice(0, 10)].map(b => b.toString(16).padStart(2, '0')).join('');
    const llave = await crypto.subtle.importKey('raw', await hash('llave ' + sala), 'AES-GCM', false, ['encrypt', 'decrypt']);
    const cl = [], vistos = new Set, buzon = casa ? 'casa' : yo; let cerrado = false;
    const manda = async (a, m) => {
      if (cerrado) return; m.i = Math.random().toString(36).slice(2);
      const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, llave, tx.encode(JSON.stringify(m)))), b = new Uint8Array(12 + c.length);
      b.set(iv); b.set(c, 12); for (const k of cl) if (k.connected) k.publish(base + '/' + a, b, { qos: 0 }, () => {});
    };
    const recibe = async b => {
      let m; try { m = JSON.parse(rx.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, llave, b.slice(12)))); } catch { return; }
      if (cerrado || vistos.has(m.i)) return; if (vistos.size > 3000) vistos.clear(); vistos.add(m.i); llega(m);
    };
    for (const u of SERVIDORES) {
      let k; try { k = mqtt.connect(u, { clientId: 'sk_' + Math.random().toString(36).slice(2, 12), clean: true, reconnectPeriod: 3000, connectTimeout: 9000, keepalive: 25, queueQoSZero: false }); } catch { continue; }
      cl.push(k); k.on('connect', () => k.subscribe(base + '/' + buzon, { qos: 0 }, () => estado(true))); k.on('message', (t, b) => recibe(new Uint8Array(b))); k.on('error', () => {}); k.on('close', () => { if (!cl.some(x => x.connected)) estado(false); });
    }
    const vuelve = () => { if (!document.hidden) for (const k of cl) if (!k.connected) k.reconnect(); };
    document.addEventListener('visibilitychange', vuelve);
    return { manda, cierra() { cerrado = true; document.removeEventListener('visibilitychange', vuelve); cl.forEach(k => k.end(true)); } };
  }
  const qr = t => { const q = qrcode(0, 'M'); q.addData(t); q.make(); const n = q.getModuleCount(); let p = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) p += `M${x + 3} ${y + 3}h1v1h-1z`; return `<svg viewBox="0 0 ${n + 6} ${n + 6}" class="qr" role="img" aria-label="Código QR para entrar a la sala"><path fill="#fff" d="M0 0h${n + 6}v${n + 6}H0z"/><path fill="#15131f" d="${p}"/></svg>`; };
  return { abre, nuevo, limpia, vale, qr };
})();
