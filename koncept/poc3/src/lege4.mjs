/* Tre lege på hjul: brandbilen Bruno, politibilen Pip og toget Futte. De styres som Rulle: kun pilene (eller en finger),
   kameraet står stille, og man kan hverken falde ned eller tabe. Bruno sprøjter selv, når han er tæt på en flamme */
import { T, V, PI, TAU, sin, cos, abs, min, max, hypot, lerp, damp, clamp, angDiff, atan2 } from "../../poc2/src/core.mjs";
import { animal, FXC } from "./ting.mjs";
import { Duck } from "./world.mjs";
import { PIC } from "./billeder.mjs";
import { LEN } from "./audio.mjs";
import { Game, shuf } from "./lege.mjs";
import { Rain, pil } from "./rulle.mjs";
import { Bil, Tog, flame, husM, dam, stationM, skinner, draabe } from "./biler.mjs";
const RND = Math.random, FARV = ["red", "blue", "yellow", "green"], DYR = ["cow", "pig", "sheep", "dog", "cat"], c = (n) => ({ c: n }), b = (n) => ({ b: n });
const SPOT = [[-6.4, -1.4], [6.4, -1.4], [-5.8, 2.6], [5.8, 2.6], [-2.4, 4.3], [2.4, 4.3], [-3.5, -3.1], [3.5, -3.1], [0, 1.6], [-3.1, 0.9], [3.1, 0.9]], AX = 7.4, AZ = 4.9, V0 = 5.4;
const wrap = (g, f) => { const G = new T.Group(), F = new T.Group(); g.add(G); G.add(F); f(F); return [G, F]; };

