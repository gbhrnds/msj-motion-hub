// Prévia do sinc do motion com a montagem (mp4 720p com o áudio da montagem). Não vai para o git.
import fs from "node:fs";
// Uso: node scripts/sinc-previa.mjs <saida.mp4>
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "node:path";
const saida = process.argv[2];
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("."), rspack: true, ignoreRegisterRootWarning: true, onProgress: () => {} });
const opts = { serveUrl, browserExecutable: "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome", chromeMode: "chrome-for-testing", logLevel: "error" };
const composition = await selectComposition({ ...opts, id: process.argv[3] ?? "RET-2026-Sinc-VS02" });
let ult = 0;
await renderMedia({ ...opts, composition, codec: "h264", crf: 23, scale: 2 / 3, concurrency: 3, offthreadVideoCacheSizeInBytes: 1024 * 1024 * 1024, outputLocation: saida, onProgress: ({ progress }) => { if (progress - ult > 0.05) { ult = progress; console.log(Math.round(progress * 100) + "%"); } } });
fs.rmSync(serveUrl, { recursive: true, force: true });
console.log("ok", saida);
