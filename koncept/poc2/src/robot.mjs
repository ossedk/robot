import { makePart, LIFT } from "./parts.mjs";
import { T, U, V, M, Build, rbox, cyl, sph, extr, tube, uber, Spring, FORMS, PI, TAU, exp, sin, cos, abs, min, max, sqrt, hypot, atan2, clamp, lerp, smooth, damp, angDiff } from "./core.mjs";
const DK = { c: 0x2b303a, r: 0.42, m: 0.75 }, ST = { c: 0xaeb7c2, r: 0.26, m: 0.95 }, YE = { c: 0xffb300, r: 0.3, m: 0.05, w: 0.62, k: 4 };
const P1 = { r: 0.3, m: 0.05, w: 0.62, k: 1 }, P2 = { r: 0.32, m: 0.08, w: 0.62, k: 2 }, P3 = { r: 0.6, k: 3, w: 0.2 }, WH = { c: 0xfff6e4, r: 0.35, w: 0.3 };
const L1 = 0.42, L2 = 0.44, A1 = 0.36, A2 = 0.36, HEAD = 1.86;

function screw(b, x, y, z, r = 0.035, rx = PI / 2, ry = 0) {
  const m = M(x, y, z, 0, ry, 0).multiply(M(0, 0, 0, rx));
  b.add(cyl(r, r * 0.7, r * 1.08, 14, 0.008), ST, m);
  b.add(new T.BoxGeometry(r * 1.4, r * 0.1, r * 0.28), DK, m.clone().multiply(M(0, r * 0.36, 0)));
}
const roundRect = (w, h, r) => {
  const s = new T.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  return s;
};
function poly(pts) { const s = new T.Shape(); pts.forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p))); s.closePath(); return s; }
const BOLT = poly([[0.05, 0.2], [-0.12, -0.03], [-0.01, -0.03], [-0.06, -0.2], [0.13, 0.05], [0.02, 0.05], [0.1, 0.2]]);

