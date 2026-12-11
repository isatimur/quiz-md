// The fixed words the engine prints. A quiz in another language overrides
// them with the `labels` block; every key here can be replaced.

export const LABELS = {
  round: 'Round',
  roundShort: 'R',
  teamName: 'Team name',
  team: 'Team',
  score: 'Score',
  total: 'Total',
  scoreboard: 'Scoreboard',
  answerKey: 'Answer key',
  hostOnly: 'Host only',
  runningOrder: 'Running order',
  tiebreaker: 'Tie-breaker',
  tiebreakerShort: 'TB',
  picture: 'Picture',
  questions: 'questions',
  points: 'pts',
  teams: 'teams',
  answer: 'A',
};
export const LABEL_KEYS = Object.keys(LABELS);

/** The labels for one quiz: the defaults, with the quiz's own words on top. */
export function labelsFor(doc) {
  const out = { ...LABELS };
  for (const [k, v] of Object.entries(doc.labels || {})) {
    if (LABEL_KEYS.includes(k) && typeof v === 'string' && v.trim()) out[k] = v;
  }
  return out;
}
