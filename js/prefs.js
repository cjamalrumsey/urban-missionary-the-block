// Choices that belong to this device, not to one saved game: volumes, screen, controls.
const KEY = 'um-set';
export const DEF = { master: 70, music: 60, street: 60, voices: 60, fx: 70, station: 'auto', text: 0, left: false, turn: 1, invert: false, calm: false, contrast: false, arrow: true, chatter: true, scenes: true, typing: true, buzz: true };
const kept = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
export const P = { ...DEF }; for (const k in DEF) if (typeof kept[k] === typeof DEF[k]) P[k] = kept[k];
for (const k of ['master', 'music', 'street', 'voices', 'fx']) P[k] = Math.max(0, Math.min(100, P[k]));
export function setPref(k, v) { P[k] = v; try { localStorage.setItem(KEY, JSON.stringify(P)); } catch { } paint(); }
/* the parts of the page that follow these choices */
export function paint() { const c = document.body.classList; c.toggle('tx1', P.text === 1); c.toggle('tx2', P.text === 2); c.toggle('lefty', P.left); c.toggle('calm', P.calm); c.toggle('contrast', P.contrast); }
export const calm = () => P.calm || matchMedia('(prefers-reduced-motion:reduce)').matches;
export const buzz = ms => { if (P.buzz) try { navigator.vibrate?.(ms); } catch { } };
