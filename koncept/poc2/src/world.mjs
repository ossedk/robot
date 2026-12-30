import { T, U, V, M, NOISE, Build, rbox, cyl, sph, extr, tube, uber, rng, Spring, PI, TAU, sin, cos, abs, min, max, sqrt, hypot, atan2, clamp, lerp, smooth } from "./core.mjs";
const R = rng(77), r2 = (a, b) => a + (b - a) * R();
const YE = { c: 0xffb300, r: 0.34, m: 0.05, w: 0.7 }, BL = { c: 0x2c4a7c, r: 0.38, m: 0.25, w: 0.7 }, DK = { c: 0x2b303a, r: 0.45, m: 0.7 }, ST = { c: 0xaeb7c2, r: 0.28, m: 0.9 }, RD = { c: 0xe8303a, r: 0.36, w: 0.6 }, CR = { c: 0xfff0d6, r: 0.5, w: 0.3 };
const n2 = (x, z) => sin(x * 0.31 + 1.3) * cos(z * 0.27) * 0.5 + sin(x * 0.13 - z * 0.19) * 0.5;

import { buildExtra } from "./quests.mjs";
import { buildMore } from "./eventyr.mjs";
import { buildSpace } from "./rum.mjs";
export class Island {
  constructor(x, y, z, r, o = {}) { Object.assign(this, { x, y, z, r, dy: 0, a: R() * 6, b: R() * 6, hill: 0.35, ...o }); }
  edge(t) { return this.r * (1 + 0.085 * sin(2 * t + this.a) + 0.05 * sin(3 * t + this.b) + 0.025 * sin(7 * t)); }
  dist(x, z) { const dx = x - this.x, dz = z - this.z; return hypot(dx, dz) - this.edge(atan2(dz, dx)); } // <0 = på øen
  h(x, z) { return this.y + this.dy + n2(x, z) * this.hill * smooth(0, -4, this.dist(x, z)); }
}
// Månen er en kugle med kratere; man går på toppen af den
const CR8 = [[0.05, 0.3, 0.13], [-0.3, 0.12, 0.1], [0.32, -0.02, 0.12], [-0.1, -0.33, 0.14], [0.28, 0.36, 0.08], [-0.36, -0.2, 0.09], [0.24, -0.38, 0.09], [-0.62, 0.5, 0.2], [0.7, 0.4, 0.22], [0.6, -0.6, 0.2], [-0.7, -0.45, 0.18], [-0.05, 0.75, 0.16]];
export class Moon extends Island {
  constructor(x, y, z, R) { super(x, y, z, 12.5, { hill: 0, moon: 1 }); this.R = R; this.cy = y - R; }
  edge() { return this.r; }
  bump(dx, dz) { let h = 0; for (const [a, b, r] of CR8) { const d = hypot(dx - a, dz - b) / r; h += d < 1 ? -0.026 * (1 - d * d) * (1 - d * d) * (r / 0.12) : 0; h += 0.011 * Math.exp(-(((d - 1.02) / 0.16) ** 2)); } return h; }
  h(x, z) { const dx = x - this.x, dz = z - this.z, q = min(0.98, hypot(dx, dz) / this.R) || 0, y = sqrt(1 - q * q); return this.cy + y * this.R * (1 + this.bump(dx / this.R, dz / this.R)); }
}
export const path = [[[0, 4], [0.6, -5], [2, -12]], [[2, -18], [3, -24], [1, -29], [-4, -33]], [[-9, -42], [-13, -46], [-10, -52], [-5, -56]]];
export function pathD(x, z) {
  let m = 9;
  for (const p of path) for (let i = 0; i < p.length - 1; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); m = min(m, hypot(x - ax - dx * t, z - az - dz * t)); }
  return m + 0.25 * sin(x * 2.1) * sin(z * 1.7);
}
export function makeWorld(scene, cloudTex) {
  const W = { islands: [], cols: [], discs: [], trees: [], mills: [], flowers: [], shrooms: [], tick: [], spots: [], pushers: [] };
  const plain = uber(), rockM = uber({ rock: true }), groundM = uber({ ground: true }), plain2 = uber({ side: T.DoubleSide });
  W.plain = plain;
  const home = new Island(0, 0, 0, 12), B = new Island(4, 1.4, -28, 10), C = new Island(-13, 4.2, -49, 9.5), top = new Island(-18.5, 9.4, -53, 2.6, { hill: 0 }), back = new Island(8, 9.5, -70, 7.4, { hill: 0.1 });
  Object.assign(W, { home, B, C, top, back }); W.islands.push(home, B, C, top, back);
  // Nye øer: krystal, blomster, maling, racerbane og den høje ø
  Object.assign(W, { K: new Island(27, 1.2, -5, 8), L: new Island(-27, 1, 3, 8), M: new Island(31, 4, -37, 8.4), N: new Island(-37, 2, -27, 11.5, { hill: 0.08 }), H: new Island(19, 21, -20, 5.6, { hill: 0.1 }) }); W.islands.push(W.K, W.L, W.M, W.N, W.H);
  // Natøen, musikøen, dinoøen, raketøen og månen
  Object.assign(W, { F: new Island(-30, 1, 34, 9.5), O: new Island(28, 1.5, 28, 9.8, { hill: 0.06 }), D: new Island(-52, 2.6, -59, 12.5), J: new Island(-17, 1.5, -15, 5.4, { hill: 0.05 }), Z: new Moon(30, 62, -150, 22) }); W.islands.push(W.F, W.O, W.D, W.J, W.Z); W.bare = [];
  const whale = new T.Group(); scene.add(whale); W.whale = whale; back.g = whale; whale.position.set(back.x, 0, back.z);

  // ---- klippeblokke: terninger hugget med tilfældige planer
  const rocks = (det) => [0, 1, 2, 3, 4].map(() => {
    const g = new T.IcosahedronGeometry(1, det), p = g.attributes.position, pl = [], v = V();
    for (let i = 0; i < 9; i++) pl.push([V(r2(-1, 1), r2(-1, 1), r2(-1, 1)).normalize(), r2(0.76, 0.95)]);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); v.multiplyScalar(1 / pow4(v)); for (const [n, d] of pl) { const e = v.dot(n) - d; if (e > 0) v.addScaledVector(n, -e * 0.94); } p.setXYZ(i, v.x, v.y, v.z);
    }
    g.deleteAttribute("uv"); g.deleteAttribute("normal"); const m = mergeV(g); m.computeVertexNormals();
    return new Build().add(m, { c: 0xffffff, w: 1 }).geo();
  });
  const pow4 = (v) => (v.x ** 4 + v.y ** 4 + v.z ** 4) ** 0.25, near = rocks(6), midR = rocks(3), farR = rocks(2), GREY = [0x8b8d94, 0x7b7f88, 0x9a968f, 0x857d78];
  function rockSet(list, parent, geoms, cast) {
    geoms.forEach((g, k) => {
      const l = list.filter((_, i) => i % 5 === k); if (!l.length) return;
      const m = new T.InstancedMesh(g, parent.userData.rock || rockM, l.length); l.forEach((q, i) => { m.setMatrixAt(i, q); m.setColorAt(i, new T.Color(GREY[(R() * 4) | 0])); }); m.castShadow = !!cast; m.receiveShadow = true; parent.add(m); m.computeBoundingSphere();
    });
  }
  // ---- blade: ét stort instanced løvtæppe til træer, buske og slyngplanter
  const leafSets = new Map();
  const leaf = (parent, x, y, z, nx, ny, nz, s, col, sway = 1) => { if (!leafSets.has(parent)) leafSets.set(parent, []); leafSets.get(parent).push([x, y, z, nx, ny, nz, s, col, sway]); };
  const GR = [0x5fb51c, 0x7ccb26, 0x4a9e1a, 0x93d836, 0x3c8a1c];
  function blob(parent, x, y, z, r, n, s = 0.34, pal = GR, sway = 1) { for (let i = 0; i < n; i++) { const a = R() * TAU, u = r2(-0.75, 1), q = sqrt(1 - u * u), k = r * r2(0.82, 1.06); leaf(parent, x + cos(a) * q * k, y + u * k * 0.86, z + sin(a) * q * k, cos(a) * q, u + 0.25, sin(a) * q, s * r2(0.7, 1.25), pal[min(4, (R() * 3 + (u > 0.3 ? 2 : 0)) | 0)], sway); } }
  function bakeLeaves() {
    const g0 = new T.BufferGeometry(); g0.setAttribute("position", new T.Float32BufferAttribute([0, -0.5, 0, -0.34, 0, 0.1, 0.34, 0, 0.1, 0, 0.56, -0.12, 0, 0.02, 0.0], 3)); g0.setIndex([0, 4, 1, 0, 2, 4, 1, 4, 3, 4, 2, 3]); g0.computeVertexNormals();
    W.gust ||= { value: 0 }; const mk = (gray) => { const mat = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.62 }); const sh = { uTime: U.time, uNight: U.night, uGust: W.gust, uGray: gray || { value: 0 } };
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, sh);
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aN;varying float vT;uniform float uTime,uGust;").replace("#include <defaultnormal_vertex>", "vec3 transformedNormal=normalMatrix*aN.xyz;")
        .replace("#include <begin_vertex>", "vec3 transformed=position;vT=position.y;{vec3 ip=instanceMatrix[3].xyz;float g=(1.+uGust*3.)*aN.w;transformed.xy+=vec2(sin(uTime*(2.+uGust*6.)+ip.x*2.+ip.z*3.),cos(uTime*2.6+ip.z*2.+ip.y*3.))*.11*g;}");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vT;uniform float uGray,uNight;").replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb*=.86+.34*vT;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.5,.2))*.8+.1),uGray);")
        .replace("float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;", "float faceDirection=1.;").replace("#include <normal_fragment_begin>", "vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;")
        .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance+=diffuseColor.rgb*vec3(.16,.2,.03)*(1.-uNight*.8);");
    }; return mat; }, mats = new Map();
    const o = new T.Object3D(), z = V(0, 0, 1), n = V();
    for (const [par, l] of leafSets) {
      const gy = par.userData.gray, mat = mats.get(gy) || mats.set(gy, mk(gy)).get(gy), m = new T.InstancedMesh(g0.clone(), mat, l.length), A = new Float32Array(l.length * 4);
      l.forEach(([x, y, zz, nx, ny, nz, s, c, sw], i) => { n.set(nx, ny, nz).normalize(); o.position.set(x, y, zz); o.quaternion.setFromUnitVectors(z, n); o.rotateZ(r2(-1.2, 1.2)); o.rotateX(r2(-0.7, 0.4)); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, new T.Color(c).multiplyScalar(r2(0.85, 1.12))); A.set([n.x, n.y, n.z, sw], i * 4); });
      m.geometry.setAttribute("aN", new T.InstancedBufferAttribute(A, 4)); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); par.add(m);
    }
  }
  // ---- øens krop
  function body(I, parent, ox, oz, { layers = 6, far = 0, squash = 1, mid = 0, sand, sandCol = 0xf0d08c, lush = 1 } = {}) {
    const pos = [], idx = [], seg = far ? 40 : 110, rings = far ? 8 : 34;
    for (let i = 0; i <= rings; i++) for (let j = 0; j <= seg; j++) {
      const t = (j / seg) * TAU, f = i / rings, k = f < 0.9 ? f / 0.9 : 1 + (f - 0.9) * 0.15, e = I.edge(t), rr = e * k, x = I.x + cos(t) * rr, z = I.z + sin(t) * rr;
      pos.push(x - ox, I.h(x, z) - (f > 0.9 ? pow((f - 0.9) * 10, 1.6) * 0.62 : 0) - I.dy, z - oz); if (i < rings && j < seg) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const a = new T.Color(0x58a91c), s = new T.Color(sandCol), out = new T.Color();
    new Build().add(g, { r: 0.95, col: (v) => out.copy(a).lerp(s, sand ? sand(v.x + ox, v.z + oz) : far || mid || I === top || I === back ? 0 : smooth(1.25, 0.85, pathD(v.x + ox, v.z + oz))) }).mesh(parent.userData.ground || groundM, parent, false);
    const L = []; for (let k = 0; k < layers; k++) {
      const f = 1 - pow(k / layers, 1.7) * 0.8, y = I.y - (1.2 + k * 1.75 + k * k * 0.12) * squash, n = max(5, floor((TAU * I.r * f) / (far ? 2.6 : 2.0)));
      for (let i = 0; i < n; i++) { const t = ((i + R() * 0.5 + (k % 2) / 2) / n) * TAU, e = I.edge(t) * f - 0.75 + r2(-0.25, 0.35), s = (far ? 1.6 : 1.22) * r2(0.85, 1.25); L.push(M(I.x + cos(t) * e - ox, y + r2(-0.2, 0.2) * (k ? 1 : 0.3), I.z + sin(t) * e - oz, r2(-0.15, 0.15), -t + r2(-0.25, 0.25), r2(-0.15, 0.15), s * 0.95, s * r2(0.72, 0.95) * squash, s * 1.05)); }
    }
    rockSet(L, parent, far ? farR : mid ? midR : near);
    const H = (layers * 1.75 + layers * layers * 0.12) * squash; const core = new T.ConeGeometry(I.r * 0.93, H * 1.02, 24, 5, true); core.rotateX(PI); core.translate(I.x - ox, I.y - 0.7 - H * 0.51, I.z - oz); new Build().add(core, { c: 0x5d5a5e, w: 0.2 }).mesh(parent.userData.rock || rockM, parent, false);
    // tæt løvkant skjuler overgangen mellem græs og klippe
    if (I !== back) for (let i = 0; i < I.r * (far ? 26 : mid ? 70 * lush : 110); i++) { const t = R() * TAU, q = R(), e = I.edge(t) * (1.0 + 0.03 * q); leaf(parent, I.x + cos(t) * e - ox, I.y + 0.06 - q * 0.62, I.z + sin(t) * e - oz, cos(t), 1.3 - q, sin(t), (far ? 0.6 : 0.3) * r2(0.7, 1.2), GR[(R() * 5) | 0], 0.5); }
    // slyngplanter ned over kanten
    for (let i = 0; i < (far ? 10 : I.r * (mid ? 3 : 5)); i++) { const t = R() * TAU, e = I.edge(t) + 0.33, len = r2(0.8, far ? 2.5 : 4.4), n = len * (far ? 4 : 9); for (let j = 0; j < n; j++) { const q = j / n; leaf(parent, I.x + cos(t + sin(q * 5 + i) * 0.02) * (e + 0.12) - ox + r2(-0.13, 0.13), I.y - 0.15 - q * len, I.z + sin(t) * (e + 0.12) - oz + r2(-0.13, 0.13), cos(t), 0.5, sin(t), (far ? 0.5 : 0.26) * (1.1 - q * 0.5), GR[(R() * 5) | 0], 0.5); } }
  }
  const world = new T.Group(); scene.add(world);
  body(home, world, 0, 0); body(B, world, 0, 0); body(C, world, 0, 0); body(top, world, 0, 0, { layers: 4, squash: 0.85 });

  // ---- græs med vind; bøjer sig for robotten
  const push = (W.push = { value: Array.from({ length: 14 }, () => new T.Vector4(0, -99, 0, 0)) });
  W.gust ||= { value: 0 }; const mkGrass = (gray) => { const gmat = new T.MeshLambertMaterial({ side: T.DoubleSide });
  gmat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uTime: U.time, uPush: push, uGust: W.gust, uGray: gray || { value: 0 } });
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
attribute vec4 aP,aQ;varying float vH;varying vec3 vC;uniform float uTime,uGust;uniform vec4 uPush[14];`)
      .replace("#include <beginnormal_vertex>", "vec3 objectNormal=normalize(vec3(aQ.z*.35,1.,aQ.w*.35));")
      .replace("#include <begin_vertex>", `float h=position.y;vH=h;float c=cos(aP.w),n=sin(aP.w);vec3 transformed=vec3(position.x*c*aQ.y,h*aQ.x,position.x*n*aQ.y);
