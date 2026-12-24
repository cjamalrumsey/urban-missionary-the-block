// People in motion: walking, sitting, following a day plan, and doing things with their hands.
import * as THREE from 'three';
import { makePerson, animate } from './people.js';
import { headOf } from './avatars.js';
import { scene, SPOT, findPath, groundY, nearFree, walkable } from './town.js';
import { CAST, DAYPLAN } from './data.js';
import { dow } from './state.js';

export const actors = {};
const V = () => new THREE.Vector3(), a1 = V(), a2 = V(), a3 = V(), a4 = V(), a5 = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
const turn = (a, b, k) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * k; };

/* ---------- arms that reach ---------- */
function swing(bone, from, to) { q1.setFromUnitVectors(a4.copy(from).normalize(), a5.copy(to).normalize()); bone.parent.getWorldQuaternion(q2); bone.quaternion.premultiply(q1.multiply(q2)).premultiply(q2.invert()); bone.updateMatrixWorld(true); }
const ARM = [[12, 13, 14], [30, 31, 32]]; // left (+x), right (-x)
function reach(p, side, x, y, z, w = 1) {
  if (!p.bones) return; const [s, e, h] = ARM[side].map(i => p.bones[i]), T = p.root.localToWorld(a1.set(x, y * p.k * .98, z)); s.updateWorldMatrix(true, true);
  const S = s.getWorldPosition(V()), E = e.getWorldPosition(V()), H = h.getWorldPosition(V()), L1 = S.distanceTo(E), L2 = E.distanceTo(H); T.lerp(H, 1 - w); const D = T.clone().sub(S), d = Math.min(D.length(), (L1 + L2) * .985); D.normalize();
  const c = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), n = Math.sqrt(Math.max(0, 1 - c * c)), pole = a2.set(side ? -.55 : .55, -1, -.35).applyQuaternion(p.root.quaternion); pole.addScaledVector(D, -pole.dot(D)).normalize();
  const E2 = S.clone().addScaledVector(D, L1 * c).addScaledVector(pole, L1 * n), G = S.clone().addScaledVector(D, d); swing(s, E.sub(S), E2.clone().sub(S)); e.getWorldPosition(E); h.getWorldPosition(H); swing(e, H.sub(E), G.sub(E));
}

