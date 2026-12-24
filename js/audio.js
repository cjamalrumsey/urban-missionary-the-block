// All sound is synthesized: no audio files.
const BACKGROUND = true; // Traffic hum, birds, rain and music. Set to false to turn them off.
let C, master, pad, amb, on = true, night = 0, nextChord = 0, chord = 0, nextBird = 0;
const env = (g, t, a, d, v) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
function tone(f, d, v, type = 'sine', at = 0, out = master, a = .01) { if (!C) return; const o = C.createOscillator(), g = C.createGain(), t = C.currentTime + at; o.type = type; o.frequency.value = f; env(g, t, a, d, v); o.connect(g).connect(out); o.start(t); o.stop(t + a + d + .05); }
let buf; function hiss(d, v, freq, q = 1, at = 0, type = 'bandpass') { if (!C) return; const s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(), t = C.currentTime + at; s.buffer = buf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; env(g, t, .005, d, v); s.connect(f).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + d + .1); }
export const sound = {
  start() {
    if (C) { C.resume?.(); return; } const X = window.AudioContext || window.webkitAudioContext; if (!X) return; C = new X(); master = C.createGain(); master.gain.value = on ? .8 : 0; { const lim = C.createDynamicsCompressor(); lim.threshold.value = -10; lim.knee.value = 8; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .2; const up = C.createGain(); up.gain.value = 2.6; master.connect(up).connect(lim).connect(C.destination); }
    buf = C.createBuffer(1, C.sampleRate * 2, C.sampleRate); const a = buf.getChannelData(0); let l = 0; for (let i = 0; i < a.length; i++) { l = l * .97 + (Math.random() * 2 - 1) * .03; a[i] = l * 6; }
    pad = C.createGain(); pad.gain.value = .5; const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; pad.connect(lp).connect(master);
    amb = C.createGain(); amb.gain.value = .05; const s = C.createBufferSource(), f = C.createBiquadFilter(); s.buffer = buf; s.loop = true; f.type = 'lowpass'; f.frequency.value = 420; s.connect(f).connect(amb); if (BACKGROUND) { amb.connect(master); s.start(); }
  },
  sleep(v) { if (!C) return; if (v) C.suspend?.(); else C.resume?.(); }, wake() { if (C && C.state !== 'running' && !document.hidden) C.resume?.(); },
  toggle() { on = !on; if (master) master.gain.setTargetAtTime(on ? .8 : 0, C.currentTime, .05); return on; }, get on() { return on; }, set on(v) { on = v; if (master) master.gain.value = v ? .8 : 0; },
  tick(outdoor, n, rain) {
    if (!BACKGROUND || !C || !on || C.state !== 'running') return; const t = C.currentTime; night = n; amb.gain.setTargetAtTime(rain ? .12 : outdoor ? .06 : .018, t, .5);
    if (t > nextChord) { nextChord = t + 7.5; const P = [[146.8, 220, 277.2, 370], [123.5, 196, 246.9, 370], [98, 196, 246.9, 329.6], [110, 164.8, 277.2, 329.6]][chord++ % 4]; P.forEach((f, i) => tone(f, 6.5, .035, 'triangle', i * .09, pad, 1.6)); if (Math.random() < .75) [0, 1, 2].forEach(i => tone(P[1 + (Math.random() * 3 | 0)] * 2, 2.2, .03, 'sine', 1 + i * 1.3 + Math.random(), pad, .02)); }
    if (outdoor && t > nextBird) { nextBird = t + 2 + Math.random() * 5; if (rain) return; if (n > .6) for (let i = 0; i < 4; i++) tone(4300 + Math.random() * 60, .035, .008, 'sine', i * .07); else { const f = 2300 + Math.random() * 1200; for (let i = 0; i < 3; i++) tone(f * (1 + (i % 2) * .14), .07, .011, 'sine', i * .12); } }
  },
  step(run) { hiss(.07, run ? .16 : .1, 700 + Math.random() * 300, .8); }, door() { hiss(.16, .4, 180, 1); tone(90, .2, .2, 'sine', .03); }, tap() { tone(620, .05, .05, 'triangle'); }, blip() { tone(430 + Math.random() * 40, .025, .012, 'square'); },
  good() { [523, 659, 784].forEach((f, i) => tone(f, .5, .07, 'triangle', i * .09)); }, bad() { [294, 247, 196].forEach((f, i) => tone(f, .5, .08, 'triangle', i * .13)); }, coin() { tone(988, .1, .06, 'triangle'); tone(1319, .25, .06, 'triangle', .07); }, hit() { tone(740, .09, .08, 'triangle'); }, miss() { tone(160, .18, .1, 'sawtooth'); },
  gate() { hiss(2.6, .5, 240, 2); for (let i = 0; i < 12; i++) hiss(.05, .3, 1400, 6, i * .2); tone(70, .7, .4, 'sine', 2.5); }, bus() { hiss(2.2, .5, 130, 1, 0, 'lowpass'); hiss(.7, .3, 3000, .6, 2); }, arc() { hiss(.05, .09, 2600 + Math.random() * 1800, .7); }, phone() { [0, .18, .6, .78].forEach(a => tone(880, .12, .06, 'square', a)); }
};
