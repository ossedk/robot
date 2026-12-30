/* De ni lærelege. Hver leg stiller et spørgsmål med stemme og billede, barnet rører eller trykker på svaret,
   og der er kun to udfald: fest, eller en venlig hjælp videre. Man kan aldrig tabe */
import { T, U, V, Spring, PI, TAU, sin, cos, abs, min, max, hypot, lerp, smooth, damp, clamp, angDiff, atan2 } from "../../poc2/src/core.mjs";
import { Duck } from "./world.mjs";
import { COL, FXC, SH2, NUMC, sign, stone, balloon, shapeMan, machine, egg, ring, post, animal, pad, speaker, pool, rainbow, rocket, barrel, mesh, plain } from "./ting.mjs";
import { PIC } from "./billeder.mjs";
import { LEN } from "./audio.mjs";
export const RND = Math.random, shuf = (l) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = (RND() * (i + 1)) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
export const ORDER = ["color", "count", "animal", "shape", "size", "mix", "music", "number", "body"];

// Svartaster: nederste række på tastaturet, i samme rækkefølge som svarene på skærmen. Er der få svar, ligger tasterne spredt med luft imellem
export const ROW = ["KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM", "Comma", "Period", "Slash"], LAB = ["Z", "X", "C", "V", "B", "N", "M", ",", ".", "-"];
export const spread = (n) => ({ 1: [3], 2: [2, 5], 3: [1, 3, 5], 4: [0, 2, 4, 6], 5: [1, 2, 3, 4, 5] })[n] || Array.from({ length: n }, (_, i) => i);

export class Game {
  constructor(K, id) { this.K = K; this.id = id; this.I = K.W.isle[id]; this.G = new T.Group(); this.G.position.set(this.I.x, this.I.y, this.I.z); this.G.rotation.y = this.I.a0 + PI; K.scene.add(this.G); this.T = []; this.ev = []; this.tw = []; this.on = false; this.lv = 0; this.stage = { e: 0.5 }; this.G.updateMatrixWorld(true); }
  // Giv svarene taster fra venstre mod højre. En tast bliver på sin ting, så længe tingen ikke flytter sig
  keysOut() {
    const l = this.T.filter((t) => t.on), same = l.every((t) => t.key != null && t.kx === t.x && t.kz === t.z); if (same) return; for (const t of this.T) t.key = null; l.sort((a, b) => a.x - b.x || a.z - b.z); const s = spread(l.length); l.forEach((t, i) => { t.key = s[i]; t.kx = t.x; t.kz = t.z; }); this.cur = null; this.fp = null;
  }
  // Alt det, kameraet skal have med: hvert svar i fuld størrelse, robotten og scenens vigtige ting
  pts() {
    if (this.fp) return this.fp; const o = [], I = this.I, add = (x, y, z) => { const [a, b] = this.K.W.at(I, x, z); o.push(V(a, I.y + y, b)); }; for (const t of this.T) { if (t.ps) { for (const p of t.ps()) for (const k of [-0.7, 0.7]) o.push(V(p.x + k * t.pr * 1.6, p.y, p.z), V(p.x, p.y + k * t.pr * 1.7, p.z)); continue; } if (!t.on && !this.all) continue; const w = max(t.r, t.pr * 0.85), y = this.gh(t.x, t.z); for (const k of [-w, w]) { add(t.x + k, y, t.z); add(t.x + k * 0.6, y + t.py + t.pr * 0.8, t.z); } add(t.x, y, t.z + w); }
    if (!this.still) { add(0, 0, 4); for (const p of this.stage.see || []) add(...p); } return (this.fp = o);
  }
  step(d) { const l = this.T.filter((t) => t.on && t.key != null).sort((a, b) => a.key - b.key); if (!l.length || !this.q) return; const i = l.indexOf(this.cur); this.cur = l[i < 0 ? (d > 0 ? 0 : l.length - 1) : (i + d + l.length) % l.length]; this.q.idle = 0; this.K.snd.pop(); fxMark(this.K, this.cur); }
  w(x, z, y = 0) { const [a, b] = this.K.W.at(this.I, x, z); return V(a, this.I.h(a, b) + y, b); }
  gh(x, z) { const [a, b] = this.K.W.at(this.I, x, z); return this.I.h(a, b) - this.I.y; }
  put(o, x, z, y = 0, p = this.G) { o.position.set(x, this.gh(x, z) + y, z); p.add(o); return o; }
  // Et mål er noget, barnet kan røre ved. o: tingen, der hopper; r: hvor tæt på; py: hvor højt oppe man trykker
  tg(o, x, z, d) { const t = { o, x, z, r: 1.1, py: 1.3, pr: 1.3, on: true, sp: new Spring(1, 210, 9), s: 1, hint: 0, ...d }; t.p = this.w(x, z); this.T.push(t); return t; }
  later(t, f) { this.ev.push({ t, f }); } tween(d, f, e) { this.tw.push({ t: 0, d, f, e }); }
  begin(lv) { this.lv = lv; this.on = true; this.done = false; this.cur = null; this.fp = null; for (const t of this.T) t.key = null; this.lock = 0; this.n = 0; this.q = null; this.ev.length = this.tw.length = 0; this.streak = 0; this.K.spas.pick(1); this.setup(); this.K.prog(0, this.N); const d = this.K.say([this.lv && RND() < 0.5 ? "again" : null, ...this.intro]); this.lock = 1; this.later(d * 0.92, () => { this.lock = 0; this.next(); }); }
  stop() { this.on = false; this.q = null; this.cur = null; this.fp = null; this.ev.length = this.tw.length = 0; for (const t of this.T) t.hint = 0; this.K.pic(null); this.idleSet(); }
  // Spørg: say = det der siges, ok = det rigtige mål (eller flere), pic = billedet i boblen
  ask(say, ok, pic, o = {}) { this.q = { say, ok: [].concat(ok), pic, wrong: 0, idle: 0, helped: 0, ...o }; this.lock = 0; this.keysOut(); if (!this.still) this.K.arm(this.T); this.K.say(say); this.K.pic(this.lv > 1 && !o.show ? PIC.ear() : pic); }
  repeat() { const q = this.q; if (!q) return; q.idle = 0; this.K.say(q.say); this.K.pic(q.pic); }
  help() { const q = this.q; if (!q || q.helped) return; q.helped = 1; for (const t of q.ok) t.hint = 1; this.K.pic(q.pic); }
  hit(t) { if (!this.on || this.lock || !this.q || !t.on) return false; const q = this.q; q.idle = 0; if (q.ok.includes(t)) { for (const a of this.T) a.hint = 0; this.cur = null; this.lock = 1; this.streak = q.wrong ? 0 : this.streak + 1; this.right(t); return true; } q.wrong++; t.sp.v = 7; this.wrong(t); return false; }
  wrong(t) { const { K } = this, q = this.q; K.oops(t); if (q.wrong >= 2) this.help(); K.say([...(t.say || []), q.wrong === 1 ? "near" : null, ...q.say]); }
  // Fælles jubel for et rigtigt svar. say siges først, så ordet sidder fast, og bagefter kommer rosen
  yes(t, say = [], o = {}) { const { K } = this; this.n++; K.prog(this.n, this.N); const p = t?.p ? t.p.clone().setY(t.p.y + (t.py || 1)) : K.P.pos.clone().setY(K.P.pos.y + 1.4); K.right(p, this.streak, o); this.K.pic(o.pic || null, 1); const last = this.n >= this.N, gag = last || o.quiet || o.nogag || this.still ? null : K.spas.pick(), d = K.say([0.25, ...say, last || o.quiet ? null : gag ? gag.say : "praise"]); this.q = null; let w = max(o.min || 1.7, d + 0.15);
    // Robotten laver et nummer i stedet for almindelig ros. Næste spørgsmål venter, til den er færdig
    if (gag) { const s = max(0.9, d - LEN(gag.say) - 0.1 + gag.lead); this.later(s, () => K.spas.start(gag.n)); w = max(w, s + gag.d + 0.1); } this.later(w, () => { if (last) this.finish(); else this.next(); }); }
  finish() { if (this.done) return; this.done = true; this.on = false; this.K.pic(null); this.end?.(); this.K.finish(this); }
  frame(t, dt) {
    for (let i = this.ev.length - 1; i >= 0; i--) if ((this.ev[i].t -= dt) <= 0) { const e = this.ev.splice(i, 1)[0]; e.f(); } for (let i = this.tw.length - 1; i >= 0; i--) { const w = this.tw[i]; w.t = min(1, w.t + dt / w.d); w.f(w.t); if (w.t >= 1) { this.tw.splice(this.tw.indexOf(w), 1); w.e?.(); } }
    for (const a of this.T) { if (!a.o) continue; const h = a.hint ? 1 + 0.13 * sin(t * 7) : 1; a.o.scale.setScalar(max(0.001, a.s * a.sp.step(1, dt) * h)); if (a.hint && a.on && RND() < dt * 5) { const p = a.p, r = (a.r || 1) * 0.9, q = RND() * TAU; this.K.fx.add({ x: p.x + cos(q) * r, y: p.y + 0.3 + RND() * 2, z: p.z + sin(q) * r, t: 1, vy: 1.4, s: 0.32, life: 0.8, vr: 3, col: [2.6, 1.9, 0.4] }); } }
    const q = this.q; if (this.on && q && !this.lock) { if (!this.K.talking()) q.idle += dt; if (q.idle > (q.helped ? 9 : this.lv ? 10 : 7)) { this.help(); this.repeat(); } } this.tick?.(t, dt);
  }
  setup() {} idleSet() {}
}
export const fxMark = (K, t) => { if (t.o) { t.sp.v = 5; K.fx.stars(V(t.p.x, t.p.y + t.py, t.p.z), 6); } };
export const arc = (n, w, z0, dz) => Array.from({ length: n }, (_, i) => { const u = n > 1 ? (i / (n - 1)) * 2 - 1 : 0; return [u * w, z0 + dz * u * u]; });