/* ---------- things in hands ---------- */
const M = (c, r = .7, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }), part = (g, c, x = 0, y = 0, z = 0, r, me) => { const m = new THREE.Mesh(g, typeof c === 'string' ? M(c, r, me) : c); m.position.set(x, y, z); m.castShadow = true; return m; };
const cyl = (r, h, r2 = r) => new THREE.CylinderGeometry(r, r2, h, 14), box = (a, b, c) => new THREE.BoxGeometry(a, b, c);
const PROP = {
  broom: () => { const g = new THREE.Group(); g.add(part(cyl(.014, 1.35), '#c9a46a', 0, .72), part(box(.34, .16, .07), '#d9a441', 0, .06), part(box(.3, .06, .06), '#b3261e', 0, .16)); return g; }, shovel: () => { const g = new THREE.Group(); g.add(part(cyl(.016, 1.1), '#a5794a', 0, .75), part(box(.2, .28, .03), '#6c7276', 0, .1, 0, .4, .7)); return g; },
  ball: () => { const g = new THREE.Group(); g.add(part(new THREE.SphereGeometry(.12, 18, 14), '#d8692a', 0, 0, 0, .8)); for (const r of [0, 1.57]) { const t = part(new THREE.TorusGeometry(.121, .004, 5, 26), '#1c1c1c'); t.rotation.y = r; g.add(t); } return g; },
  carton: () => { const g = new THREE.Group(); g.add(part(box(.42, .3, .32), '#b98d5a', 0, 0), part(box(.06, .305, .325), '#f5d235', 0, 0)); return g; }, bag: () => { const g = new THREE.Group(); g.add(part(box(.28, .36, .17), '#c7a271', 0, 0)); g.add(part(new THREE.SphereGeometry(.07, 8, 6), '#4f9a3c', .05, .2), part(new THREE.SphereGeometry(.06, 8, 6), '#c8342c', -.06, .19)); return g; },
  spoon: () => { const g = new THREE.Group(); g.add(part(cyl(.01, .34), '#a5794a', 0, -.1)); return g; }, pot: () => part(cyl(.17, .2), '#3a3d40', 0, 0, 0, .4, .6), roller: () => { const g = new THREE.Group(); const c = part(cyl(.04, .24), '#f5d235', 0, .1, .1); c.rotation.z = Math.PI / 2; g.add(c, part(cyl(.012, .3), '#333', 0, -.04, .02)); return g; },
  mic: () => { const g = new THREE.Group(); g.add(part(cyl(.017, .17, .013), '#1a1a1c', 0, -.06, 0, .4, .5), part(new THREE.SphereGeometry(.034, 12, 10), '#a9aeb2', 0, .05, 0, .35, .8)); return g; }, harp: () => part(box(.13, .035, .03), '#c9ced2', 0, 0, 0, .25, .9), plate: () => { const g = new THREE.Group(); g.add(part(cyl(.13, .015, .1), '#f7f4ec'), part(new THREE.SphereGeometry(.05, 8, 6), '#c98a3c', .03, .02), part(new THREE.SphereGeometry(.045, 8, 6), '#5a8f3c', -.04, .015)); return g; },
  cup: () => part(cyl(.04, .1, .032), '#f5f1e6'), clippers: () => part(box(.05, .15, .04), '#1b1c1f', 0, 0, 0, .3, .4), book: () => { const g = new THREE.Group(); const l = part(box(.15, .02, .21), '#fbf7ea', .075, 0), r = part(box(.15, .02, .21), '#fbf7ea', -.075, 0); l.rotation.z = .16; r.rotation.z = -.16; g.add(l, r, part(box(.32, .008, .22), '#1d1d1f', 0, -.02)); return g; }, candle: () => { const g = new THREE.Group(); g.add(part(cyl(.02, .14), '#f7f2e2', 0, 0), part(new THREE.SphereGeometry(.022, 8, 8), new THREE.MeshBasicMaterial({ color: '#ffc15a' }), 0, .1)); g.children[1].scale.y = 1.7; return g; }, tent: () => part(new THREE.CapsuleGeometry(.13, .5, 4, 10), '#3d6f9a'), suitcase: () => { const g = new THREE.Group(); g.add(part(box(.42, .56, .24), '#2f8a56', 0, .34, 0, .5), part(box(.18, .3, .03), '#555', 0, .72)); return g; }
};
function hold(p, k) { if (p.held === k) return p.prop; if (p.prop) { p.prop.removeFromParent(); p.prop.traverse(o => { o.geometry?.dispose(); }); } p.held = k; p.prop = k ? PROP[k]() : null; if (p.prop) p.root.add(p.prop); return p.prop; }

