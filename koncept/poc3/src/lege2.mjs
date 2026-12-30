/* Fjolleøerne: ni lege om ord, tal, bogstaver og følelser. Robotten er selv sjov i dem alle sammen.
   Samme regler som de første ni: ét spørgsmål ad gangen, alle svar kan ses, og man kan aldrig tabe */
import { T, V, Spring, PI, TAU, sin, cos, abs, min, max, hypot, lerp, smooth, damp, atan2 } from "../../poc2/src/core.mjs";
import { Duck } from "./world.mjs";
import { sign, animal, egg } from "./ting.mjs";
import { PIC, FACEC } from "./billeder.mjs";
import { LEN } from "./audio.mjs";
import { Game, arc, shuf } from "./lege.mjs";
import { board, block, slot, letterMat, LC, bean, appleM, tray, APOS, cloud, WEAR, food, hider, house, lenses, feelBot, picMat, sunM, moonM, boldM } from "./ting2.mjs";
const RND = Math.random, pick = (l) => l[(RND() * l.length) | 0], BC = [0xffb300, 0x1f7bf2, 0xf5222d, 0x23b845, 0x8a35e8, 0xff62ae];
// Læg svarene i en bue. set(t) får hvert mål på plads
function lay(g, l, w, z0, dz, gap = 0) { const P = arc(l.length, w, z0, dz).map(([x, z]) => [x + Math.sign(x) * gap * (1 - abs(x) / w), z]); g.T.forEach((t) => { if (t.sign) return; const i = l.indexOf(t); t.on = i >= 0; t.g.visible = t.on; if (i < 0) return; [t.x, t.z] = P[i]; t.p = g.w(t.x, t.z); t.g.position.set(t.x, g.gh(t.x, t.z), t.z); t.s = 1; t.sp.x = 0.3; t.kx = null; }); }
const wrap = (g, o) => { const h = new T.Group(); h.add(o); g.G.add(h); return h; };

