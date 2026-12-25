/* Dibujos propios, hechos con figuras simples. */
const ARTE = (() => {
  const s = (d, v = '0 0 100 100', c = '') => `<svg viewBox="${v}" class="${c}" aria-hidden="true">${d}</svg>`;
  const N = '#15131f';
  const casco = s(`<path fill="#ffc52e" d="M50 4a26 26 0 0 1 26 26H50z"/><path fill="#ef5b3c" d="M50 4a26 26 0 0 0-26 26h26z"/><path fill="#fff" d="M18 62a32 32 0 0 1 64 0v34H60V74H40v22H18z"/><path fill="${N}" d="M27 54h46v9H27z"/><path fill="#3a49e0" d="M18 78h16v18H18zM66 78h16v18H66z"/>`);
  const j = {
    cepa: s(`<circle cx="50" cy="50" r="27" fill="${N}"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<g transform="rotate(${a} 50 50)"><path fill="${N}" d="M47 10h6v16h-6z"/><circle cx="50" cy="9" r="7" fill="#ef5b3c"/></g>`).join('')}<circle cx="41" cy="43" r="8" fill="#d3ec4c"/><circle cx="60" cy="57" r="6" fill="#d3ec4c"/><circle cx="57" cy="38" r="3.5" fill="#fff"/>`),
    veinte: s(`<g transform="rotate(-11 38 54)"><rect x="12" y="16" width="46" height="68" rx="6" fill="${N}"/><path fill="#ffc52e" d="M30 32h12v38H31V44h-6v-8z"/></g><g transform="rotate(9 66 54)"><rect x="42" y="18" width="48" height="68" rx="6" fill="#fff"/><circle cx="66" cy="52" r="15" fill="none" stroke="#3a49e0" stroke-width="8"/><path fill="${N}" d="M48 24h10v4H48zM74 76h10v4H74z"/></g>`),
    fauna: s(`<path fill="#ff9b3d" d="M14 86V44a36 36 0 0 1 72 0v42z"/><path fill="${N}" d="M14 44V12l24 14zM86 44V12L62 26z"/><circle cx="36" cy="50" r="8" fill="#fff"/><circle cx="64" cy="50" r="8" fill="#fff"/><circle cx="36" cy="50" r="3.6" fill="${N}"/><circle cx="64" cy="50" r="3.6" fill="${N}"/><path fill="${N}" d="M42 64h16L50 74z"/><circle cx="24" cy="70" r="4" fill="${N}"/><circle cx="76" cy="70" r="4" fill="${N}"/><circle cx="50" cy="26" r="4" fill="${N}"/>`),
    panal: s([[50, 20, '#ffc52e'], [24, 35, '#fff'], [76, 35, '#fff'], [50, 50, '#ef5b3c'], [24, 65, '#ffc52e'], [76, 65, '#ffc52e'], [50, 80, '#fff']].map(([x, y, c]) => `<path fill="${c}" d="M${x - 8} ${y - 14}h16l8 14-8 14h-16l-8-14z"/>`).join(''))
  };
  /* papeles de Cepa Cero */
  const rol = {
    sab: s(`<path fill="${N}" d="M12 40h76v20a26 26 0 0 1-38 14A26 26 0 0 1 12 60z"/><path fill="#d3ec4c" d="M22 48h22a11 11 0 0 1-22 0zM56 48h22a11 11 0 0 1-22 0z"/><path fill="#ef5b3c" d="M26 34a24 24 0 0 1 48 0z"/>`),
    lab: s(`<path fill="#fff" d="M38 10h24v28l24 44a8 8 0 0 1-7 10H21a8 8 0 0 1-7-10l24-44z"/><path fill="#3a49e0" d="M27 58h46l13 24a8 8 0 0 1-7 10H21a8 8 0 0 1-7-10z"/><path fill="${N}" d="M34 8h32v8H34z"/><circle cx="42" cy="74" r="6" fill="#fff"/><circle cx="60" cy="68" r="4" fill="#fff"/>`),
    pol: s(`<path fill="#3a49e0" d="M50 6l38 14v26c0 24-16 38-38 48C28 84 12 70 12 46V20z"/><path fill="#ffc52e" d="M50 26l7 15 16 2-12 11 3 17-14-8-14 8 3-17-12-11 16-2z"/>`),
    per: s(`<rect x="8" y="28" width="84" height="56" rx="8" fill="${N}"/><path fill="${N}" d="M32 28l6-14h24l6 14z"/><circle cx="50" cy="56" r="21" fill="#fff"/><circle cx="50" cy="56" r="12" fill="#ef5b3c"/><circle cx="80" cy="39" r="5" fill="#ffc52e"/>`),
    coy: s(`<path fill="#ef5b3c" d="M10 8l26 24h28L90 8v44L50 94 10 52z"/><path fill="#fff" d="M30 62l20 32 20-32-20 8z"/><path fill="${N}" d="M24 46l18 6-12 6zM76 46l-18 6 12 6zM43 82h14l-7 9z"/>`),
    civ: s(`<circle cx="50" cy="30" r="21" fill="#fff"/><path fill="#fff" d="M12 94a38 38 0 0 1 76 0z"/><path fill="${N}" d="M12 94a38 38 0 0 1 38-38v38z" opacity=".16"/><circle cx="43" cy="30" r="3" fill="${N}"/><circle cx="57" cy="30" r="3" fill="${N}"/>`)
  };
  /* animales de Fauna */
  const ojo = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${N}"/><circle cx="${x + r / 3}" cy="${y - r / 3}" r="${r / 3}" fill="#fff"/>`;
  const animal = [
    s(`${[-1, 1].map(d => `<g transform="translate(50 0) scale(${d} 1)"><path stroke="#c7305f" stroke-width="9" stroke-linecap="round" d="M30 40l14-14M34 52h14M30 64l14 12"/></g>`).join('')}<ellipse cx="50" cy="54" rx="36" ry="30" fill="#ff9dbb"/>${ojo(32, 50)}${ojo(68, 50)}<path fill="none" stroke="${N}" stroke-width="4" stroke-linecap="round" d="M38 64q12 10 24 0"/>`),
    s(`<path fill="#0b8f5b" d="M50 8a34 34 0 0 1 34 34v26a26 26 0 0 1-26 26H42a26 26 0 0 1-26-26V42A34 34 0 0 1 50 8z"/><path fill="#e2342f" d="M30 74h40v6a14 14 0 0 1-14 14H44a14 14 0 0 1-14-14z"/><path fill="#6be3a4" d="M36 4l14 16L64 4l2 20H34z"/><path fill="#ffc52e" d="M36 52h28L50 70z"/>${ojo(33, 42, 7)}${ojo(67, 42, 7)}`),
    s(`<circle cx="22" cy="24" r="14" fill="#c77a10"/><circle cx="78" cy="24" r="14" fill="#c77a10"/><circle cx="50" cy="54" r="38" fill="#ffb52b"/><g fill="${N}"><circle cx="50" cy="25" r="5"/><circle cx="35" cy="29" r="3.5"/><circle cx="65" cy="29" r="3.5"/><circle cx="19" cy="60" r="4"/><circle cx="81" cy="60" r="4"/><circle cx="26" cy="74" r="4"/><circle cx="74" cy="74" r="4"/><path d="M42 60h16l-8 9z"/></g><path fill="none" stroke="${N}" stroke-width="4" stroke-linecap="round" d="M39 74q11 8 22 0"/>${ojo(34, 47)}${ojo(66, 47)}`),
    s(`<circle cx="30" cy="24" r="15" fill="#2f6fd0"/><circle cx="70" cy="24" r="15" fill="#2f6fd0"/><rect x="14" y="28" width="72" height="62" rx="24" fill="#2f6fd0"/><path fill="#fff" d="M18 66h64l-6 11-7-11-6 11-7-11-6 11-7-11-6 11-7-11-6 11z"/><circle cx="30" cy="24" r="8" fill="#fff"/><circle cx="70" cy="24" r="8" fill="#fff"/><circle cx="31" cy="25" r="4" fill="${N}"/><circle cx="71" cy="25" r="4" fill="${N}"/><circle cx="42" cy="50" r="3" fill="${N}"/><circle cx="58" cy="50" r="3" fill="${N}"/>`),
    s(`<path fill="none" stroke="#6d4527" stroke-width="7" stroke-linecap="round" d="M36 34L24 8M30 22L14 18M64 34L76 8M70 22l16-4"/><path fill="#a8683a" d="M8 42l22-4v14zM92 42l-22-4v14z"/><path fill="#a8683a" d="M26 40a24 24 0 0 1 48 0l-8 42a16 16 0 0 1-32 0z"/><path fill="#f3dcc2" d="M36 70h28l-3 14a11 11 0 0 1-22 0z"/><ellipse cx="50" cy="72" rx="8" ry="6" fill="${N}"/>${ojo(38, 50, 5)}${ojo(62, 50, 5)}`)
  ];
  const palo = [
    s(`<path fill="currentColor" d="M20 74l8-42 26-14 28 20 2 38-30 10z"/>`), s(`<path fill="currentColor" d="M50 6l13 29 31 4-23 21 6 32-27-16-27 16 6-32L6 39l31-4z"/>`),
    s(`<path fill="currentColor" d="M62 8a43 43 0 1 0 30 58A36 36 0 0 1 62 8z"/>`), s(`<circle cx="50" cy="50" r="24" fill="currentColor"/><path stroke="currentColor" stroke-width="9" stroke-linecap="round" d="M50 6v9M50 85v9M6 50h9M85 50h9M19 19l6 6M75 75l6 6M81 19l-6 6M25 75l-6 6"/>`)
  ];
  return { casco, j, rol, animal, palo };
})();
