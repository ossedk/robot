/* Nytårsaften: først briller på, så sendes raketter op efter farve, antal og form. Til sidst tælles der ned til midnat,
   og så må barnet selv fyre løs. Himlen tegner alle former med lys, og et forkert valg er bare et lille hop */
import { T, U, V, M, rbox, cyl, sph, tube, extr, PI, TAU, sin, cos, abs, min, max, lerp, smooth, sqrt } from "../../poc2/src/core.mjs";
import { mesh, COL, CSS, outline, sign, SH2 } from "./ting.mjs";
import { eyes, WEAR } from "./ting2.mjs";
import { flame } from "./biler.mjs";
import { PIC } from "./billeder.mjs";
import { shuf } from "./lege.mjs";
import { Plads } from "./lege9.mjs";
import { vaern } from "./toej.mjs";
const RND = Math.random, DK = { c: 0x2b303a, r: 0.45 }, YE = { c: 0xffc21a, r: 0.28 }, WH = { c: 0xffffff, r: 0.45 }, WO = { c: 0xc98a4e, r: 0.65, w: 0.3 }, NB = { c: 0x8a4fd0, r: 0.45 };
const LYS = { red: [2.8, 0.35, 0.35], blue: [0.4, 1.2, 3], yellow: [2.8, 2, 0.35], green: [0.5, 2.6, 0.6], orange: [2.9, 1.1, 0.25], purple: [1.7, 0.6, 3], pink: [2.9, 0.9, 1.8], hvid: [2.2, 2.2, 2.4], guld: [2.8, 1.7, 0.5] }, FA = ["red", "blue", "yellow", "green"], FX7 = Object.keys(COL);
const smil = (b, y, z, w) => b.add(tube(Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - 0.5) * 2.2; return V(sin(a) * w, y - cos(a) * w * 0.7, z); }), w * 0.15, 16, 8), DK);

