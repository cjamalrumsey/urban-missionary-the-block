// Keeps the picture moving while new things arrive. Big jobs wait their turn, one per frame, and nobody is shown until the graphics chip already knows how to draw them.
export const gpu = { R: null, cam: null, scene: null, film: null, on: false };
const beat = f => { let hit = 0; const go = () => { if (!hit) { hit = 1; f(); } }; requestAnimationFrame(go); setTimeout(go, 60); };
/* one big job per frame */
const line = []; let busy = false; const pump = () => { const f = line.shift(); if (!f) { busy = false; return; } f(); beat(pump); };
export const lane = mine => gpu.on ? new Promise(r => { mine ? line.unshift(r) : line.push(r); /* you go ahead of the neighbors */ if (!busy) { busy = true; beat(pump); } }) : Promise.resolve();
/* introduce something to the graphics chip: its shaders are built in the background, then its pictures go over one at a time */
const known = new WeakSet(), hall = []; let open = false;
export function meet(make, mine) { return gpu.on ? new Promise(r => { const q = [make, mine, r]; mine ? hall.unshift(q) : hall.push(q); door(); }) : Promise.resolve(); }
async function door() { if (open) return; open = true; for (let q; (q = hall.shift());) { try { await greet(q[0], q[1]); } catch { } q[2](); } open = false; }
async function greet(make, mine) {
  await lane(mine); const { R, cam, scene, film } = gpu, o = make(); if (!o) return; const was = R.getRenderTarget(); let M; try { R.setRenderTarget(film.rt); M = R.compile(o, cam, scene); } finally { R.setRenderTarget(was); }
  const end = performance.now() + 4000, L = [...M], ok = m => { const p = R.properties.get(m).currentProgram; return !p || p.isReady(); }; while (L.length && performance.now() < end) { while (L.length && ok(L[L.length - 1])) L.pop(); if (L.length) await new Promise(r => setTimeout(r, 12)); }
  for (const p of new Set([...M].map(m => R.properties.get(m).currentProgram))) if (p && !known.has(p)) { known.add(p); await lane(mine); try { p.getUniforms(); } catch { } }
  const T = new Set(); for (const m of M) for (const t of [m.map, m.normalMap, m.alphaMap, m.roughnessMap, ...Object.values(m.userData?.u || {}).map(u => u?.value)]) if (t?.isTexture && t.image && !known.has(t)) { known.add(t); T.add(t); } for (const t of T) { await lane(mine); if (t.image) R.initTexture(t); } o.userData?.done?.();
}
