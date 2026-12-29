// Captures v2 pour le projet d'editeur d:\Axel\dev\imposteur-screenshots :
// format iPhone 9:19,5 (428 x 926, densite 3 = 1284 x 2778), barre d'etat
// 9:41 et barre d'accueil dessinees dans la marge systeme de stubs/safe.jsx.
// node build.mjs && node shoot-v2.mjs [filtre]  ->  build/screens-v2/<lang>-<nom>.png
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { serve } from './serve.mjs';

const W = 428;
const H = 926;
const PORT = Number(process.env.PORT ?? 8942);
const TEXT = {
  fr: { vote: 'Passer au vote', eliminate: 'Éliminer', continue: 'Continuer', guess: 'Valider' },
  en: { vote: 'Go to the vote', eliminate: 'Eliminate', continue: 'Continue', guess: 'Submit' },
};

// nom -> parametres d'URL (voir src/demo.js)
const SHOTS = {
  'reveal-citoyen': 'screen=reveal&pair=repas&player=1',
  'reveal-imposteur': 'screen=reveal&pair=repas&player=3',
  'reveal-cache': 'screen=reveal&pair=dessert&player=3&hidden',
  'reveal-cache-citoyen': 'screen=reveal&pair=dessert&player=1&hidden',
  'reveal-fantome': 'screen=reveal&pair=repas&player=2',
  'passer': 'screen=reveal&pair=repas&player=4&covered',
  menu: 'screen=menu',
  roles: 'screen=roles',
  themes: 'screen=themes',
  settings: 'screen=settings',
  'settings-cache': 'screen=settings&hidden',
  playing: 'screen=playing&pair=repas',
  'playing-start': 'screen=playing&pair=repas',
  vote: 'screen=playing&pair=repas',
  end: 'screen=end&pair=repas',
};

// Captures de la partie en cours qui ne rejouent pas les eliminations de
// demo.js : debut de partie, et elimination de Chloe / Ava (role revele).
const CUSTOM = {
  'playing-start': { fr: [], en: [] },
  vote: { fr: ['Chloé'], en: ['Ava'] },
};

// Ordre de parole voulu pour ces captures (indices de demo.js) : Hugo, Lucas,
// Nathan, Chloe, Lea, Ines. Tirages de Math.random qui font produire cet ordre
// au melange de Fisher-Yates de src/services/gameSetup.js.
const SPEAK_ORDER = [1, 3, 5, 4, 0, 2];
function drawsFor(target) {
  const cur = target.map((_, i) => i);
  const draws = [];
  for (let i = cur.length - 1; i > 0; i -= 1) {
    const j = cur.indexOf(target[i]);
    draws.push((j + 0.5) / (i + 1));
    [cur[i], cur[j]] = [cur[j], cur[i]];
  }
  return draws;
}

const STATUS = (color) => {
  const add = () => {
    if (document.getElementById('st-bar')) return;
    const st = document.createElement('style');
    st.textContent = `#st-bar{position:fixed;top:0;left:0;right:0;height:46px;z-index:99999;pointer-events:none;color:${color};font:600 16px -apple-system,"SF Pro Text","Segoe UI",sans-serif}
#st-bar .t{position:absolute;left:0;width:118px;top:15px;text-align:center;letter-spacing:-0.2px}
#st-bar .i{position:absolute;right:26px;top:17px;display:flex;gap:6px;align-items:center}
#st-home{position:fixed;bottom:8px;left:50%;width:140px;margin-left:-70px;height:5px;border-radius:3px;background:${color};z-index:99999;pointer-events:none}`;
    document.head.appendChild(st);
    const bar = document.createElement('div');
    bar.id = 'st-bar';
    const c = color;
    bar.innerHTML = `<div class="t">9:41</div><div class="i">
<svg width="17" height="11" viewBox="0 0 17 11"><rect x="0" y="7" width="3" height="4" rx="1" fill="${c}"/><rect x="4.5" y="5" width="3" height="6" rx="1" fill="${c}"/><rect x="9" y="2.5" width="3" height="8.5" rx="1" fill="${c}"/><rect x="13.5" y="0" width="3" height="11" rx="1" fill="${c}"/></svg>
<svg width="16" height="11" viewBox="0 0 16 11"><path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.1-1.2C13.2 1.6 10.7.6 8 .6S2.8 1.6.9 3.4L2 4.6C3.6 3.1 5.7 2.2 8 2.2z" fill="${c}"/><path d="M8 5.4c1.4 0 2.7.5 3.7 1.4l1.1-1.2C11.5 4.4 9.8 3.8 8 3.8s-3.5.6-4.8 1.8l1.1 1.2c1-.9 2.3-1.4 3.7-1.4z" fill="${c}"/><path d="M8 8.6c.6 0 1.1.2 1.5.6L8 10.8 6.5 9.2c.4-.4.9-.6 1.5-.6z" fill="${c}"/></svg>
<svg width="27" height="12" viewBox="0 0 27 12"><rect x="0.5" y="0.5" width="22" height="11" rx="3.2" fill="none" stroke="${c}" stroke-opacity=".4"/><rect x="2" y="2" width="19" height="8" rx="2" fill="${c}"/><path d="M24 4v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2z" fill="${c}" fill-opacity=".45"/></svg></div>`;
    document.body.appendChild(bar);
    const home = document.createElement('div');
    home.id = 'st-home';
    document.body.appendChild(home);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add);
  else add();
};