// Fælles for alt, der kører
class Hjul extends Game {
  constructor(K, id) { super(K, id); this.drive = 1; this.stage = { e: 0.6 }; this.x = 0; this.z = 1; this.vx = this.vz = this.yaw = this.sp = 0; this.goal = null; this.A = pil(); this.A.castShadow = false; this.A.visible = false; this.G.add(this.A); this.top = [[-1.6, 4.4, -6.6], [1.6, 4.4, -6.6]]; }
  // Hele banen er altid i billedet, så kameraet aldrig behøver at flytte sig
  pts() { return (this.fp ||= [[-8.8, 0, 0], [8.8, 0, 0], [-6.6, 0, 4.2], [6.6, 0, 4.2], [0, 0, 6], [-8, 2.4, -2.5], [8, 2.4, -2.5], ...this.top].map(([x, y, z]) => { const [a, q] = this.K.W.at(this.I, x, z); return V(a, this.I.y + y, q); })); }
  keysOut() {} step() {}
  thing(k, f, d) { const [g, q] = wrap(this.G, f), t = this.tg(q, 0, 0, { k, g, f: q, ...d }); t.on = false; g.visible = false; return t; }
  at(t, x, z, y = 0) { t.x = x; t.z = z; t.p = this.w(x, z, y); t.g.position.set(x, this.gh(x, z) + y, z); t.g.rotation.set(0, 0, 0); t.g.visible = t.on = true; t.s = 1; t.sp.x = 0.2; t.in = 0; t.f.position.set(0, 0, 0); t.f.rotation.set(0, 0, 0); return t; }
  hide(l = this.T) { for (const t of l) { t.on = false; if (t.g && !t.fast) t.g.visible = false; } }
  free(n, gap) { const o = []; for (const lim of [3.9, 3.1, 2.5]) for (const p of shuf(SPOT)) { if (o.length >= n) return o; if (o.includes(p) || hypot(p[0] - this.x, p[1] - this.z) < lim || o.some((q) => hypot(q[0] - p[0], q[1] - p[1]) < gap)) continue; o.push(p); } return o; }
  // Det første sted er det rigtige svar. Vejen derhen er altid fri for de andre
  way(n) { let best = null, bs = -1; for (let i = 0; i < 40 && bs < 2.9; i++) { const l = this.free(n, 4), [x, z] = l[0], dx = x - this.x, dz = z - this.z, L = dx * dx + dz * dz; let m = 9; for (const p of l.slice(1)) { const k = clamp(((p[0] - this.x) * dx + (p[1] - this.z) * dz) / L); m = min(m, hypot(p[0] - this.x - dx * k, p[1] - this.z - dz * k)); } if (l.length === n && m > bs) { bs = m; best = l; } } this.clear = bs; return best || this.free(n, 3); }
  ask(...a) { super.ask(...a); this.armed = 0.25; this.p0 = [this.x, this.z]; }
  pos(y = 0) { return this.w(this.x, this.z, y); }
  go(p) { this.goal = p ? this.G.worldToLocal(p.clone()) : null; }
  setup() { this.idleSet(); this.hide(); this.show = 0; this.x = 0; this.z = 1; this.vx = this.vz = this.yaw = this.sp = 0; this.goal = null; this.rounds = this.R3[this.lv]; this.N = this.rounds.length; this.lc = null; }
  // Farver og dyr skifter hver gang, så svaret aldrig er det samme to gange i træk
  pickN(l, n) { const o = shuf(l).slice(0, n); if (o[0].key0 === this.lc) o.push(o.shift()); this.lc = o[0].key0; return o; }
  // Ét stykke fundet: tallet hopper op, og stemmen tæller
  one(t) { const { K } = this, k = ++this.got; t.on = false; t.hint = 0; this.q.idle = 0; this.q.ok = this.q.ok.filter((a) => a !== t); K.snd.right(k - 1); K.big(k, this.pos(3)); K.say(["n" + k]); return k; }
  fart(big) { const { K } = this, a = this.I.a0 + PI + this.yaw, d = V(-sin(a), 0, -cos(a)), p = this.pos(0.9).addScaledVector(d, 2); K.snd.play(big ? "lang" : ["pf", "pip"][(RND() * 2) | 0], 0.9); K.spas.puff(p, d, big ? 24 : 13, big ? 1.4 : 1); this.car.sq.v = big ? 8 : 5; K.snd.play("kids", 0.4, { at: 0.35 }); K.hero().play("giggle", 1.1); K.hero().setMood("joy", 1.4); }
  // Mellemrum: hornet, og bagefter en lille prut
  honk() { if (!this.on || this.hk > 0) return; this.hk = 1.4; this.horn(); this.later(0.75, () => this.fart()); }
  input() {
    const k = this.K.arrows(), l = hypot(...k); if (l) { this.goal = null; if (this.q) this.q.idle = 0; return [k[0] / l, k[1] / l]; } const a = this.K.aim(this.I.y + 0.6); if (a) this.go(a); if (!this.goal) return [0, 0];
    const dx = this.goal.x - this.x, dz = this.goal.z - this.z, d = hypot(dx, dz); if (d < 0.35) { this.goal = null; return [0, 0]; } const s = min(1, d * 0.5 + 0.25); if (this.q) this.q.idle = 0; return [(dx / d) * s, (dz / d) * s];
  }
  finish() { if (this.done || this.show) return; this.show = 1; this.goal = null; this.hide(this.T.filter((t) => t.k !== "h")); const { K } = this, d = K.say([this.bravo]); K.pic(null); this.dance = d + 4.2; K.friendsDance(d + 3); K.snd.play("yay", 0.7); this.horn(); this.later(d + 0.5, () => this.fart(1)); this.party?.(d); this.later(d + 4.2, () => { this.dance = 0; super.finish(); }); }
  stop() { this.dance = 0; this.vx = this.vz = this.sp = 0; this.K.snd.motor(0); super.stop(); }
  mark(t) { const q = this.q, tar = q && (q.show || q.helped) && !this.lock ? q.ok.reduce((m, a) => (!m || this.far(a) < this.far(m) ? a : m), null) : null; this.A.visible = !!tar; if (tar) this.A.position.set(tar.x, this.gh(tar.x, tar.z) + (tar.top || 2.4) + abs(sin(t * 5)) * 0.35, tar.z); }
  far(a) { return hypot(a.x - this.x, a.z - this.z); }
}
// Biler: kører frit rundt på pladsen
class Koerer extends Hjul {
  constructor(K, id, brand) { super(K, id); this.car = new Bil(this.G, brand); this.car.g.scale.setScalar(1.12); }
  tick(t, dt) {
    const { K, car } = this; this.hk = max(0, (this.hk || 0) - dt); this.armed = max(0, (this.armed || 0) - dt); let ix = 0, iz = 0; if (this.on && !(this.dance > 0)) [ix, iz] = this.input();
    if (this.dance > 0) { this.dance -= dt; const a = t * 1.7, gx = cos(a) * 3.6 - this.x, gz = 0.6 - sin(a) * 2.7 - this.z, l = hypot(gx, gz) || 1, s = min(1, l) * 1.05; ix = (gx / l) * s; iz = (gz / l) * s; } const mvg = hypot(ix, iz) > 0.1; if (mvg !== this.wm) { car.start(mvg); this.wm = mvg; }
    this.vx = damp(this.vx, ix * V0, mvg ? 7 : 9, dt); this.vz = damp(this.vz, iz * V0, mvg ? 7 : 9, dt); let x = this.x + this.vx * dt, z = this.z + this.vz * dt; { const e = hypot(x / AX, z / AZ); if (e > 1) { x /= e; z /= e; } }
    if (this.on) for (const a of this.T) { const home = a.k === "h", dx = x - a.x, dz = z - a.z, d = hypot(dx, dz) || 0.01; if (!a.on && !(home && a.solid)) continue; if (a.k === "c") { if (d < this.reach && !this.armed && (!this.p0 || hypot(x - this.p0[0], z - this.p0[1]) > 0.5)) { this.p0 = null; this.hit(a); } continue; } const r = a.r + 1.45; if (d < r) { x = a.x + (dx / d) * r; z = a.z + (dz / d) * r; } if (d < r + 0.06) { if (!a.in && a.on && this.q && !this.lock && !this.armed) { a.in = 1; this.hit(a); } } else if (d > r + 0.7) a.in = 0; }
    { const e = hypot(x / (AX + 0.6), z / (AZ + 0.6)); if (e > 1) { x /= e; z /= e; } } const ox = this.x, oz = this.z; this.x = x; this.z = z; this.sp = damp(this.sp, hypot(x - ox, z - oz) / max(dt, 0.001), 12, dt); if (mvg) this.yaw += angDiff(this.yaw, atan2(ix, iz)) * min(1, dt * 9); else if (this.on && this.q?.idle > 2.5) this.yaw += angDiff(this.yaw, 0) * min(1, dt * 3);
    car.g.position.set(x, this.gh(x, z), z); car.g.rotation.y = this.yaw; car.update(t, dt, this.sp); K.snd.motor(this.on ? min(1, this.sp / V0) : 0); if (this.sp > 2 && RND() < dt * 14) K.fx.dust(this.pos(), 1, 0.6); this.mark(t); this.live(t, dt);
  }
}

