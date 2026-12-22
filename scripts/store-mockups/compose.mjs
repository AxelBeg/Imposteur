// Pose chaque capture dans un telephone generique, sous son titre, en 1080 x 1920
// (fond blanc, titre dans la police et le violet de l'app).
import puppeteer from 'puppeteer-core';
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { decorHtml, MASCOT_FILES } from './mascot.mjs';
import { serve } from './serve.mjs';

// --mascotte : variante de test avec les inserts de la mascotte, dans out-mascotte/.
const MASCOT = process.argv.includes('--mascotte');
const OUT = MASCOT ? 'out-mascotte' : 'out';

// Ordre du Store : l'argument principal d'abord.
const SHOTS = [
  { screen: 'menu', fr: 'Près de 80&nbsp;000 parties possibles', en: 'Over 80,000 possible games' },
  { screen: 'reveal', fr: 'Un seul téléphone, chacun son mot', en: 'One phone is all you need' },
  { screen: 'playing', fr: 'Débattez, bluffez, éliminez&nbsp;!', en: 'Debate, bluff, eliminate!' },
  { screen: 'end', fr: "L'imposteur a encore gagné&nbsp;!", en: 'The impostor wins again!' },
  { screen: 'settings', fr: 'Choisissez la proximité des mots', en: 'Choose how close the words are' },
  { screen: 'roles', fr: 'Citoyens, imposteurs et fantômes', en: 'Civilians, impostors and ghosts' },
  { screen: 'themes', fr: '6&nbsp;thèmes à explorer', en: '6 themes to explore' },
];

// Couleurs de src/theme/theme.js
const PRIMARY = '#7C5CFC';
const INK = '#241F3D';

// Le telephone deborde en bas de l'image (bas coupe) pour laisser un grand titre.
const SCREEN_W = 740;
const SCREEN_H = Math.round((SCREEN_W * 915) / 412);
const BEZEL = 16;
const K = SCREEN_W / 412;
const CAPTION_H = 470;
// Le titre tient sur 2 lignes au plus : sa taille diminue si besoin.
const CAPTION_MAX_LINES = 2;

const signal = `<svg width="${16 * K}" height="${16 * K}" viewBox="0 0 24 24"><path fill="${INK}" d="M2 22 22 2v20z"/></svg>`;
const wifi = `<svg width="${17 * K}" height="${17 * K}" viewBox="0 0 24 24"><path fill="${INK}" d="M12 20.5 .8 8.2C3.9 5.5 7.8 4 12 4s8.1 1.5 11.2 4.2z"/></svg>`;
const battery = `<svg width="${10 * K}" height="${17 * K}" viewBox="0 0 11 18"><path fill="${INK}" d="M3.5 0h4v1.5H10a1 1 0 0 1 1 1V17a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1V2.5a1 1 0 0 1 1-1h2.5z"/></svg>`;

function html(shot, lang) {
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/fonts.css"><style>
  *{box-sizing:border-box}html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#fff}
  .caption{position:absolute;left:50px;right:50px;top:0;height:${CAPTION_H}px;display:flex;align-items:center;justify-content:center;
    text-align:center;color:${PRIMARY};font-family:'LuckiestGuy';font-size:108px;text-transform:uppercase;line-height:118px;text-wrap:balance;padding-top:30px}
  .phone{position:absolute;left:${(1080 - SCREEN_W - 2 * BEZEL) / 2}px;top:${CAPTION_H + 6}px;width:${SCREEN_W + 2 * BEZEL}px;height:${SCREEN_H + 2 * BEZEL}px;
    padding:${BEZEL}px;border-radius:84px;background:#1c1b22;box-shadow:0 0 0 2px #34313f inset,0 30px 70px rgba(58,46,130,.28)}
  .btn{position:absolute;right:-5px;width:6px;background:#2a2833;border-radius:0 4px 4px 0}
  .screen{position:relative;width:${SCREEN_W}px;height:${SCREEN_H}px;border-radius:69px;overflow:hidden;background:#FAFAFF}
  .screen img{display:block;width:100%;height:100%}
  .status{position:absolute;left:0;right:0;top:0;height:${40 * K}px;padding:${9 * K}px ${26 * K}px 0;display:flex;justify-content:space-between;align-items:center;
    font-family:'-apple-system';font-weight:600;font-size:${15 * K}px;color:${INK}}
  .icons{display:flex;gap:${5 * K}px;align-items:center}
  .hole{position:absolute;left:50%;top:${11 * K}px;width:${19 * K}px;height:${19 * K}px;margin-left:${-9.5 * K}px;border-radius:50%;background:#0d0c12}
  .pill{position:absolute;left:50%;bottom:${8 * K}px;width:${112 * K}px;height:${4 * K}px;margin-left:${-56 * K}px;border-radius:9px;background:rgba(36,31,61,.8)}
  </style></head><body>
  <div class="caption">${shot[lang]}</div>
  ${MASCOT ? decorHtml(shot.screen, 'back') : ''}
  <div class="phone"><div class="btn" style="top:300px;height:110px"></div><div class="btn" style="top:450px;height:190px"></div>
    <div class="screen"><img src="/screens/${lang}-${shot.screen}.png">
      <div class="status"><span>12:00</span><span class="icons">${wifi}${signal}${battery}</span></div>
      <div class="hole"></div><div class="pill"></div>
    </div>
  </div>
  ${MASCOT ? decorHtml(shot.screen, 'front') : ''}</body></html>`;
}

for (const [name, source] of Object.entries(MASCOT_FILES)) copyFileSync(source, `build/${name}`);
const srv = await serve('build', 8942);
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
});
for (const lang of ['fr', 'en']) {
  mkdirSync(`${OUT}/${lang}`, { recursive: true });
  for (const [index, shot] of SHOTS.entries()) {
    const name = `compose-${lang}-${shot.screen}.html`;
    writeFileSync(`build/${name}`, html(shot, lang));
    const page = await browser.newPage();
    await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
    await page.goto(`http://127.0.0.1:8942/${name}`, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    const fontSize = await page.evaluate((maxLines) => {
      const caption = document.querySelector('.caption');
      const text = document.createElement('span');
      text.innerHTML = caption.innerHTML;
      caption.replaceChildren(text);
      let size = 108;
      const fits = () =>
        Math.round(text.getBoundingClientRect().height / parseFloat(getComputedStyle(caption).lineHeight)) <= maxLines;
      while (!fits() && size > 60) {
        size -= 4;
        caption.style.fontSize = `${size}px`;
        caption.style.lineHeight = `${size + 10}px`;
      }
      return size;
    }, CAPTION_MAX_LINES);
    if (fontSize < 108) console.log(`  titre reduit a ${fontSize}px : ${lang} ${shot.screen}`);
    await new Promise((r) => setTimeout(r, 300));
    await page.screenshot({ path: `${OUT}/${lang}/${index + 1}-${shot.screen}.png` });
    await page.close();
    console.log('ok', lang, shot.screen);
  }
}
await browser.close();
srv.close();
