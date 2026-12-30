// Fjollerierne fra POC 2: bøvs, prut, nys, stræk, gå fra hinanden og snurretur
import { V, TAU, sin, cos, abs, max, hypot } from "../../poc2/src/core.mjs";
export const BALL = ["burp", "spin", "prut", "apart", "sneeze", "stretch"];
export function makeTricks(K) {
  const { snd, fx, P, W, later } = K;
  function doTrick(r, n, v = 1) {
    const me = r === K.hero(), at = () => r.headPos(), fw = () => V(sin(r.yaw), 0, cos(r.yaw)), so = (s, k = 0.8, o) => v > 0.05 && snd.play(s, k * v, o), D = { burp: 1.5, prut: 1.3, sneeze: 1.75, stretch: 1.8, apart: 2.2, spin: 2.3 }[n]; r.act = null; r.play(n, D);
    if (n === "burp") { r.setMood("happy", 0.5); later(0.55, () => { so("burp", 0.9); r.setMood("wow", 0.8); const p = at().addScaledVector(fw(), 0.7), f = fw(); fx.ring(p, [0.8, 1.7, 0.5], 5); fx.burst(p, 16, (i, q, a) => ({ t: i % 4 ? 0 : 5, vx: f.x * (4 + q() * 5) + cos(a), vz: f.z * (4 + q() * 5) + sin(a), vy: 0.6 + q() * 2, d: 1.6, s: 0.35, s1: 1.3, life: 1.1, a: 0.65, col: [0.65, 1.35, 0.4] })); if (me) { K.shake(0.35); wind(5.5); } }); }
    if (n === "prut") { r.setMood("brave", 0.4); later(0.42, () => { so("toot", 0.9); r.setMood("wow", 0.9); const f = fw(), p = r.g.position.clone(); fx.burst(V(p.x - f.x * 0.5, p.y + 0.8, p.z - f.z * 0.5), 20, (i, q, a) => ({ t: 0, vx: -f.x * (3 + q() * 4) + cos(a) * 1.4, vz: -f.z * (3 + q() * 4) + sin(a) * 1.4, vy: 0.4 + q() * 1.8, d: 1.7, s: 0.4, s1: 1.6, life: 1.3, a: 0.7, col: [0.95, 1.15, 0.3] })); if (me) { if (P.ground) { K.jump(8.5); P.v.addScaledVector(f, 5); } wind(5); } }); }
    if (n === "sneeze") { r.setMood("sleepy", 0.8); so("sneeze", 0.8, { j: 0.02 }); later(0.85, () => { r.setMood("wow", 0.7); const p = at(), f = fw(); fx.burst(p, 26, (i, q, a) => ({ t: 5, vx: f.x * (6 + q() * 7) + cos(a) * 1.6, vz: f.z * (6 + q() * 7) + sin(a) * 1.6, vy: 1 + q() * 3, g: 8, s: 0.16 + q() * 0.14, s1: 0.04, life: 0.9, col: [0.6, 1.3, 1.6] })); if (me) { K.shake(0.4); { P.v.addScaledVector(f, -11); for (const b of K.bodies) if (b.p.distanceTo(P.pos) < 6) b.v.addScaledVector(f, 12); } wind(6.5); } }); later(1.45, () => { so("bonk", 0.5); fx.stars(at(), 8); }); }
    if (n === "stretch") { so("stretch", 0.8); r.setMood("wow", 1.2); later(1.35, () => { so("boing", 0.5, { p: 1.3 }); r.setMood("joy", 0.8); fx.stars(at(), 14); }); }
    if (n === "apart") { so("apart", 0.9); r.setMood("wow", 2); fx.dust(r.g.position, 14, 1.4); later(0.45, () => so("bonk", 0.5)); later(0.9, () => { r.setMood("star", 0.8); v > 0.05 && snd.giggle(); }); later(1.95, () => { so("clang", 0.7); fx.stars(V(r.g.position.x, r.g.position.y + 1, r.g.position.z), 24, [0.5, 2, 2.6]); fx.ring(V(r.g.position.x, r.g.position.y + 1, r.g.position.z), [0.4, 1.6, 2], 4); r.sp.sq.v = 5; r.setMood("joy", 1); if (me) K.shake(0.25); }); }
  }
  function wind(r) { for (const o of W.trees) if (hypot(o.x - P.pos.x, o.z - P.pos.z) < r && abs(o.y - P.pos.y) < 4) W.onTree(o); for (const f of W.flowers) if (!f.open && hypot(f.x - P.pos.x, f.z - P.pos.z) < r) { f.open = 1; f.sp.v = 6; } for (const s of W.shrooms) if (hypot(s.x - P.pos.x, s.z - P.pos.z) < r) s.sp.v = -5; }
  return doTrick;
}
