/* Robotværkstedet: vælg tøj med store billedknapper eller pilene. Robotten beholder tøjet på i alle de andre lege.
   Der er intet facit. Alt, barnet vælger, bliver rost, og nogle ting får robotten til at grine */
import { T, V, M, rbox, cyl, sph, extr, tube, PI, TAU, sin, cos, abs, min, max, smooth, damp } from "../../poc2/src/core.mjs";
import { mesh } from "./ting.mjs";
import { eyes } from "./ting2.mjs";
import { Game } from "./lege.mjs";
import { KINDS, TOEJ, NAVN, FARVE } from "./toej.mjs";
const RND = Math.random, pick = (l) => l[(RND() * l.length) | 0], FUN = ["naese", "skaeg", "sutter", "badering", "kanin", "pants", "skoert"], LOOKS = { krone: "wow", kappe: "cheer", medalje: "cheer", sol: "dance", skoert: "dance", fest: "dance" };
// Værkstedet: et lille hus med stribet markise, et kæmpetandhjul, et spejl og en tøjstang
const hus = () => mesh("vaerksted", (b) => {
  const w = { c: 0x2fb5a8, r: 0.6 }, y = { c: 0xffc21a, r: 0.35 }, r = { c: 0xf5333d, r: 0.5 }, h = { c: 0xfff6e4, r: 0.5 }; b.add(rbox(7.6, 4.3, 0.4, 0.14), w, M(0, 2.15, 0)); for (let i = 0; i < 6; i++) b.add(rbox(0.05, 4, 0.03, 0.01), { c: 0x239286, r: 0.7 }, M((i - 2.5) * 1.25, 2.1, 0.21));
  for (let i = 0; i < 9; i++) { b.add(rbox(0.93, 0.12, 1.5, 0.05), i % 2 ? h : r, M((i - 4) * 0.92, 4.25, 0.6, 0.42)); b.add(cyl(0.46, 0.12, 0.46, 24, 0.04), i % 2 ? h : r, M((i - 4) * 0.92, 3.95, 1.26, PI / 2)); }
  for (const s of [-1, 1]) b.add(cyl(0.16, 4.4, 0.16, 18, 0.04), y, M(s * 3.95, 2.2, 0.1)); for (let i = 0; i < 9; i++) b.add(sph(0.13, 14, 10), { c: [0xffe27a, 0xff8ac0, 0x9fe8ff][i % 3], k: 11.3 }, M((i - 4) * 0.92, 4.72, 0.2));
});
const gear = () => mesh("tandhjul", (b) => { const s = new T.Shape(), n = 10; for (let i = 0; i < n * 4; i++) { const a = (i / (n * 4)) * TAU, q = i % 4 < 2 ? 1 : 0.76; s[i ? "lineTo" : "moveTo"](cos(a) * q, sin(a) * q); } s.closePath(); b.add(extr(s, 0.22, 0.06), { c: 0xffc21a, r: 0.3, w: 0.3 }); b.add(cyl(0.56, 0.36, 0.56, 40, 0.05), { c: 0xffffff, r: 0.4 }, M(0, 0, 0.12, PI / 2)); eyes(b, 0.2, 0.08, 0.32, 0.15); b.add(tube(Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - 0.5) * 2; return V(sin(a) * 0.24, -0.1 - cos(a) * 0.16, 0.32); }), 0.04, 14, 8), { c: 0x2b303a }); });
const spejl = () => mesh("spejl", (b) => { b.add(sph(1, 40, 24), { c: 0xffc21a, r: 0.3 }, M(0, 1.7, 0, 0, 0, 0, 0.78, 1.32, 0.12)); b.add(sph(1, 40, 24), { c: 0xcfeaff, r: 0.04, m: 0.9 }, M(0, 1.7, 0.05, 0, 0, 0, 0.64, 1.16, 0.1)); b.add(rbox(0.07, 0.9, 0.02, 0.01), { c: 0xffffff, k: 11.2 }, M(-0.22, 1.9, 0.15, 0, 0, -0.5)); for (const s of [-1, 1]) b.add(cyl(0.08, 1, 0.1, 12), { c: 0x9a5a2c, r: 0.6 }, M(s * 0.45, 0.35, -0.08, 0, 0, s * 0.35)); });
const stang = () => mesh("toejstang", (b) => { const st = { c: 0xaeb7c2, r: 0.25, m: 0.9 }; b.add(cyl(0.06, 2.7, 0.06, 14), st, M(0, 2.25, 0, 0, 0, PI / 2)); for (const s of [-1, 1]) { b.add(cyl(0.06, 2.2, 0.06, 14), st, M(s * 1.25, 1.15, 0)); b.add(rbox(0.12, 0.1, 0.9, 0.04), st, M(s * 1.25, 0.06, 0)); } [0xff5a7a, 0xffd21e, 0x2a8cff, 0x35c957].forEach((c, i) => { const x = (i - 1.5) * 0.58, m = { c, r: 0.75 }; b.add(rbox(0.2, 1, 0.62, 0.08), m, M(x, 1.55, 0)); for (const s of [-1, 1]) b.add(rbox(0.18, 0.46, 0.24, 0.07), m, M(x, 1.8, s * 0.38, s * -0.5)); b.add(rbox(0.215, 0.13, 0.63, 0.04), { c: 0xffffff, r: 0.7 }, M(x, 1.42, 0)); }); });
const podie = () => mesh("podie", (b) => { b.add(cyl(1.55, 0.14, 1.65, 56, 0.04), { c: 0xffc21a, r: 0.35 }); b.add(cyl(1.3, 0.16, 1.3, 56, 0.02), { c: 0xffffff, r: 0.45 }, M(0, 0.01, 0)); b.add(cyl(0.95, 0.17, 0.95, 48, 0.02), { c: 0xff62ae, r: 0.45 }, M(0, 0.02, 0)); });
const $ = (s) => document.querySelector(s), svg = (s) => `<svg viewBox="0 0 100 100">${s}</svg>`, ST = 'stroke="#12325b" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"', hex = (c) => "#" + c.toString(16).padStart(6, "0");
const BAR = svg(`<path d="M50 20V9" ${ST}/><circle cx="50" cy="8" r="6" fill="#ff3b6b"/><rect x="14" y="22" width="72" height="60" rx="20" fill="#c9d6e4" ${ST}/><rect x="23" y="33" width="54" height="37" rx="13" fill="#12325b"/><ellipse cx="38" cy="50" rx="6" ry="9" fill="#5ff0ff"/><ellipse cx="62" cy="50" rx="6" ry="9" fill="#5ff0ff"/>`), POT = (c) => svg(`<path d="M20 38h60l-6 50H26z" fill="#e7eef6" ${ST}/><ellipse cx="50" cy="38" rx="30" ry="11" fill="${c}" ${ST}/><path d="M24 42c2 26 14 26 13 4 1 18 12 17 12 3 1 34 15 32 14 1 2 12 11 10 13-8z" fill="${c}"/><path d="M20 36C24 2 76 2 80 36" fill="none" ${ST}/>`), BOW = svg(`<defs><linearGradient id="rgb"><stop offset="0" stop-color="#f0262e"/><stop offset=".35" stop-color="#ffc814"/><stop offset=".65" stop-color="#2fbf45"/><stop offset="1" stop-color="#2a86f5"/></linearGradient></defs>` + POT("url(#rgb)").replace(/<\/?svg[^>]*>/g, ""));
const DICE = svg(`<rect x="14" y="14" width="72" height="72" rx="18" fill="#fff" ${ST} transform="rotate(-9 50 50)"/><g fill="#ff3b6b"><circle cx="33" cy="35" r="8"/><circle cx="50" cy="50" r="8"/><circle cx="67" cy="65" r="8"/><circle cx="64" cy="31" r="8"/><circle cx="36" cy="69" r="8"/></g>`), OK = svg(`<path d="M18 54 41 77 84 26" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>`);
class Vaerk extends Game {
  constructor(K) {
    super(K, "vaerk"); this.drive = 1; this.big = 1.35; this.near = 8; this.stage = { e: 0.22 }; this.H = new T.Group(); this.G.add(this.H); const p = (o, x, z, y = 0) => this.put(o, x, z, y, this.H); p(hus(), 0, -4.3); this.R = p(gear(), 0, -4.0, 5.5); p(spejl(), -2.5, -3.3).rotation.y = 0.25; p(stang(), 2.1, -3.2).rotation.y = -0.2; this.D = p(podie(), 0, 1); this.kind = "hat"; this.X = 0; this.build();
  }
  get tall() { return innerWidth < innerHeight; }
  get hero0() { return [this.tall ? 0 : -2.9, 1]; }
  // I bredformat står robotten til venstre for knapperne, i højformat over dem
  pts() { const t = this.tall, l = t ? [[-2.6, 0, 0], [2.6, 0, 0], [0, -7, 1], [0, 4.2, 1]] : [[-5.4, 0, 1], [5.4, 0, 1], [-2.9, -0.6, 1.6], [-2.9, 4, 1]]; return l.map(([x, y, z]) => { const [a, b] = this.K.W.at(this.I, x, z); return V(a, this.I.y + y, b); }); }
  // På høje skærme fylder knapperne den nederste halvdel, så robotten skal stå i den øverste
  frame2() { return this.tall ? [0.76, 1] : null; }
  keysOut() {} step() {}
  build() {
    const e = (this.el = $("#shop")), pics = this.K.icons, T0 = { hat: "krone", face: "stjerne", neck: "sloejfe", waist: "skoert", feet: "shoe" }, img = (n) => `<img alt="" draggable="false" src="${pics[n]}">`;
    e.innerHTML = `<div id="st">${KINDS.map((k) => `<button data-t="${k}" aria-label="${{ hat: "Hatte", face: "Briller og næser", neck: "Om halsen", waist: "Om maven", feet: "Sko", col: "Maling" }[k]}">${k === "col" ? BOW : img(T0[k])}</button>`).join("")}</div><div id="sg"></div><div id="sb"><button id="sr" aria-label="Overraskelse">${DICE}<kbd data-k="Space"><svg viewBox="0 0 60 24"><path d="M6 6v12h48V6" fill="none" stroke="#12325b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg></kbd></button><button id="so" aria-label="Færdig">${OK}<kbd data-k="Enter"><svg viewBox="0 0 60 60"><path d="M50 10v24H14M26 20 12 34l14 14" fill="none" stroke="#12325b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg></kbd></button></div>`;
    this.img = (n) => (FARVE[n] != null ? POT(hex(FARVE[n])) : img(n)); const on = (el, f) => el.addEventListener("click", () => { this.K.snd.start(); this.K.awake(); f(); }); e.querySelectorAll("#st button").forEach((b) => on(b, () => this.tab(b.dataset.t))); on($("#sr"), () => this.surprise()); on($("#so"), () => this.enter());
  }
  tab(k, quiet) {
    this.kind = k; this.el.querySelectorAll("#st button").forEach((b) => b.classList.toggle("on", b.dataset.t === k)); const g = $("#sg"); g.innerHTML = [null, ...TOEJ[k]].map((n) => `<button data-n="${n || ""}" aria-label="${n ? NAVN[n] : "Tag af"}">${n ? this.img(n) : BAR}</button>`).join(""); g.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { this.K.snd.start(); this.K.awake(); this.choose(b.dataset.n || null); })); this.mark(); if (!quiet) this.K.snd.pop();
  }
  mark() { const w = this.K.toej()[this.kind] || ""; $("#sg").querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.n === w)); }
  setup() { this.N = 0; this.intro = ["t0"]; this.cnt = 0; this.pk = {}; this.idle = 0; this.mv = null; this.tab("hat", 1); this.el.hidden = false; this.away2 = 0; document.body.classList.add("shop"); }
  next() {}
  idleSet() { this.mv = null; if (this.el) this.el.hidden = true; document.body.classList.remove("shop"); }
  end() { this.el.hidden = true; }
  repeat() { this.K.say(["t0"]); }
  get free() { return this.on && !this.done; }
  // Pilene: op og ned skifter slags, venstre og højre skifter tøjet
  arrow(k) {
    if (!this.free) return; if (k === "ArrowUp" || k === "ArrowDown") { const i = KINDS.indexOf(this.kind) + (k === "ArrowDown" ? 1 : -1); return this.tab(KINDS[(i + KINDS.length) % KINDS.length]); }
    const l = [null, ...TOEJ[this.kind]], i = l.indexOf(this.K.toej()[this.kind] || null) + (k === "ArrowRight" ? 1 : -1); this.choose(l[(i + l.length) % l.length], 1);
  }
  get press() { return this.free; }
  honk() { this.surprise(); }
  go() { if (!this.free) return; const { K } = this; K.hero().play("dance", 1.6); K.hero().setMood("joy", 1.6); K.snd.giggle(); K.fx.hearts(K.hero().headPos(), 4); }
  // Et tryk på det, robotten allerede har på, tager det af igen
  choose(n, keep) {
    if (!this.free) return; const { K } = this, k = this.kind, h = K.hero(), w = K.toej(), old = w[k] || null; this.idle = 0; if (n === old && !keep) n = null; K.wear(k, n); this.mark(); this.lock = 0; this.ev.length = 0;
    if (!n) { K.snd.play("pfft", 0.4); h.sp.sq.v = -4; h.setMood(old ? "joy" : "happy", 0.9); if (old && RND() < 0.4) { h.play("giggle", 0.9); K.snd.giggle(); } return; }
    this.cnt++; const p = h.headPos().clone(); this.mv = { t: 0, d: n === "kappe" ? 2.4 : 0.75, back: n === "kappe" }; K.snd.whoosh(0.4); this.later(0.28, () => { K.snd.clang(); K.fx.stars(p, 20); }); h.sp.sq.v = -5; const fun = FUN.includes(n), c = this.cnt % 4 === 0, d = K.say([k === "col" ? "is_" + n : "ty_" + n, c ? 0.15 : null, c ? (fun ? "t_hihi" : "t_flot") : null]);
    if (fun) { h.setMood("joy", 2); this.later(0.8, () => { h.play("giggle", 1.2); K.snd.play("kids", 0.5); }); K.cheer("giggle", 1.4); } else { h.setMood("star", 2); this.later(0.8, () => h.play(LOOKS[n] || "cheer", 1.5)); K.cheer("cheer", 1.3); } if (c) { K.fx.confetti(p, 50, 7); K.snd.play("yay", 0.45, { at: d * 0.5 }); } if (n === "badering" || n === "sutter") this.later(1, () => K.snd.play("pip", 0.6));
    if (k === "col") K.fx.ring(p, [1.6, 1.2, 0.8], 4);
  }
  // Terningen: et helt sæt på én gang. Der er altid noget på hovedet, så man kan se forskel
  surprise() {
    if (!this.free || this.busy > 0) return; const { K } = this, h = K.hero(), w = K.toej(); this.busy = 0.9; this.idle = 0; this.cnt++; for (const k of KINDS) { const l = TOEJ[k].filter((n) => n !== w[k]); K.wear(k, k === "hat" || RND() < 0.72 ? pick(l) : null); } this.mark(); this.mv = { t: 0, d: 0.9, n: 2 }; h.sp.sq.v = 6; const p = h.headPos().clone(); K.snd.whoosh(0.7); K.snd.morph(); K.fx.confetti(p, 60, 8); K.fx.stars(p, 30); h.setMood("joy", 2.4);
    this.ev.length = 0; this.later(0.9, () => { h.play("giggle", 1.4); K.snd.play("kids", 0.6); if (this.cnt % 3 === 0) K.spas.toot(h, 1, { v: 0.7, up: 4 }); }); K.cheer("giggle", 1.8); K.say([0.3, this.cnt % 2 ? "t_hihi" : "t_flot"]);
  }
  // Færdig: en tur på catwalken og stort bifald
  enter() { if (!this.free) return; const { K } = this; this.on = false; this.show = 1; this.el.hidden = true; this.mv = { t: 0, d: 1.6, n: 2 }; this.ev.length = 0; const d = K.say(["t_klar", 0.1, "t_flot"]), h = K.hero(); h.setMood("star", d + 1); K.cheer("cheer", d + 1); K.snd.play("yay", 0.7); K.fx.confetti(h.headPos().clone(), 70, 8); this.later(d + 0.2, () => { this.show = 0; this.finish(); }); }
  tick(t, dt) {
    const { K } = this; this.R.rotation.z = -t * 0.5; const x = this.tall ? 0 : -2.9; if (this.X !== x) { this.X = x; this.H.position.x = x; } this.busy = max(0, (this.busy || 0) - dt); if (this.mv && (this.mv.t += dt) > this.mv.d) this.mv = null; if (!this.on) return;
    // Vendes skærmen, hopper robotten med over på podiet
    const q = this.w(...this.hero0); if ((this.away2 = Math.hypot(q.x - K.P.pos.x, q.z - K.P.pos.z) > 0.7 ? (this.away2 || 0) + dt : 0) > 1.4) { this.away2 = 0; K.to(this.I, q.x, q.z); }
    const a = K.arrows4(); for (const k in a) if (!a[k]) this.pk[k] = 0; if (!K.talking()) this.idle += dt; if (this.idle > 14) { this.idle = 0; const l = $("#sg").children, b = l[1 + ((RND() * (l.length - 1)) | 0)]; b.classList.remove("vink"); void b.offsetWidth; b.classList.add("vink"); if (this.cnt === 0) this.repeat(); }
  }
  pose(r, hero) { const m = this.mv; if (!m || !hero) return; const u = m.t / m.d; r.tilt.rotation.y += m.back ? PI * smooth(0, 0.2, u) + PI * smooth(0.75, 1, u) : smooth(0, 1, u) * TAU * (m.n || 1); }
}
export const makeGames6 = (K) => ({ vaerk: new Vaerk(K) });
