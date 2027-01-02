// People. Realistic models come from avatars.js; the drawn people below are the backup if a model cannot load.
import * as THREE from 'three';
import { buildLook, attachHair, dropLook, paintLook } from './body.js';
import { ready, failed, loadAvatar, loadClips, makeAvatar, animateAvatar, release, motionReady } from './avatars.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const BONES = { // name: [parent, x, y, z] in model space, facing +z
  hips: [null, 0, .93, 0], spine: ['hips', 0, 1.06, 0], chest: ['spine', 0, 1.24, 0], neck: ['chest', 0, 1.47, 0], head: ['neck', 0, 1.53, .005],
  eyes: ['head', 0, 1.655, .12], mouth: ['head', 0, 1.572, .125],
  armL: ['chest', .2, 1.41, 0], foreL: ['armL', .235, 1.15, 0], handL: ['foreL', .25, .92, .01],
  armR: ['chest', -.2, 1.41, 0], foreR: ['armR', -.235, 1.15, 0], handR: ['foreR', -.25, .92, .01],
  legL: ['hips', .09, .9, 0], shinL: ['legL', .095, .49, 0], footL: ['shinL', .095, .09, 0],
  legR: ['hips', -.09, .9, 0], shinR: ['legR', -.095, .49, 0], footR: ['shinR', -.095, .09, 0]
};
const NAMES = Object.keys(BONES), IDX = Object.fromEntries(NAMES.map((n, i) => [n, i]));
const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

class Body {
  constructor() { this.p = []; this.n = []; this.c = []; this.si = []; this.sw = []; this.col = new THREE.Color(); }
  // color: hex or fn(v)->hex. weight: bone name or fn(v)->[[bone,w],[bone,w]]
  add(geo, m, color, weight) {
    const g = geo.index ? geo.toNonIndexed() : geo; if (m) g.applyMatrix4(m);
    const P = g.attributes.position, N = g.attributes.normal, v = V(0, 0, 0);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i); this.p.push(v.x, v.y, v.z); this.n.push(N.getX(i), N.getY(i), N.getZ(i));
      this.col.set(typeof color === 'function' ? color(v) : color); this.c.push(this.col.r, this.col.g, this.col.b);
      const w = typeof weight === 'string' ? [[weight, 1]] : weight(v), a = w[0], b = w[1] || [a[0], 0];
      this.si.push(IDX[a[0]], IDX[b[0]], 0, 0); this.sw.push(a[1], b[1], 0, 0);
    }
  }
  ball(x, y, z, rx, ry, rz, color, w, seg = 14, args = []) { this.add(new THREE.SphereGeometry(1, sg(seg), sg(Math.max(6, seg - 4)), ...args), new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion(), V(rx, ry, rz)), color, w); }
  box(x, y, z, w, h, d, color, wt, rx = 0, rz = 0) { this.add(new THREE.BoxGeometry(w, h, d), new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)), V(1, 1, 1)), color, wt); }
  tube(pts, x0, x1, color, w, sz = 1, seg = 12, z0 = 0) { // pts: [y, r] top to bottom or bottom to top; x drifts from x0 (first) to x1 (last)
    const g = new THREE.LatheGeometry(pts.map(([y, r]) => new THREE.Vector2(r, y)), sg(seg)), P = g.attributes.position, a = pts[0][0], b = pts[pts.length - 1][0];
    for (let i = 0; i < P.count; i++) { const t = (P.getY(i) - a) / (b - a); P.setX(i, P.getX(i) + x0 + (x1 - x0) * t); P.setZ(i, P.getZ(i) * sz + z0); }
    this.add(g, null, color, w);
  }
  arc(pts, phi, len, color, w, sz = 1, z0 = 0, seg = 10) { // a curved panel on the front of the torso
    const g = new THREE.LatheGeometry(pts.map(([y, r]) => new THREE.Vector2(r, y)), seg, phi - len / 2, len), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) P.setZ(i, P.getZ(i) * sz + z0); this.add(g, null, color, w);
  }
  geometry() {
    const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', F(this.p, 3)); g.setAttribute('normal', F(this.n, 3)); g.setAttribute('color', F(this.c, 3));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', F(this.sw, 4)); return g;
  }
}
const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
let MAT;

