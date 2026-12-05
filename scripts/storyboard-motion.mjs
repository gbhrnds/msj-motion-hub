// Storyboard de MOTION da Retrospectiva 2026: 4 quadros-chave por cena animada + PDF.
// Uso: node scripts/storyboard-motion.mjs [ids...]   (sem ids: todas as cenas)
//   quadros → projects/retrospectiva-2026/storyboard/motion/<id>/fNNN.png (meia escala)
//   PDF     → projects/retrospectiva-2026/storyboard-motion.pdf
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const ids = process.argv.slice(2);
const RAIZ = path.resolve(".");
const PROJ = path.join(RAIZ, "projects/retrospectiva-2026");
const Q = path.join(PROJ, "storyboard/motion");
const FPS = 24000 / 1001;

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: RAIZ, rspack: true, ignoreRegisterRootWarning: true, onProgress: () => {} });
const opts = { serveUrl, browserExecutable: "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome", chromeMode: "chrome-for-testing", logLevel: "error" };
const { cenas } = (await selectComposition({ ...opts, id: "RET-2026-M-Indice" })).props;

for (const c of cenas) {
  if (ids.length && !ids.includes(c.id)) continue;
  const dir = path.join(Q, c.id);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const composition = await selectComposition({ ...opts, id: c.comp });
  for (const f of c.chaves) {
    await renderStill({ ...opts, composition, frame: Math.min(f, composition.durationInFrames - 1), scale: 0.5, output: path.join(dir, `f${String(f).padStart(3, "0")}.png`) });
  }
  console.log("ok", c.id);
}

