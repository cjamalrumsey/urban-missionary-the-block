// What the neighbors look like: the same faces, hair, clothes and ink you can pick for yourself. Elders, uniforms and kids keep their own models.
import { S } from './state.js';
import { tidy } from './wear.js';
const m = (head, skin, o) => ({ f: 0, head, skin, hair: 'low', ...o }), w = (head, skin, o) => ({ f: 1, head, skin, hair: 'own', ...o });
const STATE = { top: 'tee2', tfab: 'cotton', topc: '#d9d6cc', tfit: 1, bot: 'khaki', bfab: 'canvas', botc: '#a8946a', bfit: 1, sho: 'canvas', shoc: '#f2f0ea' }; // what the men at Redfield State wear
const HOME = { top: 'box', print: 'grace', bot: 'wide', botc: '#26282d', sho: 'chunk', hat: 'cap', neck: 'chain' };
export const LOOKS = {
  tone: m('b', '#7b5238', { hair: 'fade', beard: 'short', top: 'work', tfab: 'canvas', topc: '#1c1d20', inc: '#f2f0ea', print: 'crown', bot: 'dark', bfit: 1, sho: 'wheat', neck: 'cuban', wrist: 'watch', ink: 'faith', face: { heavy: .55, strong: .5 } }),
  malik: m('a', '#523423', { hair: 'twists', beard: 'stache', top: 'big', topc: '#2a2b2e', print: 'city', bot: 'stack', sho: 'chunk', neck: 'rope', ear: 'studs', ink: 'lines', hand: 1 }),
  jaylen: m('c', '#a67655', { hair: 'own', beard: 'goatee', top: 'jersey', topc: '#f5c400', print: 'number', bot: 'ball', sho: 'high', hat: 'band', wrist: 'black', ink: 'faith', inkat: 'left', face: { strong: .5 } }),
  slim: m('h', '#c79976', { hairc: '#33221a', hair: 'low', beard: 'full', hat: 'beanie', hatc: '#3a3b3a', top: 'flannel', tfit: 2, topen: 1, inc: '#8b8f94', bot: 'util', botc: '#4a4638', sho: 'boots', face: { heavy: -.7, cheek: -.4 } }),
  danny: m('f', '#906345', { hair: 'fade', beard: 'short', ink: 'roses', inkat: 'both', nink: 'script', ...STATE }),
  ray: m('e', '#d3a888', { hairc: '#33221a', hair: 'low', beard: 'none', top: 'hoodie', tfab: 'fleece', topc: '#5b6168', tfit: 2, bot: 'sweats', botc: '#3d4045', sho: 'black', face: { heavy: -.5 } }),
  tasha: w('d', '#66432d', { top: 'varsity', back: 'varsity', inc: '#f2f0ea', bot: 'wide', sho: 'chunk', ear: 'hoops' }),
  skye: w('i', '#d3a888', { hairc: '#7c2f1c', top: 'big', topc: '#4b5a37', print: 'stars', bot: 'stack', sho: 'skate', ear: 'studs', ink: 'lines', inkat: 'fore' }),
  keisha: w('g', '#7b5238', { hair: 'own', top: 'box', tfab: 'cloud', bot: 'sweats', botc: '#26282d', sho: 'chunk', ear: 'hoops', wrist: 'cuff' }),
  v1: w('k', '#ddb69a', { hairc: '#6e4a2e', top: 'scoop', topc: '#4aa3c7', bot: 'jeans', sho: 'sneaker' }), v2: m('k', '#ddb69a', { hair: 'own', hairc: '#6e4a2e', top: 'polo', bot: 'khaki', sho: 'runner', face: { heavy: .5 } }),
  a1: w('h', '#906345', { hair: 'curls', top: 'puffer', topc: '#f5c400', bot: 'camo', sho: 'boots', ear: 'gold' }), a2: w('f', '#d3a888', { hairc: '#33221a', hair: 'bun', top: 'work', tfab: 'denim', inc: '#1c1d20', bot: 'util', sho: 'boots', hat: 'bandana', hatc: '#a3271f' }),
  a3: w('l', '#ddb69a', { hairc: '#b9935a', top: 'pvest', topc: '#1c1d20', bot: 'wide', sho: 'chunk', ear: 'studs' }), a4: w('e', '#a67655', { top: 'cardigan', bot: 'light', sho: 'flats', neck: 'pearls' }),
  p1: m('h', '#c79976', { hair: 'low', ink: 'lines', inkat: 'fore', ...STATE, hat: 'skull', hatc: '#e8e4d8' }), p2: m('a', '#3f281b', { hair: 'rows', beard: 'short', ...STATE, top: 'sweater', tfab: 'fleece', topc: '#b9b6ac' }), p3: m('j', '#906345', { hair: 'bald', beard: 'goatee', ink: 'faith', hand: 1, nink: 'cross', ...STATE, top: 'tank', tfab: '' }), p4: m('e', '#d3a888', { hair: 'fade', hairc: '#6e4a2e', beard: 'full', ink: 'roses', ...STATE }), p5: m('g', '#66432d', { hair: 'locs', beard: 'stubble', eyes: 'square', ...STATE, face: { heavy: .6 } })
};
const made = {};
export const lookOf = id => { const L = LOOKS[id]; if (!L) return null; if (id === 'danny' && S.flags?.home) return tidy({ ...clean(L), ...HOME, lite: 1 }); return made[id] ||= tidy({ ...L, lite: 1 }); };
const clean = L => { const o = { ...L }; for (const k in STATE) delete o[k]; return o; };
