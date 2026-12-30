// Den store musehandske og tastehjælpen. Vises kun, når der er en mus eller et tastatur; på tablet og telefon er de skjult
const $ = (s) => document.querySelector(s), body = document.body, calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
export function makeCursor() {
  const el = $("#cur"), im = $("#cur svg"), stars = Array.from({ length: 14 }, () => { const s = document.createElement("i"); s.className = "cs"; body.append(s); return s; });
  let lx = -99, ly = -99, si = 0, on = false, timer = 0;
  const star = (x, y, dx = 0, dy = 0) => { if (calm) return; const s = stars[(si = (si + 1) % stars.length)]; s.style.left = x + "px"; s.style.top = y + "px"; s.style.setProperty("--dx", dx + "px"); s.style.setProperty("--dy", dy + "px"); s.classList.remove("go"); void s.offsetWidth; s.classList.add("go"); };
  const show = (v) => { if (v !== on) { on = v; body.classList.toggle("mus", v); } };
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return show(false); show(true); el.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
    if (Math.hypot(e.clientX - lx, e.clientY - ly) > 46) { lx = e.clientX; ly = e.clientY; star(lx, ly, (Math.random() - 0.5) * 30, 26); }
    el.classList.toggle("over", !!e.target.closest?.("button")); el.classList.remove("idle"); clearTimeout(timer); timer = setTimeout(() => el.classList.add("idle"), 2500);
  }, true);
  addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return show(false); show(true); el.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; el.classList.add("dn"); for (let i = 0; i < 6; i++) star(e.clientX, e.clientY, Math.cos(i * 1.05) * 52, Math.sin(i * 1.05) * 52); }, true);
  for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => el.classList.remove("dn"), true);
  document.documentElement.addEventListener("mouseleave", () => show(false)); return { get on() { return on; }, im };
}
// Hver tast lyser op på skærmen, når den trykkes ned
export function makeKeys({ sound }) {
  const kb = (v) => body.classList.toggle("kb", v); if (matchMedia("(hover:hover) and (pointer:fine)").matches) kb(true);
  addEventListener("keydown", (e) => { if (e.metaKey || e.ctrlKey || e.altKey) return; kb(true); light(e.code, 1); }, true); addEventListener("keyup", (e) => light(e.code, 0), true); addEventListener("blur", () => document.querySelectorAll("[data-k].kd").forEach((k) => k.classList.remove("kd")));
  addEventListener("pointerdown", (e) => { if (e.pointerType === "touch") kb(false); }, true);
  const light = (c, v) => document.querySelectorAll(`[data-k~="${c}"]`).forEach((k) => k.classList.toggle("kd", !!v));
  const ui = $("#keyui"), set = (v) => { if (v === !ui.hidden) return; ui.hidden = !v; $("#keysb").classList.remove("ask"); sound(v); };
  $("#keysb").addEventListener("click", () => set(ui.hidden)); ui.addEventListener("click", () => set(false));
  return { get open() { return !ui.hidden; }, toggle: () => set(ui.hidden), close: () => set(false) };
}