/* ---------- what the body does during each activity. sy: how much lower the chest is when seated ---------- */
const down = (p, z = .8, y = .4) => (p.at = p.root.localToWorld(a3.set(0, y, z)).clone());
const DO = {
  sweep(p, t) { const s = Math.sin(t * 3), b = hold(p, 'broom'); b.position.set(s * .32, 0, .62); b.rotation.set(-.32, 0, s * .28); reach(p, 0, .08 - s * .02, 1.2, .3); reach(p, 1, s * .1, .92, .42); down(p); },
  dig(p, t) { const s = Math.sin(t * 2.2), b = hold(p, 'shovel'); b.position.set(0, .08 + s * .16, .62); b.rotation.set(-.4 - s * .2, 0, .1); reach(p, 0, .1, 1.14 + s * .12, .3); reach(p, 1, -.06, .8 + s * .12, .45); down(p); },
  ball(p, t) { const u = Math.abs(Math.sin(t * 3.6)), b = hold(p, 'ball'), y = .14 + u * .78; b.position.set(-.26, y, .42); b.rotation.x = t * 5; reach(p, 1, -.25, Math.max(y + .13, .86), .38, .9); },
  shoot(p, t) { const u = (t % 3) / 3, b = hold(p, 'ball'); if (u < .4) { const k = u / .4; b.position.set(-.04, 1.15 + k * .8, .34); reach(p, 0, .08, 1.12 + k * .75, .3); reach(p, 1, -.1, 1.08 + k * .85, .28); } else if (u < .72) { const k = (u - .4) / .32; b.position.set(-.04 * (1 - k), 1.95 + k * 1.1 + Math.sin(k * Math.PI) * 1.5, .34 + k * 4.0); reach(p, 0, .1, 1.75 - k * .5, .4, 1 - k); reach(p, 1, -.1, 1.95 - k * .3, .45, 1 - k); } else { const k = (u - .72) / .28; b.position.set(0, Math.max(.13, 3.05 - k * 3.2), 4.34 - k * k * 3.9); } p.at = p.root.localToWorld(a3.set(0, 2.9, 4.3)).clone(); },
  cook(p, t) { const c = Math.cos(t * 3.4) * .07, s = Math.sin(t * 3.4) * .06, b = hold(p, 'spoon'); b.position.set(-.13 + c, 1.13, .46 + s); b.rotation.x = -.35; reach(p, 1, -.13 + c, 1.16, .42 + s); reach(p, 0, .24, 1.0, .34); down(p, .55, .95); },
  type(p, t, sy) { hold(p); reach(p, 0, .13, .86 + Math.abs(Math.sin(t * 9)) * .02, .4); reach(p, 1, -.13, .86 + Math.abs(Math.sin(t * 8 + 1)) * .02, .4); down(p, .75, .95); },
  write(p, t, sy) { hold(p); reach(p, 1, -.12 + Math.sin(t * 5) * .04, 1.0 - sy * .3, .38); reach(p, 0, .15, .98 - sy * .3, .34); down(p, .6, .8 - sy * .1); },
  read(p, t, sy) { const b = hold(p, 'book'); b.position.set(0, 1.12 - sy, .34); b.rotation.x = .6; reach(p, 0, .14, 1.1 - sy, .32); reach(p, 1, -.14, 1.1 - sy, .32); down(p, .5, 1.0 - sy); },
  pray(p, t, sy) { hold(p); reach(p, 0, .025, 1.2 - sy, .24); reach(p, 1, -.025, 1.2 - sy, .24); down(p, .8, .2); },
  lift(p, t) { hold(p); const s = Math.sin(t * 1.4) * .05; reach(p, 0, .34 + s, 1.82, .14); reach(p, 1, -.34 + s, 1.82, .14); p.at = p.root.localToWorld(a3.set(0, 2.6, 2)).clone(); },
  eat(p, t, sy) { const u = Math.max(0, Math.sin(t * 1.6)), b = hold(p, 'plate'); b.position.set(.02, .84, .42); if (!sy) { b.position.set(.08, 1.08, .32); reach(p, 0, .12, 1.05, .3); } else reach(p, 0, .2, .84, .34); reach(p, 1, -.14 + u * .1, (sy ? .9 : 1.12) + u * (sy ? .2 : .36), .36 - u * .2); },
  sip(p, t, sy) { const u = Math.max(0, Math.sin(t * .9)) ** 3, b = hold(p, 'cup'); const y = 1.02 - sy * .7 + u * (.42 + sy * .25), z = .34 - u * .16; b.position.set(-.1, y + .05, z + .04); reach(p, 1, -.12, y, z); },
  cut(p, t) { const b = hold(p, 'clippers'), c = Math.sin(t * 2.4) * .06; b.position.set(-.1 + c, 1.36, .48); reach(p, 1, -.12 + c, 1.3, .44); reach(p, 0, .16, 1.34, .46); p.at = p.root.localToWorld(a3.set(0, 1.25, .7)).clone(); },
  paint(p, t) { const b = hold(p, 'roller'), x = -.12 + Math.sin(t * .7) * .24, y = 1.45 + Math.sin(t * 2.6) * .32; b.position.set(x, y, .5); reach(p, 1, x, y - .1, .47); p.at = p.root.localToWorld(a3.set(x, y, .8)).clone(); },
  box(p, t) { const b = hold(p, 'carton'); b.position.set(0, 1.02 + Math.sin(t * 2) * .01, .4); reach(p, 0, .21, .98, .36); reach(p, 1, -.21, .98, .36); }, bag(p) { const b = hold(p, 'bag'); b.position.set(-.06, 1.1, .3); reach(p, 0, .1, 1.02, .36); reach(p, 1, -.2, 1.0, .34); }, tentroll(p) { const b = hold(p, 'tent'); b.rotation.z = Math.PI / 2; b.position.set(0, 1.0, .36); reach(p, 0, .2, .96, .36); reach(p, 1, -.2, .96, .36); },
  mic(p, t) { const b = hold(p, 'mic'); b.position.set(-.05, 1.42, .2); b.rotation.x = -.5; reach(p, 1, -.07, 1.36, .23); reach(p, 0, .3 + Math.sin(t * 2.2) * .1, 1.15 + Math.sin(t * 3) * .12, .36); }, harp(p, t, sy) { const b = hold(p, 'harp'); b.position.set(Math.sin(t * 5) * .02, 1.5 - sy, .16); reach(p, 0, .06, 1.44 - sy, .17); reach(p, 1, -.06, 1.44 - sy, .17); }, candle(p) { const b = hold(p, 'candle'); b.position.set(-.05, 1.16, .32); reach(p, 1, -.06, 1.12, .3); down(p, .6, .9); },
  dap(p, t) { hold(p); reach(p, 1, -.02, 1.08 + Math.sin(t * 7) * .05, .42); }, touch(p, t) { hold(p); reach(p, 0, .1, .5, .5); reach(p, 1, -.1, .5, .5); down(p, .7, .2); }, case(p) { const b = hold(p, 'suitcase'); b.position.set(-.34, 0, .1); reach(p, 1, -.32, .78, .1); }, drum(p, t) { hold(p); reach(p, 0, .15, .84 + Math.max(0, Math.sin(t * 9)) * .07, .42); reach(p, 1, -.15, .84 + Math.max(0, Math.sin(t * 9 + 3.1)) * .07, .42); down(p, .75, .95); }
};

