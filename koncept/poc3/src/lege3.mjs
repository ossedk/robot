/* To lege, der altid ligger fremme: Popcorn (tæl, mens de popper) og Rulle på hjul (kør med pilene).
   I kørelegen er pilene det eneste, man skal bruge. Kameraet står stille, og Rulle kan ikke falde ned */
import { T, V, PI, TAU, sin, cos, abs, min, max, hypot, lerp, smooth, damp, clamp, angDiff, atan2 } from "../../poc2/src/core.mjs";
import { sign, COL, FXC } from "./ting.mjs";
import { PIC } from "./billeder.mjs";
import { LEN } from "./audio.mjs";
import { Game, shuf } from "./lege.mjs";
import { Rulle, Sille, Rain, kernelM, popM, popCart, plate, boldM3, pil } from "./rulle.mjs";
export const BONUS = ["pop", "rulle", "bad", "vaerk", "dans", "brand", "politi", "tog", "pirat", "dino", "nat", "pizza", "navnrak", "navnbil", "navnfly", "nyt"], BKEY = ["Semicolon", "Quote", "KeyY", "KeyU", "KeyI", "KeyO", "KeyP", "BracketLeft", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0", "Minus"], BLAB = ["Æ", "Ø", "Y", "U", "I", "O", "P", "Å", "4", "5", "6", "7", "8", "9", "0", "+"];
const RND = Math.random;

// 1 ---- popcorn: hvert tryk popper ét majskorn, og vi tæller sammen
class Pop extends Game {
  constructor(K) {
    super(K, "pop"); this.all = 0; this.stage = { e: 0.52, see: [[-3, 5.2, -6.6], [3, 5.2, -6.6]] }; this.C = popCart(); this.put(this.C.g, 0, -6.6); this.put(plate(), 0, -1.4); this.heap = 0.25; this.R = new Rain(K.scene, (x, z) => (this.I.dist(x, z) < 0 ? this.I.h(x, z) : -99));
    this.M = Array.from({ length: 10 }, () => { const g = new T.Group(), f = new T.Group(); this.G.add(g); g.add(f); g.scale.setScalar(1.4); const t = this.tg(f, 0, 0, { g, f, r: 0.85, py: 0.85, pr: 1.05, direct: 1, k: kernelM(f), c: popM(f) }); t.on = false; return t; });
    this.S = [-4.2, 0, 4.2].map((x) => { const g = new T.Group(); this.put(g, x, -4.3); const t = this.tg(g, x, -4.3, { r: 1.2, py: 1.7, pr: 1.5 }); t.s = 0; t.on = false; return t; }); this.idleSet();
  }
  // n majskorn i én eller to rækker på den varme plade
  lay(n, popped) { const a = n > 5 ? Math.ceil(n / 2) : n, l = []; for (let i = 0; i < n; i++) { const back = i < a, m = back ? a : n - a, j = back ? i : i - a, w = n > 5 ? 2.35 : 2.2; l.push([(j - (m - 1) / 2) * w + (n > 5 && a === n - a ? (back ? -0.5 : 0.5) : 0), n > 5 ? (back ? -2.3 : -0.4) : popped ? 0.1 : -1.3]); }
    this.M.forEach((t, i) => { t.g.visible = i < n; t.on = i < n && !popped; t.air = t.go = 0; t.s = 1; t.sp.x = 0.2; t.f.rotation.set(0, 0, 0); t.f.position.set(0, 0, 0); if (i >= n) return; [t.x, t.z] = l[i]; t.p = this.w(t.x, t.z, 0.14); t.g.position.set(t.x, this.gh(t.x, t.z) + 0.14, t.z); t.k.visible = !popped; t.c.visible = !!popped; t.kx = null; }); }
  idleSet() { this.lay(5); this.S.forEach((t) => { t.on = false; t.s = 0; }); this.C.heap.scale.setScalar(1); this.heap = 0.25; this.boil = 0; this.R.clear(); }
  setup() { this.idleSet(); this.lay(0); this.show = 0; this.rounds = [[3, 4, "q"], [5, 7, "q"], [7, 10, "q"]][this.lv]; this.N = 3; this.intro = ["popc0"]; }
  // Mellemrum, Enter og pilene popper bare det næste korn. Så kan man hamre løs
  mash() { if (!this.on || this.lock || !this.q) return false; const t = this.M.filter((a) => a.on).sort((a, b) => a.x - b.x || a.z - b.z)[0]; if (!t) return false; this.hit(t); return true; }
  next() {
    const r = this.rounds[this.n]; this.S.forEach((t) => { t.on = false; }); if (r === "q") return this.quiz(); this.got = 0; this.want = r; this.lay(r); this.ask(["kp" + r], this.M.slice(0, r), PIC.pop(r), { show: 1 });
  }
  quiz() {
    const c = [2, 3, 4, 5, 5][(RND() * (this.lv ? 5 : 3)) | 0], o = shuf([c, ...shuf([1, 2, 3, 4, 5, 6, 7].filter((n) => n !== c && abs(n - c) < (this.lv > 1 ? 3 : 4))).slice(0, 2)]); this.c = c; this.lay(c, 1); this.S.forEach((t, i) => { t.o.clear(); t.o.add(sign(o[i])); t.sign = o[i]; t.on = true; t.say = ["n" + o[i]]; this.tween(0.5, (k) => (t.s = k)); }); this.ask(["popq"], this.S.find((t) => t.sign === c), PIC.popq(), { show: 1 });
  }
  hit(t) {
    if (!this.on || this.lock || !this.q || !t.on) return false; if (t.sign) return super.hit(t); const { K } = this, k = ++this.got, p = t.p.clone().setY(t.p.y + 0.9); t.on = false; t.hint = 0; this.q.idle = 0; this.q.ok = this.q.ok.filter((a) => a !== t); t.k.visible = false; t.c.visible = true; t.air = 0.0001; t.rx = (RND() < 0.5 ? 1 : -1) * TAU; t.sp.x = 0.5; t.sp.v = 9;
    K.snd.play("kpop", 1, { p: 0.95 + k * 0.05, j: 0.03 }); K.snd.right(k - 1); K.fx.stars(p, 16); K.fx.ring(p, [2.6, 2, 0.8], 4); for (let i = 0; i < 5; i++) this.R.add(p, V((RND() - 0.5) * 5, 5 + RND() * 3, (RND() - 0.5) * 5), 0.22, 1.5); K.shake(0.14); K.big(k, p.clone().setY(p.y + 1.4)); K.say(["n" + k]); if (k % 2) K.hop(6.5); this.C.jig = 1;
    if (k === this.want) { this.lock = 1; this.later(1.15, () => { this.yes(null, [], { pic: PIC.pop(k), min: 2.8, nogag: 1 }); this.M.forEach((m, i) => { if (m.c.visible) this.later(0.9 + i * 0.12, () => this.toCart(m)); }); }); } return true;
  }
  // De færdige popcorn hopper selv op i vognen
  toCart(t) { const a = t.g.position.clone(), b = V((RND() - 0.5) * 3, this.C.g.position.y + 3.3, -6.3); this.K.snd.play("pip", 0.35, { p: 1.3 + RND() * 0.4 }); this.tween(0.75, (k) => { t.g.position.set(lerp(a.x, b.x, k), lerp(a.y, b.y, k) + sin(k * PI) * 2.6, lerp(a.z, b.z, k)); t.f.rotation.z = k * TAU; t.s = lerp(1, 0.5, k); }, () => { t.g.visible = false; this.heap = min(1, this.heap + 0.07); this.C.jig = 1; }); }
  wrong(t) { const { K } = this; K.oops(t); this.lock = 1; let at = LEN("n" + t.sign) + LEN("together") + 0.6; const l = [...t.say, "together"]; for (let i = 1; i <= this.c; i++) { l.push("n" + i, 0.12); this.later(at, () => { const m = this.M[i - 1]; m.air = 0.0001; m.rx = 0; K.snd.note("coin", 76 + i * 2, 0.35); K.big(i, m.p.clone().setY(m.p.y + 1)); }); at += LEN("n" + i) + 0.24; } K.say(l); this.later(at + 0.2, () => { this.lock = 0; if (this.q?.wrong) this.help(); this.repeat(); }); }
  right(t) { this.M.forEach((m, i) => { if (m.g.visible) this.later(0.2 + i * 0.1, () => { m.air = 0.0001; m.rx = TAU; }); }); this.yes(t, ["n" + this.c], { nogag: 1 }); }
  // Til sidst koger hele vognen over, og robotten har spist lidt for meget
  finish() {
    if (this.done || this.show) return; this.show = 1; const { K } = this, d = K.say(["boil"]); this.K.pic(null); this.boil = 4.4; this.heap = 1; K.snd.play("boil", 1); this.later(1.6, () => K.snd.play("boil", 0.8, { p: 1.15 })); K.hero().setMood("wow", 3); K.friendsDance(6);
    this.later(d + 0.3, () => { K.hero().setMood("joy", 3); K.snd.play("munch", 0.9); K.fat(0.5); }); this.later(d + 1.3, () => { const h = K.hero(), a = this.I.a0 + PI, f = V(sin(a + 1.5), 0, cos(a + 1.5)); K.say(["popprut"]); K.face(1.5); K.spas.toot(h, 2, { up: 11 }); K.fat(0); for (let i = 0; i < 34; i++) this.later(i * 0.02, () => { const q = K.P.pos; this.R.add(V(q.x - f.x * 0.5, q.y + 0.9, q.z - f.z * 0.5), V(-f.x * (4 + RND() * 5) + (RND() - 0.5) * 3, 3 + RND() * 5, -f.z * (4 + RND() * 5) + (RND() - 0.5) * 3), 0.34, 3); }); K.snd.play("kids", 0.8, { at: 0.8 }); });
    this.later(d + 4.1, () => super.finish());
  }
  stop() { this.K.fat(0); super.stop(); }
  tick(t, dt) {
    this.R.step(dt); this.C.jig = max(0, (this.C.jig || 0) - dt * 2.5); if (this.boil > 0) { this.boil -= dt; this.C.jig = 1; this.K.shake(0.12); for (let i = 0; i < 2; i++) if (RND() < dt * 26) this.R.add(this.w((RND() - 0.5) * 4, -6.2, 4.9), V((RND() - 0.5) * 9, 6 + RND() * 7, 0).applyAxisAngle(V(0, 1, 0), this.I.a0 + PI).add(V(sin(this.I.a0 + PI), 0, cos(this.I.a0 + PI)).multiplyScalar(2 + RND() * 7)), 0.5, 5); }
    const j = this.C.jig; this.C.g.rotation.z = 0.03 * j * sin(t * 42); this.C.g.scale.set(1 + 0.02 * j * sin(t * 30), 1 + 0.035 * j * sin(t * 36), 1); this.C.heap.scale.y = damp(this.C.heap.scale.y, 0.35 + this.heap, 6, dt);
    this.M.forEach((m, i) => { if (m.air) { m.air += dt / 0.8; const k = min(1, m.air); m.f.position.y = sin(k * PI) * (m.rx ? 2.3 : 1); m.f.rotation.x = m.rx * k; if (k >= 1) { m.air = 0; m.f.position.y = 0; m.f.rotation.x = 0; m.sp.v = -5; } } else if (m.k.visible) { const w = this.on && m.on ? 1 : 0.4; m.f.position.y = abs(sin(t * 5 + i * 1.7)) * 0.1 * w; m.f.rotation.z = 0.11 * w * sin(t * 9 + i * 2); } });
  }
}

// 2 ---- Rulle på hjul: pilen peger, og Rulle kører
const BIG = 1.35, AX = 7.4, AZ = 4.9, CZ = 0, SX = 0, SZ = -6.6, SPOT = [[-6.4, -1.4], [6.4, -1.4], [-5.8, 2.6], [5.8, 2.6], [-2.4, 4.3], [2.4, 4.3], [-3.5, -3.1], [3.5, -3.1], [0, 1.6], [-3.1, 0.9], [3.1, 0.9]];
class Koer extends Game {
  constructor(K) {
    super(K, "rulle"); this.drive = 1; this.stage = { e: 0.6 }; this.R = new Rulle(this.G); this.S = new Sille(this.G); this.S.g.scale.setScalar(BIG); this.R.g.scale.setScalar(BIG); this.put(this.S.g, SX, SZ); this.x = 0; this.z = 1; this.vx = this.vz = 0; this.yaw = 0; this.goal = null; this.sp = 0; this.fly = new Rain(K.scene, () => -99, 40);
    this.C = Array.from({ length: 7 }, () => { const g = new T.Group(), f = new T.Group(); this.G.add(g); g.add(f); const c = popM(f); c.scale.setScalar(1.55); const t = this.tg(f, 0, 0, { k: "c", g, f, r: 0.9, py: 0.9 }); t.on = false; return t; });
    this.B = ["red", "blue", "yellow", "green"].map((c) => { const g = new T.Group(), f = new T.Group(); this.G.add(g); g.add(f); boldM3(COL[c], f).scale.setScalar(1.2); const t = this.tg(f, 0, 0, { k: "b", c, g, f, r: 1.1, py: 1.1, say: ["is_" + c] }); t.on = false; return t; });
    this.H = this.tg(null, SX, SZ, { k: "s", r: 1.0, py: 1.9 }); this.H.on = false; this.A = pil(); this.A.castShadow = false; this.G.add(this.A); this.A.visible = false; this.idleSet();
  }
  // Hele banen er altid i billedet, så kameraet aldrig behøver at flytte sig
  pts() { if (!this.fp) { const o = []; for (const [x, y, z] of [[-8.8, 0, 0], [8.8, 0, 0], [-6.6, 0, 4.2], [6.6, 0, 4.2], [0, 0, 6], [-1.4, 6.2, SZ], [1.4, 6.2, SZ], [-8, 2.4, -2.5], [8, 2.4, -2.5]]) { const [a, b] = this.K.W.at(this.I, x, z); o.push(V(a, this.I.y + y, b)); } this.fp = o; } return this.fp; }
  keysOut() {} step() {}
  at(t, x, z) { t.x = x; t.z = z; t.p = this.w(x, z); t.g.position.set(x, this.gh(x, z), z); t.g.visible = true; t.on = true; t.s = 1; t.sp.x = 0.2; t.in = 0; t.up = 0; t.f.position.set(0, 0, 0); t.f.rotation.set(0, 0, 0); }
  hide() { for (const t of [...this.C, ...this.B]) { t.on = false; t.g.visible = false; } this.H.on = false; }
  idleSet() { this.hide(); this.goal = null; this.R.fat = 0; this.fly.clear(); [[-6, 2], [6, 2], [-3, 4.4]].forEach((p, i) => this.at(this.C[i], ...p)); this.B.slice(0, 2).forEach((b, i) => this.at(b, i ? 5.6 : -5.6, -2.6)); }
  setup() { this.idleSet(); this.hide(); this.show = 0; this.x = 0; this.z = 1; this.vx = this.vz = 0; this.yaw = 0; const b = (n) => ({ b: n }), c = (n) => ({ c: n }); this.rounds = [[c(3), b(2), b(3)], [b(3), c(4), b(4), c(5)], [c(5), b(4), b(4), c(7)]][this.lv]; this.N = this.rounds.length; this.intro = ["rulle0"]; this.lc = null; }
  // Nye ting lægges aldrig, hvor Rulle allerede står
  free(n, gap) { const o = []; for (const lim of [3.6, 2.9, 2.2]) for (const p of shuf(SPOT)) { if (o.length >= n) return o; if (o.includes(p) || hypot(p[0] - this.x, p[1] - this.z) < lim || o.some((q) => hypot(q[0] - p[0], q[1] - p[1]) < gap)) continue; o.push(p); } return o; }
  next() {
    const r = this.rounds[this.n]; this.hide(); this.R.fat = 0; if (r.c) { const l = this.free(r.c, 2.4); l.forEach((p, i) => this.at(this.C[i], ...p)); this.got = 0; this.want = l.length; return this.ask(["saml"], this.C.slice(0, l.length), PIC.saml(l.length), { show: 1 }); }
    const l = this.way(r.b), c = shuf(this.B).slice(0, l.length); if (c[0].c === this.lc) c.push(c.shift()); this.lc = c[0].c; c.forEach((t, i) => this.at(t, ...l[i])); this.ask(["k_" + c[0].c], c[0], PIC.bold(c[0].c));
  }
  // Bold nummer ét er den rigtige. Den ligger altid, så man kan køre lige hen til den uden at ramme de andre
  way(n) { let b = null, bs = -1; for (let i = 0; i < 160 && (bs < 2.6 || (i < 40 && bs < 2.9)); i++) { const l = this.free(n, 4), [x, z] = l[0], dx = x - this.x, dz = z - this.z, L = dx * dx + dz * dz; let m = 9; for (const p of l.slice(1)) { const k = clamp(((p[0] - this.x) * dx + (p[1] - this.z) * dz) / L); m = min(m, hypot(p[0] - this.x - dx * k, p[1] - this.z - dz * k)); } if (l.length === n && m > bs) { bs = m; b = l; } } this.clear = bs; return b || this.free(n, 3); }
  ask(...a) { super.ask(...a); this.armed = 0.25; }
  hit(t) {
    if (!this.on || this.lock || !this.q || !t.on) return false; if (t.k !== "c") return super.hit(t); const { K, R } = this, k = ++this.got; t.on = false; t.hint = 0; this.q.idle = 0; this.q.ok = this.q.ok.filter((a) => a !== t); R.suck = 1; R.sq.v = 5; R.fat = k / this.want; K.snd.play("sug", 0.95, { p: 0.95 + k * 0.04 }); K.snd.right(k - 1); const a = t.g.position.clone(); this.tween(0.26, (u) => { const q = this.G.worldToLocal(R.tip()); t.g.position.lerpVectors(a, q, u); t.s = 1 - u * 0.85; t.f.rotation.y = u * 9; }, () => { t.g.visible = false; }); K.big(k, this.pos(2.9)); K.say(["n" + k]); K.fx.stars(this.pos(1), 12);
    if (k === this.want) { this.lock = 1; this.later(1.15, () => { this.H.on = true; this.H.in = 0; this.ask(["tilsille"], this.H, PIC.sille(), { show: 1 }); }); } return true;
  }
  pos(y = 0) { return this.w(this.x, this.z, y); }
  right(t) {
    const { K, R, S } = this; K.hero().play("cheer", 2); if (t.k === "s") { const n = this.want; for (let i = 0; i < n * 2; i++) this.later(0.1 + i * (1.2 / (n * 2)), () => { const a = R.tip(), b = S.mouth(), d = 0.55; this.fly.add(a, b.sub(a).multiplyScalar(1 / d).add(V(0, 7.5 * d, 0)), 0.42, d); R.suck = 0.6; R.fat = 1 - (i + 1) / (n * 2); K.snd.play("pip", 0.4, { p: 1.2 + i * 0.05 }); }); this.later(0.6, () => { K.snd.play("munch", 0.9); S.sq.v = 6; S.joy = 3.4; }); this.later(2.5, () => this.fart(1)); return this.yes(t, [0.7, "mums"], { nogag: 1, min: 4 }); }
    t.up = 0.0001; t.on = false; K.snd.boing(1.2); R.sq.v = 8; this.spin = 1; S.joy = 2; S.sq.v = 4; this.later(1.3, () => this.fart()); this.yes(t, ["is_" + t.c], { nogag: 1, min: 2.6 });
  }
  wrong(t) { t.hop = 1.6; this.K.snd.boing(1.5); super.wrong(t); }
  // Rulle prutter ud af det lille rør bagpå. Mellemrum gør det samme, når som helst
  fart(big) { const { K, R } = this, a = this.I.a0 + PI + this.yaw, d = V(-sin(a), 0, -cos(a)), p = this.pos(1.2).addScaledVector(d, 1.5); K.snd.play(big ? "lang" : ["pf", "pip"][(RND() * 2) | 0], 0.9); K.spas.puff(p, d, big ? 24 : 13, big ? 1.4 : 1); R.sq.v = big ? 9 : 6; K.snd.play("kids", 0.4, { at: 0.35 }); K.hero().play("giggle", 1.1); K.hero().setMood("joy", 1.4); }
  honk() { if (!this.on || (this.hk || 0) > 0) return; this.hk = 0.9; this.fart(); }
  // Rulles væsen: han kigger efter det nærmeste, lægger hovedet på skrå, vipper, når han starter og bremser, og er vild med Sille
  soul(t, dt, ix, iz) {
    const { K, R, S } = this, mv = hypot(ix, iz) > 0.1 ? 1 : 0, dS = hypot(SX - this.x, SZ - this.z); if (mv !== this.wm) { if (this.sp > 3 || mv) R.pit.v += mv ? -2.2 : 3.2; this.wm = mv; this.cu = 1.6; }
    const l = this.T.filter((a) => a.on).sort((a, b) => hypot(a.x - this.x, a.z - this.z) - hypot(b.x - this.x, b.z - this.z))[0], u = l ? angDiff(this.yaw, atan2(l.x - this.x, l.z - this.z)) : 0; this.lk = l && t % 6 < 4.2 ? { x: clamp(u * 1.6, -1, 1), y: -0.5 } : null;
    if (mv || !this.on) R.cock = 0; else if ((this.cu = (this.cu ?? 2) - dt) < 0) { this.cu = 2.6 + RND() * 2.4; R.cock = (RND() < 0.5 ? -1 : 1) * 0.24; R.suck = 0.35; if (!K.talking()) K.snd.chirp(); this.later(1.2, () => (R.cock = 0)); }
    this.love = max(0, (this.love || 0) - dt); if (this.on && dS < 4 && !this.love) { this.love = 9; K.fx.hearts(this.pos(2.6), 5); K.fx.hearts(this.w(SX, SZ, 3.6), 5); S.joy = max(S.joy, 1.4); S.sq.v = 5; R.sq.v = 5; K.snd.chirp(); this.later(0.35, () => K.snd.giggle()); }
    // Til sidst danser de rundt om hinanden midt på pladsen. Ellers står Sille på sin plads og følger Rulle med øjnene
    const g = S.g, d = this.dance > 0.5, tx = d ? -this.x * 1.15 : SX, tz = d ? -this.z * 1.15 - 0.4 : SZ; g.position.x = damp(g.position.x, tx, d ? 6 : 4, dt); g.position.z = damp(g.position.z, tz, d ? 6 : 4, dt); g.position.y = this.gh(g.position.x, g.position.z); if (d && RND() < dt * 2.5) K.fx.hearts(this.w(0, -0.4, 2.6), 2);
    g.rotation.y += angDiff(g.rotation.y, d ? 0.35 * sin(t * 4) : clamp(atan2(this.x - SX, this.z - SZ), -0.75, 0.75)) * min(1, dt * 5);
  }
  go(p) { this.goal = p ? this.G.worldToLocal(p.clone()) : null; }
  finish() { if (this.done || this.show) return; this.show = 1; this.hide(); this.goal = null; const { K } = this, d = K.say(["godkoer"]); K.pic(null); this.dance = d + 4; this.S.joy = d + 4; K.friendsDance(d + 3); K.snd.play("yay", 0.7); this.later(d + 0.7, () => this.fart(1)); this.later(d + 4, () => { this.dance = 0; super.finish(); }); }
  stop() { this.dance = 0; this.R.cock = 0; this.S.g.position.set(SX, this.gh(SX, SZ), SZ); this.vx = this.vz = 0; this.K.snd.motor(0); super.stop(); }
  tick(t, dt) {
    const { K, R } = this, me = this.on && !this.dance; this.fly.step(dt); this.hk = max(0, (this.hk || 0) - dt); this.armed = max(0, (this.armed || 0) - dt); let ix = 0, iz = 0;
    if (me) { const k = K.arrows(); ix = k[0]; iz = k[1]; const l = hypot(ix, iz); if (l) { ix /= l; iz /= l; this.goal = null; if (this.q) this.q.idle = 0; } else { const a = K.aim(this.I.y + 0.6); if (a) this.go(a); if (this.goal) { const dx = this.goal.x - this.x, dz = this.goal.z - this.z, d = hypot(dx, dz); if (d < 0.35) this.goal = null; else { const s = min(1, d * 0.5 + 0.25); ix = (dx / d) * s; iz = (dz / d) * s; if (this.q) this.q.idle = 0; } } } }
    if (this.dance > 0) { this.dance -= dt; const a = t * 1.9, gx = cos(a) * 3.1 - this.x, gz = -sin(a) * 2.6 - this.z, l = hypot(gx, gz) || 1, s = min(1, l) * 1.05; ix = (gx / l) * s; iz = (gz / l) * s; } const V0 = 5.4; this.vx = damp(this.vx, ix * V0, ix || iz ? 7 : 9, dt); this.vz = damp(this.vz, iz * V0, ix || iz ? 7 : 9, dt); let x = this.x + this.vx * dt, z = this.z + this.vz * dt;
    // Blød kant: Rulle glider langs med den og kan aldrig køre ud over
    { const e = hypot(x / AX, (z - CZ) / AZ); if (e > 1) { x /= e; z = CZ + (z - CZ) / e; } }
    if (this.on) for (const a of this.T) { const s = a.k === "s", dx = x - a.x, dz = z - a.z, d = hypot(dx, dz) || 0.01; if (!a.on && !s) continue; if (a.k === "c") { if (d < 2.05 && !this.armed) this.hit(a); continue; } const r = a.r + 1.35; if (d < r && s) { x = a.x + (dx / d) * r; z = a.z + (dz / d) * r; } if (d < r + 0.05) { if (a.in) continue; if (s && !a.on) { a.in = 1; this.S.joy = 1; this.S.sq.v = 5; K.snd.giggle(); continue; } if (this.q && !this.lock && !this.armed) { a.in = 1; this.hit(a); } } else if (d > r + 0.7) a.in = 0; }
    const ox = this.x, oz = this.z; this.x = x; this.z = z; const mv = hypot(x - ox, z - oz) / max(dt, 0.001); this.sp = damp(this.sp, mv, 12, dt); if (hypot(ix, iz) > 0.1) this.yaw += angDiff(this.yaw, atan2(ix, iz)) * min(1, dt * 10); else if (this.on && this.q && this.q.idle > 2.5) this.yaw += angDiff(this.yaw, 0) * min(1, dt * 3); let y = this.yaw; if (this.spin) { this.spin = max(0, this.spin - dt / 0.8); y += smooth(0, 1, this.spin) * TAU; }
    R.g.position.set(x, this.gh(x, z), z); R.g.rotation.y = y; const q = this.q, tar = q && (q.show || q.helped) && !this.lock ? q.ok.reduce((b, a) => (!b || hypot(a.x - x, a.z - z) < hypot(b.x - x, b.z - z) ? a : b), null) : null; this.soul(t, dt, ix, iz); R.update(t, dt, this.sp, this.lk); this.S.update(t, dt); K.snd.motor(this.on ? min(1, this.sp / V0) : 0);
    if (this.sp > 2 && RND() < dt * 14) K.fx.dust(this.pos(), 1, 0.6);
    this.A.visible = !!tar; if (tar) this.A.position.set(tar.x, this.gh(tar.x, tar.z) + (tar.k === "s" ? 4.5 : tar.k === "b" ? 2.6 : 2.2) + abs(sin(t * 5)) * 0.35, tar.z);
    this.C.forEach((c, i) => { if (c.on) { c.f.position.y = abs(sin(t * 3 + i)) * 0.22; c.f.rotation.y = 0.35 * sin(t * 2 + i); } });
    this.B.forEach((b, i) => { if (b.up) { b.up += dt; const k = b.up; b.f.position.y = 11 * k - 7 * k * k; b.f.rotation.x = k * 9; b.s = max(0.001, 1 - smooth(0.9, 1.5, k)); if (k > 1.5) { b.up = 0; b.g.visible = false; } } else if (b.g.visible) { b.hop = max(0, (b.hop || 0) - dt * 1.6); b.f.position.y = sin((b.hop / 1.6) * PI) * 4 + abs(sin(t * 2.4 + i)) * 0.08; b.f.rotation.z = 0.08 * sin(t * 1.8 + i); } });
  }
}
export const makeGames3 = (K) => ({ pop: new Pop(K), rulle: new Koer(K) });