// 3 ---- brandbilen: sluk og tæl flammer, og find huset med den rigtige farve
class Brand extends Koerer {
  constructor(K) {
    super(K, "brand", 1); this.reach = 3.6; this.bravo = "godbrand"; this.R3 = [[c(3), b(2), b(3)], [c(4), b(3), c(5), b(4)], [c(5), b(4), c(7), b(4)]]; this.W2 = new Rain(K.scene, (x, z) => (this.I.dist(x, z) < 0 ? this.I.h(x, z) : -99), 150, draabe(), 0x4cc4ff); this.jet = [];
    this.F = Array.from({ length: 7 }, () => this.thing("c", (g) => flame(g), { r: 0.8, py: 0.9, top: 2.5 })); this.H = FARV.map((k) => this.thing("b", (g) => husM(k, g).scale.setScalar(1.05), { c: k, key0: k, r: 1.15, py: 1.2, top: 4.2, say: ["is_" + k] })); this.H.forEach((h) => { h.fl = flame(h.f); h.fl.position.set(-0.45, 2.05, 0.35); h.fl.scale.setScalar(0.001); h.fk = 0; }); this.idleSet();
  }
  horn() { this.K.snd.play("sirene", 0.7); this.car.blink = 2; }
  idleSet() { this.hide(); this.jet.length = 0; this.W2.clear(); this.H.forEach((h) => (h.fk = 0)); this.at(this.F[0], -5.8, 2.4); this.at(this.F[1], 5.8, 2.4); this.at(this.H[0], -3.6, -3.2); this.at(this.H[1], 3.6, -3.2); }
  setup() { super.setup(); this.intro = ["brand0"]; }
  next() {
    const r = this.rounds[this.n]; this.hide(); if (r.c) { const l = this.free(r.c, 2.4); l.forEach((p, i) => this.at(this.F[i], ...p)); this.got = 0; this.want = l.length; return this.ask(["sluk"], this.F.slice(0, l.length), PIC.sluk(l.length), { show: 1 }); }
    const l = this.way(r.b), h = this.pickN(this.H, l.length); h.forEach((t, i) => { this.at(t, ...l[i]); t.fk = i || this.lv ? 0 : 1; }); this.horn(); this.ask(["hus_" + h[0].c], h[0], PIC.brandhus(h[0].c));
  }
  // Vand i en bue fra kanonen til målet
  spray(p, d) { this.jet.push({ p, t: d }); this.K.snd.play("vand", 0.85); this.car.blink = max(this.car.blink, d + 0.6); }
  hit(t) {
    if (!this.on || this.lock || !this.q || !t.on) return false; if (t.k !== "c") return super.hit(t); const last = this.q.ok.length === 1, p = t.p.clone().setY(t.p.y + 0.6); this.armed = 0.55; this.spray(p, 0.6); const k = this.one(t); this.tween(0.75, (u) => { t.s = max(0.001, 1 - u); t.f.rotation.z = 0.35 * sin(u * 40) * (1 - u); }, () => { t.g.visible = false; this.steam(p); });
    if (last) { this.lock = 1; this.later(1.25, () => this.yes(null, ["slukket"], { nogag: 1, min: 2.8, pic: PIC.sluk(k) })); } return true;
  }
  steam(p) { this.K.fx.dust(p, 14, 1.2, [1.1, 1.12, 1.15]); this.K.fx.stars(p, 12); this.K.snd.pop(); }
  right(t) {
    const { K } = this, p = t.p.clone().setY(t.p.y + 2.6); t.fk = 1; this.spray(p, 1.5); this.later(1.2, () => { t.fk = 0; this.steam(p); }); this.later(1.6, () => { t.sp.v = 8; K.fx.hearts(p, 6); }); this.later(3.1, () => this.fart()); this.yes(t, ["is_" + t.c, 0.5, "tak"], { nogag: 1, min: 4 });
  }
  wrong(t) { t.sp.v = 7; this.spray(t.p.clone().setY(t.p.y + 1.6), 0.4); super.wrong(t); }
  party(d) { this.later(d + 1.3, () => { this.K.say(["vandprut"]); this.fount = 2.6; this.fart(1); }); }
  stop() { this.fount = 0; super.stop(); }
  live(t, dt) {
    const { car } = this; this.W2.step(dt); const j = this.jet[0]; car.aim = null; if (j) { const a = this.G.worldToLocal(j.p.clone()); car.aim = atan2(a.x - this.x, a.z - this.z) - this.yaw; const o = car.tip(), T1 = 0.42; for (let i = 0; i < 3; i++) { const e = j.p.clone().add(V((RND() - 0.5) * 0.7, (RND() - 0.5) * 0.5, (RND() - 0.5) * 0.7)); this.W2.add(o, e.sub(o).multiplyScalar(1 / T1).add(V(0, 7.5 * T1, 0)), 0.3, T1 + 0.1); } if ((j.t -= dt) <= 0) this.jet.shift(); }
    if (this.fount > 0) { this.fount -= dt; car.aim = t * 7; const o = car.tip(); for (let i = 0; i < 3; i++) this.W2.add(o, V((RND() - 0.5) * 9, 8 + RND() * 4, (RND() - 0.5) * 9), 0.36, 2); }
    this.F.forEach((f, i) => { if (f.on) { f.f.position.y = abs(sin(t * 6 + i * 2)) * 0.22; f.f.rotation.z = 0.1 * sin(t * 8 + i); f.f.rotation.y = 0.3 * sin(t * 2 + i); } }); for (const h of this.H) { const k = (h.fs = damp(h.fs || 0, h.fk, 7, dt)); h.fl.scale.set(k * (0.75 + 0.06 * sin(t * 17)), k * (0.75 + 0.1 * sin(t * 13)), k * 0.75); h.fl.visible = k > 0.02; }
  }
}

