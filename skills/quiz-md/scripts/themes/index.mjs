// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import tavern from './tavern.mjs';
import chalk from './chalk.mjs';
import gameshow from './gameshow.mjs';
import gazette from './gazette.mjs';
import ticket from './ticket.mjs';

export const THEMES = Object.fromEntries([tavern, chalk, gameshow, gazette, ticket].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'tavern';
