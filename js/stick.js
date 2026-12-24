// The thumb stick (walk) and the big button beside it (use whatever is closest).
import { icon } from './icons.js';

const el = (id, html) => { const d = document.createElement('div'); d.id = id; d.innerHTML = html; document.body.insertBefore(d, document.getElementById('toasts')); return d; };
export const stick = { x: 0, y: 0, on: false, used: false };
const R = 46; // how far the thumb can travel, in pixels

export function makeStick(onUse, onFirst) {
  const pad = el('stick', `<div class="ring"><i class="u"></i><i class="r"></i><i class="d"></i><i class="l"></i><b></b></div><span>Drag to walk</span>`), nub = pad.querySelector('b'); pad.setAttribute('role', 'application'); pad.setAttribute('aria-label', 'Thumb stick. Drag to walk. On a keyboard, use W A S D or the arrow keys.');
  let id = null, cx = 0, cy = 0;
  const move = e => { let dx = e.clientX - cx, dy = e.clientY - cy; const m = Math.hypot(dx, dy) || 1, k = Math.min(1, R / m); dx *= k; dy *= k; nub.style.transform = `translate(${dx}px,${dy}px)`; const q = Math.min(1, m / R), dead = .16, f = q < dead ? 0 : (q - dead) / (1 - dead); stick.x = dx / Math.hypot(dx, dy || .001) * f || 0; stick.y = dy / Math.hypot(dx, dy || .001) * f || 0; if (f > .3 && !stick.used) { stick.used = true; pad.classList.add('used'); onFirst?.(); } };
  const end = e => { if (e && e.pointerId !== id) return; id = null; stick.on = false; stick.x = stick.y = 0; nub.style.transform = ''; pad.classList.remove('held'); };
  pad.addEventListener('pointerdown', e => { if (id !== null) return; e.preventDefault(); id = e.pointerId; try { pad.setPointerCapture(id); } catch { } const r = pad.querySelector('.ring').getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; stick.on = true; pad.classList.add('held'); move(e); });
  pad.addEventListener('pointermove', e => { if (e.pointerId === id) move(e); }); pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end); pad.addEventListener('lostpointercapture', end); pad.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('blur', () => end());
  const act = document.createElement('button'); act.id = 'act'; act.hidden = true; document.body.insertBefore(act, document.getElementById('toasts')); act.onclick = () => onUse(); let last = '';
  return {
    release: () => end(), used() { stick.used = true; pad.classList.add('used'); },
    /* what the button offers right now: null, or { k, icon, face, label, q } */
    offer(o) { const key = o ? o.k + o.label + (o.q ? 1 : 0) + (o.face ? 1 : 0) : ''; if (key === last) return; last = key; act.hidden = !o; if (o) { act.className = o.q ? 'q' : ''; act.innerHTML = `<span>${o.label}<kbd>Enter</kbd></span><i>${o.face ? `<img alt="" src="${o.face}">` : icon(o.icon)}</i>`; act.setAttribute('aria-label', o.label); } }
  };
}
