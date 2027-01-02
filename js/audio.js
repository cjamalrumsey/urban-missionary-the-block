// All sound is made here, live: no audio files. Four channels feed one master: music, street, voices, effects.
import { P } from './prefs.js';
let C, master, duck, pad, drum, amb, wet, white, buf, spots = {}, at = {}, nextBeat = 0, step16 = 0, nextBall = 0, nextOrgan = 0, on = (() => { try { return localStorage.getItem('um-sound') !== 'off'; } catch { return true; } })(), chord = 0, nextBird = 0, nextM = 0, stepM = 0, playing = '', when = { h: 12, sunday: false }, talking = false;
const bus = {}, BUS = ['music', 'street', 'voices', 'fx'];
const level = v => (v / 60) ** 1.7; // 60 on a slider is the level everything was mixed at
const env = (g, t, a, d, v) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
function tone(f, d, v, type = 'sine', at = 0, out = bus.fx, a = .01) { if (!C) return; const o = C.createOscillator(), g = C.createGain(), t = C.currentTime + at; o.type = type; o.frequency.value = f; env(g, t, a, d, v); o.connect(g).connect(out); o.start(t); o.stop(t + a + d + .05); }
function hiss(d, v, freq, q = 1, at = 0, type = 'bandpass') { if (!C) return; const s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(), t = C.currentTime + at; s.buffer = buf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; env(g, t, .005, d, v); s.connect(f).connect(g).connect(bus.fx); s.start(t, Math.random()); s.stop(t + d + .1); }
function hissTo(out, d, v, freq, q, at = 0) { const s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(), t = C.currentTime + at; s.buffer = white; s.loop = true; f.type = 'highpass'; f.frequency.value = freq * .5; f.Q.value = q; env(g, t, .003, d, v); s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + d + .1); }
/* a struck note that bends down: kicks and 808s */
function thump(out, f0, f1, d, v, at = 0) { const o = C.createOscillator(), g = C.createGain(), t = C.currentTime + at; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + .07); env(g, t, .004, d, v); o.connect(g).connect(out); o.start(t); o.stop(t + d + .1); }
const keys = (f, d, v, at) => { tone(f, d, v, 'triangle', at, pad, .012); tone(f * 2, d * .5, v * .35, 'sine', at, pad, .008); };
const organ = (f, d, v, at) => { tone(f, d, v, 'sine', at, pad, .12); tone(f * 2, d, v * .4, 'sine', at, pad, .16); tone(f * 3, d * .9, v * .16, 'sine', at, pad, .2); };

/* ---------- the block radio ----------
   Each station plays one small step at a time. len = seconds in a step. */
