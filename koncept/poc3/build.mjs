// Samler hele spillet i én selvstændig fil: index.html
import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
const d = new URL(".", import.meta.url).pathname;
const r = await build({ entryPoints: [d + "src/main.mjs"], bundle: true, minify: true, format: "iife", write: false, legalComments: "inline", target: "es2021", loader: { ".mp3": "binary" } });
const js = r.outputFiles[0].text.replaceAll("</script", "<\\/script");
writeFileSync(d + "index.html", readFileSync(d + "index.src.html", "utf8").replace("/*GAME*/", () => js));
console.log("index.html", Math.round(js.length / 1024) + " kB");
