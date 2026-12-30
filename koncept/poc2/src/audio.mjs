// Musik og effekter fra ElevenLabs (se audio/kilder.json). Alt ligger indlejret i filen, så spillet også virker uden net.
import themeB from "../audio/theme.mp3";
import partyB from "../audio/party.mp3";
import ambB from "../audio/amb.mp3";
import sfxB from "../audio/sfx.mp3";
import nightB from "../audio/night.mp3";
import spaceB from "../audio/space.mp3";
import loopsB from "../audio/loops.mp3";
import voxB from "../audio/vox.mp3";
import META from "../audio/sfx.json";
const SC = [0, 2, 4, 7, 9], rnd = Math.random, NOTE = { coin: 91.1, bloom: 62, piano: 84.1 }, MUS = 0.4, VOL = 1.6;
export class Sound {
  constructor() {
    this.on = true; this.combo = 0; this.ct = 0; this.b = {}; this.last = {}; this.played = {}; this.hums = {}; this.nk = 0; this.vq = null; this.vEnd = 0; this.said = {};
    // Afkodes med det samme, så lyden er klar til barnets første tryk
    const o = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 44100);
    this.ready = Promise.all(Object.entries({ sfx: sfxB, theme: themeB, amb: ambB, party: partyB, night: nightB, space: spaceB, loops: loopsB, vox: voxB }).map(([k, u8]) => new Promise((ok, no) => o.decodeAudioData(u8.slice().buffer, ok, no)).then((b) => {
      // Et klik forrest i sprite-filen afslører, hvor meget browserens mp3-afkoder forskyder lyden
      if (k === "sfx") { const d = b.getChannelData(0); let i = 0; while (i < 13000 && Math.abs(d[i]) < 0.35) i++; this.off = i < 13000 ? i / b.sampleRate - META.mark : 0; }
      this.b[k] = b; if (this.c) this.loops();
    }))).catch((e) => console.warn("Lyd kunne ikke afkodes", e));
  }
  start() {
    if (this.c) { if (this.c.state !== "running" && !document.hidden) this.c.resume(); return; }
    const c = (this.c = new (window.AudioContext || window.webkitAudioContext)()), G = (v, to) => { const g = c.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
    this.master = G(this.on ? VOL : 0, c.destination); this.out = c.createDynamicsCompressor(); this.out.threshold.value = -14; this.out.ratio.value = 5;
    // Blødt loft: selv når alt larmer på én gang, skratter det aldrig
    const pre = G(0.4, null), ws = c.createWaveShaper(), cv = new Float32Array(2049), top = 0.86 / VOL, kn = top * 0.7; for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 2.5, a = Math.abs(x); cv[i] = Math.sign(x) * (a < kn ? a : kn + (top - kn) * Math.tanh((a - kn) / (top - kn))); } ws.curve = cv; this.out.connect(pre); pre.connect(ws); ws.connect(this.master);
    const ir = c.createBuffer(2, c.sampleRate * 1.6, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = (rnd() * 2 - 1) * (1 - i / d.length) ** 3; }
    const rv = c.createConvolver(); rv.buffer = ir; rv.connect(this.out); this.rv = G(0.16, rv);
    this.duckG = G(1, this.out); this.mus = G(MUS, this.duckG); this.themeG = G(1, this.mus); this.nightG = G(0, this.mus); this.spaceG = G(0, this.mus); this.vox = G(0.95, this.out); this.fest = G(0, this.out); this.air = G(0.22, this.out); this.sfx = G(0.8, this.out); this.sfx.connect(this.rv);
    document.addEventListener("visibilitychange", () => (document.hidden ? c.suspend() : c.resume())); this.loops();
  }
  loops() {
    for (const [k, bus] of [["theme", this.themeG], ["amb", this.air], ["night", this.nightG], ["space", this.spaceG]]) if (this.b[k] && !this[k + "S"]) { const s = this.c.createBufferSource(), [a, e] = META.loop[k]; s.buffer = this.b[k]; s.loop = true; s.loopStart = a; s.loopEnd = e; s.connect(bus); s.start(); this[k + "S"] = s; }
  }
  // Løkker til dele i brug: kald hver ramme med ønsket styrke, så toner lyden selv ind og ud
  hum(n, v, p = 1) {
    const c = this.c, b = this.b.loops; if (!c || !b) return; let h = this.hums[n]; if (!h) { if (v < 0.01) return; const [a, e] = META.parts[n], s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; s.loopStart = a + this.off; s.loopEnd = e + this.off; g.gain.value = 0; s.connect(g).connect(n === "crick" ? this.out : this.sfx); s.start(0, a + this.off + rnd() * (e - a) * 0.9); h = this.hums[n] = { s, g, v: 0, p: 1 }; this.played[n] = 1; }
    if (Math.abs(h.v - v) > 0.004) { h.g.gain.setTargetAtTime(v, c.currentTime, v > h.v ? 0.05 : 0.12); h.v = v; } if (Math.abs(h.p - p) > 0.01) { h.s.playbackRate.setTargetAtTime(p, c.currentTime, 0.08); h.p = p; }
  }
  // Dag, nat og rum har hver sin musik
  setNight(k, sp = 0) { const id = sp ? 2 : k ? 1 : 0; if (!this.c || id === this.nk) return; this.nk = id; const t = this.c.currentTime, g = (n, v) => n.gain.setTargetAtTime(v, t, 0.5); g(this.themeG, id ? 0 : 1); g(this.nightG, id === 1 ? 1.25 : 0); g(this.spaceG, id === 2 ? 1.1 : 0); g(this.air, id ? 0 : 0.22); }
  /* Fortælleren siger én ting ad gangen. gap = mindste antal sekunder før samme sætning må komme igen,
     now = afbryd det, der bliver sagt, ellers venter sætningen på tur (kun den nyeste venter) */
  say(n, { gap = 12, now } = {}) {
    const c = this.c, b = this.b.vox, L = META.vox[n]; if (!c || !b || !L || c.state !== "running") return; const t = c.currentTime; if (t - (this.said[n] ?? -1e9) < gap) return;
    if (t < this.vEnd - 0.05) { if (!now) { this.vq = { n, gap, t }; return; } const o = this.vs; if (o) { o.g.gain.setTargetAtTime(0, t, 0.03); o.s.stop(t + 0.15); } }
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.connect(g).connect(this.vox); s.start(t + 0.06, L[0] + this.off, L[1]); this.vs = { s, g }; this.vEnd = t + L[1] + 0.2; this.said[n] = t; this.played["vox"] = (this.played["vox"] || 0) + 1; this.vq = null; this.duck(0.42, L[1]);
  }
  tick() { if (this.vq && this.c && this.c.currentTime > this.vEnd) { const q = this.vq; this.vq = null; if (this.c.currentTime - q.t < 5) this.say(q.n, q); } }
  mute(v) { this.on = !v; if (this.c) this.master.gain.setTargetAtTime(v ? 0 : VOL, this.c.currentTime, 0.05); }
  // Afspil en tilfældig variant (aldrig den samme to gange i træk) med lidt variation i tonehøjden
  play(n, v = 0.5, { p = 1, j = 0.05, at = 0, d } = {}) {
    const c = this.c, b = this.b.sfx; if (!c || !b || c.state !== "running") return; const L = META.map[n]; let i = (rnd() * L.length) | 0; if (L.length > 1 && i === this.last[n]) i = (i + 1) % L.length; this.last[n] = i; this.played[n] = (this.played[n] || 0) + 1;
    const [t0, len] = L[i], r = p * (1 + (rnd() - 0.5) * 2 * j), s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + at, dur = Math.min(len + 0.04, d || 9); s.buffer = b; s.playbackRate.value = r; g.gain.value = v; if (d) { g.gain.setValueAtTime(v, t + (dur / r) * 0.6); g.gain.linearRampToValueAtTime(0, t + dur / r); } s.connect(g).connect(this.sfx); s.start(t, t0 + this.off, dur);
  }
  note(n, m, v, at = 0) { this.play(n, v, { p: 2 ** ((m - NOTE[n]) / 12), j: 0, at }); }
  duck(k, d) { if (!this.c) return; const g = this.duckG.gain, t = this.c.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(k, t, 0.06); g.setTargetAtTime(1, t + d, 0.5); }
  step(f, run) { if (f !== "frog") this.play("step", 0.13 + run * 0.09, { p: f === "eagle" ? 1.25 : 1, j: 0.1 }); }
  hop() { this.play("boing", 0.2, { p: 1.35, j: 0.12 }); }
  boing(p = 1) { this.play("boing", 0.6, { p }); }
  land(v) { this.play("land", Math.min(0.8, 0.28 + v * 0.03), { j: 0.08 }); }
  whoosh(d = 0.5) { this.play("whoosh", 0.45, { p: d > 0.7 ? 0.8 : 1 }); }
  // Hver mønt i træk stiger på C-dur-pentatonen, så den altid passer til musikken
  coin() { const t = this.c?.currentTime || 0; this.combo = t - this.ct < 1.6 ? Math.min(this.combo + 1, 10) : 0; this.ct = t; const m = 79 + 12 * ((this.combo / 5) | 0) + [0, 2, 5, 7, 9][this.combo % 5]; this.note("coin", m, 0.4); }
  bloom() { const t = this.c?.currentTime || 0; if (t - (this.bt || 0) < 0.07) return; this.bt = t; this.note("bloom", 60 + SC[(rnd() * 5) | 0] + (rnd() < 0.5 ? 12 : 0), 0.2); }
  quack(p = 1) { this.play("quack", 0.42, { p: 1.08 * p }); }
  giggle() { this.play("giggle", 0.42); }
  chirp() { this.play("chirp", 0.26, { j: 0.09 }); }
  uhoh() { this.play("uhoh", 0.36); }
  morph() { this.play("morph", 0.55); }
  magnet(d = 1.2) { this.play("magnet", 0.5, { j: 0.02 }); if (d > 1.5) this.play("magnet", 0.45, { p: 1.12, j: 0, at: 0.75 }); }
  clang() { this.play("clang", 0.8, { j: 0.03 }); }
  splash() { this.play("splash", 0.7, { j: 0.1 }); }
  leaves() { this.play("leaves", 0.5, { j: 0.1 }); }
  flap() { this.play("flap", 0.5, { j: 0.1 }); }
  whale() { this.play("whale", 0.75, { j: 0.04 }); }
  fanfare() { this.duck(0.35, 1.2); this.play("fanfare", 0.6, { j: 0 }); }
  pop() { this.play("pop", 0.5, { j: 0.12 }); }
  bonk() { this.play("bonk", 0.4, { j: 0.12 }); }
  bounce(big, v) { this.play(big ? "land" : "bonk", v, { p: big ? 1.3 : 1.6, j: 0.1 }); }
  // Robotdelene
  punch() { this.play("punch", 0.8); this.play("whoosh", 0.3, { p: 1.4 }); }
  horn() { this.play("horn", 0.6, { j: 0.01 }); }
  spray() { this.play("splash", 0.2, { p: 1.4, j: 0.15 }); }
  blob() { this.play("blob", 0.4, { j: 0.2 }); }
  drill() { this.play("drill", 0.45); }
  balloon() { this.play("balloon", 0.6); }
  shatter() { this.play("shatter", 0.8); }
  stomp(v = 1) { this.play("stomp", 0.75 * v, { j: 0.08 }); }
  grow(up = 1) { this.play("grow", 0.6, { p: up ? 1 : 1.35 }); }
  bubble() { this.play("bubble", 0.4, { j: 0.2 }); }
  roar(p = 1) { this.play("roar", 0.65, { p }); }
  crack() { this.play("crack", 0.8); }
  alien() { this.play("alien", 0.5, { j: 0.12 }); }
  ufo() { this.play("ufo", 0.5); }
  rocket() { this.duck(0.5, 3); this.play("rocket", 0.8, { j: 0 }); }
  chime() { this.play("night", 0.6, { j: 0 }); }
  key(m, v = 0.7) { this.note("piano", m, v); }
  // Musikmaskinen: tromme på hvert skridt og en tone, der passer til musikken
  drum() { this.play("drum", 0.42, { j: 0.03 }); const s = [0, 2, 4, 2, 4, 2, 1, 0]; this.dn = ((this.dn || 0) + 1) % 8; this.note("piano", 72 + SC[s[this.dn]], 0.42); }
  beep(k) { this.note("coin", 84 + Math.round(k * 7), 0.1 + k * 0.14); }
  boom() { this.play("boom", 0.34, { j: 0.15 }); }
  // Finalen: temaet viger for festmusikken og kommer blødt tilbage
  party() {
    this.partyStop(); const c = this.c, b = this.b.party; if (!c || !b) return; const t = c.currentTime, s = (this.partyS = c.createBufferSource()), T = b.duration; s.buffer = b; s.connect(this.fest); s.start(t + 0.15);
    this.fest.gain.cancelScheduledValues(t); this.fest.gain.setTargetAtTime(0.85, t, 0.03); const g = this.mus.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0, t, 0.12); g.setTargetAtTime(MUS, t + T - 3, 1);
  }
  partyStop() { const s = this.partyS; if (!s) return; this.partyS = null; const t = this.c.currentTime; this.fest.gain.cancelScheduledValues(t); this.fest.gain.setTargetAtTime(0, t, 0.15); s.stop(t + 0.8); const g = this.mus.gain; g.cancelScheduledValues(t); g.setTargetAtTime(MUS, t, 0.4); }
}
