// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every example in every theme
//   site/shots/<theme>-<piece>.jpg        pieces of the first example per theme: sheet, sheet2, pics, cue, key, board
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright and skill-kit; skip them with --no-shots)
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { renderPack } from '../skills/quiz-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/quiz-md/scripts/themes/index.mjs';
import { loadExamples, root } from './examples.mjs';

const SITE_URL = 'https://isatimur.github.io/quiz-md/';
const FIRST = 'lantern-arms';
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
if (!process.argv.includes('--no-shots')) rmSync(shotDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const pages = [];
for (const { name, doc, images } of loadExamples()) {
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderPack(doc, { theme, images }));
    pages.push({ out, name, theme });
  }
}
console.log(`rendered ${pages.length} packs into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

// The pieces to shoot from each pack: a name and the element to capture.
const PIECES = [
  ['sheet', '.sheet:not(.sheet-pics)', 0],
  ['sheet2', '.sheet:not(.sheet-pics)', 1],
  ['pics', '.sheet-pics', 0],
  ['cue', '.cue-round', 0],
  ['order', '.cue-order', 0],
  ['key', '.page.key', 0],
  ['board', '.page.board', 0],
];

if (!process.argv.includes('--no-shots')) {
  const { withBrowser } = await import('skill-kit');
  await withBrowser(async ({ page, open }) => {
    for (const p of pages.filter((x) => x.name === FIRST)) {
      await open(p.out);
      const fit = await page.evaluate(() => document.documentElement.dataset.fit);
      if (fit !== 'ok') throw new Error(`${p.out}: the text does not fit the page`);
      // Shoot without the screen shadow, so the site can cast its own.
      await page.addStyleTag({ content: '.page{box-shadow:none!important}.cue{border:0!important}' });
      // The default theme shows every piece on the site; the other themes show three.
      const wanted = p.theme === THEME_IDS[0] ? PIECES : PIECES.filter(([piece]) => ['sheet', 'cue', 'board'].includes(piece));
      for (const [piece, selector, index] of wanted) {
        const el = (await page.$$(selector))[index];
        if (!el) throw new Error(`${p.out}: no ${selector} to shoot`);
        await el.screenshot({ path: path.join(shotDir, `${p.theme}-${piece}.jpg`), type: 'jpeg', quality: 84 });
      }
      console.log(`shot site/shots/${p.theme}-*.jpg`);
    }
  }, { viewport: { width: 900, height: 1200 }, deviceScaleFactor: 1.5 });
}
