// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import mint from './mint.mjs';
import gazette from './gazette.mjs';
import arcade from './arcade.mjs';
import indigo from './indigo.mjs';
import playroom from './playroom.mjs';

export const THEMES = Object.fromEntries([mint, gazette, arcade, indigo, playroom].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'mint';
