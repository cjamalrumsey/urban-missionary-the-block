// Short story scenes: two to seven lines, played on the street with the real neighbors, after a chapter, a checkpoint or a friendship. Everyone here is invented.
import * as THREE from 'three';
import { S, on, save } from './state.js';
import { P as PREF, calm } from './prefs.js';
import { G, startStep } from './game.js';
import { actors, Actor } from './actors.js';
import { CAST } from './data.js';
import { PROJ } from './story.js';
import { groundY, blds } from './town.js';
import { headOf, loadAvatar } from './avatars.js';
import { LOOKS } from './cast.js';
import { clearThoughts } from './moods.js';
import { hushAll } from './chatter.js';
import { sound } from './audio.js';

/* who: [x, z, what they're doing?]. Lines: [who, words]. 'say' is a tag line with nobody talking. pick: two ways to answer: [your words, who answers, their words] */
const F = Math.PI, PORCH = { me: [-40.6, -4.9], odessa: [-39.2, -5.2] }, CAMP = { me: [21.3, -41.4], walt: [19.8, -42] };
export const SCENES = {
  intro: { t: 'Moving day', who: { me: [-45.7, -5], micah: [-44.5, -4.1], nia: [-44.1, -5], keisha: [-39.6, -4.4] }, L: [
    ['say', 'Monday morning. Two bags, one mattress, and a street where nobody knows your name.'], ['micah', 'You moving in there for real?'], ['me', 'For real. I\'m {me}.'], ['nia', 'I\'m Nia. He\'s Micah. He\'s fast.'],
    ['pick', ['What should I know about this street?', 'nia', 'Miss Odessa sees everything. Say good morning or she\'ll ask who raised you.'], ['Anybody need a hand with anything?', 'micah', 'Nah. But you\'re going to need a broom.']], ['keisha', 'Nia! Micah! Let the new neighbor breathe!'], ['nia', 'That\'s my mama. Miss Odessa\'s on her porch right now. You better go.']] },
  /* ---------- checkpoints ---------- */
  'm1:1': { t: 'Then you walked past one', who: { me: [-31.4, -4.7], loretta: [-30, -4.9] }, L: [
    ['loretta', 'Baby, what are you looking for? You\'ve been up and down here twice.'], ['me', 'Three beautiful things.'], ['loretta', 'Then you walked past one. Good morning. Loretta, New Hope choir.'], ['me', 'Good morning, Sister Loretta. That\'s four.'], ['loretta', 'Ha! Go see Tone. Tell him I said fix that hedge on your head.']] },
  'm2:1': { t: 'You missed a spot', who: { me: [13.2, -5], pastor: [14.6, -5.2] }, L: [
    ['pastor', 'You missed a spot.'], ['me', 'Where?'], ['pastor', 'Nowhere. Twenty years I\'ve wanted to say that to somebody.'], ['pastor', 'See that window up there? She\'s watched these steps four years. Never once come in. Last month she waved.'], ['me', 'Four years for a wave?'], ['pastor', 'Best wave I ever got.']] },
  'm3:4': { t: 'The second time', who: CAMP, L: [
    ['walt', 'Wool. You remembered wool.'], ['me', 'You said wool.'], ['walt', 'Folks bring cotton. Cotton holds water, and water takes toes.'], ['walt', 'My sergeant said you learn a man by what he does the second time.'], ['pick', ['This is my second time.', 'walt', 'I was a mechanic. I can count to two.'], ['What about the third time?', 'walt', 'Third time you bring coffee. That\'s not the Army. That\'s just me.']]] },
  'm5:1': { t: 'We picked it?', who: { me: [-40.8, -4.7], odessa: [-39.6, -4.6], malik: [-40.1, -5.9] }, L: [
    ['malik', 'Hold up. They picked it? Like, we picked it?'], ['odessa', 'Don\'t act surprised. I\'ve had opinions for forty-one years. Nobody ever brought a chair for them.'], ['say', '{proj}. The neighborhood chose it.'], ['me', 'So who\'s in charge?'], ['odessa', 'Baby, everybody. You get the wheelbarrow.']] },
  'm6:2': { t: 'Nine minutes', hard: 1, who: { me: [17.6, -39.4], tasha: [18.9, -39.8] }, L: [
    ['tasha', 'Your hands are shaking.'], ['me', 'Yeah.'], ['tasha', 'Mine too. Every time. Drink this water.'], ['pick', ['How do you keep doing this?', 'tasha', 'I do it once. Then I call somebody and say it out loud. So who are you calling?'], ['I\'m fine.', 'tasha', 'No you\'re not, and that\'s allowed. Who are you calling tonight?']], ['me', 'My mom.'], ['tasha', 'Good answer. I\'ll wait right here while you do.']] },
  'm7:3': { t: 'Walter Dean Hill', who: { me: [40.6, -4.4], walt: [42, -4.8] }, L: [
    ['walt', 'Walter. Dean. Hill. Says so right here.'], ['me', 'It does.'], ['walt', 'Eleven months I couldn\'t prove I was me.'], ['pick', ['What\'s the first thing you\'re going to do with it?', 'walt', 'Library card. Don\'t laugh. They\'ve got chairs, and they\'re not ugly.'], ['You did every line of that yourself.', 'walt', 'I did, didn\'t I? You just sat there.']], ['walt', 'I\'m keeping it in the same pocket as Renee\'s picture.']] },
  'm8:1': { t: 'A letter from Redfield', who: { me: [-45.9, -5.2] }, face: .5, L: [
    ['say', 'Three days later. Front and back, two pages.'], ['danny*', 'You asked me one real question, so here\'s one real answer. I miss doors. Ones I open myself.'], ['danny*', 'My son Mateo is seven. I draw him a card every week. I don\'t know if they get there.'], ['me', 'Lord, let them get there.'], ['danny*', 'You didn\'t promise me anything. I noticed. Write back.']] },
  /* ---------- a block lights up ---------- */
  ch1: { t: 'One sentence', who: PORCH, L: [
    ['odessa', 'You wrote it down? Your why?'], ['me', 'Yes ma\'am. One sentence.'], ['why', '“{why}”'], ['odessa', 'Mm. My Earl kept his in his wallet. The paper wore out before he did.'], ['odessa', 'Put yours where you\'ll bump into it on a bad day. You\'re going to have one.']] },
  ch2: { t: 'Dee', who: { me: [-23.2, 14.2], tasha: [-21.8, 14.4] }, L: [
    ['tasha', 'That\'s my brother up there. Dee.'], ['pick', ['Tell me about him.', 'tasha', 'Loud. Couldn\'t cook. Got a whole funeral laughing once, and he was a pallbearer.'], ['Say nothing. Stand there with her.', 'tasha', 'Most people say something right about now. Thank you for not.']], ['tasha', 'So when I say never go alone, I\'m not being dramatic. I\'m being somebody\'s sister.'], ['me', 'I hear you.'], ['tasha', 'Good. Then I\'ll go with you.']] },
  ch3: { t: 'With, not for', who: { me: [-22.2, -4.6], tone: [-20.8, -4.9] }, L: [
    ['tone', 'Heard you sat down at the underpass. Sat down sat down.'], ['me', 'Walt had an extra crate.'], ['tone', 'See, folks go down there with a truck. You went down there with a behind.'], ['me', 'Can I put that on a T-shirt?'], ['tone', 'You cannot.']] },
  ch4: { t: 'Eleven people', who: { me: [15, -4.2], pastor: [13.8, -5.2], tasha: [16.3, -5.2] }, L: [
    ['tasha', 'Eleven people tonight. I know nine names now.'], ['pastor', 'I know eleven.'], ['tasha', 'Show-off.'], ['pick', ['I talked too much with Slim.', 'pastor', 'You noticed. That\'s the whole training.'], ['I didn\'t want to leave.', 'tasha', 'Nobody does. That\'s why we come back.']], ['pastor', 'Go home. Eat something. Somebody else has the night shift, and He doesn\'t sleep.']] },
  ch5: { t: 'No flyers', who: { me: [-39.4, 18.8], haddad: [-37.6, 18.7], keisha: [-38.6, 20.2] }, L: [
    ['keisha', 'Mr. Haddad. All these years buying milk from you. I didn\'t know you could dance.'], ['haddad', 'I cannot. You saw what you saw.'], ['keisha', 'And you. You know you haven\'t handed out one flyer?'], ['me', 'I forgot to print any.'], ['keisha', 'Keep forgetting.']] },
  ch6: { t: 'Go in March', hard: 1, who: { me: [-24.4, 16.6], tone: [-23, 16.9] }, L: [
    ['tone', 'Andre sat in my chair last spring. Wanted a fade for graduation.'], ['pick', ['Say nothing.', 'tone', '...Appreciate you not filling that up.'], ['You want company when you open tomorrow?', 'tone', 'Yeah. Bring coffee. Don\'t talk.']], ['tone', 'His mama\'s got a freezer full of casseroles right now. Everybody goes the first week.'], ['tone', 'You go see her in March.']] },
  ch7: { t: 'I drew what I saw', who: { me: [29.4, -4], malik: [27.6, -5], skye: [28.8, -5.6] }, L: [
    ['malik', 'I messed up the second verse.'], ['skye', 'Nobody knew.'], ['malik', 'You knew.'], ['skye', 'I draw when I listen. You messed up, and I didn\'t stop drawing.'], ['malik', '...Is that me? You made my head big.'], ['skye', 'I drew what I saw.'], ['me', 'Forty chairs. I\'d stack them again tomorrow.']] },
  ch8: { t: 'You can sit down now', who: { me: [-40.2, 19.2], danny: [-38.6, 19.4], odessa: [-39.6, 20.8], jaylen: [-41.4, 20.4] }, L: [
    ['jaylen', 'You going to sit down? Or are you waiting on somebody to need something?'], ['me', 'I don\'t know how to do this part.'], ['danny', 'It\'s easy. You eat a pancake.'], ['odessa', 'Forty-one years. You know what I prayed for? Not a program. Somebody who\'d learn my name and stay.'], ['me', 'Yes ma\'am, Miss Odessa.'], ['odessa', 'Well, look up, baby. The neighborhood\'s lit.']] },
  /* ---------- friends ---------- */
  'f:odessa': { t: 'The gate', who: PORCH, L: [['odessa', 'You know why that gate sticks? Earl was going to fix it. That Saturday.'], ['me', 'Nine years.'], ['odessa', 'Nine years I\'ve let it stick. Bring your oil this weekend. I believe it\'s time.']] },
  'f:tone': { t: 'In pen', who: { me: [-22.2, -4.6], tone: [-20.8, -4.9] }, L: [['tone', 'Look at the wall calendar. Every other Friday.'], ['me', 'That\'s my name.'], ['tone', 'In pen. I don\'t do pen for everybody.']] },
  'f:pastor': { t: 'You\'re on broom', who: { me: [13.2, -5], pastor: [14.6, -5.2] }, L: [['pastor', 'I\'m out of town Sunday after next.'], ['me', 'You need somebody to preach?'], ['pastor', 'Jaylen\'s preaching. You\'re on broom. That\'s a promotion, by the way.']] },
  'f:tasha': { t: 'The nicest thing she ever said', who: { me: [-23.2, 14.2], tasha: [-21.8, 14.4] }, L: [['tasha', 'I stopped double-checking your safety card.'], ['me', 'That\'s the nicest thing you\'ve ever said to me.'], ['tasha', 'I know. Don\'t make me do it again.']] },
  'f:walt': { t: 'Sit there while I dial', who: CAMP, L: [['walt', 'I\'ve got Renee\'s number. Been folding and unfolding it for six years.'], ['pick', ['No rush.', 'walt', 'Don\'t tell me no rush. Tell me you\'ll sit there while I dial.'], ['Want me to sit here while you dial?', 'walt', 'I\'d like that. Don\'t say anything. Just be a chair.']], ['say', 'It rang four times. Then somebody in Macon said, "Daddy?"']] },
  'f:slim': { t: 'Key of C', who: { me: [21.3, -41.4], slim: [19.8, -42] }, L: [['slim', 'You know what I miss? Somebody saying my name like it isn\'t a problem.'], ['me', 'Curtis.'], ['slim', '...See, now you got me looking around for my grandmama.']] },
  'f:jo': { t: 'My good spoon', who: { me: [21.3, -41.4], jo: [19.8, -42] }, L: [['jo', 'Here. Hold this.'], ['me', 'Is this your good spoon?'], ['jo', 'It\'s my only spoon. Don\'t get sentimental. Stir.']] },
  'f:skye': { t: 'Don\'t pose', who: { me: [40.6, -4.4], skye: [42, -4.8] }, L: [['skye', 'I\'m going to draw you. Don\'t pose.'], ['me', 'What do I do with my hands?'], ['skye', 'That. That right there. Whatever that is.']] },
  'f:malik': { t: 'The thank-yous', who: { me: [29.4, -4.6], malik: [27.9, -4.9] }, L: [['malik', 'I put your name in the thank-yous. End of the track.'], ['me', 'Malik...'], ['malik', 'Don\'t get weird about it. You\'re between my auntie and the pizza place.']] },
  'f:jaylen': { t: 'Ask them yourself', who: { me: [-24.4, 16.6], jaylen: [-23, 16.9] }, L: [['jaylen', 'Micah asked me if you\'re family.'], ['me', 'What\'d you tell him?'], ['jaylen', 'Told him ask you. He\'s been scared to all week. Go let him win at tag first.']] },
  'f:haddad': { t: 'It is only coffee', who: { me: [-12.4, -4.4], haddad: [-13.8, -4.8] }, L: [['haddad', 'I set a coffee aside for you every morning now. Do not make it strange. It is only coffee.'], ['me', 'It\'s not only coffee.'], ['haddad', 'No. It is not.']] },
  'f:keisha': { t: 'The call list', who: { me: [-46.4, 18.8], keisha: [-45, 19] }, L: [['keisha', 'The school wants three names on the emergency list. It\'s me, my sister, and I never had a third.'], ['me', 'Keisha.'], ['keisha', 'After Tasha. You\'re number four. I made them add a line.']] },
  'f:denise': { t: 'Two sugars', who: { me: [40.6, -4.4], denise: [42, -4.8] }, L: [['denise', 'Everybody who walks up to my desk needs something. You walked up yesterday and asked how I was.'], ['me', 'How are you today?'], ['denise', 'Better than yesterday. See? It works on case managers too.']] }
};
/* ---------- the player ---------- */
const line = []; let cur = null; const V = new THREE.Vector3(); export const scenes = { get on() { return !!cur; }, get next() { return line[0]?.k; }, waiting: () => line.length };
const fill = s => s.replace('{me}', S.name).replace('{why}', S.why || 'I am here to love my neighbors.').replace('{proj}', PROJ[S.vote]?.[0] || 'Their idea');
/* add a scene to the line. cb runs when it's over, or right away if scenes are off or this one was already seen */
export function scene(k, cb, again) {
  const q = SCENES[k], seen = (S.scn ||= {}); if (!q || !again && (!PREF.scenes || seen[k] || q.hard && S.gentle)) { cb?.(); return false; }
  if (line.some(l => l.k === k)) return false; line.push({ k, cb, again }); return true;
}
G.scene = scene;
on('step', (id, i) => scene(id + ':' + i)); on('tier', (id, n) => { if (n >= 3) scene('f:' + id); });
/* called every frame while nothing else is going on */
export function stepScenes(dt, idle, ctl) {
  if (cur) return run(dt, ctl); if (!line.length || !idle || (scenes.t = (scenes.t || 0) + dt) < .5) return; scenes.t = 0; const q = line.shift(); begin(q, ctl);
}
const $ = q => document.querySelector(q);
function begin(q, ctl) {
  const D = SCENES[q.k], box = $('#scene'); cur = { ...q, D, i: -1, back: [], ctl, t: 0, zoom: 1 }; G.talking = 'scene'; hushAll(); clearThoughts(); ctl.start(); document.body.classList.add('scene'); for (const id in D.who) if (id !== 'me') { ctl.face(id); if (CAST[id] && !LOOKS[id]) loadAvatar(CAST[id].av); }
  G.ui.fade(() => { const c = cur; if (!c) return; for (const id in D.who) { let a = id === 'me' ? G.player : actors[id]; if (!a) { a = new Actor(id, CAST[id]); a.guest = 1; } const r = a.root; c.back.push([a, { x: r.position.x, y: r.position.y, z: r.position.z, ry: a.ry, hidden: a.hidden, busy: a.busy, act: a.act, seat: a.seat, lie: a.lie, spot: a.spot, team: a.team, wait: a.wait, pose: a.p.pose }]); a.lie = 0; a.seat = 0; a.stand(); a.path = null; a.then = null; a.tx = undefined; a.push = 0; a.hidden = false; a.busy = true; a.team = false; const [x, z] = D.who[id]; a.place(x, z, 0); }
    const ids = Object.keys(D.who); for (const id of ids) { const a = who(id), L = ids.filter(o => o !== id).map(who); if (!L.length) { a.ry = a.root.rotation.y = D.face || 0; continue; } const m = L.reduce((s, o) => [s[0] + o.x / L.length, s[1] + o.z / L.length], [0, 0]); a.ry = a.root.rotation.y = Math.atan2(m[0] - a.x, m[1] - a.z); }
    /* anyone else standing in the shot steps out of it */ c.out = Object.values(actors).filter(a => a !== G.player && !a.hidden && !D.who[a.id] && ids.some(id => Math.hypot(who(id).x - a.x, who(id).z - a.z) < 6)); for (const a of c.out) a.hidden = true;
    box.hidden = false; box.innerHTML = `<div class="top"><b>${G.ui.esc(D.t)}</b><button class="skip">Skip</button></div><div class="tx" role="dialog" aria-label="${G.ui.esc(D.t)}"></div>`; box.querySelector('.skip').onclick = e => { e.stopPropagation(); sound.tap(); end(); }; box.onclick = e => { if (!e.target.closest('button')) next(); }; next(); });
}
const who = id => id === 'me' ? G.player : actors[id];
/* pick a spot for the camera: in front of whoever is talking, over the other one's shoulder, never inside a wall */
const clear = (x, z) => { for (const k in blds) { const b = blds[k]; if (!b.outdoor && b.x0 !== undefined && x > b.x0 - .9 && x < b.x1 + .9 && z > b.z0 - 2.7 && z < b.z1 + 2.2) return false; } return true; };
function shot(id, wide) {
  const c = cur, a = who(id) || G.player, ids = Object.keys(c.D.who), all = ids.map(who), up = innerWidth < innerHeight, cx = all.reduce((s, o) => s + o.x, 0) / all.length, cz = all.reduce((s, o) => s + o.z, 0) / all.length, tight = wide ? (up ? 6.6 : 5) + ids.length * .35 : up ? 3.1 : 2.55, lift = a.kid ? .98 : 1.42, tx = wide ? cx : a.x, tz = wide ? cz : a.z, y = groundY(tx, tz) + (wide ? 1.05 : lift); let best = .5, bs = 1e9;
  for (const o of [.42, -.42, .7, -.7, 1.05, -1.05, 1.5, -1.5, 2.1, -2.1]) { const an = a.ry + o, x = tx + Math.sin(an) * tight, z = tz + Math.cos(an) * tight; let s = Math.abs(o) + (c.side && Math.sign(o) !== c.side ? .25 : 0); if (!clear(x, z)) s += 5; for (const q of all) if (q !== a) { const dx = q.x - x, dz = q.z - z, ux = tx - x, uz = tz - z, L = Math.hypot(ux, uz) || 1, f = (dx * ux + dz * uz) / L; if (f > .2 && f < L - .2) { const off = Math.abs(dx * uz - dz * ux) / L; if (off < .55) s += (.55 - off) * 4; } } if (wide) for (let i = 0; i < all.length; i++) for (let j = i; j-- > 0;) { let q = Math.abs(Math.atan2(all[i].x - x, all[i].z - z) - Math.atan2(all[j].x - x, all[j].z - z)); if (q > Math.PI) q = Math.PI * 2 - q; if (q < .16) s += (.16 - q) * 9; } if (s < bs) { bs = s; best = o; } }
  c.side = Math.sign(best); c.ctl.cut({ x: tx, y, z: tz, a: a.ry + best, d: tight, p: wide ? .13 : .035 });
}
function next(pickd) {
  const c = cur; if (!c || c.over) return; if (c.typing) { c.typing = 0; c.el.textContent = c.full; c.n = 1e4; return; } if (c.wait && !pickd) return; c.wait = false; const L = c.D.L, l = pickd || L[++c.i]; if (!l) return end(); const tx = $('#scene .tx'), [k, w] = l, off = k.endsWith?.('*'), id = off ? k.slice(0, -1) : k === 'why' ? 'me' : k;
  for (const q in c.D.who) { const a = who(q); a.p.talk = 0; a.p.listen = 1; }
  if (k === 'pick') { shot('me'); tx.className = 'tx choose'; tx.innerHTML = `<div class="opts">${l.slice(1).map((o, i) => `<button data-i="${i}">${G.ui.esc(fill(o[0]))}</button>`).join('')}</div>`; c.wait = true; tx.querySelectorAll('button').forEach(b => b.onclick = e => { e.stopPropagation(); const o = l[1 + +b.dataset.i]; sound.blip(); c.wait = false; const quiet = /^Say nothing/.test(o[0]); c.queued = [o[1], o[2]]; quiet ? next(c.queued, c.queued = null) : next(['me', o[0]]); }); tx.querySelector('button').focus({ preventScroll: true }); return; }
  const a = who(id), say = k === 'say'; shot(say || off || !a ? 'me' : id, say || c.i === 0); if (a && !say && !off) { a.p.talk = 1; a.p.listen = 0; for (const q in c.D.who) if (q !== id) who(q).p.at = headOf(a.p, new THREE.Vector3()); const o = Object.keys(c.D.who).find(q => q !== id && (q === 'me' || Object.keys(c.D.who).length < 3)) || 'me'; a.p.at = o === id ? null : headOf(who(o).p, new THREE.Vector3()); }
  c.full = fill(w); tx.className = 'tx' + (say ? ' tagl' : off ? ' off' : ''); const face = id === 'me' || CAST[id] ? G.ui.facePic(id) : ''; tx.innerHTML = `${say ? '' : `<div class="nm">${face}<b>${id === 'me' ? G.ui.esc(S.name) : CAST[id].n}</b></div>`}<p></p><i class="go2">Tap to go on</i>`; c.el = tx.querySelector('p'); c.n = 0; c.typing = PREF.typing && !calm() ? 1 : 0; if (!c.typing) c.el.textContent = c.full; tx.setAttribute('aria-live', 'polite');
  const secs = Math.min(3.4, .5 + c.full.length * .036); c.hush = secs; if (!say) sound.voice(id, secs, CAST[id]?.kid, id === 'me' ? !!S.look.f : !!CAST[id]?.female, .72);
}
export const sceneNext = () => { const c = cur; if (!c) return; if (c.queued && !c.typing) { const q = c.queued; c.queued = null; return next(q); } next(); };
function run(dt) { const c = cur; if (c.typing) { c.n += dt * 46; const k = Math.floor(c.n); if (k >= c.full.length) { c.typing = 0; c.el.textContent = c.full; } else c.el.textContent = c.full.slice(0, k); } if (c.hush > 0 && (c.hush -= dt) <= 0) for (const q in c.D.who) { const a = who(q); if (a) a.p.talk = 0; } if (!calm()) c.ctl.drift(dt); }
export function skipScene() { if (cur) end(); }
function end() {
  const c = cur; if (!c || c.over) return; c.over = 1; (S.scn ||= {})[c.k] = 1; save(); G.ui.fade(() => { $('#scene').hidden = true; for (const [a, b] of c.back) { a.p.talk = a.p.listen = 0; a.p.at = null; if (a.guest) { a.gone(); continue; } a.stand(); a.root.position.set(b.x, b.y, b.z); a.ry = a.root.rotation.y = b.ry; a.path = null; a.hidden = b.hidden; a.busy = b.busy; a.team = b.team; a.wait = b.wait; a.lie = b.lie; a.seat = b.seat; a.spot = b.spot; a.p.pose = b.pose; if (b.act) a.do(b.act); if (!b.busy && !b.team && a !== G.player) a.key = null; }
    for (const a of c.out || []) a.hidden = false; for (const a of c.out || []) a.key = null; cur = null; G.talking = false; document.body.classList.remove('scene'); c.ctl.stop(); c.cb?.(); });
}
