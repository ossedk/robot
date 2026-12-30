// Udskiftelige robotdele. Hver del har en funktion i spillet; se play() og useTool() i main.mjs
import { T, U, V, M, Build, rbox, cyl, sph, extr, tube, uber, PI, TAU, sin, cos, abs, max, min, lerp, damp } from "./core.mjs";
export const SLOTS = { hat: ["prop", "horn", "moon", "radar"], back: ["jet", "balloon", "band", "magnet"], arm: ["glove", "water", "paint", "bubble"], feet: ["spring", "skate", "cloud", "giant"] };
export const SLOT_OF = Object.fromEntries(Object.entries(SLOTS).flatMap(([s, l]) => l.map((p) => [p, s])));
export const START = ["prop", "horn", "moon", "jet", "glove", "water", "spring"];
export const NAMES = { prop: "Propelhat", horn: "Trompethat", radar: "Skattefinder", jet: "Raketrygsæk", balloon: "Balloner", magnet: "Supermagnet", glove: "Boksehandske", water: "Vandkanon", paint: "Malekanon", spring: "Fjederstøvler", skate: "Rulleskøjter", cloud: "Skysko", moon: "Månehat", band: "Musikmaskine", bubble: "Boblekanon", giant: "Kæmpestøvler" };
// hoved, hovedfarve, anden farve, mørk
export const SKINS = [
  { id: "orig" }, { id: "pink", c: [0xff5fa8, 0x8a3fd0, 0xffd23c, 0xff86bf] }, { id: "blue", c: [0x2f9bff, 0xffffff, 0x1b4fb0, 0x58b4ff] },
  { id: "purple", c: [0x8d4dff, 0xff9a2e, 0x4a22a0, 0xa675ff], gears: 20 }, { id: "mint", c: [0x38dcb4, 0xff6f61, 0x147a68, 0x7ff0d2], gears: 45 },
  { id: "white", c: [0xf6f3ec, 0xff4a3a, 0x3a4152, 0xffffff], gears: 80 }, { id: "black", c: [0x30343f, 0xff2f3c, 0x15171d, 0x444a58], gears: 120 }, { id: "rainbow", rainbow: 1, c: [0xff4040, 0x40a0ff, 0x8040ff, 0xffd040] },
  { id: "candy", c: [0xff8ac6, 0xffffff, 0xd23c8a, 0x9ff0e0] }, { id: "ice", c: [0xaeeaff, 0xffffff, 0x2f7fd0, 0x7fd4ff] }, { id: "jelly", c: [0x52e05c, 0xffe03a, 0x1f9a3a, 0xb8ff7a] }, { id: "disco", c: [0xc04dff, 0x30e0ff, 0x3a1a80, 0xffe03a] },
  { id: "gold", c: [0xffc62e, 0xfff3c4, 0xb87408, 0xffdf6e] },
];
const DK = { c: 0x2b303a, r: 0.42, m: 0.75 }, ST = { c: 0xaeb7c2, r: 0.26, m: 0.95 }, YE = { c: 0xffb300, r: 0.3, w: 0.5 }, RD = { c: 0xf0222c, r: 0.26, w: 0.4 }, BL = { c: 0x2a6fd8, r: 0.3, w: 0.4 }, WH = { c: 0xfff6e4, r: 0.35, w: 0.2 };
const RAIN = [0xff3b3b, 0xff9a1c, 0xffe03a, 0x3ed45a, 0x2f9bff, 0xa24dff], WD = { c: 0x9a5a2c, r: 0.6, w: 0.3 };
const lathe = (p, s = 32) => new T.LatheGeometry(p.map((a) => new T.Vector2(a[0], a[1])), s);
const flame = () => new T.Mesh(new T.ConeGeometry(0.13, 0.95, 14, 6, true).translate(0, -0.47, 0).rotateX(PI), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { t: U.time, p: { value: 0 } }, vertexShader: "varying vec2 u;uniform float t,p;void main(){u=uv;vec3 q=position;float k=1.-uv.y;q.xz*=1.+.25*sin(t*50.+k*9.);q.y*=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}", fragmentShader: "varying vec2 u;uniform float p;void main(){float k=u.y;gl_FragColor=vec4(mix(vec3(1.6,.35,.05),vec3(3.2,2.6,1.2),k*k)*k*p,1.);}" }));
const coil = (r, h, n, w) => tube(Array.from({ length: n * 16 + 1 }, (_, i) => { const t = i / (n * 16), a = t * TAU * n; return V(cos(a) * r, -t * h, sin(a) * r); }), w, n * 26, 8);
const horseshoe = () => { const s = new T.Shape(), R = 0.42, r = 0.19; s.moveTo(-R, -0.42); s.lineTo(-R, 0); s.absarc(0, 0, R, PI, 0, true); s.lineTo(R, -0.42); s.lineTo(r, -0.42); s.lineTo(r, 0); s.absarc(0, 0, r, 0, PI, false); s.lineTo(-r, -0.42); s.closePath(); return extr(s, 0.18, 0.045, 3, 20); };