// 1 ---- tæl ællinger: én ad gangen, og til sidst "hvor mange?"
class Count extends Game {
  constructor(K) {
    super(K, "count"); this.all = 1; this.stage = { e: 0.74 }; this.spots = [[-5.6, -0.6], [5.4, -1.2], [-3.2, -4.4], [3.4, -4.6], [0, -2.7], [-4.5, 1.9], [4.7, 1.7], [0.2, -5.8], [-1.9, 0.6], [2.4, 0.4]];
    this.D = this.spots.map(([x, z], i) => { const d = new Duck(K.scene, i), b = barrel([0xf5333d, 0x1f7bf2, 0xffb400, 0x23b845, 0x8a35e8][i % 5]); this.put(b, x, z); d.st = 0; d.g.visible = false; const t = this.tg(b, x, z, { r: 1.05, py: 1, d }); t.on = false; return t; }); this.S = [-4.2, 0, 4.2].map((x) => { const g = new T.Group(); this.put(g, x, -4.6); const t = this.tg(g, x, -4.6, { r: 1.25, py: 1.7, pr: 1.5 }); t.s = 0; t.on = false; return t; }); this.idleSet();
  }
  idleSet() { this.D.forEach((t, i) => { t.on = false; t.d.st = i < 5 ? 1 : 0; t.s = 1; }); this.S.forEach((t) => { t.on = false; t.s = 0; }); }
  setup() { this.idleSet(); this.D.forEach((t) => (t.d.st = 0)); this.rounds = [[2, 3, "q"], [4, 5, "q"], [7, 10, "q"]][this.lv]; this.N = 3; this.intro = ["count0"]; this.last = 0; }
  next() {
    const r = this.rounds[this.n]; this.S.forEach((t) => { t.on = false; this.tween(0.3, (k) => (t.s = min(t.s, 1 - k))); }); if (r === "q") return this.quiz(); this.got = 0; this.want = r; const free = shuf(this.D.slice(0, r > 5 ? 10 : 9)).slice(0, r); this.D.forEach((t) => { const u = free.includes(t); if (t.d.st > 1 && !u) t.d.st = 5; t.on = u; if (u) { t.d.st = 1; t.d.pos.copy(t.p); } }); this.ask(["find" + r], free, PIC.duck(r), { show: 1 });
  }
  hit(t) {
    if (!this.on || this.lock || !this.q || !t.on) return false; if (t.sign) return super.hit(t); const { K } = this, d = t.d, k = ++this.got; t.on = false; t.sp.v = 6; t.hint = 0; this.q.idle = 0; this.q.ok = this.q.ok.filter((a) => a !== t); d.st = 2; d.n = k; d.sq.v = 6; d.quack = 1; d.from = d.pos.clone(); d.t = 0; K.snd.quack(0.95 + k * 0.05); K.snd.right(k - 1); K.fx.stars(V(t.p.x, t.p.y + 1, t.p.z), 14); K.fx.hearts(V(t.p.x, t.p.y + 1, t.p.z), 3); K.big(k); K.say(["n" + k]); K.hop();
    if (k === this.want) { this.lock = 1; this.later(1.0, () => { this.dance = 2.5; this.yes(null, ["got" + k], { pic: PIC.duck(k), min: 2.8 }); }); } return true;
  }
  quiz() {
    const c = [2, 3, 5, 4, 7][(RND() * (this.lv ? 5 : 3)) | 0], o = shuf([c, ...shuf([1, 2, 3, 4, 5, 6, 7, 8].filter((n) => n !== c && abs(n - c) < (this.lv > 1 ? 3 : 5) && (this.lv || n < 7))).slice(0, 2)]); this.c = c; this.D.forEach((t, i) => { t.on = false; t.d.st = i < c ? 3 : t.d.st > 1 ? 5 : 0; t.d.n = i + 1; t.d.c = c; if (i < c && !t.d.g.visible) t.d.pos.copy(t.p); });
    this.S.forEach((t, i) => { t.o.clear(); t.o.add(sign(o[i])); t.sign = o[i]; t.on = true; t.say = ["n" + o[i]]; this.tween(0.5, (k) => (t.s = k)); }); this.ask(["howmany"], this.S.find((t) => t.sign === c), PIC.duckq(), { show: 1 });
  }
  // Forkert skilt: så tæller vi dem sammen, mens ællingerne hopper på skift
  wrong(t) { const { K } = this; K.oops(t); this.lock = 1; let at = LEN("n" + t.sign) + 0.3; const l = [...t.say, "together"]; at += LEN("together") + 0.3; for (let i = 1; i <= this.c; i++) { l.push("n" + i, 0.12); this.later(at, () => { const d = this.D[i - 1].d; d.sq.v = 8; d.hop = 1; d.quack = 1; K.snd.note("coin", 76 + i * 2, 0.35); K.big(i, d.pos); }); at += LEN("n" + i) + 0.24; } K.say(l); this.later(at + 0.2, () => { this.lock = 0; const q = this.q; if (q.wrong > 0) this.help(); this.repeat(); }); }
  right(t) { this.dance = 2.5; this.yes(t, ["got" + this.c in { got2: 1, got3: 1, got4: 1, got5: 1, got7: 1 } ? "got" + this.c : "n" + this.c]); }
  tick(t, dt) {
    const { K } = this; this.dance = max(0, (this.dance || 0) - dt); const spot = V();
    this.D.forEach((q) => { const d = q.d, s = d.st; d.g.visible = s > 0; if (!s) return; const o = d.pos.clone(); let sc = 0.92, run = 0; d.hop = max(0, (d.hop || 0) - dt * 1.8);
      if (s === 1) { const u = smooth(-0.2, 0.7, sin(t * 1.6 + d.i * 1.7)); d.pos.set(q.p.x, q.p.y + 0.0 + u * 0.52, q.p.z); d.yaw += angDiff(d.yaw, atan2(K.P.pos.x - d.pos.x, K.P.pos.z - d.pos.z)) * min(1, dt * 4); sc = 0.78; }
      else { if (s === 2) K.follow(d.n * 1.05 + 0.5, spot); if (s === 3) { spot.copy(this.w((d.n - (d.c + 1) / 2) * min(1.55, 9.5 / d.c), -1.3)); } if (s === 5) { spot.copy(q.p); if (hypot(d.pos.x - spot.x, d.pos.z - spot.z) < 0.5) { d.st = 0; return; } }
        d.t = min(1, (d.t || 0) + dt * 1.6); const l = min(1, dt * (s === 2 ? 7 : 4)); d.pos.x += (spot.x - d.pos.x) * l; d.pos.z += (spot.z - d.pos.z) * l; const h = K.gy(d.pos.x, d.pos.z), mv = hypot(d.pos.x - o.x, d.pos.z - o.z); run = mv > 0.012 ? 1 : 0; d.pos.y = damp(d.pos.y, max(h, spot.y) + run * abs(sin(t * 13 + d.i)) * 0.16 + sin(d.hop * PI) * 1.1 + (this.dance > 0 ? abs(sin(t * 7 + d.n * 0.8)) * 0.6 : 0), 16, dt); if (this.dance > 0) d.yaw += dt * 7; else d.yaw += angDiff(d.yaw, run ? atan2(d.pos.x - o.x, d.pos.z - o.z) : this.I.a0 + PI) * min(1, dt * 9); }
      d.g.scale.setScalar(sc); d.fly = this.dance > 0 ? 0.6 : 0; d.update(t, dt); });
  }
}
// 2 ---- farver: prik ballonen i den rigtige farve
class Color extends Game {
  constructor(K) { super(K, "color"); this.stage = { e: 0.42 }; this.B = Object.keys(COL).map((c) => { const b = balloon(c), t = this.tg(b.f, 0, -3, { c, r: 1.15, py: 3.1, pr: 1.35, ty: 1.75, say: ["is_" + c], b }); this.G.add(b.g); t.alt = 0.4; return t; }); this.idleSet(); }
  lay(l) { const n = l.length, P = arc(n, n > 3 ? 6.1 : 4.6, -3.6, n > 5 ? 2.4 : 1.8); this.B.forEach((t) => { const i = l.indexOf(t.c); t.on = i >= 0; t.b.g.visible = t.on; if (i < 0) return; [t.x, t.z] = P[i]; t.p = this.w(t.x, t.z); t.b.g.position.set(t.x, this.gh(t.x, t.z), t.z); t.s0 = n > 5 ? 0.86 : 1.08; t.s = t.s0; }); }
  idleSet() { this.lay(["red", "yellow", "blue", "green", "pink"]); }
  setup() { const a = [["red", "blue", "yellow"], ["red", "blue", "yellow", "green", "orange"], Object.keys(COL)][this.lv]; this.lay(shuf(a)); this.N = [4, 5, 6][this.lv]; const f = shuf(a); this.Q = [...f, ...shuf(a).filter((c) => c !== f[f.length - 1])].slice(0, this.N); this.intro = ["color0"]; }
  next() { const c = this.Q[this.n]; this.ask(["pop_" + c], this.B.find((t) => t.c === c), PIC.ball(c)); }
  right(t) { const { K } = this, p = t.p.clone().setY(t.p.y + 3.2); K.snd.play("bang", 0.9); K.fx.burst(p, 70, (i, r, a) => { const v = 2 + r() * 7; return { t: i % 3 ? 3 : 1, vx: cos(a) * v, vz: sin(a) * v, vy: r() * 9 - 1, g: 8, d: 1.5, s: 0.32, s1: 0.18, life: 1.6 + r(), vr: 6, col: FXC[t.c] }; }); K.fx.ring(p, FXC[t.c], 8); t.s = 0.001; t.on = false; this.later(1.9, () => { t.on = true; this.tween(0.7, (k) => (t.s = t.s0 * k)); K.snd.play("grow", 0.25, { p: 1.4 }); }); this.yes(t, ["is_" + t.c]); }
  tick(t) { this.B.forEach((b, i) => { b.b.f.position.y = 3.2 * (b.s0 || 1) + 0.16 * sin(t * 1.5 + i * 1.3); b.b.f.rotation.set(0.05 * sin(t * 1.1 + i), 0.16 * sin(t * 0.7 + i), 0.09 * sin(t * 1.3 + i * 2) + (b.sp.x - 1) * 0.6); }); }
}
// 3 ---- former: figurerne hopper selv ind i det hul, der passer
class Shape extends Game {
  constructor(K) { super(K, "shape"); this.M = this.put(machine(), 0, -6.1); this.stage = { e: 0.46, see: [[-5.9, 3.9, -5.6], [5.9, 3.9, -5.6]] }; this.F = SH2.map((n) => { const f = shapeMan(n), g = new T.Group(); g.add(f.g); this.G.add(g); return this.tg(f.g, 0, 0, { n, f, g, r: 1.05, py: 1.4, pr: 1.25, say: ["it_" + n] }); }); this.idleSet(); }
  lay(l) { const P = arc(l.length, l.length > 3 ? 5.8 : 4.1, -1.9, 1.5); this.F.forEach((t) => { const i = l.indexOf(t.n); t.on = i >= 0; t.g.visible = t.on; t.s = 1; t.home = 0; t.f.legs.visible = true; t.g.rotation.set(0, 0, 0); if (i < 0) return; [t.x, t.z] = P[i]; t.p = this.w(t.x, t.z); t.g.position.set(t.x, this.gh(t.x, t.z), t.z); }); }
  idleSet() { this.lay(shuf(SH2)); }
  setup() { const a = [["circle", "tri", "sq"], SH2, SH2][this.lv]; this.lay(shuf(a)); this.Q = shuf(a); this.N = a.length; this.intro = ["shape0"]; }
  next() { const n = this.Q[this.n]; this.ask(["wh_" + n], this.F.find((t) => t.n === n), PIC.shape(n)); }
  right(t) {
    const { K } = this, g = t.g, a = g.position.clone(), i = SH2.indexOf(t.n), b = V((i - 2) * 2.36, this.M.position.y + 2.15 - 1.18, -6.1 + 0.62); t.on = false; K.snd.boing(1.1); this.tween(0.95, (k) => { g.position.set(lerp(a.x, b.x, k), lerp(a.y, b.y, k) + sin(k * PI) * 3.4, lerp(a.z, b.z, k)); t.s = lerp(1, 0.88, k); g.children[0].rotation.x = 0; t.f.f.rotation.z = smooth(0, 1, k) * TAU; }, () => { t.f.f.rotation.z = 0; t.home = 1; t.f.legs.visible = false; t.sp.v = 5; K.snd.clang(); const p = this.w(b.x, b.z, 2.4); K.fx.stars(p, 24); K.fx.ring(p, [1.8, 1.6, 0.6], 5); K.shake(0.25); }); this.yes(t, ["it_" + t.n], { min: 2.2 });
  }
  end() { const { K } = this; for (let i = 0; i < 5; i++) this.later(0.2 + i * 0.35, () => { K.snd.play("pop", 0.6); for (const x of [-5.2, 5.2]) K.fx.confetti(this.w(x, -6.4, 5.8), 26, 11); }); }
  tick(t) { this.F.forEach((q, i) => { if (q.home) { q.f.f.position.y = 1.32; q.f.f.rotation.y = 0.1 * sin(t * 2 + i); } else { q.f.f.position.y = 1.32 + abs(sin(t * 2.6 + i * 1.1)) * 0.15; q.f.f.rotation.y = 0.22 * sin(t * 1.3 + i); } }); }
}
// 4 ---- stor og lille: væk æggene, og byg et tårn
class Size extends Game {
  constructor(K) {
    super(K, "size"); this.stage = { e: 0.46, see: [[0, 2.6, -5]] }; this.E = [["big", 1.62, 0x8a5cff], ["small", 0.62, 0xff62ae]].map(([n, k, c]) => { const e = egg(c), g = new T.Group(); g.add(e); this.G.add(g); const t = this.tg(e, 0, 0, { n, g, k, s: k, r: n === "big" ? 1.7 : 0.95, py: k * 1.1, pr: n === "big" ? 1.9 : 1.1, say: ["s_" + n] }); t.d = new Duck(K.scene, n === "big" ? 1 : 4); t.d.g.visible = false; t.d.k = k; t.d.show = 0; return t; });
    this.post = this.put(post(), 0, -5.0); this.R = [["big", 1.42, 0x1f7bf2], ["mid", 1.02, 0xffc800], ["small", 0.62, 0xf5222d]].map(([n, r, c]) => { const m = ring(r, c), g = new T.Group(); g.add(m); this.G.add(g); return this.tg(m, 0, 0, { n, g, r: r + 0.25, py: 0.5, pr: r + 0.4, say: ["s_" + n], ring: 1 }); }); this.idleSet();
  }
  eggs(v) { const s = RND() < 0.5 ? 1 : -1; this.E.forEach((t, i) => { t.on = v; t.g.visible = v; t.s = t.k; t.g.rotation.set(0, 0, 0); if (!v) return; t.x = (i ? 1 : -1) * s * 3.3; t.z = -2; t.p = this.w(t.x, t.z); t.g.position.set(t.x, this.gh(t.x, t.z), t.z); t.sp.x = 0.2; }); if (v) this.K.snd.pop(); }
  rings(v) { const P = shuf([[-4.4, -0.6], [0, -0.6], [4.4, -0.6]]); this.R.forEach((t, i) => { t.on = v; t.g.visible = v; t.up = 0; if (!v) return; [t.x, t.z] = P[i]; t.p = this.w(t.x, t.z); t.g.position.set(t.x, this.gh(t.x, t.z), t.z); t.sp.x = 0.3; }); this.post.visible = true; }
  idleSet() { this.eggs(true); this.rings(true); this.R.forEach((t, i) => { t.on = false; t.g.position.set(0, this.post.position.y + 0.26 + i * 0.68, -5); }); this.E.forEach((t) => (t.d.show = 0)); }
  setup() { this.Q = [["big", "small"], ["small", "big", "small"], ["big", "small", "small"]][this.lv]; this.M = this.Q.length; this.N = this.M + 3; this.intro = ["size0"]; this.eggs(true); this.R.forEach((t) => { t.on = false; t.g.visible = false; }); }
  next() { if (this.n < this.M) { const k = this.Q[this.n]; this.eggs(true); return this.ask(["egg_" + k], this.E.find((t) => t.n === k), PIC.egg(k === "big")); } if (this.n === this.M) { this.eggs(false); this.rings(true); } const k = ["big", "mid", "small"][this.n - this.M]; this.ask([this.n === this.M ? "tower" : null, "ring_" + k], this.R.find((t) => t.n === k), PIC.ring(k)); }
  right(t) {
    const { K } = this; t.on = false; if (t.ring) { const i = this.n - this.M, a = t.g.position.clone(), y = this.post.position.y + 0.26 + i * 0.68; K.snd.whoosh(0.5); this.tween(0.9, (k) => t.g.position.set(lerp(a.x, 0, smooth(0, 0.7, k)), k < 0.7 ? lerp(a.y, 4.6, smooth(0, 0.6, k)) : lerp(4.6, y, smooth(0.7, 1, k)), lerp(a.z, -5, smooth(0, 0.7, k))), () => { K.snd.clang(); K.snd.note("piano", 72 + i * 4, 0.7); K.fx.stars(this.w(0, -5, 1 + i), 16); t.sp.v = 5; }); return this.yes(t, ["s_" + t.n], { min: 2 }); }
    K.snd.play("crack", 0.6, { p: t.n === "big" ? 0.8 : 1.4 }); const g = t.g; this.tween(0.7, (k) => { g.rotation.z = sin(k * 40) * 0.16 * k; g.rotation.x = cos(k * 34) * 0.1 * k; }, () => { g.visible = false; K.snd.play("crack", 0.8, { p: t.n === "big" ? 0.9 : 1.5 }); const p = t.p.clone().setY(t.p.y + t.k); K.fx.burst(p, 26, (i, r, a) => ({ t: 3, vx: cos(a) * 4 * r(), vz: sin(a) * 4 * r(), vy: 3 + r() * 4, g: 10, s: 0.4 * t.k, s1: 0.3, life: 1.4, vr: 6, col: t.n === "big" ? FXC.purple : FXC.pink })); K.fx.hearts(p, 8); const d = t.d; d.pos.copy(t.p); d.show = 3.2; d.sq.x = 0.4; d.sq.v = 8; d.quack = 1; d.yaw = this.I.a0 + PI; K.snd.quack(t.n === "big" ? 0.6 : 1.75); this.later(0.9, () => { d.quack = 1; K.snd.quack(t.n === "big" ? 0.6 : 1.8); }); }); this.yes(t, [0.4, "s_" + t.n], { min: 3.5 });
  }
  tick(t, dt) { for (const e of this.E) { const d = e.d; d.show = max(0, d.show - dt); d.g.visible = d.show > 0; if (e.g.visible && !this.lock) e.g.rotation.z = 0.05 * sin(t * 2 + e.k * 3) + (sin(t * 0.9 + e.k) > 0.9 ? 0.06 * sin(t * 40) : 0); if (d.show > 0) { d.pos.y = e.p.y + abs(sin(t * 6)) * 0.35 * e.k; d.g.scale.setScalar(max(0.01, e.k * 1.15 * smooth(0, 0.35, d.show))); d.yaw += sin(t * 4) * dt * 2; d.update(t, dt); } } }
}
// 5 ---- dyr: hvem siger muh?
const ANI = { cow: "cow", pig: "pig", sheep: "sheep", dog: "dog", cat: "cat" };
class Animal extends Game {
  constructor(K) { super(K, "animal"); this.A = Object.keys(ANI).map((k) => { const a = animal(k), g = new T.Group(); g.add(a.g); a.base = a.g.scale.x; this.G.add(g); return this.tg(a.g, 0, 0, { k, a, g, s: a.base, r: 1.25, py: 1.2, pr: 1.4, say: ["a_" + k] }); }); this.idleSet(); }
  lay(l) { const P = arc(l.length, l.length > 3 ? 6 : 4.4, -3.4, 2.4); this.A.forEach((t) => { const i = l.indexOf(t.k); t.on = i >= 0; t.g.visible = t.on; if (i < 0) return; [t.x, t.z] = P[i]; t.p = this.w(t.x, t.z); t.g.position.set(t.x, this.gh(t.x, t.z), t.z); t.g.rotation.y = -t.x * 0.07; }); }
  idleSet() { this.lay(Object.keys(ANI)); }
  setup() { const all = Object.keys(ANI), a = this.lv ? all : shuf(all).slice(0, 3); this.lay(shuf(a)); this.N = [3, 5, 5][this.lv]; this.Q = shuf(a).slice(0, this.N); this.intro = ["animal0"]; }
  next() { const k = this.Q[this.n]; this.ask(this.lv > 1 ? ["sfx:" + k, 0.4, "sfx:" + k] : ["who_" + k, "sfx:" + k], this.A.find((t) => t.k === k), PIC.ear()); }
  voice(t, v = 0.85) { t.a.talk = 0.9; this.K.snd.play(t.k, v, { j: 0.03 }); const p = this.w(t.x, t.z + 0.9, 2.2); for (let i = 0; i < 3; i++) this.K.fx.add({ x: p.x + (i - 1) * 0.5, y: p.y, z: p.z, t: 7, vy: 1.4, s: 0.2, s1: 0.6, life: 1.1, r: 0, col: [[2.4, 0.7, 0.9], [0.5, 1.6, 2.3], [2.3, 1.7, 0.3]][i] }); }
  wrong(t) { const { K } = this; K.oops(t); if (this.q.wrong >= 2) this.help(); this.later(LEN("a_" + t.k) + 0.15, () => this.voice(t, 0.7)); K.say([...t.say, 1.1, ...this.q.say]); }
  right(t) { t.a.dance = 3; this.voice(t); this.later(1.9, () => t.a.dance > 0 && this.voice(t, 0.6)); for (const o of this.A) if (o !== t) o.a.dance = 1.2; this.yes(t, [0.5, "a_" + t.k], { min: 3 }); }
  tick(t, dt) { for (const q of this.A) if (q.g.visible) { q.a.update(dt); if (!this.on && !this.done && RND() < dt * 0.02 && this.K.near(this.I)) this.voice(q, 0.35); } }
}
// 6 ---- musik: se, hør og gør efter
const PADS = [["red", 72], ["yellow", 76], ["green", 79], ["blue", 84]];
class Music extends Game {
  constructor(K) { super(K, "music"); const P = [[-5, -0.4], [-1.8, -3.5], [1.8, -3.5], [5, -0.4]]; this.B = PADS.map(([c, m], i) => { const b = pad(COL[c]); this.put(b.g, ...P[i]); K.W.discs.push({ x: this.w(...P[i]).x, z: this.w(...P[i]).z, r: 1.35, top: () => b.g.position.y + this.I.y + 0.34, I: this.I }); return this.tg(b.g, ...P[i], { c, m, b, r: 1.2, py: 0.4, pr: 1.5, li: 0, dwell: 0.12 }); }); this.SP = [-4.4, 4.4].map((x) => { const s = speaker(); this.put(s.g, x, -6.4); s.g.rotation.y = -x * 0.07; return s; }); this.pu = 0; }
  setup() { this.L = [[2, 2, 3], [3, 3, 4], [4, 4, 5]][this.lv]; this.N = 3; this.intro = ["music0"]; this.B.forEach((t) => (t.on = true)); }
  next() { const n = this.L[this.n]; this.S = []; while (this.S.length < n) { const i = (RND() * 4) | 0; if (i !== this.S[this.S.length - 1]) this.S.push(i); } this.k = 0; this.show([]); }
  light(t, v = 0.85) { t.li = 1; t.sp.v = 5; this.pu = 1; this.K.snd.note("piano", t.m, v); const p = t.p; this.K.fx.ring(V(p.x, p.y + 0.6, p.z), FXC[t.c], 4); this.K.fx.add({ x: p.x, y: p.y + 1, z: p.z, t: 7, vy: 2.4, s: 0.3, s1: 0.8, life: 1.2, r: 0, col: FXC[t.c] }); }
  show(say) { this.lock = 1; this.q = null; this.k = 0; this.B.forEach((t) => (t.hint = 0)); let at = say.length ? this.K.say(say) + 0.2 : 0.3; const g = this.lv > 1 ? 0.55 : 0.72; for (const i of this.S) { this.later(at, () => this.light(this.B[i])); at += g; } this.later(at + 0.1, () => { this.lock = 0; this.turn(true); }); }
  turn(say) { this.ask(say ? ["yourturn"] : [], this.B[this.S[this.k]], PIC.note(), { show: 1 }); }
  repeat() { if (!this.q) return; const h = this.q.helped; this.show([]); if (h) this.later(this.S.length * 0.75 + 0.6, () => this.help()); }
  wrong(t) { this.light(t, 0.4); this.K.oops(t, 0.5); const w = (this.bad = (this.bad || 0) + 1); this.show(["lookagain"]); if (w > 1) this.later(LEN("lookagain") + this.S.length * 0.75 + 0.6, () => this.help()); }
  right(t) { const { K } = this; this.light(t); this.k++; if (this.k < this.S.length) { const h = this.bad > 1; this.lock = 0; this.turn(false); if (h) this.help(); return; } this.bad = 0; this.S.forEach((i, j) => this.later(0.5 + j * 0.16, () => this.light(this.B[i], 0.6))); K.friendsDance(3); this.later(0.45, () => this.yes(null, [this.n === 1 ? "remember" : null], { min: 2.4 })); }
  tick(t, dt) { this.pu = max(0, this.pu - dt * 3); for (const q of this.B) { q.li = max(0, q.li - dt * 2.4); q.b.u.uFlash.value = q.li * 0.55 + (q.hint ? 0.12 + 0.1 * sin(t * 7) : 0); } for (const s of this.SP) { const k = 1 + this.pu * 0.18 * abs(sin(t * 26)); s.c.scale.set(k, k, 1 + this.pu * 0.6); s.g.scale.set(1, 1 + this.pu * 0.06, 1); } }
}
// 7 ---- farveblanding: hop i to farver og bliv til en ny
const MIX = { "red+yellow": "orange", "blue+yellow": "green", "blue+red": "purple" };
class Mix extends Game {
  constructor(K) { super(K, "mix"); this.stage = { e: 0.5, see: [[-6, 0, -7], [6, 0, -7], [0, 4.6, -7]] }; this.RB = rainbow(); this.put(this.RB.g, 0, -7.0, -0.5); this.gk = 1; this.gt = 1; this.B = [["red", -4.8, -0.8], ["yellow", 0, -3.0], ["blue", 4.8, -0.8]].map(([c, x, z]) => { const p = pool(c); this.put(p, x, z); return this.tg(null, x, z, { c, r: 1.35, py: 0.4, pr: 1.7 }); }); }
  setup() { this.N = 3; this.got = []; this.a = null; this.intro = ["mix0"]; this.gt = 1; this.RB.arcs.forEach((a) => (a.t = 1)); this.K.paint(null); this.Q = shuf(["orange", "green", "purple"]); }
  next() { this.a = null; this.K.paint(0xf1f1ee); const left = this.Q.filter((c) => !this.got.includes(c)); this.aim = this.lv ? left[0] : null; const m = this.aim || left[0], [a, b] = Object.entries(MIX).find(([, v]) => v === m)[0].split("+"); this.ask(this.aim ? ["can_" + this.aim] : [this.n ? "onemore" : null], this.B.filter((t) => t.c === a || t.c === b), this.aim ? PIC.mix(m) : PIC.drops(), { show: 1 }); }
  hit(t) {
    if (!this.on || this.lock || !this.q) return false; const { K } = this, p = t.p.clone().setY(t.p.y + 0.4); this.q.idle = 0; if (this.a === t.c) { K.fx.burst(p, 10, (i, r, a) => ({ t: 5, vx: cos(a) * 2, vz: sin(a) * 2, vy: 2 + r() * 2, g: 13, s: 0.2, s1: 0.05, life: 0.6, col: FXC[t.c] })); return false; }
    K.snd.splash(); K.hop(9); K.fx.burst(p, 46, (i, r, a) => { const v = 1 + r() * 3.4; return { t: 5, vx: cos(a) * v, vz: sin(a) * v, vy: 3 + r() * 5, g: 13, s: 0.16 + r() * 0.2, s1: 0.05, life: 0.9, col: FXC[t.c] }; });
    if (!this.a) { this.a = t.c; K.paint(COL[t.c]); const m = this.aim, ok = !m || Object.entries(MIX).find(([, v]) => v === m)[0].includes(t.c); const mk = (b) => MIX[[t.c, b.c].sort().join("+")]; let good = this.B.filter((b) => b.c !== t.c && (ok && m ? mk(b) === m : !this.got.includes(mk(b)))); if (!good.length) good = this.B.filter((b) => b.c !== t.c); this.q.ok = good; for (const b of this.B) b.hint = 0; this.q.say = ["onemore"]; this.q.helped = 0; K.say(["be_" + t.c, "onemore"]); return true; }
    const c = MIX[[this.a, t.c].sort().join("+")]; this.lock = 1; for (const b of this.B) b.hint = 0; this.later(0.35, () => { K.paint(COL[c]); K.snd.morph(); K.fx.ring(K.P.pos.clone().setY(K.P.pos.y + 1), FXC[c], 7); });
    const miss = this.got.includes(c) || (this.aim && this.aim !== c); if (miss) { K.say([0.4, "mk_" + c]); this.a = null; this.later(LEN("mk_" + c) + 1.1, () => this.next()); return true; }
    this.got.push(c); this.later(0.5, () => { this.gt = 1 - this.got.length / 3; const a = this.RB.arcs.find((q) => q.k === c); a.t = 0; K.snd.grow(1); for (let i = 0; i < 40; i++) { const u = (i / 39) * PI, r = 4.3 + 0.78 * this.RB.arcs.indexOf(a), w = this.w(cos(u) * r, -7, sin(u) * r - 0.5); K.fx.add({ x: w.x, y: w.y, z: w.z, t: 1, vy: 1, s: 0.7, life: 1 + i * 0.02, vr: 3, col: FXC[c] }); } for (const f of K.W.flowers) if (f.I === this.I && !f.open && RND() < 0.45) this.later(RND() * 1.2, () => { f.open = 1; f.sp.v = 5; K.snd.bloom(); }); this.yes(null, ["mk_" + c, this.got.length === 3 ? "colorsback" : null], { min: 3.4, pic: PIC.mix(c) }); }); return true;
  }
  end() { this.later(3, () => this.K.paint(null)); } idleSet() { this.K.paint(null); }
  tick(t, dt) { this.gk = damp(this.gk, this.gt, 1.6, dt); this.K.W.gray.value = this.gk < 0.004 ? 0 : this.gk; for (const a of this.RB.arcs) { a.u.value = damp(a.u.value, a.t ?? 1, 2, dt); a.o.scale.setScalar(1 + (1 - a.u.value) * 0.02 * sin(t * 3)); } }
}
// 8 ---- tal: hop på tallene i rækkefølge, tæl ned, og send raketten af sted
class Numbers extends Game {
  constructor(K) { super(K, "number"); this.stage = { e: 0.5, see: [[0, 4, -6.6]] }; this.R = rocket(); this.put(this.R, 0, -6.6, 0.25); const base = mesh("rktb", () => {}); this.put(base, 0, -6.6); this.ST = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => { const s = stone(n); this.G.add(s.g); return this.tg(s.g, 0, 0, { n, st: s, r: 1.05, py: 0.8, pr: 1.35, li: 0, say: ["n" + n], dwell: 0.08 }); }); this.ST.forEach((t) => K.W.discs.push({ x: 1e6, z: 1e6, r: 1.15, top: () => this.I.y + t.g0 + 0.42, I: this.I, t })); this.fl = 0; this.idleSet(); }
  lay(l) { const P = arc(l.length, 6.1, -2.9, 2.6); this.ST.forEach((t) => { const i = l.indexOf(t.n), d = this.K.W.discs.find((q) => q.t === t); t.on = i >= 0; t.o.visible = t.on; t.lit = 0; if (i < 0) { d.x = 1e6; return; } [t.x, t.z] = P[i]; t.p = this.w(t.x, t.z); t.g0 = this.gh(t.x, t.z); t.o.position.set(t.x, t.g0, t.z); d.x = t.p.x; d.z = t.p.z; }); }
  idleSet() { this.lay([1, 2, 3, 4, 5]); this.fl = 0; this.R.visible = true; this.R.position.y = this.gh(0, -6.6) + 0.25; }
  setup() { this.idleSet(); const a = this.lv > 1 ? [6, 7, 8, 9, 10] : [1, 2, 3, 4, 5]; this.lay(this.lv ? shuf(a) : a); this.Q = a; this.N = 5; this.intro = ["num0"]; }
  next() { const n = this.Q[this.n]; this.ask(["num" + n], this.ST.find((t) => t.n === n), PIC.num(n)); }
  right(t) { const { K } = this; t.lit = 1; t.li = 1; t.sp.v = 6; K.snd.note("piano", 72 + [0, 2, 4, 5, 7][this.n], 0.7); K.big(t.n); K.hop(6); const last = this.n === this.N - 1; this.yes(t, ["n" + t.n], { quiet: !last && this.n % 2 === 0, min: last ? 1.6 : 1.5, pic: PIC.num(t.n) }); }
  // Nedtælling: tallene slukkes et ad gangen, og raketten letter
  finish() {
    if (this.fl || this.done) return; const { K } = this; this.fl = 0.001; this.lock = 1; this.on = true; const l = ["countdown", 0.2]; let at = LEN("countdown") + 0.3; for (const n of [...this.Q].reverse()) { l.push("n" + n, 0.25); this.later(at, () => { K.big(n, this.w(0, -5.5, 3.4), 2.2); K.snd.beep?.(n / 10); const t = this.ST.find((q) => q.n === n); t.li = 1; t.lit = 0; t.sp.v = 5; K.shake(0.12); }); at += LEN("n" + n) + 0.37; } l.push("start", 0.3, "rocketfly"); K.say(l); this.later(at + 0.1, () => { this.fl = 1; this.v = 0; K.snd.rocket(); K.shake(0.7); K.friendsDance(4); }); this.later(at + 4.2, () => { this.on = false; super.finish(); });
  }
  tick(t, dt) {
    const { K } = this; for (const q of this.ST) { q.li = max(0, q.li - dt * 1.6); q.st.u.uFlash.value = q.li * 0.5 + (q.lit ? 0.1 + 0.05 * sin(t * 4 + q.n) : 0) + (q.hint ? 0.12 + 0.1 * sin(t * 7) : 0); q.st.up.position.y = 1.35 + 0.1 * sin(t * 2.2 + q.n) + q.li * 0.6; } const R = this.R, y0 = this.gh(0, -6.6) + 0.25;
    if (this.fl >= 1 && this.fl < 9) { this.fl += dt; this.v = min(26, this.v + dt * 9); R.position.y += this.v * dt; R.rotation.y += dt * 1.2; const p = this.w(0, -6.6, R.position.y - y0 + 0.3); for (let i = 0; i < 3; i++) K.fx.add({ x: p.x + (RND() - 0.5) * 0.7, y: p.y, z: p.z + (RND() - 0.5) * 0.7, t: i ? 0 : 1, vx: (RND() - 0.5) * 3, vz: (RND() - 0.5) * 3, vy: -5 - RND() * 3, d: 1, s: i ? 0.6 : 0.5, s1: i ? 1.8 : 0.1, life: i ? 1.3 : 0.6, a: 0.8, col: i ? [1.2, 1.15, 1.1] : [3, 1.6, 0.3] }); if (this.fl > 7) R.visible = false; } else if (this.fl && this.fl < 1) { R.position.x = 0.04 * sin(t * 60); if (RND() < dt * 20) K.fx.dust(this.w(0, -6.6, 0.4), 2, 1.4); } else R.position.x = 0;
  }
}
// 9 ---- kroppen: kild Kæmperobotten det rigtige sted
class Body extends Game {
  constructor(K) { super(K, "body"); this.still = 1; this.stage = { e: 0.1 }; const mk = (n, ps, pr) => { const t = { n, ps, pr, x: ["foot", "tummy", "head", "mouth", "hand"].indexOf(n), z: 0, r: 0, on: true, o: null, hint: 0, s: 1, sp: new Spring(1, 200, 9), say: ["bi_" + n], p: V(), py: 0 }; this.T.push(t); return t; }, g = K.giant, L = (o, x, y, z) => o.localToWorld(V(x, y, z)); mk("tummy", () => [L(g.body, 0, 0.26, 0.42)], 2.0); mk("mouth", () => [L(g.headM, 0, -0.13, 0.52)], 1.15); mk("head", () => [L(g.headM, 0, 0.42, 0.2)], 1.9); mk("hand", () => [L(g.side[0].hand, 0, -0.2, 0), L(g.magnet, 0, -0.45, 0)], 1.5); mk("foot", () => g.side.map((s) => L(s.foot, 0, -0.1, 0.12)), 1.5); }
  setup() { const a = ["tummy", "head", "foot", "hand", "mouth"]; this.Q = this.lv ? shuf(a) : a; this.N = [4, 5, 5][this.lv]; this.intro = ["body0"]; }
  next() { const n = this.Q[this.n]; this.ask(["b_" + n], this.T.find((t) => t.n === n), PIC.bot(n)); }
  hit(t) { if (this.q && t.n === "mouth" && this.q.ok[0].n === "head") t = this.q.ok[0]; return super.hit(t); }
  toss(t) { const { K } = this, l = t.ps(), p = l.sort((a, b) => a.distanceTo(K.P.pos) - b.distanceTo(K.P.pos))[0], a = K.P.pos.clone().setY(K.P.pos.y + 1.6); t.p = p.clone(); t.py = 0; for (let i = 0; i < 14; i++) { const k = i / 13; K.fx.add({ x: lerp(a.x, p.x, k), y: lerp(a.y, p.y, k) + sin(k * PI) * 1.2, z: lerp(a.z, p.z, k), t: 1, s: 0.5, life: 0.3 + k * 0.5, vr: 4, col: [2.6, 1.7, 0.4] }); } return p; }
  wrong(t) { this.toss(t); this.K.giant.play("curious", 1); super.wrong(t); }
  right(t) { const { K } = this, p = this.toss(t), g = K.giant; K.hop(8); this.later(0.25, () => { g.play("giggle", 2.2); g.setMood("joy", 2.4); K.snd.play("haha", 0.9); K.fx.hearts(p, 14); K.fx.stars(p, 26); K.shake(0.3); }); this.yes(t, [0.9, "bi_" + t.n, this.n === 1 ? "tickled" : null], { min: 3.2 }); }
  tick(t, dt) { for (const q of this.T) { const mark = q.hint || (this.on && this.cur === q); if (mark && RND() < dt * 12) for (const p of q.ps()) this.K.fx.add({ x: p.x, y: p.y, z: p.z + 0.8, t: 6, s: 0.6, s1: q.pr * 2.1, life: 0.55, r: 0, col: [2.6, 1.9, 0.4] }); } }
}
export const makeGames = (K) => ({ count: new Count(K), color: new Color(K), shape: new Shape(K), size: new Size(K), animal: new Animal(K), music: new Music(K), mix: new Mix(K), number: new Numbers(K), body: new Body(K) });
