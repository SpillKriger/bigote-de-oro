/* Música y efectos producidos (carpeta audio/). La música va por debajo; suena solo en la pantalla que abrió la sala. */
const SON = (() => {
  const LAZO = { gamer: [8.4709977, 68.4709977], final: [5.7479819, 36.2239909], infil: [1.2409977, 30.6330159], precio: [16.0279819, 48.0279819], tesoro: [7.6659864, 40.21], verdad: [2.4419955, 56.6369841] };
  const TOMA = { bien: [[.1, 1.12], [2.6479, 1.01]], mal: [[6.5561, 1.021], [7.7575, .99]], caja: [[10.1844, 1.158], [11.5222, 1.163]], cofre: [[12.8649, 1.676], [14.7204, 1.578]], tic: [[19.8799, .16]], voltea: [[26.6584, .153], [26.9917, .147]], clic: [[27.3184, .209], [27.7074, .203]], golpe: [[3.8381, 1.155], [1.3999, 1.068]], abre: [[28.09, .823], [29.0935, .766]], empieza: [[30.0394, 1.451], [31.6705, 1.326]], redoble: [[34.7823, 1.6]], timbre: [[36.5623, .756]], nieve: [[37.4987, .729], [38.4074, .644]], casi: [[42.6773, 1.121]], misterio: [[43.9786, 1.76]], gana: [[45.9189, 6.362]], gana2: [[12.8649, 1.676]] };
  const VOL = { mal: .4, tic: .5, clic: .6, misterio: .7 }, buf = {}, vez = {};
  let c, mu, fx, quiere = null, suena = null, fuente = null, on = false, mudo = localStorage.getItem('sk-mudo') == '1';
  const trae = n => buf[n] ??= fetch('audio/' + n + '.mp3').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => new Promise((a, m) => c.decodeAudioData(b, a, m))).catch(e => { delete buf[n]; throw e; });
  async function pon() {
    if (!c || !on || suena == quiere) return; const k = suena = quiere;
    if (fuente) { fuente.g.gain.setTargetAtTime(0, c.currentTime, .3); fuente.s.stop(c.currentTime + 1.5); fuente = null; } if (!k) return;
    let b; try { b = await trae(k); } catch { if (suena == k) suena = null; return; } if (suena != k) return;
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; [s.loopStart, s.loopEnd] = LAZO[k]; s.connect(g).connect(mu); g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(1, c.currentTime + .4); s.start(0, 0); fuente = { s, g };
  }
  return {
    activa() { on = true; this.despierta(); },
    apaga() { on = false; quiere = suena = null; if (fuente) { try { fuente.s.stop(); } catch {} fuente = null; } },
    despierta() { if (!on) return; try { if (!c) { c = new (window.AudioContext || window.webkitAudioContext)(); const f = c.createDynamicsCompressor(); f.connect(c.destination); mu = c.createGain(); mu.gain.value = mudo ? 0 : .32; mu.connect(f); fx = c.createGain(); fx.gain.value = mudo ? 0 : .85; fx.connect(f); trae('efectos').catch(() => {}); } if (c.state != 'running') c.resume()?.catch?.(() => {}); pon(); } catch {} },
    musica(k) { quiere = k; pon(); },
    async fx(n) { if (!on || !c || c.state != 'running' || !TOMA[n]) return; try { const b = await trae('efectos'), l = TOMA[n], [a, d] = l[vez[n] = ((vez[n] ?? -1) + 1) % l.length], s = c.createBufferSource(), g = c.createGain(); g.gain.value = VOL[n] || .85; s.buffer = b; s.connect(g).connect(fx); s.start(0, a, d); } catch {} },
    mudo: () => mudo, on: () => on,
    silencio(v) { mudo = v; localStorage.setItem('sk-mudo', v ? '1' : '0'); if (c) { mu.gain.setTargetAtTime(v ? 0 : .32, c.currentTime, .1); fx.gain.setTargetAtTime(v ? 0 : .85, c.currentTime, .05); } }
  };
})();