let mat; const cache = {}; const geo = (n, f) => (cache[n] ||= (() => { const b = new Build(); f(b); return b.geo(); })());
const mesh = (n, f, p) => { const m = new T.Mesh(geo(n, f), (mat ||= uber())); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
/* tick(t, dt, s): s.up = motorkraft, s.ext = slag, s.speed, s.beep */
export const MAKE = {
  prop(g) {
    mesh("prop0", (b) => { const cap = new T.SphereGeometry(0.4, 36, 14, 0, TAU, 0, PI / 2); b.add(cap, { r: 0.5, col: (v) => RAIN[Math.floor(((Math.atan2(v.z, v.x) + PI) / TAU) * 5.999)] }, M(0, 0, 0, 0, 0, 0, 1, 0.72, 1)); b.add(new T.TorusGeometry(0.4, 0.045, 10, 40), YE, M(0, 0.01, 0, PI / 2)); b.add(cyl(0.035, 0.26, 0.035, 12), ST, M(0, 0.38, 0)); }, g);
    const r = mesh("prop1", (b) => { b.add(sph(0.075, 16, 12), RD); for (let i = 0; i < 3; i++) b.add(rbox(0.62, 0.035, 0.17, 0.016), { c: [0xf0222c, 0xffd21e, 0x2a8cff][i], r: 0.3 }, M(0, 0, 0, 0, (i * TAU) / 3, 0).multiply(M(0.36, 0, 0, 0.32))); }, g); r.position.y = 0.53; let v = 2;
    return (t, dt, s) => { v = damp(v, s.up ? 42 : 3 + (s.speed || 0), 6, dt); r.rotation.y += v * dt; };
  },
  horn(g) {
    const h = mesh("horn", (b) => { const G = { c: 0xffc02a, r: 0.18, m: 0.75 }; b.add(cyl(0.24, 0.12, 0.3, 28, 0.03), RD, M(0, 0.04, 0)); b.add(tube([[0, 0.08, -0.05], [0, 0.3, -0.16], [0, 0.42, 0.02], [0, 0.46, 0.2]], 0.055, 20, 12), G); b.add(lathe([[0.05, 0], [0.065, 0.12], [0.11, 0.24], [0.22, 0.34], [0.36, 0.4], [0.37, 0.42], [0.34, 0.42], [0.2, 0.36], [0.08, 0.26]]), G, M(0, 0.46, 0.16, PI / 2 - 0.25)); for (const x of [-0.09, 0, 0.09]) b.add(cyl(0.028, 0.14, 0.028, 10), x ? BL : RD, M(x, 0.42, -0.02)); }, g);
    return (t, dt, s) => { const k = s.toot || 0; h.scale.set(1 + k * 0.18 * sin(t * 40), 1 + k * 0.3, 1 + k * 0.25); h.rotation.x = -k * 0.25; };
  },
  radar(g) {
    mesh("radar0", (b) => { b.add(cyl(0.2, 0.12, 0.27, 28, 0.03), BL, M(0, 0.04, 0)); b.add(cyl(0.05, 0.24, 0.06, 14), ST, M(0, 0.2, 0)); }, g);
    const d = mesh("radar1", (b) => { b.add(lathe([[0.02, 0], [0.2, 0.04], [0.34, 0.14], [0.4, 0.26], [0.42, 0.27], [0.37, 0.15], [0.22, 0.01], [0.02, -0.04]]), { c: 0xffffff, r: 0.3, m: 0.1 }, M(0, 0.1, -0.06, PI / 2 - 0.35)); b.add(cyl(0.018, 0.32, 0.018, 8), ST, M(0, 0.16, 0.12, PI / 2 - 0.35)); }, g); d.position.y = 0.3;
    const l = mesh("radar2", (b) => b.add(sph(0.075, 16, 12), { c: 0x43ff7a, k: 12.6 }), d); l.position.set(0, 0.22, 0.3);
    return (t, dt, s) => { d.rotation.y = s.beepDir ?? t * 2.2; l.scale.setScalar(1 + (s.beep || 0) * 1.1); };
  },
  jet(g) {
    mesh("jet", (b) => { b.add(rbox(0.36, 0.42, 0.16, 0.06), DK, M(0, 0, -0.06)); for (const s of [-1, 1]) { b.add(cyl(0.15, 0.5, 0.15, 26, 0.03), RD, M(s * 0.21, 0.02, -0.2)); b.add(sph(0.15, 24, 14), WH, M(s * 0.21, 0.27, -0.2, 0, 0, 0, 1, 1.35, 1)); b.add(cyl(0.157, 0.07, 0.157, 26, 0.02), YE, M(s * 0.21, 0.12, -0.2)); b.add(lathe([[0.08, 0.1], [0.15, 0], [0.16, -0.02], [0.13, -0.02], [0.06, 0.08]], 24), ST, M(s * 0.21, -0.31, -0.2)); b.add(rbox(0.05, 0.24, 0.2, 0.02), YE, M(s * 0.38, -0.12, -0.2, 0.3)); } b.add(cyl(0.07, 0.05, 0.07, 18), { c: 0x46ecff, k: 12.4 }, M(0, 0.06, -0.15, PI / 2)); }, g);
    const f = [-1, 1].map((s) => { const m = flame(); m.position.set(s * 0.21, -0.32, -0.2); m.scale.setScalar(1.15); g.add(m); return m; }); let p = 0;
    return (t, dt, s) => { p = damp(p, s.up ? 1.25 : s.fly ? 0.6 : 0, 9, dt); f.forEach((m) => { m.visible = p > 0.03; m.material.uniforms.p.value = p; }); };
  },
  balloon(g) {
    mesh("bal0", (b) => { b.add(rbox(0.36, 0.34, 0.16, 0.07), { c: 0xff7ab8, r: 0.4 }, M(0, 0, -0.06)); b.add(cyl(0.05, 0.1, 0.07, 14), ST, M(0, 0.18, -0.08)); }, g);
    const B = [[-0.42, 1.55, -0.35, 0xff3b52, 0.36], [0.4, 1.75, -0.42, 0xffc21a, 0.38], [0.0, 2.15, -0.5, 0x2fa8ff, 0.4]].map(([x, y, z, c, r], i) => { const q = new T.Group(); q.position.set(0, 0.2, -0.08); g.add(q); mesh("bal" + (i + 1), (b) => { b.add(sph(r, 28, 20), { c, r: 0.16 }, M(x, y, z, 0, 0, 0, 1, 1.18, 1)); b.add(new T.ConeGeometry(0.07, 0.1, 12), { c, r: 0.3 }, M(x, y - r * 1.2, z)); b.add(tube([[0, 0, 0], [x * 0.4, y * 0.4, z * 0.3], [x, y - r * 1.2, z]], 0.012, 12, 5), WH); }, q); return q; });
    return (t, dt, s) => B.forEach((q, i) => { q.rotation.set(sin(t * 1.6 + i * 2) * 0.07 - min(0.45, (s.speed || 0) * 0.05), 0, cos(t * 1.3 + i) * 0.08); q.scale.y = 1 + (s.up ? 0.06 : 0); });
  },
  magnet(g) {
    const m = mesh("bmag", (b) => { b.add(rbox(0.4, 0.4, 0.16, 0.06), DK, M(0, 0, -0.06)); const o = M(0, 0.44, -0.16, 0, 0, PI, 1.05); b.add(horseshoe(), RD, o); for (const s of [-1, 1]) b.add(rbox(0.31, 0.2, 0.3, 0.035), ST, o.clone().multiply(M(s * 0.305, -0.5, 0))); }, g);
    const r = [0, 1].map((i) => { const q = mesh("bmagr", (b) => b.add(new T.TorusGeometry(0.34, 0.03, 8, 36), { c: 0x4fe6ff, k: 12.4 }, M(0, 0, 0, PI / 2)), g); q.position.set(0, 1.1, -0.16); q.castShadow = false; return q; });
    return (t) => r.forEach((q, i) => { const k = (t * 0.7 + i * 0.5) % 1; q.position.y = 1.05 + k * 0.6; q.scale.setScalar(max(0.01, (0.5 + k) * sin(k * PI))); });
  },
  glove(g) {
    const c = mesh("glove0", (b) => b.add(coil(0.11, 1, 6, 0.028), ST), g), h = mesh("glove1", (b) => { b.add(cyl(0.17, 0.16, 0.2, 26, 0.04), WH, M(0, 0, 0)); b.add(sph(0.31, 32, 24), RD, M(0, -0.26, 0.02, 0, 0, 0, 1, 0.98, 0.94)); b.add(sph(0.14, 20, 14), RD, M(0.22, -0.16, 0.14, 0, 0, 0.5, 0.85, 1.35, 0.9)); b.add(rbox(0.36, 0.05, 0.05, 0.02), { c: 0xffffff, r: 0.4 }, M(0, -0.02, 0.18)); }, g); mesh("glove2", (b) => b.add(cyl(0.14, 0.12, 0.14, 24, 0.03), YE), g);
    return (t, dt, s) => { const e = s.ext || 0; c.scale.set(1, 0.1 + e * 1.75, 1); h.position.y = -0.12 - e * 1.75; h.scale.setScalar(1 + e * 0.45); };
  },
  moon(g) {
    mesh("moon0", (b) => { b.add(lathe([[0.44, 0], [0.45, 0.05], [0.36, 0.1], [0.24, 0.34], [0.1, 0.62], [0, 0.66]]), { r: 0.55, col: (v) => (v.y < 0.09 ? 0xffd23c : 0x3a37b8) }, M(0, 0, 0)); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 0.16 + (i % 4) * 0.1, r = 0.355 - y * 0.42 + 0.03; b.add(sph(0.034, 10, 8), { c: 0xffe88a, k: 11.6 }, M(cos(a) * r, y, sin(a) * r)); } }, g);
    const q = new T.Group(); q.position.y = 0.92; g.add(q); mesh("moon1", (b) => { const s = new T.Shape(); s.absarc(0, 0, 0.33, -PI * 0.72, PI * 0.72, false); s.absarc(0.16, 0, 0.245, PI * 0.62, -PI * 0.62, true); s.closePath(); b.add(extr(s, 0.12, 0.05, 4, 28), { c: 0xffe27a, r: 0.3, k: 10.75 }, M(0, 0, 0, 0, 0, PI)); }, q);
    const st = mesh("moon2", (b) => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, r = i % 2 ? 0.055 : 0.12; i ? s.lineTo(sin(a) * r, cos(a) * r) : s.moveTo(sin(a) * r, cos(a) * r); } s.closePath(); b.add(extr(s, 0.03, 0.015, 2), { c: 0xffffff, k: 11.6 }); }, q); st.position.set(-0.12, 0.02, 0.0);
    return (t, dt, s) => { const k = s.toot || 0; q.rotation.y = sin(t * 0.9) * 0.45 + k * TAU; q.position.y = 0.92 + 0.03 * sin(t * 2) + k * 0.2; st.rotation.z = t * 1.2; q.scale.setScalar(1 + k * 0.5); };
  },
  band(g) {
    mesh("band0", (b) => { b.add(rbox(0.4, 0.44, 0.14, 0.05), { c: 0x9a5a2c, r: 0.5, w: 0.4 }, M(0, 0, -0.05)); b.add(cyl(0.4, 0.34, 0.4, 36, 0.03), RD, M(0, 0.06, -0.3, PI / 2)); for (const z of [-0.14, -0.46]) b.add(cyl(0.425, 0.05, 0.425, 36, 0.02), YE, M(0, 0.06, z, PI / 2)); b.add(cyl(0.375, 0.02, 0.375, 32, 0.005), WH, M(0, 0.06, -0.48, PI / 2)); { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, r = i % 2 ? 0.1 : 0.22; i ? s.lineTo(sin(a) * r, cos(a) * r) : s.moveTo(sin(a) * r, cos(a) * r); } s.closePath(); b.add(extr(s, 0.02, 0.008, 1), { c: 0x2f9bff, r: 0.3 }, M(0, 0.06, -0.495)); } b.add(tube([[0, 0.3, -0.12], [0, 0.72, -0.2], [0, 1.02, -0.2]], 0.026, 10, 8), ST); for (const s of [-1, 1]) { b.add(tube([[s * 0.2, 0.2, -0.06], [s * 0.52, 0.42, -0.1], [s * 0.6, 0.62, -0.08]], 0.028, 10, 8), ST); for (let i = 0; i < 3; i++) b.add(cyl(0.055, 0.34 - i * 0.07, 0.055, 14, 0.015), { c: 0xffc02a, r: 0.18, m: 0.75 }, M(s * (0.6 + i * 0.12) - s * 0.12, 0.76 - i * 0.035, -0.08)); } }, g);
    const c = [0, 1].map((i) => { const m = mesh("band1", (b) => { b.add(lathe([[0, 0.05], [0.09, 0.045], [0.12, 0.01], [0.3, -0.02], [0.3, -0.03], [0.1, 0], [0, 0.03]]), { c: 0xffd23c, r: 0.16, m: 0.85 }); }, g); m.position.set(0, 1.02, -0.2); if (i) m.rotation.x = PI; return m; }), st = [-1, 1].map((s) => { const m = mesh("band2", (b) => { b.add(cyl(0.02, 0.42, 0.02, 8), WD, M(0, -0.21, 0)); b.add(sph(0.075, 14, 10), WH, M(0, -0.44, 0)); }, g); m.position.set(s * 0.5, 0.22, -0.34); return m; });
    return (t, dt, s) => { const k = s.beat || 0; c[0].position.y = 1.03 + k * 0.17; c[1].position.y = 1.01; c[0].rotation.z = k * 0.3; st.forEach((m, i) => { m.rotation.z = (i ? -1 : 1) * (0.9 - ((s.beatN || 0) % 2 === i ? k * 0.8 : 0)); m.rotation.x = 0.35; }); };
  },
  bubble(g) {
    mesh("bub0", (b) => { b.add(rbox(0.26, 0.2, 0.24, 0.07), { c: 0xa24dff, r: 0.3 }, M(0, -0.02, 0)); b.add(cyl(0.1, 0.32, 0.12, 24, 0.03), { c: 0xff7ac8, r: 0.3 }, M(0, -0.24, 0)); b.add(sph(0.19, 26, 18), { c: 0x7ff0ff, r: 0.05, k: 10.3 }, M(0, -0.14, 0.23, 0, 0, 0, 0.95, 1.1, 0.95)); b.add(cyl(0.06, 0.07, 0.07, 16), YE, M(0, 0.08, 0.23)); b.add(new T.TorusGeometry(0.21, 0.045, 12, 32), YE, M(0, -0.62, 0, PI / 2)); for (const s of [-1, 1]) b.add(cyl(0.022, 0.2, 0.022, 8), ST, M(s * 0.12, -0.48, 0, 0, 0, s * 0.35)); }, g);
    const f = mesh("bub1", (b) => b.add(sph(0.2, 24, 16), { c: 0x9fe8ff, r: 0.04, k: 10.55 }, M(0, 0, 0, 0, 0, 0, 1, 0.35, 1)), g); f.position.y = -0.62; f.castShadow = false;
    return (t, dt, s) => { const k = s.tool ? (t * 4) % 1 : 0.1; f.scale.set(1 + k * 0.4, 1 + k * 3.2, 1 + k * 0.4); f.position.y = -0.62 - k * 0.14; g.scale.setScalar(1 + (s.tool ? 0.05 * sin(t * 30) : 0)); };
  },
  giant(g) {
    mesh("gia0", (b) => { b.add(rbox(0.5, 0.2, 0.78, 0.08), { c: 0x3a4152, r: 0.7 }, M(0, -0.1, 0.03)); for (let i = 0; i < 4; i++) b.add(rbox(0.52, 0.08, 0.1, 0.025), { c: 0x20242e, r: 0.8 }, M(0, -0.18, -0.24 + i * 0.18)); b.add(rbox(0.48, 0.24, 0.72, 0.1), { c: 0xff7a1c, r: 0.35, w: 0.3 }, M(0, 0.06, 0.03)); b.add(sph(0.24, 24, 16), { c: 0xff7a1c, r: 0.35 }, M(0, 0.12, 0.2, 0, 0, 0, 1, 0.8, 1)); for (const s of [-1, 1]) { b.add(sph(0.055, 12, 10), ST, M(s * 0.25, 0.06, 0.1)); b.add(sph(0.055, 12, 10), ST, M(s * 0.25, 0.06, -0.14)); } for (let i = -1; i < 2; i++) b.add(new T.ConeGeometry(0.055, 0.14, 12), WH, M(i * 0.14, 0.02, 0.44, PI / 2)); }, g); const l = mesh("gia1", (b) => b.add(rbox(0.3, 0.07, 0.05, 0.02), { c: 0x7dff5a, k: 12 }), g); l.position.set(0, 0.2, 0.42);
    return (t) => l.scale.set(1 + 0.12 * sin(t * 6), 1, 1);
  },
  water(g) {
    mesh("water", (b) => { b.add(rbox(0.26, 0.2, 0.24, 0.07), YE, M(0, -0.02, 0)); b.add(cyl(0.11, 0.34, 0.13, 24, 0.03), BL, M(0, -0.26, 0)); b.add(cyl(0.075, 0.2, 0.095, 22, 0.02), { c: 0xff7a1c, r: 0.3 }, M(0, -0.5, 0)); b.add(sph(0.2, 26, 18), { c: 0x3fd8ff, r: 0.08, k: 10.35 }, M(0, -0.14, 0.24, 0, 0, 0, 0.95, 1.15, 0.95)); b.add(cyl(0.07, 0.06, 0.08, 16), WH, M(0, 0.08, 0.24)); }, g);
    return (t, dt, s) => g.scale.setScalar(1 + (s.tool ? 0.06 * sin(t * 50) : 0));
  },
  paint(g) {
    mesh("paint", (b) => { b.add(rbox(0.26, 0.2, 0.24, 0.07), WH, M(0, -0.02, 0)); RAIN.forEach((c, i) => b.add(cyl(0.155 - i * 0.008, 0.066, 0.155 - i * 0.008, 26, 0.012), { c, r: 0.25 }, M(0, -0.14 - i * 0.066, 0))); b.add(cyl(0.12, 0.1, 0.19, 26, 0.02), DK, M(0, -0.58, 0)); for (const s of [-1, 1]) b.add(sph(0.1, 18, 12), { c: s > 0 ? 0xff3b9a : 0x3ed45a, r: 0.12 }, M(s * 0.15, 0.02, 0.12)); }, g); const o = new T.Group(); g.add(o);
    return (t, dt, s) => g.scale.setScalar(1 + (s.tool ? 0.08 * sin(t * 36) : 0));
  },
  spring(g) {
    const c = mesh("fsp0", (b) => b.add(coil(0.16, 1, 4, 0.036), ST), g), p = mesh("fsp1", (b) => b.add(cyl(0.24, 0.08, 0.26, 28, 0.03), { c: 0xff6a1a, r: 0.45 }), g); mesh("fsp2", (b) => b.add(cyl(0.22, 0.06, 0.22, 28, 0.02), YE), g);
    return (t, dt, s) => { const l = s.lift * (s.air ? 1.75 : 1); g.userData.l = damp(g.userData.l || l, l, 16, dt); const q = g.userData.l; c.scale.set(1, q, 1); p.position.y = -q + 0.02; };
  },
  skate(g) {
    mesh("sk0", (b) => { b.add(rbox(0.36, 0.08, 0.7, 0.03), { c: 0xff3b9a, r: 0.3 }, M(0, -0.03, 0.02)); b.add(rbox(0.14, 0.12, 0.6, 0.03), ST, M(0, -0.08, 0.02)); b.add(cyl(0.07, 0.1, 0.08, 16), { c: 0xffc21a, r: 0.5 }, M(0, -0.06, 0.4, PI / 2)); }, g);
    const w = [[-1, -0.22], [1, -0.22], [-1, 0.26], [1, 0.26]].map(([s, z]) => { const m = mesh("sk1", (b) => { b.add(cyl(0.105, 0.1, 0.105, 24, 0.025), { c: 0x35e0ff, r: 0.25, k: 10.35 }, M(0, 0, 0, 0, 0, PI / 2)); b.add(rbox(0.11, 0.03, 0.12, 0.01), WH); }, g); m.position.set(s * 0.15, -0.13, z); return m; });
    return (t, dt, s) => w.forEach((m) => (m.rotation.x += (s.speed || 0) * dt * 8));
  },
  cloud(g) {
    const c = mesh("cl0", (b) => { for (const [x, y, z, r] of [[0, -0.05, 0.05, 0.24], [-0.2, -0.05, 0.12, 0.17], [0.2, -0.05, 0.1, 0.17], [-0.12, -0.05, -0.18, 0.18], [0.13, -0.04, -0.2, 0.18], [0, -0.03, 0.34, 0.18], [0, 0, -0.3, 0.14]]) b.add(sph(r, 20, 14), { c: 0xffffff, r: 0.9, k: 10.12 }, M(x, y, z, 0, 0, 0, 1, 0.72, 1)); }, g);
    const w = [-1, 1].map((s) => { const m = mesh("cl1" + s, (b) => { for (let i = 0; i < 3; i++) b.add(sph(0.16, 14, 8), WH, M(s * 0.12, 0.05 * i, -0.06 * i, 0, 0, s * (0.5 + i * 0.35), 1.2, 0.2, 0.5)); }, g); m.position.set(s * 0.2, 0.12, -0.08); return [m, s]; });
    return (t) => { c.scale.setScalar(1 + 0.05 * sin(t * 4)); w.forEach(([m, s]) => (m.rotation.z = s * 0.35 * sin(t * 9))); };
  },
};
export const LIFT = { spring: 0.3, skate: 0.21, cloud: 0.13, giant: 0.2 };
export function makePart(n) { const g = new T.Group(); const tick = MAKE[n](g); g.userData.part = n; return { g, tick, n }; }

