// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import press from './press.mjs';
import grid from './grid.mjs';
import friendly from './friendly.mjs';
import terminal from './terminal.mjs';
import conservatory from './conservatory.mjs';

export const THEMES = Object.fromEntries([press, grid, friendly, terminal, conservatory].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'press';
