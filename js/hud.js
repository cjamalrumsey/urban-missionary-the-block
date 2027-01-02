// The small map in the corner: the street around you, who's near, and where you're headed. The ring around it is your eight needs.
import { S, mood } from './state.js';
import { NEEDS, CAST } from './data.js';
import { blds, PLACE, solids } from './town.js';
import { G } from './game.js';
import { actors } from './actors.js';
import { car } from './ride.js';

const K = 4, X0 = -96, Z0 = -66, W = 192, D = 122; let base = null, c = null, x = null, t = 0, last = '';
const PIN = { home: '🏠', store: '🛒', barber: '💈', church: '⛪', booth: '🎧', commons: '🍲', bridge: '🛏️', park: '🌳', court: '🏀', garden: '🌱', school: '📚', bus: '🚌', camp: '⛺', under: '⛺', odessa: '🪴' };
/* the street, drawn once from the same walls you bump into */
function draw() {
  base = document.createElement('canvas'); base.width = W * K; base.height = D * K; const g = base.getContext('2d'), r = (x0, z0, x1, z1, col) => { g.fillStyle = col; g.fillRect((x0 - X0) * K, (z0 - Z0) * K, (x1 - x0) * K, (z1 - z0) * K); };
  r(X0, Z0, X0 + W, Z0 + D, '#26272a'); r(-72, 7.5, -7, 46, '#2f3a2b'); r(7, 24, 74, 46, '#2f3a2b'); r(-72, -60, -7, -30, '#2c3529'); r(X0, -7.5, X0 + W, 7.5, '#5c5d60'); r(-7, Z0, 7, Z0 + D, '#5c5d60'); r(X0, -4, X0 + W, 4, '#121214'); r(-4, Z0, 4, Z0 + D, '#121214'); r(-74, -30, 74, -26, '#161618'); r(X0, -52, X0 + W, -38, '#1b1b1e');
  g.setLineDash([K * 1.7, K * 1.5]); g.strokeStyle = '#f5d235aa'; g.lineWidth = 1.5; for (const [a, b, e, f] of [[X0, 0, -8, 0], [8, 0, X0 + W, 0], [0, Z0, 0, -8], [0, 8, 0, Z0 + D]]) { g.beginPath(); g.moveTo((a - X0) * K, (b - Z0) * K); g.lineTo((e - X0) * K, (f - Z0) * K); g.stroke(); } g.setLineDash([]);
  for (const [a, b, e, f] of solids) if (e - a > 2.5 && f - b > 2.5 && a < 90) r(a, b, e, f, '#77787b'); r(-35, 13.3, -9, 28.8, '#36566a'); for (const k in blds) { const b = blds[k]; if (b.x0 === undefined || b.outdoor || b.x0 > 200) continue; r(b.x0, b.z0, b.x1, b.z1, '#e9e4d6'); r(b.x0 + .7, b.z0 + .7, b.x1 - .7, b.z1 - .7, '#bdb8ab'); }
}
const col = v => v > 60 ? '#f5d235' : v > 32 ? '#f0e9d6' : v > 16 ? '#f08a24' : '#ff4a38';
export function stepHud(dt, a, goal) {
  if ((t -= dt) > 0) return; t = .05; if (!c || !c.isConnected) { c = document.querySelector('#mini canvas'); if (!c) return; x = c.getContext('2d'); last = ''; } if (!base) draw(); const P = G.player; if (!P) return;
  const s = c.clientWidth; if (!s) return; const q = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(s * q)) c.width = c.height = Math.round(s * q); x.setTransform(q, 0, 0, q, 0, 0); x.clearRect(0, 0, s, s); const m = s / 2, R = m - s * .072, z = (car.on ? 1.7 : 2.5) * s / 150, px = P.x, pz = P.z, far = px > 200;
  x.save(); x.beginPath(); x.arc(m, m, R, 0, 7); x.fillStyle = '#1c1d1f'; x.fill(); x.clip(); x.translate(m, m); x.rotate(a); if (!far) { x.save(); x.scale(z / K, z / K); x.drawImage(base, -(px - X0) * K, -(pz - Z0) * K); x.restore(); }
  const ca = Math.cos(a), sa = Math.sin(a), at = (X, Z, f, edge) => { let dx = (X - px) * z, dy = (Z - pz) * z; const d = Math.hypot(dx, dy); if (d > R - 9) { if (!edge) return; dx *= (R - 9) / d; dy *= (R - 9) / d; } x.save(); x.translate(dx, dy); x.rotate(-a); f(d > R - 9); x.restore(); };
  x.font = `${Math.round(s * .088)}px system-ui`; x.textAlign = 'center'; x.textBaseline = 'middle'; for (const k in PLACE) { const p = PLACE[k]; if (!PIN[k] || !!p.far !== far) continue; const b = blds[k]; at(b?.cx ?? p.x, b?.cz ?? p.z, () => x.fillText(PIN[k], 0, 0)); }
  for (const k in actors) { const o = actors[k]; if (o === P || o.hidden || !CAST[k]) continue; const r = S.rel[k], met = r?.met || r?.t; at(o.x, o.z, () => { x.beginPath(); x.arc(0, 0, CAST[k].extra ? 2 : 3.2, 0, 7); x.fillStyle = CAST[k].extra ? '#a9a59a' : met ? '#7fd0ff' : '#fff'; x.fill(); if (!CAST[k].extra) { x.lineWidth = 1.2; x.strokeStyle = '#0009'; x.stroke(); } }); }
  if (car.at && !car.on && !far) at(car.at[0], car.at[1], () => { x.fillText('🚙', 0, 0); }); if (goal) at(goal.x, goal.z, e => { x.fillStyle = '#f5d235'; x.strokeStyle = '#141413'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -7); x.lineTo(6, 0); x.lineTo(0, 7); x.lineTo(-6, 0); x.closePath(); x.fill(); x.stroke(); }, true); x.restore();
  /* you: always in the middle */ x.save(); x.translate(m, m); x.rotate(a + Math.PI - P.ry); x.fillStyle = '#fff'; x.strokeStyle = '#111'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(0, -8); x.lineTo(5.6, 6); x.lineTo(0, 2.8); x.lineTo(-5.6, 6); x.closePath(); x.fill(); x.stroke(); x.restore();
  { const nx = m + Math.sin(a) * (R - 1), ny = m - Math.cos(a) * (R - 1); x.fillStyle = '#141413'; x.beginPath(); x.arc(nx, ny, 7.5, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '800 10px Archivo,Arial'; x.fillText('N', nx, ny + .5); }
  /* eight needs, one arc each */ const L = Object.keys(NEEDS), r = m - s * .034, w = Math.PI * 2 / L.length; x.lineWidth = s * .042; L.forEach((k, i) => { const v = S.needs[k], b = -Math.PI / 2 + i * w + .05, e = b + w - .1; x.strokeStyle = '#0c0c0dcc'; x.beginPath(); x.arc(m, m, r, b, e); x.stroke(); x.strokeStyle = col(v); if (v < 18 && Math.sin(performance.now() / 160) < 0) x.strokeStyle = '#7a1b14'; x.beginPath(); x.arc(m, m, r, b, b + (e - b) * Math.max(.04, v / 100)); x.stroke(); });
}