let LOD = 1; const sg = n => Math.max(5, Math.round(n * LOD));
export function makePerson(o = {}) {
  if (o.look) return ownPerson(o); if (!o.av) return drawPerson(o); let gone = 0;
  const p = { root: new THREE.Group(), B: {}, look: o, height: o.h || (o.female ? 1.68 : 1.78), phase: Math.random() * 6, sp: 0, talk: 0, pose: 'stand', wasStep: 0, dispose() { gone = 1; p.root.removeFromParent(); if (p.bones) { p.mesh.skeleton.dispose(); release(o.av); } else p.drawn?.dispose(); } };
  const put = m => { if (gone) return; if (m && motionReady(o.female)) makeAvatar(p, m, o); else { const d = p.drawn = drawPerson(o); p.root.add(d.mesh); Object.assign(p, { B: d.B, mesh: d.mesh, height: d.height }); } };
  if (failed[o.av] || failed[o.female ? 'clips_f' : 'clips_m']) put(null); else if (ready[o.av] && motionReady(o.female)) put(ready[o.av]); else Promise.all([loadAvatar(o.av), loadClips(o.female)]).then(([m]) => put(m)); return p;
}
/* the player: built from parts */
function ownPerson(o) {
  let gone = 0; const f = o.look.f, p = { root: new THREE.Group(), B: {}, look: o, own: 2, height: o.h || (f ? 1.68 : 1.78), phase: Math.random() * 6, sp: 0, talk: 0, pose: 'stand', wasStep: 0, dispose() { gone = 1; p.disposed = true; p.root.removeFromParent(); if (p.bones) { p.mesh.skeleton.dispose(); dropLook(p.m); } } };
  Promise.all([buildLook(o.look), loadClips(f)]).then(([m]) => { if (gone) return dropLook(m); makeAvatar(p, m, { h: o.h, female: !!f }); attachHair(p, m); p.onready?.(); }).catch(e => { console.warn('own person', e.message); if (!gone) setTimeout(() => { if (!gone) ownAgain(p, o); }, 1500); }); return p;
}
function ownAgain(p, o) { Promise.all([buildLook(o.look), loadClips(o.look.f)]).then(([m]) => { if (p.disposed) return; makeAvatar(p, m, { h: o.h, female: !!o.look.f }); attachHair(p, m); p.onready?.(); }).catch(() => 0); }
/* swap the parts on someone who is already standing there, so changing a shirt never blinks */
export async function rebuild(p, look) { const turn = p.turnNo = (p.turnNo || 0) + 1, m = await buildLook(look); if (p.disposed || turn !== p.turnNo) { dropLook(m); return false; } const old = p.m, mesh = p.mesh, gear = p.gear; for (const g of gear || []) g.removeFromParent(); p.gear = []; mesh?.removeFromParent(); mesh?.skeleton.dispose(); const keep = { w: p.w, ct: p.ct, act: p.act, seed: p.seed }; makeAvatar(p, m, { h: look.h, female: !!look.f }); Object.assign(p, keep); attachHair(p, m); if (old && old !== m) dropLook(old); return true; }
export function drawPerson(o = {}) {
  LOD = o.lod || 1;
  const L = { skin: '#8a5b42', hair: '#17110f', style: 'fade', top: '#5b7f95', topStyle: 'tee', shirt: '#eee7db', bottom: '#30343f', shoe: '#2c2826', ...o };
  const b = new Body(), f = L.female ? 1 : 0, top2 = shade(L.top, .72), lip = shade(L.skin, .62), sk2 = shade(L.skin, .86);
  const sh = f ? .172 : .195; // shoulder half width
  // torso
  const torsoW = v => v.y < 1.0 ? [['hips', 1]] : v.y < 1.16 ? [['hips', 1 - smooth(1, 1.16, v.y)], ['spine', smooth(1, 1.16, v.y)]] : [['spine', 1 - smooth(1.16, 1.32, v.y)], ['chest', smooth(1.16, 1.32, v.y)]];
  const loose = L.topStyle === 'hoodie' || L.topStyle === 'jacket' ? .016 : L.topStyle === 'robe' ? .03 : .004;
  const hem = L.topStyle === 'robe' ? .42 : L.topStyle === 'shirt' ? .935 : .865, w = L.topStyle === 'shirt' ? .168 : .181;
  const front = v => v.z > .06 && Math.abs(v.x) < .05 && v.y > .88;
  const open = L.topStyle === 'jacket';
  b.tube([[.825, .03], [.85, .115], [.89, .158], [.925, .166], [.96, .152], [1, .1]], 0, 0, L.bottom, torsoW, .68, 20);
  if (L.topStyle === 'shirt') b.tube([[.918, .16], [.922, .1715], [.944, .1715], [.948, .16]], 0, 0, '#2a211b', torsoW, .7, 20);
  const robeW = v => v.y < .9 ? [['hips', 1]] : torsoW(v);
  b.tube([[hem, w + loose + (L.topStyle === 'robe' ? .1 : .002)], [hem + .035, w + loose + (L.topStyle === 'robe' ? .09 : 0)], [1.08, (f ? .146 : .162) + loose], [1.2, (f ? .162 : .172) + loose], [1.3, sh - .006 + loose], [1.36, sh + .002 + loose * .5], [1.4, sh - .016], [1.436, .135], [1.455, .085], [1.475, .062]], 0, 0,
    v => (L.topStyle === 'hoodie' && v.y < hem + .03) ? top2 : v.y > 1.45 && L.topStyle === 'tee' ? top2 : L.top, L.topStyle === 'robe' ? robeW : torsoW, .7, 20);
  if (open) { b.arc([[.868, .2], [.9, .2], [1.08, f ? .166 : .182], [1.2, f ? .182 : .192], [1.3, sh + .014], [1.36, sh + .014], [1.4, sh - .008], [1.436, .143], [1.462, .085]], 0, .62, L.shirt, torsoW, .7); for (const q of [1, -1]) b.arc([[1.2, f ? .188 : .198], [1.3, sh + .02], [1.36, sh + .02], [1.4, sh], [1.438, .15], [1.468, .092]], q * .4, .22, top2, torsoW, .7, 0, 3); }
  if (L.topStyle === 'shirt') { b.arc([[.94, .175], [1.08, f ? .155 : .171], [1.2, f ? .171 : .181], [1.3, sh + .003], [1.36, sh + .01], [1.4, sh - .008]], 0, .09, top2, torsoW, .7, 0, 2); b.box(.036, 1.45, .062, .062, .02, .035, shade(L.top, 1.18), 'chest', .5, -.5); b.box(-.036, 1.45, .062, .062, .02, .035, shade(L.top, 1.18), 'chest', .5, .5); b.box(0, .933, .12, .045, .03, .012, '#c9b277', 'hips'); }
  if (L.topStyle === 'hoodie') {
    b.add(new THREE.TorusGeometry(.088, .036, 8, 16), new THREE.Matrix4().compose(V(0, 1.455, -.022), new THREE.Quaternion().setFromEuler(new THREE.Euler(1.98, 0, 0)), V(1.08, 1.05, 1)), top2, 'chest');
    b.ball(0, 1.42, -.1, .095, .08, .05, top2, 'chest', 12); b.arc([[.93, .203], [1, .196], [1.06, .188]], 0, 1.3, top2, torsoW, .7); for (const q of [1, -1]) b.arc([[1.25, sh + .013], [1.31, sh + .017], [1.37, sh + .016]], q * .19, .035, '#efe9dc', 'chest', .7, 0, 1);
  }
  if (L.topStyle === 'robe') { b.box(0, 1.41, .1, .06, .09, .02, '#f4f0e8', 'chest', -.4); }
  // arms
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R', sl = L.topStyle === 'tee' ? 1.24 : .95;
    const W = v => v.y > 1.33 ? [['arm' + S, 1 - .35 * smooth(1.36, 1.44, v.y)], ['chest', .35 * smooth(1.36, 1.44, v.y)]] : v.y > 1.15 ? [['arm' + S, .5 + .5 * smooth(1.15, 1.22, v.y)], ['fore' + S, .5 - .5 * smooth(1.15, 1.22, v.y)]] : [['fore' + S, .5 + .5 * (1 - smooth(1.08, 1.15, v.y))], ['arm' + S, .5 * smooth(1.08, 1.15, v.y)]];
    const e = L.topStyle === 'tee' ? 0 : loose * .8, k = f ? .86 : 1;
    b.tube([[.92, .026 * k + e * .5], [.945, .029 * k + e], [.951, .03 * k + e], [1.05, .038 * k + e], [1.12, .042 * k + e], [1.18, .041 * k + e], [1.235, .046 * k + e], [1.245, .054 * k + e], [1.33, .057 * k + e], [1.37, .05 * k + e], [1.4, .03], [1.41, .004]], s * .238, s * (sh - .024), v => v.y > sl ? L.top : L.skin, W, 1, 10);
    b.ball(s * (sh - .036), 1.372, 0, .064 * (f ? .9 : 1) + loose * .7, .054, .062 + loose * .7, L.top, W, 16);
    b.ball(s * .24, .893, .006, .026, .046, .037, L.skin, 'hand' + S, 12); b.ball(s * .238, .846, .012, .022, .04, .032, L.skin, 'hand' + S, 12); b.ball(s * .226, .876, .04, .012, .03, .013, L.skin, 'hand' + S, 8);
    if (L.topStyle === 'hoodie') b.tube([[.935, .037], [.965, .039]], s * .2375, s * .236, top2, 'fore' + S, 1, 10);
  }
  // legs
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R', W = v => v.y > .62 ? [['leg' + S, 1 - .5 * smooth(.84, .95, v.y)], ['hips', .5 * smooth(.84, .95, v.y)]] : [['leg' + S, smooth(.4, .58, v.y)], ['shin' + S, 1 - smooth(.4, .58, v.y)]];
    b.tube([[.075, .05], [.1, .058], [.28, .063], [.44, .066], [.52, .07], [.7, .083 + f * .004], [.86, .09 + f * .006], [.95, .07]], s * .098, s * .082, L.bottom, W, 1.05, 12);
    b.ball(s * .1, .052, .045, .05, .048, .12, L.shoe, 'foot' + S, 12); b.ball(s * .1, .02, .046, .054, .02, .126, shade(L.shoe, L.shoe > '#8' ? .72 : 2.4), 'foot' + S, 12);
  }
  // neck and head
  b.tube([[1.42, .054], [1.5, .047], [1.56, .05]], 0, 0, sk2, v => [['neck', 1]], 1, 12);
  const H = 'head';
  const head = (k, color, p0 = 0, pl = Math.PI * 2, t0 = 0, tl = Math.PI, dy = 0) => {
    const g = new THREE.SphereGeometry(1, sg(32), sg(24), p0, pl, t0, tl), P = g.attributes.position, N = g.attributes.normal, n = V(0, 0, 0);
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), d = Math.max(0, -y), t = 1 - .2 * d * d * d; n.set(x / .112, y / .145, z / .125).normalize(); P.setXYZ(i, x * .112 * t * k, 1.665 + (y > 0 ? .135 : .16) * y * k + dy * d, z * .125 * k + (z > -.3 ? .024 * d : 0)); N.setXYZ(i, n.x, n.y, n.z); }
    b.add(g, null, color, H);
  };
  head(1, L.skin);
  b.ball(.112, 1.645, -.002, .018, .032, .022, sk2, H, 8); b.ball(-.112, 1.645, -.002, .018, .032, .022, sk2, H, 8);
  b.ball(0, 1.627, .125, .0165, .022, .02, sk2, H, 10); b.ball(0, 1.648, .12, .0095, .03, .012, L.skin, H, 8);
  for (const s of [1, -1]) {
    b.ball(s * .043, 1.657, .104, .0215, .0165, .014, '#f7f3ec', 'eyes', 12); b.ball(s * .042, 1.656, .1145, .0108, .0118, .0065, '#2a1a12', 'eyes', 10); b.ball(s * .039, 1.661, .1205, .003, .003, .002, '#ffffff', 'eyes', 6);
    b.add(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI * .37), new THREE.Matrix4().compose(V(s * .043, 1.657, .1035), new THREE.Quaternion().setFromEuler(new THREE.Euler(.12, 0, 0)), V(.0245, .0188, .0172)), sk2, H);
    b.box(s * .044, 1.69, .11, .043, .0085, .012, L.style === 'balding' ? '#a9a59d' : shade(L.hair, .9), H, 0, s * -.1);
    if (f) b.box(s * .043, 1.6735, .1125, .044, .0045, .01, '#1a1210', H, 0, s * -.1);
    if (L.glasses) { b.add(new THREE.TorusGeometry(.029, .0035, 6, 18), new THREE.Matrix4().makeTranslation(s * .043, 1.655, .126), '#26221f', H); b.box(s * .092, 1.66, .07, .004, .006, .115, '#26221f', H); }
  }
  if (L.glasses) b.box(0, 1.66, .13, .03, .004, .004, '#26221f', H);
  { const A = Math.PI * .36; b.add(new THREE.TorusGeometry(.042, .0042, 6, 12, A), new THREE.Matrix4().compose(V(0, 1.614, .1185), new THREE.Quaternion().setFromEuler(new THREE.Euler(.16, 0, -Math.PI / 2 - A / 2)), V(1, 1, 1.6)), lip, 'mouth'); }
  if (L.beard) { // fades into the cheek: high at the sideburns, low around the mouth
    const c = new THREE.Color(L.beard > 1 ? '#b3aea5' : shade(L.hair, 1.3)), k = new THREE.Color(L.skin), tmp = new THREE.Color();
    head(1.035, v => { const edge = 1.578 + .06 * smooth(.045, .1, Math.abs(v.x)) - .012 * smooth(.03, 0, Math.abs(v.x)), a = smooth(edge + .012, edge - .02, v.y); return '#' + tmp.copy(k).lerp(c, a * .88).getHexString(); }, -.1 * Math.PI, Math.PI * 1.2, Math.PI * .55, Math.PI * .45, L.beard > 1 ? -.008 : 0);
    b.ball(0, 1.596, .121, .033, .006, .007, '#' + tmp.copy(k).lerp(c, .8).getHexString(), H, 12);
  }
  // hair
  const hc = L.hair, cap = (th, r, y = 1.672, z = -.012, tilt = -.42, ry = 1.16, rz = 1.1) => { const g = new THREE.SphereGeometry(1, sg(34), sg(18), 0, Math.PI * 2, 0, Math.PI * th); b.add(g, new THREE.Matrix4().compose(V(0, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, 0, 0)), V(r, r * ry, r * rz)), hc, H); };
  const st = L.style;
  if (st === 'fade') cap(.47, .1165, 1.672, -.008, -.36, 1.18, 1.1);
  if (st === 'short') { cap(.52, .124, 1.676, -.01, -.42, 1.2, 1.1); }
  if (st === 'curly') { cap(.5, .121); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * .105; b.ball(Math.cos(a) * r, 1.79 - r * r * 4.2, Math.sin(a) * r - .005, .032, .03, .032, i % 3 ? hc : shade(hc, 1.5), H, 7); } }
  if (st === 'afro') b.ball(0, 1.715, -.03, .165, .155, .155, hc, H, 20);
  if (st === 'balding') head(1.06, hc, Math.PI * .97, Math.PI * 1.06, Math.PI * .36, Math.PI * .3);
  if (st === 'bun') { cap(.52, .12); b.ball(0, 1.8, -.075, .052, .05, .05, hc, H, 12); }
  if (st === 'pony') { cap(.53, .121); b.ball(0, 1.72, -.145, .034, .04, .04, hc, H, 10); b.tube([[1.45, .008], [1.52, .032], [1.64, .038], [1.72, .02]], 0, 0, hc, H, 1, 10, -.165); }
  if (st === 'long') { cap(.55, .123); b.tube([[1.4, .06], [1.45, .1], [1.56, .115], [1.68, .115]], 0, 0, hc, H, .55, 16, -.055); }
  if (st === 'puffs') { cap(.52, .12); b.ball(.095, 1.785, -.03, .058, .056, .056, hc, H, 12); b.ball(-.095, 1.785, -.03, .058, .056, .056, hc, H, 12); }
  if (st === 'braids' || st === 'locs') { cap(.52, .122); for (let i = 0; i < 15; i++) { const a = Math.PI * (.93 + 1.14 * i / 14), len = st === 'locs' ? .13 : .24; b.tube([[1.7 - len, .007], [1.7 - len + .02, .013], [1.72, .014]], Math.cos(a) * .124, Math.cos(a) * .112, i % 2 ? hc : shade(hc, 1.4), H, 1, 6, Math.sin(a) * .118 - .008); } }
  if (st === 'cap') { cap(.5, .117); const g = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI * .5); b.add(g, new THREE.Matrix4().compose(V(0, 1.7, -.004), new THREE.Quaternion().setFromEuler(new THREE.Euler(-.08, 0, 0)), V(.127, .115, .138)), L.hat, H); b.ball(0, 1.712, .148, .088, .01, .092, shade(L.hat, .8), H, 14); }
  if (st === 'wrap') { b.ball(0, 1.73, -.02, .127, .105, .137, L.hat, H, 18); b.ball(0, 1.81, .03, .06, .045, .05, shade(L.hat, 1.2), H, 12); }

  const geo = b.geometry();
  MAT ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: 0, side: THREE.DoubleSide });
  const bones = NAMES.map(n => { const k = new THREE.Bone(); k.name = n; return k; });
  NAMES.forEach((n, i) => { const [p, x, y, z] = BONES[n]; if (p) { const q = BONES[p]; bones[IDX[p]].add(bones[i]); bones[i].position.set(x - q[1], y - q[2], z - q[3]); } else bones[i].position.set(x, y, z); });
  const mesh = new THREE.SkinnedMesh(geo, MAT); mesh.add(bones[0]); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(bones)); mesh.castShadow = true; mesh.frustumCulled = false;
  const root = new THREE.Group(); root.add(mesh); const k = (L.child || 1) * (f && !L.child ? .96 : 1); mesh.scale.setScalar(k);
  if (L.child) bones[IDX.head].scale.setScalar(1 + (1 - L.child) * .75);
  const B = Object.fromEntries(NAMES.map((n, i) => [n, bones[i]]));
  return { root, mesh, B, look: L, height: 1.8 * k, phase: Math.random() * 6, sp: 0, talk: 0, pose: 'stand', wasStep: 0,
    dispose() { root.removeFromParent(); geo.dispose(); mesh.skeleton.dispose(); } };
}