// 1 ---- Nu bestemmer du! Robotten gør det, billedet viser. Også når det er et andet end det, der blev spurgt om
const ACT = ["prut", "hop", "dance", "sleep", "spin", "nys"];
class Act extends Game {
  constructor(K) { super(K, "act"); this.stage = { e: 0.5 }; ACT.forEach((k, i) => { const b = board(PIC.act(k), BC[i]); this.tg(b, 0, 0, { k, g: wrap(this, b), r: 1.15, py: 1.85, pr: 1.5, say: ["did_" + k] }); }); this.idleSet(); }
  idleSet() { lay(this, this.T.slice(0, 5), 5.8, -3.6, 1.9); }
  setup() { const n = [3, 4, 6][this.lv], l = [this.T[0], ...shuf(this.T.slice(1)).slice(0, n - 1)]; lay(this, shuf(l), n > 4 ? 6.4 : 4.9, -3.4, n > 4 ? 2.4 : 1.4); this.N = [3, 4, 5][this.lv]; this.Q = [...shuf(l.slice(1)).slice(0, this.N - 1), l[0]]; this.intro = ["act0"]; }
  next() { const t = this.Q[this.n]; this.ask(["do_" + t.k], t, PIC.act(t.k)); }
  perform(k) {
    const { K } = this, S = K.spas, h = K.hero();
    if (k === "hop") { for (let i = 0; i < 3; i++) this.later(0.1 + i * 0.75, () => { K.jump(8.5 + i); K.snd.boing(1 + i * 0.2); h.setMood("joy", 0.8); }); return 2.4; }
    if (k === "dance") { h.play("dance", 2.8); h.setMood("joy", 2.8); K.friendsDance(2.8); [72, 76, 79, 84, 79, 84, 88].forEach((m, i) => this.later(0.1 + i * 0.36, () => K.snd.key(m, 0.6))); return 2.9; }
    if (k === "sleep") return S.start("sleep"); if (k === "spin") { K.trick(h, "spin"); S.laugh(0.5, 1.3); return 2.5; } if (k === "nys") { K.face(0.7); K.trick(h, "sneeze"); S.laugh(0.5, 1.5); return 2.3; }
    K.face(1.4); this.later(0.1, () => S.toot(h, 0)); this.later(0.65, () => S.toot(h, 1)); this.later(1.35, () => S.toot(h, 2, { up: 12 })); S.laugh(0.65, 1.9); return 3.1;
  }
  right(t) { const d = this.perform(t.k); this.yes(t, ["did_" + t.k, max(0.1, d - LEN("did_" + t.k) - 0.6)], { act: 1, nogag: 1, min: d + 0.6 }); }
  wrong(t) { const d = this.perform(t.k), l = LEN("did_" + t.k); this.lock = 1; if (this.q.wrong >= 2) this.help(); const q = this.q, e = this.K.say([0.2, "did_" + t.k, max(0.1, d - l - 0.3), "near", ...q.say]); this.later(min(e, d + 0.4), () => (this.lock = 0)); }
  tick(t) { this.T.forEach((q, i) => { q.o.rotation.z = 0.03 * sin(t * 1.7 + i); }); }
}
// 2 ---- Prutbønner: tæl bønnerne ind, og tæl prutterne ud
class Bean extends Game {
  constructor(K) {
    super(K, "bean"); this.all = 0; this.stage = { e: 0.5, see: [[-3.6, 4.7, -2], [3.6, 4.7, -2]] }; this.B = [[-5.2, -0.9], [5.2, -1.2], [-2.8, -3], [2.8, -3.2], [0, -4.6], [-4.8, 2], [4.8, 1.8]].map(([x, z]) => { const b = bean(), g = wrap(this, b.g); this.put(g, x, z); return this.tg(b.g, x, z, { b, g, d: 1, r: 1.0, py: 0.7, pr: 1.25 }); });
    this.S = [-4.2, 0, 4.2].map((x) => { const g = new T.Group(); this.put(g, x, -4.4); const t = this.tg(g, x, -4.4, { r: 1.25, py: 1.7, pr: 1.5, sign: 1 }); t.s = 0; t.on = false; return t; }); this.C = Array.from({ length: 5 }, () => { const c = cloud(); c.visible = false; this.G.add(c); return { o: c, k: 0, to: 0, sp: new Spring(1, 200, 8) }; }); this.idleSet();
  }
  idleSet() { this.B.forEach((t) => { t.on = true; t.g.visible = true; t.s = 1; }); this.S.forEach((t) => { t.on = false; t.s = 0; }); this.C.forEach((c) => (c.to = 0)); this.K.fat(0); }
  setup() { this.idleSet(); this.R = [[1, 2, 3], [3, 4, "q"], [5, "q", "q"]][this.lv]; this.N = 3; this.intro = ["bean0"]; }
  next() {
    const r = this.R[this.n]; this.C.forEach((c) => (c.to = 0)); this.S.forEach((t) => { t.on = false; this.tween(0.3, (k) => (t.s = min(t.s, 1 - k))); }); if (r === "q") { this.B.forEach((t) => (t.on = t.g.visible = false)); this.c = 2 + ((RND() * (this.lv > 1 ? 4 : 3)) | 0); this.opts = shuf([this.c, ...shuf([1, 2, 3, 4, 5].filter((n) => n !== this.c)).slice(0, 2)]); this.S.forEach((t, i) => { t.o.clear(); t.o.add(sign(this.opts[i])); t.sign = this.opts[i]; t.say = ["n" + t.sign]; this.tween(0.5, (k) => (t.s = k)); }); return this.listen(["listen"]); }
    this.want = r; this.got = 0; const l = shuf(this.B).slice(0, min(7, r + 2)); this.B.forEach((t) => { t.on = t.g.visible = l.includes(t); t.s = 1; t.sp.x = 0.4; }); this.ask(["give" + r], l, PIC.bean(r), { show: 1 });
  }
  hit(t) {
    if (!this.on || this.lock || !this.q || !t.on) return false; if (t.sign) return super.hit(t); const { K } = this, k = ++this.got, h = K.hero(); t.on = false; t.hint = 0; this.q.idle = 0; this.q.ok = this.q.ok.filter((a) => a !== t); this.tween(0.3, (u) => { t.s = 1 - u; t.b.f.position.y = u * 1.2; }, () => { t.g.visible = false; t.b.f.position.y = 0; }); K.snd.play("munch", 0.85); K.snd.right(k - 1); h.setMood("joy", 0.8); h.sp.sq.v = -4; K.fat(k * 0.16); K.fx.stars(K.P.pos.clone().setY(K.P.pos.y + 1.6), 12); K.big(k); K.say(["n" + k]); this.keysOut();
    if (k === this.want) { this.lock = 1; this.K.pic(null); this.later(0.95, () => { const d = min(1.5, K.say(["bean1"])); h.setMood("wow", d); K.shake(0.15); K.snd.play("balloon", 0.6); this.later(d + 0.05, () => { const f = this.farts(k, 1); this.later(f, () => { K.fat(0); K.spas.laugh(0.65, 0.1); this.yes(null, ["pr_" + k], { act: 1, nogag: 1, min: 2.6, pic: PIC.fart(k) }); }); }); }); } return true;
  }
  // n prutter i træk. Hver prut bliver til en sky, som bliver hængende, så man kan tælle dem bagefter
  farts(n, loud, see = 1) { const { K } = this, h = K.hero(), T0 = 0.15, G = loud ? 0.86 : 0.8; K.face(1.4); for (let i = 0; i < n; i++) this.later(T0 + i * G, () => { K.face(1.4); const c = this.C[i]; K.spas.toot(h, loud && i === n - 1 ? 2 : i % 2, { v: 1, up: loud ? 7 + i * 1.5 : 4 }); if (see) { c.x = (i - (n - 1) / 2) * 1.75; c.f = this.toL(K.P.pos, 1); c.t = 0; c.to = 1; c.sp.v = 5; } if (loud) { K.fat((n - i - 1) * 0.16); K.big(i + 1); K.say(["n" + (i + 1)]); } }); return T0 + n * G + 0.3; }
  toL(p, y) { const v = this.G.worldToLocal(p.clone()); v.y += y; return v; }
  listen(say) { this.K.front(); this.lock = 1; this.q = null; this.C.forEach((c) => (c.to = 0)); this.S.forEach((t) => (t.on = true)); this.K.pic(PIC.fartq()); const d = this.K.say(say); this.later(d + 0.1, () => { const f = this.farts(this.c, 0, this.lv < 2 || this.miss); this.later(f, () => this.ask([], this.S.find((t) => t.sign === this.c), PIC.fartq(), { show: 1 })); }); }
  repeat() { const q = this.q; if (!q) return; if (this.R[this.n] !== "q") return super.repeat(); const h = q.helped; this.miss = 1; this.listen(["listen"]); if (h) this.later(LEN("listen") + this.c * 0.8 + 1.2, () => this.help()); }
  wrong(t) { const { K } = this, q = this.q; K.oops(t); this.lock = 1; this.miss = 1; const l = [...t.say, "together"]; let at = LEN("n" + t.sign) + LEN("together") + 0.6; for (let i = 0; i < this.c; i++) { l.push("n" + (i + 1), 0.12); const c = this.C[i]; if (!c.to) { c.x = (i - (this.c - 1) / 2) * 1.75; c.f = null; c.to = 1; } this.later(at, () => { c.sp.v = 9; K.snd.play("pf", 0.8, { p: 0.9 + i * 0.1 }); const p = this.w(c.x, -1.8, 4.2); K.big(i + 1, p, 1.4); }); at += LEN("n" + (i + 1)) + 0.24; } K.say(l); this.later(at + 0.2, () => { this.lock = 0; if (this.q === q) { this.help(); K.pic(PIC.fartq()); } }); }
  right(t) { this.miss = 0; this.K.spas.laugh(0.5, 0.6); this.yes(t, ["pr_" + this.c], { nogag: 1, pic: PIC.fart(this.c) }); }
  tick(t, dt) { this.B.forEach((q, i) => { q.b.f.rotation.set(0, 0.25 * sin(t * 0.9 + i), 0.09 * sin(t * 2.3 + i * 1.7)); if (q.on) q.b.f.position.y = abs(sin(t * 2.6 + i)) * 0.12; }); this.C.forEach((c, i) => { c.k = damp(c.k, c.to, c.to ? 9 : 6, dt); c.t = min(1, (c.t || 0) + dt * 1.5); c.o.visible = c.k > 0.02; if (!c.o.visible) return; const e = V(c.x || 0, 3.5 + 0.14 * sin(t * 1.8 + i), -2); c.f ? c.o.position.lerpVectors(c.f, e, smooth(0, 1, c.t)) : c.o.position.copy(e); c.o.scale.setScalar(c.k * c.sp.step(1, dt) * 1.05); c.o.rotation.z = 0.1 * sin(t * 1.4 + i); }); }
}
// 3 ---- Tøj på: robotten tager det forkert på først, og så rigtigt
const DR = ["hat", "pants", "shoe", "glas", "scarf"], FIT = { hat: ["headM", 0, 0.42, 0, 1], glas: ["headM", 0, 0.02, 0.53, 1.02], scarf: ["body", 0, 0.62, 0, 1.12], pants: ["body", 0, 0.0, 0, 1.08] };
class Dress extends Game {
  constructor(K) { super(K, "dress"); this.stage = { e: 0.58 }; this.on2 = []; DR.forEach((k) => { const o = new T.Group(), y = { hat: 0.5, pants: 1.75, shoe: 0.35, glas: 1.05, scarf: 1.15 }[k], s = { hat: 1.7, pants: 1.9, shoe: 1.75, glas: 1.75, scarf: 1.8 }[k]; if (k === "shoe") for (const x of [-1, 1]) { const m = WEAR.shoe(o); m.position.set(x * 0.52, y, 0); m.rotation.y = x * 0.15; m.scale.setScalar(s); } else { const m = WEAR[k](o); m.position.y = y; m.scale.setScalar(s); if (k === "glas") m.add(lenses()); } const t = tray(0x8a5cff); o.add(t); this.tg(o, 0, 0, { k, g: wrap(this, o), r: 1.2, py: 1.0, pr: 1.4, say: ["is_" + k] }); }); this.idleSet(); }
  idleSet() { this.strip(); lay(this, this.T, 5.8, -3.4, 2.2); }
  strip() { for (const o of this.on2) o.removeFromParent(); this.on2 = []; this.bare(0); } bare(v) { if (!!v === !!this.nk) return; this.nk = v; this.K.undress(v); }
  setup() { this.strip(); this.bare(1); const l = this.lv ? DR : ["hat", "pants", "shoe"]; this.N = [3, 4, 5][this.lv]; this.Q = this.lv ? shuf(DR).slice(0, this.N) : ["hat", "pants", "shoe"]; lay(this, shuf(this.T.filter((t) => l.includes(t.k))), this.lv ? 5.8 : 4.4, -3.4, this.lv ? 2.2 : 1.4); this.intro = ["dress0"]; }
  next() { const k = this.Q[this.n]; this.ask(["wr_" + k], this.T.find((t) => t.k === k), PIC.wear(k)); }
  wear(k, silly) {
    const h = this.K.hero(), add = (p, x, y, z, s, f) => { const m = WEAR[k](p); m.position.set(x, y, z); m.scale.setScalar(s); f?.(m); this.on2.push(m); return m; }; for (const o of this.on2.filter((o) => o.userData.k === k)) o.removeFromParent(); this.on2 = this.on2.filter((o) => o.userData.k !== k); const l = [];
    if (k === "shoe") for (const [i, s] of h.side.entries()) l.push(silly ? add(h.headM, (i ? 1 : -1) * 0.92, 0, 0.05, 1.05, (m) => { m.rotation.set(0, (i ? 1 : -1) * 1.3, 0); }) : add(s.foot, 0, -0.17, 0.0, 1.12)); else if (silly) l.push(add(h.headM, 0, 0.3, 0, 1, (m) => { m.rotation.x = PI; m.scale.set(1.5, 1.25, 1.25); })); else { const [p, x, y, z, s] = FIT[k]; l.push(add(h[p], x, y, z, s)); } for (const m of l) m.userData.k = k; h.sp.sq.v = -5; this.K.snd.pop(); this.K.snd.boing(silly ? 0.9 : 1.3); this.K.fx.stars(h.headPos(), 14);
  }
  right(t) {
    const { K } = this, h = K.hero(), k = t.k, last = this.n === this.N - 1, a = t.g.position.clone(), silly = k === "pants" || k === "shoe"; t.on = false; K.face(); K.snd.whoosh(0.4); this.tween(0.55, (u) => { const b = this.toL(h.headPos()); t.g.position.lerpVectors(a, b, smooth(0, 1, u)); t.g.position.y += sin(u * PI) * 1.6; t.s = lerp(1, 0.55, u); t.o.rotation.y = u * TAU; }, () => { t.g.visible = false; t.o.rotation.y = 0; this.wear(k, silly); if (silly) { h.setMood("wow", 2); h.play("curious", 1.4); K.spas.laugh(0.65, 0.5); } else { h.setMood("star", 1.6); h.play("cheer", 1.6); } });
    const l = ["is_" + k], w = LEN("is_" + k); if (silly) { const n = k === "pants" ? "no_pants" : "no_shoe"; l.push(0.15, n); this.later(w + LEN(n) + 0.1, () => { this.wear(k); K.hop(8); h.setMood("joy", 1.6); K.snd.clang(); if (k === "pants") this.later(0.35, () => K.spas.toot(h, 0)); }); } else l.push("praise"); if (last) { l.push(0.2, "fine"); this.later(w + (silly ? 3.5 : 1) + 0.6, () => { h.play("dance", 3); h.setMood("star", 3); }); } this.yes(t, l, { act: 1, quiet: 1, nogag: 1, min: silly ? 5.4 : 2.4 });
  }
  toL(p) { return this.G.worldToLocal(p.clone()); }
  tick(t) { this.T.forEach((q, i) => { if (q.on) q.o.rotation.y = 0.35 * sin(t * 1.1 + i); }); }
}
// 4 ---- Mad til Kæmperobotten: ord for mad, og en ordentlig bøvs
const FD = ["banana", "apple", "cheese", "ice", "carrot"];
class Feed extends Game {
  constructor(K) { super(K, "feed"); this.stage = { e: 0.13, see: [[0, 10.1, -7.6], [-2.4, 8.5, -7.6], [2.4, 8.5, -7.6]] }; [...FD, "shoe"].forEach((k) => { const f = food(k); this.tg(f.g, 0, 0, { k, f, g: wrap(this, f.g), r: 1.0, py: 0.9, pr: 1.25, say: ["if_" + k] }); }); this.T.forEach((t) => { t.on = false; t.g.visible = false; }); this.fat = 0; this.ft = 0; }
  idleSet() { this.T.forEach((t) => { t.on = false; t.g.visible = false; t.f.f.visible = true; }); this.ft = 0; }
  setup() { const l = [shuf(FD).slice(0, 3), [...shuf(FD).slice(0, 4), "shoe"], [...FD, "shoe"]][this.lv]; this.N = [3, 4, 5][this.lv]; this.Q = shuf(l.filter((k) => k !== "shoe")).slice(0, this.N); lay(this, shuf(this.T.filter((t) => l.includes(t.k))), [3.6, 4.6, 5.4][this.lv], 0.7, 1.7, this.lv > 1 ? 0.9 : 0); this.ft = 0; this.intro = ["feed0"]; }
  next() { const k = this.Q[this.n]; this.T.forEach((t) => { if (t.gone) { t.gone = 0; t.f.f.visible = true; t.f.f.position.set(0, 0.12, 0); t.sp.x = 0.2; t.on = true; } }); this.K.giant.setMood("happy", 3); this.ask(["fd_" + k], this.T.find((t) => t.k === k), PIC.food(k)); }
  mouth() { return this.K.giant.headM.localToWorld(V(0, -0.14, 0.5)); }
  // Kast maden op i munden
  toss(t, f) { const { K } = this, o = t.f.f, g = K.giant; K.hop(6); K.hero().play("cheer", 0.9); K.snd.whoosh(0.7); g.setMood("wow", 1.4); this.tween(0.85, (u) => { const b = t.g.worldToLocal(this.mouth()), a = V(0, 0.12, 0); o.position.lerpVectors(a, b, u); o.position.y += sin(u * PI) * 2.2; o.rotation.set(u * 9, 0, u * 5); }, () => { o.visible = false; o.rotation.set(0, 0, 0); o.position.set(0, 0.12, 0); K.snd.play("munch", 1); this.later(0.45, () => K.snd.play("munch", 0.9, { p: 0.85 })); g.setMood("joy", 1.6); g.sp.hx.v += 3; const p = this.mouth(); K.fx.burst(p, 16, (i, q, a) => ({ t: 3, vx: cos(a) * 3, vz: 2 + q() * 3, vy: 1 + q() * 3, g: 9, s: 0.25, s1: 0.1, life: 1, vr: 5, col: [2, 1.4, 0.4] })); f?.(); }); }
  right(t) {
    const { K } = this, g = K.giant, last = this.n === this.N - 1; t.on = false; t.gone = 1; this.toss(t, () => { this.ft += 0.05; K.fx.hearts(this.mouth(), 6); if (!last) this.later(0.9, () => { K.snd.play("burp", 0.7, { p: 0.75 }); g.play("burp", 1.1); this.breath(10, 0.7); }); });
    if (last) this.later(2.5, () => { g.act = null; g.play("burp", 1.9); g.setMood("happy", 0.6); this.later(0.55, () => { K.snd.play("gburp", 1); g.setMood("wow", 1.6); K.shake(0.8); this.breath(60, 1.6); this.ft = 0; K.world.gust.value = 1; for (const l of K.lamps) l.sp.v = 8; const f = K.friend(); K.blow(); f && f.r.play("wow", 1.4); K.spas.laugh(0.7, 1.1); }); });
    this.yes(t, ["if_" + t.k, last ? 2.7 : this.n === 0 ? 0.5 : null, last ? "bigburp" : this.n === 0 ? "yum" : null], { act: 1, nogag: 1, quiet: last, min: last ? 6.4 : 3 });
  }
  breath(n, s) { const p = this.mouth(); this.K.fx.burst(p, n, (i, q, a) => ({ t: i % 4 ? 0 : 5, vx: cos(a) * 2.2 * s, vz: 5 + q() * 9 * s, vy: -2.5 + q() * 2 + sin(a), d: 0.8, s: 0.5 * s, s1: 2 * s, life: 1.5, a: 0.65, col: [0.7, 1.3, 0.35] })); }
  wrong(t) {
    const { K } = this, g = K.giant, q = this.q; if (t.k !== "shoe") { g.play("curious", 1.2); K.oops(t); if (q.wrong >= 2) this.help(); return K.say([...t.say, "near", ...q.say]); } this.lock = 1; t.on = false; this.toss(t, () => { this.later(0.8, () => { K.snd.play("yuk", 1); g.setMood("wow", 1.2); g.sp.hx.v -= 6; const o = t.f.f; o.visible = true; K.spas.laugh(0.6, 0.6); this.tween(0.8, (u) => { const a = t.g.worldToLocal(this.mouth()); o.position.lerpVectors(a, V(0, 0.12, 0), u); o.position.y += sin(u * PI) * 1.5; o.rotation.z = -u * TAU * 2; }, () => { o.rotation.z = 0; t.on = true; t.sp.v = 6; K.snd.bonk(); }); }); }); if (q.wrong >= 2) this.help(); const d = K.say([1.0, "if_shoe", ...q.say]); this.later(min(d, 3.6), () => { this.lock = 0; });
  }
  tick(t, dt) { this.fat = damp(this.fat, this.ft, 4, dt); const f = 1 + this.fat * 2; this.K.giant.body.scale.set(f, 1 + this.fat, f); this.T.forEach((q, i) => { if (q.on) { q.f.f.position.y = 0.12 + abs(sin(t * 2.2 + i)) * 0.12; q.f.f.rotation.y = 0.4 * sin(t * 1.2 + i); } }); }
}
// 5 ---- Gemmeleg: bag, under, inde i. Prutskyen afslører, hvor vennen sidder
const PL = ["barrel", "bush", "table", "house", "umb"];
class Hide extends Game {
  constructor(K) { super(K, "hide"); this.stage = { e: 0.52 }; PL.forEach((k) => { const o = hider(k), h = new T.Group(); h.add(o); this.tg(h, 0, 0, { k, h: o, g: wrap(this, h), r: { table: 1.6, umb: 1.6 }[k] || 1.35, py: 1.1, pr: 1.6 }); }); this.idleSet(); }
  idleSet() { lay(this, this.T, 6.3, -4, 2.8); this.show(null); }
  setup() { const n = [3, 4, 5][this.lv]; this.N = [3, 4, 5][this.lv]; const l = shuf(this.T).slice(0, n); lay(this, l, n > 3 ? 6.2 : 4.6, -3.8, n > 3 ? 2.6 : 1.4); this.Q = shuf(l); this.intro = ["hide0"]; this.f = this.K.friend(); this.f && (this.f.hidden = 0); this.C = 1.5; }
  next() { const t = this.Q[this.n], sky = this.n % 3 === 1; if (this.f && !this.f.hidden) { this.K.fx.dust(this.f.pos, 16, 1.6); this.K.snd.play("whoosh", 0.5, { p: 1.4 }); } if (this.f) this.f.hidden = 1; this.at = t; this.sky = sky || !this.lv; this.C = 0.8; this.ask([sky ? "cloud" : "hi_" + t.k], t, sky ? PIC.cloud() : PIC.place(t.k), { show: sky }); }
  lift(t, h = 1.7) { this.tween(1.0, (u) => { const k = sin(PI * min(1, u * 1.15)) ** 0.6 || 0; t.h.position.y = h * k; t.h.rotation.z = 0.35 * k; }, () => { t.h.position.y = 0; t.h.rotation.z = 0; t.sp.v = -5; this.K.snd.play("land", 0.5); this.K.fx.dust(t.p, 8, 1.2); }); }
  show(t) { const f = this.f; if (!f) return; f.hidden = 0; if (!t) { this.K.sendHome(f); this.f = null; return; } const p = this.w(t.x, t.z + 0.2); f.lp = { a: p.clone(), b: this.w(t.x + (Math.sign(t.x) || -1) * 0.5, t.z + t.r + 1.0), t: 0, dur: 0.95, h: 2.2 }; f.pos.copy(p); f.next = 3; f.r.setMood("joy", 2.4); f.r.play("cheer", 2.2); }
  right(t) { const { K } = this; this.lift(t); this.show(t); K.snd.play("pop", 0.7); K.snd.giggle(); if (this.f) this.later(1.05, () => { K.spas.toot(this.f.r, 1, { v: 0.9 }); K.spas.laugh(0.5, 0.4); }); this.yes(t, [this.n % 2 ? null : "boo", "ho_" + t.k], { nogag: this.n % 2 === 0, min: 3.2 }); }
  wrong(t) { const { K } = this, q = this.q; this.lift(t); K.oops(t, 0.5); K.hero().setMood("wow", 1); if (q.wrong >= 2) this.help(); this.C = 0.4; this.sky = 1; K.say(["nobody", ...q.say]); }
  tick(t, dt) { if (!this.on || !this.q || this.lock) return; if ((this.sky || this.q.helped) && (this.C -= dt) < 0) { this.C = 1.5 + RND(); const a = this.at, p = this.w(a.x, a.z, 1.6); this.K.spas.puff(p, V(), 9, 1.0, 1.4); if (!this.K.talking()) this.K.snd.play("pf", 0.55); a.sp.v = 3; } }
}
// 6 ---- Flest og færrest: robotten spiser hele bunken og får en rund mave
class Most extends Game {
  constructor(K) { super(K, "most"); this.stage = { e: 0.62 }; [0xffc800, 0x1f7bf2, 0x23b845].forEach((c, i) => { const o = new T.Group(); o.add(tray(c)); const a = APOS.map(([x, y, z]) => { const m = appleM(o); m.position.set(x, y + 0.2, z); m.scale.setScalar(1.08); return m; }); this.tg(o, 0, 0, { a, i, g: wrap(this, o), r: 1.5, py: 0.8, pr: 1.6 }); }); this.idleSet(); }
  piles(l) { lay(this, this.T.slice(0, l.length), l.length > 2 ? 4.7 : 3.1, -2.8, l.length > 2 ? 1.3 : 0); this.T.forEach((t, i) => { t.n = l[i] || 0; t.a.forEach((m, j) => { m.visible = j < t.n; }); }); this.K.snd.pop(); }
  idleSet() { this.piles([2, 9, 5]); this.K.fat(0); }
  setup() { this.N = [3, 4, 4][this.lv]; this.Q = [["most", "most", "least"], ["most", "least", "most", "least"], ["most", "least", "least", "most"]][this.lv]; this.intro = ["most0"]; this.piles(this.make()); }
  make() { return shuf([pick([[1, 6], [2, 8], [1, 7], [2, 9]]), pick([[1, 4, 8], [2, 5, 9], [1, 5, 9]]), pick([[3, 5, 7], [2, 4, 6], [4, 6, 8]])][this.lv]); }
  next() { if (this.n) this.piles(this.make()); const k = this.Q[this.n], l = this.T.filter((t) => t.on).sort((a, b) => a.n - b.n); this.ask([k], k === "most" ? l[l.length - 1] : l[0], PIC.most(k === "most")); }
  right(t) {
    const { K } = this, h = K.hero(), k = this.Q[this.n], n = t.n, G = min(0.26, 1.7 / n), big = n > 4; K.face(0.2); K.big(n, t.p.clone().setY(t.p.y + 0.8)); t.a.slice(0, n).reverse().forEach((m, i) => this.later(0.5 + i * G, () => { const a = m.position.clone(); this.tween(0.24, (u) => { const b = t.o.worldToLocal(h.headPos()); m.position.lerpVectors(a, b, u); m.scale.setScalar(1.08 * (1 - u * 0.6)); }, () => { m.visible = false; m.position.copy(a); m.scale.setScalar(1.08); K.snd.play("nom", 0.45, { p: 1 + i * 0.05, j: 0.02 }); K.fat((i + 1) * 0.11); h.sp.sq.v = -3; h.setMood("happy", 0.4); }); }));
    const e = 0.9 + n * G, l = ["yes_" + k]; this.later(e + 0.35, () => { K.face(0.5); h.setMood("wow", 1.2); if (big || k === "least") { K.trick(h, "burp"); this.later(0.7, () => K.fat(0)); } else K.fat(0); K.spas.laugh(0.6, 1.2); }); if (big) l.push(max(0.1, e + 1.3 - LEN("yes_" + k)), this.n % 2 ? "g_burp" : "ateall"); else l.push("praise"); this.yes(t, l, { act: 1, quiet: 1, nogag: 1, min: e + 2.3 });
  }
  wrong(t) { const { K } = this, q = this.q; K.oops(t); K.big(t.n, t.p.clone().setY(t.p.y + 0.8)); if (q.wrong >= 2) this.help(); K.say([this.Q[this.n] === "most" ? "notmany" : "many", "near", ...q.say]); }
  tick(t) { this.T.forEach((q, i) => q.a.forEach((m, j) => { if (m.visible && q.on && !this.lock) m.rotation.z = 0.08 * sin(t * 2.4 + j * 1.3 + i); })); }
}
// 7 ---- Følelser: genkend ansigtet, og hjælp den, der har det svært
const FE = ["glad", "sad", "mad", "tired", "scared"];
class Feel extends Game {
  constructor(K) { super(K, "feel"); this.stage = { e: 0.54 }; this.M = Object.fromEntries(FE.map((k) => [k, picMat(PIC.feel(k, 1), FACEC[k])])); FE.forEach((k, i) => { const b = feelBot([0xffb300, 0x1f7bf2, 0xf5222d, 0x8a35e8, 0x23b845][i]); b.p.material = this.M[k]; this.tg(b.g, 0, 0, { k, b, g: wrap(this, b.g), r: 1.2, py: 1.6, pr: 1.5, say: ["f_" + k] }); }); this.idleSet(); }
  faces() { this.T.forEach((t) => { t.now = t.k; t.b.p.material = this.M[t.k]; }); }
  idleSet() { this.faces(); lay(this, this.T, 6.1, -3.6, 2.4); }
  setup() { const l = [["glad", "sad", "mad"], ["glad", "sad", "mad", "tired"], FE][this.lv]; this.L = this.T.filter((t) => l.includes(t.k)); this.N = l.length; this.Q = [l[0], ...shuf(l.slice(1))]; if (this.lv) this.Q = shuf(l); this.faces(); lay(this, shuf(this.L), l.length > 3 ? 6 : 4.6, -3.4, l.length > 3 ? 2.2 : 1.4); this.intro = ["feel0"]; }
  next() { if (this.n) { this.faces(); lay(this, shuf(this.L), this.L.length > 3 ? 6 : 4.6, -3.4, this.L.length > 3 ? 2.2 : 1.4); this.K.snd.pop(); } const k = this.Q[this.n]; this.ask(["fe_" + k], this.T.find((t) => t.k === k), PIC.feel(k)); }
  glad(t) { t.now = "glad"; t.b.p.material = this.M.glad; t.sp.v = 7; this.K.snd.play("right", 0.5, { p: 1.3 }); this.K.fx.hearts(t.p.clone().setY(t.p.y + 2.4), 10); this.K.snd.giggle(); }
  right(t) {
    const { K } = this, h = K.hero(), k = t.k, hug = k === "sad" || k === "scared", l = ["f_" + k]; if (k === "glad") { h.play("cheer", 2.2); h.setMood("joy", 2.4); K.spas.laugh(0.6, 0.6); l.push("praise"); }
    if (hug) { h.setMood("heart", 3.4); l.push(0.2, "hug"); this.later(LEN("f_" + k) + 0.6, () => { K.near1(t, 0.35); h.play("hug", 1.8); K.fx.hearts(t.p.clone().setY(t.p.y + 1.6), 14); K.snd.play("jelly", 0.6); this.later(1.1, () => this.glad(t)); }); }
    if (k === "mad") { h.setMood("brave", 1.5); l.push(0.2, "breathe"); this.later(LEN("f_mad") + 0.9, () => { K.snd.play("pfft", 0.8, { p: 0.9 }); this.tween(1.5, (u) => { t.b.h.scale.set(1 + 0.28 * sin(u * PI), 1 + 0.2 * sin(u * PI), 1 + 0.28 * sin(u * PI)); if (RND() < 0.6) K.spas.puff(this.w(t.x + (RND() < 0.5 ? -1.2 : 1.2), t.z, 1.8), V(), 1, 0.8, 0.6); }, () => { this.glad(t); K.spas.laugh(0.6, 0.2); }); }); }
    if (k === "tired") { l.push(1.2, "praise"); K.spas.start("sleep"); this.later(2.6, () => this.glad(t)); } this.yes(t, l, { act: 1, quiet: 1, nogag: 1, min: { glad: 2.6, tired: 3.7 }[k] || 4.6 });
  }
  tick(t, dt) { this.T.forEach((q, i) => { if (!q.g.visible) return; const h = q.b.h, k = q.now, u = t + i * 1.3; h.position.y = 1.62; h.rotation.set(0, 0.12 * sin(u * 0.8), 0); if (!this.lock) h.scale.setScalar(1); if (k === "glad") { h.position.y += abs(sin(u * 4)) * 0.26; h.rotation.z = 0.1 * sin(u * 4); } if (k === "sad") { h.rotation.x = 0.16; h.position.y -= 0.08 + 0.04 * sin(u * 1.4); if (RND() < dt * 1.6) { const p = this.w(q.x + (RND() < 0.5 ? -0.45 : 0.45), q.z + 0.8, 1.6); this.K.fx.add({ x: p.x, y: p.y, z: p.z, t: 5, vy: 0.4, g: 6, s: 0.16, s1: 0.12, life: 0.7, col: [0.4, 1, 2] }); } } if (k === "mad") { h.rotation.z = 0.05 * sin(u * 34); if (RND() < dt * 3) { const p = this.w(q.x + (RND() < 0.5 ? -0.8 : 0.8), q.z, 2.7); this.K.fx.add({ x: p.x, y: p.y, z: p.z, t: 0, vy: 1.8, s: 0.2, s1: 0.6, life: 0.8, a: 0.7, col: [1.5, 1.4, 1.4] }); } } if (k === "tired") { h.rotation.z = 0.16 * sin(u * 1.1); h.rotation.x = 0.12 + 0.1 * sin(u * 1.1); } if (k === "scared") { h.position.x = 0.05 * sin(u * 40); h.rotation.y = 0.35 * sin(u * 1.6); } else h.position.x = 0; }); }
}
// 8 ---- Bogstaver: find klodsen, og se hvad der gemmer sig i den
const AB = ["A", "B", "G", "H", "I", "K", "M", "O", "S", "Æ"], SAY = (c) => (c === "Æ" ? "AE" : c);
/* Ting til bogstaver og ord. v: lyden, den siger */
function things(K) { const D = {}, mk = (k, o, s, v, y = 0) => { const g = new T.Group(); g.add(o.g || o); (o.g || o).position.y = y; g.scale.setScalar(0.001); g.visible = false; D[k] = { g, o, s, v, k: 0, to: 0 }; }; const d = new Duck(K.scene, 3); d.g.removeFromParent(); mk("and", d, 1.2, () => K.snd.quack()); mk("bold", boldM(), 0.8, () => K.snd.boing(1.2), 0.8); for (const [k, a] of [["gris", "pig"], ["kat", "cat"], ["ko", "cow"]]) mk(k, animal(a), 0.85, () => K.snd.play(a, 0.9)); mk("hus", house(), 0.7, () => K.snd.play("horn", 0.4)); mk("is", food("ice").f, 0.8, () => K.snd.play("nom", 0.7)); mk("maane", moonM(), 0.9, () => K.snd.chime(), 1); mk("ost", food("cheese").f, 0.95, () => K.snd.play("nom", 0.7)); mk("sol", sunM(), 0.85, () => K.snd.play("bloom", 0.8), 1.2); mk("aeg", egg(0xffd21e), 0.7, () => K.snd.play("egg", 0.7)); return D; }
const spin = (d, t, dt) => { d.k = damp(d.k, d.to, d.to ? 9 : 12, dt); d.g.visible = d.k > 0.02; if (!d.g.visible) return; d.g.scale.setScalar(d.k * d.s * 1.2); if (d.o.update) d.o.update.length > 1 ? d.o.update(t, dt) : d.o.update(dt); };
class Abc extends Game {
  constructor(K) { super(K, "abc"); this.letters = 1; this.stage = { e: 0.56 }; AB.forEach((c) => { const b = block(c); this.tg(b.g, 0, 0, { ch: c, b, g: wrap(this, b.g), r: 1.2, py: 1.0, pr: 1.45, say: ["l" + SAY(c)] }); }); this.D = things(K); for (const k in this.D) this.G.add(this.D[k].g); this.idleSet(); }
  idleSet() { lay(this, ["A", "B", "K", "O", "S"].map((c) => this.T.find((t) => t.ch === c)), 5.8, -3.2, 2.2); for (const k in this.D) this.D[k].to = 0; }
  setup() { this.N = [4, 5, 6][this.lv]; this.Q = shuf(this.lv ? AB : ["A", "B", "K", "M", "O", "S", "I"]).slice(0, this.N); this.intro = ["abc0"]; this.lines(); }
  lines() { const c = this.Q[this.n], n = [3, 4, 5][this.lv]; let o = AB.filter((k) => k !== c && !(c === "A" && k === "Æ") && !(c === "Æ" && k === "A") || (this.lv > 1 && k !== c)); o = shuf(o).slice(0, n - 1); lay(this, shuf([c, ...o]).map((k) => this.T.find((t) => t.ch === k)), [3.8, 5.2, 5.8][this.lv], -3.0, [0.8, 1.6, 2.2][this.lv]); }
  next() { for (const k in this.D) this.D[k].to = 0; if (this.n) { this.lines(); this.K.snd.pop(); } const c = this.Q[this.n]; this.ask(["f" + SAY(c)], this.T.find((t) => t.ch === c), PIC.letter(c, "#" + LC[c].toString(16).padStart(6, "0"))); }
  right(t) { const { K } = this, d = this.D[{ A: "and", B: "bold", G: "gris", H: "hus", I: "is", K: "kat", M: "maane", O: "ost", S: "sol", "Æ": "aeg" }[t.ch]]; K.snd.play("morph", 0.4, { p: 1.4 }); this.tween(0.5, (k) => (t.b.f.rotation.y = smooth(0, 1, k) * TAU), () => { t.b.f.rotation.y = 0; d.to = 1; d.g.position.set(t.x, this.gh(t.x, t.z) + 2.25, t.z); d.g.rotation.y = 0; t.sp.v = -7; d.v(); K.fx.stars(t.p.clone().setY(t.p.y + 3), 24); this.up = d; this.later(1, () => d.v()); }); this.yes(t, ["l" + SAY(t.ch)], { min: 3.2 }); }
  tick(t, dt) { this.T.forEach((q, i) => { if (q.on && !this.lock) { q.b.f.position.y = abs(sin(t * 2 + i * 1.2)) * 0.12; q.b.f.rotation.z = 0.05 * sin(t * 1.6 + i); } else { q.b.f.position.y *= 0.9; q.b.f.rotation.z *= 0.9; } }); for (const k in this.D) spin(this.D[k], t, dt); const u = this.up; if (u?.to) { u.g.position.y = this.gh(0, -3) + 2.2 + abs(sin(t * 4)) * 0.35; u.g.rotation.y = 0.5 * sin(t * 2); } }
}
// 9 ---- Byg et ord: bogstaverne hopper på plads, og så dumper tingen ned
const WORDS = [["KO", "IS", "ÆG"], ["SOL", "KAT", "OST"], ["HUS", "KAT", "SOL", "OST"]], WT = { KO: "ko", IS: "is", "ÆG": "aeg", SOL: "sol", KAT: "kat", OST: "ost", HUS: "hus" };
class Spell extends Game {
  constructor(K) { super(K, "spell"); this.letters = 1; this.stage = { e: 0.68, see: [[-3.5, 2.7, -6], [3.5, 2.7, -6]] }; [..."AGHIKLOSTUÆ"].forEach((c) => { const b = block(c); this.tg(b.g, 0, 0, { ch: c, b, g: wrap(this, b.g), r: 1.1, py: 1.0, pr: 1.4, say: ["l" + SAY(c)] }); }); this.S = [0, 1, 2].map(() => { const s = slot(); this.G.add(s.g); s.sp = new Spring(1, 200, 9); return s; }); this.D = things(K); for (const k in this.D) this.G.add(this.D[k].g); this.idleSet(); }
  slots(w, n = 0) { this.S.forEach((s, i) => { s.g.visible = i < w.length; const x = (i - (w.length - 1) / 2) * 2.35; s.g.position.set(x, this.gh(x, -6), -6); if (s.g.visible) { s.p.material = letterMat(w[i], 1); s.p.visible = i >= n; } }); }
  idleSet() { this.slots("KO"); lay(this, ["K", "O", "S", "L"].map((c) => this.T.find((t) => t.ch === c)), 5.2, -1.9, 1.6); for (const k in this.D) this.D[k].to = 0; this.word = null; }
  setup() { this.N = 3; this.Q = this.lv ? shuf(WORDS[this.lv]).slice(0, 3) : WORDS[0]; this.intro = ["spell0"]; this.build(); }
  build() { const w = (this.word = this.Q[this.n]); this.k = 0; const more = shuf([..."AGHIKLOSTUÆ"].filter((c) => !w.includes(c))).slice(0, [1, 1, 2][this.lv]), l = shuf([...w, ...more]); this.slots(w); this.T.forEach((t) => (t.home = 0)); lay(this, l.map((c) => this.T.find((t) => t.ch === c)), [3.6, 4.8, 5.6][this.lv], -1.9, 1.5); }
  next() { for (const k in this.D) this.D[k].to = 0; if (this.n) { this.build(); this.K.snd.pop(); } this.letter(["sp_" + this.word, 0.1]); }
  letter(pre = []) { const c = this.word[this.k], t = this.T.find((q) => q.ch === c); this.ask([...pre, "w" + SAY(c)], t, PIC.wordq(this.word, this.k), { show: 1 }); this.q.say = ["w" + SAY(c)]; }
  right(t) {
    const { K } = this, s = this.S[this.k], a = t.g.position.clone(), b = s.g.position.clone(); b.y += 0.28; b.z += 0.1; t.on = false; t.home = 1; K.snd.whoosh(0.4); K.snd.right(this.k); const k = this.k++; this.tween(0.6, (u) => { t.g.position.lerpVectors(a, b, smooth(0, 1, u)); t.g.position.y += sin(u * PI) * 2.4; t.b.f.rotation.y = smooth(0, 1, u) * TAU; t.b.f.rotation.z = 0; }, () => { t.b.f.rotation.y = 0; s.p.visible = false; t.sp.v = -6; K.snd.clang(); K.snd.key(72 + k * 4, 0.7); K.fx.stars(this.w(b.x, b.z, 1.6), 20); });
    if (this.k < this.word.length) { this.K.pic(null); K.hero().setMood("star", 1); K.hero().play("cheer", 1); const d = K.say([0.3, "l" + SAY(t.ch)]); this.q = null; if (k === 0 && RND() < 0.5) this.later(0.7, () => K.spas.toot(K.hero(), 0, { v: 0.7, up: 5 })); this.later(max(1.35, d + 0.15), () => this.letter()); return; }
    const w = this.word, d = this.D[WT[w]]; this.later(1.0, () => { this.T.forEach((q) => { if (q.on) { q.on = false; this.tween(0.3, (u) => (q.s = 1 - u), () => (q.g.visible = false)); } }); d.to = 1; d.g.rotation.y = 0; const y = this.gh(0, -2) + 0.05; K.snd.play("slip", 0.6); this.tween(0.75, (u) => { d.g.position.set(0, lerp(y + 7, y, u * u), -2); }, () => { K.snd.play("land", 0.8); K.shake(0.3); K.fx.dust(this.w(0, -2), 20, 2); d.v(); this.tween(0.9, (u) => { d.g.position.y = y + abs(sin(u * PI * 2)) * 0.9 * (1 - u); d.g.rotation.y = sin(u * 9) * 0.4 * (1 - u); }); this.later(1.2, () => d.v()); }); for (const q of this.T) if (q.home) q.sp.v = 6; });
    this.yes(null, ["l" + SAY(t.ch), 0.5, "st_" + w], { min: 4.4, pic: PIC.word(w) });
  }
  tick(t, dt) { this.S.forEach((s, i) => { const act = this.on && this.q && i === this.k; s.g.scale.setScalar(s.sp.step(1, dt) * (act ? 1 + 0.05 * sin(t * 6) : 1)); }); this.T.forEach((q, i) => { q.b.f.position.y = q.on && !this.lock ? abs(sin(t * 2 + i * 1.2)) * 0.12 : q.b.f.position.y * 0.9; }); for (const k in this.D) spin(this.D[k], t, dt); }
}
export const makeGames2 = (K) => ({ act: new Act(K), bean: new Bean(K), dress: new Dress(K), feed: new Feed(K), hide: new Hide(K), most: new Most(K), feel: new Feel(K), abc: new Abc(K), spell: new Spell(K) });