vec2 bd=vec2(-n,c)*.22*aQ.x;float w=sin(uTime*1.7+aP.x*.55+aP.z*.35)+.5*sin(uTime*3.9+aP.x*1.7);bd+=vec2(.1,.05)*w*(1.+uGust*2.5);float dn=0.;
for(int i=0;i<14;i++){vec3 d=aP.xyz-uPush[i].xyz;float k=smoothstep(uPush[i].w,0.,length(d*vec3(1.,.6,1.)));bd+=normalize(d.xz+.001)*k*.42;dn+=k;}
transformed.xz+=bd*h*h;transformed.y*=1.-min(.78,dn*.7);transformed+=aP.xyz;vC=mix(vec3(.30,.60,.045),vec3(.52,.80,.09),aQ.z*.5+.5);`)
      .replace("#include <worldpos_vertex>", "vec4 worldPosition=modelMatrix*vec4(transformed,1.);");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vH;varying vec3 vC;uniform float uGray;").replace("#include <color_fragment>", "diffuseColor.rgb=mix(vC*vec3(.32,.42,.5),vC*1.22+vec3(.05,.05,0.),vH);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.5,.2))*.9+.1),uGray);")
      .replace("float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;", "float faceDirection=1.;").replace("#include <normal_fragment_begin>", "vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;");
  }; return gmat; }, gmat = mkGrass();
  W.keep = (x, z) => pathD(x, z) < 0.95 || W.bare.some((f) => f(x, z)) || W.discs.some((d) => hypot(x - d.x, z - d.z) < d.r + 0.05) || W.cols.some((d) => hypot(x - d.x, z - d.z) < d.r * 0.8);
  function grass(I, parent, ox, oz, dens) {
    const n = floor(PI * I.r * I.r * dens), P = [], Q = [];
    for (let i = 0; i < n; i++) { const t = R() * TAU, k = sqrt(R()), e = I.edge(t) * 1.012 * k, x = I.x + cos(t) * e, z = I.z + sin(t) * e; if (W.keep(x, z)) continue; const patch = 0.5 + 0.5 * sin(x * 0.8 + sin(z * 0.6) * 2) * cos(z * 0.7), h = lerp(0.15, 0.34, patch) * r2(0.7, 1.25) * (k > 0.96 ? 1.25 : 1); P.push(x - ox, I.h(x, z) - I.dy - 0.03, z - oz, R() * TAU); Q.push(h, r2(0.75, 1.3), r2(-1, 1), r2(-1, 1)); }
    const g = new T.InstancedBufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute([-0.034, 0, 0, 0.034, 0, 0, -0.026, 0.5, 0, 0.026, 0.5, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
    g.setAttribute("aP", new T.InstancedBufferAttribute(new Float32Array(P), 4)); g.setAttribute("aQ", new T.InstancedBufferAttribute(new Float32Array(Q), 4)); g.instanceCount = P.length / 4; g.boundingSphere = new T.Sphere(V(I.x - ox, I.y, I.z - oz), I.r + 2);
    const m = new T.Mesh(g, parent.userData.gray ? mkGrass(parent.userData.gray) : gmat); m.userData.I = I; m.receiveShadow = true; parent.add(m); (W.grass ||= []).push(m); m.userData.n = g.instanceCount;
  }
  // ---- træer
  const trunk = { c: 0x8a5a34, r: 0.8 };
  function tree(I, x, z, s = 1, par = world, ox = 0, oz = 0, col = true) {
    const y = I.h(x, z) - I.dy, b = new Build(), g = new T.Group(); g.position.set(x - ox, y, z - oz); par.add(g); g.userData = { ...par.userData }; const plain = par.userData.plain || W.plain, l = r2(-0.3, 0.3);
    const tg = tube([[0, -0.3, 0], [0.12 * s, 0.7 * s, 0], [l * s, 1.6 * s, 0.1], [l * 1.5 * s, 2.5 * s, 0]], 0.25 * s, 18, 12), p = tg.attributes.position; for (let i = 0; i < p.count; i++) { const q = p.getY(i) / s, f = 1 + 1.1 * pow(clamp(1 - q / 0.7), 2) + 0.06 * sin(atan2(p.getZ(i), p.getX(i)) * 5); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); }
    tg.computeVertexNormals(); b.add(tg, trunk); b.add(tube([[l * s, 1.5 * s, 0], [0.9 * s, 2.3 * s, 0.2]], 0.1 * s, 8, 8), trunk); b.add(tube([[l * s, 1.4 * s, 0], [-0.9 * s, 2.2 * s, -0.2]], 0.1 * s, 8, 8), trunk); b.mesh(plain, g);
    const core = new Build(), bl = [[0, 3.1, 0, 1.25], [1.05, 2.6, 0.25, 0.85], [-1.1, 2.55, -0.1, 0.92], [0.2, 2.5, 1.0, 0.8], [-0.1, 2.6, -1.0, 0.8], [0.5, 3.75, 0.1, 0.75]];
    for (const [a, h, c, r] of bl) { core.add(sph(r * 0.86 * s, 12, 9), { c: 0x2f7614, r: 0.9 }, M(a * s, h * s, c * s, 0, 0, 0, 1, 0.86, 1)); blob(g, a * s, h * s, c * s, r * s, 150 * r * r * (col ? 1.7 : 0.7), (col ? 0.31 : 0.44) * sqrt(s)); }
    core.mesh(plain, g); const o = { g, x, z, y, s, I, kick: new Spring(0, 90, 5), top: 2.7 * s, apples: [] };
    if (col) { W.cols.push({ x, z, r: 0.42 * s, h: 5, I, hit: () => W.onTree?.(o) }); W.trees.push(o); for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.4, m = new T.Mesh(apple, plain); m.position.set(cos(a) * 1.35 * s, (2.05 + 0.4 * (i % 2)) * s, sin(a) * 1.35 * s); m.castShadow = true; g.add(m); o.apples.push(m); } }
    return o;
  }
  const apple = new Build().add(sph(0.2, 18, 14), { c: 0xf0202a, r: 0.18 }, M(0, 0, 0, 0, 0, 0, 1, 0.92, 1)).add(cyl(0.018, 0.14, 0.018, 6), trunk, M(0, 0.22, 0)).geo();
  // ---- vindmølle
  function mill(I, x, z, s, ry, par = world, ox = 0, oz = 0, near = true) {
    const y = I.h(x, z) - I.dy, g = new T.Group(); g.position.set(x - ox, y, z - oz); g.rotation.y = ry; g.scale.setScalar(s); par.add(g); const b = new Build(), plain = par.userData.plain || W.plain;
    b.add(cyl(1.65, 0.7, 1.8, 32, 0.08), { c: 0x9a978f, r: 0.85 }, M(0, 0.15, 0)); b.add(cyl(1.0, 3.6, 1.45, 32, 0.05), YE, M(0, 2.2, 0)); for (const [h, r] of [[0.62, 1.52], [2.2, 1.29], [3.9, 1.1]]) b.add(cyl(r, 0.24, r + 0.03, 32, 0.05), BL, M(0, h, 0));
    if (near) for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; b.add(sph(0.06, 10, 8), ST, M(cos(a) * 1.31, 2.2, sin(a) * 1.31)); b.add(sph(0.06, 10, 8), ST, M(cos(a) * 1.55, 0.62, sin(a) * 1.55)); }
    b.add(sph(1.12, 32, 18), { ...BL, m: 0.4 }, M(0, 4.05, 0, 0, 0, 0, 1, 0.85, 1)); b.add(cyl(0.16, 0.5, 0.2, 14), YE, M(0, 5.1, 0)); b.add(cyl(0.3, 1.0, 0.34, 24), DK, M(0, 4.2, 1.1, PI / 2));
    b.add(rbox(0.72, 1.15, 0.2, 0.08), { c: 0x8a4a24, r: 0.6, w: 0.3 }, M(0, 0.95, 1.36, -0.1)); b.add(cyl(0.36, 0.16, 0.36, 24), BL, M(0, 1.55, 1.34, PI / 2 - 0.1)); b.add(sph(0.06, 10, 8), ST, M(0.22, 0.95, 1.5));
    for (const a of [0.9, -0.9, 2.6]) { b.add(cyl(0.3, 0.12, 0.3, 24), BL, M(sin(a) * 1.16, 2.9, cos(a) * 1.16, PI / 2, 0, -a)); b.add(sph(0.22, 18, 12), { c: 0xffd566, k: 11.4 }, M(sin(a) * 1.18, 2.9, cos(a) * 1.18, 0, a, 0, 1, 1, 0.4)); }
    b.mesh(plain, g, near); const ro = new T.Group(); ro.position.set(0, 4.2, 1.68); g.add(ro); const q = new Build(); q.add(cyl(0.4, 0.3, 0.4, 28, 0.06), ST, M(0, 0, 0, PI / 2)); q.add(sph(0.2), RD, M(0, 0, 0.17));
    for (let i = 0; i < 4; i++) { const m = M(0, 0, 0, 0, 0, (i * PI) / 2 + 0.4); const sh = new T.Shape(); sh.moveTo(-0.16, 0.5); sh.lineTo(-0.62, 3.1); sh.lineTo(0.55, 3.3); sh.lineTo(0.2, 0.5); sh.closePath(); q.add(extr(sh, 0.06, 0.03, 2), RD, m); const st = new T.Shape(); st.moveTo(-0.06, 0.9); st.lineTo(-0.24, 2.85); st.lineTo(0.2, 2.95); st.lineTo(0.08, 0.9); st.closePath(); q.add(extr(st, 0.1, 0.015, 1), CR, m); q.add(cyl(0.05, 3.1, 0.07, 10), DK, m.clone().multiply(M(0, 1.6, -0.1))); if (near) for (const [a, h] of [[-0.45, 2.95], [0.4, 3.08], [-0.13, 0.75], [0.12, 0.75]]) q.add(sph(0.055, 10, 8), ST, m.clone().multiply(M(a, h, 0.07))); }
    q.mesh(plain, ro, near); const o = { g, ro, v: 0.7, x, z, y, s, I }; W.mills.push(o); if (near) W.cols.push({ x, z, r: 1.65 * s, h: 6 * s, I, hit: () => W.onMill?.(o) }); return o;
  }
  function boulders(I, list, par = world, ox = 0, oz = 0) { rockSet(list.map(([x, z, s]) => { W.cols.push({ x, z, r: s * 0.85, h: s * 1.2, I }); return M(x - ox, I.h(x, z) - I.dy + s * 0.25, z - oz, r2(-0.2, 0.2), R() * 6, 0, s, s * 0.75, s * 0.9); }), par, near, true); }
  const bush = (I, x, z, r, par = world, ox = 0, oz = 0) => { const y = I.h(x, z) - I.dy; new Build().add(sph(r * 0.84, 12, 9), { c: 0x2f7614, r: 0.9 }, M(x - ox, y + r * 0.4, z - oz)).mesh(plain, par); blob(par, x - ox, y + r * 0.4, z - oz, r, 150 * r * r + 60, 0.27, GR, 0.6); };
  function fence(I, a0, a1, par = world, ox = 0, oz = 0) { const b = new Build(), n = max(2, Math.round(((a1 - a0) * I.r) / 1.5)); let pr; for (let i = 0; i <= n; i++) { const t = lerp(a0, a1, i / n), e = I.edge(t) - 0.55, x = I.x + cos(t) * e, z = I.z + sin(t) * e, y = I.h(x, z) - I.dy; b.add(rbox(0.26, 0.95, 0.26, 0.06), YE, M(x - ox, y + 0.42, z - oz, 0, -t)); b.add(rbox(0.34, 0.2, 0.34, 0.06), BL, M(x - ox, y + 0.05, z - oz, 0, -t)); b.add(sph(0.05, 10, 8), ST, M(x - ox - cos(t) * 0.14, y + 0.68, z - oz - sin(t) * 0.14)); const p = V(x - ox, y + 0.68, z - oz); if (pr) { b.add(tube([pr, p], 0.07, 2, 10), YE); b.add(tube([pr.clone().setY(pr.y - 0.33), p.clone().setY(p.y - 0.33)], 0.05, 2, 10), BL); } pr = p; } b.mesh(plain, par); }
  // ---- svampe-trampoliner
  const mushG = new Build(); { const cap = sph(1, 32, 20), p = cap.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setY(i, p.getY(i) * 0.18); cap.computeVertexNormals(); mushG.add(cap, { c: 0xf0303c, r: 0.3 }, M(0, 0.5, 0, 0, 0, 0, 1, 0.55, 1)); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = i ? 0.35 + (i % 3) * 0.2 : 0; mushG.add(sph(0.13 + 0.05 * (i % 2), 14, 10), { c: 0xfff6e2, r: 0.4 }, M(cos(a) * q, 0.5 + 0.55 * sqrt(1 - q * q), sin(a) * q, 0, 0, 0, 1, 0.35, 1)); } mushG.add(cyl(0.34, 0.6, 0.42, 20, 0.05), CR, M(0, 0.22, 0)); }
  const mushGeo = mushG.geo();
  const shroom = (I, x, z, s, to) => { const m = new T.Mesh(mushGeo, plain); m.castShadow = m.receiveShadow = true; const y = I.h(x, z); m.position.set(x, y, z); m.scale.setScalar(s); world.add(m); const o = { m, x, z, s, y, sp: new Spring(1, 260, 9), to }; W.shrooms.push(o); W.discs.push({ x, z, r: s, top: () => y + s * 0.95 * o.sp.x, I, shroom: o }); return o; };
  // ---- podier (som i konceptet)
  const padG = new Build(); padG.add(cyl(1.32, 0.3, 1.36, 48, 0.05), YE, M(0, 0.36, 0)); padG.add(cyl(1.42, 0.32, 1.5, 48, 0.05), BL, M(0, 0.1, 0)); padG.add(cyl(1.14, 0.06, 1.14, 48, 0.02), { c: 0x8a6a58, r: 0.55, m: 0.2, w: 0.5 }, M(0, 0.5, 0)); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; padG.add(rbox(0.62, 0.17, 0.12, 0.05), { c: 0xffc23a, k: 12.2 }, M(sin(a) * 1.44, 0.1, cos(a) * 1.44, 0, a)); const q = a + TAU / 12; padG.add(rbox(0.6, 0.38, 0.14, 0.05), BL, M(sin(q) * 1.45, 0.12, cos(q) * 1.45, 0, q)); for (const e of [-0.2, 0.2]) padG.add(sph(0.045, 10, 8), ST, M(sin(q + e) * 1.53, 0.13, cos(q + e) * 1.53)); padG.add(sph(0.05, 10, 8), ST, M(sin(q) * 1.36, 0.36, cos(q) * 1.36)); }
  const padGeo = padG.geo(); W.pads = [["frog", -3.7, -1.6], ["bolt", 0, -2.6], ["eagle", 3.7, -1.6]].map(([f, x, z]) => { const m = new T.Mesh(padGeo, plain); m.castShadow = m.receiveShadow = true; m.position.set(x, 0.12, z); world.add(m); const o = { f, x, z, y: 0.65, m }; W.discs.push({ x, z, r: 1.4, top: () => 0.65, I: home, pad: o }); return o; });

  // Placering
  mill(home, -7.2, -5.6, 1.0, 0.5); mill(B, 9.6, -32.5, 1.15, -0.35); mill(C, -17.5, -43.5, 0.9, 0.7);
  const TR = [[home, 9.4, 4.2, 1.0], [home, -8.3, 3.6, 1.15], [B, -3.4, -33.6, 1.0], [B, 10.2, -24.2, 0.95], [C, -20.2, -46.6, 0.85], [C, -7, -45.5, 0.85]];
  for (const a of TR) tree(...a);
  boulders(home, [[6.4, 6.4, 0.8], [7.6, 5.6, 0.5], [-5.4, 7.8, 0.7], [-9.6, -1.4, 0.75]  ]); boulders(B, [[-3.6, -25.6, 0.7], [11.7, -28.2, 0.8], [6.2, -36, 0.7]]); boulders(C, [[-11.4, -57, 0.7], [-20.6, -50, 0.6]]);
  for (const [I, x, z, r] of [[home, -9.9, 1.4, 0.75], [home, -6.4, 8.4, 0.8], [home, 5.2, 8.6, 0.75], [B, 12, -30, 0.7], [B, -4.6, -31, 0.7], [B, 2, -36.6, 0.7], [C, -15, -41, 0.6], [C, -5.6, -51, 0.7], [C, -13, -57.4, 0.7]]) bush(I, x, z, r);
  fence(home, 0.15, 1.1); fence(home, 2.0, 3.0); fence(B, -0.75, 0.45); fence(C, -1.9, -0.9); fence(home, -0.95, -0.45);
  shroom(C, -15.2, -50.6, 1.15, "top"); shroom(C, -10.6, -46.8, 0.95); shroom(home, 5.4, 3.4, 1.0); shroom(B, 7.4, -23.4, 0.95); shroom(home, -4.8, 4.6, 0.7);
  W.cols.push({ x: top.x, z: top.z, r: 2.35, h: 4.4, I: C, tower: 1 });
  // vandpyt
  const pond = { x: 7.0, z: -28.4, r: 2.0, y: B.h(7, -28.4) + 0.06 }; W.pond = pond; W.discs.push({ x: pond.x, z: pond.z, r: 2.0, top: () => pond.y - 0.14, I: B, water: 1 });
  const wat = new T.Mesh(new T.CircleGeometry(2.05, 48).rotateX(-PI / 2), new T.MeshPhysicalMaterial({ color: 0x2cc4e6, roughness: 0.05, metalness: 0.25, transparent: true, opacity: 0.86 })); wat.position.set(pond.x, pond.y, pond.z); W.ripples = { value: Array.from({ length: 6 }, () => new T.Vector4(0, 0, -9, 0)) };
  wat.material.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uTime: U.time, uR: W.ripples }); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 wp;").replace("#include <begin_vertex>", "#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xyz;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 wp;uniform float uTime;uniform vec4 uR[6];").replace("#include <normal_fragment_maps>", `vec2 g=vec2(cos(wp.x*5.+uTime*2.),sin(wp.z*6.-uTime*1.7))*.05;float fo=0.;for(int i=0;i<6;i++){vec2 d=wp.xz-uR[i].xy;float l=length(d),a=uTime-uR[i].z,w=exp(-abs(l-a*1.8)*6.)*exp(-a*1.6)*step(0.,a);g+=normalize(d+.001)*w*sin((l-a*1.8)*14.)*.8;fo+=w;}normal=normalize(normal+(viewMatrix*vec4(g.x,0.,g.y,0.)).xyz);`).replace("#include <emissivemap_fragment>", "float ed=length(wp.xz-vec2(7.,-28.4));totalEmissiveRadiance+=vec3(.7,.95,1.)*(smoothstep(1.78,1.95,ed+.05*sin(uTime*2.+wp.x*4.))*.5+fo*.35);"); };
  wat.receiveShadow = true; world.add(wat); rockSet(Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * TAU; return M(pond.x + cos(a) * 2.1, pond.y - 0.02, pond.z + sin(a) * 2.1, 0, R() * 6, 0, r2(0.22, 0.34), 0.2, 0.28); }), world, farR, true);

  // ---- hval: levende ø med by på ryggen
  {
    const L = 21, nu = 90, nv = 48, pos = [], idx = [], ds = V();
    const prof = (u) => { const k = clamp((u + 1) / 2); return { ry: 6.1 * pow(sin(PI * pow(k, 0.72)), 0.62) * lerp(0.24, 1, smooth(0, 0.62, k)), rz: 7.2 * pow(sin(PI * pow(k, 0.72)), 0.6) * lerp(0.2, 1, smooth(0, 0.6, k)), cy: lerp(2.6, 0, smooth(0, 0.5, k)) }; };
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = lerp(-0.999, 0.999, i / nu), q = prof(u), a = (j / nv) * TAU; let y = sin(a) * q.ry, z = cos(a) * q.rz; const belly = smooth(-0.05, -0.35, sin(a)) * smooth(-0.35, 0.1, u); const gr = 1 + 0.022 * sin(a * 34) * belly; y *= gr; z *= gr; if (y > 0) y *= 0.8; pos.push(u * L, y + q.cy, z); if (i < nu && j < nv) { const A = i * (nv + 1) + j, B2 = A + nv + 1; idx.push(A, A + 1, B2, A + 1, B2 + 1, B2); } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const b = new Build(), blue = new T.Color(0x3f78b8), cream = new T.Color(0xf4e8cf), o = new T.Color();
    b.add(g, { r: 0.42, m: 0.12, w: 0.12, col: (v) => { const k = v.x / L, line = -1.0 - 1.6 * smooth(0.35, 0.95, k) + 3.4 * smooth(-0.2, -0.95, k); const s = smooth(0.12, -0.12, v.y - line); const seam = smooth(0.35, 0.0, abs(((v.x + 40) % 5.2) - 2.6)) * 0.2; o.copy(blue).multiplyScalar(1 - seam).lerp(cream, s); return o; } });
    const fl = new T.Shape(); fl.moveTo(0, 0.8); fl.bezierCurveTo(-3, 1.5, -5.5, 5.5, -8, 8.2); fl.bezierCurveTo(-7.2, 4, -6, 2, -5.4, 0); fl.bezierCurveTo(-6, -2, -7.2, -4, -8, -8.2); fl.bezierCurveTo(-5.5, -5.5, -3, -1.5, 0, -0.8); fl.closePath(); b.add(extr(fl, 0.5, 0.35, 4, 24), { c: 0x3f78b8, r: 0.42, m: 0.12, w: 0.3 }, M(-L + 2.4, 2.9, 0, PI / 2)); for (const s of [-1, 1]) { b.add(new T.TorusGeometry(0.9, 0.16, 12, 32), { c: 0xffc24a, k: 12.5 }, M(-L - 1.6, 3.6, s * 2.7, PI / 2)); }
    const wm = uber({ bend: true }), bodyM = b.mesh(wm, whale); bodyM.castShadow = false; W.whaleBody = bodyM;
    W.fins = [-1, 1].map((s) => { const p = new T.Group(); p.position.set(9, -2.4, s * 5.9); whale.add(p); const sh = new T.Shape(); sh.moveTo(1.6, 0); sh.bezierCurveTo(2, 4, -1, 7.5, -4.6, 8.6); sh.bezierCurveTo(-4.4, 5, -2.6, 2, -1.8, 0); sh.closePath(); const q = new Build(); q.add(extr(sh, 0.45, 0.3, 4, 20), { c: 0x4a86c6, r: 0.42, m: 0.12, w: 0.3 }, M(0, 0, 0, s * PI / 2)); for (const [x, z, r] of [[-0.3, 2.4, 0.75], [-2.1, 5.2, 0.5]]) { q.add(new T.TorusGeometry(r, 0.13, 12, 32), { c: 0xffc24a, k: 12.5 }, M(x, 0.52, s * z, PI / 2)); q.add(new T.TorusGeometry(r, 0.13, 12, 32), { c: 0xffc24a, k: 12.5 }, M(x, -0.52, s * z, PI / 2)); } q.mesh(plain, p, false); return { p, s }; });
    const e = new Build(); for (const s of [-1, 1]) { const m = M(14.6, 0.5, s * 5.05, 0, s * 0.62 + (s < 0 ? PI : 0), 0); e.add(sph(1.25, 32, 20), { c: 0x2a4f80, r: 0.4 }, m.clone().multiply(M(0, 0, 0.0, 0, 0, 0, 1, 1, 0.45))); e.add(sph(1.05, 32, 20), { c: 0x05080e, r: 0.1 }, m.clone().multiply(M(0, 0, 0.17, 0, 0, 0, 1, 1, 0.45))); const arc = new T.TorusGeometry(0.55, 0.15, 12, 24, PI); e.add(arc, { c: 0x35eeff, k: 12.6 }, m.clone().multiply(M(0, -0.2, 0.62))); e.add(tube([[15.4, -2.6, s * 4.9], [18, -2.5, s * 3.3], [20.2, -1.6, s * 1.3]], 0.13, 24, 8), { c: 0x2a4f80, r: 0.6 }); }
    e.mesh(plain, whale, false); const ox = back.x, oz = back.z; whale.position.set(ox, 0, oz); const Wg = new T.Group(); whale.add(Wg);
    // Hvalkroppens nulpunkt ligger under øen på ryggen
    { const Wb = new T.Group(); for (const c of [...whale.children]) if (c !== Wg) Wb.add(c); Wb.position.y = back.y - 6.0; Wb.scale.setScalar(1.32); for (const f of W.fins) f.p.scale.setScalar(0.78); Wb.rotation.y = PI; whale.add(Wb); } body(back, Wg, ox, oz, { layers: 2, squash: 0.62 }); W.wg = Wg; tree(back, 3.6, -73.6, 0.85, Wg, ox, oz); tree(back, 13.2, -72.6, 0.75, Wg, ox, oz); mill(back, 8.2, -75.2, 0.95, 0, Wg, ox, oz);
    const hs = new Build(); for (const [x, z, s, c] of [[4.4, -76, 0.8, 0xf0533a], [12, -75.4, 0.9, 0xffb21a]]) { const m = M(x - ox, back.h(x, z), z - oz, 0, 0, 0, s); W.cols.push({ x, z, r: s, h: 3, I: back }); hs.add(cyl(0.85, 1.5, 0.95, 28, 0.08), CR, m.clone().multiply(M(0, 0.7, 0))); hs.add(sph(1.05, 28, 16), { c, r: 0.35, w: 0.3 }, m.clone().multiply(M(0, 1.42, 0, 0, 0, 0, 1, 0.75, 1))); hs.add(rbox(0.5, 0.85, 0.2, 0.08), { c: 0x8a4a24, r: 0.6 }, m.clone().multiply(M(0, 0.45, 0.88))); hs.add(sph(0.16), { c: 0xffd566, k: 11.6 }, m.clone().multiply(M(0.48, 1.0, 0.78))); hs.add(cyl(0.05, 0.8, 0.05, 8), DK, m.clone().multiply(M(0, 2.5, 0))); hs.add(rbox(0.5, 0.26, 0.04, 0.015), RD, m.clone().multiply(M(0.26, 2.75, 0))); } hs.mesh(plain, Wg);
    boulders(back, [[2.6, -69.4, 0.55]], Wg, ox, oz); bush(back, 14, -69.4, 0.7, Wg, ox, oz); fence(back, 0.5, 1.15, Wg, ox, oz); fence(back, 1.9, 2.5, Wg, ox, oz);
  }
  // ---- fjerne øer
  const FAR = [[58, 2, -52, 7], [52, 9, -76, 9], [-32, 14, -88, 7], [-58, 12, -4, 7], [50, 5, 8, 7], [46, 14, 44, 6], [-52, 10, 26, 6], [36, 20, -112, 10], [-8, 18, -122, 9]];
  const falls = []; FAR.forEach(([x, y, z, r], i) => { const I = new Island(x, y, z, r, { hill: 0.5, far: 1 }), g = new T.Group(); W.islands.push(I); (W.far ||= []).push(I); world.add(g); body(I, g, 0, 0, { far: 1, layers: 4 }); if (i % 2 === 0 || r > 7) mill(I, x + r * 0.2, z - r * 0.15, r * 0.13, r2(-0.4, 0.4), g, 0, 0, false); tree(I, x - r * 0.5, z + r * 0.1, r * 0.16, g, 0, 0, false); tree(I, x + r * 0.55, z + r * 0.25, r * 0.13, g, 0, 0, false); if (i !== 5 && i !== 6) falls.push([I, r2(1.1, 2.0), r * 0.22]); });
  falls.push([home, -0.55, 1.1], [B, 0.62, 1.3], [C, 2.55, 1.2], [W.K, 0.4, 1.1], [W.L, 2.4, 1.2], [W.M, 0.7, 1.2], [W.F, 2.2, 1.2], [W.O, 0.8, 1.1], [W.D, 1.1, 1.6]);
  const fm = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: U.time, ni: U.night }, vertexShader: "varying vec2 u;varying float d;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);d=-m.z;gl_Position=projectionMatrix*m;}", fragmentShader: `varying vec2 u;varying float d;uniform float t,ni;${NOISE}void main(){float v=1.-u.y;float n=n3(vec3(u.x*9.,u.y*5.+t*2.2,1.)),m=n3(vec3(u.x*26.,u.y*9.+t*3.4,4.));float s=n*.6+m*.4;vec3 c=mix(vec3(.2,.66,.98),vec3(1.15,1.2,1.2),smoothstep(.35,.7,s+v*.25));float e=smoothstep(0.,.16+.1*m,min(u.x,1.-u.x));gl_FragColor=vec4(mix(c,vec3(.7,.9,1.05),1.-exp(-d*d*.00012))*mix(vec3(1.),vec3(.2,.27,.6),ni),e*smoothstep(1.,.45,v)*(.72+.3*s));}` });
  const mist = [];
  for (const [I, t, w] of falls) { const p = [], uv = [], ix = [], H = I.r * 1.7, ux = -sin(t), uz = cos(t); for (let i = 0; i <= 24; i++) for (let j = 0; j <= 8; j++) { const q = i / 24, out = I.edge(t) - 1.2 + min(1, q * 9) * 1.5 + sqrt(q) * 1.1, s = (j / 8 - 0.5) * w * (1 + q * 0.7); p.push(I.x + cos(t) * out + ux * s, I.y + 0.12 - max(0, q - 0.06) * H - (q < 0.06 ? q * 2 : 0.12), I.z + sin(t) * out + uz * s); uv.push(j / 8, 1 - q); if (i < 24 && j < 8) { const a = i * 9 + j; ix.push(a, a + 1, a + 9, a + 1, a + 10, a + 9); } } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const m = new T.Mesh(g, fm); m.renderOrder = 6; world.add(m); }

  // ---- kran med platform mellem de første øer
  {
    const g = new T.Group(); world.add(g); const b = new Build(), x = -4.4, z = -10.6, y = 0; W.cols.push({ x, z, r: 1.15, h: 9, I: home });
    b.add(rbox(2.4, 0.9, 2.4, 0.16), { c: 0x9a978f, r: 0.85 }, M(x, y + 0.25, z)); b.add(rbox(1.5, 1.7, 1.5, 0.16), YE, M(x, y + 1.45, z)); for (const s of [-1, 1]) for (const h of [1.0, 1.9]) { b.add(cyl(0.17, 0.12, 0.17, 20), ST, M(x + s * 0.42, y + h, z + 0.78, PI / 2)); }
    for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(rbox(0.24, 6.2, 0.24, 0.04), BL, M(x + a * 0.48, y + 5, z + c * 0.48)); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { b.add(rbox(0.14, 1.55, 0.12, 0.03), BL, M(x, y + 3 + i * 1.1, z + s * 0.48, 0, 0, i % 2 ? 0.75 : -0.75)); b.add(rbox(0.12, 1.55, 0.14, 0.03), BL, M(x + s * 0.48, y + 3 + i * 1.1, z, i % 2 ? 0.75 : -0.75)); }
    b.add(rbox(1.6, 1.1, 1.6, 0.16), YE, M(x, y + 8.3, z)); const A = V(x, y + 8.4, z), E = V(2.6, y + 9.0, -15.4), D = E.clone().sub(A), len = D.length(), am = new T.Matrix4().lookAt(E, A, V(0, 1, 0)).setPosition(A.clone().add(E).multiplyScalar(0.5));
    for (const [a, c] of [[-0.4, -0.35], [0.4, -0.35], [-0.4, 0.35], [0.4, 0.35]]) b.add(rbox(0.16, 0.16, len, 0.04), YE, am.clone().multiply(M(a, c, 0))); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) b.add(rbox(0.09, 1.05, 0.09, 0.03), BL, am.clone().multiply(M(s * 0.4, 0, (i / 7 - 0.5) * (len - 0.8), i % 2 ? 0.75 : -0.75)));
    b.add(rbox(1.3, 1.1, 1.3, 0.16), YE, am.clone().multiply(M(0, 0, len / 2))); b.add(cyl(0.42, 1.5, 0.42, 28), DK, am.clone().multiply(M(0, -0.45, len / 2, 0, 0, PI / 2))); b.mesh(plain, g);
    const p = new T.Group(); world.add(p); const q = new Build(), hz = (v) => ((v.x + v.y + v.z + 60) % 0.62 < 0.31 ? 0xffb300 : 0x23262e); q.add(rbox(4.2, 0.3, 6.0, 0.06), DK, M(0, -0.2, 0)); q.add(rbox(3.7, 0.1, 5.5, 0.03), { c: 0x5a6577, r: 0.5, m: 0.6, w: 0.5 }, M(0, -0.05, 0)); for (const s of [-1, 1]) { const e = new T.BoxGeometry(4.24, 0.24, 0.12, 90, 1, 1), f = new T.BoxGeometry(0.12, 0.24, 6.04, 1, 1, 120); q.add(e, { r: 0.4, w: 0.0, col: hz }, M(0, -0.16, s * 2.99)); q.add(f, { r: 0.4, col: hz }, M(s * 2.09, -0.16, 0)); for (const c of [-1, 1]) { q.add(rbox(0.62, 0.5, 0.62, 0.1), YE, M(s * 1.95, -0.12, c * 2.8)); q.add(new T.TorusGeometry(0.15, 0.05, 10, 20), ST, M(s * 1.95, 0.27, c * 2.8)); q.add(cyl(0.1, 0.06, 0.1, 16), ST, M(s * 1.95, -0.12, c * 3.12, PI / 2)); } } for (let i = 0; i < 3; i++) { const s = new T.Shape(); s.moveTo(-0.8, 0); s.lineTo(0, 0.5); s.lineTo(0.8, 0); s.lineTo(0.8, 0.28); s.lineTo(0, 0.78); s.lineTo(-0.8, 0.28); s.closePath(); q.add(extr(s, 0.02, 0, 1), { c: 0x47f3ff, k: 12.2 }, M(0, 0.012, 0.9 - i * 0.95, -PI / 2)); } q.mesh(plain, p);
    const rg = cyl(0.045, 1, 0.045, 8), ropes = [0, 1, 2, 3].map(() => { const m = new T.Mesh(new Build().add(rg, DK).geo(), plain); m.castShadow = true; world.add(m); return m; });
    const P = (W.plat = { g: p, pos: V(6.5, 5.2, -17.5), from: V(6.5, 5.2, -17.5), to: V(2, 0.75, -15.1), k: 0, on: 0, tip: E, ry: -0.65, sway: new Spring(0, 14, 1.6) });
    W.tick.push((t, dt) => { if (P.on) P.k = min(1, P.k + dt / 1.6); const e = P.k * P.k * (3 - 2 * P.k); if (P.k >= 1 && !P.done) { P.done = 1; W.onDock?.(); } p.position.lerpVectors(P.from, P.to, e); p.position.y += (1 - e) * sin(t * 0.9) * 0.25; p.rotation.set((1 - e) * sin(t * 1.1) * 0.05, lerp(P.ry, 0, e), (1 - e) * sin(t * 0.8) * 0.06); p.updateMatrix(); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, c], i) => { const q2 = V(a * 1.95, 0.35, c * 2.8).applyMatrix4(p.matrix), k = P.tip.clone().add(V(a * 0.5, -0.4, 0)), d = k.clone().sub(q2); P.up = P.done ? min(1, (P.up || 0) + dt * 0.35) : 0; const full = d.length(), l = full * (1 - P.up), ls = max(l, 0.001); q2.addScaledVector(d, P.up); d.multiplyScalar(1 - P.up || 1e-4); ropes[i].visible = P.up < 1; ropes[i].position.copy(q2).addScaledVector(d, 0.5); ropes[i].scale.set(1, ls, 1); ropes[i].quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }); });
  }
  // ---- svævekran med krog
  {
    const g = new T.Group(); g.position.set(-4.6, 11.6, -38.2); world.add(g); const b = new Build(); b.add(rbox(1.5, 0.9, 1.5, 0.18), BL); b.add(rbox(3.6, 0.34, 0.5, 0.08), YE, M(0, 0.2, 0)); b.add(rbox(0.5, 0.34, 3.2, 0.08), YE, M(0, 0.2, 0)); b.add(sph(0.26), { c: 0x35eeff, k: 12 }, M(0, 0.05, 0.75)); b.add(rbox(0.8, 0.7, 0.8, 0.14), YE, M(0, -0.8, 0)); b.add(cyl(0.12, 1.2, 0.12, 14), DK, M(0, -1.7, 0)); b.add(new T.TorusGeometry(0.42, 0.12, 14, 32, PI * 1.6), ST, M(0, -2.7, 0, 0, 0, PI * 0.72)); b.add(sph(0.2), ST, M(0, -2.25, 0)); const rot = []; for (const [x, z] of [[-1.9, 0], [1.9, 0], [0, -1.7], [0, 1.7]]) { b.add(new T.TorusGeometry(0.72, 0.13, 12, 36), YE, M(x, 0.35, z, PI / 2)); b.add(cyl(0.18, 0.3, 0.14, 16), DK, M(x, 0.3, z)); b.add(sph(0.13), { c: 0x54c8ff, k: 14 }, M(x, 0.1, z)); const r = new T.Mesh(new Build().add(rbox(1.2, 0.04, 0.16, 0.018), CR).geo(), plain); r.position.set(x, 0.44, z); g.add(r); rot.push(r); } b.mesh(plain, g); W.drone = { g, hook: V() }; W.tick.push((t) => { g.position.y = 11.6 + sin(t * 1.3) * 0.25; g.rotation.set(sin(t) * 0.05, 0.4 + sin(t * 0.4) * 0.2, cos(t * 1.2) * 0.05); rot.forEach((r) => (r.rotation.y = t * 30)); W.drone.hook.set(0, -2.95, 0).applyEuler(g.rotation).add(g.position); });
  }
  buildExtra(W, { scene, world, R, r2, plain, body, tree, bush, boulders, fence, shroom, mill, rockSet, farR, midR, M, blob, leaf, grass, pow }); buildMore(W, { scene, world, R, r2, plain, body, tree, bush, boulders, shroom, grass, rockM }); buildSpace(W, { scene, plain }, Moon); W.group = world;
  // ---- blomster springer ud, når man løber forbi
  {
    const cols = [[0xffffff, 0xffc21a], [0xff5a8a, 0xffe066], [0xffd21e, 0xf07a12], [0xb070ff, 0xffe066], [0xff4a3a, 0xffd21e]], sets = cols.map(() => []);
    for (const [I, n] of [[home, 190], [B, 130], [C, 110], [back, 60], [W.K, 45], [W.L, 230], [W.H, 40], [W.O, 70], [W.F, 60], [W.J, 25], [W.D, 70]]) for (let i = 0; i < n; i++) { const t = R() * TAU, e = I.edge(t) * sqrt(R()) * 0.94, x = I.x + cos(t) * e, z = I.z + sin(t) * e; if (W.keep(x, z)) continue; const k = floor(abs(sin(x * 0.4) * cos(z * 0.5)) * 9 + R() * 1.5) % 5; const f = { x, z, y: I.h(x, z) - I.dy, I, s: r2(0.85, 1.35), ry: R() * 6, open: 0, sp: new Spring(0.0, 150, 8), t: 0 }; sets[k].push(f); W.flowers.push(f); }
    cols.forEach(([c, mid], k) => { const b = new Build(); b.add(tube([[0, 0, 0], [0.03, 0.2, 0], [0, 0.4, 0.02]], 0.017, 6, 5), { c: 0x3f8f1a, r: 0.8 }); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; b.add(sph(0.1, 10, 7), { c, r: 0.5 }, M(cos(a) * 0.125, 0.42, sin(a) * 0.125, 0, -a, 0.22, 1, 0.26, 0.56)); } b.add(sph(0.068, 12, 8), { c: mid, r: 0.6 }, M(0, 0.435, 0, 0, 0, 0, 1, 0.7, 1)); const g = b.geo(), m = new T.InstancedMesh(g, plain, sets[k].length); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; scene.add(m); sets[k].forEach((f, i) => { f.m = m; f.i = i; }); });
    const o = new T.Object3D(); W.setFlower = (f, t) => { const s = f.s * (0.42 + 0.95 * f.sp.x); o.position.set(f.x, f.y + f.I.dy, f.z); o.rotation.set(0.12 * sin(t * 2 + f.x), f.ry + (1 - f.sp.x) * 1.5, 0.12 * cos(t * 1.8 + f.z)); o.scale.set(s, s * (0.7 + 0.3 * f.sp.x), s); o.updateMatrix(); f.m.setMatrixAt(f.i, o.matrix); f.m.instanceMatrix.needsUpdate = true; };
    W.flowers.forEach((f) => W.setFlower(f, 0));
  }
  W.gust ||= { value: 0 }; bakeLeaves(); grass(home, world, 0, 0, 78); grass(B, world, 0, 0, 70); grass(C, world, 0, 0, 66); grass(top, world, 0, 0, 70); grass(back, W.wg, back.x, back.z, 52); for (const f of W.late) f();
  W.update = (t, dt) => {
    back.dy = sin(t * 0.5) * 0.35; whale.position.y = back.dy; for (const f of W.fins) f.p.rotation.x = f.s * (0.22 + 0.3 * sin(t * 0.9)); for (const f of W.tick) f(t, dt);
    for (const m of W.mills) { m.v = lerp(m.v, 0.7, 1 - Math.exp(-dt * 0.5)); m.ro.rotation.z -= m.v * dt; } W.gust.value = max(0, W.gust.value - dt * 0.45); for (const o of W.trees) { const k = o.kick.step(0, dt); o.g.rotation.set(k * 0.5, 0, k); }
    for (const s of W.shrooms) { const k = s.sp.step(1, dt); s.m.scale.set(s.s * (2 - k) ** 0.5, s.s * k, s.s * (2 - k) ** 0.5); } for (const f of W.flowers) if (f.open && (f.t += dt) < 4) { f.sp.step(1, dt); W.setFlower(f, t); } else if (f.I === back) W.setFlower(f, t);
  };
  return W;
}
const { floor, pow } = Math;
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
const mergeV = (g) => mergeVertices(g, 1e-3);

// ---- optrækkelig and
let DG;
export class Duck {
  constructor(scene, i) {
    if (!DG) {
      const OR = { c: 0xffa21c, r: 0.3, m: 0.05, w: 0.5 }, a = new Build(); a.add(sph(0.44, 32, 22), OR, M(0, 0.4, 0, 0, 0, 0, 0.92, 0.82, 1.1)); a.add(sph(0.37, 28, 18), CR, M(0, 0.34, 0.12, 0, 0, 0, 0.88, 0.8, 1.02)); a.add(new T.ConeGeometry(0.2, 0.42, 16), OR, M(0, 0.55, -0.52, -0.95, 0, 0, 1.2, 1, 0.5)); for (const s of [-1, 1]) { a.add(sph(0.13, 16, 10), { c: 0xff6a1a, r: 0.4 }, M(s * 0.18, 0.05, 0.14, 0, 0, 0, 1, 0.4, 1.5)); a.add(sph(0.035, 10, 8), ST, M(s * 0.25, 0.42, 0.42)); }
      const h = new Build(); h.add(sph(0.36, 32, 22), OR); h.add(sph(0.2, 24, 14), { c: 0xff6a1a, r: 0.3 }, M(0, -0.06, 0.36, 0.1, 0, 0, 1.05, 0.34, 1.05)); for (const s of [-1, 1]) { h.add(sph(0.125, 20, 14), { c: 0x07090d, r: 0.08 }, M(s * 0.17, 0.08, 0.26, 0, s * 0.45, 0, 1, 1.15, 0.6)); h.add(sph(0.042, 12, 8), { c: 0xffffff, k: 11.3 }, M(s * 0.155, 0.13, 0.335)); h.add(sph(0.06, 12, 8), { c: 0xff7a5a, r: 0.6 }, M(s * 0.27, -0.06, 0.21, 0, 0, 0, 1, 0.6, 0.5)); } h.add(cyl(0.03, 0.2, 0.04, 10), DK, M(0, 0.42, 0));
      const jaw = new Build().add(sph(0.18, 20, 12), { c: 0xe8541a, r: 0.35 }, M(0, 0, 0.16, 0, 0, 0, 0.95, 0.26, 1)).add(sph(0.12, 16, 10), { c: 0xe8303a, r: 0.4 }, M(0, 0.03, 0.18, 0, 0, 0, 0.9, 0.24, 1)); const prop = new Build().add(sph(0.06, 12, 8), RD); for (const s of [-1, 1]) prop.add(sph(0.26, 16, 8), RD, M(s * 0.27, 0.02, 0, s * 0.25, 0, 0, 1, 0.1, 0.32));
      const wing = new Build(); for (let k = 0; k < 4; k++) wing.add(sph(0.24, 14, 8), k % 2 ? CR : OR, M(0.24, -0.02 * k, -0.1 * k, 0, k * 0.28, 0, 1.15, 0.13, 0.36)); const key = new Build().add(cyl(0.035, 0.22, 0.035, 10), ST, M(0, 0, -0.1, PI / 2)); for (const s of [-1, 1]) key.add(new T.TorusGeometry(0.1, 0.035, 10, 20), { c: 0xffc83a, r: 0.25, m: 0.8 }, M(s * 0.11, 0, -0.22)); DG = { a: a.geo(), h: h.geo(), jaw: jaw.geo(), prop: prop.geo(), wing: wing.geo(), key: key.geo(), mat: uber() };
    }
    const mk = (g, p) => { const m = new T.Mesh(g, DG.mat); m.castShadow = m.receiveShadow = true; p.add(m); return m; }; this.g = new T.Group(); scene.add(this.g); this.b = new T.Group(); this.g.add(this.b); mk(DG.a, this.b); this.h = new T.Group(); this.h.position.set(0, 0.92, 0.16); this.b.add(this.h); mk(DG.h, this.h); this.jaw = mk(DG.jaw, this.h); this.jaw.position.set(0, -0.12, 0.24); this.prop = mk(DG.prop, this.h); this.prop.position.y = 0.53; this.key = mk(DG.key, this.b); this.key.position.set(0, 0.5, -0.52); this.w = [-1, 1].map((s) => { const p = new T.Group(); p.position.set(s * 0.36, 0.52, 0); p.scale.x = s; mk(DG.wing, p); this.b.add(p); return { p, s }; });
    this.i = i; this.pos = this.g.position; this.v = V(); this.yaw = 0; this.sq = new Spring(1, 230, 11); this.quack = 0; this.fly = 0; this.t0 = i * 2;
  }
  update(t, dt) {
    t += this.t0; const f = this.fly, q = (this.quack = max(0, this.quack - dt * 2.4)), s = this.sq.step(1, dt); this.g.rotation.y = this.yaw; this.b.scale.set(1 / sqrt(s), s, 1 / sqrt(s)); this.prop.rotation.y += dt * lerp(2, 38, f); this.key.rotation.z = t * 2; this.b.rotation.set(f * 0.22, 0, sin(t * 3) * 0.06 + (1 - f) * sin(t * 7) * 0.05); this.b.position.y = (1 - f) * abs(sin(t * 3.5)) * 0.1; this.h.rotation.set(-f * 0.15 - q * 0.45, 0.3 * sin(t * 0.9), 0.12 * sin(t * 1.7)); this.jaw.rotation.x = 0.12 + abs(sin(q * 14)) * 0.55 * (q > 0 ? 1 : 0) + 0.1 * abs(sin(t * 3)); this.w.forEach(({ p, s }) => (p.rotation.z = s * (lerp(-1.1, 0, f) + (f ? 0.75 * sin(t * 18) : 0.12 * sin(t * 4)) + q * 0.9 * sin(t * 30)))); this.w.forEach(({ p, s }) => (p.rotation.y = s * 0.25));
  }
}
// ---- guldtandhjul
export function gearGeo() { const s = new T.Shape(), n = 9; for (let i = 0; i < n * 4; i++) { const a = (i / (n * 4)) * TAU, r = i % 4 === 1 || i % 4 === 2 ? 0.34 : 0.25; i ? s.lineTo(cos(a) * r, sin(a) * r) : s.moveTo(cos(a) * r, sin(a) * r); } s.closePath(); const h = new T.Path(); h.absarc(0, 0, 0.12, 0, TAU, true); s.holes.push(h); return new Build().add(extr(s, 0.07, 0.025, 2), { c: 0xffb81c, r: 0.2, m: 0.85, k: 10.4 }).geo(); }
