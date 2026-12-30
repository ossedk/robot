import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("output", { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.addInitScript(() => {
    let now = 1000,
      cb;
    performance.now = () => now;
    window.requestAnimationFrame = (f) => {
      cb = f;
    };
    window.tick = (n) => {
      while (n--) {
        now += 50;
        cb(now);
      }
    };
  });
  const tick = (n) => p.evaluate((n) => window.tick(n), n);
  const shot = (name) => p.screenshot({ path: "output/" + name + ".png" });
  const click = (selector) => p.locator(selector).evaluate((b) => b.click());
  const save = () => p.evaluate(() => JSON.parse(localStorage.boltbound1));
  await p.goto("http://127.0.0.1:8767");
  await tick(8);
  await shot("garage");
  await click("#next");
  await click("#paint button:nth-child(2)");
  await click("#go");
  await tick(1);
  await shot("game");
  const key = (k) => p.keyboard.press(k);
  await p.keyboard.down("w");
  await tick(10);
  await key("e");
  await tick(11);
  await shot("bridge");
  await tick(22);
  assert.equal((await save()).level, 1);
  await p.keyboard.up("w");
  await p.reload();
  assert.equal((await save()).helmet, 1);
  await click("#go");
  await p.keyboard.down("w");
  await tick(15);
  for (let i = 2; i <= 3; i++) {
    await key("Space");
    await tick(36);
    await key("e");
    await tick(38);
    console.log(i, await save());
    if (i === 2) assert.equal((await save()).level, 2);
  }
  assert.equal(await p.locator("aside").isVisible(), true);
  await shot("win");
  await click("#again");
  assert.equal((await save()).champion, true);
  await p.setViewportSize({ width: 390, height: 844 });
  await tick(2);
  await p.evaluate(() => window.onresize());
  await tick(3);
  await shot("mobile");
  await click("#go");
  await tick(2);
  await shot("touch");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
