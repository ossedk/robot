/* Farvel, robot: ikke en leg, men en rolig måde at stoppe på. Robotten er træt, barnet vinker tre gange, og robotten går i seng.
   Så sover hele spillet. Det kan en voksen ændre ved at holde solen nede, og ellers vågner robotten af sig selv efter to timer */
import { min, PI, smooth } from "../../poc2/src/core.mjs";
import { PIC, ICON, SOV } from "./billeder.mjs";
import { LEN } from "./audio.mjs";
export const HVIL = 2 * 3600e3, VINK = 3;
export function makeFarvel(K, H) {
  const { $, body } = H, el = $("#sov"), nat = H.games.nat, P = K.P, I = H.isl("nat"); let st = null, n = 0, t = 0, idle = 0, nag = 0, lock = 0, shh = 0, morgen = 0, hold = 0, sidst = 0, ev = [];
  el.insertAdjacentHTML("afterbegin", SOV); $("#bye").innerHTML = ICON.farvel; const later = (s, f) => ev.push({ t: s, f }), at = (x, z, y = 0) => nat.w(x, z, y), old = () => { const s = H.mem().sov; return !s || Date.now() - s > HVIL || Date.now() < s; };
  const all = (f) => { for (const r of K.robots()) f(r); }, sleepy = (d) => all((r) => r.setMood("sleepy", d));
  function start() {
    if (st || !H.free()) return; H.clear(); H.mode("bye"); st = "vink"; n = t = idle = nag = 0; lock = 1; ev = []; body.classList.add("bye"); nat.ryd(); nat.left = 1; const p = at(0, 3); P.pos.copy(p); P.I = I; P.yaw = I.a0 + PI; P.v.set(0, 0, 0); P.speed = 0; P.ground = true; P.fly = P.vy = 0;
    for (const k in H.friends) { const f = H.friends[k], s = H.slot(f, I); f.lp = null; f.I = I; f.pos.set(s.x, s.y, s.z); f.yaw = I.a0 + PI; f.next = 99; } H.cut(); K.dim(0.22); K.snd.rest(1, 3); sleepy(5); const h = K.hero(); later(0.5, () => { K.trick(h, "stretch"); sleepy(4); }); const d = K.say([0.4, "farvel0", 0.2, "farvel1"]); later(LEN("farvel0") + 0.8, () => { K.pic(PIC.vink()); lock = 0; }); later(d, () => (idle = 0));
  }
  // Hvert tryk er et vink. Efter det tredje går robotten i seng
  function wave() {
    if (lock) return; n++; lock = 1; idle = nag = 0; const h = K.hero(), p = h.headPos(); H.hush(); all((r) => { r.act = null; r.play("wave", 1.8); r.setMood("happy", 1.8); }); for (const k in H.friends) H.friends[k].next = 99; h.sp.sq.v = 3; K.snd.right(n - 1); K.fx.hearts(p, 6); K.fx.stars(p, 10); const last = n >= VINK; K.say(["farvel2", last ? "@farvel" : 0.2, last ? null : "farvel3"]); later(LEN("farvel2") + (last && K.navn.kan() ? 1.7 : 0.5), () => (last ? bed() : (lock = 0)));
  }
  function bed() {
    st = "seng"; t = 0; K.pic(null); sleepy(9); const h = K.hero(), d = K.say([0.2, "tak_idag"]); h.play("hug", 1.6); K.fx.hearts(h.headPos(), 12); K.costume({ hat: "nathue" }); K.snd.play("pfft", 0.4);
    later(d + 0.2, () => { const a = P.pos.clone(), b = at(0.55, -5.4, 1.95); K.snd.whoosh(0.5); st = "hop"; t = 0; hop = [a, b]; });
  }
  let hop = null;
  function sleep() {
    st = "putter"; nat.put2(); K.snd.play("pfft", 0.4); K.dim(0.85); all((r) => { r.act = null; }); later(0.8, () => K.snd.play("vugge", 0.5)); later(1.2, () => K.snd.play("snore", 0.5, { p: 0.8 }));
    // Et sidste lille fjols: den prutter i søvne
    later(3.2, () => { K.snd.play("pip", 0.45); nat.bo.v = 4; }); const d = LEN("sover"); later(4.4, () => K.say(["sover"])); later(4.4 + d, () => { const m = H.mem(); m.sov = Date.now(); H.save(); lay(); });
  }
  function lay(nu) { st = "sover"; t = 0; el.hidden = false; el.classList.toggle("nu", !!nu); body.classList.add("sov"); void el.offsetWidth; el.classList.add("in"); }
  // Kun Esc eller hjem-knappen, og kun før robotten er i seng
  function cancel() { if (st !== "vink") return; slut(); K.say([0.4, "where"]); H.back(); }
  function slut() { st = null; ev = []; H.hush(); K.pic(null); K.dim(0); K.snd.rest(0, 1); K.costume(null); nat.idleSet(); body.classList.remove("bye", "sov"); el.hidden = true; el.classList.remove("in", "nu", "shh"); all((r) => { r.setMood("happy", 1.5); }); for (const k in H.friends) H.friends[k].next = 2; }
  function wake() {
    if (st !== "sover") return; delete H.mem().sov; H.save(); const spil = H.mode() === "bye"; slut(); K.snd.rest(0, 0.5); K.snd.play("morph", 0.5); if (!spil) { morgen = 1; K.say([K.navn.hej(), "godmorgen"]); all((r) => r.play("stretch", 1.6)); return; }
    H.cut(); H.back(); K.say([0.5, "@hej", "godmorgen"]); K.hero().play("cheer", 2); all((r) => r.setMood("joy", 3));
  }
  function hush() { const now = performance.now(); if (now - sidst < 3500) return; sidst = now; el.classList.remove("shh"); void el.offsetWidth; el.classList.add("shh"); setTimeout(() => el.classList.remove("shh"), 520); H.hush(); K.say([++shh % 3 ? "shh" : "senere"]); }
  const awake = () => { if (st === "sover" && old()) { wake(); return true; } return false; };
  $("#bye").addEventListener("click", () => { K.snd.start(); start(); }); el.addEventListener("pointerdown", (e) => { e.preventDefault(); K.snd.start(); if (awake() || e.target.id === "vaek") return; hush(); }); document.addEventListener("visibilitychange", () => { if (!document.hidden) awake(); });
  { const b = $("#vaek"), off = () => { clearTimeout(hold); hold = 0; b.classList.remove("dn"); }; b.addEventListener("pointerdown", (e) => { b.setPointerCapture?.(e.pointerId); off(); b.classList.add("dn"); hold = setTimeout(() => { off(); wake(); }, 3000); }); for (const k of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(k, off); b.addEventListener("contextmenu", (e) => e.preventDefault()); }
  // Åbnes spillet igen, mens robotten sover, så sover den stadig
  if (H.mem().sov) { if (old()) { delete H.mem().sov; H.save(); morgen = 1; } else lay(1); }
  return {
    start, wake, cancel, get on() { return !!st; }, get st() { return st; }, get n() { return n; }, get dark() { return st === "sover" && t > 24 && !K.talking(); },
    tap() { if (st === "vink") wave(); else if (st === "sover") { if (!awake()) hush(); } }, repeat() { if (st === "vink") { idle = 0; K.say(["farvel1"]); } }, morning() { if (!morgen) return null; morgen = 0; return "godmorgen"; },
    step(dt) {
      if (!st) return; t += dt; for (let i = ev.length - 1; i >= 0; i--) if ((ev[i].t -= dt) <= 0) ev.splice(i, 1)[0].f(); if (H.mode() !== "bye") return;
      // Vinker ingen, minder robotten om det to gange, og så går den i seng af sig selv
      if (st === "vink" && !lock) { if (!K.talking()) idle += dt; if (idle > 8) { idle = 0; if (++nag > 2) { lock = 1; return bed(); } K.hero().play("wave", 1.6); K.say(["farvel1"]); } }
      if (st === "hop") { const u = min(1, t / 0.9), [a, b] = hop; P.pos.lerpVectors(a, b, u); P.pos.y += 4 * 1.6 * u * (1 - u); K.hero().flip = smooth(0.2, 0.85, u) * PI * 2; if (u >= 1) { K.hero().flip = 0; hop = null; sleep(); } }
    },
  };
}
