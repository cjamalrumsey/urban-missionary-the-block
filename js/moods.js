// What people feel, shown above their heads: a heart for the player's hope, and thought bubbles for everyone.
import * as THREE from 'three';

function heartShape() { const s = new THREE.Shape(); s.moveTo(0, -.5); s.bezierCurveTo(-.14, -.34, -.56, -.1, -.56, .2); s.bezierCurveTo(-.56, .44, -.38, .54, -.24, .54); s.bezierCurveTo(-.12, .54, -.03, .46, 0, .36); s.bezierCurveTo(.03, .46, .12, .54, .24, .54); s.bezierCurveTo(.38, .54, .56, .44, .56, .2); s.bezierCurveTo(.56, -.1, .14, -.34, 0, -.5); return s; }
const LOW = new THREE.Color('#e0281c'), MID = new THREE.Color('#ff9d00'), HIGH = new THREE.Color('#12a83c'), C = new THREE.Color();
export function makeHeart() {
  const g = new THREE.ExtrudeGeometry(heartShape(), { depth: .16, bevelEnabled: true, bevelThickness: .1, bevelSize: .07, bevelSegments: 4, curveSegments: 10 }); g.translate(0, 0, -.08); g.scale(.2, .2, .2);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ roughness: .3, metalness: 0, emissiveIntensity: .35, envMapIntensity: .35 })); m.castShadow = false; m.frustumCulled = false;
  m.userData.step = (p, scene, hope, t, cam) => { if (m.parent !== scene) scene.add(m); const y = p.root.position.y + p.height + .3 - (p.pose === 'sit' ? .42 : 0); m.position.set(p.root.position.x, y + Math.sin(t * 2.2) * .025, p.root.position.z); m.rotation.y = Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z) + Math.sin(t * 1.3) * .55; const k = Math.max(0, Math.min(1, hope / 100)); C.copy(k < .5 ? LOW : MID).lerp(k < .5 ? MID : HIGH, k < .5 ? k * 2 : k * 2 - 1); m.material.color.lerp(C, m.userData.on ? .06 : 1); m.userData.on = 1; m.material.emissive.copy(m.material.color); const beat = 1 + Math.pow(Math.max(0, Math.sin(t * (k < .3 ? 5.4 : 3.4))), 8) * .12; m.scale.setScalar(beat * Math.min(1, cam.position.distanceTo(m.position) / 5)); m.visible = p.root.visible && cam.position.distanceToSquared(m.position) > 5.5; }; return m;
}
const tex = {};
function bubble(icon) { // white cloud, two small puffs, one picture
  if (tex[icon]) return tex[icon]; const c = document.createElement('canvas'); c.width = 192; c.height = 208; const x = c.getContext('2d'); x.shadowColor = 'rgba(20,33,28,.35)'; x.shadowBlur = 9; x.shadowOffsetY = 4; x.fillStyle = '#fff';
  const blob = () => { x.beginPath(); for (const [a, b, r] of [[96, 78, 54], [54, 82, 36], [138, 82, 36], [72, 50, 34], [120, 48, 36], [74, 108, 32], [120, 108, 32]]) { x.moveTo(a + r, b); x.arc(a, b, r, 0, 7); } x.fill(); }; blob(); x.shadowBlur = 5; x.shadowOffsetY = 2; x.beginPath(); x.arc(88, 162, 13, 0, 7); x.fill(); x.beginPath(); x.arc(98, 189, 7.5, 0, 7); x.fill(); x.shadowColor = 'transparent'; blob();
  x.font = '76px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#14211c'; x.fillText(icon, 96, 84); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return tex[icon] = new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, fog: false });
}
const live = [];
export function think(p, icon, secs = 4) { if (p.thought) return; const s = new THREE.Sprite(bubble(icon)); s.center.set(.5, .06); s.renderOrder = 5; s.scale.setScalar(.001); live.push(p.thought = { s, p, t: 0, secs }); }
export function stepThoughts(dt, scene, cam) {
  for (let i = live.length; i--;) { const h = live[i], p = h.p; h.t += dt; const a = Math.min(1, h.t * 5) * Math.min(1, Math.max(0, (h.secs - h.t) * 5)), d = cam.position.distanceTo(p.root.position); if (h.t > h.secs || !p.root.parent) { h.s.removeFromParent(); p.thought = null; live.splice(i, 1); continue; }
    if (h.s.parent !== p.root.parent) p.root.parent.add(h.s); const k = Math.max(.34, Math.min(1.5, d < 6 ? d * .11 : d * .05 + .36)) * (.6 + .4 * a) * (a > .01 ? 1 : .01); h.s.visible = p.root.visible && d > 2.2 && a > .02; h.s.scale.set(k * .92, k, 1); h.s.position.set(p.root.position.x + .1, p.root.position.y + p.height + (p.pose === 'sit' ? -.3 : .1) + (p.heart ? .34 : 0), p.root.position.z); }
}
export const clearThoughts = () => { for (const h of live) { h.s.removeFromParent(); h.p.thought = null; } live.length = 0; };
