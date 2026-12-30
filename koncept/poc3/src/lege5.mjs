/* Robotdansen: en hel sang på 100 sekunder. Robotten danser for i takt, og barnet danser med på pilene.
   Der er ingen forkerte tryk: hvert tryk giver altid et dansetrin, lys i gulvet og en lyd */
import { T, V, M, rbox, cyl, sph, PI, TAU, sin, cos, abs, min, max, smooth, damp, U } from "../../poc2/src/core.mjs";
import { mesh } from "./ting.mjs";
import { eyes } from "./ting2.mjs";
import { Game } from "./lege.mjs";
import { PIC } from "./billeder.mjs";
const RND = Math.random, BPS = 2, END = 98.4;
// Hvornår sangen synger hvert trin (sekunder): [fra, til, trin]. Tallene er målt på sangen (audio/dans.mp3)
export const SONG = [[11.96, 15.9, "klap"], [19.98, 23.9, "hop"], [29.9, 32.3, "hop"], [38, 45.2, "drej"], [45.95, 50, "vrik"], [50.9, 52.4, "prut"], [52.9, 54.2, "hik"], [59.9, 62.3, "hop"], [70.1, 74.2, "still"], [74.4, 75, "klap"], [75, 75.95, "drej"], [75.95, 76.9, "vrik"], [76.9, 78.3, "hop"], [85.6, 95.8, "fri"]];
const STARS = [15.9, 23.9, 45.2, 50, 54.2, 74.2, 95.8], KEY = { ArrowLeft: "klap", ArrowUp: "hop", ArrowRight: "drej", ArrowDown: "vrik" }, PAD = Object.fromEntries(Object.entries(KEY).map(([k, v]) => [v, k])), DUR = { klap: 1, hop: 0.8, drej: 1, vrik: 1.5, prut: 0.8, hik: 0.6 };
const FL = [0xff3b6b, 0xffb400, 0x2fd36b, 0x2a8cff, 0xa24bff, 0x19d3e0].map((c) => new T.Color(c)), NX = 10, NZ = 5;
const speaker = () => mesh("hojt", (b) => { b.add(rbox(1.7, 2.9, 1.3, 0.22, { k: 5 }), { c: 0x6a3df0, r: 0.35 }, M(0, 1.45, 0)); b.add(cyl(0.62, 0.14, 0.62, 40, 0.04), { c: 0xffd21e, r: 0.3 }, M(0, 0.95, 0.66, PI / 2)); b.add(cyl(0.48, 0.16, 0.48, 36, 0.04), { c: 0x2b303a, r: 0.6 }, M(0, 0.95, 0.69, PI / 2)); b.add(sph(0.2, 20, 14), { c: 0xff5a7a, r: 0.3 }, M(0, 0.95, 0.78, 0, 0, 0, 1, 1, 0.5)); eyes(b, 0.36, 2.15, 0.68, 0.27); });
const ball = () => mesh("diskokugle", (b) => { b.add(cyl(0.05, 1.3, 0.05, 8), { c: 0x2b303a }, M(0, 1.1, 0)); b.add(sph(0.72, 24, 16), { c: 0x9fb4d8, r: 0.15, m: 0.8 }); for (let i = 0; i < 9; i++) { const f = ((i + 0.5) / 9) * PI, n = max(4, Math.round(sin(f) * 18)); for (let j = 0; j < n; j++) { const a = (j / n) * TAU; b.add(rbox(0.19, 0.19, 0.05, 0.02), { c: [0xffffff, 0xbfe6ff, 0xffd0ec, 0xfff0b0][(i * 3 + j) % 4], r: 0.08, m: 0.5 }, M(0.72 * sin(f) * sin(a), 0.72 * cos(f), 0.72 * sin(f) * cos(a), f - PI / 2, a, 0, 1, 1, 1)); } } });
const arch = () => mesh("dansebue", (b) => { for (const s of [-1, 1]) { b.add(cyl(0.2, 5.6, 0.2, 20, 0.05), { c: 0xffd21e, r: 0.3 }, M(s * 4.3, 2.8, 0)); b.add(cyl(0.5, 0.3, 0.6, 26, 0.06), { c: 0x2a6df0, r: 0.35 }, M(s * 4.3, 0.15, 0)); } b.add(rbox(9.2, 0.42, 0.42, 0.14), { c: 0xffd21e, r: 0.3 }, M(0, 5.6, 0)); for (let i = 0; i < 8; i++) b.add(sph(0.2, 16, 12), { c: [0xff3b6b, 0x2fd36b, 0x2a8cff, 0xffffff][i % 4], k: 11.3 }, M((i - 3.5) * 1.15, 5.6, 0.28)); });
class Dans extends Game {
  constructor(K) {
    super(K, "dans"); this.drive = 1; this.hero0 = [0, 1.1]; this.big = 1.35; this.stage = { e: 0.42 }; this.put(arch(), 0, -4.4); this.B = ball(); this.put(this.B, 0, -4.1, 4.2); this.S = [-1, 1].map((s) => { const g = speaker(); this.put(g, s * 6.1, -3.1); g.rotation.y = -s * 0.35; return g; });
    this.F = new T.InstancedMesh(new T.BoxGeometry(1.02, 0.08, 1.02), new T.MeshStandardMaterial({ roughness: 0.25 }), NX * NZ); this.F.receiveShadow = true; const m = new T.Matrix4(); this.lit = new Float32Array(NX * NZ); this.hue = new Uint8Array(NX * NZ);
    for (let i = 0; i < NX * NZ; i++) { const x = ((i % NX) - (NX - 1) / 2) * 1.12, z = (((i / NX) | 0) - (NZ - 1) / 2) * 1.12 + 0.3; this.F.setMatrixAt(i, m.makeTranslation(x, this.gh(x, z) + 0.03, z)); this.F.setColorAt(i, FL[i % 6]); } this.F.frustumCulled = false; this.G.add(this.F); this.st = 0; this.bi = -1; this.c = new T.Color(); this.idleSet();
  }
  pts() { return (this.fp ||= [[-6.9, 0, -2], [6.9, 0, -2], [-5.6, 0, 3.2], [5.6, 0, 3.2], [-4.4, 5.9, -4.4], [4.4, 5.9, -4.4]].map(([x, y, z]) => { const [a, q] = this.K.W.at(this.I, x, z); return V(a, this.I.y + y, q); })); }
  keysOut() {} step() {}
  idleSet() { this.play = 0; this.mv = null; this.st = 0; this.bi = -1; this.cue = null; }
  setup() { this.idleSet(); this.N = STARS.length; this.intro = ["dans0"]; this.hits = 0; this.pk = {}; this.K.padPics({ ArrowLeft: PIC.dans("klap"), ArrowUp: PIC.dans("hop"), ArrowRight: PIC.dans("drej"), ArrowDown: PIC.dans("vrik") }); this.seeds = this.K.robots().map((r) => [r, r.seed]); }
  // Sangen går i gang, når fortælleren er færdig
  next() { this.play = 1; this.st = 0; this.K.snd.song(); }
  stop() { for (const [r, s] of this.seeds || []) { r.seed = s; if (r.act?.n === "dance") r.act = null; } this.seeds = null; this.K.snd.songStop(); this.K.padPics(null); this.K.pad(null); super.stop(); }
  repeat() { if (this.on && this.cue && this.cue[2] !== "fri") this.K.pic(PIC.dans(this.cue[2])); }
  // Et tastetryk tæller med det samme, også hvis det er kortere end ét billede
  arrow(k) { this.press(KEY[k]); }
  honk() { this.press("prut"); } go() { this.press("prut"); }
  // Barnets tryk. Passer det til sangen, bliver festen ekstra stor
  press(n) {
    if (!this.on || this.done || this.lock) return; const { K } = this, p = K.P.pos.clone().setY(K.P.pos.y + 1.5), fit = this.cue && (this.cue[2] === n || this.cue[2] === "fri"); this.hits++;
    if (this.cue?.[2] === "still") { K.snd.play("kids", 0.6); K.snd.play("pip", 0.6); K.hero().setMood("wow", 0.6); K.fx.stars(p, 8); return; } // stå stille? hihi!
    this.move(n, 1); this.wave(fit ? 1.6 : 1); K.fx.stars(p, fit ? 22 : 10); if (fit) { K.fx.confetti(p, 26, 6); K.fx.hearts(p, 3); this.fits = (this.fits || 0) + 1; } if (this.hits % 12 === 0) { K.fx.firework(this.w((RND() - 0.5) * 8, -4, 6), [2.4, 1.6, 3]); K.snd.play("yay", 0.4); }
  }
  move(n, me) {
    const { K } = this, S = K.spas, h = K.hero(); this.mv = { n, t: 0, d: DUR[n] || 1, me }; h.setMood(me ? "star" : "joy", 1.2);
    if (n === "hop") { if (K.P.ground) K.jump(7.5); K.snd.boing(1 + RND() * 0.3); } if (n === "drej") K.snd.whoosh(0.5); if (n === "vrik" && me) K.snd.play("pip", 0.5, { p: 1.1 + RND() * 0.4 }); if (n === "klap" && me) K.snd.play("klap", 0.9);
    if (n === "prut") { K.face(1.2); S.toot(h, me ? (RND() * 3) | 0 : 2, { up: 5 }); this.later(0.25, () => K.snd.play("kids", 0.4)); this.mv.act = 1; } if (n === "hik") { K.snd.play("hic", 0.95); if (K.P.ground) K.jump(4.4); h.setMood("wow", 0.5); }
  }
  wave(k) { this.wv = { t: 0, k, c: (RND() * 6) | 0 }; }
  // Et nyt taktslag
  beat(i) {
    const { K } = this, c = this.cue?.[2]; this.bump = 1; for (let q = 0; q < NX * NZ; q++) if (RND() < 0.45) { this.lit[q] = 1; this.hue[q] = (RND() * 6) | 0; }
    if (c === "still") { this.lit.fill(0); this.bump = 0; return; } if (c === "klap" || (this.mv?.n === "klap" && this.mv.me)) K.snd.play("klap", 0.55);
    if (this.mv?.me) return; if (c === "hop" && i % 2 === 0) this.move("hop"); if (c === "drej" && i % 2 === 0) this.move("drej"); if (c === "vrik" && !(this.mv?.n === "vrik")) { this.move("vrik"); this.mv.d = this.cue[1] - this.st; } if (c === "fri" && i % 4 === 0) this.move(["klap", "hop", "drej", "vrik"][(i / 4) % 4 | 0]);
  }
  newCue(c) { const { K } = this; this.cue = c; if (!c) { K.pic(null); K.pad(null); return; } const n = c[2]; K.pad(n === "fri" ? "*" : PAD[n] || null); K.pic(PIC.dans(n)); if (n === "prut" || n === "hik") this.move(n); else if (n === "klap") { this.move("klap"); this.mv.d = c[1] - c[0]; } else if (n === "still") { this.mv = null; K.hero().setMood("wow", c[1] - c[0]); } }
  tick(t, dt) {
    const { K } = this; this.B.rotation.y = t * 0.7; if (this.on || this.show) this.dance(dt); this.bump = damp(this.bump || 0, 0, 7, dt); this.S.forEach((g, i) => g.scale.set(1 + this.bump * 0.05, 1 + this.bump * 0.1, 1 + this.bump * 0.05)); this.B.position.y = this.gh(0, -4.1) + 4.2 + this.bump * 0.06;
    // Gulvet: felter, der tænder på slaget, og en ring, der løber ud fra robotten ved hvert tryk
    if (!this.on && !this.near) { this.near = K.near(this.I); } const w = this.wv; if (w && (w.t += dt) > 1) this.wv = null; const idle = !this.play; for (let i = 0; i < NX * NZ; i++) { if (idle && RND() < dt * 0.25) { this.lit[i] = 1; this.hue[i] = (RND() * 6) | 0; } this.lit[i] = max(0, this.lit[i] - dt * (idle ? 0.7 : 1.5)); let k = this.lit[i], q = this.hue[i]; if (this.wv) { const x = ((i % NX) - (NX - 1) / 2) * 1.12, z = (((i / NX) | 0) - (NZ - 1) / 2) * 1.12 - 0.4, d = abs(Math.hypot(x, z) - w.t * 8); if (d < 1.1) { k = max(k, w.k * (1 - w.t)); q = w.c; } } this.F.setColorAt(i, this.c.copy(FL[q]).multiplyScalar(0.28 + k * 1.5)); } this.F.instanceColor.needsUpdate = true;
  }
  dance(dt) {
    const { K } = this; K.face(this.mv?.n === "prut" ? 1.2 : 0); const pk = K.arrows4(); for (const k in KEY) { if (pk[k] && !this.pk[k]) this.press(KEY[k]); this.pk[k] = pk[k]; }
    if (this.play) {
      // Spillets ur følger lyden blødt, så trin og sang aldrig glider fra hinanden
      this.st += dt; const a = K.snd.songAt(); if (a != null && this.play === 1) { const d = a - this.st; if (d > 1.5) this.st = a; else if (d > -1.5) this.st += max(-0.35 * dt, min(0.35 * dt, d)); }
      const c = SONG.find((s) => this.st >= s[0] && this.st < s[1]) || null; if (c !== this.cue) this.newCue(c); const b = Math.floor(this.st * BPS + 0.04); if (b > this.bi) { this.bi = b; this.beat(b); } const n = STARS.filter((s) => this.st >= s).length; if (n > this.n) { this.n = n; K.prog(n, this.N); K.snd.right(n - 1); K.fx.confetti(this.w(0, -2, 4.5), 40, 8); }
      if (this.st > END && this.play === 1) { this.play = 2; this.on = false; this.show = 1; K.pic(null); K.pad(null); const d = K.say(["godans"]); K.hero().play("cheer", d + 1); K.friendsDance(d + 2); K.snd.play("yay", 0.7); this.later(d + 0.3, () => { this.show = 0; this.finish(); }); }
    }
    // Alle robotter danser på samme slag. Dansens fart ligger i robottens ur, så uret stilles efter sangen
    const still = this.cue?.[2] === "still", beats = (this.play ? this.st : U.time.value) * BPS; if (still) this.hold ??= beats; else this.hold = null; const b = still ? this.hold : beats, m = this.mv; if (m && (m.t += dt) > m.d) this.mv = null;
    if (this.play !== 2) for (const r of K.robots()) { r.seed = b / 1.87 - U.time.value; if (r === K.hero() && m?.act) continue; const kl = m?.n === "klap" && m.t < m.d; r.act = kl ? ((b + 0.12) % 1 < 0.42 ? { n: "giggle", t: 0.4, dur: 9 } : { n: "hug", t: 0.4, dur: 9 }) : { n: "dance", t: 0.5, dur: 9 }; if (!still && (r !== K.hero() || !(r.moodT > 0))) r.setMood("joy", 0.3); }
    if (this.mv === null && m?.act) K.hero().act = null; if (RND() < dt * 5 && this.play && !still) { const p = this.w((RND() - 0.5) * 11, -3.5 + RND() * 5, 0.3); K.fx.add({ x: p.x, y: p.y, z: p.z, t: 7, vy: 1.6, s: 0.25, s1: 0.5, life: 1.6, r: 0, col: [[2, 0.6, 0.9], [0.5, 1.6, 2.2], [2, 1.5, 0.3]][(RND() * 3) | 0] }); }
  }
  // Trinene lægges oven på robottens egen dans. Vennerne laver de samme trin
  pose(r, hero) {
    const m = this.mv; if (!m || !this.play) return; const o = r.tilt, k = smooth(0, 0.18, m.t) * smooth(m.d, m.d - 0.2, m.t), b = this.st * BPS;
    if (m.n === "drej") o.rotation.y += smooth(0, 1, m.t / m.d) * TAU; if (m.n === "vrik") { const s = sin(b * TAU); o.rotation.y += PI * k; o.rotation.x -= 0.4 * k; o.rotation.z += 0.24 * k * s; o.position.x += 0.17 * k * s; } if (m.n === "klap") o.position.y += 0.07 * k * abs(sin(b * PI)); if (!hero && (m.n === "hop" || m.n === "hik")) o.position.y += sin(min(1, m.t / 0.6) * PI) * (m.n === "hop" ? 1.2 : 0.4);
  }
}
export const makeGames5 = (K) => ({ dans: new Dans(K) });
