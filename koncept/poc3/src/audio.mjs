// Lyden: ny fortæller, dyr og musik fra ElevenLabs (audio/kilder.json) og effekterne fra POC 2. Alt ligger i filen
import themeB from "../audio/theme.mp3";
import voxB from "../audio/vox.mp3";
import sfx3B from "../audio/sfx.mp3";
import dansB from "../audio/dans.mp3";
import M3 from "../audio/meta.json";
import partyB from "../../poc2/audio/party.mp3";
import ambB from "../../poc2/audio/amb.mp3";
import sfxB from "../../poc2/audio/sfx.mp3";
import M2 from "../../poc2/audio/sfx.json";
export const META = { mark: M2.mark, loop: { theme: M3.theme, amb: M2.loop.amb }, vox: M3.vox, map: M2.map, map3: M3.map };
export const LEN = (n) => META.vox[n]?.[1] || 0, SLEN = (n) => (META.map3[n] || META.map[n])?.[0][1] || 0.5;
const SC = [0, 2, 4, 7, 9], rnd = Math.random, NOTE = { coin: 91.1, bloom: 62, piano: 84.1 }, MUS = 0.4, VOL = 1.6;
export class Sound {
  constructor() {
    this.on = true; this.combo = 0; this.ct = 0; this.b = {}; this.last = {}; this.played = {}; this.hums = {}; this.nk = 0; this.vq = null; this.vEnd = 0; this.said = {};
    // Afkodes med det samme, så lyden er klar til barnets første tryk
    const o = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 44100);
    this.ready = Promise.all(Object.entries({ sfx: sfxB, sfx3: sfx3B, theme: themeB, amb: ambB, party: partyB, vox: voxB, dans: dansB }).map(([k, u8]) => new Promise((ok, no) => o.decodeAudioData(u8.slice().buffer, ok, no)).then((b) => {
      // Et klik forrest i sprite-filen afslører, hvor meget browserens mp3-afkoder forskyder lyden
      if (k === "sfx" || k === "sfx3") { const d = b.getChannelData(0); let i = 0; while (i < 13000 && Math.abs(d[i]) < 0.35) i++; this[k === "sfx" ? "off" : "off3"] = i < 13000 ? i / b.sampleRate - META.mark : 0; }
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
    this.duckG = G(1, this.out); this.mus = G(MUS, this.duckG); this.themeG = G(1, this.mus); this.vox = G(0.95, this.out); this.fest = G(0, this.out); this.air = G(0.22, this.out); this.sfx = G(0.8, this.out); this.sfx.connect(this.rv);
    document.addEventListener("visibilitychange", () => (document.hidden ? c.suspend() : c.resume())); this.loops();
  }
  loops() {
    for (const [k, bus] of [["theme", this.themeG], ["amb", this.air]]) if (this.b[k] && !this[k + "S"]) { const s = this.c.createBufferSource(), [a, e] = META.loop[k]; s.buffer = this.b[k]; s.loop = true; s.loopStart = a; s.loopEnd = e; s.connect(bus); s.start(); this[k + "S"] = s; }
  }
  /* Fortælleren siger én ting ad gangen. gap = mindste antal sekunder før samme sætning må komme igen,
     now = afbryd det, der bliver sagt, ellers venter sætningen på tur (kun den nyeste venter) */
  say(n, { gap = 12, now } = {}) {
    const c = this.c, b = this.b.vox, L = META.vox[n]; if (!c || !b || !L || c.state !== "running") return; const t = c.currentTime; if (t - (this.said[n] ?? -1e9) < gap) return;
    if (t < this.vEnd - 0.05) { if (!now) { this.vq = { n, gap, t }; return; } const o = this.vs; if (o) { o.g.gain.setTargetAtTime(0, t, 0.03); o.s.stop(t + 0.15); } }
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.connect(g).connect(this.vox); s.start(t + 0.06, L[0] + (this.off3 ?? this.off), L[1]); this.vs = { s, g }; this.vEnd = t + L[1] + 0.2; this.said[n] = t; this.played["vox"] = (this.played["vox"] || 0) + 1; this.vq = null; this.duck(0.42, L[1]);
  }
  // Musikken og fuglene toner ud, når robotten sover, og ind igen, når den vågner
  rest(v, s = 2) { if (!this.c) return; const t = this.c.currentTime; for (const [g, k] of [[this.themeG, 1], [this.air, 0.22]]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v ? 0 : k, t, s); } }
  // Enhedens egen danske stemme til navne, der ikke er indtalt. Kun stemmer, der ligger på selve enheden
  dansk() { try { return window.speechSynthesis?.getVoices().find((v) => /^da/i.test(v.lang) && v.localService) || null; } catch { return null; } }
  tale(s) { const v = this.dansk(); if (!v || !this.on || document.hidden) return; const u = new SpeechSynthesisUtterance(s); u.voice = v; u.lang = v.lang; u.rate = 0.95; u.pitch = 1.2; this.duck(0.42, 1); speechSynthesis.speak(u); }
  hush() { if (window.speechSynthesis?.speaking) speechSynthesis.cancel(); const o = this.vs; this.vq = null; if (o && this.c) { const t = this.c.currentTime; if (t < this.vEnd) { o.g.gain.setTargetAtTime(0, t, 0.03); o.s.stop(t + 0.15); this.vEnd = t; } } }
  right(k = 0) { this.play("right", 0.75, { p: 2 ** (Math.min(k, 7) / 12), j: 0 }); }
  tick() { if (this.vq && this.c && this.c.currentTime > this.vEnd) { const q = this.vq; this.vq = null; if (this.c.currentTime - q.t < 5) this.say(q.n, q); } }
  mute(v) { this.on = !v; if (this.c) this.master.gain.setTargetAtTime(v ? 0 : VOL, this.c.currentTime, 0.05); }
  // Afspil en tilfældig variant (aldrig den samme to gange i træk) med lidt variation i tonehøjden
  play(n, v = 0.5, { p = 1, j = 0.05, at = 0, d } = {}) {
    const c = this.c, b = this.b[META.map3[n] ? "sfx3" : "sfx"]; if (!c || !b || c.state !== "running") return; const own = META.map3[n], L = own || META.map[n]; if (!L) return; let i = (rnd() * L.length) | 0; if (L.length > 1 && i === this.last[n]) i = (i + 1) % L.length; this.last[n] = i; this.played[n] = (this.played[n] || 0) + 1;
    const [t0, len] = L[i], r = p * (1 + (rnd() - 0.5) * 2 * j), s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + at, dur = Math.min(len + 0.04, d || 9); s.buffer = b; s.playbackRate.value = r; g.gain.value = v; if (d) { g.gain.setValueAtTime(v, t + (dur / r) * 0.6); g.gain.linearRampToValueAtTime(0, t + dur / r); } s.connect(g).connect(this.sfx); s.start(t, t0 + (own ? this.off3 : this.off), dur);
  }
  note(n, m, v, at = 0) { this.play(n, v, { p: 2 ** ((m - NOTE[n]) / 12), j: 0, at }); }
  duck(k, d) { if (!this.c) return; const g = this.duckG.gain, t = this.c.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(k, t, 0.06); g.setTargetAtTime(1, t + d, 0.5); }
  step(f, run) { if (f !== "frog") this.play("step", 0.13 + run * 0.09, { p: f === "eagle" ? 1.25 : 1, j: 0.1 }); }
  // Rulles motor: én blød løkke, som følger farten
  motor(v, n = "motor") { const c = this.c, b = this.b.sfx3; if (!c || !b) return; if (this.mo && this.mo.n !== n) { if (v < 0.05) { n = this.mo.n; } else { this.mo.g.gain.setTargetAtTime(0, c.currentTime, 0.05); this.mo.s.stop(c.currentTime + 0.4); this.mo = null; } } const L = META.map3[n]?.[0]; if (!L) return; if (!this.mo) { if (v < 0.05) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; s.loopStart = L[0] + this.off3; s.loopEnd = s.loopStart + L[1]; g.gain.value = 0; s.connect(g).connect(this.sfx); s.start(0, s.loopStart); this.mo = { s, g, v: 0, n }; } const m = this.mo; if (Math.abs(m.v - v) < 0.03 && !(v === 0 && m.v)) return; m.v = v; m.g.gain.setTargetAtTime(v * 0.34, c.currentTime, 0.08); m.s.playbackRate.setTargetAtTime(0.8 + v * 0.55, c.currentTime, 0.12); }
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
  // Dansesangen: temaet viger, og legen kan spørge, hvor langt sangen er nået
  song() { this.songStop(); const c = this.c, b = this.b.dans; if (!c || !b || c.state !== "running") return; const t = c.currentTime, s = c.createBufferSource(), g = c.createGain(); g.gain.value = 0.62; s.buffer = b; s.connect(g).connect(this.out); s.start(t + 0.05); this.sg = { s, g, t: t + 0.05 }; this.mus.gain.cancelScheduledValues(t); this.mus.gain.setTargetAtTime(0, t, 0.12); this.played.dans = (this.played.dans || 0) + 1; }
  songAt() { return this.sg && this.c.state === "running" ? this.c.currentTime - this.sg.t - (this.c.outputLatency || 0) : null; }
  songStop() { const o = this.sg; if (!o) return; this.sg = null; const t = this.c.currentTime; o.g.gain.setTargetAtTime(0, t, 0.12); o.s.stop(t + 0.7); this.mus.gain.cancelScheduledValues(t); this.mus.gain.setTargetAtTime(MUS, t, 0.5); }
  partyStop() { const s = this.partyS; if (!s) return; this.partyS = null; const t = this.c.currentTime; this.fest.gain.cancelScheduledValues(t); this.fest.gain.setTargetAtTime(0, t, 0.15); s.stop(t + 0.8); const g = this.mus.gain; g.cancelScheduledValues(t); g.setTargetAtTime(MUS, t, 0.4); }
}
