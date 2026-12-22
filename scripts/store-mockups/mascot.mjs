// Inserts de la mascotte (variante --mascotte), une mise en scene par capture :
// - "head" : assets/logo_head.png, qui espionne de derriere le telephone ;
// - "bust" : assets/logo_transparent.png (tete + buste), qui surgit du bas ;
// - "paw" / "tail" : dessins SVG (mascot-art.mjs) dans les couleurs du logo ;
// - "infinity" : le symbole des lunettes, en violet lumineux.
//
// Positions en px dans l'image 1080 x 1920. Telephone : x 154 a 926, haut a y 476.
// layer "back" = derriere le telephone, "front" = devant.
import { infinitySvg, pawSvg, tailSvg } from './mascot-art.mjs';

// Patte accrochee : bord haut (rotate 0), bord droit (90) ou gauche (-90).
const PAW_W = 215;
const PAW_H = (PAW_W * 210) / 220;
const EDGE = (92 / 210) * PAW_H; // hauteur du bord dans le dessin
const pawTop = (x) => ({ kind: 'paw', layer: 'front', left: x, top: 476 - EDGE + 4, rotate: 0 });
const pawRight = (y) => ({ kind: 'paw', layer: 'front', left: 926 - (PAW_H / 2 - EDGE) - PAW_W / 2 - 4, top: y, rotate: 90 });
const pawLeft = (y) => ({ kind: 'paw', layer: 'front', left: 154 + (PAW_H / 2 - EDGE) - PAW_W / 2 + 4, top: y, rotate: -90 });

export const DECOR = {
  menu: [
    pawTop(215),
    pawTop(650),
    { kind: 'tail', layer: 'front', left: 850, top: 1380, width: 320, rotate: -32, bend: -0.8 },
  ],
  reveal: [
    { kind: 'head', layer: 'back', left: 700, top: 860, size: 400, rotate: 22 },
    pawRight(1120),
    { kind: 'tail', layer: 'front', left: -170, top: 1400, width: 320, rotate: 32, bend: 0.8 },
    { kind: 'infinity', left: 20, top: 640, size: 150, rotate: -18 },
  ],
  playing: [
    pawRight(860),
    pawRight(1060),
    { kind: 'bust', layer: 'front', left: -170, size: 460, rotate: 9 },
  ],
  end: [
    { kind: 'bust', layer: 'front', left: 760, size: 480, rotate: -9 },
    { kind: 'infinity', left: 10, top: 1330, size: 150, rotate: 14 },
    { kind: 'infinity', left: 930, top: 1150, size: 110, rotate: -16 },
  ],
  settings: [
    { kind: 'head', layer: 'back', left: -50, top: 1000, size: 400, rotate: -22 },
    pawLeft(1300),
    { kind: 'tail', layer: 'front', left: 850, top: 1400, width: 320, rotate: -32, bend: -0.8 },
  ],
  roles: [
    pawTop(432),
    { kind: 'tail', layer: 'front', left: -175, top: 1340, width: 340, rotate: 32, bend: 0.8 },
    { kind: 'infinity', left: 915, top: 1230, size: 130, rotate: 16 },
  ],
  themes: [
    pawLeft(980),
    { kind: 'bust', layer: 'front', left: 760, size: 460, rotate: -9 },
    { kind: 'infinity', left: 10, top: 1470, size: 140, rotate: -14 },
  ],
};

export const MASCOT_FILES = {
  'mascot-head.png': '../../assets/logo_head.png',
  'mascot-bust.png': '../../assets/logo_transparent.png',
};

const SHADOW = 'filter:drop-shadow(0 12px 20px rgba(36,31,61,.30))';

export function decorHtml(screen, layer) {
  return (DECOR[screen] ?? [])
    .filter((item) => (item.layer ?? 'front') === layer)
    .map((item, i) => {
      const id = `${screen}-${layer}-${i}`;
      const place = (top, width, height, origin = 'center') =>
        `position:absolute;left:${item.left}px;top:${top}px;width:${width}px;height:${height}px;transform:rotate(${item.rotate}deg);transform-origin:${origin}`;
      switch (item.kind) {
        case 'bust':
          // Le dessin du buste est coupe net en bas : on le colle au bas de l'image.
          return `<img src="/mascot-bust.png" style="${place(1920 - item.size + 24, item.size, item.size, 'bottom center')};${SHADOW}">`;
        case 'head':
          return `<img src="/mascot-head.png" style="${place(item.top, item.size, item.size)};${SHADOW}">`;
        case 'paw':
          return `<div style="${place(item.top, PAW_W, PAW_H)};${SHADOW}">${pawSvg(id).replace('<svg ', '<svg width="100%" height="100%" ')}</div>`;
        case 'tail':
          return `<div style="${place(item.top, item.width, (item.width * 760) / 400, 'bottom center')};${SHADOW}">${tailSvg(id, item.bend).replace('<svg ', '<svg width="100%" height="100%" ')}</div>`;
        case 'infinity':
          return `<div style="${place(item.top, item.size * 2, item.size)}">${infinitySvg(id).replace('<svg ', '<svg width="100%" height="100%" overflow="visible" ')}</div>`;
        default:
          return '';
      }
    })
    .join('\n');
}
