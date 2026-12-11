// Decide what goes on which page. Pure functions over the quiz model, so the
// page count is known before a browser opens the file.

import { DEFAULT_TEAMS, isPictureRound, roundPoints } from './validate.mjs';
import { charCount } from './text.mjs';

export const CARDS_PER_PAGE = 4;
export const ROWS_PER_BOARD = 20;
const CARD_CAPACITY = 21; // text lines on one cue card
const KEY_CAPACITY = 38; // text lines in one answer-key column

const lines = (text, perLine) => Math.max(1, Math.ceil(charCount(text || '') / perLine));

/** The height of one question on a cue card, in text lines. */
function cueWeight(q) {
  return (q.q ? lines(q.q, 36) : 0) + lines(q.a, 32) + 0.9 + (q.picture ? 2.9 : 0);
}

/** Split a round's questions over cue cards, close to even. */
function chunkRound(round) {
  const items = round.questions.map((q, i) => ({ q, n: i + 1, w: cueWeight(q) }));
  const noteW = round.note ? lines(round.note, 40) + 0.8 : 0;
  const greedy = (cap) => {
    const cards = [[]];
    let used = noteW;
    for (const it of items) {
      if (cards.at(-1).length && used + it.w > cap) {
        cards.push([]);
        used = 0;
      }
      cards.at(-1).push(it);
      used += it.w;
    }
    return cards;
  };
  const first = greedy(CARD_CAPACITY);
  const total = noteW + items.reduce((s, it) => s + it.w, 0);
  // Try a lower cap that spreads the questions evenly over the same number of cards.
  const even = greedy(Math.min(CARD_CAPACITY, total / first.length + 2.2));
  return even.length === first.length ? even : first;
}

/** Every cue card of the quiz, in reading order. */
export function cueCards(doc) {
  const cards = [{ kind: 'order' }];
  doc.rounds.forEach((round, ri) => {
    const chunks = chunkRound(round);
    chunks.forEach((items, ci) => cards.push({ kind: 'round', round, ri, items, part: ci + 1, parts: chunks.length }));
  });
  if (doc.tiebreaker) cards.push({ kind: 'tiebreaker' });
  return cards;
}

/** The answer key as pages of two columns of round blocks. */
export function keyPages(doc) {
  const blocks = doc.rounds.map((round, ri) => ({
    kind: 'round',
    round,
    ri,
    w: 2.8 + round.questions.reduce((s, q) => s + lines(q.a, 34), 0),
  }));
  if (doc.tiebreaker) blocks.push({ kind: 'tiebreaker', w: 2.8 + lines(doc.tiebreaker.q, 40) + lines(doc.tiebreaker.a, 34) });
  const total = blocks.reduce((s, b) => s + b.w, 0);
  const fill = (cap) => {
    const out = [[]];
    let used = 0;
    for (const b of blocks) {
      if (out.at(-1).length && used + b.w > cap) {
        out.push([]);
        used = 0;
      }
      out.at(-1).push(b);
      used += b.w;
    }
    return out;
  };
  // Balance the two columns of one page when the key fits one; else fill each column in turn.
  let cols = fill(KEY_CAPACITY);
  if (cols.length <= 2) {
    for (let cap = Math.max(total / 2, ...blocks.map((b) => b.w)); cap < KEY_CAPACITY; cap += 1) {
      const even = fill(cap);
      if (even.length <= 2) {
        cols = even;
        break;
      }
    }
  }
  const pages = [];
  for (let i = 0; i < cols.length; i += 2) pages.push(cols.slice(i, i + 2));
  return pages;
}

/** Scoreboard pages: the team rows, split evenly when they pass one page. */
export function boardPages(doc) {
  const teams = doc.teams ?? DEFAULT_TEAMS;
  const count = Math.ceil(teams / ROWS_PER_BOARD);
  const per = Math.ceil(teams / count);
  const pages = [];
  for (let from = 1; from <= teams; from += per) pages.push({ from, to: Math.min(teams, from + per - 1) });
  return pages;
}

/** Page counts of the two files, for the print check and the CLI report. */
export function pageCounts(doc) {
  const cues = Math.ceil(cueCards(doc).length / CARDS_PER_PAGE);
  const key = keyPages(doc).length;
  const board = boardPages(doc).length;
  return { cues, key, board, host: cues + key + board, teams: doc.rounds.length };
}

/** Totals for the running-order card. */
export function totals(doc) {
  return {
    rounds: doc.rounds.length,
    questions: doc.rounds.reduce((s, r) => s + r.questions.length, 0),
    points: doc.rounds.reduce((s, r) => s + roundPoints(r), 0),
    teams: doc.teams ?? DEFAULT_TEAMS,
    pictureRounds: doc.rounds.filter(isPictureRound).length,
  };
}
