import * as T from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
export { T };
export const { PI, sin, cos, abs, min, max, hypot, atan2, sqrt, exp, floor, pow } = Math;
export const TAU = PI * 2;
export const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => ((x = clamp((x - a) / (b - a))), x * x * (3 - 2 * x));
export const damp = (a, b, k, dt) => lerp(a, b, 1 - exp(-k * dt));
export const angDiff = (a, b) => atan2(sin(b - a), cos(b - a));
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export function rng(s) {
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Fjeder: grundlaget for alt der skal føles levende
export class Spring {
  constructor(x = 0, k = 140, d = 14) { this.x = x; this.v = 0; this.k = k; this.d = d; }
  step(t, dt) { this.v += ((t - this.x) * this.k - this.v * this.d) * dt; return (this.x += this.v * dt); }
}
export const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(sx, sy, sz));

// Afrundet, let pustet kasse. taper = bund/top-forhold
export function rbox(w, h, d, r = 0.08, { bulge = 0, taper = 0, k = 4 } = {}) {
  const n = k * 2 + 4, g = new T.BoxGeometry(2, 2, 2, n, n, n);
  g.deleteAttribute("uv"); g.deleteAttribute("normal");
  const p = g.attributes.position, H = [w / 2, h / 2, d / 2];
  const map = (u, half) => {
    const i = Math.round(((u + 1) / 2) * n);
    const c = (j) => half - r + r * Math.tan((j / k) * PI / 4);
    if (i <= k) return -c(k - i);
    if (i >= n - k) return c(i - (n - k));
    return lerp(-(half - r), half - r, (i - k) / (n - 2 * k));
  };
  const v = V(), q = V();
  for (let i = 0; i < p.count; i++) {
    v.set(map(p.getX(i), H[0]), map(p.getY(i), H[1]), map(p.getZ(i), H[2]));
    q.set(clamp(v.x, r - H[0], H[0] - r), clamp(v.y, r - H[1], H[1] - r), clamp(v.z, r - H[2], H[2] - r));
    v.sub(q).normalize().multiplyScalar(r).add(q);
    if (bulge) {
      const a = 1 - (v.x / H[0]) ** 2, b = 1 - (v.y / H[1]) ** 2, c = 1 - (v.z / H[2]) ** 2;
      v.x *= 1 + bulge * b * c; v.y *= 1 + bulge * a * c; v.z *= 1 + bulge * a * b;
    }
    if (taper) { const t = 1 + taper * (v.y / H[1]); v.x *= t; v.z *= t; }
    p.setXYZ(i, v.x, v.y, v.z);
  }
  const m = mergeVertices(g, 1e-4);
  m.computeVertexNormals();
  return m;
}
export const cyl = (r, h, r2 = r, s = 24, bev = 0.02) => {
  bev = min(bev, h / 2.1, r / 2, r2 / 2 || 1);
  const pts = [[0, -h / 2], [r2 - bev, -h / 2], [r2 - bev * 0.3, -h / 2 + bev * 0.3], [r2, -h / 2 + bev], [r, h / 2 - bev], [r - bev * 0.3, h / 2 - bev * 0.3], [r - bev, h / 2], [0, h / 2]];
  const g = new T.LatheGeometry(pts.map((a) => new T.Vector2(max(0, a[0]), a[1])), s);
  return g;
};
export const sph = (r = 1, a = 28, b = 20) => new T.SphereGeometry(r, a, b);
export const extr = (shape, depth, bev = 0.03, seg = 3, cs = 16) => {
  const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: seg, curveSegments: cs });
  g.translate(0, 0, -depth / 2);
  return g;
};
export const tube = (pts, r, seg = 24, rad = 10) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : V(...p)))), seg, r, rad);
// Samler mange dele i et enkelt draw call; materialet læses pr. vertex
export class Build {
  constructor() { this.a = []; }
  add(geo, { c = 0xffffff, r = 0.4, m = 0, w = 0, k = 0, col } = {}, mat) {
    const g = geo.clone();
    if (mat) g.applyMatrix4(mat);
    g.deleteAttribute("uv");
    if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    g.clearGroups();
    const n = g.attributes.position.count, C = new Float32Array(n * 3), A = new Float32Array(n * 4), cc = new T.Color(c), v = V();
    for (let i = 0; i < n; i++) {
      if (col) { v.fromBufferAttribute(g.attributes.position, i); cc.set(col(v)); }
      C.set([cc.r, cc.g, cc.b], i * 3); A.set([r, m, w, k], i * 4);
    }
    g.setAttribute("color", new T.BufferAttribute(C, 3));
    g.setAttribute("aMat", new T.BufferAttribute(A, 4));
    this.a.push(g);
    return this;
  }
  geo() { return mergeGeometries(this.a); }
  mesh(mat, parent, cast = true) {
    const m = new T.Mesh(this.geo(), mat);
    m.castShadow = cast; m.receiveShadow = true;
    parent?.add(m);
    return m;
  }
}
export const NOISE = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1)),f.x),f.y),f.z);}
float fbm3(vec3 p){return n3(p)*.55+n3(p*2.1+3.)*.28+n3(p*4.3+7.)*.17;}
`;
export const U = { time: { value: 0 }, night: { value: 0 }, space: { value: 0 }, sun: { value: V(-0.56, 0.66, 0.42).normalize() } };
export const FORMS = {
  bolt: [0xffb300, 0x2a5c9c, 0xff6416, 0xffb300],
  frog: [0x67d272, 0x23a04c, 0x187a3a, 0xffb300],
  eagle: [0xe8212b, 0xc9141f, 0x7a4a1c, 0xffb300],
};
/* Fælles materiale. aMat = ruhed, metal, slid, kode
   kode 1-3: skiftbar lak · 10+: lys · 20: klippe · 21: græsbund */
export function uber({ rock, ground, bend, coat, side, moon } = {}) {
  const m = coat
    ? new T.MeshPhysicalMaterial({ vertexColors: true, clearcoat: 0.9, clearcoatRoughness: 0.12 })
    : new T.MeshStandardMaterial({ vertexColors: true });
  if (side) m.side = side; if (moon) m.fog = false;
  const u = (m.userData.u = {
    uTime: U.time, uNight: U.night, uSpace: U.space, uP: { value: FORMS.bolt.map((c) => new T.Color(c)) }, uQ: { value: FORMS.bolt.map((c) => new T.Color(c)) },
    uSweep: { value: 9 }, uFlash: { value: 0 }, uGray: { value: 0 },
  });
  const flags = (rock ? "#define ROCK\n" : "") + (ground ? "#define GROUND\n" : "") + (bend ? "#define BEND\n" : "") + (coat ? "#define COAT\n" : "") + (moon ? "#define MOON\n" : "");
  m.customProgramCacheKey = () => "uber" + flags;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = flags + s.vertexShader
      .replace("#include <common>", `#include <common>
