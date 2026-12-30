/* Badekarret: robotten står i et kæmpestort kar. Barnet vasker pletter af og tæller dem, finder anden i den rigtige farve,
   prøver, hvad der flyder og synker, og trækker til sidst proppen op. Et forkert valg er bare et sjovt plask */
import { T, V, M, Spring, rbox, cyl, sph, tube, PI, TAU, sin, cos, abs, min, max, hypot, lerp, smooth, damp } from "../../poc2/src/core.mjs";
import { mesh, COL, FXC } from "./ting.mjs";
import { eyes } from "./ting2.mjs";
import { PIC } from "./billeder.mjs";
import { Game, shuf } from "./lege.mjs";
import { LEN, SLEN } from "./audio.mjs";
const RND = Math.random, FULL = 1.22, RX = 4.1, RZ = 1.95, DK = { c: 0x2b303a, r: 0.6 }, WH = { c: 0xffffff, r: 0.14 }, YE = { c: 0xffc21a, r: 0.25 }, ST = { c: 0xb8c2ce, r: 0.2, m: 0.9 };
const grin = (b, y, z, w) => b.add(tube(Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - 0.5) * 2.2; return V(sin(a) * w, y - cos(a) * w * 0.7, z); }), w * 0.15, 16, 8), DK);
// Karret er drejet som en skål og trukket ud til en oval. Det har øjne, en mund og fire guldfødder
const kar = () => mesh("badekar", (b) => {
  const p = new T.SplineCurve([[0, 0.3], [0.74, 0.32], [0.9, 0.55], [0.97, 1.05], [1.02, 1.5], [1.08, 1.6], [1.12, 1.5], [1.05, 1.36], [1.02, 1], [0.95, 0.5], [0.76, 0.18], [0, 0.16]].map((q) => new T.Vector2(...q))).getPoints(70);
  b.add(new T.LatheGeometry(p, 72), { r: 0.16, col: (v) => (v.y > 1.36 && hypot(v.x / RX, v.z / RZ) > 0.985 ? 0xffc21a : hypot(v.x / RX, v.z / RZ) < 0.93 && v.y > 0.25 ? 0xffffff : 0xff7fb8) }, M(0, 0, 0, 0, 0, 0, RX, 1, RZ));
  for (const [x, z] of [[-2.7, 1.1], [2.7, 1.1], [-2.7, -1.1], [2.7, -1.1]]) { b.add(sph(0.3, 22, 16), YE, M(x, 0.24, z, 0, 0, 0, 1.1, 0.8, 1.2)); b.add(sph(0.16, 16, 12), YE, M(x, 0.12, z + Math.sign(z) * 0.3)); }
  const f = M(0, 0, 0); eyes(b, 0.62, 1.1, 2.0, 0.27, f); grin(b, 1.0, 1.95, 0.3); for (const s of [-1, 1]) b.add(sph(0.17, 18, 12), { c: 0xff4f93, r: 0.5 }, M(s * 1.12, 0.84, 1.88, 0, 0, 0, 1, 0.65, 0.35));
});
const hane = () => mesh("badehane", (b) => { b.add(cyl(0.16, 1.1, 0.2, 20, 0.04), ST, M(0, 0.55, 0)); b.add(tube([[0, 1.05, 0], [0.05, 1.5, 0], [0.45, 1.68, 0], [0.8, 1.5, 0], [0.84, 1.22, 0]].map((q) => V(...q)), 0.15, 30, 16), ST); for (const [s, c] of [[-1, 0xf5222d], [1, 0x1f7bf2]]) { b.add(cyl(0.07, 0.5, 0.07, 12), ST, M(0, 0.92, s * 0.28, PI / 2)); b.add(sph(0.18, 20, 14), { c, r: 0.2 }, M(0, 0.92, s * 0.56)); } });
const vand = () => mesh("badevand", (b) => b.add(cyl(1, 0.05, 1, 72, 0.01), { c: 0x3fc0f5, r: 0.05, k: 30.12 }));
const boble = () => new T.MeshPhysicalMaterial({ color: 0xdff6ff, roughness: 0.04, transparent: true, opacity: 0.12, depthWrite: false, emissive: 0x9fdcff, emissiveIntensity: 0.12 });
const skum = (p) => mesh("skum", (b) => { for (const [x, y, z, r] of [[0, 0, 0, 0.3], [0.25, -0.05, 0.05, 0.21], [-0.25, -0.04, 0.04, 0.22], [0.1, 0.18, 0, 0.2], [-0.12, 0.15, 0.06, 0.17], [0.04, -0.16, 0.08, 0.19]]) b.add(sph(r, 20, 14), { c: 0xffffff, r: 0.55, k: 10.08 }, M(x, y, z)); }, p);
const plet = (p) => mesh("mudder", (b) => { b.add(sph(0.23, 24, 16), { c: 0x6b3f1d, r: 0.75 }, M(0, 0, 0, 0, 0, 0, 1.1, 0.95, 0.5)); for (const [x, y, r] of [[0.2, 0.1, 0.11], [-0.2, -0.07, 0.12], [-0.12, 0.17, 0.09], [0.1, -0.18, 0.1]]) b.add(sph(r, 14, 10), { c: 0x7d4c26, r: 0.75 }, M(x, y, 0.02, 0, 0, 0, 1, 1, 0.6)); }, p);
const and = (c, p) => mesh("badeand" + c, (b) => { const m = { c: COL[c], r: 0.2 }; b.add(sph(0.5, 32, 22), m, M(0, 0.26, 0, 0, 0, 0, 0.95, 0.68, 1.1)); b.add(sph(0.37, 28, 20), m, M(0, 0.82, 0.24)); b.add(sph(0.2, 18, 12), m, M(0, 0.5, -0.52, -0.7, 0, 0, 0.8, 0.6, 1.2)); for (const s of [-1, 1]) b.add(sph(0.26, 20, 14), m, M(s * 0.44, 0.35, -0.05, 0, 0, s * 0.3, 0.35, 0.7, 1)); b.add(sph(0.19, 20, 12), { c: 0xff8a12, r: 0.3 }, M(0, 0.76, 0.6, 0, 0, 0, 1.1, 0.42, 1)); eyes(b, 0.16, 0.95, 0.53, 0.11); }, p);
// Ting til vandet. De tre første flyder, de tre sidste synker
const FLYD = ["bold", "baad", "blad"], SYNK = ["sten", "noegle", "ske"], ting = (n, p) => mesh("bade_" + n, (b) => ({
  bold() { b.add(sph(0.52, 40, 28), { r: 0.22, col: (v) => (abs(v.y) > 0.46 ? 0xffffff : [0xf02c34, 0xffffff, 0xffc21a, 0xffffff, 0x2a86e8, 0xffffff][Math.floor(((Math.atan2(v.z, v.x) + PI) / TAU) * 6) % 6]) }, M(0, 0, 0)); },
  baad() { b.add(sph(0.62, 32, 20), { c: 0xf5333d, r: 0.3 }, M(0, -0.22, 0, 0, 0, 0, 1, 0.46, 0.6)); b.add(rbox(0.98, 0.1, 0.5, 0.05), { c: 0xffffff, r: 0.4 }, M(0, -0.12, 0)); b.add(cyl(0.035, 0.85, 0.035, 10), { c: 0x8a5a34 }, M(0, 0.3, 0)); b.add(new T.ConeGeometry(0.36, 0.64, 3), { c: 0xffd21e, r: 0.5 }, M(0.02, 0.4, 0, 0, PI / 2, 0, 0.12, 1, 1)); eyes(b, 0.17, -0.24, 0.35, 0.1); },
  blad() { b.add(sph(0.55, 32, 16), { c: 0x4fb52c, r: 0.5 }, M(0, 0, 0, 0.35, 0, 0.3, 1, 0.5, 0.14)); b.add(tube([V(-0.72, -0.26, 0.04), V(-0.2, -0.05, 0.1), V(0.42, 0.13, 0.1)], 0.035, 18, 8), { c: 0xd8f0a0, r: 0.6 }); eyes(b, 0.14, 0.02, 0.12, 0.1); },
  sten() { b.add(new T.IcosahedronGeometry(0.5, 1), { c: 0x8d939c, r: 0.9 }, M(0, -0.03, 0, 0.3, 0.5, 0.1, 1.1, 0.85, 0.95)); eyes(b, 0.17, 0.06, 0.46, 0.11); },
  noegle() { const g = { c: 0xffc21a, r: 0.22, m: 0.7 }; b.add(new T.TorusGeometry(0.26, 0.09, 14, 32), g, M(0, 0.3, 0)); b.add(cyl(0.075, 0.75, 0.075, 14), g, M(0, -0.28, 0)); b.add(rbox(0.26, 0.11, 0.1, 0.03), g, M(0.15, -0.42, 0)); b.add(rbox(0.2, 0.11, 0.1, 0.03), g, M(0.13, -0.6, 0)); },
  ske() { b.add(sph(0.3, 26, 18), ST, M(0, 0.36, 0, 0, 0, 0, 0.85, 1.1, 0.28)); b.add(sph(0.22, 22, 14), { c: 0x8794a3, r: 0.15, m: 0.9 }, M(0, 0.36, 0.05, 0, 0, 0, 0.85, 1.1, 0.2)); b.add(cyl(0.06, 0.85, 0.05, 12), ST, M(0, -0.32, 0)); },
})[n](), p);
const prop = (p) => mesh("badeprop", (b) => { for (let i = 0; i < 6; i++) b.add(new T.TorusGeometry(0.1, 0.032, 8, 18), ST, M(0, 0.1 + i * 0.15, 0, 0, i % 2 ? PI / 2 : 0)); b.add(new T.TorusGeometry(0.42, 0.13, 18, 40), { c: 0xf5222d, r: 0.25 }, M(0, -0.42, 0.06)); b.add(cyl(0.2, 0.18, 0.25, 24, 0.03), DK, M(0, 1.1, 0)); }, p);
class Bad extends Game {
  constructor(K) {
    super(K, "bad"); this.tub = 1; this.hero0 = [0, -0.35]; this.big = 1.6; this.near = 9; this.stage = { e: 0.34 }; this.W = FULL; this.put(kar(), 0, 0); this.put(hane(), -4.75, -0.5); this.water = this.put(vand(), 0, 0, FULL); const [cx, cz] = [0, 0]; this.c0 = this.w(cx, cz);
    this.cols = [-2, 0, 2].map((x) => { const p = this.w(x, 0), c = { x: p.x, z: p.z, r: 2.05, h: 1.6, I: this.I }; K.W.cols.push(c); return c; });
    const mk = (o, d) => { const g = new T.Group(), f = new T.Group(); this.G.add(g); g.add(f); o?.(f); const t = this.tg(f, 0, 0, { g, r: 0.6, py: 0, pr: 0.85, direct: 1, st: 0, ...d }); t.on = false; g.visible = false; return t; };
    this.A = ["red", "blue", "yellow", "green"].map((c) => mk((f) => and(c, f), { c, k: "and", py: 0.45, ty: -0.25, say: ["is_" + c] })); this.O = [...FLYD, ...SYNK].map((n, i) => mk((f) => ting(n, f), { n, k: "ting", fl: i < 3, py: 0, ty: -1 })); this.P = mk(prop, { k: "prop", py: -0.35, pr: 1.2, ty: -1.2 });
    this.M = Array.from({ length: 5 }, () => mk(plet, { k: "plet", pr: 0.62, r: 0.3, ty: -0.42 })); this.S = Array.from({ length: 9 }, () => { const o = skum(this.G); o.visible = false; return o; }); const bg = new T.SphereGeometry(1, 28, 20), bm = boble();
    for (const t of this.O) { const b = (t.b = new T.Mesh(bg, bm)); b.scale.setScalar(0.98); t.o.children[0].scale.setScalar(1.22); t.g.add(b); } this.B = Array.from({ length: 16 }, () => { const m = new T.Mesh(bg, bm); m.visible = false; this.G.add(m); return { m, t: 9 }; }); this.F = Array.from({ length: 7 }, (_, i) => { const o = skum(this.G); return { o, a: (i / 7) * TAU + 0.3, r: 0.62 + (i % 3) * 0.11, s: 0.7 + (i % 3) * 0.25 }; }); this.idleSet();
  }
  pts() { return (this.fp ||= [[-5, 0, 1.9], [5, 0, 1.9], [-5, 1.6, -1], [5, 1.6, -1], [0, 4.7, -0.3], [0, -0.1, 2.4]].map(([x, y, z]) => { const [a, b] = this.K.W.at(this.I, x, z); return V(a, this.I.y + y, b); })); }
  hide(l) { for (const t of l) { t.on = false; t.g.visible = false; t.st = 0; t.hint = 0; } }
  idleSet() { this.hide(this.T); this.unfoam(); this.level = FULL; this.swirl = 0; this.spin = 0; this.shakeT = 0; this.A.forEach((t, i) => this.lay(t, [-2.9, -1.75, 1.75, 2.9][i], 0.35, 0)); for (const b of this.B) { b.t = 9; b.m.visible = false; } }
  unfoam() { for (const o of this.S || []) { o.visible = false; this.G.add(o); } }
  setup() { this.idleSet(); this.N = 5; this.intro = ["bad0"]; this.wet = 0; this.used = 1; this.hide(this.A); }
  // Når legen er slut, hopper robotten op af karret, så den ikke sidder fast
  stop() { super.stop(); for (const t of this.M) this.G.attach(t.g); const h = this.K.hero(); if (h && this.inside()) { const [x, z] = this.K.W.at(this.I, 0, 4.4); this.K.to(this.I, x, z); } }
  loc() { const p = this.K.P.pos; return this.G.worldToLocal(V(p.x, p.y, p.z)); }
  inside() { if (!this.K.near(this.I)) return false; const l = this.loc(); return abs(l.x) < 3.4 && abs(l.z) < 1.6; }
  lay(t, x, z, on = 1) { t.x = x; t.z = z; t.bx = x; t.g.visible = true; t.on = !!on; t.s = 1; t.sp.x = 0.2; t.st = 0; t.ph = RND() * 6; t.kx = null; t.g.rotation.set(0, 0, 0); t.p = this.w(x, z); t.g.position.set(x, this.gh(0, 0) + this.level, z); }
  next() { [() => this.wash(), () => this.duck(), () => this.sink(1), () => this.sink(0), () => this.plug()][this.n](); }
  // 1: pletterne sættes der, hvor man kan se dem, på lige præcis den robot (og det tøj), barnet har valgt
  wash() {
    const { K } = this, h = K.hero(), n = [3, 4, 5][this.lv], s = h.sz || 1, ray = new T.Raycaster(), g0 = K.P.pos.y, l = []; h.g.updateMatrixWorld(true); const bones = [h.body, h.headM], parts = []; for (const b of bones) b.traverseVisible((m) => m.isMesh && m !== h.face && parts.push(m)); const [ax, az] = [this.w(1, 0), this.c0], rx = ax.clone().sub(az).setY(0).normalize();
    // Én række stråler pr. billede, så spillet ikke hakker
    const row = (y) => { if (y >= 4.4) return put(); const o0 = K.camera.position; for (let x = -1.3; x <= 1.3; x += 0.13) { const q = K.P.pos.clone().addScaledVector(rx, x); q.y = g0 + y; ray.set(o0, q.sub(o0).normalize()); const c = ray.intersectObjects(parts, false)[0]; if (c && c.point.distanceTo(h.face.getWorldPosition(V())) > 0.42 * s) l.push({ p: c.point, o: c.object.parent, k: c.object.parent.worldToLocal(c.point.clone()) }); } this.later(0.001, () => row(y + 0.13)); };
    const put = () => { for (const c of l) c.o.localToWorld(c.p.copy(c.k)); const v = []; for (const c of l) { const e = l.filter((d) => d.p.distanceTo(c.p) < 0.2).length; if (e > 4) v.push(c); } const pool = v.length >= n ? v : l, got = []; if (pool.length) { got.push(shuf(pool)[0]); while (got.length < n) { let b = null, bd = -1; for (const c of pool) { const d = min(...got.map((g) => g.p.distanceTo(c.p))) + RND() * 0.08; if (d > bd) { bd = d; b = c; } } got.push(b); } }
    const M0 = this.M.slice(0, n); M0.forEach((t, i) => { const c = got[i], p = c ? c.p : K.P.pos.clone().setY(g0 + 2 + i * 0.3); this.G.add(t.g); t.g.visible = true; t.on = true; t.s = 1; t.sp.x = 0; t.sp.v = 4; t.bone = c?.o; const u = this.G.worldToLocal(p.clone()); t.g.position.copy(u); t.g.rotation.set(0, 0, 0); t.g.scale.setScalar(s * 0.9); t.x = u.x; t.z = -i * 0.01; t.kx = null; t.p = p.clone(); if (t.bone) t.bone.attach(t.g); });
    this.got = 0; this.want = n; this.ask(["vask" + n], M0, PIC.vask(n), { show: 1 }); };
    row(FULL + 0.32);
  }
  scrub(t) {
    const { K } = this, k = ++this.got, p = t.p.clone(); t.on = false; t.hint = 0; this.q.idle = 0; this.q.ok = this.q.ok.filter((a) => a !== t); K.snd.play("skrub", 0.9, { j: 0.06 }); K.snd.right(k - 1); K.fx.splash(p, 16, 0.8); K.fx.stars(p, 12); K.big(k, p.clone().setY(p.y - 0.9)); K.say(["n" + k]); const o = this.S[k - 1]; o.position.copy(t.g.position); o.scale.setScalar(0.01); (t.bone || this.G).add(o); o.visible = true; this.tween(0.35, (u) => { o.scale.setScalar(max(0.01, u * 1.15)); t.s = 1 - u; }, () => { t.g.visible = false; }); K.hero().play("giggle", 0.8); K.hero().setMood("joy", 1); K.hero().sp.sq.v = -4; for (let i = 0; i < 3; i++) this.bubble(p, 0.12 + RND() * 0.12);
    if (k === this.want) { this.lock = 1; this.later(1.1, () => { K.snd.play("splash", 0.9); for (let i = 0; i < 3; i++) this.later(i * 0.12, () => K.fx.splash(K.hero().headPos(), 26, 1.3)); this.unfoam(); this.yes(null, ["ren"], { pic: PIC.vask(k), nogag: 1, min: 2.6 }); }); } return true;
  }
  // 2: find anden i den farve, fortælleren siger
  duck() { const n = this.lv ? 4 : 3, l = shuf(this.A).slice(0, n), xs = n === 3 ? [-2.7, 2.7, 1.65] : [-2.9, -1.7, 1.7, 2.9]; l.forEach((t, i) => { this.lay(t, xs[i], 0.35); this.plop(t, 0.5); }); const t = l[(RND() * n) | 0]; this.K.snd.quack(1); this.ask(["and_" + t.c], t, PIC.badeand(t.c)); }
  // 3 og 4: tingene hænger i sæbebobler. Et tryk, og de falder i vandet. Så kan man selv se, om de flyder
  sink(fl) {
    this.hide(this.O); const a = shuf(this.O.filter((t) => t.fl)), b = shuf(this.O.filter((t) => !t.fl)), two = !this.lv, l = shuf(two ? [a[0], b[0]] : [a[0], a[1], b[0], b[1]]), xs = two ? [-2.4, 2.4] : [-3.4, -1.85, 1.85, 3.4]; l.forEach((t, i) => { this.lay(t, xs[i], 0.3); t.b.visible = true; t.st = 1; }); this.fl = fl; this.ask([fl ? "flyd" : "synk"], l.filter((t) => t.fl === !!fl), PIC.flyd(fl), { show: 1 });
  }
  drop(t) { const { K } = this, y0 = t.g.position.y, y1 = this.gh(0, 0) + this.level; t.st = 2; t.b.visible = false; t.hint = 0; K.snd.pop(); K.fx.stars(t.p, 10); this.tween(0.42, (k) => { t.g.position.y = lerp(y0, y1, k * k); }, () => { K.snd.play("splash", 0.8, { p: t.fl ? 1.15 : 0.85 }); K.fx.splash(t.p.clone().setY(this.I.y + y1), t.fl ? 24 : 40, t.fl ? 1 : 1.5); K.shake(t.fl ? 0.06 : 0.16); if (t.fl) { t.st = 3; t.sp.v = 6; } else { this.tween(1.1, (k) => { t.g.position.y = y1 - k * 1.5; t.g.rotation.z = k * 1.2; }, () => { t.g.visible = false; }); for (let i = 0; i < 7; i++) this.later(0.15 + i * 0.13, () => { this.bubble(this.w(t.x + (RND() - 0.5) * 0.4, t.z + 0.3, this.level), 0.09 + RND() * 0.13); if (i % 2) K.snd.bubble?.(); }); } }); }
  // 5: proppen
  plug() { this.hide(this.O); this.lay(this.P, 2.55, 2.05); this.P.g.position.y = this.gh(0, 0) + 1.45; this.P.p = this.w(2.55, 2.05, 1.45); this.ask(["prop"], this.P, PIC.prop(), { show: 1 }); }
  hit(t) { if (this.on && !this.lock && this.q && t.on && t.k === "plet") return this.scrub(t); return super.hit(t); }
  wrong(t) {
    const { K } = this, q = this.q; if (t.k !== "ting") return super.wrong(t); t.on = false; this.drop(t); K.hero().setMood("wow", 1); K.hero().play("curious", 1.2); this.lock = 1; const d = K.say(["i_" + t.n, 0.35, t.fl ? "ja_flyd" : "ja_synk", 0.15, ...q.say]); this.later(max(1.4, d - LEN(q.say[0])), () => { this.lock = 0; this.keysOut(); if (q.wrong >= 1) this.help(); });
  }
  right(t) {
    const { K } = this, h = K.hero(); if (t.k === "and") { t.sp.v = 9; K.snd.quack(1.15); K.fx.splash(t.p, 20, 1); return this.yes(t, ["is_" + t.c, "praise"], { nogag: 1, quiet: 1 }), this.later(2.2, () => { this.A.forEach((a) => { a.on = false; a.away = 1; }); }); }
    if (t.k === "ting") {
      this.drop(t); this.O.forEach((o) => (o.on = false)); if (!this.fl) return this.yes(t, ["i_" + t.n, 0.35, "ja_synk"], { nogag: 1, min: 3.2 });
      // Bobleprutten kommer lige efter det første rigtige svar. Børnene griner, og karret koger af bobler
      const say = ["i_" + t.n, 0.35, "ja_flyd", 0.3, "sfx:bobleprut", "badprut"], at = 0.3 + LEN("i_" + t.n) + 0.12 + 0.35 + LEN("ja_flyd") + 0.12 + 0.3; this.later(at, () => this.toot()); return this.yes(t, say, { nogag: 1, quiet: 1, min: at + 3.4 });
    }
    t.st = 2; t.on = false; const p0 = t.g.position.clone(); this.tween(0.6, (k) => { t.g.position.set(p0.x + k * 0.5, p0.y + sin(k * PI) * 2.2 - k * 0.6, p0.z + k * 0.7); t.g.rotation.z = -k * 4; }, () => { t.g.visible = false; }); K.snd.pop(); K.snd.play("afloeb", 1); K.shake(0.25); this.swirl = 1; h.setMood("wow", 2.4); const d = max(3.6, SLEN("afloeb") + 0.2); this.tween(d - 0.5, (k) => { this.level = lerp(FULL, 0.24, smooth(0, 1, k)); });
    this.later(d, () => { this.swirl = 0; this.shakeT = 1.1; K.snd.play("kids", 0.6); for (let i = 0; i < 5; i++) this.later(i * 0.18, () => K.fx.splash(h.headPos(), 18, 1.4)); }); this.later(d + 1.2, () => { h.setMood("star", 3); K.fx.stars(h.headPos(), 40); this.yes(null, ["godbad"], { nogag: 1, min: 2.6 }); });
  }
  toot() { const { K } = this, h = K.hero(), p = K.P.pos; h.setMood("wow", 1.6); h.play("wow", 1.2); h.sp.sq.v = 7; K.shake(0.35); this.boil = 1.9; for (let i = 0; i < 14; i++) this.later(i * 0.11, () => { const a = RND() * TAU, q = V(p.x + cos(a) * 1.1, this.I.y + this.level, p.z + sin(a) * 0.8); this.bubble(q, 0.16 + RND() * 0.3); K.fx.splash(q, 4, 0.8); }); this.later(1.1, () => { K.snd.play("kids", 0.9); h.play("giggle", 1.8); h.setMood("joy", 2); K.cheer("giggle", 1.8); }); }
  bubble(p, s) { const b = this.B.find((x) => x.t > 2.6) || this.B[0]; b.t = 0; b.s = s; b.ph = RND() * 6; b.m.position.copy(this.G.worldToLocal(p.clone())); b.m.visible = true; }
  plop(t, d) { this.tween(d, (k) => { t.drop = (1 - k) * (1 - k) * 3; }, () => { t.drop = 0; this.K.fx.splash(t.p, 12, 0.8); this.K.snd.play("splash", 0.35, { p: 1.2 + RND() * 0.2 }); }); }
  // Et tryk på robotten kilder, og et tryk på vandet plasker
  poke(p, me) { const { K } = this, h = K.hero(); if (me) { h.play("giggle", 1); h.setMood("joy", 1.2); K.snd.giggle(); K.fx.hearts(h.headPos(), 4); } const l = p && this.G.worldToLocal(p.clone()); if (me || (l && hypot(l.x / RX, l.z / RZ) < 1.05)) { const q = me ? K.P.pos.clone().setY(this.I.y + this.level) : p; K.fx.splash(q, 20, 1.1); K.snd.play("splash", 0.55, { j: 0.12 }); this.bubble(q, 0.14 + RND() * 0.14); } }
  tick(t, dt) {
    const { K } = this, y = this.gh(0, 0), lv = this.level, live = this.on || this.done || !!this.q; this.water.position.y = y + lv + 0.012 * sin(t * 2.1); const w = lerp(0.8, 0.955, smooth(0.25, 1, lv)); this.water.scale.set(RX * w, 1, RZ * w); this.water.rotation.z = 0.008 * sin(t * 1.3); this.spin = damp(this.spin, this.swirl ? 7 : 0, 1.6, dt); this.boil = max(0, (this.boil || 0) - dt); const ins = this.inside();
    for (const c of this.cols) c.h = this.on || ins ? -9 : 1.6;
    if (this.on && ins) { const q = this.w(...this.hero0), P = K.P; if (!K.leaping()) { P.pos.x = q.x; P.pos.z = q.z; P.v.set(0, 0, 0); } const up = P.pos.y - this.I.y > lv + 0.1; if (this.up && !up) { K.fx.splash(q.clone().setY(this.I.y + lv), this.wet ? 26 : 70, this.wet ? 1.2 : 2); K.snd.play("splash", this.wet ? 0.6 : 1); if (!this.wet) { K.shake(0.35); K.snd.play("kids", 0.5); } this.wet = 1; } this.up = up; }
    this.sa = (this.sa || 0) + this.spin * dt; this.F.forEach((f, i) => { const a = f.a + t * 0.05 + this.sa * 0.5, r = f.r * lerp(1, 0.55, min(1, this.spin / 7)); f.o.position.set(cos(a) * RX * r * w, y + lv + 0.05 + 0.03 * sin(t * 2 + i), sin(a) * RZ * r * w); f.o.scale.set(f.s, f.s * 0.6, f.s); f.o.visible = lv > 0.5; });
    for (const a of this.A) if (a.g.visible) { const b = 0.05 * sin(t * 2.4 + a.ph) + (this.boil ? 0.12 * sin(t * 17 + a.ph) : 0); if (a.away) { a.g.position.y -= dt * 2.2; if (a.g.position.y < y + lv - 1.2) { a.g.visible = false; a.away = 0; } } else { a.g.position.set(a.x, y + lv + b - 0.05 + (a.drop || 0), a.z); a.g.rotation.set(0, (a.x < 0 ? 0.3 : -0.3) + 0.2 * sin(t * 0.8 + a.ph), 0.07 * sin(t * 2 + a.ph)); } a.p = this.w(a.x, a.z, lv); }
    for (const a of this.O) if (a.g.visible) { if (a.st === 1) { a.g.position.set(a.x, y + 2.75 + 0.1 * sin(t * 1.6 + a.ph), a.z); a.g.rotation.y = 0.35 * sin(t * 0.9 + a.ph); } if (a.st === 3) { a.g.position.set(a.x, y + lv + 0.16 + 0.06 * sin(t * 2.6 + a.ph) + (this.boil ? 0.12 * sin(t * 17 + a.ph) : 0), a.z); a.g.rotation.z = 0.1 * sin(t * 2 + a.ph); } a.p = this.w(a.x, a.z, a.g.position.y - y); }
    if (this.P.g.visible && this.P.st === 0) this.P.g.rotation.z = 0.1 * sin(t * 2.3); for (const a of this.M) if (a.on) a.g.getWorldPosition(a.p);
    for (const b of this.B) if (b.m.visible) { b.t += dt; b.m.position.y += dt * (0.9 + b.s); b.m.position.x += sin(t * 3 + b.ph) * dt * 0.3; b.m.scale.setScalar(b.s * smooth(0, 0.25, b.t) * (1 + 0.06 * sin(t * 9 + b.ph))); if (b.t > 2.2 + b.s) { b.m.visible = false; b.t = 9; const p = this.G.localToWorld(b.m.position.clone()); K.fx.splash(p, 4, 0.4); } }
    if (K.near(this.I) && lv > 0.6 && RND() < dt * 1.4) { const a = RND() * TAU; this.bubble(this.w(cos(a) * 2.8, sin(a) * 1.2, lv), 0.06 + RND() * 0.12); } this.shakeT = max(0, this.shakeT - dt); if (this.on && ins && !live) this.up = 0;
  }
  // Hvirvlen drejer robotten rundt, og bagefter ryster den sig tør som en hund
  pose(r, hero) { if (!hero) return; if (this.spin > 0.02 || this.swirl) { this.ra = (this.ra || 0) + this.spin * 0.016; r.tilt.rotation.y += this.ra; r.tilt.rotation.z += 0.09 * min(1, this.spin / 4) * sin(this.ra * 2); } else this.ra = 0; if (this.shakeT > 0) { const k = min(1, this.shakeT * 3); r.tilt.rotation.y += 0.55 * k * sin(this.shakeT * 38); r.tilt.rotation.z += 0.12 * k * sin(this.shakeT * 31); } }
}
export const makeGames7 = (K) => ({ bad: new Bad(K) });
