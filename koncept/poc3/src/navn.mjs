/* Barnets navn: skærmen, hvor en voksen skriver det, og hvordan stemmen siger det.
   Navnet gemmes kun i browseren. Kender stemmen ikke navnet, bruges enhedens egen danske stemme, og findes den ikke, siges navnet bare ikke */
import { META, LEN } from "./audio.mjs";
import VAR from "../audio/navne.json";
export const rens = (s) => (s || "").normalize("NFC").replace(/[^\p{L}\s'-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 14).toLowerCase().replace(/(^|[\s-])\p{L}/gu, (m) => m.toUpperCase());
const OM = { "Ö": "Ø", "Ä": "Æ" };
// Bogstaverne i det første navn, som de ligger i spillet: É bliver til E
export const bogst = (n) => { const l = [...rens(n).split(/[\s-]/)[0].toUpperCase()].map((c) => (/[ÆØÅ]/.test(c) ? c : OM[c] || c.normalize("NFD")[0])).filter((c) => /[A-ZÆØÅ]/.test(c)); return l.length > 1 ? l : []; };
const slaa = (s) => { const k = VAR[s] || s; return META.vox["N_" + k] ? k : null; };
export const nogle = (n) => { const s = rens(n).toLowerCase(); return s ? slaa(s) || slaa(s.split(/[\s-]/)[0]) : null; };
export const KENDTE = Object.keys(META.vox).filter((k) => /^N_[^_]+$/.test(k)).map((k) => rens(k.slice(2)));
export function makeNavn(H) {
  const { $, body } = H, el = $("#navn"), f = $("#navnf"), st = $("#navnst"), kort = $("#navn form"); let efter = null, sagt = 0, spurgt = 0, hilst = -1e9;
  const nu = () => H.mem().navn || "", kan = (n = nu()) => (!n ? 0 : nogle(n) ? 1 : H.snd.dansk() ? 2 : 0);
  // "@hurra" bliver til "Hurra for Carlo!". Er hele sætningen indtalt med navnet, bruges den, ellers sættes navnet efter
  function tag(l, n = nu()) { const m = kan(n); if (!m) return []; const k = nogle(n), nv = k ? "N_" + k : "tale:" + n; if (l === "" || l === "q" || l === "r") return [META.vox[nv + "_" + l] ? nv + "_" + l : nv]; const L = "nv_" + l; return META.vox[L + "|" + k] ? [L + "|" + k] : [L, nv]; }
  const status = () => { const n = rens(f.value), b = bogst(n); st.className = ""; if (!n) return void (st.textContent = ""); if (!b.length) { st.textContent = "Skriv mindst to bogstaver fra A til Å."; return; } const m = kan(n); st.className = m === 1 ? "ja" : ""; st.textContent = m === 1 ? "Stemmen kan sige " + n + "." : m === 2 ? "Navnet er ikke indtalt endnu. Enhedens egen stemme siger det." : "Navnet er ikke indtalt endnu. Spillet staver det, men siger det ikke."; };
  const maerke = () => { $("#navnb b").textContent = nu() || "Navn"; };
  function open(cb) { if (!el.hidden) return; efter = cb || null; spurgt = 1; sagt = 0; f.value = nu(); status(); el.hidden = false; body.classList.add("navngiv"); if (H.snd.c?.state === "running") spoerg(); setTimeout(() => f.focus({ preventScroll: true }), 60); }
  function spoerg() { if (sagt) return; sagt = 1; H.say(["navn_sp"]); }
  function luk(gem) { if (el.hidden) return; const m = H.mem(), n = rens(f.value); if (gem && n && !bogst(n).length) { H.bump(kort, "no"); return status(); } m.navn = gem ? n : m.navn || ""; H.save(); f.blur(); el.hidden = true; body.classList.remove("navngiv"); maerke(); H.snd.start(); const cb = efter; efter = null; if (gem && n) H.fest(); if (cb) return cb(); if (gem && n) { hilst = H.time(); H.say(["@hej"]); } }
  kort.addEventListener("submit", (e) => { e.preventDefault(); luk(true); }); $("#navnx").addEventListener("click", () => luk(false)); $("#navnl").addEventListener("click", () => { H.snd.start(); const n = rens(f.value); H.say(n && kan(n) ? tag("hej", n) : ["navn_sp"]); sagt = 1; f.focus({ preventScroll: true }); });
  for (const k of ["keydown", "keyup"]) el.addEventListener(k, (e) => { e.stopPropagation(); if (k === "keydown" && e.key === "Escape") luk(false); }); f.addEventListener("input", status); el.addEventListener("pointerdown", (e) => { H.snd.start(); H.snd.ready.then(() => setTimeout(() => !el.hidden && spoerg(), 150)); if (e.target === el) H.bump(kort, "no"); });
  $("#navnb").addEventListener("click", () => { H.snd.start(); open(); }); maerke();
  return {
    open, luk, tag, kan, nu, get aaben() { return !el.hidden; }, bog: () => { const b = bogst(nu()); return b.length ? b : [..."ROBOT"]; }, vis: () => (bogst(nu()).length ? nu().split(/[\s-]/)[0] : "Robot"),
    // Navnelegene spørger én gang, hvis der ikke er skrevet et navn
    mangler: () => !bogst(nu()).length && !spurgt, foerste: () => H.mem().navn === undefined && el.hidden,
    hej() { if (H.time() - hilst < 40) return null; hilst = H.time(); return "@hej"; },
  };
}
