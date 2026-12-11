// Engine tests: parsing, validation, layout, rendering, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseQuiz } from '../skills/quiz-md/scripts/lib/parse.mjs';
import { validate, LIMITS, ROUND_LIMITS, QUESTION_LIMITS, COUNTS, REQUIRED, safeSrc, roundPoints } from '../skills/quiz-md/scripts/lib/validate.mjs';
import { renderPack, renderPreview } from '../skills/quiz-md/scripts/lib/render.mjs';
import { pageCounts, cueCards, keyPages, boardPages, CARDS_PER_PAGE, ROWS_PER_BOARD } from '../skills/quiz-md/scripts/lib/layout.mjs';
import { loadPictures } from '../skills/quiz-md/scripts/lib/images.mjs';
import { LABEL_KEYS } from '../skills/quiz-md/scripts/lib/labels.mjs';
import { textDir, langDir, esc } from '../skills/quiz-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS } from '../skills/quiz-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../skills/quiz-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exDir = path.join(root, 'examples');
const examples = fs.readdirSync(exDir).filter((f) => f.endsWith('.md'));
const load = (f) => parseQuiz(fs.readFileSync(path.join(exDir, f), 'utf8'));
const count = (html, re) => (html.match(re) || []).length;

const MD = `---
title: Test Night
venue: The Test Arms
teams: 6
---
## Round 1: Capitals
> Read slowly.
1. What is the capital of Japan? (2 points)
   A: Tokyo
2. What is the capital
   of France?
   A: Paris
## Round 2: Numbers
1. How many sides does a hexagon have?
   Answer: Six
   Points: 3
## Tie-breaker
How many keys does a standard piano have?
A: 88
`;
const quiz = () => parseQuiz(MD).doc;

test('there are at least five examples, and every example is valid', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) {
    const { doc, problems } = load(f);
    assert.deepEqual(problems, [], f);
    assert.deepEqual(validate(doc).errors, [], f);
    assert.deepEqual(loadPictures(doc, exDir).errors, [], f);
  }
});

test('parse: front matter, rounds, questions, answers, points, notes, tie-breaker', () => {
  const { doc, problems } = parseQuiz(MD);
  assert.deepEqual(problems, []);
  assert.equal(doc.title, 'Test Night');
  assert.equal(doc.teams, 6);
  assert.equal(doc.rounds.length, 2);
  assert.deepEqual(doc.rounds[0], {
    title: 'Capitals',
    note: 'Read slowly.',
    questions: [
      { q: 'What is the capital of Japan?', a: 'Tokyo', points: 2 },
      { q: 'What is the capital of France?', a: 'Paris' },
    ],
  });
  assert.deepEqual(doc.rounds[1].questions[0], { q: 'How many sides does a hexagon have?', a: 'Six', points: 3 });
  assert.deepEqual(doc.tiebreaker, { q: 'How many keys does a standard piano have?', a: '88' });
  assert.deepEqual(validate(doc).errors, []);
});

test('parse: a "# Title" line, pictures, CRLF and a BOM', () => {
  const { doc, problems } = parseQuiz('﻿# Flags Night\r\n## Flags\r\n1. ![A red disc](pictures/flag.svg)\r\n   A: Japan\r\n');
  assert.deepEqual(problems, []);
  assert.equal(doc.title, 'Flags Night');
  assert.deepEqual(doc.rounds[0].questions[0], { a: 'Japan', picture: { src: 'pictures/flag.svg', alt: 'A red disc' } });
});

