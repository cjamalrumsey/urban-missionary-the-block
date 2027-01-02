// What people wear: shirt, pants and shoe colors, prints on the shirt, and things for the head, face, neck and back. Any mix goes together.
import * as THREE from 'three';
import { S } from './state.js';
import { wholeLook, paintLook } from './body.js';

/* [name, what opens it (none = open from the start), how to get it] */
export const WEAR = {
  print: { name: 'Shirt print', L: { none: ['Plain'], um: ['UM'], cross: ['Cross'], bulb: ['Light bulb'], stripe: ['Stripes'], split: ['Two-tone'], block: ['Blocks'], shield: ['UMU shield', s => s.xp >= 900, 'Reach Good Neighbor, level 5'] } },
  hat: { name: 'Hat', tint: 'hatc', L: { none: ['None'], beanie: ['Beanie'], cap: ['Cap'], back: ['Cap, backward'], bucket: ['Bucket hat'], durag: ['Durag'], band: ['Headband'], phones: ['Headphones', s => s.best?.beat >= 70, 'Score 70 in the beat game at The Booth'], hard: ['Hard hat', s => s.done?.m5, 'Finish chapter 5'] } },
  eyes: { name: 'Glasses', L: { none: ['None'], glasses: ['Round'], square: ['Square'], shades: ['Shades'] } },
  neck: { name: 'Neck', L: { none: ['None'], chain: ['Chain'], cross: ['Cross chain'], scarf: ['Scarf'], badge: ['Redfield badge', s => s.flags?.cleared, 'Get cleared in chapter 8'] } },
  bag: { name: 'Bag', tint: 'bagc', L: { none: ['None'], backpack: ['Backpack'], sling: ['Sling bag'], guitar: ['Guitar case'], ball: ['Ball bag', s => s.best?.hoops >= 7, 'Hit 7 of 10 at the hoop'] } }
};
export const COLORS = ['', '#f5c400', '#e8e4d8', '#8b8f94', '#1c1d20', '#1f5f9c', '#4aa3c7', '#a3271f', '#2f7a4a', '#6a4a8c', '#d9782d', '#c95a8a'];
export const PANTS = ['', '#1c1d20', '#3a4a63', '#5b6168', '#b9a47c', '#5a4632', '#4b5a37', '#e8e4d8']; export const SHOES = ['', '#f2f0ea', '#1a1a1c', '#a3271f', '#f5c400', '#1f5f9c', '#a5703c'];
export const GEARC = ['#24262b', '#f5c400', '#e8e4d8', '#a3271f', '#1f5f9c', '#2f7a4a', '#d9782d', '#6a4a8c'];
export const BUILD = [['Slim', .93], ['Regular', 1], ['Broad', 1.08]], VOICE = [['Deep', -2], ['Low', -1], ['Even', 0], ['Bright', 1], ['High', 2]];
export const opened = (slot, k) => { const w = WEAR[slot].L[k]; return !!w && (!w[1] || !!w[1](S)); };
/* a look from any version of the game, made whole */
export function tidy(l = {}) {
  const L = { av: 'marcus', f: 0, h: 1.78, color: '', pants: '', shoes: '', print: 'none', hat: 'none', hatc: GEARC[0], eyes: 'none', neck: 'none', bag: 'none', bagc: GEARC[0], build: 1, voice: 0, ...l }; const x = l.extra; if (x && x !== 'none' && !l.hat) { if (x === 'cap' || x === 'beanie') L.hat = x; if (x === 'glasses') L.eyes = x; if (x === 'backpack') L.bag = x; } delete L.extra;
  for (const k in WEAR) if (!WEAR[k].L[L[k]]) L[k] = 'none'; for (const k of ['color', 'pants', 'shoes', 'hatc', 'bagc']) if (!/^(#[0-9a-f]{6})?$/i.test(L[k])) L[k] = ''; L.hatc ||= GEARC[0]; L.bagc ||= GEARC[0]; L.h = Math.max(1.5, Math.min(2, +L.h || 1.78)); if (!BUILD[L.build]) L.build = 1; L.voice = Math.max(-2, Math.min(2, +L.voice || 0)); return wholeLook(L);
}

const M = (c, r = .8, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const part = (g, c, x = 0, y = 0, z = 0, r, me) => { const m = new THREE.Mesh(g, typeof c === 'string' ? M(c, r, me) : c); m.position.set(x, y, z); m.castShadow = true; return m; };
const box = (a, b, c) => new THREE.BoxGeometry(a, b, c), cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 16), ring = (r, t, a = Math.PI * 2, s = 30) => a > 6.5 ? new THREE.TorusGeometry(r, t, 7, s) : new THREE.TorusGeometry(r, t, 8, s, a);
const dark = c => '#' + new THREE.Color(c).multiplyScalar(.62).getHexString(), GOLD = () => M('#e9b93a', .28, .9);
let pt; const patch = () => { if (pt) return pt; const c = document.createElement('canvas'); c.width = 128; c.height = 106; const x = c.getContext('2d'); x.fillStyle = '#f5d235'; x.fillRect(0, 0, 128, 106); x.fillStyle = '#141413'; x.font = 'italic 900 62px "Archivo Black",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('UM', 62, 56); pt = new THREE.CanvasTexture(c); pt.colorSpace = THREE.SRGBColorSpace; return pt; };

/* ---------- made to measure ----------
   Heads and shoulders differ from person to person, so each model is measured once: how wide the head is where a hat sits, and where the chest, back and shoulders are. */
function measure(m) {
  if (m.fit) return m.fit; const P = m.g.attributes.position, I = m.g.index, H = m.inv[6].clone().invert().elements, K = m.inv[4].clone().invert().elements, pts = []; let top = -9, xw = 0, zf = -9, zb = 9, sh = -9; const did = new Set();
  m.g.groups.forEach((q, i) => { const n = m.mats[i]?.name; if (n !== 'head' && n !== 'body') return; for (let k = q.start; k < q.start + q.count; k++) { const v = I.getX(k); if (did.has(v)) continue; did.add(v); const x = P.getX(v), y = P.getY(v), z = P.getZ(v); if (n === 'head') { const Y = y - H[13]; top = Math.max(top, Y); if (Y > .1 && Y < .15) { xw = Math.max(xw, Math.abs(x)); zf = Math.max(zf, z - H[14]); zb = Math.min(zb, z - H[14]); } } const a = Math.abs(x), Y = y - K[13]; if (a < .26 && Y > -.3 && Y < .28) { pts.push(a, Y, z - K[14]); if (n === 'body' && a > .085 && a < .125) sh = Math.max(sh, Y); } } });
  zb = Math.max(zb, zf - .235); const memo = {};
  /* the skin or cloth surface at a spot on the chest (front) or the back */
  const at = (x, y, back) => { const k = `${x.toFixed(2)},${y.toFixed(2)},${back ? 1 : 0}`; if (k in memo) return memo[k]; let r = .03, z = null; while (z === null && r < .2) { for (let i = 0; i < pts.length; i += 3) if ((back ? pts[i + 2] < -.02 : pts[i + 2] > .02) && Math.abs(pts[i] - Math.abs(x)) < r && Math.abs(pts[i + 1] - y) < r) z = z === null ? pts[i + 2] : back ? Math.min(z, pts[i + 2]) : Math.max(z, pts[i + 2]); r += .02; } return memo[k] = z ?? 0; };
  return m.fit = { top, rx: xw + .011, rz: (zf - zb) / 2 + .009, cz: (zf + zb) / 2, zf, sh: Math.min(sh, .235), at };
}
const tube = (pts, r, c, closed) => part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), closed, 'centripetal'), pts.length * 5, r, 7, closed), c, 0, 0, 0, .9);
/* backpack straps: up the back, over the shoulder, down the chest and under the arm */
const strap = (F, s, c, r = .012) => { const x = s * .1, y = F.sh, out = v => Math.max(F.at(.1, v), F.at(.1, v - .03), F.at(.1, v + .03), F.at(.07, v), F.at(.13, v)) + .016; return tube([[x, -.12, F.at(.1, -.12, 1) - .004], [x, y - .07, F.at(.1, y - .07, 1) - .008], [x, y + .006, -.012], [x, y - .04, out(y - .04)], [x, y - .11, out(y - .11)], [s * .115, y - .2, out(y - .2)], [s * .16, y - .28, .02], [s * .12, -.13, F.at(.1, -.12, 1) + .01]], r, c, true); };
/* a chain that lies on whatever they're wearing */
const loop = (F, low, r, c) => { const f = (x, y) => [x, y, F.at(x, y) + r + .003]; return tube([f(0, low), f(.03, low + .035), f(.052, Math.max(low + .08, F.sh - .07)), [.07, F.sh + .005, .012], [.045, F.sh + .035, -.05], [0, F.sh + .04, -.068], [-.045, F.sh + .035, -.05], [-.07, F.sh + .005, .012], f(-.052, Math.max(low + .08, F.sh - .07)), f(-.03, low + .035)], r, c, true); };
const hatOn = (g, F, y = .122) => { const o = new THREE.Group(); o.add(g); o.scale.set(F.rx / .1104, (F.top + .012 - y) / .1, F.rz / .132); return [6, o, 0, y, F.cz]; };

