// Realistic people. Models and motion are converted from the Microsoft Rocketbox library (MIT license).
// Each person is one JSON file: compressed geometry, a rest pose and WebP textures. Files load on demand and are kept in the browser cache.
import * as THREE from 'three';
import { lane, meet } from './lane.js';
import { ASSETS } from './assets.js';

const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const url = n => (ASSETS.files && ASSETS.files[n]) || `${ASSETS.base}${n}.json`;
/* ---------- the download line ----------
   Every file has a rank: 0 is needed on screen now, 9 is "some day". The most wanted file goes first, and a file never starts
   while something much more wanted is still coming in, so a slow connection is spent on what the player is waiting for. */
const line = [], flying = {}, rank = {}, seen = {}; let slots = 0;
export const want = (n, r) => { for (const k of [].concat(n)) rank[k] = r; next(); };
const rankOf = n => rank[n] ?? 5;
function next() {
  while (slots < 4 && line.length) { line.sort((a, b) => rankOf(a.n) - rankOf(b.n)); const top = Math.min(9, ...Object.keys(flying).map(rankOf)); if (rankOf(line[0].n) > top + 1) return; const j = line.shift(); slots++; flying[j.n] = 1; pull(j.n).then(j.ok, j.no).finally(() => { slots--; delete flying[j.n]; next(); }); }
}
async function pull(n) {
  for (let i = 0; ; i++) {
    const c = new AbortController(); let quiet; const alive = () => { clearTimeout(quiet); quiet = setTimeout(() => c.abort(), 15000); };
    try {
      alive(); const early = window.PRE?.[n]; if (early) delete window.PRE[n]; const r = await early || await fetch(url(n), { credentials: 'same-origin', signal: c.signal }); /* index.html starts the first few before this file is even here */ if (!r.ok) throw new Error(r.status); let got = 0; const parts = [];
      if (r.body?.getReader) for (const rd = r.body.getReader(); ;) { const { done, value } = await rd.read(); if (done) break; alive(); parts.push(value); seen[n] = got += value.length; } else parts.push(await r.arrayBuffer());
      const b = new Blob(parts, { type: 'application/json' }); if ((await b.slice(-1).text()) !== '}') throw new Error('cut short'); const box = await bin(); if (box) try { await box.put(url(n), new Response(b)); } catch { } return b;
    } catch (e) { seen[n] = 0; if (i > 2) throw e; await new Promise(r => { const t = setTimeout(r, 700 * 2 ** i); if (navigator.onLine === false) { clearTimeout(t); const go = () => { clearTimeout(cap); removeEventListener('online', go); r(); }, cap = setTimeout(go, 12000); addEventListener('online', go); } }); } finally { clearTimeout(quiet); }
  }
}
const bin = async () => { try { return ASSETS.files ? await caches.open('ndh-assets') : null; } catch { return null; } };
const raw = {}; // one download at a time for each file, however many ask for it
function file(n) { return raw[n] ||= (async () => { try { const box = await bin(), hit = box && await box.match(url(n)); if (hit) { const b = await hit.blob(); seen[n] = b.size; return b; } } catch { } return new Promise((ok, no) => { line.push({ n, ok, no }); next(); }); })().finally(() => setTimeout(() => delete raw[n], 0)); }
export async function getJSON(n, only) { const b = await file(n); return only ? null : JSON.parse(await b.text()); }
/* how much of these files is here, 0 to 1 */
export const progress = L => { let a = 0, b = 0; for (const n of L) { const s = ASSETS.sizes?.[n] || 4e5; b += s; a += have(n) ? s : Math.min(s * .97, seen[n] || 0); } return b ? a / b : 1; };
const have = n => !!ready[n] || /^clips_/.test(n) && !!CLIPS[+(n === 'clips_f')];
/* files from an older version of the game are of no use to anyone */
export async function sweep() { const box = await bin(); if (!box) return; try { const keep = new Set(Object.values(ASSETS.files)); for (const r of await box.keys()) if (!keep.has(r.url)) await box.delete(r); } catch { } }
const bytes = s => { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
export const inflate = async s => new Response(new Blob([bytes(s)]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();
export async function texture(s, srgb, max, cap) {
  const o = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }; if (max) o.resizeWidth = o.resizeHeight = max; let img = await createImageBitmap(new Blob([bytes(s)], { type: 'image/webp' }), o); if (cap && img.width > cap) { const q = await createImageBitmap(img, { premultiplyAlpha: 'none', colorSpaceConversion: 'none', resizeWidth: cap, resizeHeight: Math.round(img.height * cap / img.width) }); img.close(); img = q; } /* phones have less room */
  const t = new THREE.Texture(img); t.flipY = false; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true; return t;
}

/* ---------- models ---------- */
const store = {}; export const ready = {}; export const failed = {};
const JAW = 43, LIDS = [44, 45], LIPS = [46, 47], BROWS = [48, 49], EYES = [50, 51], HEAD = 6;
const headAt = rest => { const M = rest.map(() => null); rest.forEach((r, i) => { if (r) { M[i] = new THREE.Matrix4().compose(new THREE.Vector3(r[1], r[2], r[3]), new THREE.Quaternion(r[4], r[5], r[6], r[7]), new THREE.Vector3(1, 1, 1)); if (r[0] >= 0) M[i].premultiply(M[r[0]]); } }); const p = new THREE.Vector3().setFromMatrixPosition(M[HEAD]); return [p.x, p.y + .07, p.z]; };
async function build(j) {
  const buf = await inflate(j.geo), n = j.n; let o = 0; const take = (T, c) => { const a = new T(buf, o, c); o += c * T.BYTES_PER_ELEMENT; return a; };
  const qp = take(Uint16Array, n * 3), qu = take(Uint16Array, n * 2), qi = take(Uint16Array, j.i), qn = take(Int8Array, n * 3), si = take(Uint8Array, n * 4), sw = take(Uint8Array, n * 4);
  const P = new Float32Array(n * 3), U = new Float32Array(n * 2); for (let i = 0; i < P.length; i++) { const a = i % 3; P[i] = j.mn[a] + qp[i] / 65535 * (j.mx[a] - j.mn[a]); } for (let i = 0; i < U.length; i++) { const a = i % 2, v = j.um[a] + qu[i] / 65535 * (j.ux[a] - j.um[a]); U[i] = a ? 1 - v : v; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); const N4 = new Int8Array(n * 4); for (let i = 0; i < n; i++) { N4[i * 4] = qn[i * 3]; N4[i * 4 + 1] = qn[i * 3 + 1]; N4[i * 4 + 2] = qn[i * 3 + 2]; } g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(N4, 4), 3, 0, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); g.setIndex(new THREE.BufferAttribute(qi, 1));
  { const c = headAt(j.rest); for (const [k, s, l] of j.parts) if (k === 'hair') for (let i = s; i < s + l; i++) { const v = qi[i], x = P[v * 3] - c[0], y = P[v * 3 + 1] - c[1], z = P[v * 3 + 2] - c[2], q = 127 / (Math.hypot(x, y, z) || 1); N4[v * 4] = x * q; N4[v * 4 + 1] = y * q; N4[v * 4 + 2] = z * q; } } // loose strands are lit like the round head under them
  const T = {}; await Promise.all(Object.keys(j.tex).map(async k => { T[k] = await texture(j.tex[k], !/(N|A)$/.test(k), small && !j.src.startsWith('w') ? (k === 'body' ? 512 : /N$/.test(k) ? 256 : 0) : 0); }));
  const soft = k => k === 'hair' || k === 'glass', mats = [], hmats = []; let hg = null; for (const [k, s, c] of j.parts) { if (soft(k)) { if (!hg) { hg = new THREE.BufferGeometry(); for (const q in g.attributes) hg.setAttribute(q, g.attributes[q]); hg.setIndex(g.index); } hg.addGroup(s, c, hmats.length); hmats.push(material(k, T)); } else { g.addGroup(s, c, mats.length); mats.push(material(k, T)); } }
  return wearRig({ g, mats, hg, hmats, top: j.mx[1] }, j.rest);
}
/* give a body its skeleton */
export function wearRig(m, R) {
  // bind pose
  const W = [], rest = R.map(r => r && ({ p: r[0], v: new THREE.Vector3(r[1], r[2], r[3]), q: new THREE.Quaternion(r[4], r[5], r[6], r[7]).normalize() }));
  rest.forEach((r, i) => { W[i] = r ? new THREE.Matrix4().compose(r.v, r.q, new THREE.Vector3(1, 1, 1)) : new THREE.Matrix4(); if (r && r.p >= 0) W[i].premultiply(W[r.p]); });
  const inv = W.map(m => m.clone().invert()), hq = new THREE.Quaternion().setFromRotationMatrix(W[HEAD]).invert(); // model axes seen from inside the head
  const dn = new THREE.Vector3(0, -1, 0).applyQuaternion(hq), rx = new THREE.Vector3(1, 0, 0).applyQuaternion(hq), ry = new THREE.Vector3(0, 1, 0).applyQuaternion(hq), W5 = rest[HEAD].p, nq = new THREE.Quaternion().setFromRotationMatrix(W[W5]).invert(), fw = { [HEAD]: new THREE.Vector3(0, 0, 1).applyQuaternion(hq), [W5]: new THREE.Vector3(0, 0, 1).applyQuaternion(nq) };
  return Object.assign(m, { rest, inv, dn, rx, ry, fw, hip: rest[0].v.y, eye: W[HEAD].elements[13] + .1 });
}
function material(kind, T) {
  const m = new THREE.MeshStandardMaterial({ map: T[kind], normalMap: T[kind + 'N'] || null, roughness: kind === 'head' ? .62 : kind === 'hair' ? .55 : .84, metalness: 0 });
  m.name = kind; if (kind === 'glass') { m.transparent = true; m.roughness = .2; m.depthWrite = false; }
  if (kind === 'hair') { m.alphaMap = T.hairA || null; m.alphaTest = .4; m.side = THREE.DoubleSide; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); }; }
  if (kind === 'head' || kind === 'body') { m.normalScale.set(.8, .8); // soft light through skin: a little warm light past the shadow edge
    m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ float sk = smoothstep(.02,.16, diffuseColor.r - diffuseColor.b) * ${kind === 'head' ? '1.' : '.5'}; float rim = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.); outgoingLight += diffuseColor.rgb * vec3(1., .45, .3) * rim * sk * .35; }\n#include <opaque_fragment>`); }; }
  return m;
}
export const small = matchMedia('(pointer:coarse)').matches, KEEP = small ? 20 : 44; let clock = 0;
export function loadAvatar(n) { return store[n] ||= getJSON(n).then(async j => { await lane(); const m = await build(j); await meet(() => { const G = new THREE.Group(); G.add(new THREE.SkinnedMesh(m.g, m.mats)); if (m.hg) G.add(new THREE.SkinnedMesh(m.hg, m.hmats)); return G; }); return m; }).then(m => { m.use = 0; m.at = ++clock; ready[n] = m; delete failed[n]; trim(); return m; }).catch(e => { miss(n); delete store[n]; console.warn('person', n, e.message); return null; }); }
const miss = n => { failed[n] = 1; setTimeout(() => delete failed[n], 20000); }; // draw a stand-in for now, and try again later
// Only so many people stay in memory. Someone not on screen for the longest time goes first; they come back from the browser cache.
function trim() { const L = Object.keys(ready); if (L.length <= KEEP) return; const n = L.filter(k => !ready[k].use && clock - ready[k].at > 1).sort((a, b) => ready[a].at - ready[b].at)[0]; if (!n) return; const m = ready[n]; m.g.dispose(); m.hg?.dispose(); for (const x of [...m.mats, ...m.hmats]) { for (const k of ['map', 'normalMap', 'alphaMap']) if (x[k]) { x[k].dispose(); x[k].image?.close?.(); } x.dispose(); } delete ready[n]; delete store[n]; }
export function release(n) { const m = ready[n]; if (m) { m.use = Math.max(0, m.use - 1); m.at = ++clock; } }
export const motionReady = f => !!CLIPS[f ? 1 : 0];
export async function warm(list) { await Promise.all(list.map(n => store[n] ? 0 : getJSON(n, 1).catch(() => { }))); } // fetch ahead of time without unpacking