const pick = L => L[Math.random() * L.length | 0];
const RADIO = {
  porch: { name: 'Front Porch', len: 7.5, play(d, n) { const P = [[146.8, 220, 277.2, 370], [123.5, 196, 246.9, 370], [98, 196, 246.9, 329.6], [110, 164.8, 277.2, 329.6]][n % 4]; P.forEach((f, i) => tone(f, 6.5, .05, 'triangle', d + i * .09, pad, 1.6)); if (Math.random() < .75) [0, 1, 2].forEach(i => tone(P[1 + (Math.random() * 3 | 0)] * 2, 2.2, .042, 'sine', d + 1 + i * 1.3 + Math.random(), pad, .02)); } },
  lofi: { name: 'Carver Row Beats', len: 60 / 78 / 4, play(d, n) {
    const s = n % 16, bar = (n >> 4) % 4, sw = s % 2 ? .035 : 0, K = [[146.8, 174.6, 220, 261.6, 329.6], [98, 174.6, 246.9, 293.7, 329.6], [130.8, 164.8, 196, 246.9, 293.7], [110, 164.8, 196, 220, 261.6]][bar];
    if (s === 0 || s === 7 || s === 10 && bar % 2) thump(drum, 120, 48, .2, .5, d + sw); if (s === 4 || s === 12) { hissTo(drum, .13, .13, 1700, .7, d); tone(185, .07, .1, 'triangle', d, drum, .003); } if (s % 2 === 0 || Math.random() < .12) hissTo(drum, .025, s % 4 === 2 ? .05 : .03, 7800, 1.1, d + sw);
    if (s === 0 || s === 10) K.slice(1).forEach((f, i) => keys(f, s ? 1 : 2, .042, d + i * .012)); if (s === 0 || s === 6 || s === 11) tone(K[0] / 2 * (s === 11 ? 1.5 : 1), .34, .2, 'triangle', d + sw, pad, .012);
    if (n % 64 > 31 && [2, 3, 6, 9, 14].includes(s) && Math.random() < .55) keys(pick([293.7, 329.6, 392, 440, 523.3]), .7, .034, d + sw); if (Math.random() < .1) hissTo(drum, .008, .02, 5000, 2, d + Math.random() * .1); } },
  sunday: { name: 'Sunday Keys', len: 60 / 66 / 3, play(d, n) {
    const s = n % 6, k = Math.floor(n / 6) % 8, K = [[87.3, 220, 261.6, 349.2], [110, 220, 277.2, 392], [116.5, 233.1, 293.7, 349.2], [123.5, 233.1, 293.7, 349.2], [130.8, 220, 261.6, 349.2], [146.8, 220, 261.6, 349.2], [98, 233.1, 293.7, 349.2], [130.8, 233.1, 261.6, 329.6]][k];
    if (s === 0) { K.slice(1).forEach(f => organ(f, 1.7, .03, d)); tone(K[0], 1.2, .14, 'triangle', d, pad, .02); } keys(K[1 + [0, 1, 2, 1, 2, 1][s]] * (s === 4 ? 2 : 1), .8, .034, d); if (s === 3) { hissTo(drum, .06, .045, 1500, .8, d); hissTo(drum, .05, .035, 1700, .8, d + .012); } if (k > 3 && s === 5 && Math.random() < .5) keys(pick([523.3, 587.3, 698.5]), .9, .032, d + .1); } },
  night: { name: 'Streetlight', len: 60 / 70 / 4, play(d, n) {
    const s = n % 32, bar = (n >> 5) % 4, R = [55, 43.7, 49, 41.2][bar]; if (s === 0 || s === 14 || s === 22) { thump(drum, 100, R, s ? .4 : .9, .5, d); } if (s === 16) hissTo(drum, .16, .12, 1500, .7, d); if (s % 4 === 0 || s % 32 > 27) hissTo(drum, .02, .026, 8600, 1.2, d);
    if (s === 0) [R * 4, R * 4 * 1.189, R * 6].forEach(f => tone(f, 6, .034, 'triangle', d, pad, 1.2)); if ([0, 6, 12, 20, 26].includes(s) && Math.random() < .7) { const f = R * 8 * pick([1, 1.189, 1.498, 1.782]); tone(f, 1.6, .04, 'sine', d, pad, .005); tone(f * 2.01, .7, .012, 'sine', d, pad, .004); } } }
};
export const STATIONS = [['auto', 'Follows the day'], ...Object.entries(RADIO).map(([k, r]) => [k, r.name])];
const station = () => P.station !== 'auto' && RADIO[P.station] ? P.station : when.sunday && when.h > 7 && when.h < 14 ? 'sunday' : when.h >= 20.5 || when.h < 5 ? 'night' : when.h >= 9 && when.h < 17.5 ? 'lofi' : 'porch';
function radio(t) { const k = station(); if (k !== playing) { playing = k; stepM = 0; nextM = t + .4; } if (P.music <= 0) { nextM = t + .3; return; } if (nextM < t - .1) nextM = t + .05; const R = RADIO[k]; let n = 0; while (nextM < t + .28 && n++ < 6) { R.play(Math.max(0, nextM - t), stepM++); nextM += R.len; } }

/* ---------- voices ----------
   A made-up language, like people talking on the other side of the street: the tune of a sentence, never the words. */