attribute vec4 aMat;varying vec4 vMat;varying vec3 vObj,vON,vWN;varying float vWY;uniform float uTime;`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
vMat=aMat;vObj=position;vON=normal;vWN=normal;
#ifdef USE_INSTANCING
vObj=(instanceMatrix*vec4(position,1.)).xyz;vWN=mat3(instanceMatrix)*normal;
#endif
vWN=mat3(modelMatrix)*vWN;vWY=(modelMatrix*vec4(position,1.)).y;
#ifdef BEND
float bk=smoothstep(-3.,-22.,position.x);transformed.y+=sin(uTime*1.1+position.x*.14)*bk*2.6;
#endif`);
    s.fragmentShader = flags + s.fragmentShader
      .replace("#include <common>", `#include <common>
varying vec4 vMat;varying vec3 vObj,vON,vWN;varying float vWY;uniform float uTime,uSweep,uFlash,uGray,uNight,uSpace;uniform vec3 uP[4],uQ[4];float gR,gM;${NOISE}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
gR=vMat.x;gM=vMat.y;float code=vMat.w;
#ifdef COAT
if(code>.5&&code<4.5){int ix=int(code-.5);diffuseColor.rgb=vWY>uSweep?uQ[ix]:uP[ix];}
#endif
#ifdef ROCK
float rn=fbm3(vObj*.9),rf=fbm3(vObj*4.),crack=smoothstep(.035,.0,abs(n3(vObj*1.3+rf*.5)-.5));
diffuseColor.rgb*=.62+.62*rn+.25*rf;diffuseColor.rgb*=1.-.45*crack;
float mossy=smoothstep(.45,.75,normalize(vWN).y+(rf-.5)*.9);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.42,.05)*(.6+rf),mossy*vMat.z);gR=.88;
#elif defined(GROUND)
float gn=fbm3(vObj*.35),gf=fbm3(vObj*3.);diffuseColor.rgb*=.72+.4*gn+.3*gf;
#else
if(vMat.z>0.){vec3 an=abs(normalize(vON));float e=1.-max(an.x,max(an.y,an.z));
float nn=fbm3(vObj*9.),nf=n3(vObj*34.);
float chip=smoothstep(.0,.05,e*1.15*vMat.z+(nn-.5)*.75+(nf-.5)*.16-.33);
float scr=smoothstep(.8,.86,n3(vec3(vObj.x*5.+vObj.y*3.,vObj.y*46.-vObj.x*30.,vObj.z*6.)))*smoothstep(.52,.7,nn)*vMat.z;
diffuseColor.rgb*=.93+.14*nn;
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.21,.24),chip*.85);
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.25+.06,scr*.6);
gR=mix(gR+(nn-.5)*.18,.42,chip);gM=mix(gM,.8,chip);}
#endif
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.5,.2))*.75+.09),uGray);`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=clamp(gR,.05,1.);")
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor=gM;")
      .replace("#include <normal_fragment_maps>", `
#ifdef ROCK
{float bh=(rn*1.3+rf*.35-crack*.35)*.55;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),R1=cross(sy,normal),R2=cross(normal,sx);
float dt=dot(sx,R1);vec3 gr=sign(dt)*(dFdx(bh)*R1+dFdy(bh)*R2);normal=normalize(abs(dt)*normal-gr);}
#endif`)
      .replace("#include <emissivemap_fragment>", `
if(vMat.w>9.5&&vMat.w<19.5)totalEmissiveRadiance+=vColor*(vMat.w-10.)*(1.-uGray*.95);
if(vMat.w>29.5)totalEmissiveRadiance+=vColor*(vMat.w-30.)*(.06+uNight);
#ifdef MOON
totalEmissiveRadiance+=diffuseColor.rgb*mix(.34+.42*uNight,.05,uSpace);
#endif
#ifdef COAT
float sw=exp(-abs(vWY-uSweep)*16.);totalEmissiveRadiance+=vec3(.4,.95,1.)*sw*3.+vec3(1.)*uFlash;
#endif`);
  };
  return m;
}
