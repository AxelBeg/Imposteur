// Elements de la mascotte dessines en SVG, dans les couleurs du logo
// (assets/logo_head.png) : queue rayee touffue et pattes aux griffes claires.

const C = {
  greyLight: '#B9B5C4',
  grey: '#8F8A9B',
  greyDark: '#5F5A6B',
  black: '#1F1D24',
  blackSoft: '#3A3741',
  white: '#F4F2F8',
  claw: '#ECE9F4',
  clawShade: '#B8B3C6',
};

const fmt = (n) => Math.round(n * 10) / 10;

function cubic(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const pt = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
  const d = (k) => 3 * u * u * (p1[k] - p0[k]) + 6 * u * t * (p2[k] - p1[k]) + 3 * t * t * (p3[k] - p2[k]);
  const dx = d(0);
  const dy = d(1);
  const len = Math.hypot(dx, dy) || 1;
  return { x: pt(0), y: pt(1), tx: dx / len, ty: dy / len, nx: -dy / len, ny: dx / len };
}

// Queue : base en bas du viewBox (400 x 720), pointe en haut. `bend` incurve la queue.
export function tailSvg(id, bend = 1) {
  const P = [[200, 760], [200 - 120 * bend, 540], [200 + 140 * bend, 260], [200 - 10 * bend, 70]];
  const N = 180;
  // Profil touffu : large au milieu, pointe arrondie.
  const width = (t) => {
    const body = 128 + 120 * Math.sin(Math.PI * Math.min(1, t / 0.92) * 0.78);
    if (t < 0.8) return body;
    const k = (t - 0.8) / 0.2;
    return body * Math.sqrt(Math.max(0, 1 - k * k)) + 2;
  };
  const S = Array.from({ length: N + 1 }, (_, i) => ({ ...cubic(...P, i / N), t: i / N }));
  const edge = (sign) => S.map((s) => {
    const w = width(s.t) / 2;
    return { x: s.x + sign * s.nx * w, y: s.y + sign * s.ny * w, s };
  });
  // Meches : chaque segment du bord devient une touffe effilee qui pointe vers la pointe.
  const tufts = (pts, sign) => {
    let d = '';
    let last = 0;
    const step = 7;
    for (let i = 0; i + step < pts.length; i += step) {
      const a = pts[i];
      const b = pts[i + step];
      const s = b.s;
      const reach = 16 + 8 * Math.sin(i * 1.7);
      const tipX = b.x + sign * s.nx * reach + s.tx * 16;
      const tipY = b.y + sign * s.ny * reach + s.ty * 16;
      const ctrlX = (a.x + b.x) / 2 + sign * s.nx * reach * 0.9;
      const ctrlY = (a.y + b.y) / 2 + sign * s.ny * reach * 0.9;
      d += ` Q${fmt(ctrlX)},${fmt(ctrlY)} ${fmt(tipX)},${fmt(tipY)} L${fmt(b.x)},${fmt(b.y)}`;
      last = i + step;
    }
    // Derniers points jusqu'a la pointe, sans touffe (arrondi propre).
    for (let i = last + 1; i < pts.length; i += 1) d += ` L${fmt(pts[i].x)},${fmt(pts[i].y)}`;
    return d;
  };
  const left = edge(1);
  const right = edge(-1);
  const rightRev = [...right].reverse();
  const outline = `M${fmt(left[0].x)},${fmt(left[0].y)}${tufts(left, 1)} L${fmt(rightRev[0].x)},${fmt(rightRev[0].y)}${tufts(rightRev, -1)} Z`;

  const ring = (a, b) => {
    const ia = Math.round(a * N);
    const ib = Math.min(N, Math.round(b * N));
    const far = (i, sign) => {
      const s = S[i];
      const w = width(s.t) / 2 + 40;
      return `${fmt(s.x + sign * s.nx * w)},${fmt(s.y + sign * s.ny * w)}`;
    };
    const bulge = (i) => `${fmt(S[i].x + S[i].tx * 22)},${fmt(S[i].y + S[i].ty * 22)}`;
    return `<path d="M${far(ia, 1)} L${far(ib, 1)} Q${bulge(ib)} ${far(ib, -1)} L${far(ia, -1)} Q${bulge(ia)} ${far(ia, 1)} Z" fill="url(#${id}-dark)"/>`;
  };
  const rings = [[0.1, 0.22], [0.34, 0.46], [0.58, 0.7], [0.82, 1]].map(([a, b]) => ring(a, b)).join('');
  const spine = (offset) =>
    S.filter((_, i) => i % 4 === 0)
      .map((s) => `${fmt(s.x + s.nx * width(s.t) * offset)},${fmt(s.y + s.ny * width(s.t) * offset)}`)
      .join(' L');

  return `<svg viewBox="0 0 400 760" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="${id}-clip"><path d="${outline}"/></clipPath>
    <linearGradient id="${id}-grey" x1="0" y1="1" x2="0.3" y2="0">
      <stop offset="0" stop-color="${C.grey}"/><stop offset="1" stop-color="${C.greyLight}"/>
    </linearGradient>
    <linearGradient id="${id}-dark" x1="0" y1="1" x2="0.3" y2="0">
      <stop offset="0" stop-color="${C.black}"/><stop offset="1" stop-color="${C.blackSoft}"/>
    </linearGradient>
    <filter id="${id}-blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="22"/></filter>
    <filter id="${id}-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10"/></filter>
  </defs>
  <g clip-path="url(#${id}-clip)">
    <rect width="400" height="760" fill="url(#${id}-grey)"/>
    ${rings}
    <circle cx="${fmt(S[N].x)}" cy="${fmt(S[N].y)}" r="70" fill="url(#${id}-dark)"/>
    <path d="M${spine(-0.45)}" fill="none" stroke="#100d16" stroke-opacity=".6" stroke-width="70" filter="url(#${id}-blur)"/>
    <path d="M${spine(0.22)}" fill="none" stroke="#ffffff" stroke-opacity=".3" stroke-width="30" filter="url(#${id}-soft)"/>
  </g>
</svg>`;
}