/* ---------- motion ---------- */
const CLIPS = [], clipP = [], ANIM = 43; // 0: men, 1: women
export function loadClips(f) { f = f ? 1 : 0; const n = ['clips_m', 'clips_f'][f]; return clipP[f] ||= getJSON(n).then(async j => { const d = new Int16Array(await inflate(j.data)); delete failed[n]; return CLIPS[f] = { c: j.clips, d }; }).catch(e => { console.warn('motion', e.message); miss(n); clipP[f] = null; return null; }); }

/* the second set of moves: laughing, clapping, dancing, looking around. It comes in once you're playing */
const more = []; export function loadMoves(f) { f = f ? 1 : 0; return more[f] ||= Promise.all([loadClips(f), getJSON('p/clips2_' + 'mf'[f])]).then(async ([A, j]) => { A.more = { c: j.clips, d: new Int16Array(await inflate(j.data)) }; }).catch(() => { more[f] = null; }); }
export const clipOf = (f, k) => { const S = CLIPS[f ? 1 : 0]; return S && (S.c[k] || S.more?.c[k]); };

const acc = new Float32Array(ANIM * 4), ap = [0, 0, 0], q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v1 = new THREE.Vector3();
let total = 0;
function add(set, key, t, w) { // blend one clip into the accumulator
  let c = set.c[key]; if (!c && set.more) { set = set.more; c = set.c[key]; } if (!c || w < .004) return; const d = set.d, f = ((t / c.d) % 1 + 1) % 1 * c.n, i = Math.floor(f) % c.n, k = (i + 1) % c.n, u = f - Math.floor(f); total += w;
  for (let a = 0; a < 3; a++) ap[a] += (d[c.p + i * 3 + a] * (1 - u) + d[c.p + k * 3 + a] * u) * 1e-4 * w;
  for (let b = 0; b < ANIM; b++) {
    const at = c.t[b * 2]; if (at < 0) continue; const one = c.t[b * 2 + 1] === 1, A = at + (one ? 0 : i * 4), B = at + (one ? 0 : k * 4), o = b * 4; let x = d[A], y = d[A + 1], z = d[A + 2], q = d[A + 3];
    if (!one) { let X = d[B], Y = d[B + 1], Z = d[B + 2], Q = d[B + 3]; if (x * X + y * Y + z * Z + q * Q < 0) { X = -X; Y = -Y; Z = -Z; Q = -Q; } x += (X - x) * u; y += (Y - y) * u; z += (Z - z) * u; q += (Q - q) * u; }
    const s = (acc[o] * x + acc[o + 1] * y + acc[o + 2] * z + acc[o + 3] * q < 0 ? -w : w) / 32767; acc[o] += x * s; acc[o + 1] += y * s; acc[o + 2] += z * s; acc[o + 3] += q * s;
  }
}