// Lyset på himlen: hver gnist får én gang en start, en fart og en levetid, og resten regner grafikkortet
class Gnister {
  constructor(scene, n = 4200) {
    this.n = n; this.i = 0; const g = (this.g = new T.BufferGeometry()), A = (k, s) => { const a = new T.BufferAttribute(new Float32Array(n * s), s); a.setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); return a; }; this.p = A("position", 3); this.v = A("v", 3); this.c = A("c", 4); this.k = A("k", 4); this.u = { t: U.time, h: { value: 800 } };
    this.m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: this.u,
      vertexShader: "uniform float t,h;attribute vec3 v;attribute vec4 c,k;varying vec4 w;void main(){float a=t-k.x,f=a/k.y;vec3 p=position;float e=k.w>0.?(1.-exp(-k.w*max(a,0.)))/k.w:a;p+=v*e;p.y-=k.z*a*a*.5;float on=step(0.,a)*step(f,1.);float tw=mix(1.,.45+.55*sin(a*31.+k.x*97.+v.x*13.),smoothstep(.45,.9,f));w=vec4(mix(vec3(2.6),c.rgb,smoothstep(0.,.16,f)),(1.-smoothstep(.55,1.,f))*tw*on);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=on>.5?projectionMatrix*m:vec4(2.,2.,2.,1.);gl_PointSize=on*c.a*h*projectionMatrix[1][1]*.5/max(.1,-m.z);}",
      fragmentShader: "varying vec4 w;void main(){float l=length(gl_PointCoord-.5)*2.,a=smoothstep(1.,.0,l);a=a*a*.75+smoothstep(.42,.2,l);if(a*w.a<.01)discard;gl_FragColor=vec4(w.rgb*a*w.a,1.);}" })); this.m.frustumCulled = false; this.m.renderOrder = 18; scene.add(this.m); this.ryd();
  }
  ryd() { for (let i = 0; i < this.n; i++) this.k.setXYZW(i, -99, 1, 0, 0); this.k.needsUpdate = true; this.m.visible = false; }
  ny(p, vx, vy, vz, col, s, life, g = 1.2, d = 1.6, at = 0) { const i = (this.i = (this.i + 1) % this.n); this.p.setXYZ(i, p.x, p.y, p.z); this.v.setXYZ(i, vx, vy, vz); this.c.setXYZW(i, col[0], col[1], col[2], s); this.k.setXYZW(i, U.time.value + at, life, g, d); this.nyt = 1; }
  send(r) { if (!this.nyt) return; this.nyt = 0; this.m.visible = true; this.u.h.value = r; for (const a of [this.p, this.v, this.c, this.k]) a.needsUpdate = true; }
}
// Punkterne på en form, så stjerner, hjerter og et robotansigt kan stå på himlen
const langs = (s, n) => { const l = s.getPoints(24), d = [0]; if (l[0].distanceTo(l[l.length - 1]) > 1e-4) l.push(l[0]); for (let i = 1; i < l.length; i++) d.push(d[i - 1] + l[i].distanceTo(l[i - 1])); const L = d[d.length - 1], o = []; for (let k = 0, i = 1; k < n; k++) { const m = (k / n) * L; while (i < l.length - 1 && d[i] < m) i++; const u = (m - d[i - 1]) / max(1e-6, d[i] - d[i - 1]); o.push([lerp(l[i - 1].x, l[i].x, u), lerp(l[i - 1].y, l[i].y, u)]); } return o; };
const FP = {}, punkter = (n) => (FP[n] ||= (() => {
  if (n === "robot") { const l = [], q = (cx, cy, r, k) => { for (let i = 0; i < k; i++) l.push([cx + cos((i / k) * TAU) * r, cy + sin((i / k) * TAU) * r]); }, s = new T.Shape(); s.moveTo(-0.7, -0.75); s.lineTo(0.7, -0.75); s.quadraticCurveTo(1, -0.75, 1, -0.45); s.lineTo(1, 0.45); s.quadraticCurveTo(1, 0.75, 0.7, 0.75); s.lineTo(-0.7, 0.75); s.quadraticCurveTo(-1, 0.75, -1, 0.45); s.lineTo(-1, -0.45); s.quadraticCurveTo(-1, -0.75, -0.7, -0.75); l.push(...langs(s, 64)); q(-0.42, 0.18, 0.17, 12); q(0.42, 0.18, 0.17, 12); for (let i = 0; i <= 12; i++) { const a = PI * (1.15 + (0.7 * i) / 12); l.push([cos(a) * 0.5, 0.05 + sin(a) * 0.45]); } l.push([0, 0.9], [0, 1.02], [0, 1.14]); q(0, 1.28, 0.1, 6); return l; }
  return langs(outline(n, 1), 76);
})());

