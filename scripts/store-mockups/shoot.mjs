// Capture chaque ecran dans Chrome (puppeteer-core), au format d'un Android
// courant (412 x 915 en densite 2.62 = 1080 x 2400 comme un Pixel).
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { serve } from './serve.mjs';

const W = 412;
const H = 915;
const SCALE = 1080 / 412;
const PORT = 8941;
export const SCREENS = ['menu', 'roles', 'themes', 'settings', 'reveal', 'playing', 'end'];
const TEXT = {
  fr: { eliminate: 'Éliminer', continue: 'Continuer' },
  en: { eliminate: 'Eliminate', continue: 'Continue' },
};

// Centre du plus petit element dont le texte vaut `text` (et, si `row` est
// donne, du bouton `text` situe sur la meme ligne que le texte `row`).
async function centerOf(page, text, row) {
  const box = await page.evaluate(
    (text, row) => {
      const leaf = (t) =>
        [...document.querySelectorAll('div')].filter((d) => d.textContent === t && ![...d.children].some((c) => c.textContent === t));
      let candidates = leaf(text);
      if (row) {
        const rowEl = leaf(row)[0];
        const y = rowEl.getBoundingClientRect().top + rowEl.getBoundingClientRect().height / 2;
        candidates = candidates.sort((a, b) => {
          const ya = a.getBoundingClientRect();
          const yb = b.getBoundingClientRect();
          return Math.abs(ya.top + ya.height / 2 - y) - Math.abs(yb.top + yb.height / 2 - y);
        });
      }
      const el = candidates[0];
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    },
    text,
    row,
  );
  if (!box) throw new Error(`introuvable : ${text}`);
  return box;
}

async function click(page, text, row) {
  const { x, y } = await centerOf(page, text, row);
  await page.mouse.click(x, y);
  await new Promise((r) => setTimeout(r, 450));
}

const only = process.argv[2];
const srv = await serve('build', PORT);
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
});
mkdirSync('build/screens', { recursive: true });
for (const lang of ['fr', 'en']) {
  for (const screen of SCREENS) {
    if (only && !`${lang}-${screen}`.includes(only)) continue;
    const page = await browser.newPage();
    page.on('pageerror', (e) => console.log('ERR', lang, screen, e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') console.log('console', m.text().slice(0, 300));
    });
    await page.setViewport({ width: W, height: H, deviceScaleFactor: SCALE });
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    // Chrome headless annonce un ecran de 800 x 600 quelle que soit la taille simulee.
    await page.evaluateOnNewDocument(
      (w, h) => {
        Object.defineProperty(window.screen, 'width', { get: () => w });
        Object.defineProperty(window.screen, 'height', { get: () => h });
      },
      W,
      H,
    );
    await page.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&screen=${screen}`, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    await new Promise((r) => setTimeout(r, 1200));

    if (screen === 'playing' || screen === 'end') {
      const eliminated = await page.evaluate(() => window.__ELIMINATIONS);
      for (const name of eliminated[screen]) {
        await click(page, TEXT[lang].eliminate, name);
        await click(page, TEXT[lang].continue);
      }
      await new Promise((r) => setTimeout(r, 600));
    }

    await page.screenshot({ path: `build/screens/${lang}-${screen}.png` });
    await page.close();
    console.log('ok', lang, screen);
  }
}
await browser.close();
srv.close();
