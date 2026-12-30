import * as T from "three";
import { RoundedBoxGeometry } from "../../node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "../../node_modules/three/examples/jsm/environments/RoomEnvironment.js";
const $ = (s) => document.querySelector(s),
  scene = new T.Scene(),
  camera = new T.PerspectiveCamera(48, 1, 0.05, 110);
const renderer = new T.WebGLRenderer({
  canvas: $("canvas"),
  antialias: true,
  alpha: true,
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
scene.environment = new T.PMREMGenerator(renderer).fromScene(
  new RoomEnvironment(),
  0.04,
).texture;
scene.environmentIntensity = 0.62;
scene.fog = new T.FogExp2(0x9fe5ff, 0.028);
const sun = new T.DirectionalLight(0xfff0ce, 2.05);
sun.castShadow = true;
sun.shadow.mapSize.set(1536, 1536);
Object.assign(sun.shadow.camera, {
  left: -14,
  right: 14,
  top: 14,
  bottom: -14,
  near: 0.1,
  far: 65,
});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.normalBias = 0.018;
sun.shadow.bias = -0.0002;
scene.add(sun, sun.target, new T.HemisphereLight(0xfffeff, 0xaecfff, 0.73));
let tall;
function resize() {
  camera.aspect = innerWidth / innerHeight;
  tall = camera.aspect < 0.8;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(1.7, devicePixelRatio));
  renderer.setSize(innerWidth, innerHeight, false);
}
onresize = resize;
resize();
const { PI, sin, cos, abs, min, max } = Math,
  blue = 0x08538b,
  dark = 0x102e4c,
  red = 0xf02c23,
  white = 0xfff8df,
  gold = 0xffad00,
  steel = 0x91b3c9;
const matCache = new Map(),
  geos = new Map();
function mesh(p, geo, c, x, y, z) {
  if (!matCache.has(c))
    matCache.set(
      c,
      c.isMaterial
        ? c
        : new T.MeshStandardMaterial({
            color: c,
            roughness: 0.36,
            metalness: c === steel ? 0.72 : 0.13,
          }),
    );
  const o = new T.Mesh(geo, matCache.get(c));
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  p.add(o);
  return o;
}
function group(p, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  p.add(g);
  g.position.set(x, y, z);
  return g;
}
function box(p, c, x, y, z, w, h, d, r = 0.05) {
  const key = [w, h, d, r].join();
  if (!geos.has(key))
    geos.set(
      key,
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
    );
  return mesh(p, geos.get(key), c, x, y, z);
}
const sphere = new T.SphereGeometry(1, 20, 14);
function ball(p, c, x, y, z, w, h = w, d = w) {
  const o = mesh(p, sphere, c, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
function cyl(p, c, x, y, z, r, h, b = r) {
  return mesh(p, new T.CylinderGeometry(r, b, h, 24), c, x, y, z);
}
function glow(c) {
  return new T.MeshBasicMaterial({ color: c });
}
const cyan = glow(0x49ffff),
  paint = new T.MeshStandardMaterial({ roughness: 0.24, metalness: 0.25 });
const robot = group(scene),
  body = group(robot, 0, 1),
  head = group(body, 0, 0.84),
  legs = [],
  arms = [],
  pupils = [],
  springs = [];
box(body, dark, 0, -0.23, 0, 0.77, 0.41, 0.58, 0.14);
box(body, paint, 0, 0.06, 0, 0.96, 0.78, 0.74, 0.18);
for (const s of [-1, 1]) {
  const bolt = new T.Shape();
  bolt.moveTo(0.03, 0.25);
  for (const [x, y] of [
    [-0.17, -0.03],
    [0, -0.03],
    [-0.08, -0.26],
    [0.18, 0.06],
    [0.01, 0.06],
    [0.17, 0.25],
  ])
    bolt.lineTo(x, y);
  mesh(
    body,
    new T.ShapeGeometry(bolt),
    glow(white),
    0,
    0.05,
    0.375 * s,
  ).rotation.y = s < 0 ? PI : 0;
  for (const k of [-1, 1])
    ball(body, steel, k * 0.34, 0.06 + s * 0.24, 0.355, 0.043);
}
box(head, paint, 0, 0, 0, 1.53, 1.12, 1.11, 0.29);
box(head, steel, 0, 0, 0.374, 1.41, 0.97, 0.45, 0.22);
box(
  head,
  new T.MeshStandardMaterial({ color: 0x001126, roughness: 0.17 }),
  0,
  0,
  0.406,
  1.36,
  0.91,
  0.445,
  0.22,
);
for (let i = -1; i <= 1; i++)
  box(head, dark, i * 0.16, -0.28, -0.55, 0.085, 0.19, 0.03, 0.015);
const antenna = group(head, 0, 0.52);
cyl(antenna, blue, 0, 0.035, 0, 0.13, 0.12);
cyl(antenna, steel, 0, 0.21, 0, 0.042, 0.36);
ball(antenna, red, 0, 0.43, 0, 0.118);
const cat = group(head),
  frog = group(head);
for (const s of [-1, 1]) {
  pupils.push(ball(head, cyan, s * 0.265, 0, 0.637, 0.107, 0.205, 0.035));
  for (const [c, x, r] of [
    [dark, 0.758, 0.307],
    [steel, 0.816, 0.26],
    [blue, 0.866, 0.195],
    [gold, 0.916, 0.105],
  ])
    cyl(head, c, x * s, 0, 0, r, 0.088).rotation.z = PI / 2;
  cyl(cat, paint, s * 0.59, 0.6, 0, 0.034, 0.43, 0.237).rotation.z = -s * 0.32;
  ball(frog, paint, s * 0.48, 0.52, 0, 0.25);
  ball(frog, white, s * 0.48, 0.58, 0.12, 0.19);
  ball(frog, dark, s * 0.48, 0.59, 0.254, 0.096);
  const leg = group(robot, s * 0.29, 0.83);
  legs.push(leg);
  cyl(leg, steel, 0, -0.26, 0, 0.108, 0.54);
  ball(leg, dark, 0, -0.32, 0, 0.159);
  box(leg, blue, 0, -0.57, 0.065, 0.51, 0.39, 0.69, 0.14);
  box(leg, gold, 0, -0.752, 0.07, 0.513, 0.15, 0.7, 0.07);
  box(leg, paint, 0, -0.49, 0.28, 0.46, 0.18, 0.27, 0.078);
  const coil = group(leg);
  springs.push(coil);
  for (let i = 0; i < 4; i++)
    mesh(
      coil,
      new T.TorusGeometry(0.184, 0.04, 8, 20),
      cyan,
      0,
      -0.09 - i * 0.104,
      0,
    ).rotation.x = PI / 2;
  const arm = group(body, s * 0.55, 0.26);
  arms.push(arm);
  ball(arm, blue, 0, 0, 0, 0.225);
  cyl(arm, steel, 0, -0.29, 0, 0.102, 0.52);
  ball(arm, dark, 0, -0.38, 0, 0.147);
  cyl(arm, paint, 0, -0.54, 0, 0.205, 0.27);
  if (s < 0) {
    box(arm, blue, 0, -0.81, 0, 0.374, 0.39, 0.42, 0.13);
    ball(arm, dark, 0.15, -0.76, 0.14, 0.12);
  } else {
    const magnet = group(arm, 0, -0.69, 0);
    magnet.rotation.x = -1.24;
    magnet.rotation.y = 0.65;
    box(magnet, red, 0, -0.09, 0, 0.712, 0.248, 0.24, 0.1);
    for (const j of [-1, 1]) {
      box(magnet, red, 0.246 * j, -0.29, 0, 0.22, 0.46, 0.24);
      box(magnet, steel, 0.246 * j, -0.565, 0, 0.222, 0.16, 0.245, 0.023);
    }
  }
}
function duck(p, x, y, z) {
  const d = group(p, x, y, z);
  ball(d, gold, 0, 0.29, 0, 0.42, 0.31, 0.43);
  ball(d, gold, 0, 0.68, 0.13, 0.36);
  box(d, dark, 0, 0.7, 0.36, 0.57, 0.34, 0.26, 0.12);
  box(d, 0xff6200, 0, 0.565, 0.52, 0.37, 0.113, 0.265);
  for (const s of [-1, 1]) {
    ball(d, cyan, s * 0.125, 0.716, 0.49, 0.038, 0.073, 0.02);
    ball(d, white, s * 0.36, 0.33, 0, 0.106, 0.157, 0.29);
    ball(d, 0xff6200, s * 0.175, 0.061, 0.07, 0.138, 0.061, 0.18);
  }
  cyl(d, steel, 0, 1, 0, 0.034, 0.25);
  box(d, red, 0, 1.131, 0, 0.53, 0.056, 0.104);
  return d;
}
const pip = duck(scene, 0, 0, 0);
const colors = ["#ffb300", "#09d783", "#fe4152", "#3598ff", "#b366ff"];
let data = {};
try {
  data = JSON.parse(localStorage.boltbound1 || "{}");
} catch {}
let {
  color = 0,
  helmet = 0,
  eye = 0,
  level = 0,
  coins = [],
  mute = false,
  champion = false,
} = data;
function save() {
  try {
    localStorage.boltbound1 = JSON.stringify({
      color,
      helmet,
      eye,
      level,
      coins,
      mute,
      champion,
    });
  } catch {}
}
let audio;
function beep(f = 550) {
  if (mute) return;
  audio ??= new AudioContext();
  const a = audio.createOscillator(),
    v = audio.createGain();
  a.frequency.value = f;
  a.frequency.exponentialRampToValueAtTime(f * 1.6, audio.currentTime + 0.14);
  v.gain.value = 0.064;
  v.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.27);
  a.connect(v).connect(audio.destination);
  a.start();
  a.stop(audio.currentTime + 0.3);
}
const crown = group(head, 0, 0.56, 0.11);
cyl(crown, gold, 0, 0.05, 0, 0.43, 0.15, 0.4);
for (let i = 0; i < 7; i++) {
  const a = (2 * PI * i) / 7;
  cyl(crown, gold, 0.34 * sin(a), 0.21, 0.34 * cos(a), 0.02, 0.29, 0.135);
  ball(crown, i % 2 ? red : cyan, 0.34 * sin(a), 0.36, 0.34 * cos(a), 0.048);
}
function customize() {
  crown.visible = helmet === 3;
  paint.color.set(colors[color]);
  cat.visible = helmet === 1;
  frog.visible = helmet === 2;
  $("#hat").textContent = ["Klassisk", "Katteører", "Frøhjelm", "Guldkrone"][
    helmet
  ];
  $("#eyes").textContent = ["Nysgerrig", "Fokuseret", "Overrasket"][eye];
  $("#sound").textContent = mute ? "×" : "♫";
  for (const [i, b] of [...$("#paint").children].entries()) {
    b.className = i === color ? "selected" : "";
    b.textContent = i === color ? "✓" : "";
  }
  save();
}
colors.forEach((c, i) => {
  const b = document.createElement("button");
  b.style.background = c;
  b.ariaLabel = ["Gul", "Grøn", "Rød", "Blå", "Lilla"][i];
  b.onclick = () => {
    color = i;
    customize();
    beep();
  };
  $("#paint").append(b);
});
for (const [id, n] of [
  ["prev", 2],
  ["next", 1],
  ["back", 2],
  ["forth", 1],
])
  $("#" + id).onclick = () => {
    if (id === "next" || id === "prev")
      helmet =
        (helmet + (n === 2 ? -1 : 1) + (champion ? 4 : 3)) % (champion ? 4 : 3);
    else eye = (eye + n) % 3;
    customize();
    beep();
  };
$("#sound").onclick = () => {
  mute = !mute;
  customize();
  beep();
};
customize();
// Batch repeated scenery into instanced meshes.
const land = group(scene),
  mills = [],
  ducks = [],
  gears = [],
  bridges = [];
let seed = 243;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const turf = document.createElement("canvas");
turf.width = turf.height = 512;
const ctx = turf.getContext("2d");
ctx.fillStyle = "#78bd23";
ctx.fillRect(0, 0, 512, 512);
for (let i = 0; i < 43000; i++) {
  const x = rand() * 512,
    y = rand() * 512;
  ctx.fillStyle = rand() < 0.48 ? "#3b871e44" : "#e5f85155";
  ctx.fillRect(x, y, rand() * 3, rand() * 6);
}
const grassMap = new T.CanvasTexture(turf);
grassMap.colorSpace = T.SRGBColorSpace;
grassMap.anisotropy = 4;
const grass = new T.MeshStandardMaterial({ map: grassMap, roughness: 1 });
const islands = [
  [0, 0, 0],
  [0, 0, -13],
  [2, 2.1, -25],
  [-1, 2.1, -38],
  [1, 4.2, -50],
  [0, 4.2, -63],
];
function mill(x, y, z) {
  const m = group(land, x, y, z);
  cyl(m, white, 0, 2.06, 0, 1.04, 4.3, 1.55);
  for (const h of [0.32, 3.8])
    cyl(m, 0x96432a, 0, h, 0, h > 1 ? 1.19 : 1.59, 0.23);
  cyl(m, red, 0, 5, 0, 0.068, 1.93, 1.53);
  box(m, blue, 0, 0.9, 1.45, 0.93, 1.83, 0.24, 0.12);
  const rotor = group(scene, x, y + 3.45, z + 1.55);
  mills.push(rotor);
  for (let i = 0; i < 4; i++) {
    const blade = group(rotor);
    blade.rotation.z = (PI * i) / 2;
    box(blade, 0x673420, 0, 1.45, 0, 0.123, 2.9, 0.127);
    box(blade, red, 0.2, 1.95, 0, 0.595, 2.08, 0.16);
    box(blade, white, 0.2, 2.66, 0, 0.61, 0.18, 0.18);
  }
  ball(rotor, gold, 0, 0, 0.11, 0.343);
}
function bridge(x, y, z) {
  const b = group(scene, x, y - 1.35, z);
  bridges.push({ b, x, y, z });
  box(b, blue, 0, -0.28, 0, 3.76, 0.52, 4.3, 0.16);
  for (let i = -2; i <= 2; i++)
    box(b, steel, 0, -0.074, i * 0.81, 3.2, 0.15, 0.78);
  for (const s of [-1, 1]) {
    box(b, gold, s * 1.77, -0.23, 0, 0.27, 0.46, 4.21);
    for (let i = -1; i <= 1; i++)
      box(b, cyan, s * 0.265, 0.018, i * 0.91, 0.72, 0.034, 0.147).rotation.y =
        -s * 0.56;
  }
  ball(b, cyan, 0, -0.252, 2.15, 0.42, 0.2, 0.1);
}
islands.forEach(([x, y, z], i) => {
  const p = group(land, x, y, z);
  box(p, 0xb38a5b, 0, -1.47, 0, 10.8, 2.7, 8.94, 0.76);
  box(p, grass, 0, -0.33, 0, 11, 0.66, 9, 0.29);
  for (let j = 0; j < 20; j++) {
    const a = (PI * j) / 10;
    const u = cos(a) * 4.76,
      v = sin(a) * 3.95;
    box(
      p,
      j % 2 ? 0x927c70 : 0xc9a478,
      u,
      -2.62 - rand(),
      v,
      2,
      3 + rand() * 2,
      1.86,
      0.33,
    ).rotation.y = a;
    ball(p, 0x64ab27, u, -0.48, v, 0.78, 0.45 + rand() * 0.28, 0.69);
  }
  for (let j = 0; j < 230; j++) {
    const u = rand() * 10 - 5,
      v = rand() * 8 - 4;
    if (abs(u) < 1.9) {
      if (j % 3 === 0) ball(p, 0x9aca31, u, 0.001, v, 0.27, 0.012, 0.16);
      continue;
    }
    const size = rand() * 0.19 + 0.08;
    box(
      p,
      j % 2 ? 0x529a29 : 0xa0d52b,
      u,
      size * 0.4,
      v,
      0.068,
      size,
      0.06,
      0,
    ).rotation.z = rand() - 0.5;
    if (j % 7 === 0) {
      for (let k = 0; k < 5; k++)
        ball(
          p,
          j % 2 ? white : 0xff5588,
          u + 0.078 * sin(k * 1.257),
          size,
          v + 0.078 * cos(k * 1.257),
          0.069,
          0.055,
          0.069,
        );
      ball(p, gold, u, size + 0.048, v, 0.064);
    }
  }
  const side = i % 2 ? 1 : -1;
  if (i % 2) mill(x + side * 4.12, y, z - 2.51);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++)
      box(p, 0x99512c, s * 5, 0.48, j * 1.6 - 0.42, 0.21, 1, 0.22);
    box(p, 0xe59745, s * 5, 0.7, 1.2, 0.163, 0.22, 3.75);
    const u = -side * 4.17,
      v = s * 1.4;
    cyl(p, 0x93492b, u, 1, v, 0.19, 2, 0.26);
    ball(p, 0x429932, u, 2, v, 1.05, 1.24, 1);
    ball(p, 0x8dd332, u - 0.53, 2.59, v, 0.85, 0.86, 0.75);
  }
  if (i % 2) ducks.push(duck(scene, x, y, z));
  if (i % 2 === 0) bridge((x + islands[i + 1][0]) / 2, y, z - 6.5);
  for (let j = 0; j < 3; j++) {
    const g = group(
      scene,
      x + (i % 2 ? 0 : 1.1 * sin(j * 2)),
      y + 0.86,
      z + (i ? 3 : -0.2) - j * 1.65,
    );
    mesh(g, new T.TorusGeometry(0.24, 0.09, 8, 24), gold, 0, 0, 0);
    for (let k = 0; k < 8; k++) {
      const a = (PI * k) / 4;
      box(
        g,
        gold,
        0.31 * cos(a),
        0.31 * sin(a),
        0,
        0.141,
        0.122,
        0.153,
        0.017,
      ).rotation.z = a;
    }
    gears.push(g);
  }
});
land.updateMatrixWorld(true);
const batches = new Map();
land.traverse((o) => {
  if (!o.isMesh) return;
  const id = o.geometry.uuid + o.material.uuid;
  if (!batches.has(id)) batches.set(id, []);
  batches.get(id).push(o);
});
for (const batch of batches.values()) {
  const o = batch[0],
    m = new T.InstancedMesh(o.geometry, o.material, batch.length);
  batch.forEach((v, i) => m.setMatrixAt(i, v.matrixWorld));
  m.receiveShadow = true;
  m.castShadow = true;
  scene.add(m);
}
scene.remove(land);
const ray = cyl(scene, cyan, 0, 0, 0, 0.058, 1);
const up = new T.Vector3(0, 1, 0);
const keys = new Set(),
  stick = { x: 0, z: 0 },
  pos = robot.position;