let G; // geometrier deles af alle robotter
function geos() {
  if (G) return G;
  G = {};
  const mk = (n, f) => { const b = new Build(); f(b); G[n] = b.geo(); };
  mk("head", (b) => {
    b.add(rbox(1.22, 0.86, 0.9, 0.23, { bulge: 0.045, k: 6 }), YE);
    const rim = roundRect(1.0, 0.63, 0.2).getSpacedPoints(80).map((p) => V(p.x, p.y, 0.452 + 0.035 * (1 - (p.x / 0.6) ** 2)));
    b.add(new T.TubeGeometry(new T.CatmullRomCurve3(rim, true), 120, 0.036, 10, true), YE);
    for (const s of [-1, 1]) {
      const m = (x, r) => M(s * x, -0.01, 0, 0, 0, PI / 2);
      b.add(cyl(0.27, 0.12, 0.27, 32, 0.03), P2, m(0.65)); b.add(cyl(0.2, 0.08, 0.2, 32, 0.02), ST, m(0.72));
      b.add(cyl(0.15, 0.08, 0.15, 32, 0.02), DK, m(0.745)); b.add(cyl(0.085, 0.08, 0.085, 24, 0.02), ST, m(0.77));
      for (const y of [-0.28, 0.28]) { screw(b, s * 0.42, y, -0.462, 0.036, -PI / 2); screw(b, s * 0.5, y * 1.32, 0.36, 0.026); }
    }
    b.add(rbox(0.5, 0.26, 0.05, 0.022), { ...P1, k: 4, w: 0 }, M(0, 0.02, -0.465));
    for (let i = -2; i < 3; i++) b.add(rbox(0.045, 0.16, 0.03, 0.013), DK, M(i * 0.085, 0.02, -0.49));
    b.add(cyl(0.11, 0.06, 0.14, 24, 0.02), DK, M(0, 0.45, 0)); b.add(cyl(0.16, 0.14, 0.2, 24), DK, M(0, -0.46, 0));
  });
  mk("screen", (b) => b.add(rbox(1.0, 0.63, 0.12, 0.055, { k: 3 }), { c: 0x02050a, r: 0.12 }));
  mk("torso", (b) => {
    b.add(rbox(0.6, 0.52, 0.42, 0.11, { taper: 0.13, bulge: 0.05, k: 5 }), P1, M(0, 0.32, 0));
    b.add(rbox(0.48, 0.4, 0.05, 0.022, { taper: 0.1 }), P1, M(0, 0.33, 0.205, -0.03));
    for (const s of [-1, 1]) b.add(extr(BOLT, 0.02, 0.008, 2), { c: 0xfffdf4, r: 0.3, k: s > 0 ? 10.35 : 10.2 }, M(0, 0.33, s * 0.236, 0, s > 0 ? 0 : PI));
    for (const s of [-1, 1]) for (const y of [0.18, 0.49]) { screw(b, s * 0.2, y, 0.236, 0.027); screw(b, s * 0.22, y, -0.216, 0.03, -PI / 2); }
    for (const s of [-1, 1]) { b.add(sph(0.125), DK, M(s * 0.35, 0.44, 0)); b.add(cyl(0.12, 0.05, 0.12, 24), ST, M(s * 0.315, 0.44, 0, 0, 0, PI / 2)); }
    b.add(cyl(0.15, 0.09, 0.13, 24), DK, M(0, 0.62, 0)); b.add(cyl(0.19, 0.12, 0.17, 24), DK, M(0, 0.04, 0));
    b.add(rbox(0.5, 0.15, 0.3, 0.065), P1, M(0, -0.03, 0)); for (const s of [-1, 1]) b.add(sph(0.115), DK, M(s * 0.2, -0.08, 0));
  });
  mk("upperArm", (b) => {
    b.add(cyl(0.062, A1, 0.055, 18), DK, M(0, -A1 / 2, 0)); b.add(rbox(0.21, 0.19, 0.23, 0.08), P1, M(0, -0.06, 0));
    b.add(cyl(0.078, 0.06, 0.078, 18), ST, M(0, -0.22, 0)); b.add(cyl(0.092, 0.17, 0.092, 20), ST, M(0, -A1, 0, 0, 0, PI / 2));
  });
  mk("foreArm", (b) => {
    b.add(cyl(0.056, 0.2, 0.056, 18), DK, M(0, -0.09, 0));
    b.add(cyl(0.115, 0.25, 0.17, 28, 0.045), P1, M(0, -0.24, 0)); b.add(cyl(0.178, 0.06, 0.182, 28, 0.02), P1, M(0, -0.35, 0));
    b.add(cyl(0.12, 0.04, 0.12, 24), DK, M(0, -0.385, 0)); screw(b, 0, -0.24, 0.145, 0.028);
  });
  mk("palm", (b) => { b.add(rbox(0.25, 0.23, 0.17, 0.075, { taper: -0.08 }), P2, M(0, -0.12, 0)); b.add(rbox(0.17, 0.1, 0.05, 0.02), DK, M(0, -0.13, -0.085)); });
  mk("fing1", (b) => { b.add(sph(0.045, 14, 10), DK); b.add(rbox(0.088, 0.13, 0.092, 0.038, { k: 3 }), P2, M(0, -0.065, 0)); });
  mk("fing2", (b) => { b.add(sph(0.04, 14, 10), DK); b.add(rbox(0.092, 0.12, 0.096, 0.042, { k: 3 }), P2, M(0, -0.06, 0)); });
  mk("magnet", (b) => {
    const s = new T.Shape(), R = 0.29, r = 0.12;
    s.moveTo(-R, -0.3); s.lineTo(-R, 0); s.absarc(0, 0, R, PI, 0, true); s.lineTo(R, -0.3); s.lineTo(r, -0.3); s.lineTo(r, 0); s.absarc(0, 0, r, 0, PI, false); s.lineTo(-r, -0.3); s.closePath();
    b.add(extr(s, 0.13, 0.04, 4, 24), { c: 0xe81a22, r: 0.27, w: 0.75 }, M(0, -0.38, 0));
    for (const k of [-1, 1]) b.add(rbox(0.23, 0.2, 0.24, 0.035), { ...ST, w: 0.4 }, M(k * 0.205, -0.78, 0));
    b.add(cyl(0.14, 0.14, 0.12, 24), DK, M(0, -0.05, 0)); b.add(cyl(0.16, 0.07, 0.16, 24), P2, M(0, 0, 0));
  });
  mk("thigh", (b) => {
    b.add(cyl(0.072, L1, 0.062, 18), DK, M(0, -L1 / 2, 0)); b.add(cyl(0.1, 0.17, 0.09, 22, 0.03), ST, M(0, -0.17, 0));
    b.add(cyl(0.1, 0.2, 0.1, 22), DK, M(0, -L1, 0, 0, 0, PI / 2)); b.add(cyl(0.055, 0.22, 0.055, 18), ST, M(0, -L1, 0, 0, 0, PI / 2));
  });
  mk("shin", (b) => {
    b.add(cyl(0.06, L2, 0.06, 18), DK, M(0, -L2 / 2, 0)); b.add(rbox(0.22, 0.2, 0.15, 0.06), P1, M(0, -0.04, 0.06, -0.15));
    b.add(cyl(0.13, 0.24, 0.185, 28, 0.04), P2, M(0, -0.25, -0.005)); b.add(cyl(0.192, 0.045, 0.192, 28, 0.015), DK, M(0, -0.36, 0));
  });
  mk("boot", (b) => {
    b.add(rbox(0.37, 0.25, 0.6, 0.12, { k: 5, bulge: 0.04 }), P2, M(0, 0.02, 0.09)); b.add(sph(0.19), P2, M(0, 0.06, 0.24, 0, 0, 0, 1, 0.8, 0.95));
    b.add(rbox(0.33, 0.2, 0.32, 0.09), P2, M(0, 0.13, -0.06)); b.add(rbox(0.42, 0.105, 0.66, 0.045), P3, M(0, -0.13, 0.09));
    for (let i = 0; i < 5; i++) b.add(rbox(0.44, 0.06, 0.075, 0.02), P3, M(0, -0.175, -0.16 + i * 0.125));
    for (const s of [-1, 1]) { b.add(cyl(0.085, 0.05, 0.085, 22), ST, M(s * 0.19, 0.09, -0.05, 0, 0, PI / 2)); b.add(cyl(0.045, 0.07, 0.045, 18), DK, M(s * 0.19, 0.09, -0.05, 0, 0, PI / 2)); }
  });
  mk("toes", (b) => {
    b.add(rbox(0.4, 0.2, 0.4, 0.09), P1, M(0, 0.06, -0.02)); b.add(cyl(0.19, 0.09, 0.19, 26), ST, M(0, 0.17, 0));
    for (let i = -1; i < 2; i++) { b.add(sph(0.15), P2, M(i * 0.2, -0.05, 0.24 - abs(i) * 0.06, 0, i * 0.3, 0, 0.9, 0.86, 1.35)); b.add(sph(0.075), { c: 0xf1f6c8, r: 0.3 }, M(i * 0.23, -0.03, 0.39 - abs(i) * 0.06, 0, 0, 0, 1, 1, 0.8)); }
  });
  mk("spring", (b) => {
    const p = []; for (let i = 0; i <= 90; i++) { const t = i / 90, a = t * TAU * 5; p.push(V(cos(a) * 0.145, -t, sin(a) * 0.145)); }
    b.add(tube(p, 0.036, 150, 9), { ...ST, r: 0.18 });
  });
  mk("cuff", (b) => b.add(cyl(0.2, 0.15, 0.17, 26, 0.04), P1, M(0, -0.06, 0)));
  mk("frogCap", (b) => {
    const g = rbox(1.34, 1.0, 1.04, 0.32, { bulge: 0.05, k: 7 }), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const z = p.getZ(i), y = p.getY(i), x = p.getX(i); p.setY(i, max(y, lerp(-0.22, 0.3 - x * x * 0.35, smooth(0.05, 0.4, z)))); }
    g.computeVertexNormals(); b.add(g, { ...P1, w: 0.25 }, M(0, 0.05, 0));
    for (const s of [-1, 1]) { b.add(sph(0.25), { ...P1, w: 0 }, M(s * 0.43, 0.6, 0.1)); b.add(sph(0.022, 10, 8), DK, M(s * 0.09, 0.53, 0.47)); }
  });
  mk("frogEye", (b) => { b.add(sph(0.2), { c: 0xffffff, r: 0.15 }); b.add(sph(0.115), { c: 0x08090c, r: 0.08 }, M(0, 0, 0.115, 0, 0, 0, 1, 1, 0.8)); b.add(sph(0.034, 12, 8), { c: 0xffffff, k: 11.2 }, M(0.045, 0.055, 0.195)); });
  mk("eagleCap", (b) => {
    const g = rbox(1.32, 0.98, 1.02, 0.3, { bulge: 0.05, k: 7 }), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const z = p.getZ(i), y = p.getY(i), x = abs(p.getX(i)); p.setY(i, max(y, lerp(-0.1, 0.24 + x * 0.16, smooth(0.05, 0.42, z)))); }
    g.computeVertexNormals(); b.add(g, { ...P1, w: 0.3 }, M(0, 0.05, 0));
    const beak = new T.ConeGeometry(0.2, 0.52, 24, 10), q = beak.attributes.position;
    for (let i = 0; i < q.count; i++) { const t = (q.getY(i) + 0.26) / 0.52; q.setZ(i, q.getZ(i) * 0.85 - t * t * 0.3); }
    beak.computeVertexNormals(); b.add(beak, { c: 0xffb21a, r: 0.28 }, M(0, 0.41, 0.72, PI / 2 + 0.12));
    for (const s of [-1, 1]) {
      b.add(sph(0.17), { c: 0xfff3dc, r: 0.25 }, M(s * 0.31, 0.44, 0.46, 0, s * 0.25, s * 0.25, 1.15, 0.8, 0.42)); b.add(sph(0.088), { c: 0x1291a0, r: 0.12 }, M(s * 0.27, 0.43, 0.525, 0, 0, 0, 1, 1, 0.4));
      b.add(sph(0.05), { c: 0x05070a, r: 0.1 }, M(s * 0.265, 0.43, 0.555, 0, 0, 0, 1, 1, 0.4)); b.add(sph(0.02, 10, 8), { c: 0xffffff, k: 11.2 }, M(s * 0.25, 0.455, 0.575));
      b.add(rbox(0.36, 0.07, 0.12, 0.03), P1, M(s * 0.31, 0.56, 0.5, 0, s * 0.25, s * 0.28));
      for (let i = 0; i < 3; i++) b.add(new T.ConeGeometry(0.12, 0.5, 12), i % 2 ? { ...P1 } : { ...P1, k: 2 }, M(s * (0.6 - i * 0.2), 0.36 + i * 0.13, -0.5, -PI / 2 + 0.35, 0, -s * 0.25, 1, 1, 0.5));
    }
  });
  const fs = (l, w) => { const s = new T.Shape(); s.moveTo(-w * 0.35, 0); s.quadraticCurveTo(-w, -l * 0.5, -w * 0.55, -l * 0.9); s.quadraticCurveTo(0, -l * 1.08, w * 0.6, -l * 0.86); s.quadraticCurveTo(w * 0.8, -l * 0.4, w * 0.35, 0); return s; };
  mk("feather", (b) => b.add(extr(fs(1, 0.13), 0.016, 0.012, 2, 10), { r: 0.42, w: 0.1, col: (v) => (v.y < -0.74 ? 0xffb21a : 0xfff0d8) }));
  mk("cover", (b) => b.add(extr(fs(0.56, 0.115), 0.022, 0.014, 2, 10), { ...P1, w: 0.2 }, M(0, 0, 0.045)));
  mk("wingArm", (b) => { b.add(rbox(0.12, 0.58, 0.13, 0.05), { ...P1 }, M(0, -0.29, 0.06)); b.add(cyl(0.12, 0.16, 0.12, 24), { c: 0xffb21a, r: 0.3, m: 0.6 }, M(0, 0, 0.05, PI / 2)); b.add(cyl(0.06, 0.2, 0.06, 18), DK, M(0, 0, 0.05, PI / 2)); });
  mk("pack", (b) => { b.add(rbox(0.42, 0.4, 0.2, 0.08), P1, M(0, 0.36, -0.29)); for (const s of [-1, 1]) { b.add(cyl(0.09, 0.4, 0.11, 22), { c: 0xffb21a, r: 0.3, m: 0.5 }, M(s * 0.16, 0.32, -0.38)); b.add(sph(0.09), DK, M(s * 0.2, 0.5, -0.36)); } });
  mk("jet", (b) => { for (const s of [-1, 1]) b.add(rbox(0.05, 0.22, 0.12, 0.02), { c: 0x5fe9ff, k: 13 }, M(s * 0.17, -0.22, -0.06)); b.add(rbox(0.12, 0.26, 0.05, 0.02), { c: 0xffb21a, r: 0.3, m: 0.5 }, M(0, -0.2, 0.17)); });
  mk("ant", (b) => { b.add(cyl(0.034, 0.15, 0.038, 12), ST, M(0, 0.07, 0)); b.add(sph(0.045, 12, 10), DK); });
  mk("ball", (b) => b.add(sph(0.125), { c: 0xff1a22, r: 0.16, k: 10.12 }));
  return G;
}

