#!/usr/bin/env node
// quiz-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, COUNTS } from './lib/validate.mjs';
import { parseQuiz } from './lib/parse.mjs';
import { loadPictures } from './lib/images.mjs';
import { pageCounts } from './lib/layout.mjs';
import { renderPack, renderPreview, PARTS } from './lib/render.mjs';
import { PAPERS, PAPER_IDS, DEFAULT_PAPER } from './lib/papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';

export const VERSION = '0.1.0';

const HELP = `quiz-md ${VERSION}: a Markdown file of questions to a printable pub-quiz pack

Usage:
  quiz-md validate <quiz.md>
  quiz-md render   <quiz.md> [--theme <id>] [--paper a4|letter] [--teams <n>] [--part all|teams|host] [--out quiz.html]
  quiz-md preview  <quiz.md> [--themes a,b,c] [--paper a4|letter] [--out quiz-previews.html]
  quiz-md pdf      <quiz.html> [--out quiz.pdf]      (needs Playwright)
  quiz-md themes   [--json]
  quiz-md help | --version

The pack: one answer sheet per round for the teams (no answers on them),
then host cue cards, the answer key and the scoreboard.
  --part teams   only the answer sheets: print one set per team
  --part host    only the cue cards, the answer key and the scoreboard

Input:  Markdown (rounds as "## Round 1: Title", numbered questions, "A: answer") or the same quiz as JSON.
Themes: ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
Paper:  ${PAPER_IDS.join(', ')} (default ${DEFAULT_PAPER})
Options:
  --no-webfonts   Do not link Google Fonts; use local fonts only.

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

/** Read a quiz file: Markdown, or JSON when the name ends in .json. Returns { doc, problems }. */
function readDoc(file) {
  if (!file) throw new UsageError('Missing the quiz file.');
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  if (!/\.json$/i.test(file)) return parseQuiz(text);
  try {
    return { doc: JSON.parse(text), problems: [] };
  } catch (e) {
    throw new Error(`${file} is not valid JSON: ${e.message}`);
  }
}

/** Validate and print warnings; throw with every error listed. With pictures: also embed the local picture files. */
function checked(file, { teams, pictures = false } = {}) {
  const { doc, problems } = readDoc(file);
  if (teams !== undefined && doc && typeof doc === 'object') doc.teams = teams;
  const { errors, warnings } = validate(doc);
  const all = [...problems, ...errors];
  let images = {};
  if (!all.length) {
    const loaded = loadPictures(doc, path.dirname(path.resolve(file)));
    all.push(...loaded.errors);
    images = loaded.images;
  }
  if (all.length) {
    throw new Error(`${file}: ${all.length} problem${all.length > 1 ? 's' : ''}\n${all.map((e) => `  - ${e}`).join('\n')}`);
  }
  for (const w of warnings) process.stderr.write(`warning: ${w}\n`);
  return pictures ? { doc, images } : { doc };
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

/** The output path next to the input: quiz.md -> quiz.html. */
const nextTo = (file, suffix) => path.join(path.dirname(file), path.basename(file).replace(/\.(md|markdown|json|txt)$/i, '') + suffix);

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

function teamsOption(value) {
  if (value === undefined) return undefined;
  const n = Number(value);
  const [min, max] = COUNTS.teams;
  if (value === true || !Number.isInteger(n) || n < min || n > max) throw new UsageError(`--teams needs a whole number from ${min} to ${max}`);
  return n;
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  const webfonts = !args['no-webfonts'];
  switch (cmd) {
    case 'validate': {
      const { doc } = checked(file, { teams: teamsOption(args.teams) });
      const n = pageCounts(doc);
      process.stdout.write(`ok: ${file} is valid: ${plural(doc.rounds.length, 'round')}, ${plural(doc.rounds.reduce((s, r) => s + r.questions.length, 0), 'question')}, ${n.teams + n.host} pages\n`);
      return;
    }
    case 'render': {
      const theme = option(args.theme, THEME_IDS, 'theme');
      const paper = option(args.paper, PAPER_IDS, 'paper');
      const part = option(args.part, PARTS, 'part') || 'all';
      const { doc, images } = checked(file, { teams: teamsOption(args.teams), pictures: true });
      const t = theme || doc.theme || DEFAULT_THEME;
      const p = paper || doc.paper || DEFAULT_PAPER;
      const out = typeof args.out === 'string' ? args.out : nextTo(file, part === 'all' ? '.html' : `-${part}.html`);
      write(out, renderPack(doc, { theme: t, paper: p, part, images, webfonts }));
      const n = pageCounts(doc);
      const parts = [];
      if (part !== 'host') parts.push(`${plural(n.teams, 'answer sheet')} (print one set per team)`);
      if (part !== 'teams') parts.push(`${plural(n.cues, 'page')} of cue cards, ${plural(n.key, 'answer-key page')}, ${plural(n.board, 'scoreboard page')}`);
      process.stdout.write(`wrote ${out}: theme ${t}, paper ${PAPERS[p].label}, ${parts.join('; ')}\n`);
      return;
    }
    case 'preview': {
      const themes = typeof args.themes === 'string' ? args.themes.split(',').map((s) => s.trim()).filter(Boolean) : THEME_IDS;
      for (const t of themes) option(t, THEME_IDS, 'themes');
      const paper = option(args.paper, PAPER_IDS, 'paper');
      const { doc, images } = checked(file, { teams: teamsOption(args.teams), pictures: true });
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-previews.html');
      write(out, renderPreview(doc, { themes, paper, images, webfonts }));
      process.stdout.write(`wrote ${out}: ${themes.length} theme preview${themes.length === 1 ? '' : 's'} (${themes.join(', ')})\n`);
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : file.replace(/\.html?$/i, '') + '.pdf';
      const { pages } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${pages} page${pages === 1 ? '' : 's'}\n`);
      return;
    }
    case 'themes': {
      if (args.json) {
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(10)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
