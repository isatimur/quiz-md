// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/quiz-md/scripts/quiz-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'quiz-md.mjs');
const ENGINE = path.join(root, 'skills', 'quiz-md', 'scripts', 'quiz-md.mjs');
const example = path.join(root, 'examples', 'lantern-arms.md');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'quiz-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};
const SMALL = '# Small Quiz\n## Round 1: Warm-up\n1. What is the capital of Japan?\n   A: Tokyo\n';

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid: 5 rounds, 49 questions/);
  const bad = run(['validate', write('bad.md', '---\ntitle: Bad\ntheme: neon\n---\n## Round 1\n1. A question with no answer\nA: orphan one\nA: orphan two\n')]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /2 problems/);
  assert.match(bad.stderr, /line 8: this question already has an answer/);
  assert.match(bad.stderr, /"theme" is "neon"/);
  assert.match(run(['validate', 'missing.md']).stderr, /no such file/);
  const bom = run(['validate', write('bom.md', String.fromCharCode(0xfeff) + SMALL)]);
  assert.equal(bom.status, 0, bom.stderr);
  assert.match(bom.stderr, /warning: no team count given/);
});

test('validate and render read the same quiz as JSON', () => {
  const doc = { title: 'J', teams: 4, rounds: [{ title: 'One', questions: [{ q: 'Q?', a: 'An answer' }] }] };
  const file = write('quiz.json', doc);
  assert.equal(run(['validate', file]).status, 0);
  assert.equal(run(['render', file]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'quiz.html')));
  const broken = run(['validate', write('broken.json', '{ "title": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
});

test('render writes the pack; theme, paper and teams flags apply', () => {
  const out = path.join(tmp, 'out', 'pack.html');
  const r = run(['render', example, '--theme', 'gazette', '--paper', 'letter', '--teams', '11', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme gazette, paper US Letter, 5 answer sheets \(print one set per team\); 4 pages of cue cards, 1 answer-key page, 1 scoreboard page/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="pack theme-gazette"/);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
  assert.equal((html.match(/class="b-n"/g) || []).length, 11);
  assert.match(html, /src="data:image\/svg\+xml;base64,/, 'local pictures are embedded');
});

test('render --part teams writes only answer sheets, with no answers', () => {
  const input = write('night.md', SMALL + '2. Which planet is known as the Red Planet?\n   A: Mars\n');
  const r = run(['render', input, '--part', 'teams', '--teams', '4']);
  assert.equal(r.status, 0, r.stderr);
  const html = fs.readFileSync(path.join(tmp, 'night-teams.html'), 'utf8');
  assert.ok(!html.includes('Tokyo') && !html.includes('Mars') && !html.includes('capital of Japan'));
  assert.equal(run(['render', input, '--part', 'host', '--teams', '4']).status, 0);
  assert.match(fs.readFileSync(path.join(tmp, 'night-host.html'), 'utf8'), /Tokyo/);
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('a missing picture file is an error that names the path', () => {
  const r = run(['render', write('pics.md', '# P\n## Pictures\n1. ![x](nowhere/flag.png)\n   A: Japan\n'), '--teams', '4']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /picture not found: nowhere\/flag\.png/);
});

test('preview renders the chosen themes', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'tavern,chalk,ticket', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 3);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['render', example, '--part', 'guests']).status, 2);
  assert.equal(run(['render', example, '--teams', '1']).status, 2);
  assert.equal(run(['preview', example, '--themes', 'tavern,neon']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
