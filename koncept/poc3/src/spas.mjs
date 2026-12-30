/* Robotten som spasmager: prutraketter, bukser på hovedet, balloontur, hikke, bananskræl og numsedans.
   Numrene kommer efter rigtige svar, og de er altid korte, så barnet aldrig venter længe på næste spørgsmål */
import { T, V, PI, TAU, sin, cos, abs, min, max, smooth, lerp, angDiff, atan2 } from "../../poc2/src/core.mjs";
import { SLEN } from "./audio.mjs";
import { Duck } from "./world.mjs";
import { egg } from "./ting.mjs";
import { WEAR, peel } from "./ting2.mjs";
const RND = Math.random;
export const GREEN = [0.75, 1.25, 0.25];
export function makeSpas(K, doTrick) {
  const { snd, fx, P, scene } = K; let A = null, evs = [], pantsOn = null, last = [], wait = 0; const at = (t, f) => evs.push({ t, f }), skin = peel(), eg = egg(0xffd21e), chick = new Duck(scene, 7), E = { t: 9 };
  for (const o of [skin, eg]) { o.visible = false; scene.add(o); } chick.g.visible = false;
  const laugh = (v = 0.55, d = 0) => at(d, () => snd.play("kids", v, { j: 0.03 })), back = (r) => V(-sin(r.yaw), 0, -cos(r.yaw)), toCam = (o = 0) => atan2(K.camera.position.x - P.pos.x, K.camera.position.z - P.pos.z) + o;
  // Grøn sky ud bagfra
  function puff(p, dir, n = 16, s = 1, up = 0.6) { fx.burst(p, n, (i, q, a) => ({ t: i % 5 ? 0 : 5, vx: dir.x * (2 + q() * 4) * s + cos(a) * 1.3, vz: dir.z * (2 + q() * 4) * s + sin(a) * 1.3, vy: up + q() * 1.8, d: 1.6, s: 0.35 * s, s1: 1.4 * s, life: 1.1 + q() * 0.6, a: 0.75, col: GREEN })); }
  /* En prut. r: robotten, k: 0 lille, 1 mellem, 2 lang; up: hvor højt den sender helten */
  function toot(r, k = 0, { v = 0.9, up = 0, p } = {}) { snd.play(["pf", "pip", "lang", "toot"][k], v, p ? { p, j: 0.02 } : { j: 0.08 }); r.act = null; r.play("prut", k === 2 ? 1.2 : 0.75); r.setMood(k === 2 ? "wow" : "brave", 0.8); r.sp.sq.v = 5; const b = back(r), q = r.g.position; puff(V(q.x + b.x * 0.5, q.y + 0.8, q.z + b.z * 0.5), b, k === 2 ? 26 : 13, k === 2 ? 1.3 : 0.9); if (up && r === K.hero() && P.ground) K.jump(up); }
  function pants(on) { const h = K.hero(); if (pantsOn) { pantsOn.removeFromParent(); pantsOn = null; } if (on && h) { pantsOn = WEAR.pants(h.headM); pantsOn.position.set(0, 0.3, 0); pantsOn.rotation.x = PI; pantsOn.scale.set(1.5, 1.25, 1.25); } }
  // move: robotten flyttes af nummeret. pose: ekstra bevægelse oven på robottens egen
  const L = {
    prut: { say: "g_prut", lead: 1.0, d: 2.9, f: (h) => { P.yaw = toCam(1.4); at(0.15, () => toot(h, 2, { up: 12 })); at(0.55, () => puff(P.pos, V(0, -1, 0), 14, 1, -2)); laugh(0.6, 0.9); } },
    burp: { say: "g_burp", lead: 1.0, d: 2.7, f: (h) => { P.yaw = toCam(0.4); doTrick(h, "burp"); laugh(0.55, 1.2); } },
    head: { say: "g_head", lead: 0.7, d: 2.5, f: (h) => { P.yaw = toCam(); doTrick(h, "apart"); laugh(0.5, 1.1); } },
    dizzy: { say: "g_dizzy", lead: 0.9, d: 2.7, f: (h) => { doTrick(h, "spin"); laugh(0.5, 1.3); } },
    pants: { say: "g_pants", lead: 0.6, d: 3.0, f: (h) => { P.yaw = toCam(); pants(1); snd.pop(); snd.boing(1.4); h.sp.sq.v = -5; h.setMood("wow", 1.2); fx.stars(h.headPos(), 12); at(0.9, () => { h.play("dance", 1.9); h.setMood("joy", 2); }); laugh(0.6, 1.0); at(3.4, () => { pants(0); snd.pop(); }); }, pose: (h, t) => { h.headM.rotation.z += 0.22 * sin(t * 9); } },
    fly: { say: "g_fly", lead: 0.5, d: 3.2, len: 2.5, f: (h) => { A.s = P.pos.clone(); A.c = K.center(); snd.play("pfft", 0.9); h.setMood("wow", 2.4); laugh(0.6, 1.4); }, move: (t, dt) => { const u = min(1, t / 2.4), k = sin(PI * u), a = u * u * TAU * 3.5, o = P.pos.clone(); P.pos.set(lerp(A.s.x, A.c.x, k) + cos(a) * 2.7 * k, A.s.y + k * 2.2 + 0.7 * sin(a * 1.7) * k, lerp(A.s.z, A.c.z, k) + sin(a) * 1.9 * k); P.yaw = atan2(P.pos.x - o.x, P.pos.z - o.z + 1e-4); K.hero().barrel = a * 1.3 * smooth(1, 0.9, u); if (RND() < 0.7) puff(P.pos.clone().setY(P.pos.y + 0.8), V(), 1, 0.6, 0); }, end: () => { P.pos.copy(A.s); K.hero().barrel = 0; K.land(8); K.hero().setMood("wow", 0.8); } },
    egg: { say: "g_egg", lead: 1.3, d: 3.6, f: (h) => { P.yaw = toCam(1.0); h.act = null; h.play("egg", 1.5); h.setMood("brave", 0.9); at(0.95, () => { snd.play("egg", 0.9); h.setMood("wow", 1); h.sp.sq.v = 6; const b = back(h); E.t = 0; E.a = P.pos.clone().addScaledVector(b, 0.5); E.b = P.pos.clone().addScaledVector(b, 1.7); K.jump(6); }); laugh(0.55, 1.5); } },
    tongue: { say: "g_tongue", lead: 0.7, d: 2.2, f: (h) => { P.yaw = toCam(0.35); h.act = null; h.play("tongue", 1.3); at(0.22, () => snd.play("tongue", 0.9)); at(0.9, () => { snd.play("pip", 0.6, { p: 1.3 }); }); laugh(0.5, 0.9); } },
    bum: { say: "g_bum", lead: 0.5, d: 2.8, len: 2.4, f: (h) => { h.setMood("joy", 2.4); for (let i = 0; i < 4; i++) at(0.4 + i * 0.48, () => { snd.play("pf", 0.7, { p: 0.85 + i * 0.12 }); const b = back(h); puff(P.pos.clone().add(V(b.x * 0.6, 0.9, b.z * 0.6)), b, 6, 0.6); snd.drum(); }); laugh(0.55, 1.5); }, pose: (h, t, dt) => { const k = smooth(0, 0.3, t) * smooth(2.4, 2.1, t); P.yaw += angDiff(P.yaw, toCam(PI)) * min(1, dt * 12) * (t < 2 ? 1 : 0); h.tilt.rotation.x += 0.42 * k; h.tilt.rotation.z += 0.26 * k * sin(t * 13); h.tilt.position.x += 0.16 * k * sin(t * 13); }, end: () => { P.yaw = toCam(); } },
    hic: { say: "g_hic", lead: 1.0, d: 3.0, f: (h) => { P.yaw = toCam(); for (const t of [0.1, 0.75, 1.5, 2.3]) at(t, () => { snd.play("hic", 0.95, { j: 0.1 }); h.sp.sq.v = 8; h.setMood("wow", 0.35); h.sp.ax.v += 8; if (P.ground) K.jump(4.4); const p = h.headPos(); fx.add({ x: p.x, y: p.y + 0.9, z: p.z, t: 5, vy: 1.6, s: 0.12, s1: 0.42, life: 0.9, col: [0.6, 1.4, 2] }); }); laugh(0.5, 1.7); } },
    slip: { say: "g_slip", lead: 1.0, d: 3.7, len: 2.2, f: (h) => { P.yaw = toCam(1.1); const b = back(h); skin.position.set(P.pos.x - b.x * 0.35, P.pos.y, P.pos.z - b.z * 0.35); skin.visible = true; h.setMood("wow", 1.8); at(0.25, () => { snd.play("slip", 0.95); K.jump(6.5); skin.visible = false; }); at(0.85, () => { snd.bonk(); fx.stars(P.pos.clone().setY(P.pos.y + 0.5), 14); K.shake(0.25); snd.play("pip", 0.8); puff(P.pos.clone().setY(P.pos.y + 0.3), V(), 8, 0.8); }); laugh(0.6, 1.1); }, pose: (h, t) => { const k = smooth(0.25, 0.75, t) * smooth(2.15, 1.8, t); h.flip = -1.5 * k; h.tilt.position.y -= 0.6 * k; }, end: (h) => { h.flip = 0; } },
    nys: { say: "g_bless", lead: 1.5, d: 2.4, f: (h) => { P.yaw = toCam(0.7); doTrick(h, "sneeze"); laugh(0.5, 1.5); } },
    who: { say: "g_who", lead: 0.8, d: 3.0, f: (h) => { const f = K.friend(); if (!f) return; at(0.05, () => toot(f.r, 2, { v: 0.8 })); at(0.5, () => { P.yaw = atan2(f.pos.x - P.pos.x, f.pos.z - P.pos.z); h.setMood("wow", 1); h.play("wow", 0.9); }); at(1.5, () => { f.r.play("giggle", 1.3); f.r.setMood("joy", 1.6); h.play("giggle", 1.2); h.setMood("joy", 1.4); }); laugh(0.6, 1.3); } },
  };
  // Søvn hører til legen "Nu bestemmer du"
  const X = { ...L, sleep: { len: 2.5, d: 2.7, f: (h) => { P.yaw = toCam(0.9); h.setMood("sleepy", 2.4); h.act = null; at(0.5, () => snd.play("snore", 0.7, { j: 0.02 })); for (let i = 0; i < 5; i++) at(0.5 + i * 0.35, () => { const p = h.headPos(); fx.add({ x: p.x, y: p.y + 0.7, z: p.z, t: 1, vx: 0.5, vy: 1.1, s: 0.2, s1: 0.6, life: 1.4, col: [0.8, 1.4, 2.4] }); }); at(2.3, () => { toot(h, 1, { v: 0.6 }); h.setMood("wow", 0.8); }); }, pose: (h, t) => { const k = smooth(0, 0.45, t) * smooth(2.5, 2.2, t); h.flip = -1.45 * k; h.tilt.position.y -= 0.6 * k; h.headM.rotation.x += 0.1 * sin(t * 4); }, end: (h) => { h.flip = 0; K.hop(6); } } };
  function start(n) { const h = K.hero(); if (!h) return 0; stop(); if (X[n].move && !P.ground) n = "prut"; A = { n, t: 0, ...X[n] }; A.f(h); return A.d; }
  function stop() { const h = K.hero(); if (A?.move && A.s) P.pos.copy(A.s); if (h) { if (A) { h.flip = h.barrel = 0; } pants(0); } A = null; evs = []; skin.visible = false; }
  return {
    toot, puff, laugh: (v, d) => laugh(v, d), start, stop, list: Object.keys(L), get now() { return A?.n; }, get busy() { return !!A && A.t < (A.len || A.d); }, get move() { return A?.move && A.t < A.len ? A.move : null; },
    // Hvert andet eller tredje rigtige svar udløser et nummer, og aldrig de samme lige efter hinanden
    pick(reset) { if (reset) return (wait = RND() < 0.5 ? 1 : 0); if (wait-- > 0) return null; wait = RND() < 0.7 ? 1 : 2; if (!P.ground || !K.hero()) return null; let n; const l = Object.keys(L); do n = l[(RND() * l.length) | 0]; while (last.includes(n)); last = [n, ...last].slice(0, 6); return { n, ...L[n] }; },
    step(dt) {
      for (let i = evs.length - 1; i >= 0; i--) if (evs[i] && (evs[i].t -= dt) <= 0) evs.splice(i, 1)[0].f(); if (A) { const h = K.hero(), t0 = A.t; A.t += dt; const l = A.len || A.d; if (A.move && t0 < l) A.move(A.t, dt); if (t0 < l && A.t >= l) A.end?.(h); if (A.t >= l && !evs.length) A = null; }
      // Ægget triller bagud, klækkes, og en lille ælling siger rap
      if (E.t < 5) { E.t += dt; const t = E.t; eg.visible = t < 1.25; if (t < 1.25) { const k = min(1, t / 0.5); eg.position.lerpVectors(E.a, E.b, k); eg.position.y += abs(sin(k * PI * 2)) * 0.5 * (1 - k * 0.6) + 0.02; eg.scale.setScalar(0.42); eg.rotation.z = t > 0.6 ? 0.2 * sin(t * 40) : k * TAU; } else if (!E.q) { E.q = 1; snd.play("crack", 0.7, { p: 1.4 }); snd.quack(1.7); fx.confetti(E.b.clone().setY(E.b.y + 0.4), 24, 5); fx.hearts(E.b.clone().setY(E.b.y + 0.6), 4); chick.pos.copy(E.b); chick.sq.v = 7; chick.quack = 1; chick.yaw = toCam(); } const s = t > 1.25 ? smooth(1.25, 1.5, t) * smooth(3.6, 3.3, t) * 0.55 : 0; chick.g.visible = s > 0.01; if (s > 0.01) { chick.pos.y = E.b.y + abs(sin(t * 8)) * 0.3; chick.g.scale.setScalar(s); chick.update(t, dt); } if (t >= 3.7) { E.t = 9; E.q = 0; chick.g.visible = false; } }
    },
    pose(h, dt) { if (A?.pose && A.t < (A.len || A.d)) A.pose(h, A.t, dt); },
  };
}
