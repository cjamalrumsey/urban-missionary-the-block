// Your ride: get in, drive the neighborhood, and give somebody a lift. People always come first: it stops for anybody in the way.
import * as THREE from 'three';
import { Builder, carGeo } from './kit.js';
import { scene, board, solids, obj, objs, makeGrids, freeAt, PLACE, groundY } from './town.js';
import { S, on, trust, need, rel, save, fire, moodlet } from './state.js';
import { actors, routine } from './actors.js';
import { CAST } from './data.js';
import { G } from './game.js';
import { stick } from './stick.js';
import { sound } from './audio.js';

export const car = { on: false, v: 0, at: null, ry: Math.PI / 2, g: null, trip: null, steer: 0 };
const L = 2.3, W = .95; let box = null, thing = null, wheels = [], lights = null, warned = 0, honk = 0;
export function buildRide() {
  const g = new THREE.Group(), b = new Builder(); carGeo(b, '#2a2c30', 'van'); b.box(0, 1.02, -.2, 1.9, .045, 3.9, '#f5d235', 'paint'); b.box(0, 1.8, -.7, 1.3, .05, .06, '#2a2c2e', 'metal'); b.box(0, 1.8, .1, 1.3, .05, .06, '#2a2c2e', 'metal'); for (const s of [-.66, .66]) b.box(s, 1.82, -.35, .05, .05, 1.5, '#2a2c2e', 'metal'); g.add(b.build()); for (const s of [1, -1]) { const q = board('UMU', .62, .28, { bg: '#f5d235', fg: '#141413' }); q.position.set(s * .945, .8, -.05); q.rotation.y = s * Math.PI / 2; g.add(q); } g.traverse(o => { o.matrixAutoUpdate = true; });
  lights = new THREE.SpotLight('#fff1cf', 0, 30, .55, .7, 1.2); lights.position.set(0, .9, 2.2); lights.target.position.set(0, 0, 12); g.add(lights, lights.target); scene.add(g); car.g = g; car.g.name = 'ride'; thing = obj('ride', 'Your ride', 0, 0, 2, 1.8, 4.7, { use: [0, 0, 0], icon: 'key' }); thing.hide = () => car.on; place([-46.5, -2.85, Math.PI / 2], true);
}
function place([x, z, ry], first) {
  car.at = [x, z]; car.ry = ry; car.g.position.set(x, groundY(x, z), z); car.g.rotation.set(0, ry, 0); if (box) solids.splice(solids.indexOf(box), 1); const c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry)), hx = s * L + c * W, hz = c * L + s * W; box = [x - hx, z - hz, x + hx, z + hz]; solids.push(box); if (!first) makeGrids();
  thing.x = x; thing.z = z; thing.y = groundY(x, z); thing.w = hx * 2; thing.d = hz * 2; thing.mesh.position.set(x, .9, z); thing.mesh.rotation.y = 0; thing.mesh.scale.set(hx * 2 / 2, 1, hz * 2 / 4.7); thing.mesh.updateMatrixWorld(); const side = [[1.55, 0], [-1.55, 0], [0, 3], [0, -3]].map(([a, b]) => [x + Math.cos(ry) * a + Math.sin(ry) * b, z - Math.sin(ry) * a + Math.cos(ry) * b]); const near = side.map(p => freeAt(...p)).filter(Boolean); thing.use = near.length ? [near[0][0], near[0][1], Math.atan2(x - near[0][0], z - near[0][1])] : [x + 2, z, 0];
}
export const parkRide = () => { const c = S.car; if (Array.isArray(c) && c.length === 3 && c.every(Number.isFinite) && !hitWall(c[0], c[1], c[2], box)) place(c); };
const corners = (x, z, ry) => { const c = Math.cos(ry), s = Math.sin(ry), P = []; const add = (a, b) => P.push([x + c * a + s * b, z - s * a + c * b]); for (let b = -L; b <= L + .01; b += L / 7) { add(-W + .1, b); add(W - .1, b); } for (const a of [-.55, -.28, 0, .28, .55]) { add(a, L); add(a, -L); } return P; };
function hitWall(x, z, ry, skip) { for (const [a, b] of corners(x, z, ry)) { if (a < -116 || a > 116 || b < -58 || b > 46) return true; for (const q of solids) if (q !== skip && a > q[0] && a < q[2] && b > q[1] && b < q[3]) return true; } return false; }
const PLACES = ['store', 'church', 'park', 'commons', 'school', 'bridge', 'barber'];
export function getIn(lift) {
  const P = G.player; P.stand(); P.path = null; car.on = G.riding = true; car.crew = Object.values(actors).filter(a => a.team && a !== P); for (const a of car.crew) a.hidden = true; car.v = 0; P.hidden = true; if (box) solids.splice(solids.indexOf(box), 1); box = null; makeGrids(); document.body.classList.add('driving'); sound.key?.(); if (lift) offer(); else car.trip = null; if (lift && !car.trip?.who) { car.trip = null; lift = false; } fire('quest'); G.ui.toast(lift ? 'Go pick them up' : 'You\'re driving', lift ? `${CAST[car.trip.who].n} needs a ride. Follow the yellow marker.` : 'Steer with the stick or W A S D. Press Get out when you\'re parked.', 'key', 5200); fire('ride');
}
function offer() { const L = Object.keys(actors).filter(k => CAST[k] && !CAST[k].extra && actors[k] !== G.player && !actors[k].hidden && !actors[k].team && !actors[k].busy && !actors[k].wait && actors[k].x < 200 && Math.abs(actors[k].x) < 74 && rel(k).t > 3 && G.wanted?.(k) !== true); const who = L.sort(() => Math.random() - .5)[0]; if (!who) { car.trip = { who: null }; return; } const a = actors[who]; car.trip = { who, st: 'get', to: PLACES.filter(p => PLACE[p] && Math.hypot(PLACE[p].x - a.x, PLACE[p].z - a.z) > 22).sort(() => Math.random() - .5)[0] || 'store' }; }
export const canLift = () => Object.keys(actors).some(k => CAST[k] && !CAST[k].extra && actors[k] !== G.player && !actors[k].hidden && !actors[k].busy && !actors[k].team && rel(k).t > 3 && actors[k].x < 200);
/* where the marker goes while you're giving a ride */
export const rideGoal = () => { const t = car.trip; if (!car.on || !t?.who) return null; if (t.st === 'get') { const a = actors[t.who]; return a && { x: a.x, z: a.z, y: 0, who: t.who }; } const p = PLACE[t.to]; return { x: p.x, z: p.z, y: 0, place: t.to }; };
export function getOut(force) {
  if (!car.on) return; if (!force && Math.abs(car.v) > 1.2) { G.ui.toast('Still rolling', 'Stop the car first.', 'key', 2200); return; } const P = G.player, [x, z] = car.at; if (car.trip?.who && car.trip.st === 'go') drop(true); car.on = G.riding = false; car.v = 0; car.trip = null; sound.engine?.(null); place([x, z, car.ry]); P.hidden = false; setTimeout(() => fire('quest')); const u = thing.use; P.place(u[0], u[1], u[2] + Math.PI); (car.crew || []).forEach((a, i) => { if (!a.team) return; const f = freeAt(u[0] + 1 + i * .7, u[1] + .6); a.hidden = false; if (f) a.place(f[0], f[1]); }); car.crew = null; document.body.classList.remove('driving'); S.car = [+x.toFixed(2), +z.toFixed(2), +car.ry.toFixed(3)]; save(); fire('ride');
}
function drop(early) { const t = car.trip, a = actors[t.who], f = freeAt(car.at[0] + Math.cos(car.ry) * -1.9, car.at[1] - Math.sin(car.ry) * -1.9) || [car.at[0], car.at[1]]; a.hidden = false; a.busy = false; a.place(f[0], f[1], car.ry - Math.PI / 2); a.key = null; a.busyFor = 0; if (!early) { trust(t.who, 6, 3); need('social', 14); need('spirit', 6); S.rides = (S.rides || 0) + 1; moodlet('Gave somebody a ride', '🚙', 5, 8); sound.good(); G.ui.say(t.who, ['I appreciate you. For real.', 'You didn\'t have to do that.', 'God bless you. Drive safe.', 'That would\'ve been two buses.'][Math.random() * 4 | 0]); G.ui.toast(`You got ${CAST[t.who].n} there`, 'A ride is twenty minutes of somebody being listened to.', 'heart', 6000); setTimeout(() => { if (!a.hidden) a.p.act = { k: 'wave', t: 0 }; }, 300); } }
export function beep() { if (honk > 0) return; honk = .6; sound.horn?.(); }
/* one moment of driving. keys: [side, forward] from the keyboard */
export function stepRide(dt, [kx, ky], brake, night) {
  honk -= dt; if (!car.g) return; lights.intensity = car.on && night > .2 ? 26 * night : 0; if (!car.on) return; const P = G.player; let sx = stick.x || kx, gas = -(stick.y || ky); if (G.talking || G.ui.modal) { sx = 0; gas = 0; brake = true; }
  const top = 12.5, v0 = car.v; if (brake) car.v -= Math.sign(car.v) * Math.min(Math.abs(car.v), 17 * dt); else if (gas > .05) car.v += (car.v < 0 ? 14 : 6.2 * (1 - car.v / top)) * gas * dt; else if (gas < -.05) car.v += (car.v > .2 ? 14 : 4) * gas * dt; else car.v -= Math.sign(car.v) * Math.min(Math.abs(car.v), 2.6 * dt); car.v = Math.max(-4, Math.min(top, car.v));
  car.steer += (sx * (.58 - Math.min(.38, Math.abs(car.v) * .032)) - car.steer) * Math.min(1, dt * 7); let [x, z] = car.at;
  /* people first: the car brakes for anyone ahead */ if (car.v > .3) { const c = Math.cos(car.ry), s = Math.sin(car.ry), look = 2.7 + car.v * car.v / 30 + 1; for (const k in actors) { const a = actors[k]; if (a === P || a.hidden) continue; const dx = a.x - x, dz = a.z - z, f = dx * s + dz * c, r = Math.abs(dx * c - dz * s); if (f > 0 && f < look && r < 1.5) { car.v = Math.max(0, car.v - 30 * dt); if (f < 3.7) car.v = 0; if (warned <= 0) { warned = 9; beep(); G.ui.toast('People first', 'You stopped for somebody in the road.', 'heart', 2600); } } } } warned -= dt;
  const ry = car.ry - Math.tan(car.steer) / 2.84 * car.v * dt, nx = x + Math.sin(ry) * car.v * dt, nz = z + Math.cos(ry) * car.v * dt; if (Math.abs(car.v) > .01) { if (!hitWall(nx, nz, ry)) { car.ry = ry; x = nx; z = nz; } else if (Math.abs(nz - z) > .0005 && !hitWall(nx, z, car.ry)) { x = nx; car.v *= 1 - 1.4 * dt; } else if (Math.abs(nx - x) > .0005 && !hitWall(x, nz, car.ry)) { z = nz; car.v *= 1 - 1.4 * dt; } else if (!hitWall(x, z, ry)) { car.ry = ry; car.v *= 1 - 4 * dt; } else { if (Math.abs(car.v) > 3) sound.bump?.(); car.v *= -.22; if (Math.abs(car.v) < .3) car.v = 0; } }
  car.at[0] = x; car.at[1] = z; const g = car.g, y = groundY(x, z); g.position.set(x, g.position.y + (y - g.position.y) * Math.min(1, dt * 9), z); g.rotation.set(-(car.v - v0) / Math.max(dt, .001) * .0022, car.ry, car.steer * car.v * .006, 'YXZ'); P.root.position.set(x, y, z); P.ry = car.ry; P.path = null; P.push = 0;
  const t = car.trip; if (t?.who) { const a = actors[t.who], q = rideGoal(); if (!a) car.trip = null; else if (Math.hypot(q.x - x, q.z - z) < (t.st === 'get' ? 5.5 : 9) && Math.abs(car.v) < 1) { if (t.st === 'get') { a.stand(); a.hidden = true; a.busy = true; t.st = 'go'; sound.tap(); fire('quest'); G.ui.toast(`${CAST[t.who].n} got in`, `Taking them to ${PLACE[t.to].name}. Drive easy.`, 'key', 5000); } else { drop(); car.trip = null; fire('quest'); } } } sound.engine?.(Math.abs(car.v) / top);
}

/* time jumped, or the story needs you on your feet */
on('jump', () => { if (car.on) getOut(true); });
