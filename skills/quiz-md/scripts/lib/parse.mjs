// Read a quiz written in Markdown into the quiz model (the same shape as the JSON schema).
//
//   ---
//   title: The Lantern Arms Quiz Night
//   teams: 8
//   ---
//   ## Round 1: Around the World
//   > A note for the host.
//   1. Which is the largest ocean on Earth? (2 points)
//      A: The Pacific Ocean
//   2. ![A red disc on white](pictures/flag.svg)
//      A: Japan
//   ## Tie-breaker
//   How many keys does a standard piano have?
//   A: 88
//
// parseQuiz never throws on bad input: it returns { doc, problems }, and each
// problem names the line and says how to fix it.

const KEYS = ['title', 'venue', 'date', 'host', 'teams', 'theme', 'paper', 'lang'];
const TIEBREAK = /^tie[\s-]?break(er)?s?$/i;
const ROUND_PREFIX = /^round\s+\d+\s*(?:[:.\-–—]\s*|$)/i;
const QUESTION = /^\s*\d+[.)]\s+(.*)$/;
const ANSWER = /^\s*(?:a|answer)\s*:\s*(.*)$/i;
const POINTS_LINE = /^\s*points?\s*:\s*(\S+)\s*$/i;
const POINTS_TAIL = /\s*\((\d+)\s*(?:points?|pts?)\)\s*$/i;
const PICTURE = /!\[([^\]]*)\]\(([^)\s]*)\)/;

const unquote = (v) => {
  const s = v.trim();
  return s.length >= 2 && ((s[0] === '"' && s.at(-1) === '"') || (s[0] === "'" && s.at(-1) === "'")) ? s.slice(1, -1) : s;
};
const join = (a, b) => (a ? `${a} ${b}` : b);

/** Parse the front matter block. Returns the index of the first body line. */
function frontMatter(lines, doc, problems) {
  if ((lines[0] || '').trim() !== '---') return 0;
  let i = 1;
  let inLabels = false;
  for (; i < lines.length; i++) {
    const raw = lines[i];
    if (raw.trim() === '---') return i + 1;
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    const m = raw.match(/^(\s*)([A-Za-z][\w-]*)\s*:\s*(.*)$/);
    if (!m) {
      problems.push(`line ${i + 1}: write front matter as "key: value"`);
      continue;
    }
    const [, indent, key, rest] = m;
    if (indent && inLabels) {
      doc.labels[key] = unquote(rest);
      continue;
    }
    inLabels = false;
    if (key === 'labels') {
      doc.labels = {};
      inLabels = true;
    } else if (key === 'teams') {
      const n = Number(unquote(rest));
      doc.teams = Number.isFinite(n) && rest.trim() !== '' ? n : unquote(rest);
    } else if (KEYS.includes(key)) {
      doc[key] = unquote(rest);
    } else {
      problems.push(`line ${i + 1}: unknown front matter key "${key}" (allowed: ${KEYS.join(', ')}, labels)`);
    }
  }
  problems.push('line 1: the front matter has no closing "---" line');
  return lines.length;
}

/** Parse quiz Markdown. Returns { doc, problems }. */
export function parseQuiz(text) {
  const src = String(text ?? '').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const lines = src.split('\n');
  const doc = {};
  const problems = [];
  let i = frontMatter(lines, doc, problems);
  doc.rounds = [];

  let round = null; // the open round
  let tb = null; // the open tie-breaker
  let q = null; // the open question
  let last = null; // 'q' or 'a': where a continuation line goes

  const takePicture = (target, line, n) => {
    const m = line.match(PICTURE);
    if (!m) return line;
    if (!target) return line;
    if (target.picture) problems.push(`line ${n}: one picture per question; move the second picture to its own question`);
    else target.picture = { src: m[2], alt: m[1].trim() };
    return (line.slice(0, m.index) + line.slice(m.index + m[0].length)).trim();
  };
  const takePoints = (target, line) => {
    const m = line.match(POINTS_TAIL);
    if (!m) return line;
    target.points = Number(m[1]);
    return line.slice(0, m.index).trim();
  };

  for (; i < lines.length; i++) {
    const n = i + 1;
    const line = lines[i];
    const t = line.trim();
    if (!t) continue;

    const h = t.match(/^(#{1,6})\s+(.*?)\s*#*$/);
    if (h) {
      q = null;
      last = null;
      if (h[1].length === 1) {
        if (doc.title === undefined) doc.title = h[2];
        continue;
      }
      if (TIEBREAK.test(h[2])) {
        if (doc.tiebreaker) problems.push(`line ${n}: a quiz has one tie-breaker; remove the second one`);
        tb = doc.tiebreaker = { q: '', a: '' };
        round = null;
      } else {
        round = { title: h[2].replace(ROUND_PREFIX, '').trim(), questions: [] };
        doc.rounds.push(round);
        tb = null;
      }
      continue;
    }

    if (t.startsWith('>')) {
      const note = t.replace(/^>\s?/, '');
      if (round) round.note = join(round.note, note);
      else problems.push(`line ${n}: a host note ("> ...") belongs under a round heading`);
      continue;
    }

    const a = t.match(ANSWER);
    if (a) {
      const target = tb || q;
      if (!target) problems.push(`line ${n}: this answer has no question; start the question with "1."`);
      else if (target.a) problems.push(`line ${n}: this question already has an answer; keep one "A:" line`);
      else {
        target.a = a[1].trim();
        last = 'a';
      }
      continue;
    }

    const p = t.match(POINTS_LINE);
    if (p && q) {
      q.points = Number(p[1]);
      continue;
    }

    if (tb) {
      if (PICTURE.test(t)) {
        problems.push(`line ${n}: the tie-breaker takes text only; remove the picture`);
        continue;
      }
      const body = (t.match(QUESTION) || [null, t])[1];
      if (last === 'a') tb.a = join(tb.a, body);
      else tb.q = join(tb.q, body);
      continue;
    }

    const qm = line.match(QUESTION);
    if (qm) {
      if (!round) {
        problems.push(`line ${n}: this question is outside a round; add a heading such as "## Round 1: General knowledge" above it`);
        continue;
      }
      q = { q: '', a: '' };
      round.questions.push(q);
      q.q = takePoints(q, takePicture(q, qm[1].trim(), n));
      last = 'q';
      continue;
    }

    if (q) {
      const rest = takePicture(q, t, n);
      if (!rest) continue;
      if (last === 'a') q.a = join(q.a, rest);
      else q.q = takePoints(q, join(q.q, rest));
      continue;
    }

    problems.push(
      round
        ? `line ${n}: text outside a question; start each question with a number ("1. ...") or mark a host note with ">"`
        : `line ${n}: text outside a round; add a heading such as "## Round 1: General knowledge" above the questions`,
    );
  }

  // Drop empty optional parts so the model matches the schema.
  for (const r of doc.rounds) {
    if (!r.title) delete r.title;
    for (const x of r.questions) {
      if (!x.q) delete x.q;
      if (x.picture && !x.picture.alt) delete x.picture.alt;
    }
  }
  return { doc, problems };
}
