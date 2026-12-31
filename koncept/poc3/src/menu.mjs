/* Menuen med alle lege. På øen ligger der kun fire store knapper: alle lege, min robot, næste leg og hop.
   Legene ligger i fem grupper med højst otte ad gangen, så barnet kan nøjes med at kigge på billederne */
import { ICON } from "./billeder.mjs";
import { ROW, LAB } from "./lege.mjs";
export const GRUPPER = [
  ["Tal og farver", "number", ["count", "number", "most", "color", "mix", "shape", "size"]],
  ["Bogstaver", "abc", ["abc", "spell", "navnrak", "navnbil", "navnfly", "animal", "body", "act"]],
  ["Fjollerier", "bean", ["bean", "dress", "feed", "hide", "feel", "vaerk", "dans", "music"]],
  ["Kør selv", "brand", ["brand", "politi", "tog", "rulle"]],
  ["Rolleleg", "pirat", ["pirat", "dino", "pizza", "bad", "pop", "nat", "nyt"]],
];
const KORT = { count: "Tælle", color: "Farver", shape: "Former", size: "Stor og lille", animal: "Dyr", music: "Musik", mix: "Bland farver", number: "Tal", body: "Kroppen", act: "Du bestemmer", bean: "Prutbønner", dress: "Tøj på", feed: "Giv mad", hide: "Gemmeleg", abc: "ABC", most: "Flest", feel: "Følelser", spell: "Byg et ord", pop: "Popcorn", rulle: "Rulle", brand: "Brandbil", politi: "Politibil", tog: "Tog", dans: "Dans", vaerk: "Klæd ud", bad: "Badekar", pirat: "Pirater", dino: "Dinosaur", nat: "Godnat", pizza: "Pizza", navnrak: "Navneraket", navnbil: "Navnebil", navnfly: "Navnefly", nyt: "Nytår" };
export const gruppe = (id) => GRUPPER.findIndex((g) => g[2].includes(id));
const kbd = (k, t) => `<kbd data-k="${k}">${t}</kbd>`;
export function makeMenu(H) {
  const { $, $$, body } = H, el = $("#lege"), map = $("#map"), faner = $("#lt"); let cur = null;
  GRUPPER.forEach(([navn, ikon], i) => { const b = document.createElement("button"); b.dataset.f = i; b.innerHTML = ICON[ikon] + `<b>${navn}</b>` + kbd("Digit" + (i + 1), i + 1); b.addEventListener("click", () => { vis(i); H.pop(); }); faner.append(b); });
  for (const [, , l] of GRUPPER) l.forEach((id, i) => { const b = document.createElement("button"); b.dataset.g = id; b.innerHTML = ICON[id] + `<b>${KORT[id]}</b><svg class="s" viewBox="0 0 24 24"><use href="#star"/></svg>` + kbd(ROW[i], LAB[i]); b.addEventListener("click", () => vaelg(id)); map.append(b); });
  const nu = () => [...$$("#map button")].filter((b) => !b.hidden), mark = (b) => { cur?.classList.remove("cur"); cur = b || null; cur?.classList.add("cur"); };
  function vis(i) { H.fane(i); mark(null); $$("#map button").forEach((b) => (b.hidden = !GRUPPER[i][2].includes(b.dataset.g))); $$("#lt button").forEach((b, j) => { b.classList.toggle("on", j === i); b.setAttribute("aria-pressed", j === i); }); map.dataset.n = GRUPPER[i][2].length; H.bump(map, "ind"); }
  function open() { if (!H.fri() || !el.hidden) return; bakke(false); el.hidden = false; body.classList.add("menu"); vis(H.fane() || 0); H.pop(); }
  function luk() { if (el.hidden) return; el.hidden = true; mark(null); body.classList.remove("menu"); }
  function vaelg(id) { luk(); H.goTo(id); }
  function key(c) {
    if (c === "Escape" || c === "Slash") { luk(); return H.pop(); } const f = /^Digit[1-5]$/.test(c) ? +c[5] - 1 : -1, l = nu(), i = ROW.indexOf(c); if (f >= 0) { vis(f); return H.pop(); } if (i >= 0) return l[i] && vaelg(l[i].dataset.g); if (/Enter|Space/.test(c)) return cur ? vaelg(cur.dataset.g) : mark(l[0]);
    const n = getComputedStyle(map).gridTemplateColumns.split(" ").length, d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: n, ArrowUp: -n }[c]; if (d) { const j = cur ? l.indexOf(cur) + d : 0; if (l[j]) { mark(l[j]); H.pop(); } }
  }
  // Bakken med robotterne, hatten, ballade og kameraet
  function bakke(v = !body.classList.contains("bakke")) { if (v && !H.fri()) return; body.classList.toggle("bakke", v); $("#mig").setAttribute("aria-expanded", v); }
  for (const s of ["#forms", "#trick", "#hat", "#cam"]) $("#bakke").append($(s)); for (const s of ["#keysb", "#bye", "#again"]) $("#lv").append($(s));
  $("#skift2").innerHTML = $("#skift svg").outerHTML; for (const [s, t] of [["#skift2", "Eventyr\u00adspil"], ["#keysb", "Taster"], ["#bye", "Farvel"], ["#again", "Forfra"]]) $(s).insertAdjacentHTML("beforeend", `<b>${t}</b>`);
  $("#alle").addEventListener("click", () => { H.start(); open(); }); $("#mig").addEventListener("click", () => { H.start(); bakke(); H.pop(); }); $("#luk").addEventListener("click", () => { luk(); H.pop(); }); $("#skift2").addEventListener("click", () => $("#skift").click()); el.addEventListener("click", (e) => { if (e.target === el) luk(); }); for (const s of ["#keysb", "#bye", "#again"]) $(s).addEventListener("click", luk); $("#forms").addEventListener("pointerdown", (e) => e.target.closest("button") && setTimeout(() => bakke(false), 350)); $("#hat").addEventListener("click", () => bakke(false));
  return { open, luk, vis, key, bakke, get aaben() { return !el.hidden; }, robot(f) { const b = $(`#forms [data-f=${f}] svg`); $("#mig i").innerHTML = b ? b.outerHTML : ""; } };
}