let mode = "shop",
  walking = false,
  ground = true,
  velocity = 0,
  checkpoint = 0,
  grace = 0,
  active = -1,
  time = 0,
  step = 0,
  notice = "",
  expiry = 0;
function say(msg, d = 2) {
  notice = msg;
  expiry = time + d;
}
function resetPosition() {
  const [x, y, z] = islands[checkpoint];
  pos.set(x, y, z + (checkpoint ? 2 : 1.8));
  velocity = 0;
  ground = true;
  grace = 0.1;
  robot.rotation.y = PI;
}
function ui() {
  $("#shop").hidden = mode !== "shop";
  $("#hud").hidden = mode !== "game";
  $("aside").hidden = mode !== "win";
  $("#go").textContent = level ? "Fortsæt ▶" : "Start eventyr ▶";
  springs.forEach((s) => (s.visible = level > 0));
  gears.forEach((g, i) => (g.visible = !coins.includes(i)));
  ducks.forEach((d, i) => (d.visible = i >= level));
  bridges.forEach(({ b, y }, i) => (b.position.y = i < level ? y : y - 1.35));
  active = -1;
  ray.visible = false;
  clearInput();
}
function shop() {
  customize();
  mode = "shop";
  pos.set(0, 0, 1);
  robot.rotation.y = 0;
  walking = false;
  ground = true;
  ui();
}
$("#go").onclick = () => {
  beep();
  mode = "game";
  checkpoint = max(0, level * 2 - 1);
  resetPosition();
  expiry = 0;
  ui();
};
$("#home").onclick = shop;
$("#again").onclick = () => {
  level = 0;
  coins = [];
  save();
  shop();
};
function jump() {
  if (mode !== "game" || grace <= 0) return;
  velocity = level ? 13 : 8.7;
  grace = 0;
  ground = false;
  beep(345);
}
function magnet() {
  if (mode !== "game") return;
  const b = bridges[level];
  if (b.b.position.y >= b.y) return;
  if (abs(pos.z - b.z) > 7 || abs(pos.x - b.x) > 4) {
    say("Gå tættere på den blå bro");
    return;
  }
  active = level;
  beep(220);
  say("Broen er klar!", 1.2);
}
function clearInput() {
  keys.clear();
  stick.x = stick.z = 0;
  $("i").style.transform = "none";
}
onblur = clearInput;
onkeydown = (e) => {
  if (mode !== "game" || e.repeat) return;
  keys.add(e.code);
  if (e.code === "Space") {
    e.preventDefault();
    jump();
  }
  if (e.code === "KeyE") magnet();
  if (e.code === "Escape") shop();
};
onkeyup = (e) => keys.delete(e.code);
$("#jump").onpointerdown = jump;
$("#mag").onpointerdown = magnet;
const pad = $("#pad");
pad.onpointerdown = (e) => {
  pad.setPointerCapture(e.pointerId);
  pad.onpointermove(e);
};
pad.onpointermove = (e) => {
  if (!pad.hasPointerCapture(e.pointerId)) return;
  const r = pad.getBoundingClientRect(),
    x = e.clientX - r.left - r.width / 2,
    z = e.clientY - r.top - r.height / 2,
    l = max(34, Math.hypot(x, z));
  stick.x = x / l;
  stick.z = z / l;
  $("i").style.transform =
    "translate(" + stick.x * 32 + "px," + stick.z * 32 + "px)";
};
pad.onlostpointercapture = clearInput;
shop();
function play(dt) {
  const key = (a, b) => Number(keys.has(a) || keys.has(b));
  let x = stick.x + key("KeyD", "ArrowRight") - key("KeyA", "ArrowLeft"),
    z = stick.z + key("KeyS", "ArrowDown") - key("KeyW", "ArrowUp");
  const l = Math.hypot(x, z);
  walking = l > 0.1;
  if (walking) {
    pos.x += (x / max(l, 1)) * dt * 6.8;
    pos.z += (z / max(l, 1)) * dt * 6.8;
    robot.rotation.y = Math.atan2(x, z);
    step += dt * 13;
  }
  const bridge = bridges[level],
    { b, y } = bridge;
  if (active === level) {
    b.position.y = min(y, b.position.y + dt * 5.4);
    if (b.position.y === y) active = -1;
  }
  ray.visible = active !== -1;
  if (ray.visible) {
    const v = pos.clone().add(new T.Vector3(0, 1, 0)),
      delta = b.position.clone().sub(v);
    ray.position.copy(v).addScaledVector(delta, 0.5);
    ray.scale.y = delta.length();
    ray.quaternion.setFromUnitVectors(up, delta.normalize());
  }
  const last = pos.y;
  velocity -= 22 * dt;
  pos.y += velocity * dt;
  ground = false;
  grace = max(0, grace - dt);
  function floor(h, i) {
    if (velocity <= 0 && last >= h - 0.001 && pos.y <= h) {
      ground = true;
      pos.y = h;
      velocity = 0;
      grace = 0.11;
      if (i !== undefined) checkpoint = i;
    }
  }
  islands.forEach(([u, h, v], i) => {
    if (abs(pos.x - u) < 5.45 && abs(pos.z - v) <= 4.5) floor(h, i);
  });
  bridges.forEach(({ b, x, y, z }) => {
    if (
      ((active !== -1 && bridges[active].b === b) || b.position.y === y) &&
      abs(pos.x - x) < 1.92 &&
      abs(pos.z - z) < 2.16
    )
      floor(y);
  });
  if (pos.y < -5) {
    resetPosition();
    say("Pip greb dig! Prøv igen.");
  }
  gears.forEach((g, i) => {
    if (g.visible && g.position.distanceTo(pos) < 1.36) {
      g.visible = false;
      coins.push(i);
      beep(710);
      save();
    }
  });
  if (ducks[level].position.distanceTo(pos) < 1.7) {
    ducks[level].visible = false;
    level++;
    beep(900);
    springs.forEach((s) => (s.visible = true));
    say(
      level === 1
        ? "Fjederben låst op! Hop til næste ø."
        : "To reddet! Find den sidste ælling.",
      3,
    );
    if (level === 3) {
      mode = "win";
      $("#result").textContent =
        "3 ællinger reddet · " +
        coins.length +
        " af 18 tandhjul. Guldkronen er din!";
      ui();
      level = 0;
      coins = [];
      champion = true;
      save();
    }
    save();
    return;
  }
  const score = "🐥 " + level + "/3　⚙ " + coins.length;
  if ($("#count").textContent !== score) $("#count").textContent = score;
  const near = abs(pos.z - bridge.z) < 7;
  const hint =
    time < expiry
      ? notice
      : b.position.y === y
        ? "Find ællingen ved møllen"
        : checkpoint % 2
          ? "Hop frem mod den høje ø!"
          : near
            ? "Aktivér magneten 🧲  (E)"
            : "Følg tandhjulene mod broen";
  if ($("#hint").textContent !== hint) $("#hint").textContent = hint;
}
const contact = mesh(
  scene,
  new T.CircleGeometry(1, 32),
  new T.MeshBasicMaterial({
    color: 0x182338,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  }),
  0,
  0,
  0,
);
contact.rotation.x = -PI / 2;
contact.scale.set(0.73, 0.47, 1);
contact.castShadow = false;
const clock = new T.Clock();
function frame() {
  const dt = min(0.08, clock.getDelta());
  time += dt;
  if (mode === "game") {
    const steps = Math.ceil(dt / 0.0167);
    for (let i = 0; i < steps && mode === "game"; i++) play(dt / steps);
  }
  const intro = mode === "shop";
  if (intro) {
    robot.rotation.y = -0.43 + 0.12 * sin(time);
    const dist = tall ? 7.3 : max(4.4, 5.3 / camera.aspect);
    const anchor = tall ? 0 : -dist * camera.aspect * 0.193;
    camera.position.set(anchor, 1.96, 1 + dist);
    camera.lookAt(anchor, tall ? 0.28 : 1.45, 1);
    pip.position.set(tall ? -0.98 : -1.22, 0.08 + sin(time * 3) * 0.06, 1.28);
    pip.rotation.y = 0.6;
  } else {
    const h =
      islands[checkpoint][1] + max(0, pos.y - islands[checkpoint][1]) * 0.42;
    camera.position.set(pos.x * 0.81, h + 5.8, pos.z + 8.1);
    camera.lookAt(pos.x * 0.8, h + 1.34, pos.z - 3.1);
    pip.position.set(
      pos.x - 1.25,
      pos.y + 1.4 + 0.12 * sin(time * 4),
      pos.z + 0.68,
    );
    pip.rotation.y = PI;
  }
  pip.scale.setScalar(intro ? 0.86 : 0.55);
  contact.visible = ground;
  contact.position.set(pos.x, pos.y + 0.032, pos.z);
  sun.position.set(pos.x + 7, 17, pos.z + 5);
  sun.target.position.set(pos.x, 0, pos.z - 4);
  const stride = walking && ground && !intro ? sin(step) : 0;
  body.position.y = 1 + 0.035 * sin(time * 3) + 0.083 * abs(stride);
  head.rotation.z = 0.046 * sin(time * 2);
  antenna.rotation.z = 0.23 + 0.13 * sin(time * 3) + stride * 0.16;
  legs.forEach((v, i) => {
    const s = i * 2 - 1;
    v.rotation.x = ground ? s * stride * 0.7 : s * 0.64;
    arms[i].rotation.x = ray.visible
      ? -1.4
      : -v.rotation.x * 0.74 + 0.12 * sin(time * 2);
    arms[i].rotation.z = s * (ground ? 0.29 : 0.99);
    pupils[i].scale.set(
      eye === 2 ? 0.153 : 0.107,
      time % 3.8 < 0.11 ? 0.018 : [0.205, 0.1, 0.152][eye],
      0.035,
    );
  });
  mills.forEach((m) => (m.rotation.z = time * 0.62));
  ducks.forEach((d, i) => (d.rotation.y = 0.35 * sin(time * 2 + i)));
  gears.forEach((g, i) => {
    g.visible = !intro && !coins.includes(i);
    g.rotation.y = time * 2;
  });
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
frame();