// Ikoner tages som små billeder af de rigtige 3D-dele
export function icons(renderer, env, robotHead) {
  const S = 168, cv = document.createElement("canvas"), x = cv.getContext("2d"), out = {}, sc = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 0.1, 40), L = new T.DirectionalLight(0xfff3dd, 3.2); cv.width = cv.height = S; L.position.set(-2, 4, 5); sc.add(L, new T.HemisphereLight(0xffffff, 0x9fb8d8, 1.5)); sc.environment = env; sc.environmentIntensity = 0.7;
  const oc = renderer.outputColorSpace, pr = renderer.getPixelRatio(), sz = renderer.getSize(new T.Vector2()), sh = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.outputColorSpace = T.SRGBColorSpace; renderer.setPixelRatio(1); renderer.setSize(S, S, false); renderer.setClearColor(0, 0);
  const view = { back: [2.2, 1.1, -3.4], arm: [2.6, 1.0, 3.2], feet: [2.6, 1.4, 3.4], hat: [1.6, 1.0, 3.8] };
  for (const n of Object.keys(MAKE)) { const p = makePart(n); const slot = SLOT_OF[n]; if (slot === "arm") p.g.rotation.z = -PI / 2 - 0.35; p.tick(0.3, 0.5, { lift: 0.42, ext: 0.12 }); sc.add(p.g); p.g.updateMatrixWorld(true); const bx = new T.Box3(); p.g.traverse((o) => { if (o.isMesh && o.material === mat) bx.union(new T.Box3().setFromObject(o)); }); const c = bx.getCenter(V()), r = bx.getSize(V()).length() / 2; cam.position.set(...view[slot]).normalize().multiplyScalar(r * 4.0).add(c); cam.lookAt(c); cam.updateMatrixWorld(); renderer.setRenderTarget(null); renderer.clear(); renderer.render(sc, cam); x.clearRect(0, 0, S, S); x.drawImage(renderer.domElement, 0, 0); { const k = document.createElement("canvas"); k.width = k.height = S; k.getContext("2d").drawImage(cv, 0, 0); out[n] = { url: cv.toDataURL("image/png"), cv: k }; } sc.remove(p.g); }
  renderer.outputColorSpace = oc; renderer.setPixelRatio(pr); renderer.setSize(sz.x, sz.y, false); renderer.shadowMap.enabled = sh; renderer.setClearColor(0, 1); return out;
}