const R = (b, x, y = 0, z = 0) => b.rotation.set(x, y, z);
// speed in m/s; p.pose: stand | sit | phone | cross; p.talk 0..1
export function animate(p, dt, t, speed = 0) {
  if (p.bones) return animateAvatar(p, dt, t, speed); if (!p.B.hips) return;
  const B = p.B; p.sp += (speed - p.sp) * Math.min(1, dt * 9); const s = p.sp, run = smooth(3.2, 5.6, s), k = Math.min(1, s / 1.6);
  p.phase += dt * (s < .05 ? 0 : 3.1 + s * 1.42); const a = Math.sin(p.phase), c = Math.cos(p.phase), i = 1 - k, br = Math.sin(t * 1.7 + p.height * 9);
  const sw = (.5 + run * .24) * k, kn = (.62 + run * .95) * k;
  B.hips.position.y = .93 + Math.abs(c) * .028 * k * (1 + run) - .014 * k - run * .035 * k; R(B.hips, 0, a * .1 * k, c * .025 * k);
  R(B.legL, -a * sw - run * .12, 0, 0); R(B.legR, a * sw - run * .12, 0, 0);
  R(B.shinL, Math.max(0, Math.sin(p.phase + 1.25 + Math.PI / 2) * -1 + .1) * 0 + Math.max(0, c) * kn + .06 * k); R(B.shinR, Math.max(0, -c) * kn + .06 * k);
  R(B.footL, a * .16 * k); R(B.footR, -a * .16 * k);
  R(B.spine, .02 + run * .13 * k + br * .008, -a * .07 * k, 0); R(B.chest, run * .05 * k + br * .012, -a * .09 * k, 0);
  const el = .22 + run * 1.15 * k + k * .12;
  R(B.armL, a * sw * .85 + br * .015, 0, .07 + run * .06); R(B.armR, -a * sw * .85 + br * .015, 0, -.07 - run * .06); R(B.foreL, -el); R(B.foreR, -el); R(B.handL, -.05); R(B.handR, -.05);
  R(B.neck, 0, a * .05 * k); R(B.head, Math.sin(t * .6 + p.height * 5) * .03 * i - run * .08, Math.sin(t * .37 + p.height * 7) * .12 * i, 0);
  if (p.pose === 'sit') { B.hips.position.y = .5; R(B.legL, -1.5, 0, .06); R(B.legR, -1.5, 0, -.06); R(B.shinL, 1.45); R(B.shinR, 1.45); R(B.armL, -.55, 0, .1); R(B.armR, -.55, 0, -.1); R(B.foreL, -.75); R(B.foreR, -.75); }
  if (p.pose === 'phone') { R(B.armR, -.65, .1, -.02); R(B.foreR, -1.55, .35); B.head.rotation.x += .32; }
  if (p.pose === 'cross') { R(B.armL, -.55, -.35, .12); R(B.armR, -.62, .35, -.12); R(B.foreL, -1.5, -.95); R(B.foreR, -1.5, .95); }
  if (p.talk > .01) {
    const g = p.talk, w1 = Math.sin(t * 3.1 + p.height), w2 = Math.sin(t * 2.3 + 1);
    if (p.pose !== 'cross') { B.foreR.rotation.x -= (.75 + w1 * .32) * g; B.armR.rotation.x -= (.18 + w2 * .1) * g; B.foreL.rotation.x -= (.35 + w2 * .3) * g; B.handR.rotation.z = w1 * .3 * g; }
    B.head.rotation.x += Math.sin(t * 4.4) * .045 * g; B.head.rotation.y += w2 * .07 * g; B.mouth.scale.y = 1 + g * Math.max(0, Math.sin(t * 13) + Math.sin(t * 8.3) * .8) * 1.5;
  } else B.mouth.scale.y = 1;
  const bl = (t * .27 + p.height * 3.3) % 1; B.eyes.scale.y = bl > .975 ? .12 : 1;
}
