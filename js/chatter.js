// Neighbors talking to each other. You hear the tune of it, quiet, louder as you walk up. They take turns, and sometimes one crosses the street to start it.
import * as THREE from 'three';
import { actors, near, routine } from './actors.js';
import { headOf } from './avatars.js';
import { think } from './moods.js';
import { sound } from './audio.js';
import { P } from './prefs.js';
import { G } from './game.js';
import { CAST } from './data.js';
import { S, hour } from './state.js';

const live = [], TOPIC = ['🏀', '🍗', '🎶', '🚌', '😂', '☀️', '👟', '📱', '🙏', '🌧️', '☕', '🐕', '💈', '🥬', '⚽', '❤️']; let nextVisit = 6, nextPair = 1.5;
const free = a => a && a !== G.player && !a.hidden && !a.lie && !a.path && !a.wait && !a.team && !a.convo && a.p.bones;
const talkers = () => live.map(c => [c.a.id, c.b.id]);
export const chats = { live, talkers };
function begin(a, b, secs, home) { const c = { a, b, t: 0, secs, turn: 0, who: Math.random() < .5 ? a : b, home }; a.convo = b.convo = c; live.push(c); for (const [q, o] of [[a, b], [b, a]]) { q.p.at = headOf(o.p, new THREE.Vector3()); if (!q.seat && !q.act && !G.held[q.id]) q.ry = Math.atan2(o.x - q.x, o.z - q.z); } return c; }
function end(c, i) { live.splice(i, 1); for (const q of [c.a, c.b]) { q.convo = null; if (!q.wait) { q.p.talk = 0; q.p.listen = 0; q.p.at = null; } } if (c.home) { c.home.busy = false; c.home.key = null; } }
/* how loud, and from which side */
const RIGHT = new THREE.Vector3();
function hear(a, cam) { const p = G.player, d = p ? Math.hypot(a.x - p.x, a.z - p.z) : 99, v = Math.max(0, 1 - d / 15) ** 1.5 * .5; RIGHT.setFromMatrixColumn(cam.matrixWorld, 0); return [v, ((a.x - cam.position.x) * RIGHT.x + (a.z - cam.position.z) * RIGHT.z) / 9]; }
export function stepChatter(dt, cam, quiet) {
  for (let i = live.length; i--;) { const c = live[i], { a, b } = c; c.t += dt;
    if (c.t > c.secs || a.hidden || b.hidden || a.path || b.path || a.wait || b.wait || a.team || b.team || !near(a, b, 5) || actors[a.id] !== a || actors[b.id] !== b) { end(c, i); continue; }
    if ((c.turn -= dt) > 0) continue; const w = c.who = c.who === a ? b : a, o = w === a ? b : a, long = .7 + Math.random() * 1.9; c.turn = long + .25 + Math.random() * .8; w.p.talk = 1; w.p.listen = 0; o.p.talk = 0; o.p.listen = 1; w.p.at = headOf(o.p, w.p.at || new THREE.Vector3()); o.p.at = headOf(w.p, o.p.at || new THREE.Vector3());
    clearTimeout(w.hush); w.hush = setTimeout(() => { if (w.convo) w.p.talk = 0; }, long * 1000); if (Math.random() < .5) think(w.p, TOPIC[Math.random() * TOPIC.length | 0], 2.4); if (P.chatter && !quiet) { const [v, pan] = hear(w, cam); sound.voice(w.id, long, w.c.kid, w.c.female, v, pan); } }
  if (quiet) return; const me = G.player; if (!me) return;
  /* people already standing close enough to talk */
  if ((nextPair -= dt) < 0) { nextPair = 1.6 + Math.random() * 2; const L = Object.values(actors).filter(a => free(a) && near(a, me, 30)); for (const a of L.sort(() => Math.random() - .5)) { const b = L.find(q => q !== a && near(q, a, 4)); if (b && live.length < 5) { begin(a, b, 6 + Math.random() * 9); break; } } }
  /* and now and then somebody walks over */
  if ((nextVisit -= dt) < 0) { nextVisit = 8 + Math.random() * 12; if (live.filter(c => c.home).length > 1) return; if (G.party || me.x > 200) return; const ok = a => free(a) && !a.busy && !a.kid && !a.seat && !CAST[a.id]?.extra && !G.held[a.id] && !(a.act && a.act !== 'phone' && a.act !== 'sweep'), L = Object.values(actors).filter(a => ok(a) && near(a, me, 32) && !G.wanted?.(a.id)); const a = L[Math.random() * L.length | 0], b = a && Object.values(actors).find(q => q !== a && free(q) && !q.busy && near(q, a, 20) && !near(q, a, 4)); if (!b) return; const an = Math.atan2(a.x - b.x, a.z - b.z), r = b.seat ? b.ry : an; a.busy = true; a.go(b.x + Math.sin(r) * 1.3, b.z + Math.cos(r) * 1.3, () => { if (a.wait || !near(a, b, 3.4) || b.hidden) { a.busy = false; a.key = null; return; } begin(a, b, 13 + Math.random() * 10, a); }); }
}
/* you and a neighbor, passing the time */
let turn = 0, mine = true; export function smallTalk(b, dt) { if ((turn -= dt) > 0) return mine; mine = !mine; const long = .7 + Math.random() * 1.5; turn = long + .2 + Math.random() * .4; if (P.chatter) sound.voice(mine ? 'me' : b.id, long, b.c.kid && !mine, mine ? !!S.look.f : !!b.c.female, .62); return mine; }
export const hushAll = () => { for (let i = live.length; i--;) end(live[i], i); };