test('parse: every problem names its line and says how to fix it', () => {
  const p = (md) => parseQuiz(md).problems.join('\n');
  assert.match(p('1. A question with no round\n'), /line 1: this question is outside a round; add a heading/);
  assert.match(p('## R\nA: orphan\n'), /line 2: this answer has no question/);
  assert.match(p('## R\n1. Q\n   A: one\n   A: two\n'), /line 4: this question already has an answer/);
  assert.match(p('## R\nloose text\n'), /line 2: text outside a question/);
  assert.match(p('---\ntitle: T\n## R\n'), /no closing "---"/);
  assert.match(p('---\ncolour: red\n---\n'), /unknown front matter key "colour"/);
  assert.match(p('## Tie-breaker\nQ\nA: 1\n## Tie-breaker\nQ\nA: 2\n'), /one tie-breaker/);
  assert.deepEqual(parseQuiz(null).doc.rounds, []);
});

test('validate: required parts, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(quiz()), { errors: [], warnings: [] });
  const with_ = (patch) => validate({ ...quiz(), ...patch }).errors.join('\n');
  assert.match(validate({ rounds: quiz().rounds }).errors.join(), /needs a title/);
  assert.match(validate({ title: 'T', rounds: [] }).errors.join(), /needs at least one round/);
  assert.match(with_({ colour: 'red' }), /unknown field "colour"/);
  assert.match(with_({ title: 'x'.repeat(81) }), /81 characters; the limit is 80/);
  assert.match(with_({ theme: 'neon' }), /"theme" is "neon"/);
  assert.match(with_({ paper: 'a3' }), /"paper" is "a3"/);
  assert.match(with_({ lang: 'english!' }), /"lang"/);
  assert.match(with_({ teams: 1 }), /"teams" is 1; use a whole number from 2 to 40/);
  assert.match(with_({ teams: 'many' }), /"teams"/);
  assert.match(with_({ labels: { rounds: 'x' } }), /unknown label "rounds"/);
  assert.match(with_({ rounds: [{ questions: [{ q: 'Q' }] }] }), /question 1 has no answer; add a line "A: \.\.\."/);
  assert.match(with_({ rounds: [{ questions: [{ a: 'A' }] }] }), /has no question text/);
  assert.match(with_({ rounds: [{ questions: [{ q: 'Q', a: 'A', points: 0 }] }] }), /points are 0/);
  assert.match(with_({ rounds: [{ questions: [] }] }), /round 1 has no questions/);
  assert.match(with_({ rounds: [{ questions: Array.from({ length: 21 }, () => ({ q: 'Q', a: 'A' })) }] }), /21 questions/);
  assert.match(with_({ tiebreaker: { q: 'Q' } }), /tie-breaker has no answer/);
  assert.match(validate([]).errors.join(), /one object/);
  assert.match(validate(null).errors.join(), /one object/);
  const noTeams = quiz();
  delete noTeams.teams;
  assert.match(validate(noTeams).warnings.join(), /no team count/);
});

test('validate: picture rounds and picture sources', () => {
  const pic = (src) => ({ a: 'A', picture: { src } });
  const errs = (questions) => validate({ title: 'T', teams: 4, rounds: [{ questions }] }).errors.join('\n');
  assert.equal(errs([pic('a.png'), pic('b.svg')]), '');
  assert.match(errs([pic('a.png'), { q: 'Q', a: 'A' }]), /question 2 has no picture, but round 1 is a picture round/);
  assert.match(errs([pic('javascript:alert(1)')]), /the picture must be a PNG/);
  assert.match(errs(Array.from({ length: 13 }, () => pic('a.png'))), /a picture round fits 12/);
  for (const ok of ['a.png', 'pics/b.JPG', 'https://example.com/c.webp', 'data:image/png;base64,AAAA']) assert.ok(safeSrc(ok), ok);
  for (const bad of ['', 'a.txt', 'javascript:alert(1)', 'data:text/html;base64,AAAA', '//example.com/a.png', 'file:///etc/passwd', 'x" onerror="1.png ']) assert.ok(!safeSrc(bad), bad);
  assert.match(validate({ title: 'T', teams: 4, rounds: [{ questions: [pic('https://example.com/a.png')] }] }).warnings.join(), /needs a network/);
});

