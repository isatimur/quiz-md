// What `npm run print-check` prints. The kit (skill-kit) does the rest:
// it opens each case in Chromium, prints it to PDF, and checks the page count and the text scale.
// Every example x theme x paper must print on the pages the layout planned.
import { renderPack } from '../skills/quiz-md/scripts/lib/render.mjs';
import { pageCounts } from '../skills/quiz-md/scripts/lib/layout.mjs';
import { PAPER_IDS } from '../skills/quiz-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/quiz-md/scripts/themes/index.mjs';
import { loadExamples } from './examples.mjs';

export function* cases() {
  for (const { name, doc, images } of loadExamples()) {
    const n = pageCounts(doc);
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) {
        yield { name: `${name}-${theme}-${paper}`, html: renderPack(doc, { theme, paper, images }), pages: n.teams + n.host };
      }
    }
  }
}

// Quiz-specific checks, in print media:
//   - no page has content outside its box (sheets, key, scoreboard, cue cards);
//   - every answer line on a team sheet leaves room to write (6 mm or more);
//   - no team sheet shows an answer.
export async function measure(page) {
  const r = await page.evaluate(() => {
    const mm = 96 / 25.4;
    const bad = [];
    document.querySelectorAll('.page').forEach((p, i) => {
      const box = p.getBoundingClientRect();
      for (const el of p.querySelectorAll('*')) {
        if (el.classList.contains('dots') || el.classList.contains('round-rule')) continue;
        const b = el.getBoundingClientRect();
        if (!b.width || !b.height) continue;
        if (b.right > box.right + 1 || b.left < box.left - 1 || b.bottom > box.bottom + 1 || b.top < box.top - 1) {
          bad.push(`page ${i + 1}: ${el.className || el.tagName} leaves the page`);
          break;
        }
      }
      if (p.scrollHeight > p.clientHeight + 1) bad.push(`page ${i + 1}: content is taller than the page`);
    });
    let minLine = Infinity;
    document.querySelectorAll('.lines li').forEach((li) => {
      minLine = Math.min(minLine, li.getBoundingClientRect().height / mm);
    });
    if (minLine < 6) bad.push(`an answer line is ${minLine.toFixed(1)} mm tall`);
    const answers = document.querySelectorAll('.sheet .a, .sheet .key-list, .sheet .q').length;
    if (answers) bad.push('a team sheet shows a question or an answer');
    return { bad, minLine };
  });
  return { ok: r.bad.length === 0, note: r.bad.length ? r.bad.slice(0, 3).join('; ') : `lines ${Number.isFinite(r.minLine) ? r.minLine.toFixed(1) : '-'} mm` };
}

// Below this the fit script has shrunk a cue card or the answer key too far to read aloud.
export const minScale = 0.7;