// Raketterne: rund krop med ansigt, spids hat og en lang pind
const raket = (c, p) => mesh("nytraket" + c, (b) => {
  const K = { c: COL[c] ?? 0xffffff, r: 0.26 }, H = { c: c === "yellow" ? 0xff7a0a : 0xffc21a, r: 0.26 }; b.add(cyl(0.07, 1.5, 0.07, 12, 0.02), WO, M(0.0, 0.6, -0.34)); b.add(cyl(0.47, 1.25, 0.47, 34, 0.12), K, M(0, 1.45, 0)); for (const y of [0.98, 1.92]) b.add(cyl(0.5, 0.13, 0.5, 34, 0.05), H, M(0, y, 0)); b.add(new T.LatheGeometry(new T.SplineCurve([[0.62, 0], [0.5, 0.2], [0.24, 0.62], [0, 0.95]].map((q) => new T.Vector2(...q))).getPoints(20), 34), H, M(0, 1.98, 0)); b.add(sph(0.13, 16, 12), WH, M(0, 2.93, 0)); eyes(b, 0.18, 1.6, 0.44, 0.14); smil(b, 1.36, 0.47, 0.13); b.add(tube([V(0, 0.8, 0), V(0.05, 0.62, 0.08), V(-0.04, 0.45, 0.14)], 0.035, 12, 8), DK);
}, p);
const SHF = { circle: 0x1f8bff, tri: 0xffb400, sq: 0xf5333d, star: 0x2fc04f, heart: 0xff62ae }, SHL = { circle: LYS.blue, tri: LYS.yellow, sq: LYS.red, star: LYS.green, heart: LYS.pink };
// Formraketten er hvid og har sin form på et stort skilt foran
const formraket = (s, p) => { raket("hvid", p); mesh("nytform" + s, (b) => { b.add(cyl(0.74, 0.12, 0.74, 40, 0.04), YE, M(0, 1.42, 0.52, PI / 2)); b.add(cyl(0.65, 0.12, 0.65, 40, 0.03), WH, M(0, 1.42, 0.56, PI / 2)); b.add(extr(outline(s, 0.45), 0.1, 0.02, 2, 32), { c: SHF[s], r: 0.3 }, M(0, 1.42, 0.62)); }, p); };
// Klokketårnet med ansigt. Viserne sidder for sig, så de kan gå mod midnat
const taarn = (p) => mesh("nyttaarn", (b) => {
  b.add(rbox(3.1, 0.5, 2.4, 0.14), NB, M(0, 0.2, 0)); b.add(rbox(2.3, 4.2, 1.8, 0.2), { c: 0x7a6ae0, r: 0.5 }, M(0, 2.4, 0)); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.add(rbox(0.34, 0.4, 1.9, 0.08), WH, M(s * 1.06, 0.95 + i * 0.95, 0)); b.add(rbox(3.0, 0.32, 2.4, 0.12), YE, M(0, 4.55, 0)); b.add(cyl(1.52, 0.6, 1.52, 48, 0.12), YE, M(0, 6.0, 0, PI / 2)); b.add(cyl(1.3, 0.64, 1.3, 48, 0.04), { c: 0xfffbea, r: 0.4, k: 10.35 }, M(0, 6.0, 0.02, PI / 2));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; b.add(sph(i % 3 ? 0.07 : 0.13, 14, 10), i % 3 ? DK : { c: 0xf5333d, r: 0.3 }, M(sin(a) * 1.08, 6 + cos(a) * 1.08, 0.34, 0, 0, 0, 1, 1, 0.5)); } eyes(b, 0.42, 5.75, 0.35, 0.18); smil(b, 5.45, 0.36, 0.2); b.add(new T.ConeGeometry(1.35, 1.4, 4), { c: 0xf5333d, r: 0.45 }, M(0, 8.1, -0.1, 0, PI / 4, 0)); b.add(sph(0.2, 18, 12), YE, M(0, 8.9, -0.1)); b.add(rbox(0.9, 1.3, 0.2, 0.1), WO, M(0, 1.05, 0.88)); b.add(sph(0.08, 12, 8), YE, M(0.26, 1.05, 1.0));
}, p), viser = (l, w, c, p) => mesh("nytviser" + l, (b) => { b.add(rbox(w, l, 0.08, 0.035), { c, r: 0.4 }, M(0, l / 2 - 0.08, 0)); }, p);
const rampe = (p) => mesh("nytrampe", (b) => { b.add(rbox(1, 0.22, 1.5, 0.08), NB, M(0, 0.05, 0)); }, p);
const bril = (p) => { const m = vaern(p); m.scale.setScalar(2.1); m.position.set(0, 1.2, 0); mesh("nytpude", (b) => { b.add(cyl(0.95, 0.35, 1.05, 40, 0.12), { c: 0x7a6ae0, r: 0.6 }, M(0, 0.2, 0)); }, p); }, toej = (k, y, s) => (p) => { const m = WEAR[k](p); m.scale.setScalar(s); m.position.set(0, y, 0); mesh("nytpude", (b) => { b.add(cyl(0.95, 0.35, 1.05, 40, 0.12), { c: 0x7a6ae0, r: 0.6 }, M(0, 0.2, 0)); }, p); };