/* ---------- one person ---------- */
export class Actor {
  constructor(id, look, o = {}) { this.id = id; this.c = CAST[id] || o; this.p = makePerson({ av: look.av, female: !!look.female, h: look.h }); this.root = this.p.root; this.root.name = id; this.p.owner = this; this.ry = 0; this.path = null; this.act = null; this.seat = 0; this.hidden = false; this.kid = look.kid; this.v = look.kid ? 1.7 : 1.45 + (id.length % 3) * .08; this.lie = 0; scene.add(this.root); actors[id] = this; }
  get x() { return this.root.position.x; } get z() { return this.root.position.z; }
  place(x, z, ry = this.ry) { this.path = null; this.root.position.set(x, groundY(x, z), z); this.ry = ry; this.root.rotation.y = ry; this.seat = 0; }
  stand() { if (this.seat || this.lie) { const f = nearFree(this.x, this.z), st = this.seat && !this.path; if (st) for (const q of [0, 1.57, -1.57, 3.14]) { const x = this.x + Math.sin(this.ry + q) * .62, z = this.z + Math.cos(this.ry + q) * .62; if (walkable(x, z)) { this.path = [[x, z]]; this.pi = 0; break; } } this.seat = 0; this.lie = 0; if (f) this.root.position.y = groundY(this.x, this.z); } this.p.pose = 'stand'; this.act = null; hold(this.p); this.p.at = null; }
  go(x, z, then, run) { this.stand(); const P = findPath(this.x, this.z, x, z); this.then = then; this.run = run; if (!P || !P.length) { this.place(x, z); this.path = null; const f = this.then; this.then = null; f?.(); return false; } this.path = P; this.pi = 0; return true; }
  halt() { this.path = null; this.then = null; }
  to(s, then) { const S = typeof s === 'string' ? SPOT[s] : s; this.spot = S; return this.go(S.x, S.z, () => { this.settle(S); then?.(); }); }
  settle(S) { this.ry = S.ry || 0; this.spot = S; if (S.sit) { this.sit(S); } else { this.tx = S.x; this.tz = S.z; } }
  sit(S) { this.seat = S.sit; this.p.pose = 'sit'; this.root.position.set(S.x, groundY(S.x, S.z) + S.sit - .45, S.z); this.ry = S.ry || 0; }
  warp(s) { const S = typeof s === 'string' ? SPOT[s] : s; if (!S) return; this.stand(); this.place(S.x, S.z, S.ry || 0); this.settle(S); this.root.rotation.y = this.ry; }
  do(k) { this.act = k; if (!k) { hold(this.p); this.p.at = null; } }
  face(o) { if (!this.seat) this.ry = Math.atan2(o.x - this.x, o.z - this.z); this.p.at = headOf(o.p || o, V()); }
  update(dt, t, cam) {
    const r = this.root, p = this.p; let sp = this.push || 0; r.visible = !this.hidden;
    if (this.path) { let left = this.v * (this.run ? 2 : 1) * dt; sp = this.v * (this.run ? 2 : 1); while (left > 0 && this.pi < this.path.length) { const [x, z] = this.path[this.pi], dx = x - r.position.x, dz = z - r.position.z, d = Math.hypot(dx, dz); if (d < .02 || d <= left) { r.position.x = x; r.position.z = z; left -= d; this.pi++; } else { r.position.x += dx / d * left; r.position.z += dz / d * left; this.ry = Math.atan2(dx, dz); left = 0; } } const g = groundY(r.position.x, r.position.z); r.position.y += (g - r.position.y) * Math.min(1, dt * 12); if (this.pi >= this.path.length) { this.path = null; const f = this.then; this.then = null; f?.(); } }
    else if (this.tx !== undefined) { r.position.x += (this.tx - r.position.x) * Math.min(1, dt * 6); r.position.z += (this.tz - r.position.z) * Math.min(1, dt * 6); if (Math.hypot(this.tx - r.position.x, this.tz - r.position.z) < .02) this.tx = undefined; }
    r.rotation.y = turn(r.rotation.y, this.ry, Math.min(1, dt * 9)); if (this.hidden || !p.mesh) return; const d = cam.position.distanceTo(r.position); if (d > 130) { r.visible = false; return; } p.far = d > 34; this.f = (this.f || 0) + 1; this.owe = (this.owe || 0) + dt; if (d > 45 && this.f % 3) return; const step = Math.min(.12, this.owe); this.owe = 0;
    p.pose = this.seat ? 'sit' : this.act === 'phone' ? 'phone' : this.act === 'stand2' ? 'cross' : 'stand'; animate(p, step, t, sp / Math.max(.6, 1));
    if (p.mesh.isMesh && p.bones) { const L = this.lie; p.mesh.rotation.set(L ? -Math.PI / 2 : 0, 0, L === 3 ? 1.35 : 0); p.mesh.position.set(0, L === 1 ? .62 : L ? .14 : 0, L ? .85 : 0); }
    if (this.act && DO[this.act] && !this.path && !this.push && p.bones && d < 60) { r.updateMatrixWorld(true); DO[this.act](p, t, this.seat ? .42 : 0); } else if (p.held) hold(p);
  }
  gone() { this.p.dispose(); if (actors[this.id] === this) delete actors[this.id]; }
}