/* ------------------------------------------------------------------ PDF */
const TMP = path.join(PROJ, "storyboard/.pdf-tmp-m");
fs.mkdirSync(TMP, { recursive: true });
const jpg = (id, f) => {
  const out = path.join(TMP, `${id}-${f}.jpg`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", path.join(Q, id, `f${String(f).padStart(3, "0")}.png`), "-q:v", "3", out]);
  return `file://${out}`;
};
const seg = (f) => (f / FPS).toFixed(1).replace(".", ",") + " s";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const fonte = (f) => `file://${path.join(RAIZ, "brand/fonts", f)}`;
const css = `
@font-face{font-family:A;src:url(${fonte("AgibankSans-Regular.woff2")});font-weight:400}
@font-face{font-family:A;src:url(${fonte("AgibankSans-Medium.woff2")});font-weight:500}
@font-face{font-family:A;src:url(${fonte("AgibankSans-Bold.woff2")});font-weight:700}
@font-face{font-family:A;src:url(${fonte("AgibankSans-ExtraBold.woff2")});font-weight:800}
@page{size:1920px 1080px;margin:0}
*{box-sizing:border-box}
body{margin:0;font-family:A,Arial,sans-serif;color:#000F44}
.p{width:1920px;height:1080px;padding:70px 100px;position:relative;overflow:hidden;page-break-after:always;background:#F3F3F3}
.az{background:#0064F5;color:#fff}
.br{background:#fff}
.qs img{outline:1px solid #DCE1EC}
h1{font-size:120px;font-weight:800;margin:0;line-height:1}
.k{font-size:22px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;color:#0064F5;margin-bottom:10px}
.az .k{color:#C9FF90}
.tit{font-size:50px;font-weight:800;color:#0064F5;margin:0 0 26px;line-height:1.05}
.cena{display:grid;grid-template-columns:1160px 1fr;gap:44px}
.qs{display:grid;grid-template-columns:1fr 1fr;gap:22px 24px}
.qs img{width:100%;border-radius:12px;display:block}
.qs i{display:block;font-style:normal;font-size:19px;margin-top:6px;color:#0064F5}
.qs i b{color:#000F44}
dt{font-size:17px;font-weight:700;color:#0064F5;text-transform:uppercase;letter-spacing:.05em;margin-top:16px}
dd{margin:5px 0 0;font-size:21px;line-height:1.32}
ol{margin:4px 0 0;padding-left:0;list-style:none}
ol li{font-size:20px;line-height:1.3;margin-bottom:6px;display:grid;grid-template-columns:78px 1fr}
ol li span{color:#0064F5;font-weight:700}
table{border-collapse:collapse;width:100%;font-size:19px}
th{text-align:left;color:#0064F5;padding:6px 10px;border-bottom:2px solid #0064F5}
td{padding:5px 10px;border-bottom:1px solid #DCE1EC}
`;
const pag = (cls, html) => `<section class="p ${cls}">${html}</section>`;
const rotulo = (i, n) => (i === n - 1 ? "assentado" : i === 0 ? "início" : "entrada");

let h = pag("az", `<div class="k">Retrospectiva 2026 · storyboard de motion</div>
<h1>Storyboard · motion</h1>
<p style="font-size:42px;font-weight:700;margin:34px 0 30px;max-width:1600px">Todas as telas com animação do roteiro técnico final: ${cenas.length} páginas, 4 quadros-chave em cada uma.</p>
<p style="font-size:26px;max-width:1600px;line-height:1.4">Os quadros saem da animação real (Remotion), não de desenho à parte. O último quadro de cada página é o estado assentado, igual ao layout já aprovado.<br>
Regras: uma entrada por elemento, ease-out forte, texto parado depois de entrar, stagger que diminui, entrada completa em até ~2,5 s.<br>
Tempos em segundos a 23,976 fps. São provisórios: o corte das falas e do áudio define o tempo final de cada cena.</p>
<p style="position:absolute;bottom:70px;font-size:20px;max-width:1700px">Fora do storyboard de motion: 01 e 42 (vídeo puro, sem grafismo). Material ainda não recebido aparece como etiqueta "a receber".</p>`);

const linhas = (lst) => `<table style="font-size:16px"><tr><th>Cena</th><th>Tela</th><th>Família</th></tr>${lst.map((c) => `<tr><td><b>${esc(c.cena)}</b></td><td>${esc(c.nome)}</td><td>${esc(c.familia)}</td></tr>`).join("")}</table>`;
const meio = Math.ceil(cenas.length / 2);
h += pag("", `<div class="k">Índice · ${cenas.length} telas animadas, na ordem do roteiro</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:50px">${linhas(cenas.slice(0, meio))}${linhas(cenas.slice(meio))}</div>`);

for (const c of cenas) {
  const qs = c.chaves.map((f, i) => `<div><img src="${jpg(c.id, f)}"><i><b>${i + 1}</b> · ${seg(f)} · ${rotulo(i, c.chaves.length)}</i></div>`).join("");
  const passos = c.passos.map(([f, t]) => `<li><span>${seg(f)}</span>${esc(t)}</li>`).join("");
  h += pag("br", `<div class="k">Motion · cena ${esc(c.cena)} · ${esc(c.familia)}</div><div class="tit">${esc(c.nome)}</div>
<div class="cena"><div class="qs">${qs}</div><dl>
<dt>Texto em tela (roteiro)</dt><dd>${esc(c.tela)}</dd>
<dt>Áudio</dt><dd>${esc(c.audio)}</dd>
<dt>Movimento</dt><dd><ol>${passos}</ol></dd>
<dt>Elenco</dt><dd>${esc(c.elenco)}</dd>
${c.obs ? `<dt>Observação</dt><dd>${esc(c.obs)}</dd>` : ""}</dl></div>`);
}

const htmlPath = path.join(TMP, "sb.html");
fs.writeFileSync(htmlPath, `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>${css}</style><body>${h}</body></html>`);
const b = await chromium.launch();
const pg = await b.newPage();
await pg.goto(`file://${htmlPath}`, { waitUntil: "networkidle" });
await pg.evaluate(() => document.fonts.ready);
const saida = path.join(PROJ, "storyboard-motion.pdf");
await pg.pdf({ path: saida, width: "1920px", height: "1080px", printBackground: true });
await b.close();
fs.rmSync(TMP, { recursive: true, force: true });
console.log("ok", saida);
