/* Música y efectos producidos (carpeta audio/). La música va por debajo; suena solo en la pantalla que abrió la sala. */
const SON = (() => {
  const LAZO = { aventura: [40.5885, 98.1885], tension: [42.2603, 116.927], gamer: [8.4709977, 68.4709977], final: [5.7479819, 36.2239909], infil: [1.2409977, 30.6330159], precio: [16.0279819, 48.0279819], tesoro: [7.6659864, 40.21], verdad: [2.4419955, 56.6369841] };
  const TOMA = { bien: [[.1, 1.12], [2.6479, 1.01]], mal: [[6.5561, 1.021], [7.7575, .99]], caja: [[10.1844, 1.158], [11.5222, 1.163]], cofre: [[12.8649, 1.676], [14.7204, 1.578]], tic: [[19.8799, .16]], voltea: [[26.6584, .153], [26.9917, .147]], clic: [[27.3184, .209], [27.7074, .203]], golpe: [[3.8381, 1.155], [1.3999, 1.068]], abre: [[28.09, .823], [29.0935, .766]], empieza: [[30.0394, 1.451], [31.6705, 1.326]], redoble: [[34.7823, 1.6]], timbre: [[36.5623, .756]], nieve: [[37.4987, .729], [38.4074, .644]], casi: [[42.6773, 1.121]], misterio: [[43.9786, 1.76]], gana: [[45.9189, 6.362]], gana2: [[12.8649, 1.676]] };
  const NOTA = [[0, 1], [2, 1], [4, 1], [0, 2], [1, 1], [4, 1.1225]]; // do mi sol do' re la, sobre campanas.mp3
  const VOL = { mal: .4, tic: .5, clic: .6, misterio: .7 }, buf = {}, vez = {};
  let c, mu, fx, voz = null, pide = 0, espera = 0, baja = 1, quiere = null, suena = null, fuente = null, on = false, mudo = localStorage.getItem('sk-mudo') == '1';
  const trae = n => buf[n] ??= fetch('audio/' + n + '.mp3').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => new Promise((a, m) => c.decodeAudioData(b, a, m))).catch(e => { delete buf[n]; throw e; });
  async function pon() {
    if (!c || !on || suena == quiere) return; const k = suena = quiere;
    if (fuente) { fuente.g.gain.setTargetAtTime(0, c.currentTime, .3); fuente.s.stop(c.currentTime + 1.5); fuente = null; } if (!k) return;
    let b; try { b = await trae(k); } catch { if (suena == k) suena = null; return; } if (suena != k) return;
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; [s.loopStart, s.loopEnd] = LAZO[k]; s.connect(g).connect(mu); g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(1, c.currentTime + .4); s.start(0, 0); fuente = { s, g };
  }
  return {
    activa() { on = true; this.despierta(); },
    apaga() { this.calla(); on = false; quiere = suena = null; if (fuente) { try { fuente.s.stop(); } catch {} fuente = null; } },
    despierta() { if (!on) return; try { if (!c) { c = new (window.AudioContext || window.webkitAudioContext)(); const f = c.createDynamicsCompressor(); f.connect(c.destination); mu = c.createGain(); mu.gain.value = mudo ? 0 : .32 * baja; mu.connect(f); fx = c.createGain(); fx.gain.value = mudo ? 0 : .85; fx.connect(f); trae('efectos').catch(() => {}); trae('alarma').catch(() => {}); } if (c.state != 'running') c.resume()?.catch?.(() => {}); pon(); } catch {} },
    musica(k) { quiere = k; pon(); },
    async fx(n) {
      if (!on || !c || c.state != 'running') return; const falta = espera - Date.now();
      if (n == 'alarma') { espera = Date.now() + 1900; try { const b = await trae('alarma'), s = c.createBufferSource(), t = c.currentTime; s.buffer = b; s.connect(fx); s.start(); if (!mudo) { mu.gain.cancelScheduledValues(t); mu.gain.setTargetAtTime(.05, t, .05); mu.gain.setTargetAtTime(.32 * baja, t + 2.6, .6); } } catch {} return; }
      if (!TOMA[n]) return; if (falta > 0) return void setTimeout(() => this.fx(n), falta + 20); // la alarma suena sola; lo demás espera
      try { const b = await trae('efectos'), l = TOMA[n], [a, d] = l[vez[n] = ((vez[n] ?? -1) + 1) % l.length], s = c.createBufferSource(), g = c.createGain(); g.gain.value = VOL[n] || .85; s.buffer = b; s.connect(g).connect(fx); s.start(0, a, d); } catch {} },
    async nota(k) { if (!on || !c || c.state != 'running') return; try { const b = await trae('campanas'), s = c.createBufferSource(), g = c.createGain(), [i, r] = NOTA[k], t = c.currentTime; s.buffer = b; s.playbackRate.value = r; g.gain.setValueAtTime(.9, t); g.gain.setTargetAtTime(0, t + .5, .18); s.connect(g).connect(fx); s.start(0, i * 2.4, 2 * r); } catch {} },
    prepara(k) { if (c) trae(k).catch(() => {}); },
    async narra(k, desde) { this.calla(); if (!on || !c) return; const yo = ++pide, t0 = Date.now(); baja = .3; this.nivel(); let b; try { b = await trae('n-' + k); } catch { return; } if (yo != pide) return; const s = voz = c.createBufferSource(); s.buffer = b; s.connect(fx); const d = desde + (Date.now() - t0) / 1000; if (d < b.duration) s.start(c.currentTime + Math.max(0, -d), Math.max(0, d)); },
    calla() { pide++; if (voz) { try { voz.stop(); } catch {} voz = null; } if (baja != 1) { baja = 1; this.nivel(); } },
    nivel() { if (c && !mudo) mu.gain.setTargetAtTime(.32 * baja, c.currentTime, .3); },
    mudo: () => mudo, on: () => on,
    silencio(v) { mudo = v; localStorage.setItem('sk-mudo', v ? '1' : '0'); if (c) { mu.gain.setTargetAtTime(v ? 0 : .32 * baja, c.currentTime, .1); fx.gain.setTargetAtTime(v ? 0 : .85, c.currentTime, .05); } }
  };
})();