class Nyt extends Plads {
  constructor(K) {
    super(K, "nyt"); this.stage = { e: 0.3 }; this.near = 10; this.F = new Gnister(K.scene); this.Ta = new T.Group(); this.G.add(this.Ta); taarn(this.Ta); this.vi = [viser(0.68, 0.17, 0x2b303a, this.Ta), viser(0.98, 0.11, 0xf5333d, this.Ta)]; this.vi.forEach((v, i) => { v.position.set(0, 6, 0.42 + i * 0.05); }); this.tid = 0.5; this.Ra = new T.Group(); this.G.add(this.Ra); rampe(this.Ra);
    this.B = [["bril", bril], ["shoe", toej("shoe", 0.42, 2)], ["scarf", toej("scarf", 1.3, 1.6)], ["hat", toej("hat", 0.45, 1.35)]].map(([k, f]) => this.mk(f, { k, py: 1.1, pr: 1.25, say: k === "bril" ? [] : ["is_" + k] })); this.A = FX7.map((c) => this.mk((f) => raket(c, f), { k: "rak", c, r: 0.7, py: 1.6, pr: 1.15, say: ["is_" + c] })); this.S = SH2.filter((s) => s !== "sq").map((s) => this.mk((f) => formraket(s, f), { k: "form", form: s, r: 0.75, py: 1.5, pr: 1.25, say: ["it_" + s] })); this.N0 = [1, 2, 3, 4, 5].map((n) => this.mk((f) => f.add(sign(n)), { k: "tal", sign: n, py: 1.7, pr: 1.1, say: ["n" + n] }));
    this.X = Array.from({ length: 10 }, () => { const g = new T.Group(), f = new T.Group(); this.G.add(g); g.visible = false; const l = {}; for (const c of [...FX7, "hvid"]) { l[c] = raket(c, g); l[c].visible = false; } g.add(f); f.rotation.x = PI; f.position.y = 0.75; f.scale.setScalar(0.62); flame(f); return { g, f, l, t: 1 }; }); this.idleSet();
  }
  get hero0() { return this.tall ? [-2.5, -3.2] : [-6.3, -1.9]; }
  get z0() { return this.tall ? 1.7 : 0.9; }
  pts() { return this.view(this.tall ? [[-4, 0, 2], [4, 0, 2], [0, 12.5, -8], [0, 0, 4.2]] : [[-6.6, 0, 0.6], [6.6, 0, 0.6], [0, 9.6, -8], [0, 0, 2.7]]); }
  idleSet() { this.fri = 0; this.nat = 0; this.hide(); this.fart = null; this.tid = 0.5; if (this.X) for (const x of this.X) { x.g.visible = false; x.t = 1; } this.F.ryd(); if (this.A) { this.raek(this.A.slice(0, 4), 0); } this.K.dim(0); this.K.scenelys?.(0); }
  raek(l, on = 1) { for (const t of l) t.k0 = this.tall ? (l.length > 3 ? 0.9 : 1.05) : l.length > 4 ? 1.35 : 1.5; this.row(l, this.z0, 5, on); if (on) this.K.snd.pop(); }
  setup() { this.idleSet(); this.hide(); this.N = 5; this.intro = ["nyt0"]; this.K.dim(1); this.K.scenelys(1); this.K.costume(null); }
  stop() { super.stop(); this.K.costume(null); this.K.dim(0); this.K.scenelys(0); }
  next() { this.hide(this.T.filter((t) => !t.go)); [() => this.briller(), () => this.farve(), () => this.antal(), () => this.form(), () => this.ned()][this.n](); }