test('limits count characters, not UTF-16 units', () => {
  const doc = quiz();
  doc.venue = '🍺'.repeat(60);
  assert.deepEqual(validate(doc).errors, []);
  doc.venue = '🍺'.repeat(61);
  assert.equal(validate(doc).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/quiz-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/quiz-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/quiz-md.schema.json to skills/quiz-md/schema.json');
  const s = JSON.parse(a);
  const P = s.properties;
  assert.deepEqual(P.theme.enum, THEME_IDS);
  assert.equal(P.theme.default, DEFAULT_THEME);
  assert.deepEqual(P.paper.enum, PAPER_IDS);
  assert.deepEqual(s.required, REQUIRED);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(P[k].maxLength, max, k);
  assert.deepEqual([P.teams.minimum, P.teams.maximum], COUNTS.teams);
  assert.deepEqual(Object.keys(P.labels.properties), LABEL_KEYS);
  for (const k of LABEL_KEYS) assert.equal(P.labels.properties[k].maxLength, COUNTS.label, k);
  const round = P.rounds.items.properties;
  assert.deepEqual([P.rounds.minItems, P.rounds.maxItems], COUNTS.rounds);
  for (const [k, max] of Object.entries(ROUND_LIMITS)) assert.equal(round[k].maxLength, max, k);
  assert.deepEqual([round.questions.minItems, round.questions.maxItems], COUNTS.questions);
  const q = round.questions.items.properties;
  for (const [k, max] of Object.entries(QUESTION_LIMITS)) {
    assert.equal(q[k].maxLength, max, k);
    assert.equal(P.tiebreaker.properties[k].maxLength, max, k);
  }
  assert.deepEqual([q.points.minimum, q.points.maximum], COUNTS.points);
  assert.equal(q.picture.properties.alt.maxLength, COUNTS.alt);
});

test('answers never appear on team sheets', () => {
  // Answers that cannot collide with any label, title or question text.
  const doc = quiz();
  const secrets = [];
  doc.rounds.forEach((r, ri) => r.questions.forEach((q, qi) => {
    q.a = `zqx-answer-${ri}-${qi}`;
    q.q = `zqx-question-${ri}-${qi}`;
    secrets.push(q.a, q.q);
  }));
  doc.rounds[0].note = 'zqx-host-note';
  doc.tiebreaker = { q: 'zqx-tb-question', a: 'zqx-tb-answer' };
  secrets.push('zqx-host-note', 'zqx-tb-question', 'zqx-tb-answer');
  for (const theme of THEME_IDS) {
    const teams = renderPack(doc, { theme, part: 'teams' });
    for (const s of secrets) assert.ok(!teams.includes(s), `${theme}: "${s}" is in the teams part`);
    assert.equal(count(teams, /data-part="host"/g), 0);
    // In the full pack, every answer sits in a host page: cut the team sheets out and look inside them.
    const all = renderPack(doc, { theme });
    const sheets = all.split('<section ').filter((s) => s.startsWith('class="page sheet'));
    assert.equal(sheets.length, doc.rounds.length);
    for (const sheet of sheets) for (const s of secrets) assert.ok(!sheet.includes(s), `${theme}: "${s}" is on a team sheet`);
    for (const s of secrets) assert.ok(all.includes(s), `${theme}: "${s}" is missing from the host pages`);
  }
});

test('every example: no answer text on a team sheet, in every theme', () => {
  for (const f of examples) {
    const { doc } = load(f);
    const titles = [doc.title, doc.venue, doc.date, ...doc.rounds.map((r) => r.title)].join(' ');
    for (const theme of THEME_IDS) {
      const teams = renderPack(doc, { theme, part: 'teams' }).split('<body>')[1];
      const text = teams.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
      for (const r of doc.rounds) for (const q of r.questions) {
        // Skip answers that are also part of a heading (none today) and one-or-two character answers.
        if (q.a.length < 3 || titles.includes(q.a)) continue;
        assert.ok(!text.includes(q.a), `${f}/${theme}: answer "${q.a}" is on a team sheet`);
      }
    }
  }
});

test('the pack: one sheet per round, numbered lines, team box, score out of the round points', () => {
  const doc = quiz();
  const html = renderPack(doc, { part: 'teams' });
  assert.equal(count(html, /class="page sheet/g), 2);
  assert.equal(count(html, /class="team-box"/g), 2);
  assert.equal(count(html, /<li><span class="n">\d+\.<\/span><span class="rule">/g), 3);
  assert.match(html, /Round 1<\/h2>/);
  assert.match(html, /\/ 3<\/span><\/span><\/footer>/, 'round 1 is worth 2 + 1 points');
  assert.equal(count(html, /class="tb-row"/g), 1, 'the last sheet has the tie-breaker line');
  assert.equal(roundPoints(doc.rounds[1]), 3);
});

test('host pages: cue cards, answer key and a scoreboard sized to rounds and teams', () => {
  const doc = quiz();
  const html = renderPack(doc, { part: 'host' });
  assert.equal(count(html, /class="page sheet/g), 0);
  assert.equal(count(html, /<article class="cue /g), cueCards(doc).length);
  assert.match(html, /Read slowly\./);
  assert.match(html, /Answer key/);
  const board = html.split('class="page board"')[1];
  assert.equal(count(board, /<div class="b-row"><span><i class="b-n">/g), 6, 'one row per team');
  assert.match(board, /--cols:3/, 'two rounds and the tie-breaker');
  assert.match(board, /R1<small>\/ 3<\/small>/);
  assert.match(board, /Total<small>\/ 6<\/small>/);
  const eleven = renderPack(doc, { part: 'host', teams: 11 }).split('class="page board"')[1];
  assert.equal(count(eleven, /class="b-n"/g), 11, 'the teams option overrides the quiz');
  delete doc.tiebreaker;
  assert.match(renderPack(doc, { part: 'host' }), /--cols:2/);
});

test('layout: page counts match what the renderer writes', () => {
  for (const f of examples) {
    const { doc } = load(f);
    const n = pageCounts(doc);
    const html = renderPack(doc);
    assert.equal(count(html, /<section class="page /g), n.teams + n.host, f);
    assert.equal(n.teams, doc.rounds.length);
    assert.equal(n.cues, Math.ceil(cueCards(doc).length / CARDS_PER_PAGE));
    const asked = doc.rounds.reduce((s, r) => s + r.questions.length, 0);
    const onCards = cueCards(doc).reduce((s, c) => s + (c.items ? c.items.length : 0), 0);
    assert.equal(onCards, asked, `${f}: every question is on one cue card`);
    const inKey = keyPages(doc).flat(2).filter((b) => b.kind === 'round').length;
    assert.equal(inKey, doc.rounds.length, `${f}: every round is in the answer key`);
  }
});

test('layout: a long quiz and many teams spread over more pages', () => {
  const big = { title: 'Big', teams: 40, rounds: Array.from({ length: 12 }, () => ({ questions: Array.from({ length: 20 }, (_, i) => ({ q: `Question ${i} `.repeat(8), a: 'An answer' })) })) };
  assert.deepEqual(validate(big).errors, []);
  const n = pageCounts(big);
  assert.ok(n.key >= 3 && n.cues >= 12);
  assert.equal(n.board, 2);
  assert.deepEqual(boardPages(big), [{ from: 1, to: 20 }, { from: 21, to: 40 }]);
  assert.equal(boardPages({ teams: ROWS_PER_BOARD }).length, 1);
  assert.equal(count(renderPack(big), /<section class="page /g), n.teams + n.host);
});

test('render: theme, paper and part options; unknown values throw', () => {
  const doc = quiz();
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderPack(doc, { theme, paper });
      assert.match(html, new RegExp(`class="pack theme-${theme}"`));
      assert.match(html, new RegExp(`@page\\{size:${PAPERS[paper].w}mm ${PAPERS[paper].h}mm`));
      assert.ok(html.includes(THEMES[theme].css));
    }
  }
  assert.match(renderPack({ ...doc, theme: 'gazette' }), /theme-gazette/);
  assert.throws(() => renderPack(doc, { theme: 'neon' }), /unknown theme "neon"/);
  assert.throws(() => renderPack(doc, { paper: 'a3' }), /unknown paper "a3"/);
  assert.throws(() => renderPack(doc, { part: 'guests' }), /unknown part "guests"/);
  assert.ok(!renderPack(doc, { webfonts: false }).includes('fonts.googleapis.com'));
});

test('pictures: local files are embedded, and the picture shows on the sheet and the cue card', () => {
  const { doc } = load('lantern-arms.md');
  const { images, errors } = loadPictures(doc, exDir);
  assert.deepEqual(errors, []);
  const html = renderPack(doc, { images });
  assert.equal(count(html, /<img /g), 18, 'nine flags on the sheet and nine on the cue cards');
  assert.equal(count(html, /src="data:image\/svg\+xml;base64,/g), 18);
  assert.match(loadPictures({ rounds: [{ questions: [{ a: 'A', picture: { src: 'missing.png' } }] }] }, exDir).errors.join(), /picture not found: missing\.png/);
});

test('direction: Arabic and Hebrew quizzes run right to left; labels are replaced', () => {
  const { doc } = load('arabic-night.md');
  const html = renderPack(doc);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /الجولة 1<\/h2>/);
  assert.match(html, /اسم الفريق/);
  assert.match(html, /لوحة النتائج/);
  assert.ok(!/>Round \d|Team name|Scoreboard|Answer key|Host only/.test(html.split('<body>')[1]), 'no English label is left');
  assert.match(html, /Noto\+Naskh\+Arabic/);
  assert.match(renderPack({ ...quiz(), lang: 'he' }), /dir="rtl"/);
  assert.match(renderPack(quiz()), /<html lang="en" dir="ltr"/);
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 abc'), 'ltr');
  assert.equal(textDir('123'), 'auto');
});

test('non-Latin text renders as written, with dir="auto" on user text', () => {
  const doc = quiz();
  doc.title = 'Викторина 知識クイズ Ünïcödé';
  doc.rounds[0].title = '世界の首都';
  doc.rounds[0].questions[0] = { q: 'Столица Японии?', a: '東京 (Токио)' };
  const html = renderPack(doc);
  for (const s of ['Викторина 知識クイズ Ünïcödé', '世界の首都', 'Столица Японии?', '東京 (Токио)']) assert.ok(html.includes(s), s);
  assert.match(html, /<p class="round-title" dir="auto">世界の首都<\/p>/);
  assert.match(html, /<p class="q" dir="auto">Столица Японии\?/);
});

test('preview: one figure per theme, each with a sheet, cue cards and the scoreboard', () => {
  const html = renderPreview(quiz());
  assert.equal(count(html, /<figure class="preview"/g), THEME_IDS.length);
  assert.equal(count(html, /class="page sheet/g), THEME_IDS.length);
  assert.equal(count(html, /class="page board"/g), THEME_IDS.length);
  assert.equal(count(renderPreview(quiz(), { themes: ['tavern', 'ticket', 'chalk'] }), /<figure/g), 3);
});

test('themes: five, each with its own fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  const fonts = new Set();
  for (const id of THEME_IDS) {
    const t = THEMES[id];
    assert.ok(t.label && t.mood && t.fonts.length, id);
    fonts.add(t.fonts[0]);
    for (const rule of t.css.split('\n').filter((l) => /^\S.*\{/.test(l))) assert.ok(rule.startsWith(`.theme-${id}`), `${id}: unscoped rule ${rule.slice(0, 40)}`);
  }
  assert.equal(fonts.size, 5, 'no two themes share a display face');
  assert.equal(esc(`<a href="x">'&`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;');
});
