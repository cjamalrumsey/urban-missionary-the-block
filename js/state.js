// The save, the clock, the needs, and a small event line that quests listen to.
import { NEEDS, SKILLS, ITEMS, CAST } from './data.js';
const KEY = 'um-the-block-1';
export const fresh = () => ({ v: 1, name: '', look: { av: 'marcus', f: 0, h: 1.78, color: '' }, traits: [], hands: '', why: '', day: 0, min: 8 * 60, money: 260, needs: { hunger: 74, bladder: 82, energy: 92, hygiene: 88, social: 58, fun: 62, spirit: 66, peace: 78 }, skills: Object.fromEntries(Object.keys(SKILLS).map(k => [k, 0])), items: { card: 2 }, rel: {}, ch: 1, q: {}, done: {}, traps: {}, field: {}, proj: {}, moods: [], day1: {}, flags: {}, gentle: false, sound: true, vote: '', pos: null, seen: {}, home: {}, log: [], wish: null, mom: { d: -1, seen: [] }, free: true, light: 0, ease: 1, xp: 0, st: {}, best: {}, bulbs: {}, badges: {}, scn: {}, gid: Math.random().toString(36).slice(2, 9), new: 1 });
export let S = fresh();
export const setS = v => { S = Object.assign(fresh(), v); S.needs = { ...fresh().needs, ...v.needs }; S.skills = { ...fresh().skills, ...v.skills };
  if (v.xp === undefined && v.name) { S.new = 0; S.xp = 150 * (S.ch - 1) + 70 * Object.keys(S.done).filter(k => k[0] === 's').length + Object.values(S.rel).reduce((a, r) => a + tier(r.t) * 25, 0); S.badges = null; } }; // a game from before levels and badges starts with the credit it already earned
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch { return false; } };
/* games on the shelf: starting over never throws the old one away */
const SHELF = 'um-shelf'; export const shelf = () => { try { return (JSON.parse(localStorage.getItem(SHELF)) || []).filter(g => g?.v === 1 && g.name); } catch { return []; } };
export const setShelf = L => { try { localStorage.setItem(SHELF, JSON.stringify(L.slice(0, 5))); return true; } catch { return false; } };
export const shelve = g => { if (!g?.name) return true; const id = g.gid || g.name + g.day; return setShelf([{ ...g, gid: id }, ...shelf().filter(q => q.gid !== id)]); };
export const putMain = g => { try { localStorage.setItem(KEY, JSON.stringify(g)); return true; } catch { return false; } };
export const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return v?.v === 1 && v.name ? v : null; } catch { return null; } };
export const wipe = () => { try { localStorage.removeItem(KEY); } catch { } S = fresh(); };

const L = {}; export const on = (e, f) => (L[e] ||= []).push(f); export const fire = (e, ...a) => { for (const f of L[e] || []) f(...a); };
export const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
export const has = t => S.traits.includes(t);
export const hour = () => S.min / 60, dow = () => S.day % 7;
export const clock = (m = S.min) => { const h = Math.floor(m / 60) % 24, q = Math.floor(m % 60); return `${h % 12 || 12}:${String(q).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
export const need = (k, v) => { if (k in S.needs) S.needs[k] = clamp(S.needs[k] + v); };
export function skill(k, v) { const a = Math.floor(S.skills[k]); S.skills[k] = Math.min(10, S.skills[k] + v); if (Math.floor(S.skills[k]) > a) fire('level', k, Math.floor(S.skills[k])); }
export function money(v) { S.money = Math.max(0, S.money + v); fire('money', v); }
export function item(k, v = 1) { S.items[k] = Math.max(0, (S.items[k] || 0) + v); if (v > 0) fire('got', k); fire('items'); }
export const rel = id => S.rel[id] ||= { t: 0, d: 50, notes: [], talks: {}, last: -1, met: 0 };
const HARD = new Set(['walt', 'slim', 'skye', 'danny', 'boone', 'ray', 'jo']); // "Been There" opens these doors sooner
export function trust(id, t, d = 0) { if (!CAST[id] || CAST[id].extra) return; if (t > 0 && has('beenthere') && HARD.has(id)) t *= 1.3; const r = rel(id), a = tier(r.t); r.t = clamp(r.t + t); r.d = clamp(r.d + d); fire('trust', id, t, d); if (tier(r.t) > a) fire('tier', id, tier(r.t)); }
export const TIERS = ['Stranger', 'Seen you around', 'Neighbor', 'Friend', 'Family'], tier = t => t < 12 ? 0 : t < 30 ? 1 : t < 55 ? 2 : t < 82 ? 3 : 4;
export function moodlet(t, icon, v, hrs = 6) { S.moods = S.moods.filter(m => m.t !== t); S.moods.unshift({ t, icon, v, until: S.day * 1440 + S.min + hrs * 60 }); S.moods.length = Math.min(5, S.moods.length); fire('mood'); }
export function mood() { const n = S.needs, k = Object.keys(n), avg = k.reduce((a, b) => a + n[b], 0) / k.length, low = Math.min(...k.map(q => n[q])); return clamp(avg * .72 + low * .28 + S.moods.reduce((a, m) => a + m.v, 0)); }
export function moodName() { const n = S.needs, m = mood(), low = Object.keys(n).sort((a, b) => n[a] - n[b])[0]; if (n.spirit < 22 && n.peace < 40) return ['Burning out', 0]; if (n[low] < 18) return [NEEDS[low][3], 0]; if (m > 82) return ['Filled up', 3]; if (m > 64) return ['Doing good', 2]; if (m > 45) return ['Fine', 1]; return ['Running low', 0]; }
export function tickNeeds(mins, busy = {}) {
  const h = mins / 60, night = hour() > 20 || hour() < 6; for (const k in NEEDS) { if (busy[k] > 0) continue; let r = NEEDS[k][2] * [.55, 1, 1.35][S.ease ?? 1]; if (k === 'spirit' && has('prayerful')) r *= .6; if (k === 'energy' && has('night') && night) r *= .4; if (k === 'peace' && has('steady')) r *= .5; need(k, -r * h); }
  const now = S.day * 1440 + S.min, a = S.moods.length; S.moods = S.moods.filter(m => m.until > now); if (S.moods.length !== a) fire('mood');
}
export const trustAll = () => { const L = Object.keys(CAST).filter(k => !CAST[k].extra); return L.reduce((a, k) => a + (S.rel[k]?.t || 0), 0) / L.length; };
export { ITEMS };