  // ---------- himlen
  // Et brag på himlen. slags: kugle, ring, pil (guldregn), dobbelt eller en form
  brag(p, slags, c, s = 1) {
    const { F, K } = this, cam = K.camera, R = V(1, 0, 0).applyQuaternion(cam.quaternion), O = V(0, 1, 0).applyQuaternion(cam.quaternion), kugle = (n, v, col, z, life, g, d = 1.6) => { for (let i = 0; i < n; i++) { const u = (i / n) * 2 - 1, a = i * 2.39996 + RND() * 0.2, q = sqrt(1 - u * u), w = v * (0.93 + RND() * 0.14); F.ny(p, cos(a) * q * w, u * w, sin(a) * q * w, col, z, life * (0.8 + RND() * 0.35), g, d); } }, form = (l, v, col, z, life) => { for (const [x, y] of l) for (let j = 0; j < 2; j++) { const w = v * (1 + (RND() - 0.5) * 0.05), o = V().addScaledVector(R, x * w).addScaledVector(O, y * w); F.ny(p, o.x, o.y, o.z, col, z, life * (0.85 + RND() * 0.3), 0.28, 2.6); } };
    if (slags === "kugle") kugle(150, 6.2 * s, c, 0.36, 1.9, 1.1); else if (slags === "dobbelt") { kugle(130, 6.6 * s, c, 0.36, 1.9, 1.1); kugle(70, 3.1 * s, LYS.guld, 0.34, 1.8, 0.9); } else if (slags === "pil") kugle(130, 5 * s, LYS.guld, 0.3, 3, 2.1, 1.5); else if (slags === "ring") { kugle(70, 2.4 * s, LYS.hvid, 0.32, 1.5, 0.8); form(punkter("circle"), 8.6 * s, c, 0.36, 2); } else form(punkter(slags), (slags === "robot" ? 6.6 : 6.4) * s, c, 0.42, 3);
    kugle(24, 1.6 * s, LYS.hvid, 0.9, 0.35, 0); K.glimt(c || LYS.guld, s); K.snd.play(s < 0.6 ? "smaeld" : "fyrv", 0.5 * min(1, 0.5 + s * 0.5), { p: 0.85 + RND() * 0.35, j: 0.06 }); K.shake(0.05 + 0.07 * s); this.n0 = (this.n0 || 0) + 1;
  }
  // En raket flyver fra a til b på himlen (legens egne mål) og springer. f kaldes, når den springer
  op(a, b, c, o = {}) {
    const x = this.X.find((q) => q.t >= 1) || this.X.reduce((m, q) => (q.t > m.t ? q : m)); for (const k in x.l) x.l[k].visible = k === (x.l[c] ? c : "hvid"); Object.assign(x, { t: 0, a: a.clone(), b: b.clone(), d: o.d || 0.95, col: o.col || LYS[c] || LYS.hvid, o, k: o.k || 0.8 }); x.g.position.copy(a); x.g.scale.setScalar(x.k); x.g.rotation.set(0, 0, 0); x.g.visible = true; this.K.snd.play("hvin", 0.26, { p: 0.9 + RND() * 0.35 }); return x;
  }
  sted(i = RND() * 2 - 1, y) { return this.tall ? V(i * 2.7, y ?? 8.4 + RND() * 2.4, -8) : V(i * 6.4, y ?? 5.6 + RND() * 2, -8); }
  // Barnets egen raket flyver op fra sin plads i rækken
  affyr(t, slags, col, b, f) { t.on = false; t.hint = 0; const a = t.g.position.clone(); t.g.visible = false; this.op(a, b, t.c || "hvid", { slags, col, f, k: t.k0, s: 1.05 }); this.K.fx.dust(t.p, 14, 1.3); }

