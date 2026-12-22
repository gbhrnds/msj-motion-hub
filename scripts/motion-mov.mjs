// Camada de motion inteira como .mov QuickTime Animation (RGB + alfa), para a trilha de cima do Premiere.
// (O ProRes 4444 do ffmpeg aparece preto no Premiere do time; por isso qtrle/argb.)
// Uso: node scripts/motion-mov.mjs <saida.mov> [composição=RET-2026-Motion-VS06] [concorrência=1]
// Rodada 16/12: concorrência 1 por padrão. Com várias abas, o Chrome sob carga às vezes capturava o quadro antes de
// terminar de pintar (elemento sumido com GPU, imagem repetida em grade com raster por software).
import { navegador } from "./navegador.mjs";
import { bundle } from "@remotion/bundler";
import { renderFrames, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [saida, id = "RET-2026-Motion-VS06", conc = "1"] = process.argv.slice(2);
if (!saida) throw new Error("informe o arquivo de saída (.mov)");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: process.env.PUB || path.resolve("."), rspack: true, ignoreRegisterRootWarning: true, onProgress: () => {} });
const opts = { serveUrl, ...navegador, logLevel: "error" };
const composition = await selectComposition({ ...opts, id });
const tmp = path.join(path.dirname(path.resolve(saida)), `.quadros-${id}`);
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp, { recursive: true });
let ult = 0;
await renderFrames({
  ...opts, composition, imageFormat: "png", outputDir: tmp, concurrency: Number(conc), offthreadVideoCacheSizeInBytes: 1024 ** 3,
  onStart: () => {}, onFrameUpdate: (n) => { if (n - ult >= 300) { ult = n; console.log(`${n}/${composition.durationInFrames}`); } },
});
const quadros = fs.readdirSync(tmp).filter((f) => f.endsWith(".png")).sort();
const padrao = quadros[0].replace(/\d+\.png$/, (m) => `%0${m.length - 4}d.png`);
execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", "24000/1001", "-i", path.join(tmp, padrao), "-c:v", "qtrle", "-pix_fmt", "argb", saida]);
fs.rmSync(tmp, { recursive: true, force: true });
fs.rmSync(serveUrl, { recursive: true, force: true });
console.log("ok", saida);