/* ---------- a day on the block ---------- */
const at = (id, h) => { const L = DAYPLAN[id]; if (!L) return null; if (id === 'tasha' && dow() === 1 && h >= 17 && h < 21.5) return [17, 'wallside', 'stand']; let e = L[0]; for (const q of L) if (h >= q[0]) e = q; return e; }; // Tuesdays, Tasha visits her brother's name
export const planOf = at;
export function backAt(id, h) { const L = DAYPLAN[id]; if (!L) return null; const n = L.find(q => q[0] > h && q[2] !== 'off') || L.find(q => q[2] !== 'off'); return n?.[0]; }
export function routine(a, h, held, force) {
  if (a.team || a.busy || a.wait) return; let e = held ? [0, held, null] : at(a.id, h); if (!e) return; const key = e[1] + e[2]; if (a.key === key && !force) return; a.key = key; const [, s, k] = e, S = SPOT[s]; if (!S) return; const arrive = () => { a.hidden = k === 'off'; a.do(k === 'off' || k === 'sit' || k === 'stand' ? null : k); if (held && a.id === 'slim' && held === 'camp5') { a.lie = 2; } };
  if (a.hidden) { a.warp(S); a.hidden = false; arrive(); return; } if (force) { a.warp(S); arrive(); return; } a.to(S, arrive);
}
export const near = (a, b, d) => Math.hypot(a.x - b.x, a.z - b.z) < d;