  // ---------- de fem trin
  briller() { const [b, ...r] = this.B; this.raek(shuf([b, ...shuf(r).slice(0, this.lv ? 3 : 2)])); this.ask(["nytbril"], b, PIC.nytbril(), { show: 1 }); }
  farve() { const l = shuf(this.A.filter((t) => FA.includes(t.c))).slice(0, this.lv ? 4 : 3), t = l[(RND() * l.length) | 0]; this.raek(l); this.ask(["ra_" + t.c], t, PIC.nytrak(CSS[t.c])); }
  antal() { const n = (this.want = [3, 4, 5][this.lv]); this.got = 0; const l = shuf(this.A).slice(0, n); this.raek(l); this.ask(["ry" + n], l, PIC.nytrak(CSS.red, n), { show: 1, tael: 1 }); }
  form() { const l = shuf(this.S).slice(0, this.lv ? 4 : 3), t = l[(RND() * l.length) | 0]; this.raek(l); this.ask(["fo_" + t.form], t, PIC.nytform(t.form)); }
  ned() { this.tal = this.lv ? 5 : 3; this.tid = 0.5; this.raek(shuf(this.N0.slice(0, this.tal))); this.spTal(["nytned", 0.15]); }
  spTal(foer = []) { this.ask([...foer, "n" + this.tal], this.N0[this.tal - 1], PIC.nyttal(this.tal), { show: 1 }); this.q.say = ["n" + this.tal]; }