const MOUTH = [[730, 1150], [530, 1840], [310, 2150], [560, 880], [330, 920], [620, 1350]];
export const sound = {
  pitch: {}, // who talks lower (-2) or higher (2) than they otherwise would
  start() {
    if (C) { C.resume?.(); return; } const X = window.AudioContext || window.webkitAudioContext; if (!X) return; C = new X(); master = C.createGain(); { const lim = C.createDynamicsCompressor(); lim.threshold.value = -10; lim.knee.value = 8; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .2; const up = C.createGain(); up.gain.value = 2.6; master.connect(up).connect(lim).connect(C.destination); }
    duck = C.createGain(); duck.connect(master); for (const k of BUS) { bus[k] = C.createGain(); bus[k].connect(k === 'music' ? duck : master); } this.mix(true);
    buf = C.createBuffer(1, C.sampleRate * 2, C.sampleRate); const a = buf.getChannelData(0); let l = 0; for (let i = 0; i < a.length; i++) { l = l * .97 + (Math.random() * 2 - 1) * .03; a[i] = l * 6; }
    pad = C.createGain(); pad.gain.value = .5; const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; pad.connect(lp).connect(bus.music); drum = C.createGain(); drum.gain.value = .3; const dl = C.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 6500; drum.connect(dl).connect(bus.music);
    amb = C.createGain(); amb.gain.value = .05; const s = C.createBufferSource(), f = C.createBiquadFilter(); s.buffer = buf; s.loop = true; f.type = 'lowpass'; f.frequency.value = 420; s.connect(f).connect(amb).connect(bus.street); s.start();
    { wet = C.createGain(); wet.gain.value = 0; const r = C.createBufferSource(), h = C.createBiquadFilter(), w = C.createBuffer(1, C.sampleRate * 2, C.sampleRate), d = w.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * .5; white = w; r.buffer = w; r.loop = true; h.type = 'bandpass'; h.frequency.value = 2600; h.Q.value = .4; r.connect(h).connect(wet).connect(bus.street); r.start(); }
    for (const k of ['booth', 'court', 'church']) { const g = spots[k] = C.createGain(); g.gain.value = 0; g.connect(bus.street); }
  },
  /* the sliders in Settings */
  mix(now) { if (!C) return; const set = (g, v) => now ? g.gain.value = v : g.gain.setTargetAtTime(v, C.currentTime, .05); set(master, on ? .8 * (P.master / 70) ** 1.7 : 0); for (const k of BUS) set(bus[k], level(P[k])); },
  sleep(v) { if (!C) return; if (v) C.suspend?.(); else C.resume?.(); }, wake() { if (C && C.state !== 'running' && !document.hidden) C.resume?.(); },
  get on() { return on; }, set on(v) { on = v; try { localStorage.setItem('um-sound', v ? 'on' : 'off'); } catch { } this.mix(); },
  get live() { return !!C && on && C.state === 'running'; }, get now() { return C ? C.currentTime : performance.now() / 1000; }, get station() { return RADIO[playing || station()].name; },
  when(h, sunday) { when.h = h; when.sunday = sunday; }, talking(v) { talking = v; },
  tick(outdoor, n, rain) {
    if (!C || !on || C.state !== 'running') return; const t = C.currentTime; amb.gain.setTargetAtTime(rain ? .1 : outdoor ? .06 : .018, t, .5); wet.gain.setTargetAtTime(rain ? outdoor ? .075 : .026 : 0, t, 1.2); duck.gain.setTargetAtTime((talking ? .5 : 1) * (1 - .92 * Math.min(1, 2 * Math.max(at.booth || 0, at.church || 0))), t, .5); this.places(t); radio(t);
    if (outdoor && t > nextBird) { nextBird = t + 2 + Math.random() * 5; if (rain) return; if (n > .6) for (let i = 0; i < 4; i++) tone(4300 + Math.random() * 60, .035, .008, 'sine', i * .07, bus.street); else { const f = 2300 + Math.random() * 1200; for (let i = 0; i < 3; i++) tone(f * (1 + (i % 2) * .14), .07, .011, 'sine', i * .12, bus.street); } }
  },
  /* places you can hear before you see them: 0 is silent, 1 is standing right there */
  near(v) { at = v; if (!C) return; for (const k in spots) spots[k].gain.setTargetAtTime(at[k] || 0, C.currentTime, .4); },
  places(t) {
    if (at.booth > .03) { const S16 = 60 / 86 / 4; if (nextBeat < t) nextBeat = t + .05; while (nextBeat < t + .25) { const d = nextBeat - t, s = step16 % 16, bar = (step16 >> 4) % 4, o = spots.booth; if (s === 0 || s === 7 || s === 10) tone(54, .16, .34, 'sine', d, o, .004); if (s === 4 || s === 12) { hissTo(o, .11, .16, 1900, .7, d); } if (s % 2 === 0) hissTo(o, .03, .045, 7600, 1.2, d + (s % 4 === 2 ? .02 : 0)); if (s === 0 || s === 6 || s === 11) tone([55, 65.4, 49, 58.3][bar] * (s === 11 ? 1.5 : 1), .3, .15, 'triangle', d, o, .01); if (s === 2 && bar % 2 === 0) [220, 261.6, 329.6].forEach(f => tone(f * [1, 1, .89, 1.06][bar], .5, .035, 'triangle', d, o, .02)); nextBeat += S16; step16++; } }
    if (at.court > .03 && t > nextBall) { nextBall = t + .52 + (Math.random() < .12 ? 1.6 : 0); tone(96, .07, .3, 'sine', 0, spots.court, .003); hissTo(spots.court, .03, .08, 900, 1); if (Math.random() < .07) hissTo(spots.court, .22, .16, 3400, .8, .3); }
    if (at.church > .03 && t > nextOrgan) { nextOrgan = t + 3.6; const L = [[174.6, 220, 261.6, 349.2], [146.8, 220, 293.7, 349.2], [116.5, 233, 293.7, 349.2], [130.8, 196, 261.6, 329.6]][chord++ % 4]; for (const f of L) { tone(f, 3.4, .05, 'sine', 0, spots.church, .25); tone(f * 2, 3.2, .018, 'sine', 0, spots.church, .3); } }
  },
  /* one person says something for about this many seconds. v: how loud, pan: -1 left to 1 right */
  voice(id, secs = 1, kid, fem, v = 1, pan = 0) {
    if (!C || !on || C.state !== 'running' || v < .02 || P.voices <= 0) return; let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) % 997; const base = (kid ? 285 : fem ? 198 : 113) * (.88 + h / 997 * .27) * 2 ** ((this.pitch[id] || 0) * .16), size = kid ? 1.28 : fem ? 1.14 : 1, t0 = C.currentTime + .02, end = t0 + Math.max(.35, Math.min(4, secs)), ask = Math.random() < .28;
    const o = C.createOscillator(), g = C.createGain(), f1 = C.createBiquadFilter(), f2 = C.createBiquadFilter(), m = C.createGain(), out = C.createGain(), soft = C.createBiquadFilter(); o.type = 'sawtooth'; f1.type = f2.type = 'bandpass'; f1.Q.value = 4.5; f2.Q.value = 7; m.gain.value = .5; soft.type = 'lowpass'; soft.frequency.value = v < .5 ? 1900 : 3600; out.gain.value = .15 * v; g.gain.setValueAtTime(0, t0);
    o.connect(g); g.connect(f1).connect(out); g.connect(f2).connect(m).connect(out); if (C.createStereoPanner && pan) { const p = C.createStereoPanner(); p.pan.value = Math.max(-.85, Math.min(.85, pan)); out.connect(soft).connect(p).connect(bus.voices); } else out.connect(soft).connect(bus.voices);
    let t = t0, word = 1 + (Math.random() * 3 | 0), last = t0; while (t < end) { const d = .085 + Math.random() * .085, u = (t - t0) / (end - t0), hit = Math.random() < .3 ? 1.13 : 1, p = base * hit * (1.07 - u * .16 + (ask && u > .72 ? (u - .72) * .9 : 0) + (Math.random() - .5) * .07), a = pick(MOUTH), b = pick(MOUTH);
      o.frequency.setValueAtTime(p, t); o.frequency.linearRampToValueAtTime(p * (ask && u > .8 ? 1.08 : .95), t + d); f1.frequency.setValueAtTime(a[0] * size, t); f1.frequency.linearRampToValueAtTime((a[0] + b[0]) / 2 * size, t + d); f2.frequency.setValueAtTime(a[1] * size, t); f2.frequency.linearRampToValueAtTime((a[1] + b[1]) / 2 * size, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(hit > 1 ? 1 : .78, t + .022); g.gain.setValueAtTime(hit > 1 ? 1 : .78, t + d * .6); g.gain.linearRampToValueAtTime(.0001, t + d);
      if (Math.random() < .34) { const s = C.createBufferSource(), q = C.createBiquadFilter(), e = C.createGain(); s.buffer = white; q.type = 'bandpass'; q.frequency.value = 2600 + Math.random() * 2600; q.Q.value = 1.6; env(e, t, .004, .035, .16); s.connect(q).connect(e).connect(out); s.start(t, Math.random()); s.stop(t + .06); }
      last = t + d; t += d + .012 + Math.random() * .03; if (--word <= 0) { word = 1 + (Math.random() * 3 | 0); t += .05 + Math.random() * (Math.random() < .2 ? .22 : .06); } }
    o.start(t0); o.stop(last + .06); return last - t0;
  },
  drum(k) { if (!C) return; if (k === 0) thump(bus.fx, 130, 46, .22, .5); else if (k === 1) { hissTo(bus.fx, .13, .2, 1800, .7); tone(190, .07, .14, 'triangle'); } else hissTo(bus.fx, .04, .12, 7600, 1.1); },
  chord(i, at = 0) { if (C) [[146.8, 220, 261.6, 349.2], [130.8, 196, 246.9, 329.6], [116.5, 174.6, 233.1, 293.7], [110, 164.8, 220, 277.2]][i % 4].forEach(f => tone(f, 1.9, .035, 'triangle', at, bus.fx, .02)); },
  step(run) { hiss(.07, run ? .16 : .1, 700 + Math.random() * 300, .8); }, door() { hiss(.16, .4, 180, 1); tone(90, .2, .2, 'sine', .03); }, tap() { tone(620, .05, .05, 'triangle'); }, blip() { tone(430 + Math.random() * 40, .025, .012, 'square'); }, bounce() { tone(96, .08, .3, 'sine', 0, bus.fx, .003); }, swish() { hiss(.28, .5, 3200, .7); }, rim() { tone(520, .12, .1, 'square'); tone(783, .1, .05, 'triangle', .02); }, shutter() { hiss(.04, .5, 2600, 1); hiss(.05, .4, 1500, 1, .09); },
  key() { tone(1200, .04, .05, 'square'); hiss(.3, .3, 220, .8, .08); tone(70, .5, .3, 'sawtooth', .1); }, horn() { tone(392, .34, .1, 'sawtooth'); tone(494, .34, .09, 'sawtooth'); }, bump() { hiss(.14, .6, 300, .7); tone(60, .18, .5, 'sine'); },
  /* a motor: two low notes that rise with speed. null turns it off */
  engine(v) { if (!C) return; if (v === null) { if (this.mo) { const m = this.mo; this.mo = null; m.g.gain.setTargetAtTime(0, C.currentTime, .15); setTimeout(() => m.o.forEach(o => o.stop()), 900); } return; } if (!this.mo) { const g = C.createGain(), f = C.createBiquadFilter(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 240; f.connect(g).connect(bus.fx); this.mo = { g, f, o: [46, 69].map(h => { const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.value = h; o.connect(f); o.start(); return o; }) }; } const m = this.mo, t = C.currentTime; m.g.gain.setTargetAtTime(.1 + v * .1, t, .1); m.f.frequency.setTargetAtTime(200 + v * 620, t, .1); m.o[0].frequency.setTargetAtTime(44 + v * 74, t, .12); m.o[1].frequency.setTargetAtTime(66 + v * 112, t, .12); },
  good() { [523, 659, 784].forEach((f, i) => tone(f, .5, .07, 'triangle', i * .09)); }, bad() { [294, 247, 196].forEach((f, i) => tone(f, .5, .08, 'triangle', i * .13)); }, coin() { tone(988, .1, .06, 'triangle'); tone(1319, .25, .06, 'triangle', .07); }, hit() { tone(740, .09, .08, 'triangle'); }, miss() { tone(160, .18, .1, 'sawtooth'); },
  badge() { [392, 523, 659, 1047].forEach((f, i) => tone(f, .7, .07, 'triangle', i * .08)); }, rank() { [262, 330, 392, 523, 659, 784].forEach((f, i) => tone(f, 1.1, .07, 'triangle', i * .07)); [523, 659, 784].forEach(f => tone(f, 1.8, .05, 'sine', .5)); }, bulb() { tone(1175, .5, .05, 'sine'); tone(1760, .9, .05, 'sine', .08); },
  gate() { hiss(2.6, .5, 240, 2); for (let i = 0; i < 12; i++) hiss(.05, .3, 1400, 6, i * .2); tone(70, .7, .4, 'sine', 2.5); }, bus() { hiss(2.2, .5, 130, 1, 0, 'lowpass'); hiss(.7, .3, 3000, .6, 2); }, arc() { hiss(.05, .09, 2600 + Math.random() * 1800, .7); }, phone() { [0, .18, .6, .78].forEach(a => tone(880, .12, .06, 'square', a)); }
};