/* Eye contact: neck and head turn toward a point, as far as a neck goes, on top of whatever the body is doing */
const f1 = new THREE.Vector3(), d1 = new THREE.Vector3(), pq = new THREE.Quaternion(), NONE = new THREE.Quaternion();
export const headOf = (p, out) => p.bones ? p.bones[HEAD].getWorldPosition(out) : out.copy(p.root.position).setY(p.root.position.y + p.height * .9 - (p.pose === 'sit' ? .4 : 0));
function lookToward(p, dt) {
  const go = p.at && p.pose !== 'phone' ? (p.mood === 'sad' ? .55 : .85) : 0; p.aw = (p.aw || 0) + (go - (p.aw || 0)) * Math.min(1, dt * 3.2); if (p.at) (p.atS ||= p.at.clone()).lerp(p.at, Math.min(1, dt * 5)); if (p.aw < .01 || !p.atS) return;
  const nk = p.m.rest[HEAD].p; for (const [i, w] of [[nk, .4], [HEAD, 1]]) { const b = p.bones[i]; b.updateWorldMatrix(true, false); b.getWorldPosition(v1); b.getWorldQuaternion(q1); f1.copy(p.m.fw[i]).applyQuaternion(q1); d1.copy(p.atS).sub(v1).normalize(); q2.setFromUnitVectors(f1, d1); const a = 2 * Math.acos(Math.min(1, Math.abs(q2.w))); q2.slerp(NONE, 1 - p.aw * w * Math.min(1, .85 / (a || 1))); b.parent.getWorldQuaternion(pq); b.quaternion.premultiply(q2.multiply(pq)).premultiply(pq.invert()); }
}

