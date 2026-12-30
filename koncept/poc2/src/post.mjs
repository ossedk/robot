import { T, U, V } from "./core.mjs";
const VS = "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}";
export class Post {
  constructor(r) {
    this.r = r; const H = { type: T.HalfFloatType, depthBuffer: false }; this.scene = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }); this.scene.depthTexture = new T.DepthTexture(4, 4); this.scene.depthTexture.type = T.UnsignedIntType;
    this.ao = new T.WebGLRenderTarget(4, 4, { depthBuffer: false }); this.ray = new T.WebGLRenderTarget(4, 4, H); this.d = Array.from({ length: 6 }, () => new T.WebGLRenderTarget(4, 4, H)); this.up = Array.from({ length: 5 }, () => new T.WebGLRenderTarget(4, 4, H));
    this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); const m = (fs, un) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: "varying vec2 u;" + fs, uniforms: un, depthTest: false, depthWrite: false, toneMapped: false }), v = (x) => ({ value: x });
    this.mAO = m(`uniform sampler2D D;uniform vec2 px;uniform mat4 iP;uniform float nr,fr,sc;vec3 P(vec2 q){vec4 p=iP*vec4(vec3(q,texture2D(D,q).r)*2.-1.,1.);return p.xyz/p.w;}
void main(){vec3 p=P(u);if(-p.z>70.){gl_FragColor=vec4(1.);return;}vec2 e=px;vec3 a=P(u+vec2(e.x,0.))-p,b=p-P(u-vec2(e.x,0.)),c=P(u+vec2(0.,e.y))-p,d=p-P(u-vec2(0.,e.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
float o=0.,j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(int i=0;i<14;i++){float k=(float(i)+j)/14.,an=k*31.4+j*6.28,r=.65*sqrt(k)+.03;vec2 s=vec2(cos(an),sin(an))*r*sc/-p.z*vec2(px.x/px.y,1.);vec3 v=P(u+s)-p;float l=length(v);o+=max(dot(v,n)/(l+.001)-.12,0.)*smoothstep(1.1,.2,l);}
gl_FragColor=vec4(clamp(1.-o/14.*1.9,0.,1.));}`, { D: v(this.scene.depthTexture), px: v(new T.Vector2()), iP: v(new T.Matrix4()), nr: v(0.1), fr: v(600), sc: v(1) });
    this.mDn = m("uniform sampler2D A;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);float w=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec3 s=min(texture2D(A,u+vec2(x,y)*px*1.2).rgb,vec3(12.));float l=max(s.r,max(s.g,s.b));s*=th>0.?smoothstep(th,th+.9,l):1.;float k=(x==0?2.:1.)*(y==0?2.:1.);if(th>0.)k/=1.+l*.35;c+=s*k;w+=k;}gl_FragColor=vec4(c/w,1.);}", { A: v(null), px: v(new T.Vector2()), th: v(0) });
    this.mUp = m("uniform sampler2D A,B;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)c+=texture2D(A,u+vec2(x,y)*px).rgb*(x==0?2.:1.)*(y==0?2.:1.);gl_FragColor=vec4(c/16.*.95+texture2D(B,u).rgb,1.);}", { A: v(null), B: v(null), px: v(new T.Vector2()) });
    this.mRay = m("uniform sampler2D A,D;uniform vec2 s;uniform float k;void main(){vec3 c=vec3(0.);vec2 d=(s-u)/26.,p=u+d*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));float w=1.;for(int i=0;i<26;i++){p+=d;vec3 t=min(texture2D(A,p).rgb,vec3(3.));c+=t*step(.9999,texture2D(D,p).r)*w*smoothstep(.55,.0,length(p-s));w*=.95;}gl_FragColor=vec4(c/26.*k,1.);}", { A: v(null), D: v(this.scene.depthTexture), s: v(new T.Vector2()), k: v(0) });
    this.mOut = m(`uniform sampler2D A,O,Bl,R,S1,D;uniform vec2 apx;uniform float t,foc,nr,fr,flash;uniform mat4 iP;
vec3 neu(vec3 c){float st=.8-.04,ds=.15;float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<st)return c;float d=1.-st;float np=1.-d*d/(p+d-st);c*=np/p;float g=1.-1./(ds*(p-np)+1.);return mix(c,vec3(np),g);}
void main(){vec3 c=texture2D(A,u).rgb;float dp=texture2D(D,u).r;vec4 q=iP*vec4(vec3(u,dp)*2.-1.,1.);float z=-q.z/q.w;
float o=0.;for(int x=-2;x<2;x++)for(int y=-2;y<2;y++)o+=texture2D(O,u+(vec2(x,y)+.5)*apx).r;o/=16.;c*=mix(vec3(.12,.16,.3),vec3(1.),mix(1.,o,smoothstep(70.,30.,z)));
float co=smoothstep(foc*2.6,foc*9.,z)*.55+smoothstep(foc*.42,foc*.16,z)*.95;co*=dp<.99999?1.:.35;c=mix(c,texture2D(S1,u).rgb,clamp(co,0.,.92));
c+=texture2D(Bl,u).rgb*.085+texture2D(R,u).rgb*vec3(1.,.9,.7);c+=flash;c*=1.03;c=neu(c);
float l=dot(c,vec3(.21,.72,.07));c=mix(vec3(l),c,1.16);c=mix(c,c*c*(3.-2.*c),.22);vec2 e=u-.5;c*=1.-dot(e,e)*.42;
c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/255.;gl_FragColor=vec4(c,1.);}`, { A: v(this.scene.texture), O: v(this.ao.texture), Bl: v(this.up[0].texture), R: v(this.ray.texture), S1: v(null), D: v(this.scene.depthTexture), apx: v(new T.Vector2()), t: U.time, foc: v(8), nr: v(0.1), fr: v(600), flash: v(0), iP: v(new T.Matrix4()) });
  }
  size(w, h) { this.w = w; this.h = h; this.scene.setSize(w, h); this.ao.setSize(w >> 1, h >> 1); this.ray.setSize(w >> 2, h >> 2); this.d.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); this.up.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); }
  pass(m, t) { this.q.material = m; this.r.setRenderTarget(t); this.r.render(this.q, this.c); }
  render(scene, cam, foc) {
    const { r } = this; r.setRenderTarget(this.scene); r.render(scene, cam); r.shadowMap.autoUpdate = false; const ip = cam.projectionMatrixInverse;
    let u = this.mAO.uniforms; u.px.value.set(1 / this.w, 1 / this.h); u.iP.value.copy(ip); u.sc.value = cam.projectionMatrix.elements[5] * 0.5; this.pass(this.mAO, this.ao);
    // S1: blød udgave til dybdeskarphed. Derefter bloom-kæden
    u = this.mDn.uniforms; if (!this.soft) { this.soft = [0, 1].map(() => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false })); } const S = this.soft; S.forEach((t, i) => t.setSize(this.w >> 1, this.h >> 1)); u.th.value = 0; u.A.value = this.scene.texture; u.px.value.set(1.4 / this.w, 1.4 / this.h); this.pass(this.mDn, S[0]); u.A.value = S[0].texture; u.px.value.set(2.4 / this.w, 2.4 / this.h); this.pass(this.mDn, S[1]);
    let src = this.scene.texture; this.d.forEach((t, i) => { u.A.value = src; u.th.value = i ? 0 : 1.12; u.px.value.set(1 / (this.w >> i), 1 / (this.h >> i)); this.pass(this.mDn, t); src = t.texture; });
    u = this.mUp.uniforms; let a = this.d[5]; for (let i = 4; i >= 0; i--) { u.A.value = a.texture; u.B.value = this.d[i].texture; u.px.value.set(1 / a.width, 1 / a.height); this.pass(this.mUp, this.up[i]); a = this.up[i]; }
    u = this.mRay.uniforms; const s = V().copy(cam.position).addScaledVector(U.sun.value, 300).project(cam), vis = s.z < 1 ? Math.max(0, 1 - Math.max(Math.abs(s.x), Math.abs(s.y)) * 0.55) : 0; u.A.value = S[1].texture; u.s.value.set(s.x * 0.5 + 0.5, s.y * 0.5 + 0.5); u.k.value = vis * 0.55 * (1 - U.night.value); this.pass(this.mRay, this.ray);
    u = this.mOut.uniforms; u.S1.value = S[1].texture; u.apx.value.set(2 / this.w, 2 / this.h); u.foc.value = foc; u.iP.value.copy(ip); this.pass(this.mOut, null); r.shadowMap.autoUpdate = true;
  }
}
