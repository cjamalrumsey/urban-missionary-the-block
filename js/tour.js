// The walk-through: one thing on the screen at a time, lit up, in plain words. It plays for new neighbors and again from Settings.
import { S, save } from './state.js';
import { G } from './game.js';
import { sound } from './audio.js';

const $ = q => document.querySelector(q), coarse = () => matchMedia('(pointer:coarse)').matches;
/* [what to light up, title, words, { open: panel to show, try: wait until this is true, when: only if }] */
const STEPS = [
  ['#stick .ring', 'Walk', () => coarse() ? 'Put your thumb here and drag. A little is a walk, all the way is a jog. Try it now.' : 'Use W A S D or the arrow keys. Hold Shift to run. Try it now.', { try: 'walk' }],
  ['#cv', 'Look around', () => coarse() ? 'Drag anywhere on the street to look. Pinch to zoom all the way out and back.' : 'Drag to look around. Scroll to zoom all the way out and back. Q and E turn you too.', { free: 1 }],
  ['#qcard', 'Your next step', 'This card always says what\'s next and how far. Tap it and the camera shows you. When it\'s out of sight, a yellow arrow points the way.'],
  ['#act', 'The button', () => `Walk up to a person or a thing and a button pops up here. ${coarse() ? 'Tap it' : 'Press Enter or click it'} to see everything you can do.`, { fake: 1 }],
  ['#meface', 'How you\'re doing', 'Your face, and a ring that shows your mood: yellow is filled up, red is burning out. The number is your level.'],
  ['#mini', 'Your corner of the map', 'The streets around you, who\'s out, and a yellow diamond on your next step. The ring is your eight needs: when a piece runs short, take care of yourself.'],
  ['#panel', 'Your eight needs', 'You can\'t pour from an empty cup. Tap any bar and you\'ll go take care of it: eat, sleep, wash up, pray, sit still.', { open: 'needs' }],
  ['#clock', 'Time and money', 'People here keep hours, so watch the clock. Your cash is under it. You can pause or speed up time from your phone.'],
  ['#phb', 'Your phone', () => coarse() ? 'Every menu lives in here. Tap it any time.' : 'Every menu lives in here. Click it, or press Tab.'],
  ['#tabs [data-t=people]', 'Names', 'Your notebook. Everybody you meet, how much they trust you, what they told you, and a button to find or call them.'],
  ['#tabs [data-t=quests]', 'Quests', 'Your eight chapters and every side quest. Side quests move at the speed of trust.'],
  ['#tabs [data-t=tools]', 'Tools', 'Your skills, and what\'s in your bag to give away.'],
  ['#tabs [data-t=life]', 'My life', 'Your level, badges, today\'s three wishes, hidden lights, and your memory book.'],
  ['#tabs [data-t=field]', 'Take it outside', 'Real missions for your real neighborhood. This is the part that counts.'],
  ['#tabs [data-t=map]', 'Map', 'See the whole neighborhood, who\'s where, and tap a place to walk there.'],
  ['#qcard', 'The point of it all', 'Eight streetlights, dark right now. Finish a chapter and one comes on.'],
  ['#tabs [data-t=set]', 'Settings', 'Turn the music, the street and the voices up or down, change your clothes, take pictures, save your game. This tour is in there too.']
];
export function tour(done) {
  if ($('#tour')) return; const L = STEPS.filter(s => !s[3]?.when || s[3].when()), d = document.createElement('div'); d.id = 'tour'; d.innerHTML = '<div class="hole"></div><div class="tip" role="dialog" aria-live="polite"></div>'; document.body.append(d); const hole = d.querySelector('.hole'), tip = d.querySelector('.tip'); let i = -1, held = false, t0 = null, tick = 0, fakes = null; document.body.classList.add('touring');
  const lock = v => { if (v === held) return; held = v; G.ui.modal += v ? 1 : -1; };
  const place = () => { const s = L[i], e = $(s[0]), o = s[3] || {}, r = o.free || !e ? null : e.getBoundingClientRect(), W = innerWidth, H = innerHeight, p = 7; if (r && r.width) { hole.style.cssText = `left:${Math.max(3, r.left - p)}px;top:${Math.max(3, r.top - p)}px;width:${Math.min(W - 6, r.width + p * 2)}px;height:${Math.min(H - 6, r.height + p * 2)}px;border-radius:${Math.min(r.width, r.height) / 2 + p > 40 && s[0] !== '#panel' && s[0] !== '#qcard' && s[0] !== '#clock' ? 99 : 18}px`; } hole.classList.toggle('none', !r || !r.width);
    const w = Math.min(360, W - 24); tip.style.width = w + 'px'; const h = tip.offsetHeight; let x, y; if (!r || !r.width) { x = (W - w) / 2; y = (H - h) / 2 - 40; } else { const cx = r.left + r.width / 2; x = Math.max(12, Math.min(W - w - 12, cx - w / 2)); y = r.top > H / 2 ? r.top - h - 22 : r.bottom + 22; if (y < 10 || y + h > H - 10) { y = Math.max(10, Math.min(H - h - 10, r.top + r.height / 2 - h / 2)); x = r.left + r.width / 2 > W / 2 ? Math.max(12, r.left - w - 22) : Math.min(W - w - 12, r.right + 22); if (H > W && r.height > H * .3) { x = (W - w) / 2; y = r.top > H - r.bottom ? Math.max(10, r.top - h - 14) : Math.min(H - h - 10, r.bottom + 14); } } } tip.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; };
  const go = n => {
    i = n; if (fakes) { fakes(); fakes = null; } if (i >= L.length) return end(true); const [sel, t, w, o = {}] = L[i]; const ph = /^#tabs/.test(sel); if (!o.open) G.ui.phone(ph); if (o.open) { if (G.ui.open !== o.open) G.ui.tab(o.open); } else if (G.ui.open) { G.ui.close(); G.ui.phone(ph); } lock(!o.try); if (o.fake) { const a = $('#act'), was = [a.hidden, a.innerHTML, a.className]; a.hidden = false; a.className = 'q'; a.innerHTML = `<span>Miss Odessa</span><i>${G.ui.icon('social')}</i>`; a.classList.add('show'); fakes = () => { a.hidden = was[0]; a.innerHTML = was[1]; a.className = was[2]; }; } t0 = o.try ? [G.player.x, G.player.z] : null;
    tip.innerHTML = `<small>${i + 1} of ${L.length}</small><h3>${t}</h3><p>${typeof w === 'function' ? w() : w}</p><div class="btns"><button class="quiet">${i ? 'Back' : 'Skip tour'}</button><button class="go">${i === L.length - 1 ? 'Step outside' : o.try ? 'Skip this' : 'Next'}</button></div>${i ? '<button class="end">Skip the rest</button>' : ''}`; tip.querySelector('.go').onclick = () => { sound.tap(); go(i + 1); }; tip.querySelector('.quiet').onclick = () => { sound.tap(); i ? go(i - 1) : end(); }; const x = tip.querySelector('.end'); if (x) x.onclick = () => end(); place(); setTimeout(place, 60); setTimeout(place, 420); tip.querySelector('.go').focus({ preventScroll: true });
  };
  const watch = setInterval(() => { place(); if (t0 && Math.hypot(G.player.x - t0[0], G.player.z - t0[1]) > 1.6) { t0 = null; sound.good(); tip.querySelector('p').innerHTML = '<b>That\'s it. You\'re walking.</b>'; tip.querySelector('.go').textContent = 'Next'; clearTimeout(tick); const at = i; tick = setTimeout(() => { if (i === at) go(i + 1); }, 1100); } }, 250);
  const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(); } }; addEventListener('keydown', key, true);
  function end(all) { clearInterval(watch); clearTimeout(tick); removeEventListener('keydown', key, true); G.ui.phone(false); if (fakes) fakes(); lock(false); document.body.classList.remove('touring'); d.remove(); if (G.ui.open) G.ui.close(); S.seen.tour = 1; save(); if (all) sound.good(); done?.(); }
  go(0);
}
