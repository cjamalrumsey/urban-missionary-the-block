// Levels, badges, hidden lights. Points come from showing up; levels open things to wear.
import * as THREE from 'three';
import { S, on, fire, tier, save } from './state.js';
import { G } from './game.js';
import { CAST, TRAPS, SKILLS } from './data.js';
import { SIDE } from './story.js';
import { HOME, comfort, memo } from './life.js';
import { scene, freeAt, groundY } from './town.js';
import { WEAR } from './wear.js';
import { sound } from './audio.js';
import { calm, buzz } from './prefs.js';

/* ---------- levels ---------- */
export const RANKS = [[0, 'New around here'], [150, 'Seen around'], [350, 'Regular'], [600, 'Known by name'], [900, 'Good neighbor'], [1300, 'Porch company'], [1800, 'Trusted'], [2400, 'Family around here'], [3400, 'Light on the neighborhood'], [5000, 'Urban missionary']];
export const rankAt = (x = S.xp) => { let i = 0; while (i + 1 < RANKS.length && x >= RANKS[i + 1][0]) i++; return i; };
export const toNext = () => { const i = rankAt(), a = RANKS[i][0], b = RANKS[i + 1]?.[0]; return b ? [S.xp - a, b - a] : [1, 1]; };
const locks = () => new Set(Object.keys(WEAR).flatMap(s => Object.keys(WEAR[s].L).filter(k => WEAR[s].L[k][1]?.(S)).map(k => WEAR[s].L[k][0])));
let had = null; export function points(n) {
  if (!S.name) return; const a = rankAt(); S.xp += Math.round(n); const b = rankAt(); fire('xp', n); if (b > a) { sound.rank(); buzz([40, 60, 40]); confetti(); G.ui.toast(`Level ${b + 1}: ${RANKS[b][1]}`, 'The neighborhood knows you a little better now.', 'star', 7000); memo('star', `Reached level ${b + 1}, ${RANKS[b][1]}.`); }
}
/* something new to wear? */
function news() { const L = locks(); if (had) for (const k of L) if (!had.has(k)) G.ui.toast('New in your closet: ' + k, 'Change clothes at home, or in Settings.', 'cut', 7000); had = L; }
on('chapter', () => points(150)); on('side', () => points(70)); on('tier', (id, n) => n > 0 && points(25)); on('met', () => points(10)); on('wish', () => points(15)); on('did', c => { points(c.o?.who ? 4 : 2); count(c); }); on('talked', (id, k) => { points(15 + k * 10); if (k > .99) bump('ears'); }); on('field', () => points(60)); on('bulb', () => points(20)); on('recall', () => { points(10); bump('recall'); }); on('played', n => points(4 + n)); on('money', () => 0);
const bump = (k, n = 1) => { S.st[k] = (S.st[k] || 0) + n; }; export { bump };
function count(c) { const l = c.label || ''; if (c.act === 'sweep') bump('sweep'); if (c.act === 'pray') bump('pray'); if (c.item) bump('gave'); if (c.item === 'meal') bump('plates'); if (c.item === 'socks') bump('socks'); if (/^(Sunday worship)/.test(l)) bump('sunday'); if (c.party === 'table') bump('table'); if (/^"Hey|^Say (hello|hey|good)/.test(l)) bump('hey'); }
on('fullday', () => bump('full'));

/* ---------- badges ---------- [name, how, icon, () => [so far, needed]] */
const kin = n => Object.keys(S.rel).filter(k => CAST[k] && tier(S.rel[k].t) >= n).length, met = () => Object.keys(S.rel).filter(k => CAST[k] && S.rel[k].met).length, st = k => S.st[k] || 0, sides = () => Object.keys(SIDE).filter(k => S.done[k]).length, field = () => Object.keys(S.field).length;
export const BADGES = {
  b1: ['Lights on', 'Light your first streetlight', 'star', () => [S.ch - 1, 1]], b4: ['Halfway down the row', 'Light 4 streetlights', 'star', () => [S.ch - 1, 4]], b8: ['The street is lit', 'Light all 8 streetlights', 'star', () => [S.ch - 1, 8]],
  n5: ['Names before needs', 'Meet 5 neighbors', 'social', () => [met(), 5]], n14: ['Everybody knows you', 'Meet 14 neighbors', 'people', () => [met(), 14]], hey: ['Good morning', 'Say hello 25 times', 'social', () => [st('hey'), 25]],
  f1: ['Somebody\'s friend', 'Make 1 friend', 'heart', () => [kin(3), 1]], f5: ['Pull up a chair', 'Make 5 friends', 'heart', () => [kin(3), 5]], fam: ['Like family', 'Become family to 3 neighbors', 'home', () => [kin(4), 3]],
  s1: ['Speed of trust', 'Finish a side quest', 'quest', () => [sides(), 1]], s5: ['On their time', 'Finish 5 side quests', 'quest', () => [sides(), 5]], s10: ['No small things', 'Finish every side quest', 'quest', () => [sides(), Object.keys(SIDE).length]],
  ears: ['Good ears', 'Get every answer right in 5 conversations', 'ask', () => [st('ears'), 5]], recall: ['You remembered', 'Remember what 3 neighbors told you', 'notes', () => [st('recall'), 3]], traps: ['Flip the script', 'Flip all 10 thought traps', 'spirit', () => [Object.keys(TRAPS).filter(k => S.traps[k]).length, Object.keys(TRAPS).length]],
  sweep: ['Broom before microphone', 'Sweep 5 times', 'broom', () => [st('sweep'), 5]], pray: ['Eyes open', 'Pray 15 times', 'spirit', () => [st('pray'), 15]], plates: ['Food travels', 'Give away 5 plates', 'food', () => [st('plates'), 5]], socks: ['Wool, not cotton', 'Give away 5 pairs of socks', 'drop', () => [st('socks'), 5]],
  sunday: ['Sit down and receive', 'Worship on 2 Sundays', 'spirit', () => [st('sunday'), 2]], full: ['A full day', 'Finish all three wishes on 3 days', 'sun', () => [st('full'), 3]], week: ['Still here', 'Live on the neighborhood for 14 days', 'home', () => [S.day + 1, 14]], home: ['Make it home', 'Fix up your whole place', 'home', () => [comfort(), Object.keys(HOME).length]],
  l5: ['Lights in the corners', 'Find 5 hidden lights', 'eye', () => [Object.keys(S.bulbs).length, 5]], l20: ['Nobody missed one', 'Find all 20 hidden lights', 'eye', () => [Object.keys(S.bulbs).length, BULBS.length]], hoop: ['So you can hear it go in', 'Hit 8 of 10 at the hoop', 'ball', () => [S.best.hoops || 0, 8]], beat: ['In the pocket', 'Score 90 in the beat game', 'music', () => [S.best.beat || 0, 90]],
  photo: ['Names before photos', 'Take a picture in photo mode', 'eye', () => [st('photo'), 1]], skill: ['Craftsman', 'Max out a skill', 'tools', () => [Math.floor(Math.max(...Object.keys(SKILLS).map(k => S.skills[k]))), 10]], real: ['For real, for real', 'Log 1 mission done on your own neighborhood', 'sun', () => [field(), 1]], real10: ['Taken outside', 'Log 10 missions done on your own neighborhood', 'sun', () => [field(), 10]]
};
export const earned = () => Object.keys(BADGES).filter(k => S.badges?.[k]).length;
let bt = 3; export function stepBadges(dt) {
  if ((bt -= dt) > 0) return; bt = 1.5; const first = !S.badges; if (first) S.badges = {}; let n = 0; for (const k in BADGES) { if (S.badges[k]) continue; const [a, b] = BADGES[k][3](); if (a < b) continue; S.badges[k] = S.day + 1; n++; if (first) continue; sound.badge(); buzz(30); G.ui.toast('Badge: ' + BADGES[k][0], BADGES[k][1] + '. ' + earned() + ' of ' + Object.keys(BADGES).length + '.', BADGES[k][2], 6500); S.xp += 0; points(25); break; } if (first && n) G.ui.toast(n === 1 ? 'A badge, already yours' : `${n} badges, already yours`, 'From before we were counting. See your badges in My life.', 'star', 8000); if (!first) news(); else had = locks();
}

/* ---------- hidden lights: twenty bulbs around the neighborhood, each with a small true thing ---------- [x, z, clue, words] */
export const BULBS = [
  [-52.5, -4.6, 'At the quiet end of your own street', 'Start where you live. Your own street is a mission field.'], [-40.2, -23.6, 'Behind Miss Odessa\'s house', 'Ask what\'s good here before you ask what\'s wrong.'], [-28.6, -8.4, 'Between the barbershop and next door', 'Learn one name today. Use it tomorrow.'], [-5.6, -14.6, 'Around the side of the Food Mart', 'You don\'t have to fix it. You do have to look at them.'],
  [5.2, -16.4, 'In the shade beside the church', 'Pick up a broom before you pick up a microphone.'], [23, -14.4, 'Where the church and The Booth almost touch', 'Everybody has something in their hands. Ask what it is.'], [34.9, -13, 'Between the music and the Commons', 'Quiet counts. Some of the best ministry has no words in it.'], [54.2, -14, 'Behind the Commons', 'Sit in the ugly chair with somebody. That\'s how doors open.'],
  [56, 3, 'Down by the school', 'Two adults, always, out in the open.'], [40.2, 18.2, 'Far corner of the vacant lot', 'Before you build anything, pick something up.'], [23.8, 17, 'Behind the Bridge House', 'Somebody coming home needs a bed, a phone, an ID, and you.'], [5, 13.4, 'Across from the church, where nobody parks', 'Go where the other groups don\'t.'],
  [-8, 25.8, 'Behind the hoop', 'Let the kids hang the nets. Then the nets are theirs.'], [-33, 24.4, 'Past the edge of the court', 'Be a regular. Regulars get told the truth.'], [-45.4, 32.6, 'The far bench in the park', 'Rest is not a reward. It\'s an instruction.'], [-57.4, 27, 'By the swings', 'Kneel down. Eye level is a kind of respect.'],
  [-57.6, 12.8, 'West gate of the park', 'Only promise what you can definitely do.'], [9.6, -39.4, 'West end of the underpass', 'Ask before the picture. Every person, every time.'], [35.8, -41, 'East end of the underpass', 'Don\'t go down there with a truck. Go down there with a chair.'], [27, -49.6, 'Deepest corner of the camp', 'They remember who came back, not who came.']
];
const bulbs = []; const glow = new THREE.MeshBasicMaterial({ color: '#ffe27a', toneMapped: false }), cap = new THREE.MeshStandardMaterial({ color: '#77736a', metalness: .8, roughness: .35 }); let haloM;
export function hangBulbs() {
  if (bulbs.length) return; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,240,180,.9)'); g.addColorStop(1, 'rgba(255,226,122,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); haloM = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false }); const s1 = new THREE.SphereGeometry(.12, 16, 12), s2 = new THREE.CylinderGeometry(.055, .045, .1, 12);
  BULBS.forEach((b, i) => { const f = freeAt(b[0], b[1]) || b, q = new THREE.Group(), a = new THREE.Mesh(s1, glow), k = new THREE.Mesh(s2, cap), h = new THREE.Sprite(haloM); k.position.y = -.14; h.scale.setScalar(.95); q.add(a, k, h); q.position.set(f[0], groundY(f[0], f[1]) + .95, f[1]); scene.add(q); bulbs.push({ q, i, x: f[0], z: f[1], y: q.position.y }); });
}
export const bulbSpots = () => bulbs.map(b => [b.x, b.z]);
export const nearestBulb = () => { const p = G.player; return bulbs.filter(b => !S.bulbs[b.i]).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; };
export function stepBulbs(dt, T, play) {
  const p = G.player; if (!p) return; for (const b of bulbs) { const got = S.bulbs[b.i], d = Math.hypot(b.x - p.x, b.z - p.z); b.q.visible = !got && play && d < 42; if (!b.q.visible) continue; b.q.position.y = b.y + (calm() ? 0 : Math.sin(T * 2 + b.i) * .07); if (d < 1.15 && !G.talking && !G.ui.modal) { S.bulbs[b.i] = S.day + 1; b.q.visible = false; sound.bulb(); buzz(20); fire('bulb', b.i); G.ui.toast(`Hidden light ${Object.keys(S.bulbs).length} of ${BULBS.length}`, BULBS[b.i][3], 'star', 7500); save(); } }
}
export function confetti() { if (calm()) return; const d = document.createElement('div'); d.className = 'confetti'; d.innerHTML = Array.from({ length: 46 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#f5d235', '#fff8ea', '#2f7bf0', '#141413'][i % 4]};animation-delay:${Math.random() * .6}s;--r:${Math.random() * 720 - 360}deg;--x:${Math.random() * 160 - 80}px"></i>`).join(''); document.body.append(d); setTimeout(() => d.remove(), 3600); }
