// Building blocks: surfaces, trees, cars, the bus, the sky. Shapes are generated here; photo surfaces and furniture come from props.js.
import * as THREE from 'three';
import { whenSurface } from './props.js';

let seed = 7; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; export const pick = a => a[Math.floor(rnd() * a.length)];
export const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- textures ---------- */
export function canvasTex(w, h, draw, rep = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
const noise = (x, w, h, n, lo, hi, s = 2) => { for (let i = 0; i < n; i++) { const v = lerp(lo, hi, Math.random()) | 0; x.fillStyle = `rgba(${v},${v},${v},.35)`; x.fillRect(Math.random() * w, Math.random() * h, s, s); } };
const TEX = {
  plain: () => canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#fafafa'; x.fillRect(0, 0, w, h); noise(x, w, h, 300, 238, 255, 1); }),
  brick: () => canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#cfcac2'; x.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) { const v = 215 + Math.random() * 40 | 0; x.fillStyle = `rgb(${v},${v - 6},${v - 10})`; x.fillRect(c * 32 + (r % 2 ? 16 : 0) + 1, r * 16 + 1, 30, 14); } }),
  siding: () => canvasTex(64, 128, (x, w, h) => { x.fillStyle = '#fbfbfb'; x.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) { const g = x.createLinearGradient(0, r * 16, 0, r * 16 + 16); g.addColorStop(0, '#fff'); g.addColorStop(.8, '#efefef'); g.addColorStop(1, '#b5b5b5'); x.fillStyle = g; x.fillRect(0, r * 16, w, 16); } }),
  metal: () => canvasTex(64, 64, (x, w, h) => { for (let c = 0; c < 8; c++) { const g = x.createLinearGradient(c * 8, 0, c * 8 + 8, 0); g.addColorStop(0, '#c9c9c9'); g.addColorStop(.5, '#fff'); g.addColorStop(1, '#d5d5d5'); x.fillStyle = g; x.fillRect(c * 8, 0, 8, h); } }),
  asphalt: () => canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#e8e8e8'; x.fillRect(0, 0, w, h); noise(x, w, h, 3200, 175, 255, 1); }),
  grass: () => canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#e4e4e4'; x.fillRect(0, 0, w, h); noise(x, w, h, 3000, 190, 255, 1); for (let i = 0; i < 260; i++) { x.strokeStyle = 'rgba(255,255,255,.3)'; x.beginPath(); const a = Math.random() * w, b = Math.random() * h; x.moveTo(a, b); x.lineTo(a + Math.random() * 3 - 1.5, b - 5); x.stroke(); } }),
  shingle: () => canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#d9d9d9'; x.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = 0; c < 9; c++) { const v = 200 + Math.random() * 55 | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(c * 16 - (r % 2 ? 8 : 0), r * 16, 15, 15); } })
};
const leafy = (n, big) => canvasTex(256, 256, (x, w, h) => { // a clump of leaves, light and dark, on nothing
  for (let i = 0; i < n; i++) { const a = Math.random() * 7, r = Math.sqrt(Math.random()) * w * .41, k = i / n, v = 120 + k * 110 + Math.random() * 25 | 0, s = big * (.7 + Math.random() * .6); x.save(); x.translate(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); x.rotate(Math.random() * 7); x.fillStyle = `rgb(${v * .97 | 0},${v},${v * .86 | 0})`; x.beginPath(); x.moveTo(0, -s); x.quadraticCurveTo(s * .62, 0, 0, s); x.quadraticCurveTo(-s * .62, 0, 0, -s); x.fill(); x.strokeStyle = `rgba(255,255,230,.18)`; x.lineWidth = 1; x.beginPath(); x.moveTo(0, -s * .8); x.lineTo(0, s * .8); x.stroke(); x.restore(); } });