// Patte accrochee a un bord (le bord est a y = 92 dans le viewBox 220 x 210) :
// avant-bras en fourrure grise au-dessus, doigts noirs fins qui passent
// par-dessus le bord, griffes claires recourbees.
export function pawSvg(id) {
  const fingers = [
    { x: 64, len: 58, tilt: -9 },
    { x: 94, len: 70, tilt: -3 },
    { x: 124, len: 70, tilt: 3 },
    { x: 154, len: 56, tilt: 10 },
  ];
  const finger = ({ x, len, tilt }) => {
    const w = 25;
    const top = 88;
    const bottom = top + len;
    return `<g transform="rotate(${tilt} ${x} ${top})">
      <path d="M${x - w / 2},${top} L${x - w / 2 + 2},${bottom - w / 2} A${w / 2 - 2},${w / 2} 0 0 0 ${x + w / 2 - 2},${bottom - w / 2} L${x + w / 2},${top} Z" fill="url(#${id}-finger)"/>
      <path d="M${x - 6},${top + 8} Q${x - 8},${top + len * 0.5} ${x - 5},${bottom - 14}" stroke="#fff" stroke-opacity=".18" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M${x - 7},${bottom - 4} Q${x - 4},${bottom + 22} ${x + 7},${bottom + 24} Q${x + 2},${bottom + 10} ${x + 7},${bottom - 4} Z" fill="url(#${id}-claw)"/>
    </g>`;
  };
  // Avant-bras en fourrure : touffes effilees sur les cotes, frange vers le bas.
  const fringe = Array.from({ length: 9 }, (_, i) => {
    const x = 58 + i * 12;
    return `L${x + 6},${90 + (i % 2) * 6} L${x + 12},78`;
  }).join(' ');
  const arm = `M72,0 L66,22 Q54,24 46,34 Q56,34 62,38 L60,50 Q48,54 42,64 Q52,64 58,66 L58,78 ${fringe}
    L162,66 Q168,64 178,64 Q172,54 160,50 L158,38 Q164,34 174,34 Q166,24 154,22 L148,0 Z`;
  return `<svg viewBox="0 0 220 210" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="${id}-arm" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.greyDark}"/><stop offset=".42" stop-color="${C.greyLight}"/><stop offset="1" stop-color="${C.greyDark}"/>
    </linearGradient>
    <radialGradient id="${id}-finger" cx=".3" cy=".25" r=".95">
      <stop offset="0" stop-color="#4C4855"/><stop offset=".5" stop-color="${C.black}"/><stop offset="1" stop-color="#0D0B11"/>
    </radialGradient>
    <linearGradient id="${id}-claw" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.claw}"/><stop offset="1" stop-color="${C.clawShade}"/>
    </linearGradient>
    <linearGradient id="${id}-back" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${C.blackSoft}"/><stop offset="1" stop-color="${C.black}"/>
    </linearGradient>
    <linearGradient id="${id}-fadeg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#000"/><stop offset=".55" stop-color="#fff"/>
    </linearGradient>
    <mask id="${id}-fade"><rect width="220" height="210" fill="url(#${id}-fadeg)"/></mask>
  </defs>
  <path d="M50,96 Q48,78 70,76 L150,76 Q172,78 170,96 L170,104 L50,104 Z" fill="url(#${id}-back)"/>
  <path d="${arm}" fill="url(#${id}-arm)" mask="url(#${id}-fade)"/>
  ${fingers.map(finger).join('')}
</svg>`;
}

// Symbole infini lumineux, comme dans les lunettes du logo : trait blanc, halo violet.
export function infinitySvg(id) {
  const d = 'M100,50 C124,14 182,14 182,50 C182,86 124,86 100,50 C76,14 18,14 18,50 C18,86 76,86 100,50 Z';
  return `<svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg">
  <defs><filter id="${id}-glow" x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation="9"/></filter></defs>
  <path d="${d}" fill="none" stroke="#7C3AED" stroke-width="30" stroke-opacity=".75" filter="url(#${id}-glow)"/>
  <path d="${d}" fill="none" stroke="#A78BFA" stroke-width="16"/>
  <path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="8"/>
</svg>`;
}