// Appuie sur le dernier element affiche (donc au premier plan) qui porte `text`.
async function click(page, text) {
  const box = await page.evaluate((text) => {
    const found = [...document.querySelectorAll('div')].filter(
      (d) => d.textContent === text && ![...d.children].some((c) => c.textContent === text) && d.getClientRects().length,
    );
    const r = found.at(-1)?.getBoundingClientRect();
    return r && { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, text);
  if (!box) throw new Error(`introuvable : ${text}`);
  await page.mouse.click(box.x, box.y);
  await new Promise((r) => setTimeout(r, 700));
}

// Vote contre un joueur, jusqu'a la revelation de son role. Un fantome a droit
// a un essai : il se trompe.
async function eliminate(page, lang, name) {
  await click(page, TEXT[lang].vote);
  await click(page, name);
  await click(page, TEXT[lang].eliminate);
  const input = await page.$('input');
  if (input) {
    await input.type('???');
    await click(page, TEXT[lang].guess);
  }
}

const only = process.argv[2];
const srv = await serve('build', PORT);
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
});
mkdirSync('build/screens-v2', { recursive: true });
for (const lang of ['fr', 'en']) {
  for (const [name, query] of Object.entries(SHOTS)) {
    if (only && !new RegExp(only).test(`${lang}-${name}`)) continue;
    const page = await browser.newPage();
    page.on('pageerror', (e) => console.log('ERR', lang, name, e.message));
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 3 });
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await page.evaluateOnNewDocument(
      (w, h) => {
        Object.defineProperty(window.screen, 'width', { get: () => w });
        Object.defineProperty(window.screen, 'height', { get: () => h });
      },
      W,
      H,
    );
    await page.evaluateOnNewDocument(STATUS, '#FFFFFF');
    if (CUSTOM[name]) {
      await page.evaluateOnNewDocument((draws) => {
        const random = Math.random;
        // Seuls les tirages du melange de l'ordre de parole sont imposes.
        Math.random = () => (draws.length && /shuffle/.test(new Error().stack) ? draws.shift() : random());
      }, drawsFor(SPEAK_ORDER));
    }
    await page.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&${query}`, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    await new Promise((r) => setTimeout(r, 1200));

    const screen = new URLSearchParams(query).get('screen');
    if (CUSTOM[name]) {
      for (const n of CUSTOM[name][lang]) await eliminate(page, lang, n);
      await new Promise((r) => setTimeout(r, 800));
    } else if (screen === 'playing' || screen === 'end') {
      const eliminated = await page.evaluate(() => window.__ELIMINATIONS);
      // La partie s'arrete quand il ne reste qu'un citoyen.
      for (const n of eliminated[screen].slice(0, 4)) {
        await eliminate(page, lang, n);
        await click(page, TEXT[lang].continue);
      }
      await new Promise((r) => setTimeout(r, 600));
    }

    await page.screenshot({ path: `build/screens-v2/${lang}-${name}.png` });
    await page.close();
    console.log('ok', lang, name);
  }
}
await browser.close();
srv.close();
