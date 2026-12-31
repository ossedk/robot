import { T, U, V, NOISE, rng, PI, sin, cos, sqrt } from "./core.mjs";
export const SKY = `
vec3 skyCol(vec3 d,vec3 s){float y=max(d.y,0.);
vec3 c=mix(vec3(.46,.86,1.02),vec3(.03,.4,.95),pow(y,.52));
c=mix(c,vec3(.86,.98,1.05),exp(-abs(d.y)*9.)*.75);
float g=max(dot(d,s),0.);c+=vec3(1.,.78,.42)*(pow(g,6.)*.16+pow(g,60.)*.5)+vec3(1.,.93,.75)*smoothstep(.9985,.9994,g)*14.;
return c;}`;
// Nattehimlen: dybblå med mælkevej og blinkende stjerner. I rummet (sp) er der stjerner hele vejen rundt
const NIGHT = `
float starL(vec3 d,float k,float th,float t){vec3 q=d*k,i=floor(q);float h=h31(i+k);if(h<th)return 0.;vec3 o=vec3(h31(i+1.7),h31(i+4.1),h31(i+9.3))*.5+.25;float l=length(q-i-o);return smoothstep(.34,.0,l)*(.65+.35*sin(t*(1.5+h*4.)+h*900.));}
vec3 nightCol(vec3 d,float t,float sp){float y=mix(max(d.y,0.),.55+.45*d.y,sp);vec3 c=mix(vec3(.2,.25,.62),vec3(.022,.034,.17),pow(y,.45));c=mix(c,c*.35,sp);
float b=dot(d,normalize(vec3(.75,.42,.35)));b=exp(-b*b*14.);c+=vec3(.16,.11,.34)*b*smoothstep(.3,.8,fbm3(d*5.))*1.3;
float s=starL(d,46.,.93,t)*1.6+starL(d,95.,.95,t)*.9+starL(d,24.,.965,t)*3.;c+=vec3(1.,.95,.8)*s*mix(smoothstep(.02,.22,d.y),1.,sp);
vec3 m=normalize(vec3(.12+mod(floor(t/7.),5.)*.3-.6,.45,-.8));float ft=fract(t/7.)*7.;vec3 a=normalize(m+vec3(.5,-.22,0.)*ft*.7);vec3 e=d-a;float al=dot(e,normalize(vec3(.5,-.22,0.))),ac=length(e-al*normalize(vec3(.5,-.22,0.)));c+=vec3(1.4,1.5,1.8)*step(ft,1.3)*smoothstep(.006,.0,ac)*smoothstep(-.28,0.,al)*step(al,.003)*smoothstep(1.3,.7,ft);
return c;}`;
export function makeSky(scene, renderer) {
  const klar = { value: 0 }; // 1 = fyrværkerihimmel: de høje skyer er væk, og natten er mørkere
  const dome = new T.Mesh(
    new T.SphereGeometry(400, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, uniforms: { sun: U.sun, low: { value: 0 }, t: U.time, ni: U.night, sp: U.space, klar },
      vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 d;uniform vec3 sun;uniform float low,t,ni,sp,klar;${NOISE}${SKY}${NIGHT}void main(){vec3 n=normalize(d);vec3 c=skyCol(n,sun);
c=mix(c,mix(vec3(.8,.92,1.),vec3(.3,.5,.22),low),smoothstep(0.,-.35,n.y));if(ni>.002){vec3 k=nightCol(n,t,sp);k=mix(k,vec3(.12,.16,.42),smoothstep(0.,-.35,n.y)*(1.-sp));k*=mix(vec3(1.),vec3(.4,.32,.36)+.5*smoothstep(.5,1.2,k.b),klar);c=mix(c,k,ni);}gl_FragColor=vec4(c,1.);}`,
    }),
  );
  dome.frustumCulled = false; dome.renderOrder = -10;
  // Omgivelseslys bages fra vores egen himmel, så lakken spejler verden
  const es = new T.Scene(); es.add(dome); dome.material.uniforms.low.value = 0.75;
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(es, 0.01, 0.1, 900).texture;
  dome.material.uniforms.low.value = 0;
  scene.add(dome);

  // Skyer: raymarches en gang ved start og bruges derefter som billige puffer
  const S = 1024, rt = new T.WebGLRenderTarget(S, S, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
  const q = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: { id: { value: 0 } }, depthTest: false, blending: T.NoBlending,
    vertexShader: "varying vec2 u;void main(){u=uv*2.-1.;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `varying vec2 u;uniform float id;${NOISE}
vec4 S[11];
float den(vec3 p){float d=9.;for(int i=0;i<11;i++){float k=length(p-S[i].xyz)-S[i].w;d=min(d,k);}
if(d>.2)return 0.;d+=smoothstep(-.28,-.48,p.y)*.4;
float n=fbm3(p*5.5+id*9.);return smoothstep(.0,.13,-d+(n-.55)*.32);}
void main(){for(int i=0;i<11;i++){float f=float(i);vec3 h=vec3(h31(vec3(f,id,1.)),h31(vec3(f,id,2.)),h31(vec3(f,id,3.)));
float x=(h.x*2.-1.)*.62;float r=mix(.17,.33,h.y)*(1.-abs(x)*.55);S[i]=vec4(x,-.38+r*.75+h.z*.42*(1.-abs(x)*1.4),(h.y-.5)*.5,r);}
vec3 L=normalize(vec3(-.5,.75,.35));float a=0.,lit=0.;
float j=h31(vec3(gl_FragCoord.xy,1.));
for(int i=0;i<44;i++){vec3 p=vec3(u*1.02,.62-(float(i)+j)/44.*1.24);float d=den(p);
if(d>.01){float o=0.;for(int k=1;k<6;k++)o+=den(p+L*float(k)*.075);
float al=d*.3;float l=exp(-o*.62)*.85+.15*smoothstep(-.4,.5,p.y);lit+=(1.-a)*al*l;a+=(1.-a)*al;if(a>.985)break;}}
gl_FragColor=vec4(a>0.?lit/a:0.,0.,0.,a);}`,
  }));
  const oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), old = renderer.autoClear;
  renderer.autoClear = false; q.frustumCulled = false;
  for (let i = 0; i < 4; i++) {
    rt.viewport.set((i % 2) * S / 2, (i >> 1) * S / 2, S / 2, S / 2); rt.scissor.copy(rt.viewport); rt.scissorTest = true;
    q.material.uniforms.id.value = i + 1;
    renderer.setRenderTarget(rt); renderer.render(q, oc);
  }
  renderer.setRenderTarget(null); renderer.autoClear = old;

  const R = rng(5), N = 330, list = [];
  for (let i = 0; i < N; i++) {
    const far = i < 90, a = R() * PI * 2, d = far ? 125 + R() * 120 : 14 + sqrt(R()) * 125, s = far ? 55 + R() * 65 : 18 + R() * 22;
    list.push({ x: cos(a) * d, y: far ? -20 + s * 0.24 * R() + R() * 10 : -26 - R() * 5, z: -30 + sin(a) * d, s, id: floor4(R()), f: R() < 0.5 ? -1 : 1, v: 0.15 + R() * 0.3 });
  }
  for (let i = 0; i < 14; i++) list.push({ x: -130 + i * 20, y: 24 + R() * 40, z: -120 - R() * 70, s: 16 + R() * 26, id: floor4(R()), f: 1, v: 0.7 });
  const geo = new T.InstancedBufferGeometry(); geo.index = new T.PlaneGeometry(1, 1).index; geo.setAttribute("position", new T.PlaneGeometry(1, 1).attributes.position);
  const A = new T.InstancedBufferAttribute(new Float32Array(list.length * 4), 4), B = new T.InstancedBufferAttribute(new Float32Array(list.length * 2), 2);
  geo.setAttribute("a", A); geo.setAttribute("b", B); geo.instanceCount = list.length;
  const puffs = new T.Mesh(geo, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { map: { value: rt.texture }, sun: U.sun, ni: U.night, klar },
    vertexShader: `attribute vec4 a;attribute vec2 b;uniform float klar;varying vec2 u;varying float f,h,kl;void main(){kl=1.-klar*smoothstep(-9.,-1.,a.y+a.w*.42);vec4 m=viewMatrix*vec4(a.xyz,1.);f=length(m.xyz);
h=position.y;vec2 q=position.xy;m.xy+=q*vec2(b.y,1.)*a.w;gl_Position=projectionMatrix*m;float i=b.x;u=(q+.5)*.496+.002+vec2(mod(i,2.),floor(i/2.))*.5;}`,
    fragmentShader: `uniform sampler2D map;uniform float ni;varying vec2 u;varying float f,h,kl;void main(){vec4 t=texture2D(map,u);float a=smoothstep(.02,.9,t.a)*kl;if(a<.004)discard;
float l=smoothstep(.08,.85,t.r);vec3 c=mix(vec3(.45,.69,1.),vec3(1.16,1.12,1.04),l);
c=mix(c,vec3(.72,.92,1.06),clamp(1.-exp(-f*f*.000022),0.,.72));c=mix(c,mix(vec3(.10,.13,.36),vec3(.42,.47,.86),l*l),ni);gl_FragColor=vec4(c,a*smoothstep(4.,16.,f));}`,
  }));
  puffs.frustumCulled = false; puffs.renderOrder = 5; scene.add(puffs);
  const sea = new T.Mesh(new T.CircleGeometry(390, 48), new T.ShaderMaterial({
    uniforms: { t: U.time, ni: U.night, klar }, vertexShader: "varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}",
    fragmentShader: `varying vec3 w;uniform float t,ni,klar;${NOISE}void main(){float d=length(w-cameraPosition);float n=fbm3(vec3(w.xz*.045+t*.02,t*.02)),m=fbm3(vec3(w.xz*.045+vec2(.35)+t*.02,t*.02));
vec3 c=mix(vec3(.5,.74,1.),vec3(1.08,1.07,1.04),clamp(.55+(n-m)*3.+(n-.5),0.,1.));c=mix(c,vec3(.72,.92,1.06),1.-exp(-d*d*.00003));c=mix(c,c*vec3(.16,.19,.44)+vec3(0.,0.,.04),ni);c*=mix(1.,.38,klar);gl_FragColor=vec4(c,1.);}`,
  }));
  sea.rotation.x = -PI / 2; sea.position.y = -31; scene.add(sea);
  let next = 0;
  return {
    tex: rt.texture, klar,
    update(t, dt, cam) {
      dome.position.copy(cam.position);
      for (const p of list) { p.x += p.v * dt; if (p.x > 230) p.x = -230; }
      if (t > next) { next = t + 0.4; for (const p of list) p.d = (p.x - cam.position.x) ** 2 + (p.y - cam.position.y) ** 2 + (p.z - cam.position.z) ** 2; list.sort((a, b) => b.d - a.d); }
      list.forEach((p, i) => { A.setXYZW(i, p.x, p.y, p.z, p.s); B.setXY(i, p.id, p.f); });
      A.needsUpdate = B.needsUpdate = true;
    },
  };
}
const floor4 = (r) => Math.floor(r * 4);
