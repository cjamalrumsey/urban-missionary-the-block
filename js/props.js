// Photo surfaces and real furniture (Poly Haven, public domain). Until a kit arrives, or if it cannot load, the game uses the drawn stand-ins.
import * as THREE from 'three';
import { getJSON, inflate, texture } from './avatars.js';

const data = {}, made = {}, kitP = {}, waiting = {}; export const surf = {};
export const has = id => !!data[id];
/* Surfaces come in two parts: the color (kit_street, needed for the title screen) and the relief (kit_props, a moment later). fn runs for each part. */
const flat = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1); flat.needsUpdate = true; // stands in until the relief is here, so nothing has to be rebuilt
export function whenSurface(n, fn) { if (surf[n]) fn(surf[n]); (waiting[n] ||= []).push(fn); }
export function loadKit(k) {
  return kitP[k] ||= getJSON('kit_' + k).then(async j => {
    await Promise.all(Object.keys(j.tex).map(async n => { const { c, n: r } = j.tex[n], [map, normalMap] = await Promise.all([c && texture(c, true), r && texture(r, false)]), s = surf[n] ||= { map: null, normalMap: flat }; for (const t of [map, normalMap]) if (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; } if (map) s.map = map; if (normalMap) s.normalMap = normalMap; if (s.map) for (const f of waiting[n] || []) f(s); }));
    Object.assign(data, j.props); return true;
  }).catch(e => { console.warn('kit', k, e.message); kitP[k] = null; return false; });
}
export function unpack(id) {
  return made[id] ||= (async () => {
    const j = data[id], buf = await inflate(j.geo), n = j.nv; let o = 0; const take = (T, c) => { const a = new T(buf, o, c); o += c * T.BYTES_PER_ELEMENT; return a; };
    const qp = take(Uint16Array, n * 3), qu = take(Uint16Array, n * 2), ix = take(Uint16Array, j.ni), nn = take(Int8Array, n * 3), p = new Float32Array(n * 3), u = new Float32Array(n * 2);
    for (let i = 0; i < p.length; i++) p[i] = j.lo[i % 3] + qp[i] / 65535 * (j.hi[i % 3] - j.lo[i % 3]); for (let i = 0; i < u.length; i++) u[i] = j.u0[i % 2] + qu[i] / 65535 * (j.u1[i % 2] - j.u0[i % 2]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3, true)); g.setIndex(new THREE.BufferAttribute(ix, 1));
    const mats = await Promise.all(j.parts.map(async (q, i) => {
      g.addGroup(q.s, q.l, i); const glass = q.a && q.l < 300, m = new THREE.MeshStandardMaterial({ roughness: Math.max(.25, q.r), metalness: Math.min(.6, q.m), color: q.c || '#fff', side: q.a || q.two ? THREE.DoubleSide : THREE.FrontSide });
      const [a, b] = await Promise.all([q.map && !glass ? texture(q.map, true) : null, q.nm ? texture(q.nm, false) : null]); if (a) { a.wrapS = a.wrapT = THREE.RepeatWrapping; m.map = a; } if (b) { b.wrapS = b.wrapT = THREE.RepeatWrapping; m.normalMap = b; m.normalScale.set(1, -1); }
      if (glass) { m.transparent = true; m.opacity = .14; m.depthWrite = false; m.roughness = .1; } else if (q.a) m.alphaTest = .5; return m;
    }));
    return { g, mats: mats.length > 1 ? mats : mats[0], size: [j.hi[0] - j.lo[0], j.hi[1] - j.lo[1], j.hi[2] - j.lo[2]] };
  })();
}
/* put copies of one thing in a scene: [x, y, z, turn, size, tint] each */
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
export async function place(scene, id, list, o = {}) {
  if (!data[id]) return null; const m = await unpack(id), k = new THREE.InstancedMesh(m.g, m.mats, list.length);
  list.forEach(([x, y, z, r = 0, s = 1, tint], i) => { k.setMatrixAt(i, M.compose(V.set(x, y, z), Q.setFromEuler(E.set(o.rx || 0, r, 0)), Array.isArray(s) ? S.set(...s) : S.setScalar(s))); if (tint) k.setColorAt(i, new THREE.Color(tint)); });
  k.castShadow = o.cast !== false; k.receiveShadow = true; k.userData.keep = 1; k.computeBoundingSphere(); scene.add(k); return k;
}
