// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field, theme and paper;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderPack, renderPreview } from '../skills/quiz-md/scripts/lib/render.mjs';
import { parseQuiz } from '../skills/quiz-md/scripts/lib/parse.mjs';
import { validate } from '../skills/quiz-md/scripts/lib/validate.mjs';
import { LABEL_KEYS } from '../skills/quiz-md/scripts/lib/labels.mjs';
import { THEME_IDS } from '../skills/quiz-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/quiz-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '<b onmouseover=alert(1)>bold</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** A quiz with one attack string in every text field. */
function hostile(attack) {
  return {
    title: attack,
    venue: attack,
    date: attack,
    host: attack,
    teams: 4,
    labels: Object.fromEntries(LABEL_KEYS.map((k) => [k, attack])),
    rounds: [
      { title: attack, note: attack, questions: [{ q: attack, a: attack, points: 2 }] },
      { title: attack, questions: [{ q: attack, a: attack, picture: { src: 'data:image/png;base64,AAAA', alt: attack } }] },
    ],
    tiebreaker: { q: attack, a: attack },
  };
}

/** The only <script> is the fit script; the only tags are the engine's own; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  const body = html.split('<body>')[1];
  for (const [tag] of body.matchAll(/<[a-z][^>]*>/gi)) {
    // Look at attribute names only: drop quoted values, which hold escaped text.
    const bare = tag.replace(/"[^"]*"/g, '""');
    assert.doesNotMatch(bare, /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
    assert.match(bare, /^<(div|section|article|header|footer|figure|figcaption|ol|li|p|h2|h3|span|small|i|b|img|script)\b/i, `${label}: injected tag ${tag.slice(0, 80)}`);
    if (/^<b\b/i.test(bare)) assert.match(tag, /^<b class="a-tag">$/, `${label}: injected <b>`);
    if (/^<img\b/i.test(bare)) assert.match(tag, /^<img (class="cue-pic" )?src="[^"]*" alt="[^"]*">$/, `${label}: injected <img>`);
  }
  for (const [, url] of body.matchAll(/<[a-z][^>]*?\s(?:src|href)="([^"]*)"/gi)) {
    assert.match(url, /^data:image\/|^[xy]\.png/, `${label}: unexpected URL ${url.slice(0, 60)}`);
  }
  const head = html.split('<body>')[0];
  assert.equal((head.match(/<title>/g) || []).length, 1, `${label}: one title`);
  assert.equal((head.match(/<\/style>/g) || []).length, 1, `${label}: one style block`);
}

test('attack strings in every field, theme, paper and part are escaped', () => {
  for (const attack of ATTACKS) {
    const doc = hostile(attack);
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) {
        for (const part of ['all', 'teams', 'host']) assertSafe(renderPack(doc, { theme, paper, part }), `${theme}/${paper}/${part}: ${attack}`);
      }
    }
  }
});

test('attack strings written in Markdown are escaped too', () => {
  for (const attack of ATTACKS) {
    const md = `---\ntitle: ${attack}\nvenue: ${attack}\n---\n## Round 1: ${attack}\n> ${attack}\n1. ${attack}\n   A: ${attack}\n## Tie-breaker\n${attack}\nA: ${attack}\n`;
    const { doc } = parseQuiz(md);
    for (const theme of THEME_IDS) assertSafe(renderPack(doc, { theme }), `markdown/${theme}: ${attack}`);
  }
});

test('the lang attribute and a picture source cannot break out of their quotes', () => {
  const html = renderPack({ ...hostile('x'), lang: 'en" onload="alert(1)' });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
  const bad = { title: 'T', teams: 4, rounds: [{ questions: [{ a: 'A', picture: { src: 'x.png" onerror="alert(1)' } }] }] };
  assert.match(validate(bad).errors.join(), /the picture must be/, 'validate refuses the source');
  const forced = renderPack(bad);
  assert.match(forced, /src="x\.png&quot; onerror=&quot;alert\(1\)"/, 'and render escapes it anyway');
  assertSafe(forced, 'picture src');
  assert.match(validate({ title: 'T', teams: 4, rounds: [{ questions: [{ a: 'A', picture: { src: 'javascript:alert(1)' } }] }] }).errors.join(), /the picture must be/);
});

test('preview escapes too', () => {
  assertSafe(renderPreview(hostile(ATTACKS[0])), 'preview');
  assertSafe(renderPreview(hostile(ATTACKS[2])), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', 'img', ' ', '\n', '![x](y.png)', 'A: ', '## ', 'مرحبا', 'שלום', '種', '🍺', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261205;
  const CASES = 300;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = {
      title: text(12),
      venue: text(8),
      date: text(6),
      host: text(8),
      labels: { round: text(5), teamName: text(5), answer: text(3), points: text(3) },
      rounds: [{ title: text(8), note: text(20), questions: [{ q: text(30), a: text(12) }, { q: text(30), a: text(12), points: 3 }] }],
      tiebreaker: { q: text(20), a: text(6) },
    };
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderPack(doc, { theme }), `case ${i}`);
      // The same text through the Markdown parser.
      const parsed = parseQuiz(`---\ntitle: ${doc.title.replace(/\n/g, ' ')}\n---\n## ${text(8)}\n1. ${text(30)}\n   A: ${text(12)}\n`).doc;
      assertSafe(renderPack(parsed, { theme }), `case ${i} (markdown)`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
