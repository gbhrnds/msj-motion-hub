// Máscaras da Retrospectiva 2026 para o Premiere: .mov QuickTime Animation (RGB + alfa).
// Uso: node scripts/mascaras-mov.mjs <pasta de saída> [ids...]
//   <id>_alpha.mov  → cinza com os painéis vazados + mosca (+ card na 27); vai na trilha de CIMA
//   <id>_matte-N.mov → formato do painel N (branco opaco, resto transparente) para o Track Matte Key
// Os .mov NÃO vão para o git (vídeos ficam fora do repositório).
import { bundle } from "@remotion/bundler";
import { renderFrames, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [saida, ...ids] = process.argv.slice(2);
if (!saida) throw new Error("informe a pasta de saída");
fs.mkdirSync(saida, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("."), rspack: true, ignoreRegisterRootWarning: true, onProgress: () => {} });
const opts = { serveUrl, browserExecutable: "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome", chromeMode: "chrome-for-testing", logLevel: "error" };
const MASC = { "14": 3, "27": 3, "50": 2 };

for (const [id, n] of Object.entries(MASC)) {
  if (ids.length && !ids.includes(id)) continue;
  for (const modo of ["alpha", ...Array.from({ length: n }, (_, i) => i)]) {
    const inputProps = { modo };
    const composition = await selectComposition({ ...opts, id: `RET-2026-Mascara-${id}`, inputProps });
    const tmp = path.join(saida, `.q-${id}-${modo}`);
    fs.rmSync(tmp, { recursive: true, force: true });
    fs.mkdirSync(tmp);
    await renderFrames({ ...opts, composition, inputProps, imageFormat: "png", outputDir: tmp, onStart: () => {}, onFrameUpdate: () => {} });
    const nome = modo === "alpha" ? `RET-2026_cena${id}_alpha.mov` : `RET-2026_cena${id}_matte-${modo + 1}.mov`;
    const quadros = fs.readdirSync(tmp).filter((f) => f.endsWith(".png")).sort();
    const padrao = quadros[0].replace(/\d+\.png$/, (m) => `%0${m.length - 4}d.png`);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", "24000/1001", "-i", path.join(tmp, padrao), "-c:v", "qtrle", "-pix_fmt", "argb", path.join(saida, nome)]);
    fs.rmSync(tmp, { recursive: true, force: true });
    console.log("ok", nome);
  }
}
