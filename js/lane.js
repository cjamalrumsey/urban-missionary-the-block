// Keeps the picture moving while new things arrive. Big jobs wait their turn, one per frame, and nobody is shown until the graphics chip already knows how to draw them.
export const gpu = { R: null, cam: null, scene: null, film: null, on: false };
const beat = f => { let hit = 0; const go = () => { if (!hit) { hit = 1; f(); } }; requestAnimationFrame(go); setTimeout(go, 60); };
/* one big job per frame */
const line = []; let busy = false; const pump = () => { const f = line.shift(); if (!f) { busy = false; return; } f(); beat(pump); };
export const lane = () => gpu.on ? new Promise(r => { line.push(r); if (!busy) { busy = true; beat(pump); } }) : Promise.resolve();
/* introduce something to the graphics chip: its shaders are built in the background, then its pictures go over one at a time */
const known = new WeakSet(); let last = Promise.resolve();
export function meet(make) { if (!gpu.on) return Promise.resolve(); return last = last.then(() => greet(make)).catch(() => 0); }
async function greet(make) {
  await lane(); const { R, cam, scene, film } = gpu, o = make(); if (!o) return; const was = R.getRenderTarget(); let M; try { R.setRenderTarget(film.rt); M = R.compile(o, cam, scene); } finally { R.setRenderTarget(was); }
  const end = performance.now() + 4000, L = [...M], ok = m => { const p = R.properties.get(m).currentProgram; return !p || p.isReady(); }; while (L.length && performance.now() < end) { while (L.length && ok(L[L.length - 1])) L.pop(); if (L.length) await new Promise(r => setTimeout(r, 12)); }
  for (const p of new Set([...M].map(m => R.properties.get(m).currentProgram))) if (p && !known.has(p)) { known.add(p); await lane(); try { p.getUniforms(); } catch { } }
  const T = new Set(); for (const m of M) for (const t of [m.map, m.normalMap, m.alphaMap, m.roughnessMap, ...Object.values(m.userData?.u || {}).map(u => u?.value)]) if (t?.isTexture && t.image && !known.has(t)) { known.add(t); T.add(t); } for (const t of T) { await lane(); if (t.image) R.initTexture(t); } o.userData?.done?.();
}