// 4 ---- politibilen: find de bortløbne ællinger og kør dem hjem, og find det rigtige dyr
const HX = 0, HZ = -6.3;
class Politi extends Koerer {
  constructor(K) {
    super(K, "politi", 0); this.reach = 2.5; this.bravo = "godpoliti"; this.R3 = [[c(3), b(2), b(3)], [c(4), b(3), c(5), b(4)], [c(5), b(4), c(7), b(5)]]; this.trail = []; this.put(dam(), HX, HZ); this.mor = new Duck(this.G, 9); this.mor.g.scale.setScalar(1.9); this.top = [[-1.6, 3.4, HZ], [1.6, 3.4, HZ]];
    this.D = Array.from({ length: 7 }, (_, i) => { const t = this.thing("c", () => {}, { r: 0.8, py: 0.7, top: 2.3 }); t.o = null; t.d = new Duck(this.G, i); t.d.g.scale.setScalar(1.25); t.st = 0; return t; }); this.Y = DYR.map((k) => { let a; const t = this.thing("b", (g) => { a = animal(k); g.add(a.g); }, { key0: k, r: 0.95, py: 1.2, top: 3.4, say: ["a_" + k] }); t.a = a; return t; });
    this.P = this.tg(null, HX, HZ, { k: "h", r: 1.75, py: 1, top: 3.6, solid: 1 }); this.P.on = false; this.idleSet();
  }
  horn() { this.K.snd.play("babu", 0.65); this.car.blink = 2; }
  duck(t, x, z) { this.at(t, x, z); t.st = 1; t.d.pos.set(x, this.gh(x, z), z); t.d.yaw = RND() * TAU; }
  idleSet() { this.hide(); this.P.on = false; this.D.forEach((t) => (t.st = 0)); this.trail.length = 0; this.row = []; this.duck(this.D[0], -5.6, 2.5); this.duck(this.D[1], 5.6, 2.5); this.duck(this.D[2], 2.6, 4.2); this.at(this.Y[0], -3.5, -2.9); this.at(this.Y[3], 3.5, -2.9); }
  setup() { super.setup(); this.D.forEach((t) => (t.st = 0)); this.intro = ["politi0"]; }
  next() {
    const r = this.rounds[this.n]; this.hide(); this.D.forEach((t) => (t.st = 0)); this.row = []; if (r.c) { const l = this.free(r.c, 2.4); l.forEach((p, i) => this.duck(this.D[i], ...p)); this.got = 0; this.want = l.length; return this.ask(["aelling"], this.D.slice(0, l.length), PIC.aelling(l.length), { show: 1 }); }
    const l = this.way(r.b), y = this.pickN(this.Y, l.length), k = y[0].key0; y.forEach((t, i) => this.at(t, ...l[i])); this.horn(); this.ask([this.lv > 1 ? "who_" + k : "fi_" + k], y[0], PIC.dyr(k));
  }
  hit(t) {
    if (!this.on || this.lock || !this.q || !t.on) return false; if (t.k !== "c") return super.hit(t); const last = this.q.ok.length === 1; this.one(t); this.K.snd.quack(0.95 + this.got * 0.05); t.st = 2; t.d.quack = 1; t.d.sq.v = 6; this.row.push(t); this.K.fx.hearts(t.p.clone().setY(t.p.y + 1), 4); this.car.blink = 1;
    if (last) { this.lock = 1; this.later(1.15, () => { this.P.on = true; this.P.in = 0; this.horn(); this.ask(["hjem"], this.P, PIC.dam(), { show: 1 }); }); } return true;
  }
  right(t) {
    const { K } = this; if (t.k === "h") { const n = this.row.length; this.P.on = false; this.row.forEach((q, i) => this.later(0.15 + i * 0.28, () => { q.st = 3; q.ft = 0; q.from = q.d.pos.clone(); q.to = V(HX + ((i % 4) - 1.5) * 0.95, 0.05 + this.gh(HX, HZ), HZ + (i < 4 ? 0.75 : -0.9)); K.snd.quack(1 + i * 0.06); })); this.mor.quack = 1.5; this.later(n * 0.28 + 1.7, () => this.fart()); return this.yes({ ...t, p: t.p }, ["hjemme"], { nogag: 1, min: n * 0.28 + 3.2 }); }
    t.a.dance = 3; t.a.talk = 1.2; K.snd.play(t.key0, 0.8); this.horn(); this.yes(t, [SOUND, "a_" + t.key0], { nogag: 1, min: 3 });
  }
  wrong(t) { t.a.talk = 1; this.K.snd.play(t.key0, 0.7); super.wrong(t); }
  party(d) { this.D.forEach((t, i) => { t.st = i < 5 ? 2 : 0; if (i < 5) { t.d.pos.set(this.x, this.gh(this.x, this.z), this.z); } }); this.row = this.D.slice(0, 5); }
  stop() { this.row = []; super.stop(); }
  live(t, dt) {
    const y = (x, z) => this.gh(x, z), tr = this.trail, h = tr[0]; if (!h || hypot(h[0] - this.x, h[1] - this.z) > 0.15) { tr.unshift([this.x, this.z]); if (tr.length > 90) tr.pop(); } this.car.blink = this.dance > 0 ? 1 : this.car.blink;
    this.D.forEach((q, i) => { const d = q.d; d.g.visible = q.st > 0; if (!q.st) return; d.fly = 0; if (q.st === 2) { const k = this.row.indexOf(q); let l = 2.1 + k * 1.05, a = [this.x, this.z], p = null; for (const e of tr) { const s = hypot(e[0] - a[0], e[1] - a[1]); if (s >= l) { p = [lerp(a[0], e[0], l / s), lerp(a[1], e[1], l / s)]; break; } l -= s; a = e; } p ||= [a[0] - sin(this.yaw) * l, a[1] - cos(this.yaw) * l]; const e = hypot(p[0] / 8.6, p[1] / 6); if (e > 1) p = [p[0] / e, p[1] / e]; const ox = d.pos.x, oz = d.pos.z, nx = damp(ox, p[0], 9, dt), nz = damp(oz, p[1], 9, dt); if (hypot(nx - ox, nz - oz) > dt * 0.4) d.yaw += angDiff(d.yaw, atan2(nx - ox, nz - oz)) * min(1, dt * 10); d.pos.set(nx, y(nx, nz) + abs(sin(t * 11 + k)) * 0.16 * min(1, this.sp / 2), nz); }
      else if (q.st === 3) { q.ft = min(1, q.ft + dt / 0.75); const u = q.ft; d.fly = u < 1 ? 1 : 0; d.pos.lerpVectors(q.from, q.to, u); d.pos.y += sin(u * PI) * 2.2 + (u >= 1 ? 0.05 * sin(t * 3 + i) : 0); if (u >= 1) { d.yaw += angDiff(d.yaw, 0) * min(1, dt * 4); if (!q.wet) { q.wet = 1; this.K.fx.splash(this.G.localToWorld(d.pos.clone()), 16, 0.9); this.K.snd.splash(); } } else q.wet = 0; }
      else { d.yaw += 0.6 * sin(t * 0.8 + i * 2) * dt; d.pos.y = y(q.x, q.z) + abs(sin(t * 5 + i)) * 0.14; if (RND() < dt * 0.12) d.quack = 0.8; } d.update(t, dt); });
    this.mor.pos.set(HX, y(HX, HZ) + 0.08 + 0.05 * sin(t * 2), HZ - 0.35); this.mor.yaw = 0.3 * sin(t * 0.6) + clamp(atan2(this.x - HX, this.z - HZ), -0.7, 0.7); this.mor.fly = 0; this.mor.update(t, dt); for (const q of this.Y) if (q.g.visible) q.a.update(dt);
  }
}
const SOUND = 0.5;

