// Key visuals das telas de conteúdo (sem abertura, assinatura, costura e fala) para a página de revisão.
// Uso: node scripts/kv-revisao.mjs <saida>   → <saida>/img/<id>.jpg, <saida>/img/<id>-k<n>.jpg, <saida>/cenas.json
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const out = path.resolve(process.argv[2]);
fs.mkdirSync(path.join(out, "img"), { recursive: true });
const FORA = ["00", "51", "C", "F"];
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("."), rspack: true, ignoreRegisterRootWarning: true, onProgress: () => {} });
const opts = { serveUrl, browserExecutable: "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome", chromeMode: "chrome-for-testing", logLevel: "error" };
const { cenas } = (await selectComposition({ ...opts, id: "RET-2026-M-Indice" })).props;
const lista = [];
for (const c of cenas.filter((c) => !FORA.includes(c.id))) {
  const composition = await selectComposition({ ...opts, id: c.comp });
  const fim = c.chaves[c.chaves.length - 1];
  const png = path.join(out, `${c.id}.png`);
  await renderStill({ ...opts, composition, frame: fim, output: png });
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", png, "-vf", "scale=1600:-1", "-q:v", "4", path.join(out, "img", `${c.id}.jpg`)]);
  fs.rmSync(png);
  c.chaves.slice(0, -1).forEach((f, n) => {
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", path.join("projects/retrospectiva-2026/storyboard/motion", c.id, `f${String(f).padStart(3, "0")}.png`), "-vf", "scale=480:-1", "-q:v", "5", path.join(out, "img", `${c.id}-k${n}.jpg`)]);
  });
  lista.push({ id: c.id, cena: c.cena, nome: c.nome, familia: c.familia, tela: c.tela, audio: c.audio, passos: c.passos, obs: c.obs ?? "", chaves: c.chaves });
  console.log("ok", c.id);
}
fs.writeFileSync(path.join(out, "cenas.json"), JSON.stringify(lista));