/* A person made from a loaded model. Same shape as the drawn people in people.js. */
export function makeAvatar(p, m, L) {
  const bones = m.rest.map((r, i) => { const b = new THREE.Bone(); if (r) { b.position.copy(r.v); b.quaternion.copy(r.q); } return b; }); m.rest.forEach((r, i) => { if (r && r.p >= 0) bones[r.p].add(bones[i]); });
  const mesh = new THREE.SkinnedMesh(m.g, m.mats); mesh.add(bones[0]); mesh.bind(new THREE.Skeleton(bones, m.inv), new THREE.Matrix4()); mesh.castShadow = mesh.receiveShadow = true; mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 1.5);
  if (m.hg) { const h = new THREE.SkinnedMesh(m.hg, m.hmats); h.bind(mesh.skeleton, new THREE.Matrix4()); h.boundingSphere = mesh.boundingSphere; h.receiveShadow = true; mesh.add(h); } // loose hair is drawn apart: it must not throw hard shadows on the head
  const k = (L.h || m.top) / m.top; mesh.scale.setScalar(k); p.root.add(mesh); m.use = (m.use || 0) + 1; m.at = ++clock; p.mesh = mesh; p.height = (m.eye + .135) * k; p.k = k; p.bones = bones; p.m = m; p.set = L.female ? 1 : 0; p.w = { idle: 1 }; p.seed = p.seed || Math.random() * 40; p.ct = p.seed; p.blink = 1 + Math.random() * 3; p.mouth = 0; animateAvatar(p, .001, 0, 0);
}
const STANDS = ['look', 'look2', 'think', 'stretch', 'scratch', 'wait', 'yawn', 'dust', 'easy', 'look', 'nod'], SITS = ['sitlook', 'sitwait', 'sitthink'];
export function animateAvatar(p, dt, t, speed) {
  const S = CLIPS[p.set]; if (!S) return; const B = p.bones, m = p.m, C = S.c; p.sp += (speed - p.sp) * Math.min(1, dt * 8); const s = p.sp / p.k; p.ct += dt;
  // which clips play, and how much
  const mv = smooth(.05, .5, s), run = smooth(2.1, 3.4, s), still = 1 - mv, T = {}; const tk = Math.min(1, p.talk);
  const X = S.more?.c, gait = X && p.seed % 5 > 3.4 ? 'cool' : X && p.seed % 5 > 2.5 ? 'stroll' : 'walk', fast = X ? smooth(4, 5, s) : 0;
  if (mv) { T[gait] = mv * (1 - run); T.run = mv * run * (1 - fast); if (fast) T.fast = mv * run * fast; } const base = p.pose === 'sit' ? 'sit' : p.pose === 'phone' ? (tk > .2 || p.call ? 'call' : 'text') : p.mood === 'sad' ? 'listenSad' : p.pose === 'cross' ? 'idle2' : p.listen ? 'listen' : 'idle';
  if (still) { const g = p.pose === 'sit' || p.pose === 'phone' ? 0 : tk; if (g) T[p.mood === 'sad' ? 'talkSad' : p.seed % 2 > 1 ? 'talk2' : 'talk'] = still * g; T[base] = (T[base] || 0) + still * (1 - g); }
  /* standing or sitting around, people do small things: look down the street, stretch, think, check the time */
  if (X && !p.act && still > .98 && !tk && !p.listen && !p.held && p.mood !== 'sad' && !p.calm && (p.idleT = (p.idleT ?? 3 + p.seed % 9) - dt) < 0) { p.idleT = 7 + Math.random() * 12; const L = p.pose === 'sit' ? SITS : p.pose === 'stand' || p.pose === 'cross' ? STANDS : null; if (L) p.act = { k: L[Math.random() * L.length | 0], t: 0, idle: 1 }; }
  if (p.act?.idle && (mv > .05 || tk > .1 || p.held)) { p.act.k in p.w && (p.out = 1); p.act = null; }
  const AC = p.act && (C[p.act.k] || X?.[p.act.k]); if (AC) { p.act.t += dt; const D = AC.d, a = smooth(0, .25, p.act.t) * smooth(D, D - .35, p.act.t); for (const k in T) T[k] *= 1 - a; T[p.act.k] = a; if (p.act.t >= D) p.act = null; }
  const e = 1 - Math.exp(-dt * 7); for (const k in T) if (!(k in p.w)) p.w[k] = 0; for (const k in p.w) { p.w[k] += ((T[k] || 0) - p.w[k]) * (p.act && k === p.act.k || dt < .002 ? 1 : e); if (p.w[k] < .003 && !T[k]) delete p.w[k]; }
  if (s > .02) { const GA = C[gait] || X[gait], stride = (GA.sp * GA.d) * (1 - run) * (1 + .22 * Math.min(1, s / 2)) + run * C.run.sp * C.run.d * (1 + .11 * Math.max(0, s - 2.6)); p.phase += dt * s / stride * Math.PI * 2; }
  acc.fill(0); ap[0] = ap[1] = ap[2] = 0; total = 0; const ph = p.phase / (Math.PI * 2);
  for (const k in p.w) add(S, k, k === 'walk' || k === 'run' || k === 'fast' || k === 'cool' || k === 'stroll' ? ph * (C[k] || X?.[k] || C.walk).d : p.act && k === p.act.k ? p.act.t : p.ct, p.w[k]);
  if (total < .01) return; const hk = m.hip / C.idle.hip;
  B[0].position.set(ap[0] / total * hk, ap[1] / total * hk, ap[2] / total * hk);
  for (let b = 0; b < ANIM; b++) { const o = b * 4, x = acc[o], y = acc[o + 1], z = acc[o + 2], w = acc[o + 3], l = Math.hypot(x, y, z, w); if (l > .01) B[b].quaternion.set(x / l, y / l, z / l, w / l); }
  if (p.far) return;
  // face: blinking, talking, eyes that move, and a head that turns to whoever is speaking
  if (p.gaze) { const g = Math.max(-.7, Math.min(.7, p.gaze)); p.gz = (p.gz || 0) + (g - (p.gz || 0)) * Math.min(1, dt * 4); q1.setFromAxisAngle(m.ry, p.gz); B[HEAD].quaternion.multiply(q1); }
  lookToward(p, dt);
  p.blink -= dt; if (p.blink < 0) p.blink = 1.6 + Math.random() * 3.8; const bl = p.blink < .16 ? Math.sin(p.blink / .16 * Math.PI) : 0;
  for (const i of LIDS) if (m.rest[i]) B[i].position.copy(m.rest[i].v).addScaledVector(m.dn, bl * .0105 + (p.mood === 'sad' ? .0012 : 0));
  const open = tk > .05 ? Math.max(0, Math.sin(t * 17.3 + p.seed) * .5 + Math.sin(t * 11.1) * .45 + Math.sin(t * 6.3 + 2) * .4) * tk : 0; p.mouth += (open - p.mouth) * Math.min(1, dt * 22);
  if (m.rest[JAW]) B[JAW].quaternion.copy(m.rest[JAW].q).premultiply(q1.setFromAxisAngle(m.rx, .02 + p.mouth * .17));
  for (const i of BROWS) if (m.rest[i]) B[i].position.copy(m.rest[i].v).addScaledVector(m.dn, -(p.mouth * .0025 + (p.mood === 'sad' ? .003 : 0)));
  { const g = p.mood === 'sad' ? -.35 : p.smile ?? .4; p.sm = (p.sm ?? g) + (g - (p.sm ?? g)) * Math.min(1, dt * 3); for (const i of LIPS) if (m.rest[i]) B[i].position.copy(m.rest[i].v).addScaledVector(m.dn, -.0062 * p.sm).addScaledVector(m.rx, Math.sign(m.rest[i].v.dot(m.rx)) * .0034 * p.sm); }
  if (!p.eye || (p.eyeT -= dt) < 0) { p.eye = [(Math.random() - .5) * .22, (Math.random() - .5) * .1]; p.eyeT = .7 + Math.random() * 2.4; }
  for (const i of EYES) if (m.rest[i]) B[i].quaternion.copy(m.rest[i].q).premultiply(q1.setFromAxisAngle(m.ry, p.eye[0])).premultiply(q2.setFromAxisAngle(m.rx, p.eye[1]));
}