// 5 ---- toget: hold en pil nede, så kører det rundt på skinnerne. Det bremser selv ved den rigtige station
const TX = 6.9, TZ = 4.1, TC = -0.5, NP = 128, GAP = [0, 2.75, 5.05, 7.35];
class TogLeg extends Hjul {
  constructor(K) {
    super(K, "tog"); this.bravo = "godtog"; this.R3 = [[c(3), b(2), b(3)], [c(3), b(3), c(4), b(4)], [c(5), b(4), c(4), b(4)]]; this.top = [[-3, 3.6, -6.6], [3, 3.6, -6.6]];
    const q = Array.from({ length: NP }, (_, i) => { const a = (i / NP) * TAU; return [-TX * cos(a), TC + TZ * sin(a)]; }); this.L = [0]; for (let i = 1; i <= NP; i++) this.L.push(this.L[i - 1] + hypot(q[i % NP][0] - q[i - 1][0], q[i % NP][1] - q[i - 1][1])); this.q0 = q; this.len = this.L[NP]; this.put(skinner(Array.from({ length: 96 }, (_, i) => { const [x, z, a] = this.rail((i / 96) * this.len); return [x, this.gh(x, z), z, a]; })), 0, 0, -this.gh(0, 0)); this.car = new Tog(this.G); this.s = this.len * 0.17;
    this.Y = DYR.map((k) => { let a; const t = this.thing("c", (g) => { a = animal(k); a.g.scale.multiplyScalar(0.95); g.add(a.g); }, { key0: k, r: 0.9, py: 1.1, top: 3.1 }); t.a = a; t.st = 0; return t; }); this.S = FARV.map((k) => this.thing("b", (g) => stationM(k, g).scale.setScalar(1.0), { c: k, key0: k, r: 1.2, py: 1.2, top: 3.5, say: ["is_" + k] })); this.idleSet();
  }
  // Punktet s meter henne ad skinnerne: [x, z, retning]
  rail(s) { s = ((s % this.len) + this.len) % this.len; let i = min(NP - 1, Math.floor((s / this.len) * NP)); while (i > 0 && this.L[i] > s) i--; while (i < NP - 1 && this.L[i + 1] <= s) i++; const a = this.q0[i], e = this.q0[(i + 1) % NP], k = (s - this.L[i]) / (this.L[i + 1] - this.L[i]), t = ((i + k) / NP) * TAU; return [lerp(a[0], e[0], k), lerp(a[1], e[1], k), atan2(TX * sin(t), TZ * cos(t))]; }
  gap(s) { return (((s - this.s) % this.len) + this.len) % this.len; } far(a) { return this.gap(a.at); }
  // Ting foran står inden for skinnerne og ting bagved udenfor, så intet dækker for noget. n af dem jævnt fordelt foran toget
  beside(t, s, off) { const [x, z, a] = this.rail(s); if (z < TC - 1.6) off = -off; this.at(t, x + cos(a) * off, z - sin(a) * off); t.at = ((s % this.len) + this.len) % this.len; }
  spots(n) { return Array.from({ length: n }, (_, i) => this.s + 5 + ((this.len - 9) * (i + 0.5)) / n); }
  horn() { this.K.snd.play("tut", 0.75); this.puffs(6); this.car.cs.v = 7; }
  puffs(n) { const p = this.car.stack(); this.K.fx.dust(p, n, 0.7, [1.15, 1.15, 1.2]); }
  fart(big) { super.fart(big); this.car.cs.v = big ? 12 : 8; if (big) this.K.spas.puff(this.car.stack(), V(0, 1, 0), 20, 1.3); }
  idleSet() { this.hide(); this.run = 0; this.Y.forEach((t) => (t.st = 0)); [1, 2, 3].forEach((i) => this.beside(this.Y[i], this.s + this.len * (0.2 + i * 0.18), 1.75)); }
  setup() { const s = this.len * 0.17; this.s = s; super.setup(); this.s = s; this.brake = 0; this.vt = 0; this.intro = ["tog0"]; }
  next() {
    const r = this.rounds[this.n]; this.brake = 0; if (r.c) { this.hide(); this.Y.forEach((t) => (t.st = 0)); const y = shuf(this.Y).slice(0, r.c), p = this.spots(r.c); y.forEach((t, i) => this.beside(t, p[i], 1.75)); this.got = 0; this.want = r.c; return this.ask(["passager"], y, PIC.passager(r.c), { show: 1 }); }
    this.hide([...this.S, ...this.Y.filter((t) => !t.st)]); const l = this.pickN(this.S, r.b), p = shuf(this.spots(r.b)); l.forEach((t, i) => { this.beside(t, p[i], 2.1); t.in = 0; }); this.ask(["til_" + l[0].c], l[0], PIC.station(l[0].c));
  }
  go() { this.run = 0.9; }
  hit(t) {
    if (!this.on || this.lock || !this.q || !t.on) return false; if (t.k !== "c") return super.hit(t); const last = this.q.ok.length === 1, k = this.one(t); t.g.visible = true; t.st = 1; t.seat = k - 1; t.ft = 0; t.from = t.g.position.clone(); t.a.talk = 1; this.K.snd.play(t.key0, 0.7); this.K.snd.boing(1.2);
    if (last) { this.lock = 1; this.later(1.4, () => { this.horn(); this.yes(null, ["ombord"], { nogag: 1, min: 3 }); }); } return true;
  }
  right(t) { this.brake = 1; this.horn(); this.Y.forEach((y) => { if (y.st) { y.a.talk = 1; y.a.dance = 3; } }); t.sp.v = 7; this.later(2.4, () => this.fart()); this.yes(t, ["is_" + t.c], { nogag: 1, min: 3.6 }); }
  party(d) { this.Y.forEach((y, i) => { y.st = 2; y.seat = i; y.g.visible = true; y.s = 1; y.a.dance = d + 4; }); this.later(d + 1.4, () => { this.K.say(["togprut"]); this.fart(1); }); }
  tick(t, dt) {
    const { K, car } = this; this.hk = max(0, (this.hk || 0) - dt); this.armed = max(0, (this.armed || 0) - dt); this.run = max(0, (this.run || 0) - dt); if (this.on && K.aim(this.I.y)) this.run = max(this.run, 0.15); const key = this.on && hypot(...K.arrows()) > 0; if (key) this.run = 0; let go = this.on && !this.brake && (key || this.run > 0); if (go && this.q) this.q.idle = 0; if (this.dance > 0) { this.dance -= dt; go = true; }
    this.vt = damp(this.vt || 0, go ? (this.dance > 0 ? 6.5 : 4.6) : 0, this.brake ? 9 : go ? 2.6 : 4, dt); this.s = (this.s + this.vt * dt) % this.len; this.sp = this.vt; const place = (o, s) => { const [x, z, a] = this.rail(s); o.position.set(x, this.gh(x, z) + 0.14, z); o.rotation.y = a; return [x, z, a]; }; [this.x, this.z, this.yaw] = place(car.g, this.s); car.v.forEach((v, i) => place(v.g, this.s - GAP[i + 1]));
    if (this.on && this.q && !this.lock && !this.armed) for (const a of [...this.T]) { if (!a.on) continue; const g = this.gap(a.at), d = min(g, this.len - g); if (d > 1.6) { a.in = 0; continue; } if (a.k === "c") { if (d < 0.45) this.hit(a); } else if (this.q?.ok.includes(a)) { if (d < 0.35) this.hit(a); } else if (!a.in && d < 1.2 && this.vt < 0.15) { a.in = 1; this.hit(a); } else if (!a.ding && d < 0.4) { a.ding = 1; a.sp.v = 4; K.snd.chirp(); } if (d > 1) a.ding = 0; }
    // Dyrene hopper op i vognene, to i hver, og kører med
    for (const y of this.Y) { if (!y.g.visible) continue; y.a.update(dt); if (!y.st) { y.f.rotation.y = 0.3 * sin(t + y.at); continue; } const v = car.v[(y.seat >> 1) % 3].g, z = y.seat & 1 ? -0.42 : 0.42, a = v.rotation.y, to = V(v.position.x + sin(a) * z, v.position.y + 0.72, v.position.z + cos(a) * z); if (y.st === 1) { y.ft = min(1, y.ft + dt / 0.7); y.g.position.lerpVectors(y.from, to, y.ft); y.g.position.y += sin(y.ft * PI) * 2.6; y.s = lerp(1, 0.66, y.ft); y.g.rotation.y = a * y.ft; if (y.ft >= 1) { y.st = 2; car.sq.v = 4; K.snd.pop(); } } else { y.g.position.copy(to); y.g.rotation.y = a; y.s = 0.66; } }
    car.update(t, dt, this.sp); K.snd.motor(this.on ? min(1, this.sp / 5) : 0, "chug"); if (this.sp > 1 && RND() < dt * 7) { this.puffs(2); car.cs.v = 2; } this.mark(t);
  }
}
export const makeGames4 = (K) => ({ brand: new Brand(K), politi: new Politi(K), tog: new TogLeg(K) });
