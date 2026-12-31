/* Dibujos propios, hechos con figuras simples. */
const ARTE = (() => {
  const s = (d, v = '0 0 100 100', c = '') => `<svg viewBox="${v}" class="${c}" aria-hidden="true">${d}</svg>`;
  const N = '#05070f';
  const casco = s(`<path fill="#ffc52e" d="M50 4a26 26 0 0 1 26 26H50z"/><path fill="#ef5b3c" d="M50 4a26 26 0 0 0-26 26h26z"/><path fill="#fff" d="M18 62a32 32 0 0 1 64 0v34H60V74H40v22H18z"/><path fill="${N}" d="M27 54h46v9H27z"/><path fill="#3a49e0" d="M18 78h16v18H18zM66 78h16v18H66z"/>`);
  const foto = f => `<img src="img/${f}.webp" alt="" draggable="false">`;
  const j = Object.fromEntries(['cepa', 'veinte', 'fauna', 'panal', 'aterriza', 'eco', 'turbo', 'boveda', 'medio', 'mina', 'aduana', 'apagon'].map(k => [k, foto('p-' + k)]));
  const nave = s('<path fill="#ff6b35" d="M38 74h24L50 98z"/><path fill="#ffd23f" d="M43 74h14l-7 14z"/><path fill="#eaf2ff" d="M50 4c16 14 20 34 18 70H32C30 38 34 18 50 4z"/><path fill="#ff3d4f" d="M50 4c7 6 12 14 15 24H35C38 18 43 10 50 4zM32 50L16 80l17-6zM68 50l16 30-17-6z"/><circle cx="50" cy="46" r="9" fill="#13203c"/><circle cx="50" cy="46" r="5" fill="#5cc8ff"/>');
  const escudo = s('<path fill="currentColor" d="M50 5l38 13v28c0 24-16 39-38 49C28 85 12 70 12 46V18z"/><path fill="#fff" opacity=".35" d="M50 5v90C28 85 12 70 12 46V18z"/>');
  /* papeles de Cepa Cero */
  const rol = {
    sab: s(`<path fill="${N}" d="M12 40h76v20a26 26 0 0 1-38 14A26 26 0 0 1 12 60z"/><path fill="#d3ec4c" d="M22 48h22a11 11 0 0 1-22 0zM56 48h22a11 11 0 0 1-22 0z"/><path fill="#ef5b3c" d="M26 34a24 24 0 0 1 48 0z"/>`),
    lab: s(`<path fill="#fff" d="M38 10h24v28l24 44a8 8 0 0 1-7 10H21a8 8 0 0 1-7-10l24-44z"/><path fill="#3a49e0" d="M27 58h46l13 24a8 8 0 0 1-7 10H21a8 8 0 0 1-7-10z"/><path fill="${N}" d="M34 8h32v8H34z"/><circle cx="42" cy="74" r="6" fill="#fff"/><circle cx="60" cy="68" r="4" fill="#fff"/>`),
    pol: s(`<path fill="#3a49e0" d="M50 6l38 14v26c0 24-16 38-38 48C28 84 12 70 12 46V20z"/><path fill="#ffc52e" d="M50 26l7 15 16 2-12 11 3 17-14-8-14 8 3-17-12-11 16-2z"/>`),
    per: s(`<rect x="8" y="28" width="84" height="56" rx="8" fill="${N}"/><path fill="${N}" d="M32 28l6-14h24l6 14z"/><circle cx="50" cy="56" r="21" fill="#fff"/><circle cx="50" cy="56" r="12" fill="#ef5b3c"/><circle cx="80" cy="39" r="5" fill="#ffc52e"/>`),
    coy: s(`<path fill="#ef5b3c" d="M10 8l26 24h28L90 8v44L50 94 10 52z"/><path fill="#fff" d="M30 62l20 32 20-32-20 8z"/><path fill="${N}" d="M24 46l18 6-12 6zM76 46l-18 6 12 6zM43 82h14l-7 9z"/>`),
    civ: s(`<circle cx="50" cy="30" r="21" fill="#fff"/><path fill="#fff" d="M12 94a38 38 0 0 1 76 0z"/><path fill="${N}" d="M12 94a38 38 0 0 1 38-38v38z" opacity=".16"/><circle cx="43" cy="30" r="3" fill="${N}"/><circle cx="57" cy="30" r="3" fill="${N}"/>`)
  };
  const animal = [0, 1, 2, 3, 4].map(a => foto('a' + a));
  const palo = [
    s(`<path fill="currentColor" d="M20 74l8-42 26-14 28 20 2 38-30 10z"/>`), s(`<path fill="currentColor" d="M50 6l13 29 31 4-23 21 6 32-27-16-27 16 6-32L6 39l31-4z"/>`),
    s(`<path fill="currentColor" d="M62 8a43 43 0 1 0 30 58A36 36 0 0 1 62 8z"/>`), s(`<circle cx="50" cy="50" r="24" fill="currentColor"/><path stroke="currentColor" stroke-width="9" stroke-linecap="round" d="M50 6v9M50 85v9M6 50h9M85 50h9M19 19l6 6M75 75l6 6M81 19l-6 6M25 75l-6 6"/>`)
  ];
  /* peligros de Mina Estelar, en el orden de JUEGOS.mina.PELIGRO */
  const peligro = [
    s(`<path stroke="#ff6b35" stroke-width="7" stroke-linecap="round" d="M58 34L86 8M70 46L94 26M44 26L62 6"/><path fill="#9a7f78" d="M18 50l16-18 24 4 12 20-6 24-22 12-24-10z"/><circle cx="36" cy="54" r="6" fill="#5d4843"/><circle cx="52" cy="68" r="5" fill="#5d4843"/>`),
    s(`<path fill="none" stroke="#c46bff" stroke-width="22" stroke-linecap="round" d="M14 84c26 6 34-10 30-26S50 26 70 30"/><circle cx="74" cy="32" r="17" fill="#c46bff"/><circle cx="80" cy="32" r="10" fill="${N}"/><path fill="#fff" d="M74 24l4 6 4-7 4 7 3-5v-3H74zM74 40l4-6 4 7 4-7 3 5v3H74z"/>`),
    s('<g fill="#9be34a"><circle cx="34" cy="58" r="20"/><circle cx="58" cy="44" r="24"/><circle cx="72" cy="64" r="18"/><circle cx="48" cy="72" r="18"/></g><g fill="#05070f"><circle cx="46" cy="52" r="6"/><circle cx="66" cy="52" r="6"/><path d="M46 70h20v6H46z"/></g>'),
    s('<path fill="#ffd23f" d="M58 4L20 56h24l-8 40 44-56H54z"/>'),
    s('<path fill="#8a3a26" d="M8 92l28-56h28l28 56z"/><path fill="#ff6b35" d="M36 36h28l8 16-10 8-8-6-6 14-8-16-10 6z"/><path fill="#ffd23f" d="M50 6c10 12 8 18 4 26h-8c-6-8-4-16 4-26z"/>')
  ];
  const cristal = s('<path fill="#19c8cc" d="M50 4l24 26-10 62H36L26 30z"/><path fill="#8ff5f0" d="M50 4L26 30l18 4zM36 92l8-58h12l-6 58z"/>');
  const caja = s('<path fill="#d58b2c" d="M10 30l40-16 40 16v44L50 92 10 74z"/><path fill="#f3b451" d="M10 30l40-16 40 16-40 16z"/><path fill="#a3631a" d="M50 46v46l40-18V30z"/><path fill="#fff" d="M42 27l16 6v12l-8 3-8-3z" opacity=".75"/>');
  /* cosas de Apagón: planetas, criaturas y objetos fáciles de distinguir */
  const cosas = [j.cepa, j.panal, j.turbo, j.veinte, j.eco, j.boveda, j.medio, j.mina, ...[0, 1, 2, 3, 4].map(a => foto('a' + a)), nave, casco, peligro[0], peligro[3], caja, cristal, rol.per];
  return { casco, peligro, cristal, caja, cosas, nave, escudo, foto, j, rol, animal, palo };
})();
