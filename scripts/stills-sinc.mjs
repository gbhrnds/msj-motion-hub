// Quadros de conferência do sinc: node scripts/stills-sinc.mjs <composição> <saida> <seg> [seg...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
const [id, saida, ...segs] = process.argv.slice(2);
fs.mkdirSync(saida, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("."), rspack: true, ignoreRegisterRootWarning: true, onProgress: () => {} });
const opts = { serveUrl, browserExecutable: "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome", chromeMode: "chrome-for-testing", logLevel: "error" };
const composition = await selectComposition({ ...opts, id });
for (const s of segs) {
  const frame = Math.round(Number(s) * 24000 / 1001);
  await renderStill({ ...opts, composition, frame, scale: 0.25, output: path.join(saida, `${String(s).padStart(7, "0")}.png`) });
}
fs.rmSync(serveUrl, { recursive: true, force: true }); // o bundle copia o repositório inteiro (publicDir)
console.log("ok");
