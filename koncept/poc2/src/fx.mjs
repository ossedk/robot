import { T, U, V, NOISE, PI, TAU, sin, cos, sqrt, max, min } from "./core.mjs";
// typer: 0 støv, 1 stjerne, 2 blad, 3 konfetti, 4 hjerte, 5 dråbe, 6 ring, 7 node
export class FX {
  constructor(scene) {
    const N = (this.N = 900), g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute("position", q.attributes.position); g.setAttribute("uv", q.attributes.uv);
    this.A = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); this.B = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); this.C = new T.InstancedBufferAttribute(new Float32Array(N * 2), 2); g.setAttribute("a", this.A); g.setAttribute("b", this.B); g.setAttribute("c", this.C);
    this.p = Array.from({ length: N }, () => ({ life: 0 })); this.i = 0;
    const m = new T.Mesh(g, new T.ShaderMaterial({
      transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ni: U.night },
      vertexShader: "attribute vec4 a,b;attribute vec2 c;varying vec2 u;varying vec4 k;varying float ty;void main(){u=uv*2.-1.;k=b;ty=c.y;vec4 m=viewMatrix*vec4(a.xyz,1.);float s=sin(c.x),q=cos(c.x);vec2 p=position.xy;if(ty>1.5&&ty<3.5)p.y*=cos(c.x*2.3);m.xy+=mat2(q,s,-s,q)*p*a.w;gl_Position=projectionMatrix*m;}",
      fragmentShader: `varying vec2 u;varying vec4 k;varying float ty;uniform float ni;void main(){float l=length(u),a=0.;vec3 c=k.rgb;
if(ty<.5){a=smoothstep(1.,.35,l)*.75;c*=.86+.22*u.y;}
else if(ty<1.5){float n=atan(u.x,u.y),r=.52+.3*cos(n*5.);a=smoothstep(r+.05,r-.05,l);c=mix(c,vec3(1.6),smoothstep(.4,0.,l));}
else if(ty<2.5){float d=length(u*vec2(1.9,1.))-.9;a=smoothstep(.05,-.05,d);c*=1.+.3*u.x;}
else if(ty<3.5){a=step(abs(u.x),.8)*step(abs(u.y),.5);}
else if(ty<4.5){vec2 p=u*1.15;p.y+=.1;p.x=abs(p.x);p.y+=.42;p*=.92;float d;if(p.y+p.x>1.)d=length(p-vec2(.25,.75))-.3536;else{vec2 e=p-vec2(0.,1.),h=p-.5*max(p.x+p.y,0.);d=sqrt(min(dot(e,e),dot(h,h)))*sign(p.x-p.y);}a=smoothstep(.04,-.04,d);c+=smoothstep(.3,0.,length(p-vec2(.3,.8)))*.6;}
else if(ty<5.5){a=smoothstep(1.,.75,l);c=mix(c,vec3(1.3),smoothstep(.5,.1,length(u-vec2(-.3,.35))));}
else if(ty<6.5){a=smoothstep(.12,0.,abs(l-.84))*.9;c*=2.;}
else{float d=min(length((u-vec2(-.25,-.5))*vec2(.8,1.))-.26,max(abs(u.x)-.06,abs(u.y-.1)-.62));d=min(d,max(abs(u.x-.22)-.26,abs(u.y-.58-(-.4)*(u.x))-.13));a=smoothstep(.04,-.04,d);}
if(ty<.5||ty>4.5&&ty<5.5||ty>1.5&&ty<3.5)c*=mix(vec3(1.),vec3(.42,.48,.8),ni);a*=k.a;if(a<.01)discard;gl_FragColor=vec4(c,a);}`,
    })); m.frustumCulled = false; m.renderOrder = 20; scene.add(m);
  }
  add(o) { const p = this.p[(this.i = (this.i + 1) % this.N)]; Object.assign(p, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0.3, s1: 0, g: 0, d: 0, r: Math.random() * 6, vr: 0, t: 0, life: 1, max: 1, a: 1, col: [1, 1, 1] }, o); p.max = p.life; }
  burst(pos, n, f) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, o = f(i, Math.random, a); this.add({ x: pos.x + (o.ox || 0), y: pos.y + (o.oy || 0), z: pos.z + (o.oz || 0), ...o }); } }
  dust(p, n = 6, s = 1, col = [1.02, 0.98, 0.86]) { this.burst(p, n, (i, r, a) => { const v = (0.8 + r() * 1.6) * s; return { t: 0, vx: cos(a) * v, vz: sin(a) * v, vy: 0.4 + r() * 0.9, d: 3.2, s: 0.16 * s, s1: (0.45 + r() * 0.35) * s, life: 0.4 + r() * 0.35, col, a: 0.6, oy: 0.1 }; }); }
  stars(p, n = 12, col = [2.4, 1.6, 0.25]) { this.burst(p, n, (i, r, a) => { const v = 1.5 + r() * 3.5; return { t: 1, vx: cos(a) * v, vz: sin(a) * v, vy: 1.5 + r() * 4, g: 7, d: 1.2, s: 0.16 + r() * 0.24, s1: 0, life: 0.6 + r() * 0.6, vr: 5, col }; }); }
  confetti(p, n = 60, up = 9) { const C = [[1.4, 0.15, 0.2], [1.4, 0.85, 0.05], [0.1, 0.75, 1.4], [0.3, 1.1, 0.25], [1.2, 0.35, 1.2]]; this.burst(p, n, (i, r, a) => { const v = r() * 5; return { t: 3, vx: cos(a) * v, vz: sin(a) * v, vy: up * (0.5 + r() * 0.7), g: 8, d: 1.7, s: 0.17 + r() * 0.13, s1: 0.14, life: 2 + r() * 1.4, vr: 4 + r() * 6, col: C[i % 5] }; }); }
  hearts(p, n = 8) { this.burst(p, n, (i, r, a) => ({ t: 4, vx: cos(a) * 1.3, vz: sin(a) * 1.3, vy: 1.4 + r() * 1.8, d: 1, s: 0.05, s1: 0.32 + r() * 0.2, life: 1 + r() * 0.7, r: 0, vr: 0, col: [1.5, 0.22, 0.45] })); }
  leaves(p, n = 24, sp = 1.4) { this.burst(p, n, (i, r, a) => ({ t: 2, ox: cos(a) * r() * sp, oz: sin(a) * r() * sp, oy: (r() - 0.5) * sp, vx: cos(a) * 1.6, vz: sin(a) * 1.6, vy: 1 + r() * 2, g: 3.4, d: 1.8, s: 0.2 + r() * 0.14, s1: 0.18, life: 1.5 + r() * 1.2, vr: 3 + r() * 4, col: [0.35 + r() * 0.3, 0.75 + r() * 0.25, 0.1] })); }
  splash(p, n = 22, s = 1) { this.burst(p, n, (i, r, a) => { const v = (0.6 + r() * 2.2) * s; return { t: 5, vx: cos(a) * v, vz: sin(a) * v, vy: (2 + r() * 3.4) * s, g: 13, s: 0.1 + r() * 0.13, s1: 0.03, life: 0.5 + r() * 0.35, col: [0.5, 0.95, 1.25], a: 0.95 }; }); }
  ring(p, col = [0.2, 1, 1.2], s = 2.4) { this.add({ x: p.x, y: p.y, z: p.z, t: 6, s: 0.2, s1: s, life: 0.5, col, r: 0 }); }
  firework(p, col) { for (let i = 0; i < 46; i++) { const u = Math.random() * 2 - 1, a = Math.random() * TAU, q = sqrt(1 - u * u), v = 9 + Math.random() * 2; this.add({ x: p.x, y: p.y, z: p.z, t: 1, vx: cos(a) * q * v, vy: u * v, vz: sin(a) * q * v, g: 3, d: 1.5, s: 0.75, s1: 0.05, life: 1.2 + Math.random() * 0.6, vr: 3, col }); } }
  update(dt) {
    const { A, B, C } = this; let n = 0; for (const p of this.p) { if (p.life <= 0) continue; p.life -= dt; const e = Math.exp(-p.d * dt); p.vx *= e; p.vz *= e; p.vy = p.vy * e - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.vr * dt; const k = max(0, p.life / p.max); A.setXYZW(n, p.x, p.y, p.z, max(0, p.s1 + (p.s - p.s1) * k * k)); B.setXYZW(n, p.col[0], p.col[1], p.col[2], p.a * min(1, k * 3)); C.setXY(n, p.r, p.t); n++; }
    for (let i = n; i < (this.last || this.N); i++) A.setW(i, 0); this.last = n; A.needsUpdate = B.needsUpdate = C.needsUpdate = true;
  }
}
export class Beam {
  constructor(scene) {
    this.u = { a: { value: V() }, b: { value: V() }, c: { value: V() }, t: U.time, p: { value: 0 } }; const g = new T.CylinderGeometry(1, 1, 1, 12, 60, true);
    const mk = (r, tw, col) => { const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { ...this.u, r: { value: r }, tw: { value: tw }, col: { value: col } }, vertexShader: "uniform vec3 a,b,c;uniform float t,r,tw,p;varying float k,f;void main(){k=position.y+.5;float s=1.-k;vec3 q=a*s*s+b*2.*k*s+c*k*k;vec3 d=normalize(mix(b-a,c-b,k)+.0001),x=normalize(cross(d,vec3(.1,1.,.2))),y=cross(d,x);float an=k*22.-t*16.+tw;q+=(x*cos(an)+y*sin(an))*(tw>.01?.13:0.)*sin(k*3.14);float pr=1.+.9*pow(max(.5+.5*sin(k*26.-t*22.),0.),8.);vec3 n=x*position.x+y*position.z;q+=n*r*pr*p;f=clamp(abs((viewMatrix*vec4(n,0.)).z)/max(length(n),1e-4),0.,1.);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}", fragmentShader: "uniform vec3 col;uniform float p;varying float k,f;void main(){gl_FragColor=vec4(max(col*f*sqrt(max(f,0.))*p,0.),1.);}" })); m.frustumCulled = false; m.renderOrder = 15; scene.add(m); return m; };
    this.m = [mk(0.05, 0, V(1.6, 3.6, 4)), mk(0.17, 0, V(0.02, 0.75, 1.3)), mk(0.026, 0.02, V(0.2, 2.4, 3)), mk(0.026, 3.1, V(0.2, 1.6, 3.4))]; this.set(0);
  }
  set(p, a, c, sag = 0) { this.u.p.value = p; this.m.forEach((m) => (m.visible = p > 0.01)); if (a) { this.u.a.value.copy(a); this.u.c.value.copy(c); this.u.b.value.copy(a).add(c).multiplyScalar(0.5); this.u.b.value.y += sag; } }
}
