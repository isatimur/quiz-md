// Validate a quiz model. Zero dependencies: this mirrors schema/quiz-md.schema.json,
// and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { LABEL_KEYS } from './labels.mjs';
import { charCount } from './text.mjs';

export const LIMITS = { title: 80, venue: 60, date: 40, host: 60 };
export const ROUND_LIMITS = { title: 60, note: 240 };
export const QUESTION_LIMITS = { q: 300, a: 160 };
export const COUNTS = {
  rounds: [1, 12],
  questions: [1, 20],
  pictures: 12,
  teams: [2, 40],
  points: [1, 20],
  label: 40,
  alt: 120,
};
export const REQUIRED = ['title', 'rounds'];
export const DEFAULT_TEAMS = 8;
const FIELDS = ['$schema', 'title', 'venue', 'date', 'host', 'teams', 'theme', 'paper', 'lang', 'labels', 'rounds', 'tiebreaker'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const DATA_IMAGE = /^data:image\/(png|jpeg|gif|webp|svg\+xml);base64,[A-Za-z0-9+/=\s]+$/;
const SCHEME = /^[a-z][a-z0-9+.-]*:/i;
export const IMAGE_EXT = /\.(png|jpe?g|gif|webp|svg)$/i;

/** True when a picture source is safe to print: http(s), an image data URL, or a local image path. */
export function safeSrc(src) {
  if (typeof src !== 'string' || !src.trim()) return false;
  if (/^https?:\/\/[^\s"'<>]+$/i.test(src)) return true;
  if (src.startsWith('data:')) return DATA_IMAGE.test(src);
  if (SCHEME.test(src) || src.startsWith('//')) return false;
  return IMAGE_EXT.test(src);
}

const isText = (v) => typeof v === 'string';
const isObject = (v) => v && typeof v === 'object' && !Array.isArray(v);
const isInt = (v, [min, max]) => Number.isInteger(v) && v >= min && v <= max;

function tooLong(errors, where, value, max) {
  if (isText(value) && charCount(value) > max) errors.push(`${where} has ${charCount(value)} characters; the limit is ${max}`);
}

/** Total points of a round. */
export const roundPoints = (round) => (round.questions || []).reduce((sum, q) => sum + (Number.isInteger(q?.points) ? q.points : 1), 0);
/** A round is a picture round when any of its questions has a picture. */
export const isPictureRound = (round) => (round.questions || []).some((q) => q && q.picture);

/** Check a quiz. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!isObject(doc)) return { errors: ['the quiz must be one object: a title and a list of rounds'], warnings };

  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  if (!isText(doc.title) || !doc.title.trim()) errors.push('the quiz needs a title: add "title: ..." to the front matter or a "# Title" line');
  for (const key of ['$schema', 'venue', 'date', 'host', 'theme', 'paper', 'lang']) {
    if (doc[key] !== undefined && !isText(doc[key])) errors.push(`"${key}" must be text`);
  }
  for (const [key, max] of Object.entries(LIMITS)) tooLong(errors, `"${key}"`, doc[key], max);
  if (doc.teams !== undefined && !isInt(doc.teams, COUNTS.teams)) {
    errors.push(`"teams" is ${JSON.stringify(doc.teams)}; use a whole number from ${COUNTS.teams[0]} to ${COUNTS.teams[1]}`);
  }
  if (isText(doc.theme) && !THEME_IDS.includes(doc.theme)) errors.push(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (isText(doc.paper) && !PAPER_IDS.includes(doc.paper)) errors.push(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (isText(doc.lang) && !LANG.test(doc.lang)) errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);

  if (doc.labels !== undefined) {
    if (!isObject(doc.labels)) errors.push('"labels" must be a block of "key: value" lines');
    else {
      for (const [k, v] of Object.entries(doc.labels)) {
        if (!LABEL_KEYS.includes(k)) errors.push(`unknown label "${k}" (allowed: ${LABEL_KEYS.join(', ')})`);
        else if (!isText(v) || !v.trim()) errors.push(`label "${k}" must be non-empty text`);
        else tooLong(errors, `label "${k}"`, v, COUNTS.label);
      }
    }
  }

  if (!Array.isArray(doc.rounds) || doc.rounds.length === 0) {
    errors.push('the quiz needs at least one round: add a heading such as "## Round 1: General knowledge" and numbered questions');
  } else {
    if (doc.rounds.length > COUNTS.rounds[1]) errors.push(`the quiz has ${doc.rounds.length} rounds; the limit is ${COUNTS.rounds[1]}`);
    doc.rounds.forEach((round, ri) => {
      const where = `round ${ri + 1}`;
      if (!isObject(round)) return void errors.push(`${where} must be an object with "questions"`);
      for (const key of Object.keys(round)) {
        if (!['title', 'note', 'questions'].includes(key)) errors.push(`${where}: unknown field "${key}" (allowed: title, note, questions)`);
      }
      for (const [key, max] of Object.entries(ROUND_LIMITS)) {
        if (round[key] !== undefined && !isText(round[key])) errors.push(`${where}: "${key}" must be text`);
        tooLong(errors, `${where}: the ${key}`, round[key], max);
      }
      if (!Array.isArray(round.questions) || round.questions.length === 0) {
        return void errors.push(`${where} has no questions; add numbered questions ("1. ...") with an "A: ..." line each`);
      }
      const picture = isPictureRound(round);
      const max = picture ? COUNTS.pictures : COUNTS.questions[1];
      if (round.questions.length > max) {
        errors.push(`${where} has ${round.questions.length} questions; ${picture ? 'a picture round' : 'a round'} fits ${max} on its answer sheet. Split it into two rounds`);
      }
      round.questions.forEach((q, qi) => {
        const at = `${where}, question ${qi + 1}`;
        if (!isObject(q)) return void errors.push(`${at} must be an object with "q" and "a"`);
        for (const key of Object.keys(q)) {
          if (!['q', 'a', 'points', 'picture'].includes(key)) errors.push(`${at}: unknown field "${key}" (allowed: q, a, points, picture)`);
        }
        if (q.q !== undefined && !isText(q.q)) errors.push(`${at}: the question must be text`);
        if (!q.picture && (!isText(q.q) || !q.q.trim())) errors.push(`${at} has no question text`);
        if (!isText(q.a) || !q.a.trim()) errors.push(`${at} has no answer; add a line "A: ..." under it`);
        for (const [key, lim] of Object.entries(QUESTION_LIMITS)) tooLong(errors, `${at}: the ${key === 'q' ? 'question' : 'answer'}`, q[key], lim);
        if (q.points !== undefined && !isInt(q.points, COUNTS.points)) {
          errors.push(`${at}: points are ${JSON.stringify(q.points)}; use a whole number from ${COUNTS.points[0]} to ${COUNTS.points[1]}`);
        }
        if (q.picture !== undefined) {
          if (!isObject(q.picture)) errors.push(`${at}: "picture" must be an object with "src"`);
          else {
            for (const key of Object.keys(q.picture)) {
              if (!['src', 'alt'].includes(key)) errors.push(`${at}: unknown picture field "${key}" (allowed: src, alt)`);
            }
            if (!safeSrc(q.picture.src)) {
              errors.push(`${at}: the picture must be a PNG, JPEG, GIF, WebP or SVG file path, or an https:// URL`);
            }
            if (q.picture.alt !== undefined && !isText(q.picture.alt)) errors.push(`${at}: the picture "alt" must be text`);
            tooLong(errors, `${at}: the picture description`, q.picture.alt, COUNTS.alt);
          }
        } else if (picture) {
          errors.push(`${at} has no picture, but ${where} is a picture round; give every question a picture or move this one to another round`);
        }
      });
    });
  }

  if (doc.tiebreaker !== undefined) {
    const tb = doc.tiebreaker;
    if (!isObject(tb)) errors.push('"tiebreaker" must be an object with "q" and "a"');
    else {
      for (const key of Object.keys(tb)) if (!['q', 'a'].includes(key)) errors.push(`tie-breaker: unknown field "${key}" (allowed: q, a)`);
      if (!isText(tb.q) || !tb.q.trim()) errors.push('the tie-breaker has no question; write it under the "## Tie-breaker" heading');
      if (!isText(tb.a) || !tb.a.trim()) errors.push('the tie-breaker has no answer; add a line "A: ..." under it');
      for (const [key, lim] of Object.entries(QUESTION_LIMITS)) tooLong(errors, `tie-breaker: the ${key === 'q' ? 'question' : 'answer'}`, tb[key], lim);
    }
  }

  if (!errors.length) {
    if (doc.teams === undefined) warnings.push(`no team count given; the scoreboard has ${DEFAULT_TEAMS} rows. Set "teams: <number>" or pass --teams`);
    for (const [ri, round] of doc.rounds.entries()) {
      for (const [qi, q] of round.questions.entries()) {
        if (q.picture && /^https?:/i.test(q.picture.src)) {
          warnings.push(`round ${ri + 1}, question ${qi + 1}: the picture loads from the web, so the pack needs a network to print. A local file is embedded in the page`);
        }
      }
    }
  }
  return { errors, warnings };
}