  hit(t) {
    const q = this.q; if (!this.on || this.lock || !q || !t.on || !q.tael) return super.hit(t); const { K } = this, k = ++this.got, n = this.want; q.idle = 0; q.ok = q.ok.filter((a) => a !== t); K.snd.right(k - 1); K.big(k, t.p.clone().setY(t.p.y + 1.4)); K.say(["n" + k]); K.hero().play("cheer", 0.8); K.hero().setMood("star", 1); this.affyr(t, "kugle", LYS[t.c], this.sted(n > 1 ? ((k - 1) / (n - 1)) * 1.7 - 0.85 : 0));
    if (k === n) { this.lock = 1; this.later(1.7, () => { for (let i = 0; i < n; i++) this.later(i * 0.12, () => this.brag(this.vd(this.sted(((i / (n - 1)) * 2 - 1) * 0.8)), "kugle", LYS[FX7[i % 7]], 0.55)); this.yes(null, ["praise"], { pic: PIC.nytrak(CSS.red, n), nogag: 1, quiet: 1, min: 2.6 }); }); } return true;
  }
  right(t) {
    const { K } = this, h = K.hero();
    if (t.k === "bril") { this.drop(this.B.filter((b) => b !== t)); const to = this.G.worldToLocal(h.headPos()); return this.throw(t, to, 0.7, 1.6, () => { t.g.visible = false; t.fly = 0; K.costume({ face: "vaern", hat: "fest" }); K.snd.morph(); h.sp.sq.v = -6; for (const r of K.robots()) K.fx.stars(r.headPos(), 14); this.yes(null, ["nytbrilja"], { nogag: 1, min: 2.6 }); }, 0.45); }
    if (t.k === "tal") return this.taeller(t); this.drop(this.T.filter((a) => a !== t && a.on)); K.snd.right(this.streak); h.setMood("wow", 1.4); h.play("wow", 1.1);
    const form = t.k === "form"; this.q = null; K.pic(null); this.affyr(t, form ? t.form : "dobbelt", form ? SHL[t.form] : LYS[t.c], this.sted(0, this.tall ? 9 : 6.7), () => { K.cheer("cheer", 1.6); if (!form) for (const s of [-1, 1]) this.later(0.45 + s * 0.15, () => this.brag(this.vd(this.sted(s * 0.75)), "kugle", LYS[t.c], 0.6)); this.later(0.35, () => this.yes(null, [form ? "it_" + t.form : "is_" + t.c, "praise"], { nogag: 1, quiet: 1, min: 3 })); });
  }
  // Nedtællingen: hvert rigtige tal får klokken til at slå, og viseren rykker tættere på midnat
  taeller(t) {
    const { K } = this, n = t.sign; t.on = false; t.go = 0.001; this.q = null; K.pic(null); K.snd.play("klokke", 0.7, { p: 1.25 - n * 0.05, j: 0 }); K.big(n, this.vd(V(0, this.tall ? 7.5 : 6, -4)), 3.4); K.shake(0.12); K.hero().play("cheer", 0.7); K.hero().setMood("star", 1); this.slag = 1; const m = this.lv ? 5 : 3, fra = this.tid, til = (0.5 * (n - 1)) / m; this.tween(0.5, (u) => { this.tid = lerp(fra, til, smooth(0, 1, u)); }); this.tal--; if (this.tal) return this.later(0.85, () => this.spTal()); this.drop(); this.later(1, () => this.midnat());
  }
  midnat() {
    const { K } = this, h = K.hero(); this.nat = 1; K.shake(0.4); for (let i = 0; i < 4; i++) this.later(i * 0.9, () => { this.slag = 1; K.snd.play("klokke", 0.6, { j: 0 }); }); K.say(K.navn.kan() ? ["@nytaar"] : ["nv_nytaar"]); h.play("dance", 5); h.setMood("star", 5); K.cheer("cheer", 4); K.snd.play("yay", 0.6, { at: 0.5 }); const L = ["kugle", "star", "dobbelt", "heart", "ring", "pil", "robot", "kugle", "dobbelt", "pil"]; L.forEach((s, i) => this.later(0.1 + i * 0.42, () => this.skyd(null, s))); for (let i = 0; i < 3; i++) this.later(i * 0.8, () => K.fx.confetti(h.headPos(), 50, 8));
    // Den sidste raket er for tung i enden
    this.later(5.6, () => { const x = this.op(this.fra(0), this.sted(0, this.tall ? 8.6 : 7), "green", { d: 2.6, k: 1.5, slags: "pil", col: LYS.green, s: 1.1, vild: 1, f: () => { K.snd.play("giga", 0.9); const p = this.vd(this.sted(0, this.tall ? 8.2 : 6.6)); K.fx.burst(p, 40, (i, r, a) => ({ t: 0, vx: cos(a) * (2 + r() * 4), vy: (r() - 0.5) * 4, vz: 0, d: 1.4, s: 0.6, s1: 2.1, life: 1.8, a: 0.6, col: [0.5, 1, 0.3] })); K.shake(0.4); K.snd.play("kids", 0.8, { at: 0.5 }); K.cheer("giggle", 2.2); h.play("giggle", 2); h.setMood("joy", 2.5); const d = K.say([0.5, "nytprut"]); this.later(d + 0.3, () => this.frit()); } }); for (let i = 0; i < 3; i++) this.later(0.3 + i * 0.7, () => x.t < 1 && K.snd.play("pf", 0.7)); });
  }
  // Nu må barnet selv: hvert tryk på skærmen eller en tast sender en raket op, dér hvor man peger
  frit() { this.fri = 1; this.friT = 0; this.stille = 0; this.skudt = 0; this.K.pic(PIC.nytfri()); this.K.say(["nytfri"]); }
  fra(x) { x = max(-4, min(this.tall ? 1.4 : 3.4, x)); return V(x, this.gh(x, -4.6) + 0.15, -4.6); }
  vd(p) { return this.G.localToWorld(p.clone()); }
  skyd(b, slags, c) { const l = ["kugle", "star", "dobbelt", "heart", "ring", "pil", "robot", "circle", "tri"]; if (!slags) { this.si = ((this.si ?? -1) + 1) % l.length; slags = l[this.si]; } c ||= slags === "heart" ? "pink" : slags === "robot" ? "blue" : FX7[(RND() * 7) | 0]; const to = b || this.sted(); this.op(this.fra(to.x * 0.55), to, c, { slags, d: 0.75, s: this.tall ? 0.75 : 0.9 }); }
  skud(r) {
    if (!this.fri) return; let b = null; if (r) { const o = this.G.worldToLocal(r.origin.clone()), e = this.G.worldToLocal(r.origin.clone().add(r.direction)).sub(o), k = (-8 - o.z) / e.z; if (k > 0) { b = o.addScaledVector(e, k); b.y = max(this.tall ? 5.6 : 4.4, b.y); } } this.stille = 0; this.skudt++; this.K.awake(); this.skyd(b); if (this.skudt % 4 === 1) { this.K.hero().play(["cheer", "wow", "dance"][((this.skudt / 4) | 0) % 3], 1.4); this.K.hero().setMood("star", 1.5); }
  }
  slut() { const { K } = this; this.fri = 0; K.pic(null); for (let i = 0; i < 7; i++) this.later(i * 0.2, () => this.skyd(null, ["heart", "kugle", "star", "dobbelt", "robot", "pil", "kugle"][i])); K.hero().play("cheer", 3); K.hero().setMood("star", 4); const d = K.say([0.4, "nytflot", 0.4, "nytvoksne"]); this.later(max(3, d + 0.3), () => this.yes(null, [], { nogag: 1, quiet: 1, min: 1.6 })); }

