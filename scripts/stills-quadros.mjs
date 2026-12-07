// node stills-quadros.mjs <comp> <saida> <escala> <quadro...>
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
const [id, saida, escala, ...qs] = process.argv.slice(2);
fs.mkdirSync(saida, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("."), rspack: true, ignoreRegisterRootWarning: true, onProgress: () => {} });
const opts = { serveUrl, browserExecutable: "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome", chromeMode: "chrome-for-testing", logLevel: "error" };
const composition = await selectComposition({ ...opts, id });
for (const q of qs) await renderStill({ ...opts, composition, frame: Number(q), scale: Number(escala), output: path.join(saida, `${String(q).padStart(3, "0")}.png`) });
fs.rmSync(serveUrl, { recursive: true, force: true });
console.log("ok");