Object.assign(TEX, {
  walk: () => canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#eee'; x.fillRect(0, 0, w, h); noise(x, w, h, 1500, 215, 255, 1); x.strokeStyle = 'rgba(90,85,80,.5)'; x.strokeRect(0, 0, w, h); }),
  leaf: () => leafy(230, 13), hedge: () => leafy(420, 8),
  pine: () => canvasTex(128, 256, (x, w, h) => { for (let i = 0; i < 1500; i++) { const y = Math.random(), k = Math.pow(y, .9), tier = .72 + .28 * (y * 9 % 1), r = (w * .47) * k * tier, X = (Math.random() * 2 - 1) * r, v = 90 + Math.random() * 90 + (1 - Math.abs(X) / (r + 1)) * 30 | 0; x.strokeStyle = `rgb(${v * .92 | 0},${v},${v * .9 | 0})`; x.lineWidth = 2; const Y = 6 + y * (h - 26); x.beginPath(); x.moveTo(w / 2 + X, Y); x.lineTo(w / 2 + X + Math.sign(X) * 6, Y + 9 + Math.random() * 4); x.stroke(); } x.fillStyle = '#6b5a48'; x.fillRect(w / 2 - 3, h - 26, 6, 26); }),
  flower: () => canvasTex(128, 128, (x, w, h) => { for (let i = 0; i < 90; i++) { x.strokeStyle = `rgb(120,${165 + Math.random() * 60 | 0},95)`; x.lineWidth = 2; const a = 8 + Math.random() * (w - 16); x.beginPath(); x.moveTo(a, h); x.quadraticCurveTo(a, h * .6, a + Math.random() * 20 - 10, h * (.35 + Math.random() * .4)); x.stroke(); } for (let i = 0; i < 26; i++) { const a = 10 + Math.random() * (w - 20), b = 14 + Math.random() * h * .55, s = 5 + Math.random() * 3; x.fillStyle = Math.random() < .3 ? '#ffe9f2' : '#fff'; for (let k = 0; k < 5; k++) { x.beginPath(); x.ellipse(a + Math.cos(k * 1.257) * s * .7, b + Math.sin(k * 1.257) * s * .7, s * .6, s * .45, k * 1.257, 0, 7); x.fill(); } x.fillStyle = '#ffcf4a'; x.beginPath(); x.arc(a, b, s * .32, 0, 7); x.fill(); } }),
  tuft: () => canvasTex(128, 128, (x, w, h) => { for (let i = 0; i < 80; i++) { const a = w / 2 + (Math.random() - .5) * w * .4, v = 130 + Math.random() * 110 | 0; x.strokeStyle = `rgb(${v},${v},${v * .85 | 0})`; x.lineWidth = 1.5 + Math.random() * 1.5; x.beginPath(); x.moveTo(a, h); x.quadraticCurveTo(a, h * .5, a + (a - w / 2) * 1.6 + Math.random() * 16 - 8, 6 + Math.random() * h * .6); x.stroke(); } }),
  bark: () => TEX.plain(), stucco: () => TEX.plain(), wallq: () => TEX.plain(), wallp: () => canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#f6f6f6'; x.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.6)' : 'rgba(205,200,192,.22)'; x.fillRect(i * w / 16, 0, w / 16, h); } noise(x, w, h, 2600, 225, 255, 1); }), concrete: () => TEX.asphalt(), planks: () => TEX.plain(), wood: () => TEX.plain(), fabric: () => TEX.plain(),
  floor: () => canvasTex(256, 256, (x, w, h) => { for (let i = 0; i < 6; i++) { const v = 225 + Math.random() * 30 | 0; x.fillStyle = `rgb(${v},${v - 4},${v - 9})`; x.fillRect(i * w / 6, 0, w / 6 - 1, h); } })
});
const SCALE = { facA: 14, facB: 14, facC: 16,  plain: 3, brick: 1.7, siding: 2, metal: 2.2, asphalt: 7.3, grass: 4.5, shingle: 4.2, walk: 3, bark: 1.4, stucco: 4, wallp: 3, wallq: 3, concrete: 4, planks: 2, wood: 1.6, fabric: .8, floor: 1.5 };
const mats = {}; export const glow = { fac: null, win: null, lamp: null, pool: null, t: { value: 0 } };
// how each surface takes light, and which photo it uses once that arrives: [roughness, metalness, photo, relief]
const FINISH = { plain: [.72, 0], brick: [.92, 0, 'brick', 1], siding: [.6, 0], wallp: [.95, 0], wallq: [.95, 0], metal: [.5, .25, 'metal', .8], asphalt: [.94, 0, 'asphalt', .45], grass: [1, 0, 'grass', .9], shingle: [.92, 0, 'shingle', 1], walk: [.9, 0, 'walk', .9], bark: [1, 0, 'bark', 1], stucco: [.9, 0, 'stucco', .5], concrete: [.9, 0, 'concrete', .5], planks: [.8, 0, 'planks', .6], wood: [.55, 0, 'wood', .4], fabric: [1, 0, 'fabric', .5], floor: [.48, 0, 'floor', .5] };
const NOISE = 'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}';
/* break up repeats on the ground, and let walls darken where they meet it */
function weather(m, kind) {
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;\n' + NOISE).replace('#include <color_fragment>', '#include <color_fragment>\n' + { grass: 'float g=vn(vWp.xz*.11)*.6+vn(vWp.xz*.45)*.4;diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.68)*mix(vec3(.66,.66,.56),vec3(1.18,1.06,.88),g);', asphalt: 'float g=vn(vWp.xz*.16)*.6+vn(vWp.xz*1.1)*.4;diffuseColor.rgb*=.8+.4*g;', walk: 'float g=vn(vWp.xz*.3)*.6+vn(vWp.xz*1.7)*.4;diffuseColor.rgb*=.86+.26*g;', room: 'diffuseColor.rgb*=mix(.8,1.,smoothstep(0.,.5,vWp.y))*mix(.86,1.,smoothstep(0.,.6,3.3-vWp.y));', wall: 'float g=vn(vWp.xy*.35+vWp.z*.35);diffuseColor.rgb*=(.92+.16*g)*mix(.66,1.,smoothstep(.1,1.3,vWp.y));' }[kind]);
  }; m.customProgramCacheKey = () => 'w' + kind;
}
function sway(m, k) { // leaves move a little in the wind, and are lit as one round crown
  m.onBeforeCompile = s => { s.uniforms.uT = glow.t; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>\nfloat sw=sin(uT*1.3+position.x*.7+position.z*.5)*.6+sin(uT*2.9+position.x*2.1+position.y)*.4;transformed.x+=sw*${k};transformed.z+=sw*${k}*.6;`); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); }; m.customProgramCacheKey = () => 's' + k;
}
/* far buildings: a picture of windows, with a second picture of which ones are lit at night */
const FAC = { facA: ['#c9b9a6', '#5d7480', 6, 5, .62, .56], facB: ['#b8bec2', '#4f6b7c', 7, 6, .8, .62], facC: ['#a9785f', '#4a5b64', 5, 5, .42, .6] };
function facade(k) {
  const [wall, glass, nx, ny, ww, wh] = FAC[k], lit = []; for (let i = 0; i < nx * ny; i++) lit.push(rnd() < .4 ? rnd() : 0);
  const draw = night => canvasTex(512, 512, (x, w, h) => { x.fillStyle = night ? '#000' : wall; x.fillRect(0, 0, w, h); if (!night) noise(x, w, h, 5000, 120, 230, 2); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = w / nx, b = h / ny, l = lit[j * nx + i], X = i * a + a * (1 - ww) / 2, Y = j * b + b * (1 - wh) / 2; if (night) { if (!l) continue; x.fillStyle = l > .75 ? '#cfe3ff' : l > .4 ? '#ffd08a' : '#ffb35c'; x.globalAlpha = .45 + l * .5; x.fillRect(X, Y, a * ww, b * wh); x.globalAlpha = 1; } else { x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(X - 3, Y - 3, a * ww + 6, b * wh + 8); const g = x.createLinearGradient(0, Y, 0, Y + b * wh); g.addColorStop(0, '#a9c4d2'); g.addColorStop(1, glass); x.fillStyle = g; x.fillRect(X, Y, a * ww, b * wh); } } });
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: draw(0), emissiveMap: draw(1), emissive: '#ffffff', emissiveIntensity: 0, roughness: .75, metalness: .05 }); (glow.fac ||= []).push(m); return m;
}
export function mat(b) {
  if (mats[b]) return mats[b];
  if (b === 'glass') return mats[b] = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .07, metalness: .72, envMapIntensity: 1.5 });
  if (b === 'lit') return mats[b] = glow.win = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .1, metalness: .6, envMapIntensity: 1.4, emissive: '#ffc978', emissiveIntensity: 0 });
  if (b === 'paint') return mats[b] = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .24, metalness: .35, envMapIntensity: 1.25 });
  if (b === 'chrome') return mats[b] = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .22, metalness: .9 });
  if (b === 'lamp') return mats[b] = glow.lamp = new THREE.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffd894', emissiveIntensity: 0 });
  if (b === 'pane') return mats[b] = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: .3, roughness: .05, metalness: .5, depthWrite: false, side: THREE.DoubleSide });
  if (b === 'shine') return mats[b] = new THREE.MeshBasicMaterial({ vertexColors: true });
  if (b === 'mark') return mats[b] = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  if (['leaf', 'hedge', 'pine', 'flower', 'tuft'].includes(b)) { const m = mats[b] = new THREE.MeshStandardMaterial({ vertexColors: true, map: TEX[b](), alphaTest: b === 'pine' ? .3 : .42, side: THREE.DoubleSide, roughness: .95, envMapIntensity: .7 }); sway(m, b === 'leaf' ? '.05' : b === 'pine' ? '.0' : '.015'); return m; }
  if (/^fac/.test(b)) return mats[b] = facade(b);
  const [r, me, photo, relief] = FINISH[b], m = mats[b] = new THREE.MeshStandardMaterial({ vertexColors: true, map: TEX[b](), roughness: r, metalness: me });
  const kind = { grass: 'grass', asphalt: 'asphalt', walk: 'walk', concrete: 'walk', brick: 'wall', siding: 'wall', stucco: 'wall', wallp: 'room', wallq: 'room' }[b]; if (kind) weather(m, kind);
  if (photo) whenSurface(photo, s => { if (!s.map) return; const fresh = !m.normalMap; m.map = s.map; m.normalMap = s.normalMap; if (!fresh) return; m.normalScale.set(relief, -relief); m.color.setScalar(2.5); m.needsUpdate = true; }); return m;
}

/* ---------- geometry builder: thousands of parts, a handful of draw calls ---------- */
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E3 = new THREE.Euler(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), C3 = new THREE.Color();
const UNIT = { box: new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), cyl: new THREE.CylinderGeometry(1, 1, 1, 14).toNonIndexed(), tap: new THREE.CylinderGeometry(.55, 1, 1, 9, 1, true).toNonIndexed(), disc: new THREE.CylinderGeometry(1, 1, 1, 48).toNonIndexed(), cone: new THREE.ConeGeometry(1, 1, 10).toNonIndexed(), ball: new THREE.IcosahedronGeometry(1, 1), orb: new THREE.SphereGeometry(1, 20, 14).toNonIndexed(), ball2: new THREE.IcosahedronGeometry(1, 2) };
UNIT.gable = (() => { const g = new THREE.BufferGeometry(), a = [-.5, 0, .5], b = [.5, 0, .5], c = [0, 1, .5], d = [-.5, 0, -.5], e = [.5, 0, -.5], f = [0, 1, -.5]; g.setAttribute('position', new THREE.Float32BufferAttribute([a, b, c, e, d, f, b, e, f, b, f, c, d, a, c, d, c, f, a, d, e, a, e, b].flat(), 3)); g.computeVertexNormals(); return g; })();
UNIT.hill = new THREE.SphereGeometry(1, 22, 14).toNonIndexed(); for (const k of ['ball', 'ball2']) UNIT[k].attributes.normal.array.set(UNIT[k].attributes.position.array); // round, not faceted
export class Builder {
  constructor() { this.b = {}; }
  put(shape, bucket, color, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
    const g = UNIT[shape], B = this.b[bucket] ||= { p: [], n: [], c: [], u: [] }, P = g.attributes.position, N = g.attributes.normal, s = SCALE[bucket] || 3;
    Q.setFromEuler(E3.set(rx, ry, rz)); M4.compose(P3.set(x, y, z), Q, S3.set(sx, sy, sz)); C3.set(color); const v = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(M4); n.fromBufferAttribute(N, i).divide(S3).normalize().applyQuaternion(Q);
      B.p.push(v.x, v.y, v.z); B.n.push(n.x, n.y, n.z); B.c.push(C3.r, C3.g, C3.b);
      const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z); if (ay > ax && ay > az) B.u.push(v.x / s, v.z / s); else if (ax > az) B.u.push(v.z / s, v.y / s); else B.u.push(v.x / s, v.y / s);
    }
  }
  box(x, y, z, w, h, d, color, bucket = 'plain', ry = 0) { this.put('box', bucket, color, x, y + h / 2, z, w, h, d, 0, ry, 0); } // y is the base
  cyl(x, y, z, r, h, color, bucket = 'plain') { this.put('cyl', bucket, color, x, y + h / 2, z, r, h, r); }
  geo(bucket, g, color, x = 0, y = 0, z = 0, ry = 0, s0 = 1) { // any shape; keeps its own picture coordinates if it has them
    const B = this.b[bucket] ||= { p: [], n: [], c: [], u: [] }, P = g.attributes.position, N = g.attributes.normal, U = g.userData.uv && g.attributes.uv, s = SCALE[bucket] || 3, v = new THREE.Vector3(), n = new THREE.Vector3(); M4.compose(P3.set(x, y, z), Q.setFromEuler(E3.set(0, ry, 0)), S3.setScalar(s0)); C3.set(color);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M4); n.fromBufferAttribute(N, i).applyQuaternion(Q); B.p.push(v.x, v.y, v.z); B.n.push(n.x, n.y, n.z); B.c.push(C3.r, C3.g, C3.b); if (U) B.u.push(U.getX(i), U.getY(i)); else if (Math.abs(n.y) > .6) B.u.push(v.x / s, v.z / s); else if (Math.abs(n.x) > Math.abs(n.z)) B.u.push(v.z / s, v.y / s); else B.u.push(v.x / s, v.y / s); }
  }
  card(bucket, color, x, y, z, w, h, rx, ry, nx, ny, nz) { // one flat picture of leaves, lit as if it faced (nx, ny, nz)
    const B = this.b[bucket] ||= { p: [], n: [], c: [], u: [] }; Q.setFromEuler(E3.set(rx, ry, 0, 'YXZ')); C3.set(color); const v = new THREE.Vector3();
    for (const [a, b] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, -.5], [.5, .5], [-.5, .5]]) { v.set(a * w, b * h, 0).applyQuaternion(Q); B.p.push(x + v.x, y + v.y, z + v.z); B.n.push(nx, ny, nz); B.c.push(C3.r, C3.g, C3.b); B.u.push(a + .5, b + .5); }
  }
  leaves(bucket, color, x, y, z, rx, ry, rz, n, size) { const g = new THREE.Color(color), c = new THREE.Color(); for (let i = 0; i < n; i++) { const u = 1 - 2 * (i + .5) / n, a = i * 2.4 + rnd(), q = Math.sqrt(1 - u * u), nx = Math.cos(a) * q, nz = Math.sin(a) * q, d = .62 + rnd() * .3; c.copy(g).multiplyScalar(.62 + .5 * (u * .5 + .5) + rnd() * .14); this.card(bucket, c, x + nx * rx * d, y + u * ry * d, z + nz * rz * d, size * (.85 + rnd() * .35), size * (.85 + rnd() * .35), (rnd() - .5) * 1.6, rnd() * 6.3, nx * .8, u * .8 + .45, nz * .8); } }
  build(shadow = true) { const G = new THREE.Group(); for (const k in this.b) { const B = this.b[k], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(B.u, 2)); const m = new THREE.Mesh(g, mat(k)); m.receiveShadow = shadow; m.castShadow = shadow && !['asphalt', 'grass', 'walk', 'shine', 'pane', 'mark'].includes(k); m.matrixAutoUpdate = false; G.add(m); } return G; }
}
export const crowns = [], roofs = [], signs = []; const aircon = [];
const GREENS = ['#7f9e4c', '#6f9447', '#88a552', '#5f8a45', '#97a84e'];
export function tree(b, x, z, s = 1, y = .15) {
  const h = (2.2 + rnd() * .7) * s, g = pick(GREENS); crowns.push([x, y + h + .95 * s, z, 1.75 * s]); b.put('tap', 'bark', '#8a7460', x, y + h * .62, z, .15 * s, h * 1.25, .15 * s);
  for (let i = 0; i < 3; i++) { const a = rnd() * 2 + i * 2.1; b.put('tap', 'bark', '#7d6957', x + Math.cos(a) * .32 * s, y + h + .2 * s, z + Math.sin(a) * .32 * s, .06 * s, 1.2 * s, .06 * s, Math.sin(a) * .6, 0, -Math.cos(a) * .6); }
  for (let i = 0; i < 5; i++) { const a = i * 1.4 + rnd(), r = i ? .72 * s : 0; b.leaves('leaf', g, x + Math.cos(a) * r, y + h + (i ? .75 + rnd() * .5 : 1.45) * s, z + Math.sin(a) * r, 1.02 * s, .82 * s, 1.02 * s, 13, 1.15 * s); }
}
export function bush(b, x, z, s = 1, y = .15, col) { b.leaves('hedge', col || pick(['#6f8f45', '#5f823f', '#7b9a4e']), x, y + .34 * s, z, .52 * s, .4 * s, .48 * s, 12, .62 * s); }
export function flowers(b, x0, z0, x1, z1, col, y = .15) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / .34); b.box((x0 + x1) / 2, y, (z0 + z1) / 2, Math.abs(x1 - x0) + .5, .07, Math.abs(z1 - z0) + .5, '#5b4636', 'grass'); for (let i = 0; i <= n; i++) { const k = i / n, x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k, c = Array.isArray(col) ? pick(col) : col; for (const r of [0, 1.05, 2.1]) b.card('flower', c, x + (rnd() - .5) * .16, y + .24, z + (rnd() - .5) * .16, .46, .44, 0, r + rnd() * .4, 0, 1, 0); } }
export function pine(b, x, z, s = 1, y = 0) { const g = pick(['#5b7a50', '#4f7049', '#68855a']), h = 5.4 * s, w = 2.7 * s; for (let i = 0; i < 3; i++) b.card('pine', g, x, y + h / 2, z, w, h, 0, i * 1.047 + rnd() * .3, 0, .9, .3); }

/* soft shading across gentle curves, crisp edges elsewhere */
function crease(g, deg = 38) { g = g.index ? g.toNonIndexed() : g; const P = g.attributes.position, n = P.count, F = [], at = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), lim = Math.cos(deg / 57.3), N = new Float32Array(n * 3); for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2); F.push(b.clone().sub(a).cross(c.clone().sub(a))); } const key = i => (P.getX(i) * 500 | 0) + ',' + (P.getY(i) * 500 | 0) + ',' + (P.getZ(i) * 500 | 0); for (let i = 0; i < n; i++) { const k = key(i); if (!at.has(k)) at.set(k, []); at.get(k).push((i / 3) | 0); } for (let i = 0; i < n; i++) { const f = F[(i / 3) | 0], u = f.clone().normalize(), s = new THREE.Vector3(); for (const j of at.get(key(i))) if (F[j].lengthSq() && F[j].clone().normalize().dot(u) > lim) s.add(F[j]); s.normalize(); N.set([s.x, s.y, s.z], i * 3); } g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return g; }
/* a side view pushed out to width w, turned so the car faces +z */
function slab(pts, w, bevel, arches = []) { const S = new THREE.Shape(); pts.forEach((p, i) => p.length === 2 ? S[i ? 'lineTo' : 'moveTo'](...p) : p.length === 4 ? S.quadraticCurveTo(...p) : S.absarc(p[0], p[1], p[2], Math.PI, 0, true)); const g = new THREE.ExtrudeGeometry(S, { depth: w - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0, -w / 2 + bevel); g.rotateY(-Math.PI / 2); return crease(g); }
const CAR = {};
function carParts(kind) {
  return CAR[kind] ||= kind === 'van' ? { L: 4.7, wb: 1.42, r: .37, body: slab([[-2.33, .34], [-1.88, .34], [-1.42, .36, .46], [.96, .34], [1.42, .36, .46], [2.28, .34], [2.38, .5], [2.36, .86], [2.2, 1.02, 1.55, 1.1], [1.15, 1.12], [-2.28, 1.12], [-2.36, .7]], 1.86, .09), glass: slab([[1.28, 1.08], [.42, 1.72], [-2.02, 1.74], [-2.27, 1.1]], 1.62, .1), roof: slab([[.36, 1.7], [.2, 1.79, -.6, 1.8], [-1.98, 1.78], [-2.08, 1.7]], 1.6, .05), top: 1.76, cab: [.42, -.55, -1.42] }
    : { L: 4.5, wb: 1.36, r: .34, body: slab([[-2.18, .32], [-1.8, .32], [-1.36, .33, .43], [.92, .32], [1.36, .33, .43], [2.14, .32], [2.24, .46], [2.22, .68], [2.1, .84, 1.5, .92], [.98, .97], [-1.5, 1.0], [-2.1, .98, -2.2, .86], [-2.24, .56]], 1.8, .1), glass: slab([[1.16, .94], [.28, 1.4], [-.1, 1.45, -.92, 1.42], [-1.72, .97]], 1.5, .11), roof: slab([[.24, 1.38], [-.1, 1.47, -.9, 1.44], [-.98, 1.38]], 1.42, .04), top: 1.42, cab: [.3, -.42, -1.02] };
}
export function carGeo(b, col, kind) {
  const c = carParts(kind), van = kind === 'van', W = van ? 1.86 : 1.8, F = c.L / 2, dark = '#17191b', wy = van ? 1.02 : .9; b.geo('paint', c.body, col); b.geo('glass', c.glass, '#2c3a40'); b.geo('paint', c.roof, col);
  b.box(0, .3, 0, W - .3, .16, c.L - .5, dark); const gh = c.top - wy; for (const s of [-1, 1]) {
    const x = s * (van ? .8 : .74); for (const [z0, y0, z1, y1] of van ? [[1.26, 1.06, .42, 1.72], [-.5, 1.06, -.5, 1.72], [-1.42, 1.06, -1.42, 1.72], [-2.22, 1.06, -2.0, 1.72]] : [[1.12, .93, .28, 1.39], [-.4, .93, -.4, 1.42], [-1.66, .95, -.92, 1.4]]) { const dz = z1 - z0, dy = y1 - y0; b.put('box', 'paint', col, x, (y0 + y1) / 2, (z0 + z1) / 2, .05, Math.hypot(dz, dy), .075, Math.atan2(dz, dy)); }
    for (const z of van ? [1.0, -.52, -1.42] : [.92, -.4, -1.2]) b.box(s * (W / 2 + .001), .5, z, .008, wy - .56, .014, '#101214'); b.box(s * (W / 2 + .004), .4, 0, .02, .07, c.wb * 2 - 1, dark); for (const z of van ? [-.36, -1.26] : [-.24, -1.04]) b.box(s * (W / 2 + .012), wy - .18, z, .03, .035, .16, '#c9ccce', 'chrome');
    b.box(s * (W / 2 + .08), wy + .02, van ? 1.02 : .8, .18, .13, .1, col, 'paint');
    b.put('ball2', 'lamp', '#fff', s * .64, van ? .82 : .7, F - .09, .22, .085, .07); b.box(s * .68, van ? .8 : .72, -F + .03, .3, .15, .06, '#b51f1a', 'paint'); b.put('ball', 'plain', '#ff9d1c', s * .8, van ? .68 : .56, F - .1, .06, .04, .05);
    for (const z of [-c.wb, c.wb]) { b.put('cyl', 'plain', '#141516', s * (W / 2 - .11), c.r, z, c.r, .22, c.r, 0, 0, Math.PI / 2); b.put('cyl', 'chrome', '#b9bdc0', s * (W / 2 + .003), c.r, z, c.r * .64, .02, c.r * .64, 0, 0, Math.PI / 2); for (let i = 0; i < 5; i++) b.put('box', 'plain', '#2a2d2f', s * (W / 2 + .014), c.r + Math.sin(i * 1.257) * c.r * .36, z + Math.cos(i * 1.257) * c.r * .36, .008, c.r * .3, c.r * .16, Math.PI / 2 - i * 1.257); }
  }
  b.box(0, van ? .6 : .48, F - .03, 1.05, .16, .05, dark); for (let i = 0; i < 3; i++) b.box(0, (van ? .62 : .5) + i * .05, F - .003, 1, .012, .02, '#9da1a3', 'chrome'); b.box(0, .34, F - .02, W - .3, .1, .06, dark); b.box(0, .34, -F + .02, W - .3, .12, .06, dark); for (const s of [-1, 1]) b.box(0, van ? .62 : .56, s * (F - (s > 0 ? .0 : .02)), .42, .13, .025, '#f3f1e8');
}

/* ---------- the bus: faces +z, doors on its right (-x). Real openings, seats, a driver, doors that fold. ---------- */
export const BUS = { L: 10.4, door: 3.85 }; let busTex;
const busText = (w, h, bg, fg, font, text, led) => canvasTex(w, h, x => { if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); } x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = h * .78; do { x.font = `${font} ${s}px Overpass, "Highway Gothic", Arial, sans-serif`; s -= 2; } while (x.measureText(text).width > w * .94); x.fillText(text, w / 2, h * .56); if (led) { x.fillStyle = 'rgba(10,12,12,.42)'; for (let i = 0; i < w; i += 5) x.fillRect(i, 0, 1.6, h); for (let i = 0; i < h; i += 5) x.fillRect(0, i, w, 1.6); } }, false);
export function makeBus() {
  const L = BUS.L, W = 2.5, X = W / 2, b = new Builder(), G = new THREE.Group(), white = '#f7f5ee', green = '#1f2326', yel = '#ffc917', dark = '#1d2528', F = L / 2;
  const wall = (s, z0, z1) => { const z = (z0 + z1) / 2, d = z1 - z0; b.box(s * (X - .05), .34, z, .1, .52, d, green); b.box(s * (X - .05), .86, z, .1, .12, d, yel); b.box(s * (X - .05), .98, z, .1, .36, d, white); };
  wall(1, -F, F); wall(-1, -F, -.75); wall(-1, .5, 3.2); wall(-1, 4.5, F);
  for (const s of [-1, 1]) { b.box(s * (X - .05), 2.4, 0, .1, .56, L, white); b.box(s * (X - .06), 2.34, 0, .11, .08, L - .2, dark); for (const z of [-F + .07, -3.95, -2.7, -1.45, .5, 1.85, 3.2, 4.5, F - .07]) b.box(s * (X - .05), 1.34, z, .11, 1.06, .13, dark); b.box(s * (X - .05), 1.34, 1.85, .03, 1.02, 6.6, '#a9cbd6', 'pane'); b.box(s * (X - .05), 1.34, -3.1, .03, 1.02, 4.1, '#a9cbd6', 'pane'); }
  b.box(X - .05, 1.34, -.7, .12, 1.06, .13, dark);
  // floor, roof, roof gear
  b.box(0, .3, 0, W - .06, .1, L - .1, '#4a5257'); b.box(0, 2.94, 0, W - .1, .1, L - .08, white); b.box(0, 3.04, 0, W - .5, .06, L - .6, '#e4e2d9'); b.box(0, 3.08, -2.2, 1.6, .24, 2.6, '#d3d2ca', 'metal'); b.box(0, 3.08, 2.4, .8, .1, .8, '#c5c4bc'); b.box(0, 2.88, 0, .5, .04, L - 1.4, '#fff6dd', 'shine');
  // front: bumper, panel, windshield, lights, mirrors, wipers
  b.box(0, .28, F + .05, W + .04, .3, .2, dark); b.box(0, .5, F - .05, W, .5, .12, green); b.box(0, .98, F - .05, W, .16, .12, white); b.box(0, .86, F - .04, W, .12, .12, yel); b.box(0, 1.14, F - .06, W - .1, 1.24, .03, '#b7d6de', 'pane'); b.box(0, 1.14, F - .05, .07, 1.24, .08, dark); b.box(0, 2.36, F - .03, W, .6, .14, dark);
  for (const s of [-1, 1]) { b.box(s * (X - .06), 1.1, F - .06, .12, 1.3, .14, dark); b.put('cyl', 'lamp', '#fff', s * .92, .72, F + .03, .17, .08, .17, Math.PI / 2); b.put('cyl', 'plain', '#cfd4d3', s * .92, .72, F + .015, .22, .07, .22, Math.PI / 2); b.box(s * .55, .66, F + .02, .2, .12, .05, '#ff9d1c', 'shine'); b.box(s * (X + .14), 2.02, F + .1, .3, .05, .05, dark); b.box(s * (X + .27), 1.46, F + .12, .2, .58, .12, dark); b.box(s * (X + .27), 1.5, F + .05, .16, .5, .02, '#a9cbd6', 'glass'); b.put('box', 'plain', dark, s * .6, 1.42, F + .02, .03, .62, .03, 0, 0, s * -.5); }
  // back
  b.box(0, .28, -F - .04, W + .04, .3, .18, dark); b.box(0, .5, -F + .05, W, .88, .12, green); b.box(0, 1.36, -F + .05, W, .3, .12, white); b.box(0, 1.64, -F + .06, W - .5, .8, .03, '#3d5058', 'glass'); for (const s of [-1, 1]) { b.box(s * (X - .16), 1.6, -F + .05, .32, .9, .12, white); b.box(s * .98, .72, -F - .03, .26, .4, .06, '#d2281f', 'shine'); b.box(s * .98, 1.16, -F - .03, .26, .16, .06, '#ff9d1c', 'shine'); } b.box(0, 2.44, -F + .05, W, .5, .12, white); for (let i = 0; i < 5; i++) b.box(0, .72 + i * .11, -F - .02, 1.3, .05, .05, '#0b4a37');
  // wheel wells
  for (const s of [-1, 1]) for (const z of [2.3, -3.1]) { b.put('cyl', 'plain', '#101415', s * (X - .045), .5, z, .63, .12, .63, 0, 0, Math.PI / 2); }
  // inside: seats, passengers, driver, poles
  const seat = (x, z, c) => { b.box(x, .4, z, .84, .42, .42, c); b.box(x, .82, z - .2, .84, .62, .1, c); };
  for (const [i, z] of [-4.3, -3.4, -2.5, -1.6, .9, 1.7].entries()) { seat(.72, z, '#2f6f9f'); if (z < -1.2 || z > .8) seat(-.72, z, '#2f6f9f'); }
  b.box(.6, .4, 3.3, .6, .5, .5, '#2b3236'); b.box(.6, .9, 3.08, .6, .7, .1, '#2b3236'); b.put('cyl', 'plain', dark, .6, 1.16, 3.95, .24, .04, .24, 1.1); b.box(.1, .4, 4.4, W - .7, .74, .5, '#2b3236'); for (const z of [2.7, .4, -.8]) b.cyl(-.42, .4, z, .025, 2.45, yel);
  G.add(b.build());
  // wheels turn, doors fold
  const axles = [2.3, -3.1].map(z => { const w = new Builder(); for (const s of [-1, 1]) { w.put('cyl', 'plain', '#17191b', s * (X - .13), 0, 0, .47, .3, .47, 0, 0, Math.PI / 2); w.put('cyl', 'plain', '#d5d8d7', s * (X + .012), 0, 0, .27, .03, .27, 0, 0, Math.PI / 2); for (let i = 0; i < 5; i++) w.put('ball', 'plain', '#5c6366', s * (X + .03), Math.sin(i * 1.257) * .17, Math.cos(i * 1.257) * .17, .035, .035, .035); w.put('cyl', 'plain', '#8b9294', s * (X + .03), 0, 0, .08, .05, .08, 0, 0, Math.PI / 2); } const g = w.build(); g.position.set(0, .47, z); G.add(g); return g; });
  const leaves = []; for (const [z0, z1] of [[3.2, 4.5], [-.75, .5]]) for (const s of [0, 1]) { const w = (z1 - z0) / 2, d = new Builder(), m = (s ? -1 : 1) * w / 2; for (const e of [.035, w - .035]) d.box(0, 0, (s ? -1 : 1) * e, .06, 2, .07, dark); for (const y of [0, .72, 1.94]) d.box(0, y, m, .06, .07, w, dark); d.box(0, .04, m, .02, 1.92, w - .06, '#a9cbd6', 'pane'); d.box(-.03, .95, (s ? -1 : 1) * (w - .12), .04, .5, .035, yel); const g = d.build(); g.position.set(-X + .05, .38, s ? z1 : z0); G.add(g); leaves.push([g, s ? -1 : 1]); }
  // signs
  busTex ||= [busText(768, 144, '#0c1010', '#ffb52e', 900, '12  CARVER ROW', 1), busText(768, 112, null, '#16181a', 900, 'CITY TRANSIT'), busText(192, 144, '#0c1010', '#ffb52e', 900, '12', 1)].map((t, i) => new THREE.MeshBasicMaterial({ map: t, transparent: i === 1 }));
  const plate = (m, w, h, x, y, z, r) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), busTex[m]); p.position.set(x, y, z); p.rotation.y = r; G.add(p); };
  plate(0, 2.2, .42, 0, 2.66, F + .045, 0); plate(1, 3.2, .4, X + .006, 2.68, -.6, Math.PI / 2); plate(1, 3.2, .4, -X - .006, 2.68, -.6, -Math.PI / 2); plate(2, .56, .4, -X - .008, 2.68, 2.7, -Math.PI / 2); plate(2, .56, .4, .7, 2.69, -F - .015, Math.PI);
  G.traverse(o => { o.matrixAutoUpdate = true; });
  G.userData = { open: 0, roll(d) { for (const a of axles) a.rotation.x += d / .47; }, doors(k) { G.userData.open = k; for (const [g, s] of leaves) g.rotation.y = s * -1.45 * k; } }; return G;
}

/* ---------- sky and light ---------- */
let RR = null, PM = null; export const setRenderer = r => { RR = r; };
function envFrom(scene) { PM ||= new THREE.PMREMGenerator(RR); return PM.fromScene(scene, .015, .1, 500, { size: matchMedia('(pointer:coarse)').matches ? 128 : 256 }); }
const KEYS = [ // hour, sky top, sky low, sun color, sun, ambient, night amount
  [0, '#0a1226', '#252e47', '#8fa8e0', .55, .62, 1], [5, '#1c2c56', '#6a5a7c', '#8fa8e0', .5, .62, 1], [6.5, '#5b86b8', '#f3c39c', '#ffbe8a', 2.2, .7, .35], [8, '#3b86cf', '#e6e0d2', '#ffe3bc', 4.3, .82, 0], [12, '#2a78cf', '#bfdcee', '#fff1d8', 5.2, .92, 0], [16, '#3581cf', '#e0dccf', '#ffe2b6', 4.9, .85, 0], [18, '#4d76b4', '#f2b787', '#ffc08c', 3.7, .8, .22], [19.3, '#2b3a6c', '#b87a86', '#d99a98', 1, .62, .8], [20.5, '#121a35', '#403f5c', '#8fa8e0', .55, .62, 1], [24, '#0a1226', '#252e47', '#8fa8e0', .55, .62, 1]];
const A = new THREE.Color(), Bc = new THREE.Color();
export class Sky {
  constructor(scene, shadowSize = 1024) {
    this.scene = scene; this.u = { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sunC: { value: new THREE.Color() }, sun: { value: new THREE.Vector3(0, 1, 0) }, night: { value: 0 }, cloud: { value: .4 }, t: { value: 0 } };
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 16), new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform vec3 top,low,sunC,sun;uniform float night,cloud,t;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(low,top,pow(smoothstep(0.,.62,y),.75));float s=max(dot(v,normalize(sun)),0.);c+=sunC*(pow(s,420.)*1.6+pow(s,14.)*.22)*(1.-night*.6);
vec2 p=v.xz/(v.y+.16)*1.25+t*.006;float f=fb(p),f2=fb(p+normalize(sun).xz*.16);float k=smoothstep(.78-cloud*.55,1.02-cloud*.34,f+.12)*smoothstep(.015,.16,v.y);float lit=clamp(.62+(f-f2)*3.2,0.,1.);vec3 cc=mix(mix(low,top,.45)*.78,mix(vec3(1.),sunC,.35)*1.12,lit);cc=mix(cc,top*1.5+low*.25,night);c=mix(c,cc,k*.92);c=mix(c,low,(1.-smoothstep(0.,.16,v.y))*.45*(1.-night));
vec2 q=floor(v.xz/(v.y+.25)*90.);c+=step(.9965,h(q))*smoothstep(.55,1.,night)*(1.-k)*smoothstep(.08,.3,v.y)*.8;gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); this.dome.frustumCulled = false; this.dome.renderOrder = -1; scene.add(this.dome); this.es = new THREE.Scene(); this.ed = new THREE.Mesh(this.dome.geometry, this.dome.material); this.eg = new THREE.Mesh(new THREE.CircleGeometry(290, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#777' })); this.eg.position.y = -4; this.es.add(this.ed, this.eg); this.eh = -99;
    this.sun = new THREE.DirectionalLight('#fff', 2.5); this.sun.castShadow = true; const c = this.sun.shadow; c.mapSize.set(shadowSize, shadowSize); c.camera.left = c.camera.bottom = -26; c.camera.right = c.camera.top = 26; c.camera.near = 5; c.camera.far = 190; c.bias = -.0006; c.normalBias = .035; scene.add(this.sun, this.sun.target);
    this.hemi = new THREE.HemisphereLight('#fff', '#8a8a6a', 1); scene.add(this.hemi); scene.fog = new THREE.Fog('#fff', 45, 190);
    const n = 500, a = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = Math.random() * 30 - 15, y = Math.random() * 12, z = Math.random() * 30 - 15; a.set([x, y, z, x + .02, y - .42, z], i * 6); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); this.rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#cfdde6', transparent: true, opacity: .45 })); this.rain.visible = false; this.rain.frustumCulled = false; scene.add(this.rain); this.wet = 0;
  }
  /* the same sky, sun and rain serve every district */
  over(scene) { if (this.scene === scene) return; const f = this.scene.fog; this.scene = scene; scene.add(this.dome, this.sun, this.sun.target, this.hemi, this.rain); scene.fog = f; this.eh = -99; }
  set(h, focus, t, dt) { h = Number.isFinite(h) ? (h % 24 + 24) % 24 : 12;
    let i = 0; while (KEYS[i + 1][0] < h) i++; const a = KEYS[i], b = KEYS[i + 1], k = (h - a[0]) / (b[0] - a[0]), w = this.wet, U = this.u, mix = (j, o) => o.copy(A.set(a[j])).lerp(Bc.set(b[j]), k);
    mix(1, U.top.value); mix(2, U.low.value); mix(3, U.sunC.value); const night = lerp(a[6], b[6], k); U.night.value = night; U.cloud.value = w ? .95 : this.cloudy ? .66 : .3; U.t.value = t;
    if (w) { A.set(night > .5 ? '#2a3348' : '#9aa7ad'); U.top.value.lerp(A, .75); U.low.value.lerp(A, .7); }
    const d = Math.max(0, Math.min(1, (h - 5.8) / 13.4)), ang = d * Math.PI, isN = night > .75; const v = U.sun.value; if (isN) v.set(.45, .75, .35); else v.set(Math.cos(ang) * .9, Math.sin(ang) * .82 + .14, .5); v.normalize();
    this.sun.color.copy(U.sunC.value); this.sun.intensity = lerp(a[4], b[4], k) * (w ? .3 : .92); this.hemi.intensity = lerp(a[5], b[5], k) * lerp(1.15, 2.7, night); glow.t.value = t;
    if (RR && (Math.abs(h - this.eh) > .7 || this.ew !== w)) { this.eh = h; this.ew = w; this.eg.material.color.copy(U.low.value).multiplyScalar(.36).lerp(A.set('#5d6644'), .35).multiplyScalar(1 - night * .72); const old = this.env; this.env = envFrom(this.es); this.scene.environment = this.env.texture; old?.dispose(); } this.scene.environmentIntensity = lerp(1.45, 4, night); this.hemi.color.copy(U.top.value).lerp(A.set('#ffffff'), .55); this.hemi.groundColor.copy(U.low.value).multiplyScalar(.55);
    this.sun.position.copy(focus).addScaledVector(v, 90); this.sun.target.position.copy(focus); this.dome.position.set(focus.x, 0, focus.z); this.scene.fog.color.copy(U.low.value); this.scene.fog.near = w ? 60 : 130; this.scene.fog.far = w ? 260 : 620;
    if (glow.win) glow.win.emissiveIntensity = night * 1.1 + (w ? .3 : 0); if (glow.lamp) glow.lamp.emissiveIntensity = night * 2.4; for (const m of glow.fac || []) m.emissiveIntensity = night * 1.15; this.night = night; if (glow.pool) glow.pool.opacity = night * .5;
    this.rain.visible = !!w && !this.dry; if (w && !this.dry) { this.rain.position.set(focus.x, 0, focus.z); const P = this.rain.geometry.attributes.position, r = P.array; for (let j = 0; j < r.length; j += 6) { let y = r[j + 1] - dt * 15; if (y < 0) y += 12; r[j + 1] = y; r[j + 4] = y - .42; } P.needsUpdate = true; }
  }
}
