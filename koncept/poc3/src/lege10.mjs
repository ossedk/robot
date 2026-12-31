/* Tre lege med barnets eget navn. Raketten skal have bogstaverne med op i rummet, racerbilen fanger dem på vejen,
   og flyvemaskinen trækker navnet efter sig. Man hører bogstavet, finder det, og til sidst står hele navnet der */
import { T, V, M, Spring, rbox, cyl, sph, tube, PI, TAU, sin, cos, abs, min, max, lerp, smooth, damp } from "../../poc2/src/core.mjs";
import { mesh } from "./ting.mjs";
import { eyes, block, letterMat, LC, css } from "./ting2.mjs";
import { flame } from "./biler.mjs";
import { PIC } from "./billeder.mjs";
import { shuf } from "./lege.mjs";
import { Plads } from "./lege9.mjs";
import { LEN } from "./audio.mjs";
import { KENDTE, bogst } from "./navn.mjs";
const RND = Math.random, DK = { c: 0x2b303a, r: 0.45, m: 0.2 }, YE = { c: 0xffc21a, r: 0.28 }, WH = { c: 0xffffff, r: 0.45 }, ST = { c: 0xaeb7c2, r: 0.25, m: 0.8 }, TU = { c: 0x18b5a4, r: 0.28 }, OR = { c: 0xff7a1a, r: 0.28 }, VI = { c: 0x7a4ff0, r: 0.3 }, PK = { c: 0xff8fb0, r: 0.5 };
const ALFA = [..."ABCDEFGHIJKLMNOPRSTUVYÆØÅ"], SAY = (c) => ({ "Æ": "AE", "Ø": "OE", "Å": "AA" })[c] || c, FONT = '"Arial Rounded MT Bold",Nunito,Verdana,sans-serif', GUL = [2.6, 1.9, 0.4];
const smil = (b, y, z, w) => b.add(tube(Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - 0.5) * 2.2; return V(sin(a) * w, y - cos(a) * w * 0.7, z); }), w * 0.15, 16, 8), DK);
// Skrift på et skilt eller et banner. Teksten skrumper, til den passer
const tm = {}; function skrift(s, w, h, bg, fg) { return (tm[s + w + bg] ||= (() => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.fillStyle = bg; x.fillRect(0, 0, w, h); let f = h * 0.78; x.textAlign = "center"; do { x.font = `900 ${f}px ${FONT}`; f *= 0.95; } while (x.measureText(s).width > w * 0.9); const m = x.measureText(s); x.fillStyle = fg; x.fillText(s, w / 2, h / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.22, roughness: 0.6, side: T.DoubleSide }); })()); }
// Bogstaver på himlen: gult lys om natten eller hvid røg om dagen
const hm = {}; function himmelMat(ch, roeg) { return (hm[ch + !!roeg] ||= (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); x.font = `900 214px ${FONT}`; x.textAlign = "center"; x.lineJoin = "round"; const m = x.measureText(ch), y = 128 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2; x.shadowColor = roeg ? "#ffffff" : "#ffb400"; x.shadowBlur = 18; x.lineWidth = roeg ? 30 : 22; x.strokeStyle = roeg ? "#ffffff" : "#ff9d00"; x.strokeText(ch, 128, y, 200); x.strokeText(ch, 128, y, 200); x.shadowBlur = 0; x.fillStyle = roeg ? "#1b62d6" : "#fffbe0"; x.fillText(ch, 128, y, 200); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const M2 = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false }); M2.color.setScalar(roeg ? 1 : 1.35); return M2; })()); }
const Q = new T.PlaneGeometry(1, 1), QB = new T.PlaneGeometry(1.5, 1.5);

