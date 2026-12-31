/* Los videos de cómo se juega: cinco escenas animadas por juego, al ritmo de la narración. Lienzo con el centro en 0,0; todo cabe entre -50 y 50. */
const TUT = (() => {
  const g = (x, y, c, e = 1) => `<g transform="translate(${x} ${y}) scale(${e})">${c}</g>`;
  const an = (cl, d, c, st = '') => `<g class="an ${cl}" style="--d:${d}s;${st}">${c}</g>`;
  const t = (s, x, y, z = 8, f = '#eaf2ff', cl = 'k') => `<text class="${cl}" x="${x}" y="${y}" font-size="${z}" fill="${f}">${s}</text>`;
  const im = (n, x, y, w) => `<image href="img/${n}.webp" x="${x - w / 2}" y="${y - w / 2}" width="${w}" height="${w}"/>`;
  const caja = (x, y, w, h, f, r = 2, m = '') => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${m}/>`;
  const svg = (o, w) => o.replace('<svg ', `<svg x="${-w / 2}" y="${-w / 2}" width="${w}" height="${w}" `);
  const dedo = '<path fill="#fff" stroke="#05070f" stroke-width=".7" d="M-1.6 0a1.7 1.7 0 0 1 3.4 0v5l4.4 1.4c1.6.5 2.2 1.6 2 3.2l-.8 5H-1l-4.5-5.4c-1-1.3.6-2.8 2-1.8l1.9 1.5z"/>';
  const Y = '#ffd23f', R = '#ff3d4f', V = '#2fd07a', H = '#eaf2ff', P = '#16213c', N = '#05070f';
  const gente = (n, f = H) => `<circle cy="-2.6" r="3" fill="${f}"/><path fill="${f}" d="M-5.4 6a5.4 5.4 0 0 1 10.8 0z"/>${n ? `<circle cx="5" cy="4" r="3" fill="${N}"/>${t(n, 5, 5.3, 3.6, Y)}` : ''}`;
  const anillo = f => [...Array(8)].map((_, i) => { const a = i / 8 * 6.283 - 1.571; return g(Math.cos(a) * 34, Math.sin(a) * 34, f(i)); }).join('');
  const virus = `<g fill="#b6f23c"><circle r="6"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<g transform="rotate(${a})"><path d="M-1-9h2v5h-2z"/><circle cy="-9.5" r="1.7"/></g>`).join('')}</g><circle cx="-2" cy="-1.5" r="1.6" fill="${N}"/><circle cx="2.2" cy="1.6" r="1.2" fill="${N}"/>`;
  const cel = c => caja(0, 0, 38, 66, '#2a3a5c', 5) + caja(0, 0, 34, 60, N, 3) + c;
  const carta = (v, tapa) => tapa ? caja(0, 0, 15, 21, Y, 2) + caja(0, 0, 12, 18, '#ff6b35', 1.4) + `<circle r="3.4" fill="${Y}"/>` : caja(0, 0, 15, 21, H, 2) + t(v, 0, 3.4, 9.5, N);
  const op = s => `<circle r="5" fill="${Y}"/>` + t(s, 0, 2.7, 8, N);
  const ficha = `<circle r="4" fill="${Y}"/><circle r="2.6" fill="none" stroke="#b77a00" stroke-width=".9"/>`;
  const hex = (x, y, s, f = H, d = null) => g(x, y, (d == null ? c => c : c => an('ap', d, c))(`<path fill="${f}" d="M0-9.4 8.2-4.7v9.4L0 9.4-8.2 4.7v-9.4z"/>` + t(s, 0, 2.8, 7.6, N)));
  const HX = [[-17, -15], [0, -15], [17, -15], [-25.5, 0], [-8.5, 0], [8.5, 0], [25.5, 0], [-17, 15], [0, 15], [17, 15]];
  const nave = (e = 16) => svg(ARTE.nave, e), planeta = (n, w, v) => im('p-' + n, 0, 0, w) + `<circle cy="${w * .5}" r="5.4" fill="${N}"/>` + t(v, 0, w * .5 + 2.5, 7, Y);
  const boom = `<path fill="#ff6b35" d="M0-14l4 8 9-4-4 9 8 5-10 2 1 10-8-6-8 6 1-10-10-2 8-5-4-9 9 4z"/><path fill="${Y}" d="M0-7l2 4 5-2-2 5 4 3-5 1 0 5-4-3-4 3 0-5-5-1 4-3-2-5 5 2z"/>`;
  const PADS = [[-12, -12, '#ff3d4f', '◆'], [12, -12, '#3f8cff', '●'], [-12, 12, '#2fd07a', '▲'], [12, 12, '#ffd23f', '■']];
  const pads = (sec, d0 = 0, paso = 1, extra = '') => PADS.map(([x, y, f, s], i) => g(x, y, caja(0, 0, 22, 22, f, 3, 'opacity=".32"') + sec.map((k, n) => k == i ? an('luz', d0 + n * paso, caja(0, 0, 22, 22, f, 3) + caja(0, 0, 22, 22, '#fff', 3, 'opacity=".25"')) : '').join('') + t(s, 0, 3.8, 11, H, 's'))).join('') + extra;
  const escudo = (d, roto) => (roto ? an('rompe', d, svg(ARTE.escudo, 20)) : svg(ARTE.escudo, 20)).replace('<svg ', '<svg color="#5cc8ff" ');
  const boton = (x, y, s, f, w = 40, tf = N, z = 6) => g(x, y, caja(0, 0, w, 13, f, 2.5) + t(s, 0, z * .36, z, tf));
  const toque = (x, y, d, x0 = x + 14, y0 = y + 26) => g(x0, y0, an('ir', d, dedo, `--x:${x - x0}px;--y:${y - y0}px`)) + g(x, y, an('onda', d + .75, '<circle r="7" fill="none" stroke="#fff" stroke-width="1.4"/>'));
  const E = {
    cepa: [
      () => anillo(i => an('ap', i * .1, gente(i + 1))) + g(0, 0, an('cae', 1.3, an('gir', 0, g(0, 0, virus, 1.7)))),
      () => g(0, 0, an('ap', 0, cel(an('ap', .8, caja(0, 0, 27, 25, '#c9d6ef', 3) + svg(ARTE.rol.per, 22) + t('Periodista', 0, 21, 4.4)) + g(0, -20, an('ap', 1.6, t('5', 0, 4, 14, Y)))))) + g(-38, 8, an('ap', 3, gente('', '#5c6d92'))) + g(38, 8, an('ap', 3.2, gente('', '#5c6d92'))) + an('ap', 3.6, t('¿?', -38, -6, 8, Y) + t('¿?', 38, -6, 8, Y)),
      () => anillo(i => i == 3 ? an('sale', 4, gente(4, '#b6f23c')) : i == 2 || i == 4 ? gente(i + 1) + an('ap', 1.6, gente(i + 1, '#b6f23c')) : i == 1 || i == 5 ? gente(i + 1) + an('ap', 3.4, gente(i + 1, '#b6f23c')) : gente(i + 1)) + g(0, 0, an('pul', 0, g(0, 0, virus, 1.4))),
      () => anillo(i => gente(i + 1)) + [['Yo no fui', -13, -12, .3, H], ['¡Miente!', 14, 0, 1.1, Y], ['Confía en mí', -8, 12, 1.8, H]].map(([s, x, y, d, f]) => g(x, y, an('ap', d, caja(0, 0, s.length * 2.7 + 5, 9, f, 3) + t(s, 0, 1.7, 4.4, N, 'f')))).join('') + toque(24, 24, 3.4, 34, 46),
      () => g(-22, 0, an('ap', 0, svg(ARTE.rol.lab, 32))) + g(-22, 26, an('ap', .8, caja(-6, 0, 9, 5, V, 1)) + an('ap', 1.6, caja(6, 0, 9, 5, V, 1))) + g(24, 0, an('ap', 3.2, an('pul', 0, svg(ARTE.rol.sab.replace(/#05070f|#15131f/g, '#5a2036'), 34)))) + an('ap', 3.6, t('contra', 0, -24, 6, '#9fb0d4'))],
    veinte: [
      () => g(0, 0, an('ap', 0, im('p-veinte', 0, 0, 44))) + g(-37, 0, an('ap', .6, t('1', 0, 9, 26, Y))) + g(35, 0, an('ap', 1, t('20', 0, 7, 19, Y))) + [[-14, 34], [0, 36], [14, 34]].map(([x, y], i) => g(x, y, an('cae', 1.6 + i * .2, ficha))).join(''),
      () => [0, 1, 2, 3].map(i => g(-27 + i * 18, -8, an('su', i * .25, carta([7, 4, 1, 0][i], !i)))).join('') + ['+', '−', '÷'].map((s, i) => g(-14 + i * 14, 18, an('ap', 1.5 + i * .25, op(s)))).join('') + g(-27, -8, an('ap', 3, carta(8) + t('solo tú', 0, -14, 5, Y))),
      () => { const f = (y, l, r, d) => l.map((s, i) => g(-42 + i * 9.2, y, an('ap', d + i * .16, i % 2 ? t(s, 0, 3, 8, Y) : g(0, 0, carta(s), .56)))).join('') + g(34, y, an('ap', d + 1.4, t('= ' + r, 0, 3.6, 10, V))); return f(-16, ['8', '÷', '4', '−', '1', '+', '0'], 1, .2) + f(16, ['10', '−', '0', '÷', '5', '+', '10'], 20, 2.2); },
      () => g(0, 4, `<circle r="13" fill="none" stroke="${Y}" stroke-width="1.2" stroke-dasharray="3 2"/>`) + [[-36, -20, 'Apuesta', 0], [36, -20, 'Iguala', .9], [0, 40, 'Me retiro', 1.8]].map(([x, y, s, d], i) => g(x, y, an('ap', d, gente('') + t(s, 0, -9, 5.4, i == 2 ? '#9fb0d4' : Y))) + (i < 2 ? [0, 1, 2].map(k => g(x, y + 4, an('ir', d + .3 + k * .15, ficha, `--x:${-x + k * 5 - 5}px;--y:${-y + k * 3 - 3}px`))).join('') : '')).join('') + g(0, -34, an('ap', 2.5, g(-9, 0, carta('', 1), .7) + t('?', 6, 4, 12, Y))),
      () => t('1', -32, -14, 22, Y) + t('20', 32, -14, 20, Y) + [0, 1, 2, 3, 4, 5].map(k => g((k % 3 - 1) * 8, 24 + (k > 2 ? 8 : 0), an('ir', .8 + k * .08, ficha, `--x:${k % 2 ? 32 - (k % 3 - 1) * 8 : -32 - (k % 3 - 1) * 8}px;--y:${-20 - (k > 2 ? 4 : 0)}px`))).join('') + an('ap', 3.4, caja(0, 34, 74, 14, '#ff6b35', 3) + t('Todo o nada', 0, 37, 8.4, N))],
    fauna: [
      () => [[-34, -14], [0, -18], [34, -14], [-18, 16], [18, 16]].map(([x, y], i) => g(x, y, an('ap', i * .22, im('a' + i, 0, 0, 29)))).join('') + g(0, 38, an('cae', 1.8, ficha)),
      () => { let s = ''; for (let c = 0; c < 5; c++) for (let f = 0; f < 5; f++) s += caja(-24 + c * 12, -14 + f * 12, 11, 11, P, 1.6); return g(0, 4, s + [[0, 34 - 24 + 24, 0], [1, 22, 2], [2, 10, 4]].map(([c, y, a], i) => g(-12 + c * 12, y, an('cae', 1.2 + i * .5, im('a' + a, 0, 0, 10.6)))).join('') + `<g class="an ap" style="--d:3s"><path d="M-17 39L17 5" stroke="${Y}" stroke-width="1.6" stroke-linecap="round"/></g>`) + [0, 2, 4].map((a, i) => g(-14 + i * 14, -36, an('ap', .2 + i * .2, caja(0, 0, 13, 13, '#24345a', 2) + im('a' + a, 0, 0, 12)))).join(''); },
      () => g(-25, -10, an('ap', 0, im('a1', 0, 0, 38))) + g(25, -10, an('ap', .3, im('a3', 0, 0, 36))) + [0, 1, 2, 3].map(k => g(0, 36, an('ir', 1.6 + k * .35, ficha + t('?', 0, 1.6, 4.4, N), `--x:${k % 3 ? -25 + k * 2 : 25}px;--y:-18px`))).join(''),
      () => g(-26, -20, im('a1', 0, 0, 30) + an('ap', .5, t('9', 0, 26, 12, Y))) + g(26, -20, an('apaga', 1, im('a3', 0, 0, 30)) + an('ap', .5, t('4', 0, 26, 12, '#9fb0d4'))) + [0, 1, 2, 3, 4].map(c => caja(-24 + c * 12, 36, 11, 11, P, 1.6)).join('') + g(12, 14, an('baja', 2.4, `<path fill="${Y}" d="M-3-3h6v3h4l-7 7-7-7h4z"/>`)) + g(12, 36, an('cae', 3.4, im('a1', 0, 0, 10.6))),
      () => [30, 22, 13].map((n, i) => an(i ? 'ap' : 'na', i * 1.4, caja(0, -14, 50, 30, N, 0, 'opacity="0"')) + g(-32 + i * 32, 0, an('ap', i * 1.4, [...Array(Math.ceil(n / 5))].map((_, k) => `<ellipse cy="${18 - k * 4}" rx="9" ry="3.4" fill="${k % 2 ? '#e0a800' : Y}"/>`).join('') + t(n, 0, 34, 10)))).join('') + an('ap', .8, t('→', -16, 12, 9, '#9fb0d4', 's')) + an('ap', 2.2, t('→', 16, 12, 9, '#9fb0d4', 's'))],
    panal: [
      () => HX.map(([x, y], i) => hex(x, y, [7, 3, 9, 1, 8, 5, 10, 2, 6, 4][i], Y, i * .07) + g(x, y, an('ap', 3 + i * .1, `<path fill="${H}" d="M0-9.4 8.2-4.7v9.4L0 9.4-8.2 4.7v-9.4z"/>` + t('ABCDEFGHIJ'[i], 0, 2.8, 7.6, N)))).join(''),
      () => HX.map(([x, y], i) => hex(x, y, [7, 3, 9, 1, 8, 5, 10, 2, 6, 4][i], Y)).join('') + `<circle class="an cuenta" r="44" fill="none" stroke="#ff6b35" stroke-width="2" pathLength="100" stroke-dasharray="100" transform="rotate(-90)"/>`,
      () => HX.map(([x, y], i) => hex(x, y + 9, 'ABCDEFGHIJ'[i])).join('') + g(0, -34, an('ap', 1.2, t('Meta', -12, 3, 7, '#9fb0d4') + t('14', 13, 6, 17, Y))),
      () => HX.map(([x, y], i) => hex(x, y + 6, 'ABCDEFGHIJ'[i])).join('') + [3, 4, 5].map((k, i) => hex(HX[k][0], 6, [1, 8, 5][i], V, .8 + i * .5)).join('') + g(0, -34, an('ap', 2.4, t('1 + 8 + 5 = 14', 0, 3, 9.6, V))),
      () => g(0, -4, an('pul', 0, caja(0, 0, 80, 24, Y, 4) + t('¡La tengo!', 0, 4, 11, N))) + toque(6, 2, .6, 26, 40) + g(-24, -32, an('ap', 1.8, t('+1', 0, 4, 14, V))) + g(24, -32, an('ap', 3.2, t('−1', 0, 4, 14, R)))],
    aterriza: [
      () => [['cepa', -30, -20, 18], ['veinte', 6, -26, 26], ['fauna', 34, -4, 26], ['panal', -30, 14, 28], ['turbo', 6, 20, 34]].map(([n, x, y, w], i) => g(x, y, an('ap', i * .25, planeta(n, w, i + 1)))).join('') + g(-2, -2, an('ap', 2.2, nave(17))),
      () => ['cepa', 'fauna', 'panal', 'turbo'].map((n, i) => g(-34 + i * 23, -22, im('p-' + n, 0, 0, 20))).join('') + [0, 1, 2].map(i => g(-26 + i * 26, 28, an('su', i * .2, nave(18)) + g(0, -14, an('ap', 1.5, t('?', 0, 4, 12, Y))))).join(''),
      () => g(0, 14, planeta('panal', 50, 4)) + g(0, -44, an('ir', .3, nave(20), '--x:0px;--y:26px')) + g(32, -20, an('ap', 1.8, t('+4', 0, 4, 17, V))),
      () => g(0, 14, planeta('turbo', 52, 5)) + g(-44, -44, an('ir', .2, `<g transform="rotate(130)">${nave(18)}</g>`, '--x:36px;--y:24px')) + g(44, -44, an('ir', .2, `<g transform="rotate(-130)">${nave(18)}</g>`, '--x:-36px;--y:24px')) + g(0, -18, an('ap', 1.1, boom)) + g(34, 6, an('ap', 2, t('0', 0, 4, 18, R))),
      () => g(-26, 14, planeta('cepa', 24, 2)) + g(22, 10, planeta('turbo', 48, 5)) + g(-4, -32, an('mece', 0, nave(18))) + g(14, -34, an('ap', .8, t('?', 0, 4, 14, Y)))],
    eco: [
      () => g(0, 0, [0, 1, 2].map(i => an('onda2', i * .8, `<circle r="30" fill="none" stroke="#ff7ac0" stroke-width="1.4"/>`)).join('') + an('ap', 0, im('p-eco', 0, 0, 74))),
      () => g(0, 0, pads([0, 3, 1], .3, .9), 1.7),
      () => g(0, 0, pads([0, 3, 1], .9, 1, `<g class="an tres" style="--d:.2s">${dedo}</g>`), 1.7),
      () => [3, 4, 5].map((n, f) => an('ap', f * .7, [...Array(n)].map((_, i) => `<circle cx="${(i - (n - 1) / 2) * 13}" cy="${-30 + f * 16}" r="5" fill="${PADS[(i * 3 + 2 * (i > 2)) % 4][2]}"/>`).join(''))).join('') + an('ap', 2.6, `<path fill="none" stroke="${Y}" stroke-width="3" stroke-linecap="round" d="M28 26H-24m9-8l-9 8 9 8"/>` + t('al revés', 0, 44, 7, Y)),
      () => g(0, 0, an('vib', .8, pads([2], .1, 1)) + g(-12, 12, an('ap', .8, `<path stroke="${R}" stroke-width="5" stroke-linecap="round" d="M-8-8L8 8M8-8L-8 8"/>`)), 1.7)],
    turbo: [
      () => g(0, -4, an('ap', 0, an('pul', 0, im('p-turbo', 0, 0, 66)))) + g(0, -4, an('luz', 1, '<circle r="33" fill="#fff" opacity=".5"/>')) + g(0, -4, an('luz', 2, '<circle r="33" fill="#fff" opacity=".5"/>')) + [0, 1, 2].map(i => g(-26 + i * 26, 38, an('su', 1.2 + i * .15, gente('', [Y, '#5cc8ff', '#ff7ac0'][i])))).join(''),
      () => an('ap', 0, t('El más GRANDE', 0, -30, 9.4, Y)) + [34, 87, 51, 19].map((n, i) => boton(i % 2 ? 22 : -22, i > 1 ? 14 : -7, n, i == 1 ? H : '#c4d0ea', 40, N, 9)).join('') + g(22, -7, an('ap', 1.5, caja(0, 0, 40, 13, V, 2.5) + t(87, 0, 3.2, 9, N))) + toque(26, -5, .7, 40, 34),
      () => an('ap', 0, t('PINTADO de rojo', 0, -30, 8.6, Y)) + [['azul', R], ['rojo', '#3f8cff'], ['verde', Y], ['rosa', V]].map(([s, f], i) => g(i % 2 ? 22 : -22, i > 1 ? 14 : -7, caja(0, 0, 40, 15, P, 2.5) + t(s, 0, 3, 9, f))).join('') + `<g class="an ap" style="--d:2s"><rect x="-43" y="-15.5" width="42" height="17" rx="3" fill="none" stroke="${V}" stroke-width="2"/></g>`,
      () => an('ap', 0, t('NO toques nada', 0, -28, 9.4, R)) + ['¡aquí!', '¡ya!', '¡tócame!', '¡rápido!'].map((s, i) => g(i % 2 ? 22 : -22, i > 1 ? 16 : -6, an('vib', .4 + i * .3, caja(0, 0, 40, 15, [Y, '#5cc8ff', '#ff7ac0', V][i], 2.5) + t(s, 0, 2.4, 6.6, N)))).join('') + g(0, 31, an('ap', 1.6, dedo + `<path stroke="${R}" stroke-width="2.6" stroke-linecap="round" d="M-9-3L9 17"/>`)),
      () => [0, 1, 2].map(i => g(-28 + i * 28, 0, an('ap', i * .2, escudo(1.8, i == 2)))).join('') + g(28, 22, an('ap', 2, t('−1', 0, 4, 11, R)))],
    boveda: [
      () => g(0, 0, an('ap', 0, im('p-boveda', 0, 0, 84))) + g(0, 0, an('luz', 1.8, '<circle r="40" fill="#ffd23f" opacity=".25"/>')),
      () => [['394', 'Clave', 2.4], ['☀ = ☾☾', 'Balanza', 3.3], ['No fui yo', 'Testigo', 4.2]].map(([a, b, d], i) => g(0, -28 + i * 28, an('su', d - 1.6, caja(0, 0, 84, 22, P, 3) + t(b, -22, 2.4, 6.6, '#9fb0d4') + t(a, 20, 2.6, 7.4, Y)))).join(''),
      () => [['521', 'uno, en otro lugar'], ['540', 'ninguno'], ['790', 'dos, en otro lugar']].map(([k, s], i) => g(0, -26 + i * 26, an('su', i * .6, caja(0, 0, 90, 20, P, 3) + t(k, -29, 3.4, 9.6, Y) + t(s, 14, 1.8, 5.2, H, 'f')))).join(''),
      () => caja(0, -26, 56, 18, P, 3) + ['9', '7', '2'].map((s, i) => g(-16 + i * 16, -26, an('ap', .3 + i * .4, t(s, 0, 4.6, 13, Y)))).join('') + g(0, -26, an('ap', 1.7, `<rect x="-28" y="-9" width="56" height="18" rx="3" fill="none" stroke="${V}" stroke-width="2"/>`)) + [['1.º', '+5', 26], ['2.º', '+4', 20], ['3.º', '+3', 14]].map(([a, b, h], i) => g(-26 + i * 26, 44, an('su', 2 + i * .25, `<rect x="-11" y="${-h}" width="22" height="${h + 8}" rx="2" fill="${[Y, '#c4d0ea', '#ff9a5c'][i]}"/>` + t(b, 0, -h - 4, 8, V) + t(a, 0, -h + 9, 6.4, N)))).join(''),
      () => an('vib', .3, caja(0, -18, 64, 22, '#4a1326', 3) + t('Bloqueado', 0, -15, 9, R)) + g(-20, 16, an('ap', 1.2, t('15 s', 0, 4, 11, Y))) + g(22, 16, an('ap', 1.8, t('−1', 0, 4, 15, R)))]
  };
  const num = (n, f = H, tf = N) => `<rect x="-8" y="-10" width="16" height="20" rx="3" fill="${f}"/>` + t(n, 0, 3.2, 8.4, tf), pel = (i, w) => svg(ARTE.peligro[i], w), cris = w => svg(ARTE.cristal, w), caj = w => svg(ARTE.caja, w), cruz = `<path stroke="${R}" stroke-width="3" stroke-linecap="round" d="M-8-9L8 9"/>`;
  const plato = (w, c) => caja(0, 0, w, w, '#1d2b4e', 3) + (ARTE.cosas[c].startsWith('<img') ? im(ARTE.cosas[c].match(/img\/(.+?)\.webp/)[1], 0, 0, w * .84) : svg(ARTE.cosas[c], w * .8));
  const cuarto = (l, f = () => '') => l.map((c, i) => g(-26 + i % 3 * 26, -26 + Math.floor(i / 3) * 26, plato(24, c) + f(i))).join(''), C1 = [1, 9, 13, 15, 3, 14, 12, 2, 17], C2 = [1, 9, 13, 15, 3, 11, 12, 2, 17];
  Object.assign(E, {
    medio: [
      () => g(0, -4, an('ap', 0, im('p-medio', 0, 0, 78))) + g(-36, 38, an('ap', .8, t('1', 0, 3, 9, '#7e8dae'))) + g(36, 38, an('ap', 1.1, t('30', 0, 3, 9, '#7e8dae'))) + g(0, 38, an('ap', 2.6, t('15', 0, 4, 14, Y))),
      () => g(0, 0, [...Array(12)].map((_, i) => g(-33 + i % 4 * 22, -24 + Math.floor(i / 4) * 22, caja(0, 0, 19, 18, i == 6 ? '#1d2b4e' : P, 2.5) + t([3, 7, 9, 11, 13, 14, 17, 19, 22, 25, 28, 30][i], 0, 3, 8, H))).join('') + g(11, -2, an('ap', 1.5, caja(0, 0, 19, 18, Y, 2.5) + t(17, 0, 3, 8, N)))) + toque(13, 2, .8, 34, 44),
      () => [[-24, 12], [24, 12]].map(([x, y]) => g(x, y - 12, an('su', .1, num(12)) + an('ap', 1.7, cruz)) + g(x, y + 18, an('ap', .3, gente('')))).join('') + g(0, 0, an('ap', 1.5, t('=', 0, 3, 14, Y))),
      () => [5, 9, 17, 21, 28].map((n, i) => g(-38 + i * 19, 0, an('su', i * .22, num(n, i == 2 ? H : '#b8c6e4')) + (i == 2 ? an('ap', 2.6, `<rect x="-8" y="-10" width="16" height="20" rx="3" fill="${Y}"/>` + t(17, 0, 3.2, 8.4, N)) + g(0, -20, an('ap', 2.9, t('+3', 0, 3, 11, V))) : i == 1 || i == 3 ? g(0, -18, an('ap', 4.6, t('+1', 0, 3, 8, V))) : ''))).join('') + g(0, 24, an('ap', 2.4, `<path fill="${Y}" d="M0-8l8 9H3v8h-6V1h-5z"/>`)),
      () => g(-26, 12, gente('')) + g(0, 12, gente('')) + g(26, 12, gente('')) + [['¿14?', -26, .3], ['¿20?', 0, .9], ['¿16?', 26, 1.5]].map(([s, x, d]) => g(x, -10, an('ap', d, caja(0, 0, 22, 14, H, 4) + t(s, 0, 2.6, 6.4, N)))).join('')],
    mina: [
      () => g(0, 0, an('ap', 0, im('p-mina', 0, 0, 80))) + g(-34, 34, an('ap', 1.6, cris(18))) + g(34, 34, an('ap', 3, pel(1, 22))),
      () => g(0, -24, an('ap', .2, cris(30)) + g(20, 0, an('ap', .7, t('12', 0, 4, 12, Y)))) + [0, 1, 2].map(i => g(-28 + i * 28, 28, gente('') + g(0, -13, an('ap', 2.8, g(0, -13, t('+4', 0, 3, 8, V)))))).join('') + [0, 1, 2].map(i => g(0, -14, an('ir', 1.7, cris(9), `--x:${-28 + i * 28}px;--y:28px`))).join(''),
      () => g(-24, -8, an('ap', .2, caja(0, 0, 38, 38, '#4a3a12', 4) + pel(0, 30))) + g(-24, 22, an('ap', .8, t('aviso', 0, 0, 6.6, Y))) + g(24, -8, an('cae', 2.7, caja(0, 0, 38, 38, R, 4) + pel(0, 30))) + g(0, 40, an('ap', 4, an('vib', 4.2, t('¡Derrumbe!', 0, 0, 10, R)))),
      () => g(-24, -14, an('ap', .3, im('p-mina', 0, 0, 40))) + g(24, -14, an('ap', .9, nave(38))) + boton(-24, 22, 'Seguir', Y, 40) + boton(24, 22, 'Volver', H, 40) + toque(26, 24, 2.2, 38, 48),
      () => g(-24, -4, nave(34) + g(0, 26, an('ap', .4, cris(16))) + an('ap', 1, t('24', 0, -24, 10, V))) + g(24, -4, im('p-mina', 0, 0, 38) + g(0, 28, an('sale', 2.8, cris(16)))) + g(24, -30, an('ap', 3.2, t('0', 0, 3, 12, R)))],
    aduana: [
      () => g(0, 0, an('ap', 0, im('p-aduana', 0, 0, 74))) + g(-42, 30, an('ir', .8, `<g transform="rotate(48)">${nave(22)}</g>`, '--x:22px;--y:-14px')) + g(20, -40, an('ap', 2.2, caja(0, 0, 58, 12, H, 4) + t('No escondo nada', 0, 1.9, 5, N, 'f'))),
      () => g(-24, 0, an('su', .9, caja(0, 0, 42, 56, '#12452f', 4) + g(0, -8, caj(30)) + t('Legal', 0, 20, 7, H))) + g(24, 0, an('su', 2.6, caja(0, 0, 42, 56, '#5a1a2c', 4) + g(0, -8, im('a0', 0, 0, 28)) + t('Contrabando', 0, 20, 4.8, H))),
      () => g(0, 24, nave(34)) + [['¿Qué traes?', -20, -34, .2], ['¿Por qué sudas?', 14, -20, 1.2]].map(([s, x, y, d]) => g(x, y, an('ap', d, caja(0, 0, s.length * 2.8 + 6, 11, H, 4) + t(s, 0, 1.8, 4.8, N, 'f')))).join('') + g(0, -2, an('ap', 2.8, caja(0, 0, 54, 12, Y, 4) + t('Solo son galletas', 0, 1.9, 5.2, N, 'f'))),
      () => g(0, -20, nave(34)) + boton(-24, 20, 'Pasa', V, 42) + boton(24, 20, 'Revisar', Y, 42) + toque(26, 22, 1.6, 38, 48),
      () => g(-24, -4, gente('', H) + g(0, -18, an('ap', .4, t('+1', 0, 3, 12, V)))) + g(24, -4, nave(30) + g(0, -26, an('ap', 2.4, t('+2', 0, 3, 12, V)))) + an('ap', .4, t('le atinó', -24, 20, 5.4, H)) + an('ap', 2.4, t('los engañó', 24, 20, 5.4, H))],
    apagon: [
      () => g(0, 0, an('ap', 0, im('p-apagon', 0, 0, 80))),
      () => C1.map((c, i) => g(-26 + i % 3 * 26, -26 + Math.floor(i / 3) * 26, an('ap', i * .12, plato(24, c)))).join(''),
      () => cuarto(C1) + g(0, 0, an('na2', .5, caja(0, 0, 90, 90, '#02040a', 3))) + g(0, 0, an('ap', .9, svg(ARTE.peligro[3], 34))),
      () => cuarto(C2, i => i == 5 ? an('ap', 1.7, `<rect x="-12" y="-12" width="24" height="24" rx="3" fill="none" stroke="${V}" stroke-width="2.2"/>`) : '') + toque(28, 2, 1.2, 40, 44),
      () => g(-22, 0, an('ap', .3, t('+2', 0, 6, 24, V))) + g(24, 0, an('ap', 2, t('+1', 0, 6, 17, Y) + t('primero', 0, 20, 5.6, H)))]
  });
  /* segundos en que empieza cada escena en la narración, duración total y subtítulos */
  const D = {
    cepa: [[0, 6.72, 12.44, 18.7, 25.3], 32.4, 'Cepa Cero. Un virus entró a la nave, y alguien lo trajo a propósito.|Tu celular te da un papel secreto y un número. No se lo enseñes a nadie.|Cada ronda, el virus pasa a los números vecinos. Quien lo tenga dos rondas, queda fuera.|Platiquen, sospechen y mientan. Después, en secreto, toca a una persona.|El laboratorio busca a la persona inmune para hacer la cura. El sabotaje quiere quedarse con la nave. Confía en pocos.'],
    veinte: [[0, 5.45, 11.08, 16.76, 22], 27.5, 'Uno o Veinte. Aquí se apuesta con matemáticas.|Recibes cuatro números y tres operaciones. Un número solo lo ves tú.|Acomódalos para que la cuenta quede muy cerca de uno, o muy cerca de veinte.|Apuesta, iguala o retírate. Nadie sabe qué escondes.|El más cercano a cada meta se lleva medio bote. Si vas por las dos, es todo o nada.'],
    fauna: [[0, 6, 10.92, 17.58, 22.87], 27.4, 'Fauna Estelar. Cinco criaturas y una subasta a ciegas.|Tienes un trío secreto. Quieres verlo en línea sobre el tablero.|En cada turno salen dos criaturas. Pon créditos, en secreto, a la que te convenga.|Entra la que junte más. Quien puso más de ese lado elige la columna.|Cuida tus créditos: lo que pones se gasta, ganes o pierdas.'],
    panal: [[0, 6.28, 10.28, 14.36, 18.76], 23.6, 'Panal Estelar. Mira bien, porque los números van a desaparecer.|Memoriza el panal antes de que suene la alarma.|Los números se cubren con letras y aparece una meta.|Busca celdas juntas, en línea, que sumen esa meta.|Si la tienes, tócalo antes que nadie. Si fallas, pierdes un punto.'],
    aterriza: [[0, 7.36, 11.96, 16.84, 21.94], 25, 'Aterrizaje. Hay muchos planetas, pero en cada uno cabe una sola nave.|Todos eligen un planeta al mismo tiempo, en secreto.|Si aterrizas sin compañía, ganas los puntos que marca el planeta.|Si dos naves eligen el mismo, chocan y nadie gana nada.|¿Vas por el grande, o piensas en lo que harán los demás?'],
    eco: [[0, 5.98, 10.86, 14.76, 20.31], 22.8, 'Eco. La nave repite una señal, y tú tienes que recordarla.|Las luces se encienden en orden. Solo las verás una vez.|Cuando se apaguen, repite la señal en tu pantalla.|Cada ronda es más larga. Y a veces, hay que repetirla al revés.|Un solo error, y la señal se pierde.'],
    turbo: [[0, 6.2, 10.52, 14.7, 19.02], 22.2, 'Hiperreflejos. Aquí gana quien lee, piensa y toca más rápido.|Aparece una orden. Cúmplela en cuanto la entiendas.|Cuidado: los colores engañan y las órdenes cambian.|Y cuando diga que no toques nada, no toques nada.|Quien se equivoca, o llega al último, pierde un escudo.'],
    boveda: [[0, 6.04, 12.5, 16.78, 20.9], 26.2, 'La Bóveda. Está cerrada, y solo se abre pensando.|En cada ronda aparece un problema: una clave, una balanza, un testigo que miente.|Todas las pistas están a la vista. No hace falta adivinar.|Escribe tu respuesta. Quien abre primero gana más puntos.|Si fallas, el teclado se bloquea y pierdes un punto. Piensa antes de tocar.'],
    medio: [[0.0, 4.8, 8.25, 12.32, 18.52], 22.21, 'Punto Medio. Aquí no gana el más alto, ni el más bajo. Gana el de en medio.|En secreto, elige un número del uno al treinta.|Si dos personas eligen el mismo, sus números se cancelan.|Los demás se forman de menor a mayor. El de en medio gana tres puntos, y los de junto ganan uno.|Entonces piensa: ¿qué número van a elegir los demás?'],
    mina: [[0.0, 4.56, 9.63, 15.75, 20.7], 25.9, 'Mina Estelar. Un asteroide lleno de cristales, y también de peligros.|En cada paso aparecen cristales, y se reparten entre quienes siguen adentro.|Si sale un peligro, es solo un aviso. Si sale el mismo por segunda vez, la mina se derrumba.|En secreto, decide: ¿sigues adentro, o vuelves a la nave con lo que llevas?|Lo que guardas en la nave es tuyo. Lo que traes en la mina, se puede perder.'],
    aduana: [[0.0, 5.26, 10.34, 15.5, 19.84], 25.24, 'Aduana. Una nave quiere pasar, y su capitán jura que no trae nada escondido.|Cuando te toca ser capitán, eliges en secreto: carga legal, o contrabando.|Los demás te hacen preguntas. Puedes decir la verdad, o mentir con toda calma.|Después, cada quien decide: dejarte pasar, o revisar la nave.|Quien le atina gana un punto. Y el capitán gana por cada persona que se equivoca.'],
    apagon: [[0.0, 3.32, 6.67, 8.84, 12.57], 17.24, 'Apagón. Mira muy bien todo lo que hay en la nave.|Memoriza cada cosa y el lugar donde está.|De pronto, se va la luz.|Cuando regresa, algo cambió. Encuéntralo y tócalo.|Acertar vale dos puntos, y quien lo encuentra primero gana uno más.']
  };
  const ANTES = 1.4, DESPUES = 1.6; // la portada del video y el respiro final
  return {
    ANTES, dura: k => D[k][1] + ANTES + DESPUES,
    /* seg = segundos desde que empezó el video */
    cuadro(k, seg) {
      const s = seg - ANTES, [ini, , txt] = D[k]; if (s < -.15) return { i: -1, sub: 'Cómo se juega', svg: `<svg viewBox="-51 -50 102 100">${an('ap', 0, im('p-' + k, 0, 0, 78))}</svg>` };
      let i = 4; while (i && s < ini[i] - .15) i--; return { i, sub: txt.split('|')[i], svg: () => `<svg viewBox="-51 -50 102 100">${E[k][i]()}</svg>` };
    }
  };
})();