const flameMat = () => new T.ShaderMaterial({
  transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { t: U.time, p: { value: 0 } },
  vertexShader: "varying vec2 u;uniform float t,p;void main(){u=uv;vec3 q=position;float k=1.-uv.y;q.xz*=1.+.25*sin(t*50.+k*9.);q.y*=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}",
  fragmentShader: "varying vec2 u;uniform float p;void main(){float k=u.y;gl_FragColor=vec4(mix(vec3(.1,.5,1.6),vec3(2.4,3.,3.2),k*k)*k*p,1.);}",
});
function faceMat() {
  const m = new T.MeshPhysicalMaterial({ color: 0x020408, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.03 });
  const u = { uT: U.time, uE: { value: new T.Vector4(1, 0, 0, 0) }, uL: { value: new T.Vector4() }, uS: { value: new T.Vector4(0, 0, 0, 0) }, uC: { value: new T.Color(0x18f0ff) } };
  m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 fp;").replace("#include <begin_vertex>", "#include <begin_vertex>\nfp=position;");
    // uE: åben, glad, forbløffet, søvnig · uL: blik x,y, hældning, mund · uS: stjerne, hjerte
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 fp;uniform float uT;uniform vec4 uE,uL,uS;uniform vec3 uC;
float star(vec2 p,float r){float a=atan(p.x,p.y);float k=3.14159/5.;a=mod(a+k,2.*k)-k;vec2 q=length(p)*vec2(cos(a),abs(sin(a)));vec2 e=vec2(r,0.);vec2 v=.45*r*vec2(cos(k),sin(k));vec2 n=normalize(vec2(v.y-e.y,-(v.x-e.x)));return dot(q-e,vec2(n.x,n.y));}
float heart(vec2 p){p.y+=.09;p*=5.2;p.x=abs(p.x);if(p.y+p.x>1.)return (length(p-vec2(.25,.75))-.3536)/5.2;return sqrt(min(dot(p-vec2(0,1),p-vec2(0,1)),dot(p-.5*max(p.x+p.y,0.),p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y)/5.2;}`)
      .replace("#include <emissivemap_fragment>", `
if(fp.z>.03){vec2 q=fp.xy;float g=0.;float glow=0.;
for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 p=q-vec2(s*.225+uL.x*.085,.03+uL.y*.06);float c=cos(uL.z*s),n=sin(uL.z*s);p=mat2(c,n,-n,c)*p;
vec2 z=vec2(.078+.022*uE.z,.15+.02*uE.z);z.y*=max(uE.x,.06)*(1.-.62*uE.w);
float k=length(p/z);float d=(k-1.)*min(z.x,z.y);
vec2 a=p-vec2(0.,-.055);float arc=abs(length(a)-.11)-.032;arc=max(arc,-(a.y-.0));arc=min(arc,min(length(a-vec2(.11,0.)),length(a+vec2(.11,0.)))-.032);
d=mix(d,arc,smoothstep(.35,.65,uE.y));d=mix(d,star(p,.17+.012*sin(uT*9.)),uS.x);d=mix(d,heart(p*(1.-.09*sin(uT*8.))),uS.y);
g+=smoothstep(.006,-.006,d);glow+=exp(-max(d,0.)*24.);
vec2 ch=q-vec2(s*.36,-.13);glow+=0.;totalEmissiveRadiance+=vec3(1.,.22,.35)*smoothstep(.07,.0,length(ch*vec2(.8,1.3)))*uE.y*.55;}
vec2 mo=q-vec2(uL.x*.085,-.135+uL.y*.04);float open=uL.w;float mw=.075;float smile=abs(length(mo-vec2(0.,.05))-mw)-.014;smile=max(smile,mo.y-.028);
float om=max(length(mo*vec2(1.,1.15)-vec2(0.,.02))-.068,mo.y-.02);float md=mix(smile,om,smoothstep(.55,.8,open));g+=smoothstep(.005,-.005,md)*smoothstep(.05,.3,open);
vec3 col=mix(uC,vec3(1.,.82,.15),uS.x);col=mix(col,vec3(1.,.25,.45),uS.y);
totalEmissiveRadiance+=col*(g*1.75+glow*.13)*(.94+.06*sin(fp.y*420.));}`);
  };
  return m;
}
const Y = V(0, 1, 0), t1 = V(), t2 = V(), t3 = V(), mt = new T.Matrix4();
export function orient(o, from, to, fwd) {
  t1.subVectors(from, to).normalize(); t2.copy(fwd).addScaledVector(t1, -fwd.dot(t1)).normalize(); t3.crossVectors(t1, t2);
  o.position.copy(from); o.quaternion.setFromRotationMatrix(mt.makeBasis(t3, t1, t2));
}
const ikd = V(), ikp = V();
export function ik(a, t, l1, l2, pole, out) {
  ikd.subVectors(t, a); let d = ikd.length(); const mx = (l1 + l2) * 0.998;
  if (d > mx) { t.copy(a).addScaledVector(ikd, mx / d); d = mx; }
  ikd.normalize(); const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = sqrt(max(0, l1 * l1 - x * x));
  ikp.copy(pole).addScaledVector(ikd, -pole.dot(ikd)).normalize();
  return out.copy(a).addScaledVector(ikd, x).addScaledVector(ikp, h);
}
export const MOODS = { idle: [1, 0, 0, 0, 0, 0, 0, 0], happy: [1, 1, 0, 0, 0.45, 0, 0, 0], joy: [1, 1, 0, 0, 1, 0, 0, 0], wow: [1.12, 0, 1, 0, 0.9, 0, 0, 0], sleepy: [0.6, 0, 0, 0.8, 0, 0, 0, 0], star: [1, 0, 0, 0, 1, 1, 0, 0], heart: [1, 0, 0, 0, 0.45, 0, 1, 0], brave: [0.85, 0, 0.2, 0, 0.35, 0, 0, 0.3], run: [1.03, 0, 0.35, 0, 0.45, 0, 0, 0] };

export class Robot {
  constructor(form = "bolt") {
    const g = geos();
    this.g = new T.Group(); this.tilt = new T.Group(); this.g.add(this.tilt);
    this.mat = uber({ coat: true }); this.u = this.mat.userData.u;
    this.meshes = {};
    const mk = (n, p) => { const m = new T.Mesh(g[n], this.mat); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
    const grp = (p) => { const o = new T.Group(); p.add(o); return o; };
    this.body = grp(this.tilt); this.head = grp(this.tilt);
    mk("torso", this.body); this.headM = grp(this.head); mk("head", this.headM);
    this.face = new T.Mesh(g.screen, faceMat()); this.face.position.set(0, 0, 0.445); this.headM.add(this.face); this.fu = this.face.material.userData.u;
    this.ant = []; let p = this.headM; for (let i = 0; i < 4; i++) { const a = mk("ant", p); a.position.y = i ? 0.13 : 0.48; this.ant.push(a); p = a; }
    mk("ball", p).position.y = 0.2;
    this.side = [-1, 1].map((s) => {
      const o = { s, ua: mk("upperArm", this.tilt), fa: mk("foreArm", this.tilt), hand: grp(this.tilt), th: mk("thigh", this.tilt), sh: mk("shin", this.tilt), foot: grp(this.tilt), curl: new Spring(0.5, 160, 16), hp: V(s * 0.6, 0.8, 0), fp: V(s * 0.2, 0.2, 0), pitch: 0 };
      o.palm = grp(o.hand); mk("palm", o.palm); o.f = [];
      for (let i = 0; i < 4; i++) { const th = i === 3, a = mk("fing1", o.palm), b = mk("fing2", a); a.position.set(th ? -s * 0.12 : (i - 1) * 0.088, th ? -0.08 : -0.225, th ? 0.04 : 0); b.position.y = -0.125; o.f.push([a, b, th]); }
      o.boot = mk("boot", o.foot); o.toes = mk("toes", o.foot); o.spring = mk("spring", this.tilt); o.cuff = mk("cuff", this.tilt); o.jet = mk("jet", o.sh);
      o.flame = new T.Mesh(new T.ConeGeometry(0.11, 0.9, 14, 6, true).translate(0, -0.45, 0).rotateZ(0).scale(1, 1, 1), flameMat()); o.flame.geometry.rotateX(PI).translate(0, 0, 0); o.foot.add(o.flame); o.flame.position.set(0, -0.2, 0.05); o.flame.rotation.x = 0;
      return o;
    });
    this.magnet = mk("magnet", this.side[1].hand);
    this.long = new Spring(1, 150, 7); { const tm = uber(), g2 = (this.tongue = grp(this.headM)); g2.position.set(0, -0.14, 0.42); new Build().add(new T.CylinderGeometry(0.075, 0.1, 1, 18).rotateX(PI / 2).translate(0, 0, 0.5), { c: 0xff5a86, r: 0.25 }).mesh(tm, g2); new Build().add(new T.SphereGeometry(0.17, 20, 14), { c: 0xff4a78, r: 0.2 }).mesh(tm, g2); g2.visible = false; this.tongueL = 0; }
    this.frogCap = grp(this.headM); mk("frogCap", this.frogCap); this.eyes = [-1, 1].map((s) => { const e = mk("frogEye", this.frogCap); e.position.set(s * 0.43, 0.64, 0.19); return e; });
    this.eagleCap = mk("eagleCap", this.headM); this.pack = mk("pack", this.body);
    this.wings = [-1, 1].map((s) => {
      const w = grp(this.body); w.position.set(s * 0.2, 0.52, -0.36); const a = grp(w); mk("wingArm", a); const b = grp(a); b.position.y = -0.56; mk("wingArm", b);
      const f = []; for (let i = 0; i < 11; i++) { const h = i < 4 ? a : b, q = grp(h); mk("feather", q); mk("cover", q); q.position.set(0, i < 4 ? -0.1 - i * 0.13 : -((i - 4) * 0.085), i * 0.006); f.push(q); }
      return { s, w, a, b, f };
    });
    this.sp = { sq: new Spring(1, 260, 15), lean: new Spring(0, 90, 13), roll: new Spring(0, 90, 11), hx: new Spring(0, 120, 12), hy: new Spring(0, 110, 14), hz: new Spring(0, 120, 9), ax: new Spring(0, 170, 5.5), az: new Spring(0, 170, 5.5), hip: new Spring(0, 220, 20), fold: new Spring(1, 70, 11), cap: new Spring(1, 220, 13) };
    this.mood = MOODS.idle.map((x) => new Spring(x, 190, 20)); this.moodName = "idle"; this.moodT = 0;
    this.phase = 0; this.blink = 2; this.act = null; this.w = 0; this.air = 0; this.fly = 0; this.lastStep = [0, 0]; this.pv = V(); this.pp = V(); this.yaw = 0; this.idleT = Math.random() * 4; this.seed = Math.random() * 9; this.look = V(); this.flip = 0; this.beamTo = null; this.jet = 0;
    this.parts = {}; this.lift = new Spring(0, 200, 17); this.toolK = 0; this.punch = 0; this.toot = 0; this.power = 0; this.toolDir = V(0, 0, 1); this.size = new Spring(1, 60, 9); this.sz = 1; this.sit = 0; this.beat = 0; this.beatN = 0;
    this.el = V(); this.tp = V(); this.setForm(form, true);
  }
  // Skift dele: { hat, back, arm, feet }
  equip(eq) {
    for (const s of ["hat", "back", "arm", "feet"]) {
      const n = eq[s] || null; if ((this.parts[s]?.[0]?.n || null) === n) continue; for (const p of this.parts[s] || []) p.g.removeFromParent(); this.parts[s] = null; if (!n) continue;
      const at = s === "hat" ? [this.headM] : s === "back" ? [this.body] : s === "arm" ? [this.side[0].hand] : this.side.map((o) => o.foot); this.parts[s] = at.map((o) => { const p = makePart(n); o.add(p.g); return p; }); this["pop_" + s] = 0.02;
    }
    this.fit();
  }
  fit() {
    const p = this.parts, f = this.form; this.ant[0].visible = !p.hat; this.side[0].palm.visible = !p.arm; this.pack.visible = f === "eagle" && !p.back;
    if (p.hat) p.hat[0].g.position.set(0, f === "bolt" ? 0.42 : 0.56, f === "frog" ? -0.08 : 0); if (p.back) p.back[0].g.position.set(0, 0.36, f === "eagle" ? -0.38 : -0.23); if (p.arm) p.arm[0].g.position.set(0, -0.02, 0); for (const q of p.feet || []) q.g.position.set(0, f === "frog" ? -0.17 : -0.2, f === "frog" ? 0.06 : 0.09);
  }
  setSkin(sk) { this.skin = sk?.c ? sk : null; const u = this.u; u.uQ.value.forEach((c, i) => c.copy(u.uP.value[i])); u.uP.value.forEach((c, i) => c.set((this.skin?.c || FORMS[this.form])[i])); this.sweep = -0.2; }
  setForm(f, now) {
    const old = this.form; this.form = f; const u = this.u;
    if (!now) { u.uQ.value.forEach((c, i) => c.copy(u.uP.value[i])); this.sweep = -0.2; this.sp.cap.x = 0.05; this.sp.cap.v = 0; this.sp.sq.v = 5; }
    u.uP.value.forEach((c, i) => c.set((this.skin?.c || FORMS[f])[i]));
    const fr = f === "frog", ea = f === "eagle", bo = f === "bolt";
    this.magnet.visible = bo; this.side[1].palm.visible = !bo; this.frogCap.visible = fr; this.eagleCap.visible = ea; this.pack.visible = ea; this.wings.forEach((w) => (w.w.visible = ea));
    for (const s of this.side) { s.boot.visible = !fr; s.toes.visible = s.spring.visible = s.cuff.visible = fr; s.th.visible = s.sh.visible = !fr; s.jet.visible = ea; }
    this.fit(); return old;
  }
  setMood(n, t = 0.1) { this.moodName = n; this.moodT = t; }
  play(n, dur) { if (this.act?.n === "cheer" && n !== "cheer" && this.act.t < this.act.dur) return; this.act = { n, t: 0, dur }; }
  magnetPos(o = V()) { return this.magnet.localToWorld(o.set(0, -0.85, 0)); }
  headPos(o = V()) { return this.head.getWorldPosition(o); }
  /* s: pos, yaw, speed, turn, grounded, vy, flying, dt, ground(x,z), look(world|null) */
  update(dt, s) {
    const { sp, side, form } = this, t = U.time.value + this.seed, fr = form === "frog", ea = form === "eagle";
    const Z = (this.sz = clamp(this.size.step(s.small || (this.parts.feet?.[0].n === "giant" ? 2.15 : 1), dt), 0.7, 2.7)); this.g.scale.setScalar(Z); this.beat = max(0, this.beat - dt * 5); s.speed /= sqrt(Z); this.g.position.copy(s.pos); this.g.rotation.set(0, s.yaw, 0); this.yaw = s.yaw;
    const run = clamp(s.speed / 6.8), A = this.act; if (A && (A.t += dt) > A.dur) this.act = null;
    const an = this.act?.n, at = this.act?.t || 0, ae = this.act ? smooth(0, 0.16, at) * smooth(this.act.dur, this.act.dur - 0.2, at) : 0;
    this.w = damp(this.w, s.grounded && s.speed > 0.25 ? 1 : 0, 14, dt); this.air = damp(this.air, s.grounded || s.flying ? 0 : 1, 16, dt); this.fly = damp(this.fly, s.flying ? 1 : 0, 6, dt);
    const { w, air, fly } = this, D = lerp(1.05, 3.5, run), beta = lerp(0.62, 0.36, run);
    this.phase = (this.phase + (s.grounded ? s.speed / D : 0.35) * dt) % 1; const ph = this.phase;
    // Hofte: vægtoverføring, hop i løbet og ånding
    const breath = sin(t * 2.1) * 0.012, dance = an === "dance" || an === "cheer" ? ae : 0, beat = t * TAU * 1.87;
    const T2 = (n) => (an === n ? ae : 0), bu = T2("burp"), pr2 = T2("prut"), sn = T2("sneeze"), str = T2("stretch"), egg = T2("egg"), ton = T2("tongue"), dizzy = an === "spin" ? ae * smooth(1.05, 1.25, at) : 0;
    const teeter = an === "teeter" ? ae : 0, giggle = an === "giggle" ? ae : 0;
    let hip = (fr ? 0.93 : 0.92) + breath - w * (0.05 - 0.085 * abs(sin(ph * TAU + 0.5)) * (0.4 + run)) - dance * 0.1 * abs(sin(beat / 2)) + giggle * 0.03 * sin(t * 45) - this.sit * 0.12 - egg * (at < 1 ? 0.34 + 0.02 * sin(t * 50) : 0) - bu * (at < 0.55 ? 0.17 : 0) - pr2 * (at < 0.4 ? 0.2 : 0.05);
    const idleSway = (1 - w) * (1 - air) * (1 - fly) * sin(t * 0.9) * 0.025, hipX = idleSway + dance * 0.12 * sin(beat / 2) + sin(ph * TAU) * -0.035 * w;
    const acc = (s.speed - (this.ps ?? s.speed)) / max(dt, 0.001); this.ps = s.speed;
    const lean = sp.lean.step(clamp(run * 0.26 * w + acc * 0.011, -0.4, 0.5) + teeter * 0.35 * sin(t * 7) + air * clamp(-s.vy * 0.02, -0.2, 0.25) + (an === "bow" ? ae * 0.7 : 0) - (an === "magnet" ? 0.12 * ae : 0) + bu * (at < 0.55 ? -0.4 : 0.42) + pr2 * 0.95 + sn * (at < 0.85 ? -0.5 * at : 0.95) + egg * 0.3 + ton * 0.35, dt);
    const roll = sp.roll.step(clamp(-s.turn * 0.06 * (0.3 + run), -0.42, 0.42) + dance * 0.16 * sin(beat / 2), dt);
    this.body.position.set(hipX, hip, 0); this.body.rotation.set(lean, sin(ph * TAU) * 0.22 * w + dance * 0.25 * sin(beat / 2), roll * 0.6 + idleSway * 1.4 - sin(ph * TAU) * 0.05 * w, "YXZ"); this.body.updateMatrix();
    // Hele kroppen: klem/stræk, salto og flyvestilling
    const sq = clamp(sp.sq.step(1 + air * clamp(s.vy * 0.012, -0.05, 0.13), dt), 0.55, 1.5), sx = 1 / sqrt(sq);
    const lg = this.long.step(str && at < 1.35 ? 1.75 + 0.05 * sin(t * 20) : 1, dt); this.tilt.scale.set(sx / sqrt(max(0.4, lg)), sq * lg, sx / sqrt(max(0.4, lg))); const px = fly * (0.35 + run * 0.72) + this.flip, pr = roll * fly * 1.9 + (this.barrel || 0);
    this.tilt.rotation.set(px, an === "spin" ? smooth(0, 1.15, at) * TAU * 6 : 0, pr + dizzy * 0.24 * sin(t * 8)); const c = 1.05, cy = c * cos(px) * cos(pr), cz = c * sin(px); const fe = this.parts.feet?.[0].n, lf = this.lift.step(fe ? LIFT[fe] : 0, dt); this.tilt.position.set(pr ? c * sin(pr) : 0, (c - cy) * 1 + lf, -cz);
    this.punch = max(0, this.punch - dt * 2.6); this.toot = max(0, this.toot - dt * 1.4); this.toolK = damp(this.toolK, this.tool || this.punch > 0 ? 1 : 0, 18, dt);
    { const pu = this.punch, st = { up: this.power, fly: s.flying, speed: s.speed, ext: pu > 0 ? sin(PI * min(1, (1 - pu) * 1.15 + 0.02)) ** 0.7 || 0 : 0, tool: this.tool, toot: this.toot, lift: LIFT[fe] || 0.2, beat: this.beat, beatN: this.beatN, air: !s.grounded, beep: this.beep, beepDir: this.beepDir };
      for (const q in this.parts) { const k = (this["pop_" + q] = min(1, (this["pop_" + q] ?? 1) + dt * 2.6)), z = 1 + 0.5 * sin(k * PI * 2.5) * (1 - k); for (const p of this.parts[q] || []) { p.g.scale.setScalar(max(0.05, min(1, k * 3)) * z); p.tick(t, dt, st); } } }
    if (this.skin?.rainbow) this.u.uP.value.forEach((c, i) => c.setHSL((t * 0.12 + i * 0.22) % 1, 0.95, 0.55));
    // Hoved med træghed og blik
    let ly = 0, lx = 0;
    if (s.look) { this.tp.copy(s.look).sub(s.pos); const a = angDiff(s.yaw, atan2(this.tp.x, this.tp.z)); if (abs(a) < 2.1) { ly = clamp(a, -0.95, 0.95); lx = clamp(-atan2(this.tp.y - HEAD, hypot(this.tp.x, this.tp.z)), -0.6, 0.5); } }
    const idleLook = (1 - w) * (s.look ? 0.15 : 1), gy = idleLook * 0.5 * sin(t * 0.55) * smooth(0.2, 0.7, abs(sin(t * 0.31)));
    sp.hy.step(ly * 0.75 + gy, dt); sp.hx.step(lx * 0.8 + lean * 0.25 - fly * 0.75 * run + air * clamp(-s.vy * 0.02, -0.15, 0.2), dt); sp.hz.step(roll * -0.4 + dance * 0.22 * sin(beat / 2 + 0.6) + idleLook * 0.09 * sin(t * 0.8) + (an === "curious" ? 0.3 * ae : 0) + giggle * 0.12 * sin(t * 38), dt);
    this.head.position.set(0, 0.68, 0).applyMatrix4(this.body.matrix); this.head.rotation.set(sp.hx.x, sp.hy.x, sp.hz.x, "YXZ");
    this.headM.position.set(0, 0.43 - 0.03 * w * abs(cos(ph * TAU + 0.6)) + (an === "wow" ? 0.12 * ae : 0) + (sn && at > 0.85 ? max(0, sin(((at - 0.85) / 0.6) * PI)) * (at < 1.45 ? 0.95 : 0) : 0), 0.03); this.headM.rotation.set(0, sn && at > 0.85 && at < 1.45 ? ((at - 0.85) / 0.6) * TAU : 0, dizzy * 0.35 * sin(t * 8 + 1));
    // Antenne: fjedrer efter hovedets acceleration
    this.head.getWorldPosition(this.tp); const hv = t1.copy(this.tp).sub(this.pp).divideScalar(max(dt, 0.004)); if (hv.length() > 40) hv.set(0, 0, 0); const ha = t2.copy(hv).sub(this.pv).multiplyScalar(0.35 / max(dt, 0.008)).clampLength(0, 40); this.pp.copy(this.tp); this.pv.lerp(hv, 0.35);
    const cyw = cos(s.yaw), syw = sin(s.yaw), af = ha.x * syw + ha.z * cyw, as = ha.x * cyw - ha.z * syw;
    sp.ax.step(clamp(-af * 0.013 - run * 0.1 - ha.y * 0.006, -0.42, 0.42), dt); sp.az.step(clamp(as * 0.013, -0.4, 0.4), dt); this.ant.forEach((a, i) => a.rotation.set(sp.ax.x * (0.5 + i * 0.25) + (i ? 0.12 : -0.1), 0, sp.az.x * (0.5 + i * 0.25) + (i ? -0.1 : 0.05)));
    // Ben
    const R = beta * D * 0.5 * 0.95;
    side.forEach((o, i) => {
      const k = o.s, q = (ph + i * 0.5) % 1; let fz, fy, pit;
      if (q < beta) { const u = q / beta; fz = R * (1 - 2 * u); fy = 0; pit = u < 0.2 ? -0.35 * (1 - u / 0.2) * run : u > 0.66 ? ((u - 0.66) / 0.34) * 0.75 : 0; fy = max(0, pit) * 0.17; if (this.lastStep[i] > beta && w > 0.5) s.onStep?.(i, run); }
      else { const u = (q - beta) / (1 - beta), e = u * u * (3 - 2 * u); fz = lerp(-R, R, e); fy = 0.13 * (1 - u) + sin(PI * pow(u, 0.8)) * lerp(0.16, 0.46, run); pit = lerp(0.95, -0.35, smooth(0.1, 0.85, u)); }
      this.lastStep[i] = q;
      let x = k * (0.215 - 0.05 * run * w), y = fy * w, z = fz * w; pit *= w; let spread = k * 0.13 * (1 - w);
      if (dance) { y += dance * 0.16 * max(0, sin(beat / 2 + (k > 0 ? PI : 0))); x += dance * k * 0.06; }
      if (teeter) { y += teeter * 0.12 * max(0, k * sin(t * 7)); }
      if (s.grounded) { const gx = s.pos.x + (cyw * x + syw * z) * Z, gz = s.pos.z + (cyw * z - syw * x) * Z, gh = s.ground(gx, gz); if (gh > s.pos.y - 0.7) y += clamp((gh - s.pos.y) / Z, -0.35, 0.45); }
      y += 0.19;
      const tuck = clamp(s.vy * 0.06, -1, 1);
      if (fr) { x = lerp(x, k * 0.27, air); y = lerp(y, 0.2 - max(0, tuck) * 0.65 + max(0, -tuck) * 0.15, air); z = lerp(z, -max(0, tuck) * 0.3 + max(0, -tuck) * 0.25, air); }
      else { y = lerp(y, 0.34 + (k > 0 ? 0.24 : 0) + max(0, -tuck) * -0.2, air); z = lerp(z, k > 0 ? 0.42 : -0.34, air); pit = lerp(pit, k > 0 ? -0.2 : 0.7, air); }
      x = lerp(x, k * 0.17, fly); y = lerp(y, 0.12 + sin(t * 5 + k) * 0.05, fly); z = lerp(z, -0.12 + sin(t * 4 + k) * 0.08, fly); pit = lerp(pit, 0.75, fly);
      if (this.sit) { x = lerp(x, k * 0.56, this.sit); y = lerp(y, 0.42, this.sit); z = lerp(z, 0.34, this.sit); pit = 0; spread = k * 0.35; } if (this.flip) { y = lerp(y, 0.5, 0.8); z = lerp(z, 0.15, 0.8); }
      const f = 1 - exp(-dt * (s.grounded ? 40 : 18)); o.fp.x += (x - o.fp.x) * f; o.fp.y += (y - o.fp.y) * f; o.fp.z += (z - o.fp.z) * f; o.pitch += (pit - o.pitch) * f; o.sp = damp(o.sp || 0, spread, 12, dt);
      const hp = t3.set(k * 0.2, -0.08, 0).applyMatrix4(this.body.matrix).clone(), ank = V(o.fp.x, o.fp.y + 0.1, o.fp.z - 0.02);
      if (fr) {
        const d = ank.clone().sub(hp), l = max(0.2, d.length() - 0.14); orient(o.spring, hp, ank, t2.set(0, 0, 1).clone()); o.spring.position.addScaledVector(d.normalize(), 0.07); o.spring.scale.set(1, l, 1); o.cuff.position.copy(hp); o.cuff.quaternion.copy(o.spring.quaternion);
      } else { ik(hp, ank, L1, L2, V(k * 0.18, 0, 1), this.el); orient(o.th, hp, this.el, V(0, 0, 1)); orient(o.sh, this.el, ank, V(0, 0, 1)); }
      o.foot.position.set(ank.x, ank.y - 0.1, ank.z + 0.02); o.foot.rotation.set(o.pitch, o.sp, 0);
      this.jet = damp(this.jet, s.jet ? 1 : 0, 9, dt); o.flame.visible = ea && this.jet > 0.03; o.flame.material.uniforms.p.value = this.jet;
      // Arme
      const sh = V(k * 0.35, 0.44, 0).applyMatrix4(this.body.matrix), sw = sin(ph * TAU + (i ? 0 : PI)) , hand = V(k * (0.27 + 0.02 * sin(t * 2.1)), -0.5 + breath * 2, 0.12);
      hand.lerp(V(k * (0.2 - max(0, sw) * 0.14), -0.4 + 0.27 * max(0, sw) * (0.4 + run), sw * lerp(0.3, 0.5, run) + 0.1), w);
      let curl = lerp(0.55, 0.95, w * run);
      hand.lerp(V(k * 0.55, 0.12 + clamp(-s.vy * 0.05, -0.35, 0.4) + (s.vy < -4 ? 0.12 * sin(t * 26 + i * 2) : 0), 0.06), air); curl = lerp(curl, 0.1, air);
      hand.lerp(i ? V(0.32, 0.3, 0.1) : V(-0.42, -0.35, -0.1), fly * (ea ? 1 : 0));
      if (an === "wave" && !i) { hand.lerp(V(-0.42 + 0.17 * sin(at * 11), 0.52, 0.12), ae); curl = 0; }
      if (an === "cheer") { hand.lerp(V(k * (0.32 + 0.08 * sin(beat) + (i && form === "bolt" ? 0.2 : 0)), 0.58 - (i && form === "bolt" ? 0.22 : 0) + 0.08 * sin(beat + i), 0.1), ae); curl = 0.05; }
      if (an === "dance") { hand.lerp(V(k * 0.42, 0.05 + 0.42 * sin(beat / 2 + i * PI), 0.25), ae); }
      if (teeter) { const a = t * 13 + i * PI; hand.lerp(V(k * 0.5, 0.1 + 0.4 * sin(a), 0.4 * cos(a)), teeter); curl = 0; }
      if (an === "wow" || an === "hug") hand.lerp(V(k * 0.3, an === "hug" ? 0 : 0.18, 0.44), ae);
      if (giggle) hand.lerp(V(k * 0.02, -0.28, 0.33), giggle);
      if (!i && this.toolK > 0.01 && this.parts.arm) hand.lerp(V(-0.06, 0.1 + (this.toolY || 0), 0.68), this.toolK);
      if (this.beamTo && i) { this.g.updateMatrixWorld(); const q2 = this.tilt.worldToLocal(this.beamTo.clone()).sub(sh); hand.lerp(q2.setLength(0.72), smooth(0, 1, this.beamW || 1)); }
      hand.add(sh); const hf = 1 - exp(-dt * 20); o.hp.lerp(hand, hf);
      const wr = o.hp.clone(); ik(sh, wr, A1, A2 + 0.03, V(k * 0.55, -0.45, -0.8), this.el); orient(o.ua, sh, this.el, V(0, 0, 1)); orient(o.fa, this.el, wr, V(0, 0.2, 1)); o.hand.position.copy(wr); o.hand.quaternion.copy(o.fa.quaternion);
      if (i && this.magnet.visible) o.hand.scale.setScalar(1);
      o.palm.rotation.y = k * -0.9; const cu = o.curl.step(curl, dt); o.f.forEach(([a, b, th], j) => { a.rotation.set(th ? -cu * 0.5 : -cu * 1.45 - 0.1, 0, th ? -k * (0.95 - cu * 0.5) : (j - 1) * 0.16 * (1 - cu)); b.rotation.x = -cu * 1.5 - 0.08; });
    });
    if (an === "apart") this.scatter(at, fr);
    { const e = an === "tongue" ? smooth(0, 0.16, at - 0.25) * smooth(0.95, 0.6, at) : 0; this.tongue.visible = e > 0.02; this.tongueL = e; if (e > 0.02) { const l = e * 4.6; this.tongue.children[0].scale.set(1, 1, l); this.tongue.children[1].position.z = l; this.tongue.rotation.x = 0.1 + 0.05 * sin(t * 30); } }
    if (this.magnet.visible) this.magnet.rotation.set(0, PI / 2 * 0.35, 0);
    // Vinger folder ud fjer for fjer
    if (ea) {
      const open = s.flying ? 1 : air > 0.3 ? 0.9 : an === "cheer" || an === "wave" || an === "wow" ? 0.95 : 0.12 + run * 0.12, fo = sp.fold.step(open, dt), fl = s.flying ? sin(t * (s.flap ? 17 : 5)) * (s.flap ? 0.62 : 0.13) : 0.05 * sin(t * 2) + (air > 0.3 ? 0.3 * sin(t * 15) : 0);
      for (const { s: k, w: q, a, b, f } of this.wings) {
        q.rotation.set(-0.15 - 0.55 * (1 - fo), k * (-0.25 - fl * 0.9 + 0.3 * (1 - fo)), 0); a.rotation.z = k * lerp(0.45, 1.95, fo) + k * fl * 0.35; b.rotation.z = k * lerp(-0.35, 0.18, fo);
        f.forEach((h, i) => { const u = i / 10, L = lerp(0.62, 1.02, sin(u * 2.2 + 0.35)); h.scale.set(1, L, 1); h.rotation.z = k * lerp(-0.45 + u * 0.35, -1.75 + pow(u, 1.2) * 1.8, fo); h.rotation.x = 0.03 * sin(t * 6 + i) * fo; });
      }
    }
    // Forvandling: farven fejer op gennem robotten
    if (this.sweep !== undefined) { this.sweep += dt * 5 * Z; this.u.uSweep.value = s.pos.y + this.sweep; if (this.sweep > 3.6 * Z) { this.sweep = undefined; this.u.uSweep.value = 1e4; } } else this.u.uSweep.value = 1e4;
    const cap = max(0.02, sp.cap.step(1, dt)); this.frogCap.scale.setScalar(cap); this.eagleCap.scale.setScalar(cap); this.magnet.scale.setScalar(cap * 1.12); this.wings.forEach((x) => x.w.scale.setScalar(cap * 1.12)); this.u.uFlash.value = damp(this.u.uFlash.value, 0, 8, dt);
    // Ansigt
    if ((this.moodT -= dt) < 0) this.moodName = an === "cheer" || an === "dance" ? "joy" : air > 0.6 ? "wow" : s.flying ? "joy" : run > 0.4 ? "run" : s.sleepy ? "sleepy" : "idle";
    const mo = MOODS[this.moodName], m = this.mood.map((q, i) => q.step(mo[i], dt)); this.blink -= dt; if (this.blink < -0.13) this.blink = 1.2 + Math.random() * 3.2;
    const bl = this.blink < 0 ? abs(this.blink + 0.065) / 0.065 : 1, L = sin(t * 0.7) > 0.3 ? 0.5 * sin(t * 0.37) : 0;
    this.fu.uE.value.set(m[0] * bl, m[1], m[2], clamp(m[3])); this.fu.uL.value.set(clamp(sp.hy.v * 0.12 + ly * 0.6 + L * idleLook, -1, 1), clamp(-lx - sp.hx.v * 0.1, -1, 1), m[7], clamp(m[4])); this.fu.uS.value.set(clamp(m[5]), clamp(m[6]), 0, 0);
    this.eyes.forEach((e) => e.rotation.set(lx * 0.7 + 0.1 * sin(t * 1.3), clamp(ly + gy, -0.7, 0.7) + 0.15 * sin(t * 0.9), 0));
  }
  // Robotten falder helt fra hinanden og klikker sammen igen
  scatter(at, fr) {
    const u = at < 0.45 ? smooth(0, 0.45, at) : at < 1.75 ? 1 : 1 - smooth(1.75, 2.03, at), arc = at < 0.45 ? sin((PI * at) / 0.45) * 1.3 : at > 1.75 ? sin(PI * min(1, (at - 1.75) / 0.28)) * 0.7 : 0, bo = at > 0.45 && at < 1.75 ? abs(sin((at - 0.45) * 7)) * 0.35 * smooth(1.1, 0.45, at) : 0, q = V();
    const mv = (o, x, y, z, rx = 0, rz = 0, k = 1) => { o.position.lerp(q.set(x, y, z), u); o.position.y += arc * k; o.rotateX(rx * u); o.rotateZ(rz * u); };
    mv(this.head, 0.15, 0.03 + bo, 1.15, 0, 0.22 * sin(at * 9), 1.5); mv(this.body, -0.1, 0.34, -0.25, 1.35, 0.3, 0.6);
    for (const o of this.side) { const k = o.s; mv(o.ua, k * 1.15, 0.16, -0.1, 1.5, 0.6, 1.1); mv(o.fa, k * 1.5, 0.14, 0.55, 1.4, -0.7, 1.4); mv(o.hand, k * 0.95, 0.22 + bo * 0.6, 1.3, 0.5, k, 1.2); mv(o.th, k * 0.6, 0.16, -1.0, 1.5, 0.8, 0.9); mv(o.sh, k * 1.2, 0.16, -0.9, 1.5, -0.5, 1.1); mv(o.foot, k * 1.75, 0.08, -0.2, 0, k * 0.4, 1.4); if (fr) { mv(o.spring, k * 0.75, 0.2 + bo, -1.0, 1.5, 0.5, 1); mv(o.cuff, k * 0.4, 0.12, -1.3, 0.4, 0, 1.2); } }
  }
  land(v) { this.sp.sq.v = -clamp(v * 0.42, 1, 6.5); this.sp.hx.v += v * 0.25; }
}
const pow = Math.pow;
