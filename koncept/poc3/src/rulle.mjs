// Rulle og Sille: spillets egne to robotter til kørelegen, og popcorn i flere udgaver
import { T, V, M, Build, rbox, cyl, sph, tube, PI, TAU, sin, cos, abs, min, max, Spring } from "../../poc2/src/core.mjs";
import { mesh, plain } from "./ting.mjs";
import { eyes } from "./ting2.mjs";
const PU = { c: 0x8f4fe6, r: 0.24, w: 0.3 }, OR = { c: 0xff8a1a, r: 0.3 }, DK = { c: 0x2b303a, r: 0.7 }, YE = { c: 0xffd21e, r: 0.25 }, CR = { c: 0xfff0d6, r: 0.4 }, PI1 = { c: 0xff7ab8, r: 0.35 }, MI = { c: 0x19c2b2, r: 0.28 }, GN = { c: 0x5fb51c, r: 0.5 }, WH = { c: 0xffffff, r: 0.2 }, BK = { c: 0x0b1020, r: 0.08 };
const grin = (b, y, z, w) => b.add(tube(Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - 0.5) * 2.2; return V(sin(a) * w, y - cos(a) * w * 0.7, z); }), w * 0.16, 14, 7), DK);
/* Rulle: en rund, lilla kugle på to kæmpehjul med ét stort øje og en snabel, der kan suge */
export class Rulle {
  constructor(p) {
    this.g = new T.Group(); p.add(this.g); this.b = new T.Group(); this.b.position.y = 0.95; this.g.add(this.b);
    mesh("ru_body", (b) => {
      b.add(sph(0.86, 40, 28), PU, M(0, 0.05, 0, 0, 0, 0, 0.95, 0.92, 0.95)); b.add(new T.TorusGeometry(0.8, 0.09, 14, 48), YE, M(0, -0.02, 0, PI / 2)); for (const s of [-1, 1]) { b.add(sph(0.12, 14, 10), PI1, M(s * 0.52, 0.24, 0.58, 0, 0, 0, 1, 0.7, 0.5)); b.add(cyl(0.16, 0.5, 0.16, 18), DK, M(s * 0.82, -0.12, 0, 0, 0, PI / 2)); }
      b.add(cyl(0.03, 0.42, 0.05, 10), DK, M(0, 1.02, -0.32, -0.35)); b.add(sph(0.15, 16, 12), { c: 0xffd21e, k: 11.3 }, M(0, 1.28, -0.42)); b.add(cyl(0.13, 0.34, 0.2, 18, 0.03), OR, M(0, -0.12, -0.9, -PI / 2 + 0.3));
    }, this.b);
    this.e = new T.Group(); this.e.position.set(0, 0.62, 0.42); this.b.add(this.e); mesh("ru_eye", (b) => { b.add(sph(0.5, 34, 24), WH); b.add(new T.TorusGeometry(0.47, 0.08, 12, 40), OR, M(0, 0, -0.02)); }, this.e); this.pu = new T.Group(); this.e.add(this.pu); mesh("ru_pup", (b) => { b.add(sph(0.27, 24, 16), { c: 0x2f86e6, r: 0.1 }, M(0, 0, 0.31, 0, 0, 0, 1, 1, 0.75)); b.add(sph(0.18, 20, 14), BK, M(0, 0, 0.4, 0, 0, 0, 1, 1, 0.7)); b.add(sph(0.065, 10, 8), { c: 0xffffff, k: 11.3 }, M(0.09, 0.1, 0.5)); }, this.pu); this.lid = mesh("ru_lid", (b) => b.add(new T.SphereGeometry(0.535, 30, 14, 0, TAU, 0, PI / 2), PU), this.e);
    this.s = new T.Group(); this.s.position.set(0, -0.02, 0.74); this.b.add(this.s); mesh("ru_snout", (b) => { b.add(tube([[0, 0, 0], [0, 0.06, 0.34], [0, -0.12, 0.66], [0, -0.46, 0.78]], 0.15, 28, 16), PU); for (const [y, z, a] of [[0.04, 0.24, 0.1], [-0.04, 0.55, 0.7], [-0.3, 0.74, 1.3]]) b.add(new T.TorusGeometry(0.155, 0.04, 10, 24), YE, M(0, y, z, a)); b.add(new T.CylinderGeometry(0.15, 0.32, 0.26, 26, 1, true), OR, M(0, -0.58, 0.79)); b.add(new T.TorusGeometry(0.32, 0.055, 10, 30), YE, M(0, -0.71, 0.79, PI / 2)); b.add(cyl(0.2, 0.05, 0.27, 22), DK, M(0, -0.63, 0.79)); }, this.s);
    this.w = [-1, 1].map((s) => { const w = new T.Group(); w.position.set(s * 1.06, 0.82, -0.05); this.g.add(w); mesh("ru_wheel", (b) => { b.add(new T.TorusGeometry(0.58, 0.24, 18, 44), DK, M(0, 0, 0, 0, PI / 2)); b.add(cyl(0.44, 0.3, 0.44, 32, 0.05), OR, M(0, 0, 0, 0, 0, PI / 2)); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; b.add(rbox(0.46, 0.13, 0.2, 0.05), DK, M(0, cos(a) * 0.78, sin(a) * 0.78, a)); } for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; for (const k of [-1, 1]) b.add(sph(0.085, 12, 8), YE, M(k * 0.16, cos(a) * 0.27, sin(a) * 0.27)); } }, w); return w; });
    this.sq = new Spring(1, 210, 8); this.pit = new Spring(0, 70, 5); this.cock = 0; this.ck = 0; this.suck = 0; this.fat = 0; this.f = 0; this.roll = 0; this.lx = this.ly = 0;
  }
  // Snabelspidsen i verden: der, popcornen forsvinder ind
  tip() { return this.s.localToWorld(V(0, -0.62, 0.79)); }
  update(t, dt, sp, look) {
    this.roll += (sp * dt) / 0.82; for (const w of this.w) w.rotation.x = this.roll; const s = this.sq.step(1, dt), k = min(1, sp / 5); this.f += (this.fat - this.f) * min(1, dt * 5); this.suck = max(0, this.suck - dt * 2.6);
    this.b.position.y = 0.95 + abs(sin(t * 11)) * 0.05 * k + sin(t * 2.4) * 0.03; this.ck += (this.cock - this.ck) * min(1, dt * 6); const pi = max(-0.3, min(0.3, this.pit.step(0, dt))); this.b.rotation.set(k * 0.06 + pi, 0, sin(t * 9) * 0.025 * k + this.ck); const f = 1 + this.f * 0.28; this.b.scale.set(f / Math.sqrt(s), s * (1 + this.f * 0.08), f / Math.sqrt(s));
    this.s.rotation.set(-0.1 + 0.12 * sin(t * 2) + this.suck * 0.35 * sin(t * 40), 0.22 * sin(t * 1.6) * (1 - k), 0); this.s.scale.setScalar(1 + this.suck * 0.3); const tx = look ? look.x * 0.13 : 0.1 * sin(t * 0.7), ty = look ? look.y * 0.11 : 0.05 * sin(t * 1.1); this.lx += (tx - this.lx) * min(1, dt * 8); this.ly += (ty - this.ly) * min(1, dt * 8); this.pu.position.set(this.lx, this.ly, 0);
    const c = t % 3.7, b = c < 0.16 ? sin((c / 0.16) * PI) : 0; this.lid.rotation.x = -1.15 + b * 2.1;
  }
}
/* Sille: en blomst af en robot på ét hjul, med kronblade, der snurrer, når hun er glad */
export class Sille {
  constructor(p) {
    this.g = new T.Group(); p.add(this.g); this.w = new T.Group(); this.w.position.y = 0.42; this.g.add(this.w); mesh("si_wheel", (b) => { b.add(new T.TorusGeometry(0.3, 0.13, 14, 34), DK, M(0, 0, 0, 0, PI / 2)); b.add(cyl(0.22, 0.16, 0.22, 24, 0.03), YE, M(0, 0, 0, 0, 0, PI / 2)); }, this.w);
    this.b = new T.Group(); this.b.position.y = 0.5; this.g.add(this.b); mesh("si_body", (b) => { b.add(new T.LatheGeometry([[0, 0.02], [0.3, 0.02], [0.4, 0.14], [0.62, 0.92], [0.66, 1.06], [0.56, 1.1], [0, 1.02]].map((q) => new T.Vector2(...q)), 40), MI); b.add(new T.TorusGeometry(0.64, 0.09, 12, 40), YE, M(0, 1.05, 0, PI / 2)); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; b.add(sph(0.1, 12, 8), CR, M(sin(a) * 0.52, 0.58, cos(a) * 0.52, 0, 0, 0, 1, 1, 1)); } b.add(cyl(0.09, 0.6, 0.11, 14), GN, M(0, 1.32, 0)); }, this.b);
    this.a = [-1, 1].map((s) => { const a = new T.Group(); a.position.set(s * 0.6, 0.92, 0); a.scale.x = s; this.b.add(a); mesh("si_leaf", (b) => { b.add(sph(0.4, 18, 10), GN, M(0.38, 0.06, 0, 0, 0, 0.25, 1, 0.2, 0.5)); }, a); return a; });
    this.h = new T.Group(); this.h.position.y = 2.18; this.b.add(this.h); this.pe = new T.Group(); this.h.add(this.pe); mesh("si_petal", (b) => { for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; b.add(sph(0.34, 20, 12), i % 2 ? PI1 : { c: 0xffa8d2, r: 0.4 }, M(sin(a) * 0.68, cos(a) * 0.68, -0.06, 0, 0, -a, 0.72, 1.1, 0.35)); } }, this.pe);
    mesh("si_face", (b) => { b.add(sph(0.56, 34, 24), YE, M(0, 0, 0, 0, 0, 0, 1, 1, 0.55)); eyes(b, 0.2, 0.1, 0.27, 0.14); grin(b, -0.1, 0.31, 0.2); for (const s of [-1, 1]) b.add(sph(0.08, 12, 8), PI1, M(s * 0.36, -0.08, 0.24, 0, 0, 0, 1, 0.7, 0.4)); }, this.h); this.sq = new Spring(1, 200, 8); this.joy = 0; this.sp = 0;
  }
  mouth() { return this.h.localToWorld(V(0, -0.15, 0.4)); }
  update(t, dt) {
    this.joy = max(0, this.joy - dt); const j = this.joy > 0 ? 1 : 0, s = this.sq.step(1, dt); this.sp += ((j ? 9 : 0.5) - this.sp) * min(1, dt * 4); this.pe.rotation.z += this.sp * dt; this.b.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); this.b.position.y = 0.5 + j * abs(sin(t * 8)) * 0.35; this.w.position.y = 0.42 + j * abs(sin(t * 8)) * 0.35; this.w.rotation.x = sin(t * 1.8) * 0.5; this.b.rotation.set(0.05 * sin(t * 1.8), 0, 0.07 * sin(t * 1.4)); this.h.rotation.z = 0.12 * sin(t * 1.9); this.a.forEach((a, i) => (a.rotation.z = (j ? 0.6 + 0.5 * sin(t * 16 + i) : 0.12 * sin(t * 2.2 + i))));
  }
}
// ---- majs og popcorn
const PUFF = [[0, 0.02, 0, 0.36], [0.32, 0.1, 0.05, 0.29], [-0.32, 0.08, 0.03, 0.3], [0.13, 0.35, -0.03, 0.3], [-0.17, 0.33, 0, 0.27], [0.02, 0.08, -0.32, 0.28], [0.2, -0.17, 0.02, 0.24], [-0.17, -0.19, -0.02, 0.24]];
const puffs = (b, y, det = 1) => { for (const [x, q, z, r] of PUFF) b.add(sph(r, 9 + det * 9, 6 + det * 6), { r: 0.7, col: (v) => (v.y < y - 0.28 ? 0xffd86a : 0xfffaea) }, M(x, y + q, z)); };
export const kernelM = (p) => mesh("majs", (b) => { b.add(new T.LatheGeometry(new T.SplineCurve([[0, 0], [0.2, 0.04], [0.42, 0.42], [0.46, 0.78], [0.3, 1.04], [0, 1.1]].map((q) => new T.Vector2(...q))).getPoints(26), 30), { r: 0.2, col: (v) => (v.y < 0.24 ? 0xfff0c0 : 0xffb81c) }); eyes(b, 0.17, 0.68, 0.38, 0.12); grin(b, 0.5, 0.43, 0.11); }, p);
export const popM = (p) => mesh("popc", (b) => { puffs(b, 0.55, 1); eyes(b, 0.15, 0.62, 0.33, 0.12); grin(b, 0.44, 0.38, 0.12); }, p);
let sg; export const popGeo = () => (sg ||= (() => { const b = new Build(); puffs(b, 0, 0); return b.geo(); })());
/* Popcornregn: mange små popcorn, der flyver, hopper én gang eller to og bliver liggende lidt */
export class Rain {
  constructor(scene, floor, n = 170, geo = null, col = 0) { this.m = new T.InstancedMesh(geo || popGeo(), col ? new T.MeshStandardMaterial({ color: col, roughness: 0.08, emissive: col, emissiveIntensity: 0.35 }) : plain(), n); this.m.frustumCulled = false; this.m.castShadow = true; scene.add(this.m); this.P = Array.from({ length: n }, () => ({ p: V(), v: V(), r: V(), t: 9, L: 1, s: 0 })); this.i = 0; this.floor = floor; this.o = new T.Object3D(); this.clear(); }
  add(p, v, s = 0.45, L = 4) { const q = this.P[(this.i = (this.i + 1) % this.P.length)]; q.p.copy(p); q.v.copy(v); q.r.set(Math.random() * 6, Math.random() * 6, 0); q.s = s * (0.75 + Math.random() * 0.5); q.t = 0; q.L = L; this.live = L; this.m.visible = true; }
  clear() { for (const q of this.P) q.t = q.L; this.live = 0; this.m.visible = false; }
  step(dt) {
    if (!this.m.visible) return; if ((this.live -= dt) <= 0) return void (this.m.visible = false); const o = this.o; this.P.forEach((q, i) => { if (q.t < q.L) { q.t += dt; q.v.y -= 15 * dt; q.p.addScaledVector(q.v, dt); const y = this.floor(q.p.x, q.p.z) + q.s * 0.35; if (y > -50 && q.p.y < y && q.v.y < 0) { q.p.y = y; q.v.y = q.v.y < -2 ? -q.v.y * 0.4 : 0; q.v.x *= 0.5; q.v.z *= 0.5; } q.r.x += q.v.z * dt * 1.4; q.r.y += q.v.x * dt * 1.4; } o.position.copy(q.p); o.rotation.set(q.r.x, q.r.y, 0); o.scale.setScalar(q.t < q.L ? max(0.001, q.s * min(1, q.t * 8, (q.L - q.t) * 3)) : 0.0001); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix); }); this.m.instanceMatrix.needsUpdate = true;
  }
}
// ---- popcornvognen og den varme plade
export function popCart() {
  const g = new T.Group(), RD = { c: 0xf0323c, r: 0.3, w: 0.3 }; mesh("popcart", (b) => {
    b.add(rbox(4.96, 1.7, 2.24, 0.12), CR, M(0, 1.15, 0)); for (let i = 0; i < 5; i++) b.add(rbox(0.56, 1.7, 2.32, 0.05), RD, M((i - 2) * 1.08, 1.15, 0)); b.add(rbox(5.3, 0.24, 2.6, 0.1), YE, M(0, 2.06, 0)); for (const x of [-2.35, 2.35]) for (const z of [-0.98, 0.98]) b.add(cyl(0.1, 2.5, 0.1, 14), YE, M(x, 3.35, z)); b.add(rbox(4.8, 2.4, 0.1, 0.04), { c: 0x8fd4ff, r: 0.2 }, M(0, 3.3, -1.0));
    b.add(rbox(5.5, 0.34, 2.8, 0.14), RD, M(0, 4.7, 0)); b.add(sph(1, 34, 16), RD, M(0, 4.75, 0, 0, 0, 0, 2.3, 0.62, 1.15)); for (let i = 0; i < 9; i++) b.add(sph(0.33, 16, 10), i % 2 ? RD : CR, M((i - 4) * 0.62, 4.52, 1.38, 0, 0, 0, 1, 1, 0.4)); b.add(sph(0.3, 18, 12), { c: 0xffd21e, k: 11.3 }, M(0, 5.5, 0));
    for (const s of [-1, 1]) { b.add(new T.TorusGeometry(0.62, 0.13, 12, 36), DK, M(s * 2.62, 0.72, 0.35, 0, PI / 2)); b.add(cyl(0.16, 0.2, 0.16, 16), YE, M(s * 2.66, 0.72, 0.35, 0, 0, PI / 2)); for (let i = 0; i < 6; i++) b.add(cyl(0.04, 1.1, 0.04, 8), YE, M(s * 2.62, 0.72, 0.35, (i / 6) * PI)); } eyes(b, 0.54, 1.4, 1.2, 0.34); grin(b, 1.0, 1.22, 0.42);
  }, g);
  const heap = new T.Group(); heap.position.y = 2.2; g.add(heap); mesh("popheap", (b) => { let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 4.3, z = (r() - 0.5) * 1.7, k = 1 - abs(x) / 2.9; b.add(sph(0.2 + r() * 0.14, 10, 7), { c: r() < 0.2 ? 0xffe28a : 0xfffaea, r: 0.7 }, M(x, r() * 1.35 * k, z)); } }, heap); return { g, heap };
}
export const plate = () => mesh("popplade", (b) => { b.add(cyl(1, 0.16, 1.03, 64, 0.04), { c: 0x3a3f4c, r: 0.35, m: 0.5 }, M(0, 0.06, 0, 0, 0, 0, 6.9, 1, 2.5)); b.add(new T.TorusGeometry(1, 0.03, 10, 80), { c: 0xffd21e, r: 0.3 }, M(0, 0.14, 0, PI / 2, 0, 0, 6.85, 2.45, 3)); for (const k of [0.35, 0.65]) b.add(new T.TorusGeometry(1, 0.03, 8, 70), { c: 0xff5a1a, k: 10.9 }, M(0, 0.145, 0, PI / 2, 0, 0, 6.85 * k, 2.45 * k, 1)); });
export const boldM3 = (c, p) => mesh("bold" + c, (b) => { b.add(sph(0.85, 40, 28), { r: 0.2, col: (v) => (abs(v.y - 0.85) < 0.13 ? 0xffffff : c) }, M(0, 0.85, 0)); eyes(b, 0.26, 1.2, 0.62, 0.19); grin(b, 0.62, 0.84, 0.2); }, p);
export const pil = () => mesh("pil3", (b) => { b.add(new T.ConeGeometry(0.62, 0.8, 28), { c: 0xff3a5c, k: 10.5 }, M(0, 0.4, 0, PI)); b.add(cyl(0.26, 0.75, 0.26, 20, 0.05), { c: 0xff3a5c, k: 10.5 }, M(0, 1.1, 0)); });