let pt; const patch = () => { if (pt) return pt; const c = document.createElement('canvas'); c.width = 128; c.height = 106; const x = c.getContext('2d'); x.fillStyle = '#f5d235'; x.fillRect(0, 0, 128, 106); x.fillStyle = '#141413'; x.font = 'italic 900 62px "Archivo Black",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('UM', 62, 56); pt = new THREE.CanvasTexture(c); pt.colorSpace = THREE.SRGBColorSpace; return pt; };
/* ---------- making it yours: outfit color and extras ---------- */
export function dress(p, look) {
  if (!p.bones) return; if (!p.own) { p.mesh.material = p.mesh.material.map(m => { if (m.name !== 'body') return m; const c = m.clone(); c.name = 'body'; const u = p.tint = { value: new THREE.Color('#fff') }, on = p.tintOn = { value: 0 }; const old = m.onBeforeCompile; c.onBeforeCompile = (s, r) => { old(s, r); s.uniforms.uTint = u; s.uniforms.uOn = on; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vBy;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBy=position.y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vBy;uniform vec3 uTint;uniform float uOn;').replace('#include <map_fragment>', `#include <map_fragment>\n{vec3 q=diffuseColor.rgb;float mx=max(q.r,max(q.g,q.b)),sat=(q.r-q.b)/max(mx,.02);float skin=smoothstep(.34,.5,sat)*step(q.b,q.g+.01)*step(q.g,q.r)*step(.1,(q.g-q.b)/max(q.r-q.b,.001));float k=uOn*(1.-skin)*smoothstep(.915,.95,vBy);float l=dot(q,vec3(.3,.6,.1));diffuseColor.rgb=mix(q,uTint*(.35+l*1.5),k*.92);}`); }; c.customProgramCacheKey = () => 'dressed'; return c; }); p.own = 1; }
  p.tintOn.value = look.color ? 1 : 0; if (look.color) p.tint.value.set(look.color); p.extra?.removeFromParent(); p.extra = null; const k = look.extra; if (!k || k === 'none') return; const g = p.extra = new THREE.Group(), c = look.color || '#f5d235', bone = p.bones[k === 'backpack' ? 4 : 6], inv = p.m.inv[k === 'backpack' ? 4 : 6]; const off = new THREE.Vector3(), iq = new THREE.Quaternion().setFromRotationMatrix(inv);
  if (k === 'cap') { const d = part(new THREE.SphereGeometry(.12, 24, 14, 0, 7, 0, 1.62), '#17181a', 0, 0, 0, .9); d.scale.set(.92, 1.0, 1.1); const b = part(new THREE.CylinderGeometry(.1, .102, .009, 24, 1, false, -Math.PI / 2, Math.PI), '#17181a', 0, .004, .1, .85); b.scale.set(.88, 1, 1.3); b.rotation.x = .16; const l = part(new THREE.PlaneGeometry(.056, .046), new THREE.MeshStandardMaterial({ map: patch(), roughness: .8 }), 0, .062, .121); l.rotation.x = -.42; const n = part(new THREE.SphereGeometry(.009, 8, 6), '#f5d235', 0, .118, 0); g.add(d, b, l, n); g.rotateX(-.1); off.set(0, .122, -.008); }
  if (k === 'beanie') { const kn = '#24262b', d = part(new THREE.SphereGeometry(.119, 28, 18, 0, 7, 0, 1.6), kn, 0, 0, 0, 1); d.scale.set(.92, 1.2, 1.08); const b = part(new THREE.TorusGeometry(.115, .017, 10, 34), '#2f3238', 0, .012, 0, 1); b.rotation.x = Math.PI / 2; b.scale.set(.92, 1.08, 1.7); const t = part(new THREE.BoxGeometry(.05, .026, .006), '#f5d235', 0, .014, .143, .9); g.add(d, b, t); g.rotateX(-.16); off.set(0, .122, -.01); }
  if (k === 'glasses') { for (const s of [-1, 1]) { const r = part(new THREE.TorusGeometry(.024, .0035, 6, 20), '#111', s * .032, 0, 0); g.add(r); const a = part(box(.004, .005, .1), '#111', s * .06, .004, -.05); g.add(a); } g.add(part(box(.016, .004, .004), '#111')); off.set(0, .068, .118); }
  if (k === 'backpack') { const m = part(new THREE.CapsuleGeometry(.135, .17, 6, 18), '#1d1f23', 0, 0, 0, .9); m.scale.set(1.02, .95, .5); const q = new THREE.Group(), q1 = part(new THREE.CapsuleGeometry(.085, .04, 6, 16), '#2b2e34', 0, -.085, -.04, .9), q2 = part(new THREE.BoxGeometry(.15, .012, .012), '#f5d235', 0, -.035, -.083, .8); q1.scale.set(1.15, .8, .55); q.add(q1, q2); const h = part(new THREE.TorusGeometry(.03, .007, 6, 14), '#1d1f23', 0, .225, .01); g.add(m, q, h); for (const s of [-1, 1]) { const w = part(new THREE.TorusGeometry(.11, .013, 6, 20, 3.2), '#1d1f23', s * .105, .075, .1, .9); w.rotation.set(0, Math.PI / 2, 0); w.scale.set(1, 1.05, 1.8); g.add(w); } off.set(0, .05, -.15); }
  g.quaternion.premultiply(iq); g.position.copy(off.applyQuaternion(iq)); bone.add(g);
}