  tick(t, dt) {
    const { K, F } = this, here = K.near(this.I); if (!here && !this.on) return; this.pin(); this.move(t, dt); this.slag = max(0, (this.slag || 0) - dt * 1.6); this.Ta.position.set(this.tall ? 2.5 : 5.6, this.gh(5, -4.6), this.tall ? -4.4 : -4.6); this.Ta.scale.setScalar(this.tall ? 0.62 : 0.8); this.Ta.rotation.set(0, this.tall ? -0.15 : -0.28, 0.06 * this.slag * sin(t * 26)); this.vi[0].rotation.z = this.tid * (TAU / 12) * 1.4; this.vi[1].rotation.z = this.tid * TAU * 0.7; const n = this.tall ? 7 : 12.6; this.Ra.position.set(0, this.gh(0, this.z0) - 0.02, this.z0); this.Ra.scale.set(n, 1, this.tall ? 2.6 : 1.1);
    for (const x of this.X) if (x.g.visible) {
      x.t = min(1, x.t + dt / x.d); const u = x.t, e = u * u * 0.45 + u * 0.55, y0 = x.g.position.clone(), g = x.g.position; g.lerpVectors(x.a, x.b, e); if (x.o.vild) { g.x += sin(u * 17) * 2.1 * sin(u * PI); g.y += sin(u * 23) * 0.6 * sin(u * PI); } else g.x += sin(u * PI) * (x.a.x - x.b.x) * 0.12; const dx = g.x - y0.x, dy = max(0.02, g.y - y0.y); x.g.rotation.z = -Math.atan2(dx, dy + (x.o.vild ? 0.06 : 0)); x.f.scale.set(0.62, 0.62 + 0.25 * sin(t * 45), 0.62); const p = this.vd(g.clone().setY(g.y + 0.5 * x.k)); for (let i = 0; i < 3; i++) F.ny(p, (RND() - 0.5) * 0.9, -1.2 - RND() * 1.4, (RND() - 0.5) * 0.9, x.o.vild ? LYS.green : LYS.guld, 0.2 + RND() * 0.12, 0.5 + RND() * 0.5, 0.8, 1);
      if (x.t >= 1) { x.g.visible = false; this.brag(this.vd(x.b), x.o.slags || "kugle", x.o.col || x.col, x.o.s || 1); x.o.f?.(); }
    }
    if (this.fri) { if (!K.talking()) this.stille += dt; this.friT += dt; if (this.stille > 4) { this.stille = 0; this.skyd(); if (!this.skudt) K.say(["nytfri"]); } if (this.friT > 20) this.slut(); }
    F.send(innerHeight * (K.pr?.() || 1));
  }
}
export const makeGames11 = (K) => ({ nyt: new Nyt(K) });