class Stav extends Plads {
  constructor(K, id) {
    super(K, id); this.letters = 1; this.near = 10; this.L = Array.from({ length: 12 }, () => this.mk(() => {}, { k: "bog", r: 1.2, py: 0.95, pr: 1.4, ty: 0 })); this.R = new T.Group(); this.G.add(this.R); this.Pl = []; this.H = new T.Group(); this.G.add(this.H); this.Hl = []; this.W = []; this.sl = null; this.sidst = this.tall;
  }
  // Rækken, hvor navnet bliver til. nat: bogstaverne lyser på himlen, ellers er de af røg
  byg(roeg) {
    this.W = this.K.navn.bog(); this.R.clear(); this.H.clear(); const n = this.W.length; this.Pl = this.W.map((c, i) => { const g = new T.Group(); this.R.add(g); mesh("navnplade", (b) => { b.add(rbox(1.96, 1.96, 0.2, 0.1), { c: 0x2f86e6, r: 0.3 }); b.add(rbox(1.7, 1.7, 0.1, 0.05), { c: 0xdcefff, r: 0.5 }, M(0, 0, 0.08)); }, g); const nu = mesh("navnnu", (b) => b.add(rbox(2.16, 2.16, 0.12, 0.1), YE), g); nu.visible = false; const sk = new T.Mesh(QB, letterMat(c, true)); sk.position.z = 0.15; g.add(sk); const b = new T.Group(); b.add(block(c).g); b.position.set(0, -0.86, 0.35); b.scale.setScalar(0.9); b.visible = false; g.add(b); return { g, nu, sk, b, c, sp: new Spring(1, 200, 8) }; });
    this.Hl = this.W.map((c) => { const m = new T.Mesh(Q, himmelMat(c, roeg)); m.visible = false; m.renderOrder = 9; this.H.add(m); return { m, k: 0 }; }); this.sl = null; this.k = 0; this.fp = null; this.skala();
  }
  // Rækkens bredde følger skærmen, så lange navne også kan være der
  skala() { const [w, x, y, z, mx] = this.raek(), L = this.linjer(), n = L.max; this.Pl.forEach((p, i) => { const [a, b] = L.at(i); p.g.position.set(a * 2.05, b * 2.15, 0); }); this.R.scale.setScalar(min(mx, w / (n * 2.05))); this.R.position.set(x, this.gh(0, 0) + y, z); const [hw, hy, hz] = this.him(), s = min(3.3, hw / n); this.hs = s; this.H.position.set(0, this.gh(0, 0) + hy, hz); this.Hl.forEach((h, i) => { const [a, b] = L.at(i); h.m.position.set(a * s * 0.95, b * s * 1.05 + 0.22 * sin(i * 1.7), 0); }); }
  // Et langt navn deles i to linjer på en høj skærm, så bogstaverne stadig er store
  linjer() { const n = this.W.length || 5, r = this.tall && n > 6 ? 2 : 1, k = Math.ceil(n / r); return { max: k, at: (i) => { const l = (i / k) | 0, m = l ? n - k : k; return [(i % k) - (m - 1) / 2, (r - 1) / 2 - l]; } }; }
  him() { return this.tall ? [7, 9.4, -8.5] : [14, 8, -9]; }
  skygge(v) { for (const p of this.Pl) p.sk.visible = v && !p.b.visible; } lys(i) { this.Pl.forEach((p, j) => { p.nu.visible = j === i; }); if (i >= 0) this.Pl[i].sp.v = 5; }
  fyldt(i) { const p = this.Pl[i]; p.b.visible = true; p.sk.visible = false; p.nu.visible = false; p.sp.x = 1.35; p.sp.v = -3; this.K.snd.play("bonk", 0.4, { p: 1.5 }); this.K.fx.stars(p.g.getWorldPosition(V()), 10); }
  // Læg bogstaver frem: det rigtige er altid med, og to ens ligger der aldrig
  saet(i, c) { const t = this.L.find((q) => !q.g.visible); if (!t) return; if (t.ch !== c) { t.o.clear(); t.o.add(block(c).g); t.ch = c; t.say = ["l" + SAY(c)]; } t.k0 = this.tall ? 0.85 : 1.2; const [x, z] = this.spots(this.ns)[i]; this.lay(t, x, z); t.i = i; this.sl[i] = t; this.K.snd.pop(); return t; }
  valg(c, nyt) {
    const n = (this.ns = this.antal()); if (nyt && this.sl) { this.drop(this.sl.filter(Boolean)); this.sl = null; } this.sl ||= Array(n).fill(null); this.sl.forEach((t, i) => { if (t && !t.on) this.sl[i] = null; });
    if (!this.sl.some((t) => t?.ch === c)) { const fri = this.sl.map((t, i) => (t ? -1 : i)).filter((i) => i >= 0), i = (fri.length ? fri : this.sl.map((_, i) => i))[(RND() * (fri.length || n)) | 0]; if (this.sl[i]) this.drop([this.sl[i]]); this.saet(i, c); }
    for (let i = 0; i < n; i++) if (!this.sl[i]) { const har = this.sl.map((t) => t?.ch), l = shuf([...new Set(this.W)].filter((q) => !har.includes(q))), a = shuf(ALFA.filter((q) => !har.includes(q) && !this.W.includes(q))); this.saet(i, (this.lv && RND() < 0.5) || !l.length ? a[0] : l[0]); }
    return this.sl.find((t) => t.ch === c);
  }
  antal() { return [3, 4, 5][this.lv]; }
  spots(n) { return Array.from({ length: n }, (_, i) => { const u = n > 1 ? (i / (n - 1)) * 2 - 1 : 0; return [u * (this.tall ? 2.9 : [0, 0, 0, 3.6, 4.6, 5.4][n]), this.zt + (this.tall && n > 3 ? (i % 2 ? -1.1 : 1.1) : 0)]; }); }
  spoerg(pre) { const i = this.ko[this.k], c = this.W[i], t = this.valg(c, this.nyt); this.lys(i); const w = "w" + SAY(c); this.ask(pre || [w], t, PIC.letter(c, css(LC[c])), { show: this.lv < 2 }); this.efterhjaelp = w; }
  wrong(t) { if (t.k === "bog" && this.efterhjaelp) { super.wrong(t); this.q.say = [this.efterhjaelp]; } else super.wrong(t); }
  right(t) {
    if (t.k !== "bog") return this.maal(t); const { K } = this, i = this.ko[this.k++], c = t.ch, sidste = this.k >= this.ko.length, p = this.Pl[i]; t.on = false; t.sp.v = 8; this.sl[t.i] = null; const w0 = this.koer?.(t) || 0;
    this.later(w0, () => { const to = this.G.worldToLocal(p.g.getWorldPosition(V())); K.snd.whoosh(0.4); this.throw(t, to, 0.6, 1.6, () => { t.g.visible = false; t.fly = 0; this.fyldt(i); }, (this.R.scale.x * 0.9) / t.k0); });
    if (sidste || !this.n) { this.lys(-1); if (sidste) this.later(w0 + 0.9, () => { this.drop(this.L); this.sl = null; }); return this.yes(t, [w0, "l" + SAY(c)], { nogag: 1, min: 2.2 + w0 }); }
    K.snd.right(this.k); K.fx.stars(t.p.clone().setY(t.p.y + 1.2), 22); K.fx.confetti(t.p.clone().setY(t.p.y + 1.2), 20, 5); K.hero().setMood("star", 1); K.hero().play("cheer", 1); K.cheer("cheer", 1); K.pic(null); const d = K.say([0.25 + w0, "l" + SAY(c)]); this.q = null; this.lys(-1); this.later(max(1.3 + w0, d + 0.15), () => this.spoerg());
  }
  // Hele navnet staves højt, og hvert bogstav lyser op, når det bliver sagt
  stav(lys) { const l = ["@stavs"], { K } = this, fast = this.W.length > 8; let at = 0.05; for (const n of K.navn.tag("stavs")) at += (LEN(n) || 1) + 0.12; if (fast) return l; this.W.forEach((c, i) => { const n = "l" + SAY(c); l.push(n); this.later(at, () => { K.snd.note("piano", 72 + [0, 2, 4, 5, 7, 9, 11, 12][i % 8], 0.4); lys(i); }); at += LEN(n) + 0.12; }); return l; }
  slutsang(foer, lys) { const { K } = this, d = K.say(foer); K.cheer("cheer", 3); K.hero().play("cheer", 2.4); K.hero().setMood("star", 4); this.later(d + 0.1, () => { const e = K.say(this.stav(lys)); this.later(e + 0.3, () => this.yes(null, [], { nogag: 1, min: 1.6 })); }); }
  himmel(i, o = 1) { const h = this.Hl[i]; if (!h) return; h.m.visible = true; h.k = 0.001; const p = h.m.getWorldPosition(V()); if (o) this.K.fx.stars(p, 24, GUL); }
  hop(i) { const h = this.Hl[i]; if (h) { h.v = 1; this.K.fx.stars(h.m.getWorldPosition(V()), 18, GUL); } }
  ryd() { this.hide(); this.sl = null; this.lys(-1); for (const p of this.Pl) p.b.visible = false; for (const h of this.Hl) { h.m.visible = false; h.k = 0; h.v = 0; } }
  faelles(t, dt) {
    if (this.sidst !== this.tall) { this.sidst = this.tall; this.fp = null; this.skala(); this.sl?.forEach((a, i) => { if (!a?.on) return; const [x, z] = this.spots(this.ns)[i]; a.x = x; a.z = z; a.p = this.w(x, z); a.g.position.set(x, this.gh(x, z), z); }); this.vendt?.(); }
    this.pin(); this.move(t, dt); this.Pl.forEach((p, i) => { p.g.scale.setScalar(p.sp.step(1, dt) * (p.nu.visible ? 1.06 + 0.05 * sin(t * 6) : 1)); });
    this.Hl.forEach((h, i) => { if (!h.m.visible) return; h.k = min(1, h.k + dt * 2.4); h.v = max(0, (h.v || 0) - dt * 1.6); h.m.scale.setScalar(this.hs * (smooth(0, 1, h.k) + 0.25 * sin(h.k * PI) + 0.3 * sin(h.v * PI)) + 0.001); h.m.rotation.z = 0.05 * sin(t * 1.5 + i); });
  }
}
// ---------- raketten
const raket = (p) => mesh("bograket", (b) => {
  b.add(new T.LatheGeometry(new T.SplineCurve([[0, 0.55], [0.75, 0.55], [1.12, 1.2], [1.34, 2.5], [1.2, 3.9], [0.72, 5.3], [0.16, 6.35], [0, 6.42]].map((q) => new T.Vector2(...q))).getPoints(56), 48), { r: 0.25, col: (v) => (v.y > 4.5 ? 0xff7a1a : abs(v.y - 1.45) < 0.17 || abs(v.y - 4.36) < 0.14 ? 0xffc21a : 0x18b5a4) }); b.add(sph(0.26, 20, 14), YE, M(0, 6.5, 0)); b.add(cyl(0.7, 0.45, 0.95, 32, 0.06), DK, M(0, 0.36, 0));
  for (let i = 0; i < 4; i++) { const a = (i * TAU) / 4 + PI / 4; b.add(sph(0.62, 26, 18), VI, M(sin(a) * 1.3, 0.85, cos(a) * 1.3, 0, a, 0, 0.3, 1.7, 1.05)); b.add(sph(0.24, 16, 12), YE, M(sin(a) * 1.55, 0.02, cos(a) * 1.55)); } eyes(b, 0.42, 3.2, 1.1, 0.3); smil(b, 2.74, 1.3, 0.32); for (const s of [-1, 1]) b.add(sph(0.2, 16, 10), PK, M(s * 0.78, 2.74, 1.0, 0, s * 0.55, 0, 1, 0.65, 0.35));
}, p);
class NavnRak extends Stav {
  constructor(K) {
    super(K, "navnrak"); this.stage = { e: 0.52 }; mesh("raketplade", (b) => { b.add(cyl(2.7, 0.3, 2.9, 52, 0.08), { c: 0x5b6bd6, r: 0.4 }, M(0, 0.12, 0)); for (let i = 0; i < 14; i++) b.add(sph(0.14, 12, 8), { c: i % 2 ? 0xffd21e : 0xff5a4a, k: 11.4 }, M(cos((i / 14) * TAU) * 2.6, 0.33, sin((i / 14) * TAU) * 2.6)); }, this.put(new T.Group(), 0, -6));
    this.Ra = this.mk((f) => { this.r1 = new T.Group(); f.add(this.r1); raket(this.r1); this.fl = new T.Group(); this.fl.rotation.x = PI; this.fl.position.y = 0.3; this.fl.scale.setScalar(1.3); flame(this.fl); this.fl.visible = false; this.r1.add(this.fl); }, { k: "rak", r: 1.8, py: 2.9, pr: 2.4, ty: 0.1 }); this.Ra.hold = 1; this.byg(); this.idleSet();
  }
  get zt() { return this.tall ? 2.6 : 2.1; } set zt(v) {}
  get hero0() { return this.tall ? [-2.8, -5.2] : [-6.2, -4]; }
  raek() { return this.tall ? [6.6, 0, 1.15, -1.9, 0.8] : [10.4, 0, 1.2, -2.3, 0.92]; }
  pts() { if (this.op) return this.view(this.tall ? [[-3.4, 0, -4], [3.4, 0, -4], [0, 11.4, -8.5], [0, 0, 1]] : [[-6.4, 0, -4], [6.4, 0, -4], [0, 10, -8.5], [0, 0, 1]]); return this.view(this.tall ? [[-3.9, 0, 1.6], [3.9, 0, 1.6], [0, 6.4, -6], [0, 0, 4.4]] : [[-6.9, 0, 1.6], [6.9, 0, 1.6], [0, 6.4, -6], [0, 0, 3.6]]); }
  op0(on) { const t = this.Ra; this.lay(t, 0, -6, on); t.up = 1; t.s = 1; t.g.position.y = this.gh(0, -6) + 0.3; this.r1.position.y = 0; this.fl.visible = false; }
  idleSet() { this.ryd(); this.op = 0; this.fp = null; this.op0(0); this.R.visible = true; this.byg(); this.skygge(true); }
  setup() { this.idleSet(); this.skygge(this.lv < 2); this.ko = this.W.map((_, i) => i); this.N = 3; this.intro = ["rak0"]; }
  stop() { super.stop(); this.K.dim(0); }
  next() { if (!this.n) { const w = "w" + SAY(this.W[0]); this.spoerg(this.lv ? ["rakfoerst"] : ["rakfoerst", w]); } else if (this.n === 1) this.spoerg(); else { this.Ra.on = true; this.fp = null; this.ask(["rakklar"], this.Ra, PIC.nraket(), { show: 1 }); } }
  maal(t) {
    const { K } = this, top = V(0, 3.4, -6); t.on = false; t.sp.v = 7; K.snd.right(4); K.pic(null); this.q = null;
    // Bogstaverne hopper ombord, og så tælles der ned
    this.Pl.forEach((p, i) => this.later(0.12 + i * 0.13, () => { const b = p.b, a = this.G.worldToLocal(b.getWorldPosition(V())), s = this.R.scale.x * 0.9; this.G.attach(b); K.snd.pop(); this.tween(0.5, (u) => { b.position.lerpVectors(a, top, u); b.position.y += 6 * u * (1 - u); b.scale.setScalar(s * (1 - u * 0.8)); b.rotation.y = u * TAU; }, () => { b.visible = false; p.g.add(b); b.position.set(0, -0.86, 0.35); b.scale.setScalar(0.9); b.rotation.y = 0; t.sp.v = -3; }); })); const a0 = 0.9 + this.W.length * 0.13;
    this.later(a0, () => { this.R.visible = false; this.op = 1; this.fp = null; K.dim(0.95); K.say(["n3", 0.45, "n2", 0.45, "n1"]); for (let i = 0; i < 3; i++) this.later(i * 0.95, () => { K.big(3 - i, this.w(0, -6, 6.2), 2.4); K.snd.play("pip", 0.4, { p: 1 + i * 0.2 }); K.shake(0.12 + i * 0.1); t.sp.v = 5; }); });
    this.later(a0 + 2.9, () => { K.snd.rocket(); this.fl.visible = true; K.shake(0.7); K.cheer("wow", 2); K.hero().play("wow", 1.6); K.hero().setMood("wow", 2); this.fart = 1; this.tween(2.6, (u) => { this.r1.position.y = 17 * u * u; this.r1.rotation.z = 0.05 * sin(u * 40); const p = this.w(0, -6, 0.6 + 17 * u * u); for (let i = 0; i < 2; i++) K.fx.add({ x: p.x + (RND() - 0.5), y: p.y, z: p.z + (RND() - 0.5), t: 0, vx: (RND() - 0.5) * 4, vy: -2, vz: (RND() - 0.5) * 4, d: 1.4, s: 0.5, s1: 1.9, life: 1.3, a: 0.7, col: [1.1, 1, 0.95] }); }, () => { this.fl.visible = false; }); });
    this.later(a0 + 5.2, () => { K.snd.play("giga", 0.9); const p = this.w(0, -8, 9.5); K.fx.burst(p, 46, (i, r, q) => ({ t: 0, vx: cos(q) * (2 + r() * 5), vz: sin(q) * 2, vy: (r() - 0.6) * 5, d: 1.4, s: 0.5, s1: 2, life: 1.7, a: 0.6, col: [0.5, 1, 0.3] })); K.shake(0.4); K.snd.play("kids", 0.8, { at: 0.5 }); K.cheer("giggle", 2.2); K.hero().play("giggle", 2); K.hero().setMood("joy", 2.4); const d = K.say([0.5, "rakprut"]); this.later(d + 0.1, () => { this.W.forEach((_, i) => this.later(i * 0.22, () => { this.himmel(i); K.snd.note("coin", 79 + i * 2, 0.4); })); this.later(this.W.length * 0.22 + 0.3, () => this.slutsang(["rakgod"], (i) => this.hop(i))); }); });
  }
  tick(t, dt) { if (!this.K.near(this.I) && !this.on) return; this.faelles(t, dt); if (!this.fl.visible) this.r1.rotation.z = 0.025 * sin(t * 1.6); else this.fl.scale.set(1.3, 1.5 + 0.4 * sin(t * 40), 1.3); }
}
// ---------- racerbilen
const racer = (p) => mesh("bogracer", (b) => {
  b.add(rbox(1.5, 0.62, 3.7, 0.3, { k: 6 }), OR, M(0, 0.68, -0.1)); b.add(sph(0.75, 30, 20), OR, M(0, 0.66, -1.9, 0, 0, 0, 0.95, 0.5, 1.15)); b.add(rbox(0.36, 0.08, 3.4, 0.03), TU, M(0, 1.0, -0.4)); b.add(rbox(2.3, 0.14, 0.62, 0.06), TU, M(0, 0.4, -2.5)); for (const s of [-1, 1]) { b.add(rbox(0.6, 0.5, 1.9, 0.22), TU, M(s * 0.92, 0.62, 0.05)); b.add(rbox(0.12, 0.75, 0.34, 0.05), DK, M(s * 0.72, 1.12, 1.6)); b.add(cyl(0.14, 0.5, 0.18, 18, 0.03), ST, M(s * 0.34, 0.62, 1.84, PI / 2)); b.add(sph(0.15, 14, 10), { c: 0xff5a4a, k: 11.2 }, M(s * 0.62, 0.84, 1.72)); }
  b.add(rbox(2.3, 0.62, 0.16, 0.07), YE, M(0, 1.6, 1.68, -0.12)); eyes(b, 0.42, 1.62, 1.79, 0.22); smil(b, 1.42, 1.8, 0.15); b.add(rbox(1.0, 0.3, 1.0, 0.14), DK, M(0, 0.98, 0.42)); b.add(new T.TorusGeometry(0.24, 0.06, 10, 24), DK, M(0, 1.3, -0.35, -0.5));
}, p), hjul = (p) => mesh("boghjul", (b) => { b.add(cyl(0.52, 0.42, 0.52, 28, 0.1), DK, M(0, 0, 0, 0, 0, PI / 2)); b.add(cyl(0.27, 0.46, 0.27, 20, 0.03), YE, M(0, 0, 0, 0, 0, PI / 2)); for (let i = 0; i < 3; i++) b.add(rbox(0.48, 0.12, 0.5, 0.04), WH, M(0, 0, 0, (i * PI) / 3)); }, p);
const pokal = (p) => mesh("bogpokal", (b) => { const G = { c: 0xffc21a, r: 0.18, m: 0.35 }; b.add(new T.LatheGeometry(new T.SplineCurve([[0, 1.55], [0.35, 1.6], [1.05, 2.2], [1.3, 3.3], [1.42, 3.7], [1.28, 3.7], [1.1, 3.2], [0, 2.4]].map((q) => new T.Vector2(...q))).getPoints(48), 44), G); b.add(cyl(0.2, 0.7, 0.32, 24, 0.05), G, M(0, 1.35, 0)); for (const s of [-1, 1]) b.add(new T.TorusGeometry(0.52, 0.12, 14, 32), G, M(s * 1.42, 2.95, 0)); b.add(rbox(3.4, 1.05, 1.3, 0.16), { c: 0x7a4ff0, r: 0.4 }, M(0, 0.52, 0)); eyes(b, 0.38, 3.0, 1.12, 0.25); smil(b, 2.68, 1.13, 0.28); }, p);
const flag = (p) => mesh("bogflag", (b) => { b.add(cyl(0.1, 3.4, 0.12, 16, 0.02), ST, M(-1.1, 1.7, 0)); b.add(sph(0.2, 16, 12), YE, M(-1.1, 3.5, 0)); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) b.add(rbox(0.41, 0.41, 0.08, 0.01), (i + j) % 2 ? DK : WH, M(-0.82 + i * 0.4, 3.1 - j * 0.4, 0.14 * sin(i * 1.1))); b.add(cyl(0.5, 0.18, 0.6, 24, 0.05), YE, M(-1.1, 0.08, 0)); }, p);
class NavnBil extends Stav {
  constructor(K) {
    super(K, "navnbil"); this.stage = { e: 0.66 }; this.zt = -2.3; this.nyt = 1; this.cx = 0; this.cz = 3.2; this.fart = 0; this.kx = 0; this.vej = new T.Group(); this.put(this.vej, 0, 0, -0.02); mesh("navnvej", (b) => { b.add(rbox(9, 0.24, 16.4, 0.08), { c: 0x59616e, r: 0.8 }, M(0, 0, -0.8)); }, this.vej); this.stribe = new T.Group(); this.vej.add(this.stribe); mesh("navnstriber", (b) => { for (let i = 0; i < 6; i++) { for (const s of [-1, 1]) { b.add(rbox(0.22, 0.05, 1.3, 0.02), WH, M(s * 1.5, 0.12, -8 + i * 2.4)); b.add(rbox(0.5, 0.2, 1.2, 0.07), { c: 0xff5a4a, r: 0.4 }, M(s * 4.45, 0.14, -8 + i * 2.4)); b.add(rbox(0.5, 0.2, 1.2, 0.07), WH, M(s * 4.45, 0.14, -6.8 + i * 2.4)); } } }, this.stribe);
    this.port = new T.Group(); this.G.add(this.port); mesh("navnport", (b) => { for (const s of [-1, 1]) { b.add(cyl(0.3, 5.2, 0.36, 24, 0.05), TU, M(s * 5.4, 2.6, 0)); b.add(sph(0.52, 24, 16), OR, M(s * 5.4, 5.4, 0)); } b.add(rbox(11, 0.3, 0.3, 0.12), YE, M(0, 5.1, -0.1)); b.add(rbox(11, 0.3, 0.3, 0.12), YE, M(0, 2.9, -0.1)); }, this.port);
    this.Bi = new T.Group(); this.G.add(this.Bi); this.B1 = new T.Group(); this.Bi.add(this.B1); racer(this.B1); this.hj = [[-1.1, -1.55], [1.1, -1.55], [-1.12, 1.25], [1.12, 1.25]].map(([x, z]) => { const g = new T.Group(); g.position.set(x, 0.52, z); this.Bi.add(g); hjul(g); return g; }); this.bs = new Spring(1, 160, 7); this.Fl = this.mk((f) => flag(f), { k: "flag", r: 1.4, py: 1.9, pr: 1.9, ty: -0.3 }); this.Po = new T.Group(); this.G.add(this.Po); pokal(this.Po); this.Pn = new T.Mesh(new T.PlaneGeometry(3.1, 0.8)); this.Pn.position.set(0, 0.53, 0.67); this.Po.add(this.Pn); this.byg(); this.idleSet();
  }
  get hero0() { return [this.on || this.hp ? this.cx : 0, 3.6]; }
  raek() { return this.tall ? [6.0, 0, 4, -7.4, 0.72] : [9.6, 0, 4, -7.4, 0.92]; }
  pts() { return this.view(this.tall ? [[-3.7, 0, -2], [3.7, 0, -2], [0, 5.2, -7.4], [0, 0, 5.4]] : [[-6, 0, -2], [6, 0, -2], [0, 5.2, -7.4], [0, 0, 5]]); }
  antal() { return 3; } spots() { const w = this.tall ? 2.35 : 3; return [[-w, this.zt], [0, this.zt], [w, this.zt]]; }
  vendt() { const s = this.tall ? 0.78 : 1; this.vej.scale.x = s; this.port.scale.set(this.tall ? 0.68 : 1, 1, 1); this.port.position.set(0, this.gh(0, 0), -7.6); }
  saet(i, c) { const t = super.saet(i, c); if (t) { const z = t.z, y = t.g.position.y; t.fly = 1; t.s = t.k0; this.tween(0.9, (u) => { t.g.position.set(t.x, y + 0.25 * abs(sin(u * 12)) * (1 - u), z - 5.5 * (1 - u) ** 2); t.s = t.k0 * smooth(0, 0.3, u); }, () => { t.fly = 0; t.up = 1; }); } return t; }
  idleSet() { this.ryd(); this.tur = 0; this.vend = 0; this.Po.visible = false; this.hp = null; this.cz = 3.2; this.kx = 0; this.byg(); this.vendt(); this.skygge(true); this.fp = null; }
  setup() { this.idleSet(); this.skygge(this.lv < 2); this.ko = this.W.map((_, i) => i); this.N = 3; this.intro = ["bil0"]; this.K.costume({ hat: "hjelm" }); this.hp = { x: 0, z: 3.6, y: 0.7 }; this.skub = 1.6; }
  stop() { super.stop(); this.K.costume(null); this.hp = null; this.K.snd.motor(0); }
  next() { this.skub = 0.9; if (!this.n) this.spoerg(this.lv ? ["rakfoerst"] : ["w" + SAY(this.W[0])]); else if (this.n === 1) this.spoerg(); else { this.lay(this.Fl, 0, this.zt); this.ask(["bilmaal"], this.Fl, PIC.nflag(), { show: 1 }); } }
  // Pilene styrer bilen fra bane til bane, og pil op kører, ligesom mellemrum
  mash(c) { if (c !== "ArrowUp") return false; this.K.pick(); return true; }
  koer(t) { this.kx = t.x; this.skub = 1.5; this.K.snd.play("vroom", 0.8); this.bs.v = -4; this.tween(1, (u) => { this.cz = 3.2 - 4 * sin(smooth(0, 1, u) * PI); }); this.later(0.45, () => { this.K.shake(0.2); this.K.fx.stars(t.p.clone().setY(t.p.y + 1), 16); }); if (this.sl) this.later(0.7, () => this.sl && this.drop(this.sl.filter((a) => a && a !== t))); return 0.42; }
  maal(t) {
    const { K } = this; t.on = false; this.q = null; K.pic(null); K.snd.right(4); this.kx = 0; this.skub = 9; K.snd.play("vroom", 0.9); K.snd.play("vroom", 0.7, { at: 0.5, p: 1.2 }); this.bs.v = -6; this.later(0.35, () => { t.sp.v = 9; K.fx.confetti(this.w(0, this.zt, 2.4), 60, 8); this.drop([t]); });
    this.later(0.9, () => { K.snd.play("lang", 1); const d = K.say([0.7, "bilprut"]); K.shake(0.4); for (let i = 0; i < 9; i++) this.later(i * 0.11, () => { const p = this.w(this.cx, this.cz + 2.1, 0.8), q = this.w(this.cx, this.cz + 5, 1.2).sub(p); K.fx.burst(p, 5, (k, r) => ({ t: 0, vx: q.x * (0.6 + r()) + (r() - 0.5) * 2, vz: q.z * (0.6 + r()) + (r() - 0.5) * 2, vy: r() * 1.6, d: 1.4, s: 0.4, s1: 1.7, life: 1.4, a: 0.6, col: [0.5, 1, 0.3] })); this.bs.v = 3; }); this.later(0.6, () => { K.snd.play("kids", 0.8); K.cheer("giggle", 2); K.hero().play("giggle", 2); K.hero().setMood("joy", 2.4); });
      this.later(d + 0.2, () => { this.skub = 0; this.vend = 1; const P = this.Po, s = this.tall ? 0.95 : 1.15, a = this.gh(0, -2.4); this.Pn.material = skrift(K.navn.vis(), 512, 132, "#fff6d8", "#7a2fe0"); P.visible = true; P.position.set(0, a, -2.6); K.snd.play("grow", 0.6); this.tween(0.9, (u) => { P.scale.setScalar(s * (smooth(0, 1, u) + 0.3 * sin(u * PI))); P.rotation.y = TAU * smooth(0, 1, u); }, () => { P.rotation.y = 0; K.snd.clang(); K.fx.ring(this.w(0, -2.6, 2.4), [2.6, 2, 0.6], 8); K.fx.confetti(this.w(0, -2.6, 3.6), 90, 9); this.slutsang(["bilgod"], (i) => { const p = this.Pl[i]; p.sp.v = 9; K.fx.stars(p.g.getWorldPosition(V()), 14, GUL); }); }); }); });
  }
  pose(r, me) { super.pose(r, me); if (me && this.hp && this.K.near(this.I) && !this.K.leaping() && !this.vend) { r.g.quaternion.setFromAxisAngle(V(0, 1, 0), this.I.a0 - (this.hx || 0)); r.g.updateMatrixWorld(true); } }
  tick(t, dt) {
    const { K } = this; if (!K.near(this.I) && !this.on) return; if (this.on && this.cur?.on) this.kx = this.cur.x; const x0 = this.cx; this.cx = damp(this.cx, this.on ? this.kx : 0, 7, dt); const vx = (this.cx - x0) / max(dt, 0.001); this.hx = damp(this.hx || 0, min(0.4, max(-0.4, vx * 0.06)), 10, dt); this.faelles(t, dt);
    this.skub = max(0, (this.skub || 0) - dt); this.fart = damp(this.fart, this.skub > 0 ? 17 : 0, this.skub > 0 ? 5 : 3, dt); this.tur = (this.tur + this.fart * dt) % 2.4; this.stribe.position.z = this.tur; const y = this.gh(0, 0) + 0.1, s = this.bs.step(1, dt), go = this.on ? 1 : 0; this.Bi.position.set(this.cx, y, this.cz); this.Bi.rotation.y = -this.hx; this.B1.position.y = 0.02 * sin(t * 26) * go + 0.03 * sin(t * 3); this.B1.rotation.x = 0.05 * (1 - s); this.B1.scale.set(1, s, 2 - s); this.rul = (this.rul || 0) - this.fart * dt * 1.6; for (const w of this.hj) w.rotation.x = this.rul; if (this.hp) { this.hp.x = this.cx; this.hp.z = this.cz + 0.42; this.hp.y = 0.86 + this.B1.position.y; } K.snd.motor(this.on ? 0.3 + this.fart * 0.035 : 0, "motor"); if (this.fart > 9 && RND() < dt * 14) K.fx.dust(this.w(this.cx + (RND() - 0.5) * 2, this.cz + 1.8, 0.3), 1, 0.8);
  }
}
// ---------- flyvemaskinerne
const FF = [0xff5a6e, 0x2f8cf0, 0x35b957];
const flyK = (c, p) => mesh("bogfly" + c, (b) => { const C = { c, r: 0.3 }; b.add(sph(0.8, 36, 26), C, M(0, 0, 0, 0, 0, 0, 1.45, 0.92, 0.92)); b.add(sph(0.42, 26, 18), C, M(-1.25, 0.18, 0, 0, 0, 0, 1.3, 0.75, 0.6)); b.add(rbox(0.5, 0.85, 0.14, 0.07), YE, M(-1.6, 0.62, 0, 0, 0, 0.35)); b.add(rbox(0.5, 0.1, 1.5, 0.05), YE, M(-1.55, 0.25, 0)); for (const y of [-0.4, 0.92]) b.add(rbox(0.95, 0.13, 3.5, 0.06), YE, M(0.1, y, 0)); for (const s of [-1, 1]) b.add(cyl(0.05, 1.3, 0.05, 10), DK, M(0.1, 0.26, s * 1.25)); b.add(cyl(0.3, 0.2, 0.36, 24, 0.05), DK, M(1.16, 0, 0, 0, 0, -PI / 2)); eyes2(b); b.add(sph(0.17, 14, 10), PK, M(0.98, -0.2, 0.5, 0, 0.7, 0, 1, 0.65, 0.4)); for (const s of [-1, 1]) b.add(cyl(0.24, 0.14, 0.24, 20, 0.04), DK, M(0.25, -1.02, s * 0.45, PI / 2)); b.add(rbox(0.12, 0.5, 0.9, 0.04), DK, M(0.25, -0.78, 0)); }, p);
const eyes2 = (b) => { for (const [x, z, r] of [[0.42, 0.7, 0.6], [0.86, 0.5, 0.9]]) { const n = V(sin(r), 0.15, cos(r)); b.add(sph(0.23, 20, 14), { c: 0xffffff, r: 0.2 }, M(x, 0.2, z, 0, r, 0, 1, 1.15, 0.6)); b.add(sph(0.13, 14, 10), DK, M(x + n.x * 0.1, 0.2, z + n.z * 0.1, 0, r, 0, 1, 1.15, 0.6)); b.add(sph(0.05, 8, 6), WH, M(x + n.x * 0.17 + 0.02, 0.29, z + n.z * 0.17)); } };
const propel = (p) => { const g = new T.Group(); g.position.x = 1.32; p.add(g); mesh("bogpropel", (b) => { b.add(sph(0.17, 16, 12), YE); for (let i = 0; i < 3; i++) b.add(sph(0.3, 18, 12), WH, new T.Matrix4().multiplyMatrices(M(0, 0, 0, (i * TAU) / 3), M(0, 0.5, 0, 0, 0, 0, 0.18, 1.4, 0.5))); }, g); return g; };
class NavnFly extends Stav {
  constructor(K) {
    super(K, "navnfly"); this.stage = { e: 0.5 }; this.pr = []; const fly = (c, p) => { const g = new T.Group(); p.add(g); flyK(c, g); this.pr.push(propel(g)); return g; };
    this.F = FF.map((c, i) => { const t = this.mk((f) => { const g = new T.Group(); g.rotation.x = -0.22; g.position.y = 1; f.add(g); fly(c, g).position.x = 2.6; const q = new T.Mesh(new T.PlaneGeometry(4.5, 1.35, 18, 1)); q.position.x = -1.75; g.add(q); mesh("bogline", (b) => { b.add(cyl(0.05, 0.75, 0.05, 8), DK, M(0.72, 0, 0, 0, 0, PI / 2)); for (const y of [-0.74, 0.74]) b.add(cyl(0.07, 4.6, 0.07, 10), WH, M(-1.75, y, 0, 0, 0, PI / 2)); }, g); f.userData.q = q; }, { k: "fly", i, r: 2.5, py: 1, pr: 1.1, tx: 1.05, ty: 0.75 }); t.pp = () => [-3.2, -1.7, -0.2, 1.4, 2.8].map((k) => { const [x, z] = this.K.W.at(this.I, t.x + k * t.k0, t.z); return V(x, t.p.y + 1 * t.k0, z); }); return t; });
    this.S = new T.Group(); this.G.add(this.S); this.S1 = fly(FF[0], this.S); this.S.rotation.x = -0.12; this.li = mesh("bogsnor", (b) => b.add(cyl(0.05, 1, 0.05, 8), DK, M(0, 0, 0, 0, 0, PI / 2)), this.G); this.X = this.mk(() => {}, { k: "sky", r: 1.6, py: 0, pr: 2.2, ty: -1.7 }); this.byg(1); this.idleSet();
  }
  get hero0() { return [0, 4.5]; } get zt() { return this.tall ? -1.3 : -0.6; } set zt(v) {}
  raek() { return this.tall ? [5.1, -0.85, 4.1, -4, 0.8] : [9, -1.2, 4.1, -4, 0.95]; }
  him() { return this.tall ? [7, 6.6, -7] : [14, 6.4, -7]; }
  pts() { return this.view(this.tall ? [[-3.8, 0, -1], [3.8, 0, -1], [0, 7.6, -4], [0, 0, 5.4]] : [[-6.6, 0, -1], [6.6, 0, -1], [0, 7.8, -4], [0, 0, 5.2]]); }
  trin() { const s = this.R.scale.x, x = this.R.position.x + this.linjer().max * 1.025 * s + (this.tall ? 1.35 : 2.1), k = this.tall ? 0.72 : 1; return { x, y: this.R.position.y, z: this.R.position.z, k }; }
  vis2(on) { this.R.visible = this.S.visible = this.li.visible = on; if (on) { const p = this.trin(); this.S.position.set(p.x, p.y, p.z); this.S.scale.setScalar(p.k); this.li.position.set(p.x - p.k * 1.7, p.y, p.z); this.li.scale.set(p.k * 0.9, 1, 1); } }
  vendt() { if (this.R.visible) this.vis2(true); if (this.X.g.visible) this.xsaet(); if (this.F.some((t) => t.on)) this.F.forEach((t) => t.on && this.flyLay(t, t.nr, t.nn, 1)); }
  flyLay(t, i, n, on) { t.nr = i; t.nn = n; t.k0 = this.tall ? 0.92 : 1.3; this.lay(t, this.tall ? (i - 1) * 0.02 : (i - (n - 1) / 2) * 1.5, -3.6, on, (this.tall ? 0.5 : 0.2) + i * (this.tall ? 2.15 : 2.45)); }
  idleSet() { this.ryd(); this.byg(1); this.vis2(true); this.Pl.forEach((p) => { p.b.visible = true; }); this.skygge(false); this.skriver = 0; this.fp = null; }
  setup() { this.idleSet(); this.vis2(false); const n = this.W.length, m = min(n, [1, 2, 3][this.lv]); this.ko = shuf(this.W.map((_, i) => i)).slice(0, m).sort((a, b) => a - b); this.N = 3; this.intro = []; }
  begin(lv) { super.begin(lv); this.K.snd.play("propel", 0.3, { d: 2 }); }
  // Først: find dit eget navn. På det letteste trin ligner de andre navne ikke
  next() {
    const { K } = this; if (this.n === 1) return this.vind(); if (this.n === 2) { this.xsaet(); this.fp = null; return this.ask(["flyskriv"], this.X, PIC.nfly(), { show: 1 }); }
    const mit = K.navn.vis(), b = this.W, n = this.lv ? 3 : 2, a = shuf(KENDTE.filter((q) => q !== mit)), ens = (q) => bogst(q)[0] === b[0], l = this.lv < 2 ? a.filter((q) => !ens(q)) : [...a.filter(ens).slice(0, 1), ...a.filter((q) => !ens(q))], navne = shuf([mit, ...l.slice(0, n - 1)]);
    const F = shuf(this.F).slice(0, n); F.forEach((t, i) => { this.flyLay(t, i, n, 1); t.navn = navne[i]; t.o.userData.q.material = skrift(navne[i], 512, 154, "#fffdf2", ["#d81e45", "#1657c0", "#1d7f35"][t.i]); t.say = ["nv_staar", "N_" + navne[i].toLowerCase()]; const z = t.g.position.clone(); t.fly = 1; t.s = t.k0; this.tween(1.1, (u) => { t.g.position.set(z.x - 14 * (1 - u) ** 2, z.y, z.z); }, () => { t.fly = 0; t.up = 1; }); });
    this.mit = F.find((t) => t.navn === mit); this.ask(["fly0"], this.mit, PIC.navn(mit), { show: this.lv < 2 }); this.q.say = ["flyfind"];
  }
  wrong(t) { if (t.k === "fly") { const { K } = this, q = this.q; K.oops(t); t.w.v = 9; if (q.wrong >= 2) this.help(); return void K.say([...t.say, 0.15, ...q.say]); } super.wrong(t); }
  // Vinden tager et eller flere bogstaver, og så skal de findes igen
  vind() {
    const { K } = this; this.hide(this.F); this.vis2(true); this.skygge(false); this.Pl.forEach((p) => { p.b.visible = true; p.sp.x = 0.2; }); const d = K.say([0.3, "flyblaest"]); this.lock = 1; this.later(0.9, () => { K.W.gust.value = 1; K.snd.whoosh(0.9); K.snd.leaves(); K.fx.leaves(this.w(-4, -2, 4), 40, 5); K.shake(0.25); K.hero().setMood("wow", 1.6); K.hero().play("wow", 1.2);
      this.ko.forEach((i, j) => this.later(j * 0.2, () => { const p = this.Pl[i], b = p.b, a = b.position.clone(); K.snd.play("pf", 0.7); this.tween(1.1, (u) => { b.position.set(a.x + 16 * u * u, a.y + 7 * u, a.z + 3 * u); b.rotation.set(u * 7, u * 5, u * 6); }, () => { b.visible = false; b.position.copy(a); b.rotation.set(0, 0, 0); p.sk.visible = this.lv < 1; }); })); });
    this.later(max(d + 0.1, 2.6), () => { this.lock = 0; const w = "w" + SAY(this.W[this.ko[0]]); this.spoerg(this.lv ? ["flymangler"] : ["flymangler", 0.1, w]); });
  }
  spoerg(pre) { super.spoerg(pre || (this.lv > 1 ? ["flymangler"] : null)); }
  xsaet() { const p = this.trin(), t = this.X; this.lay(t, p.x, p.z, 1, p.y - this.gh(p.x, p.z)); }
  maal(t) {
    const { K } = this; if (t.k === "fly") { t.sp.v = 8; K.snd.play("propel", 0.4, { d: 2 }); this.F.forEach((a) => { if (a !== t && a.g.visible) { a.on = false; a.fly = 1; const x = a.g.position.x; this.tween(1.3, (u) => { a.g.position.x = x + 17 * u * u; }, () => { a.g.visible = false; a.fly = 0; }); } }); K.hero().play("cheer", 1.4); return this.yes(t, ["flyja", 0.1, "@staar"], { nogag: 1, min: 3 }); }
    // Maskinen skriver navnet med røg. Hvert bogstav er en lille prut
    t.on = false; t.g.visible = false; this.q = null; K.pic(null); K.snd.right(4); K.snd.play("propel", 0.5, { d: 3 }); const S = this.S, a = S.position.clone(), n = this.W.length, H = this.H.position, w = this.linjer().max * this.hs * 0.48 + 2, D = 1.4 + n * 0.5, k0 = S.scale.x; this.li.visible = false; K.say([0.9, "flyprut"]); this.skriver = 1;
    this.tween(1, (u) => { S.position.set(a.x + 13 * u * u, a.y + 3 * u, a.z); this.R.scale.multiplyScalar(0.94); }, () => { this.R.visible = false; const set = {}; this.tween(D, (u) => { const x = lerp(-w - 3, w + 4, u); S.position.set(x, H.y + 0.3 * sin(u * 14), H.z + 1); S.rotation.z = 0.12 * sin(u * 14); S.scale.setScalar(k0 * 0.85); if (abs(x) < w && RND() < 0.6) { const p = this.G.localToWorld(V(x - 1.4, H.y, H.z + 0.6)); K.fx.add({ x: p.x, y: p.y, z: p.z, t: 0, vy: 0.2, s: 0.5, s1: 1.5, life: 1.1, a: 0.6, col: [1.2, 1.2, 1.25] }); } this.Hl.forEach((h, i) => { if (!set[i] && x - 1.2 > h.m.position.x) { set[i] = 1; this.himmel(i, 0); K.snd.play(i % 3 === 2 ? "pip" : "pf", 0.85); K.fx.dust(h.m.getWorldPosition(V()), 9, 1.8, [1.3, 1.3, 1.35]); if (i % 2) K.snd.play("kids", 0.35, { at: 0.2 }); K.hero().setMood("joy", 1.4); } }); }, () => { S.visible = false; S.rotation.z = 0; this.skriver = 0; K.cheer("giggle", 1.6); this.slutsang(["flygod"], (i) => this.hop(i)); }); });
  }
  stop() { super.stop(); this.K.snd.motor(0); this.S.rotation.z = 0; }
  tick(t, dt) {
    const { K } = this; if (!K.near(this.I) && !this.on) return; this.faelles(t, dt); for (const p of this.pr) p.rotation.x += dt * 22; for (const a of this.F) if (a.g.visible && !a.fly) a.g.position.y = this.gh(a.x, a.z) + a.y + 0.12 * sin(t * 1.7 + a.i * 2); const q = 0.14 * sin(t * 1.7); if (!this.skriver && this.R.visible) { const p = this.trin(); this.S.position.y = p.y + q; this.li.position.y = p.y + q * 0.7; this.R.position.y = this.gh(0, 0) + this.raek()[2] + q * 0.5; } K.snd.motor(this.on ? (this.skriver ? 0.5 : 0.12) : 0, "propel");
  }
}
export const makeGames10 = (K) => ({ navnrak: new NavnRak(K), navnbil: new NavnBil(K), navnfly: new NavnFly(K) });