/* each thing says which bone carries it (6 head, 4 upper back and chest), and where it sits from there. Hats are drawn at one size and scaled to the head */
const knit = c => { const m = M(c, 1); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vK;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vK;').replace('#include <map_fragment>', '#include <map_fragment>\n{float a=atan(vK.x,vK.z)*22.;diffuseColor.rgb*=.8+.2*smoothstep(-.6,.6,sin(a))-.05*sin(vK.y*620.);}'); }; m.customProgramCacheKey = () => 'knit'; return m; };
const lathe = (L, m) => { const q = part(new THREE.LatheGeometry(L.map(p => new THREE.Vector2(p[0], p[1])), 40), m); q.material.side = THREE.DoubleSide; q.scale.set(.92, 1, 1.1); return q; };
const GEAR = {
  cap(c, F) { const g = new THREE.Group(), d = lathe([[.12, -.012], [.121, .02], [.115, .055], [.097, .083], [.06, .1], [0, .106]], M(c, .9)), b = part(new THREE.CylinderGeometry(.1, .103, .008, 26, 1, false, -Math.PI / 2, Math.PI), dark(c), 0, -.004, .1, .85), l = part(new THREE.PlaneGeometry(.052, .043), new THREE.MeshStandardMaterial({ map: patch(), roughness: .8 }), 0, .042, .133); b.scale.set(.86, 1, 1.05); b.rotation.x = .14; l.rotation.x = -.24; g.add(d, b, l, part(new THREE.SphereGeometry(.008, 8, 6), dark(c), 0, .106, 0)); g.rotation.x = -.08; return hatOn(g, F); },
  back(c, F) { const g = new THREE.Group(), d = lathe([[.12, -.012], [.121, .02], [.115, .055], [.097, .083], [.06, .1], [0, .106]], M(c, .9)), b = part(new THREE.CylinderGeometry(.1, .103, .008, 26, 1, false, Math.PI / 2, Math.PI), dark(c), 0, -.012, -.1, .85); b.scale.set(.86, 1, 1); b.rotation.x = -.34; g.add(d, b, part(box(.07, .014, .006), dark(c), 0, .006, .133)); g.rotation.x = -.08; return hatOn(g, F); },
  beanie(c, F) { const g = new THREE.Group(), m = knit(c), d = lathe([[.119, .01], [.121, .04], [.117, .075], [.1, .106], [.066, .128], [.026, .137], [0, .138]], m), b = lathe([[.119, -.03], [.127, -.027], [.129, 0], [.127, .02], [.119, .023]], knit(dark(c))); g.add(d, b, part(box(.046, .026, .005), '#f5d235', 0, -.003, .142, .9)); g.rotation.x = -.15; const r = hatOn(g, F, .124); r[1].scale.y = Math.max(.86, (F.top + .03 - .124) / .13); return r; },
  bucket(c, F) { const g = new THREE.Group(), m = M(c, .96); g.add(lathe([[.172, -.036], [.125, .006], [.12, .012], [.112, .085], [.102, .1], [0, .103]], m), lathe([[.1215, .006], [.12, .022]], M(dark(c), .9))); g.rotation.x = -.06; return hatOn(g, F, .126); },
  durag(c, F) { const g = new THREE.Group(), m = M(c, .42), d = lathe([[.113, -.05], [.116, -.02], [.117, .02], [.111, .056], [.092, .084], [.055, .101], [0, .106]], m), b = lathe([[.1175, -.012], [.12, -.004], [.1185, .006]], M(dark(c), .5)); d.rotation.x = -.18; b.rotation.x = .06; g.add(d, b); for (const s of [-1, 1]) { const t = part(box(.024, .17, .005), M(c, .45), s * .017, -.115, -.122); t.rotation.set(.1, 0, s * .1); g.add(t); } g.rotation.x = -.1; return hatOn(g, F, .124); },
  band(c, F) { const g = new THREE.Group(), b = lathe([[.119, -.018], [.123, -.008], [.123, .01], [.118, .02]], M(c, 1)); g.add(b); g.rotation.x = -.16; const r = hatOn(g, F, .128); r[1].scale.x *= .95; r[1].scale.z *= .97; r[1].scale.y = 1; return r; },
  phones(c, F) { const g = new THREE.Group(), X = F.rx + .012, b = part(ring(1, .07, Math.PI), dark(c), 0, 0, 0, .5); b.scale.set(X, F.top + .016 - .085, .09); g.add(b); for (const s of [-1, 1]) { const e = part(new THREE.CylinderGeometry(.034, .036, .03, 24), c, s * X, -.018, 0, .5), k = part(new THREE.CylinderGeometry(.02, .02, .034, 18), '#f5d235', s * (X + .002), -.018, 0, .4); e.rotation.z = k.rotation.z = Math.PI / 2; g.add(e, k); } return [6, g, 0, .085, F.cz - .01]; },
  hard(c, F) { const g = new THREE.Group(), y = () => M('#f5c400', .35), d = lathe([[.126, -.004], [.126, .03], [.114, .068], [.084, .096], [.04, .11], [0, .113]], y()), b = lathe([[.126, -.006], [.15, -.012], [.152, -.006], [.126, .002]], y()), r = part(ring(.112, .009, Math.PI), y()); r.rotation.y = Math.PI / 2; r.scale.set(1.1, 1, 1); g.add(d, b, r); g.rotation.x = -.08; return hatOn(g, F); },
  glasses(c, F) { const g = new THREE.Group(); for (const s of [-1, 1]) g.add(part(ring(.024, .0035, 7, 20), '#111', s * .032), part(box(.004, .005, .1), '#111', s * .06, .004, -.05)); g.add(part(box(.016, .004, .004), '#111')); return [6, g, 0, .068, F.zf + .006]; },
  square(c, F) { const g = new THREE.Group(); for (const s of [-1, 1]) { for (const [w, h, x, y] of [[.054, .008, 0, .017], [.054, .006, 0, -.017], [.007, .04, .024, 0], [.007, .04, -.024, 0]]) g.add(part(box(w, h, .005), '#1b1512', s * .032 + x, y, 0)); g.add(part(box(.004, .006, .1), '#1b1512', s * .06, .008, -.05)); } g.add(part(box(.014, .005, .005), '#1b1512', 0, .008, 0)); return [6, g, 0, .068, F.zf + .007]; },
  shades(c, F) { const g = new THREE.Group(), L = M('#0b0c0f', .12, .3); for (const s of [-1, 1]) { const q = part(new THREE.SphereGeometry(.029, 18, 12), L, s * .032, -.001, -.004); q.scale.set(1, .74, .22); q.rotation.y = s * .16; g.add(q, part(box(.004, .008, .1), '#0b0c0f', s * .061, .006, -.05)); } g.add(part(box(.02, .006, .006), '#0b0c0f', 0, .008, 0)); return [6, g, 0, .068, F.zf + .007]; },
  chain(c, F) { const g = new THREE.Group(); g.add(loop(F, .035, .0055, GOLD())); return [4, g, 0, 0, 0]; },
  cross(c, F) { const g = new THREE.Group(), m = GOLD(), z = F.at(0, 0) + .012; g.add(loop(F, .03, .0028, m), part(box(.009, .056, .007), m, 0, 0, z), part(box(.034, .009, .007), m, 0, .01, z)); return [4, g, 0, 0, 0]; },
  scarf(c, F) { const g = new THREE.Group(), k = knit('#a3271f'), r = part(ring(.07, .03, 6.3, 30), k, 0, F.sh + .012, .006); r.rotation.x = 1.4; r.scale.set(1.04, 1.12, .95); const z = F.at(.04, .04) + .014, t = part(box(.06, .2, .018), M('#a3271f', 1), .036, .035, z); t.rotation.set(-.06, 0, .06); const e = part(box(.061, .018, .019), '#f5d235', .042, -.045, z + .005); e.rotation.copy(t.rotation); g.add(r, t, e); return [4, g, 0, 0, 0]; },
  badge(c, F) { const g = new THREE.Group(), z = F.at(0, -.06) + .012; g.add(loop(F, -.03, .004, '#1f5f9c'), part(box(.058, .08, .004), '#f4f1e6', 0, -.075, z), part(box(.058, .018, .005), '#1f5f9c', 0, -.045, z), part(box(.024, .028, .005), '#8b8f94', -.012, -.078, z + .001)); return [4, g, 0, 0, 0]; },
  backpack(c, F) { const g = new THREE.Group(), k = new THREE.Group(), z = F.at(.05, 0, 1) - .05, m = part(cap(.13, .17), c, 0, 0, 0, .9), q1 = part(cap(.085, .04), dark(c), 0, -.085, -.04, .9); m.scale.set(1.02, .95, .5); q1.scale.set(1.15, .8, .55); k.add(m, q1, part(box(.15, .012, .012), '#f5d235', 0, -.035, -.083), part(ring(.03, .007, 7, 14), dark(c), 0, .215, .01)); k.position.set(0, .02, z); g.add(k, strap(F, 1, dark(c)), strap(F, -1, dark(c))); return [4, g, 0, 0, 0]; },
  sling(c, F) { const g = new THREE.Group(), f = (x, y) => [x, y, F.at(x, y) + .009], b = (x, y) => [x, y, F.at(x, y, 1) - .009], z = F.at(.02, .02) + .034; g.add(tube([[.105, F.sh + .008, -.01], f(.09, F.sh - .06), f(.03, .05), f(-.05, -.04), f(-.12, -.13), [-.175, -.19, .015], b(-.12, -.13), b(-.04, -.03), b(.04, .07), b(.09, F.sh - .06)], .011, dark(c), true)); const k = new THREE.Group(), q = part(cap(.05, .11), c, 0, 0, 0, .85); q.scale.set(1, 1, .55); k.add(q, part(box(.008, .09, .008), '#f5d235', 0, 0, .029)); k.position.set(.01, .01, z); k.rotation.z = -.78; g.add(k); return [4, g, 0, 0, 0]; },
  guitar(c, F) { const g = new THREE.Group(), k = new THREE.Group(); for (const [r, l, y] of [[.13, .06, -.17], [.095, .06, .04], [.042, .42, .33]]) { const q = part(cap(r, l), c, 0, y, 0, .7); q.scale.z = .5; k.add(q); } k.add(part(box(.03, .014, .02), '#f5d235', .1, -.1, -.02)); k.rotation.z = -.28; k.position.set(0, .03, F.at(.05, 0, 1) - .062); g.add(k, strap(F, 1, dark(c), .01), strap(F, -1, dark(c), .01)); return [4, g, 0, 0, 0]; },
  ball(c, F) { const g = new THREE.Group(), k = new THREE.Group(), n = part(new THREE.SphereGeometry(.127, 12, 9), new THREE.MeshBasicMaterial({ color: dark(c), wireframe: true })); n.castShadow = false; k.add(part(new THREE.SphereGeometry(.12, 20, 16), '#d8692a', 0, 0, 0, .85), n); for (const r of [0, 1.57]) { const t = part(ring(.121, .004, 7, 26), '#1c1c1c'); t.rotation.y = r; k.add(t); } k.position.set(0, -.06, F.at(.05, -.06, 1) - .1); g.add(k, strap(F, 1, c, .007), strap(F, -1, c, .007)); return [4, g, 0, 0, 0]; }
};

/* prints are drawn once, side by side, and laid on the front of the shirt by the shader */
let sheet; const PRINTS = ['um', 'cross', 'bulb', 'shield'];
function prints() {
  if (sheet) return sheet; const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = x.lineCap = 'round'; const at = (i, f) => { x.save(); x.translate(i * 256 + 128, 128); f(); x.restore(); };
  at(0, () => { x.fillStyle = '#141413'; x.beginPath(); x.roundRect(-104, -62, 208, 124, 14); x.fill(); x.fillStyle = '#f5d235'; x.font = 'italic 900 104px "Archivo Black",Impact,sans-serif'; x.fillText('UM', -4, 6); });
  at(1, () => { x.fillStyle = '#f5d235'; x.fillRect(-14, -96, 28, 190); x.fillRect(-62, -48, 124, 28); });
  at(2, () => { x.strokeStyle = x.fillStyle = '#f5d235'; x.lineWidth = 13; x.beginPath(); x.arc(0, -18, 50, .72, Math.PI - .72, true); x.lineTo(-24, 48); x.lineTo(24, 48); x.closePath(); x.stroke(); x.fillRect(-24, 60, 48, 11); x.fillRect(-16, 78, 32, 10); for (let i = 0; i < 5; i++) { const a = -Math.PI + i * Math.PI / 4; x.beginPath(); x.moveTo(Math.cos(a) * 76, -18 + Math.sin(a) * 76); x.lineTo(Math.cos(a) * 98, -18 + Math.sin(a) * 98); x.stroke(); } });
  sheet = new THREE.CanvasTexture(c); sheet.colorSpace = THREE.SRGBColorSpace; const im = new Image(); im.onload = () => { x.drawImage(im, 3 * 256 + 28, 20, 200, 200 * im.height / im.width); sheet.needsUpdate = true; }; im.src = 'assets/umu-crest.webp'; return sheet;
}
const NAMES = Object.keys(WEAR.print.L);
/* colors and prints: the body keeps its own folds and shading, and skin is left alone */
function own(p) {
  if (p.own) return; p.own = 1; const mk = v => ({ value: v }), u = p.cloth = { uTop: mk(new THREE.Color('#fff')), uLeg: mk(new THREE.Color('#fff')), uShoe: mk(new THREE.Color('#fff')), uTwo: mk(new THREE.Color('#fff')), uOn: mk(new THREE.Vector3()), uPr: mk(-1), uPat: mk(0), uSheet: mk(prints()), uAt: mk(new THREE.Vector2(p.m.eye - .37, p.m.hip + .02)) };
  p.mesh.material = p.mesh.material.map(m => { if (m.name !== 'body') return m; const c = m.clone(); c.name = 'body'; const old = m.onBeforeCompile; c.onBeforeCompile = (s, r) => {
    old(s, r); Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBp;varying float vBz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBp=position;vBz=normal.z;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBp;varying float vBz;uniform vec3 uTop,uLeg,uShoe,uTwo,uOn;uniform vec2 uAt;uniform float uPr,uPat;uniform sampler2D uSheet;').replace('#include <map_fragment>', `#include <map_fragment>
{vec3 q=diffuseColor.rgb;float mx=max(q.r,max(q.g,q.b)),sat=(q.r-q.b)/max(mx,.02);float skin=smoothstep(.34,.5,sat)*step(q.b,q.g+.01)*step(q.g,q.r)*step(.1,(q.g-q.b)/max(q.r-q.b,.001));float l=dot(q,vec3(.3,.6,.1)),lit=.35+l*1.5,w=uAt.y;
float top=smoothstep(w-.015,w+.02,vBp.y),shoe=1.-smoothstep(.085,.1,vBp.y),leg=(1.-top)*(1.-shoe);
vec3 c=mix(q,uTop*lit,uOn.x*top*(1.-skin)*.92);
if(uPat>.5&&vBp.y>w){float k=uPat<1.5?step(.5,fract(vBp.y*11.)):uPat<2.5?step(uAt.x+.03,vBp.y):step(.5,abs(step(.5,fract(vBp.x*7.))-step(.5,fract(vBp.y*7.))));c=mix(c,uTwo*lit,k*(1.-skin)*.92);}
c=mix(c,uLeg*lit,uOn.y*leg*(1.-skin)*.92);c=mix(c,uShoe*lit,uOn.z*shoe*.92);
if(uPr>-.5&&vBz>.12){vec2 t=(vec2(vBp.x,vBp.y)-vec2(0.,uAt.x))/.19+.5;if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){vec4 d=texture2D(uSheet,vec2((uPr+t.x)*.25,t.y));c=mix(c,d.rgb*(.62+min(l,.5)*.7),d.a*.96);}}
diffuseColor.rgb=c;}`);
  }; c.customProgramCacheKey = () => 'dressed2'; return c; });
}
export function dress(p, look) {
  if (!p.bones) return; const L = look; if (p.own === 2) { paintLook(p.m, L, prints()); return gearUp(p, L); } own(p); const u = p.cloth, set = (k, i, v) => { u.uOn.value.setComponent(i, v ? 1 : 0); if (v) u[k].value.set(v); }; set('uTop', 0, L.color); set('uLeg', 1, L.pants); set('uShoe', 2, L.shoes); const pr = L.print || 'none'; u.uPr.value = PRINTS.indexOf(pr); u.uPat.value = { stripe: 1, split: 2, block: 3 }[pr] || 0; { const c = new THREE.Color(L.color || '#8b8f94'), k = c.r * .3 + c.g * .6 + c.b * .1; u.uTwo.value.set(k > .3 ? '#1c1d20' : '#f1ede2'); }
  gearUp(p, L);
}
function gearUp(p, L) {
  for (const g of p.gear || []) { g.removeFromParent(); g.traverse(o => { o.geometry?.dispose(); if (o.material && !o.material.map) o.material.dispose(); }); } p.gear = [];
  for (const [k, c] of [[L.hat, L.hatc], [L.eyes], [L.neck], [L.bag, L.bagc]]) { const f = k && k !== 'none' && GEAR[k]; if (!f) continue; const [i, g, x, y, z] = f(c || GEARC[0], measure(p.m)), iq = new THREE.Quaternion().setFromRotationMatrix(p.m.inv[i]), holder = new THREE.Group(); holder.quaternion.copy(iq); holder.position.set(x, y, z).applyQuaternion(iq); holder.add(g); p.bones[i].add(holder); p.gear.push(holder); }
  if (L.build !== undefined && p.mesh.isMesh) { const b = (BUILD[L.build] || BUILD[1])[1], k = p.k; p.mesh.scale.set(k * b, k, k * b); }
}
