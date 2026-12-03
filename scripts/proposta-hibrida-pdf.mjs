// PDF da proposta híbrida "Janela + Faixas" da Retrospectiva 2026.
// Lê projects/retrospectiva-2026/{proposta-hibrida.md, assets-faltantes.md} e os PNGs de
// storyboard/hibrida (gerados com COMP=RET-2026-Hibrida node scripts/storyboard-retrospectiva.mjs ...).
// Uso: node scripts/proposta-hibrida-pdf.mjs
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const RAIZ = path.resolve(".");
const PROJ = path.join(RAIZ, "projects/retrospectiva-2026");
const Q = path.join(PROJ, "storyboard/hibrida");
const TMP = path.join(PROJ, "storyboard/.pdf-tmp-h");
fs.mkdirSync(TMP, { recursive: true });

const jpg = (id) => {
  const out = path.join(TMP, `${id}.jpg`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", path.join(Q, `${id}.png`), "-q:v", "3", out]);
  return `file://${out}`;
};
const fonte = (f) => `file://${path.join(RAIZ, "brand/fonts", f)}`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`(.+?)`/g, "<code>$1</code>").replace(/\\\*/g, "*");

/** Markdown mínimo: títulos, tabelas, listas e parágrafos. */
const md = (texto) => {
  const out = [];
  const linhas = texto.split("\n");
  for (let i = 0; i < linhas.length; i++) {
    const l = linhas[i];
    if (/^\|/.test(l)) {
      const tab = [];
      while (i < linhas.length && /^\|/.test(linhas[i])) tab.push(linhas[i++]);
      i--;
      const cel = (r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const [cab, , ...corpo] = tab;
      out.push(`<table><tr>${cel(cab).map((c) => `<th>${inline(c)}</th>`).join("")}</tr>${corpo.map((r) => `<tr>${cel(r).map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</table>`);
    } else if (/^#{1,3} /.test(l)) out.push(`<h3>${inline(l.replace(/^#+ /, ""))}</h3>`);
    else if (/^(\d+\.|-) /.test(l)) {
      const it = [];
      while (i < linhas.length && /^(\d+\.|-) |^ {2,}\S/.test(linhas[i])) {
        if (/^ {2,}\S/.test(linhas[i]) && it.length) it[it.length - 1] += " " + linhas[i].trim();
        else it.push(linhas[i].replace(/^(\d+\.|-) /, ""));
        i++;
      }
      i--;
      out.push(`<ul>${it.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>`);
    } else if (l.trim()) {
      let p = l;
      while (i + 1 < linhas.length && linhas[i + 1].trim() && !/^(\||#|\d+\.|-) /.test(linhas[i + 1]) && !/^\|/.test(linhas[i + 1])) p += " " + linhas[++i];
      out.push(`<p>${inline(p)}</p>`);
    }
  }
  return out.join("\n");
};

const secoes = (arquivo) => {
  const t = fs.readFileSync(path.join(PROJ, arquivo), "utf8");
  const partes = {};
  for (const bloco of t.split(/^## /m).slice(1)) {
    const [titulo, ...resto] = bloco.split("\n");
    partes[titulo.trim()] = resto.join("\n");
  }
  return partes;
};
const P = secoes("proposta-hibrida.md");
const A = secoes("assets-faltantes.md");
const chave = (obj, ini) => obj[Object.keys(obj).find((k) => k.startsWith(ini))];

const css = `
@font-face{font-family:A;src:url(${fonte("AgibankSans-Regular.woff2")});font-weight:400}
@font-face{font-family:A;src:url(${fonte("AgibankSans-Medium.woff2")});font-weight:500}
@font-face{font-family:A;src:url(${fonte("AgibankSans-Bold.woff2")});font-weight:700}
@font-face{font-family:A;src:url(${fonte("AgibankSans-ExtraBold.woff2")});font-weight:800}
@page{size:1920px 1080px;margin:0}
*{box-sizing:border-box}
body{margin:0;font-family:A,Arial,sans-serif;color:#000F44}
.p{width:1920px;height:1080px;padding:80px 110px;position:relative;overflow:hidden;page-break-after:always;background:#F3F3F3}
.az{background:#0064F5;color:#fff}
h1{font-size:120px;font-weight:800;margin:0;line-height:1}
h2{font-size:56px;font-weight:700;margin:0 0 22px;color:#0064F5}
h3{font-size:30px;color:#0064F5;margin:18px 0 10px}
.k{font-size:24px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;color:#0064F5;margin-bottom:16px}
.az .k{color:#C9FF90}
p,li{font-size:24px;line-height:1.38;margin:0 0 12px;max-width:1650px}
ul{margin:0 0 10px;padding-left:28px}
code{font-size:.85em;color:#0033B0}
table{border-collapse:collapse;width:100%;font-size:19px;margin-bottom:12px}
th{text-align:left;color:#0064F5;font-weight:700;padding:6px 10px;border-bottom:2px solid #0064F5}
td{padding:6px 10px;border-bottom:1px solid #DCE1EC;vertical-align:top;line-height:1.28}
.mini table{font-size:16px} .mini td,.mini th{padding:4px 8px}
.g{display:grid;gap:26px 30px}
.g img{width:100%;border-radius:12px;display:block}
.g b{display:block;font-size:22px;margin:10px 0 4px;color:#0064F5}
.g span{display:block;font-size:19px;line-height:1.3}
`;
const pag = (cls, html) => `<section class="p ${cls}">${html}</section>`;
const grade = (cols, itens) =>
  `<div class="g" style="grid-template-columns:repeat(${cols},1fr)">${itens.map(([id, t, n]) => `<div><img src="${jpg(id)}"><b>${id} · ${t}</b><span>${n}</span></div>`).join("")}</div>`;

let h = "";
h += pag("az", `<div class="k">Retrospectiva 2026 · roteiro técnico final</div>
<h1>Janela + Faixas</h1>
<p style="font-size:44px;font-weight:700;margin:30px 0 40px">A fala vira janela; as faixas empurram a história.</p>
<p style="font-size:28px">v2 · Proposta de identidade que mistura as propostas A e C, aplicada às cenas 01–51 do roteiro final ajustado.<br>Abertura no b-roll, logo agi o vídeo todo, gráficos de altura fixa e a costura retângulo ↔ quadrado.</p>
<p style="position:absolute;bottom:80px;font-size:21px;max-width:1650px">Storyboard estático; a costura retângulo ↔ quadrado tem animatic à parte. Texto: só o copy do roteiro. Pessoas: frames provisórios do Minuto Jeito Agi até chegar a montagem.</p>`);

h += pag("", `<div class="k">O sistema</div><h2>Tudo é módulo oficial</h2>
<div class="mini" style="display:grid;grid-template-columns:1.35fr 1fr;gap:50px;align-items:start">
<div>${md(chave(P, "1."))}</div>
<div><img src="file://${path.join(PROJ, "referencia/modulos-oficiais.png")}" style="width:100%;border-radius:12px"><p style="font-size:19px;margin-top:10px">Módulos oficiais (assets/modulos): os painéis com vão diagonal são a base da janela e das faixas.</p></div></div>`);

h += pag("", `<div class="k">Abertura · logo → b-roll (≈3s)</div>` +
  grade(4, [
    ["H01", "logo", "O agi sobe de dentro de uma máscara; o pingo verde cresce por último, no próprio lugar."],
    ["H02", "logo vira mosca", "O logo diminui e voa para o canto; um quadrado com o b-roll da cena 01 sobe de baixo."],
    ["H03", "quadrado → retângulo", "A janela abre até 16:9; a imagem só recorta, nunca distorce."],
    ["H04", "cena 01 em tela cheia", "B-roll com o V.O. do Marciano; a mosca passa para a versão negativa."],
  ]) + `<div style="margin-top:34px">${md(chave(P, "2.").split("\n").filter((l) => !l.startsWith("|")).join("\n"))}</div>`);

const tq = (f) => `file://${path.join(Q, "transicao", `t${f}.png`)}`;
const chaves = [
  ["000", "0f · fala em tela cheia"], ["022", "22f · retângulo → quadrado"], ["040", "40f · quadrado segura"],
  ["058", "58f · o título empurra o quadrado"], ["080", "80f · barras crescem na largura"], ["142", "142f · próxima fala empurra o dado"],
  ["178", "178f · quadrado → retângulo"], ["205", "205f · tela cheia + GC"],
];
h += pag("", `<div class="k">Costura retângulo ↔ quadrado · animatic RET-2026-Transicao-Quadrado</div>
<h2>Nossa versão da transição da referência</h2>
<div class="g" style="grid-template-columns:repeat(4,1fr)">${chaves.map(([f, t]) => `<div><img src="${tq(f)}"><b>${t}</b></div>`).join("")}</div>
<p style="margin-top:24px">A fala fecha num quadrado com canto de módulo grande, segura ~1s e é empurrada pelo dado; na volta, um quadrado com a próxima fala sobe, empurra o dado e abre até a tela cheia. Sem fade e sem blur; os elementos nunca se sobrepõem.</p>`);

h += pag("mini", `<div class="k">Costura · tempos</div>${md(chave(P, "3.").split("\n").filter((l) => l.startsWith("|")).join("\n"))}
<div class="k" style="margin-top:30px">Rodapé de período</div>${md(chave(P, "4."))}`);

h += pag("", `<div class="k">Templates (1/2)</div>` +
  grade(3, [
    ["H05", "T1 · fala + GC", "Cenas de fala: tela cheia, mosca negativa, GC sem placa."],
    ["H06", "T2 · retângulo → quadrado", "Cena 07: a fala da Grazi fecha num quadrado e segura antes do dado."],
    ["H07", "T3 · comparativo", "Cena 08: módulos de mesma altura; o valor está só na largura; 2026 em azul."],
    ["H08", "T4b · faixa por trimestre", "Cena 09: um módulo por trimestre, largura = posição; 3T25 e 3T26 em destaque."],
    ["H09", "T4 · de → para", "Cena 30: duas linhas de módulo; o novo valor em azul e maior."],
    ["H10", "T5 · lettering", "Cena 37: número-herói em painel azul; a frase entra palavra a palavra."],
  ]));

h += pag("", `<div class="k">Templates (2/2)</div>` +
  grade(3, [
    ["H11", "T6 · pílulas", "Cena 16: uma pílula por batida da fala; a linha recentraliza."],
    ["H12", "T7 · mídia", "Cena 46: o triângulo verde desce pela lista e abre a miniatura de cada matéria com a headline."],
    ["H13", "T8 · tela dividida", "Cenas 14, 27 e 50: três painéis diagonais; cortes rápidos dentro de cada um."],
    ["H14", "T9 · transição de ato", "Cenas 05, 19, 28, 35 e 42: faixas azul, verde e branca sobem em cascata; a ilustração chega no último painel."],
    ["H15", "T10 · assinatura", "Cena 51: a mosca volta ao centro e cresce; o vídeo fecha como abriu."],
  ]));

const mapa = chave(P, "6.").trim().split("\n");
const cab = mapa.slice(0, 2);
const corpo = mapa.filter((l) => l.startsWith("|")).slice(2);
const meio = Math.ceil(corpo.length / 2);
const notaMapa = mapa.filter((l) => l.trim() && !l.startsWith("|")).join("\n");
h += pag("mini", `<div class="k">Templates</div>${md(chave(P, "5.").split("\n").filter((l) => l.startsWith("|")).join("\n"))}
<div class="k" style="margin-top:26px">Mapa das cenas (1/2)</div>${md([...cab, ...corpo.slice(0, 16)].join("\n"))}`);
h += pag("mini", `<div class="k">Mapa das cenas (2/2)</div>${md([...cab, ...corpo.slice(16)].join("\n"))}${md(notaMapa)}`);

h += pag("mini", `<div class="k">Assets que faltam (1/2)</div>
<h3>Logos de produto e programa</h3>${md(chave(A, "1."))}<h3>Marcas de terceiros</h3>${md(chave(A, "2."))}<h3>Ícones</h3>${md(chave(A, "3."))}`);
h += pag("mini", `<div class="k">Assets que faltam (2/2)</div>
<h3>Ilustrações das transições</h3>${md(chave(A, "4."))}<h3>Conteúdo e dados</h3>${md(chave(A, "5."))}<h3>GC e pessoas</h3>${md(chave(A, "6."))}<h3>Vídeo</h3>${md(chave(A, "7."))}`);

h += pag("", `<div class="k">Para decidir</div><h2>Decisões e dúvidas</h2>${md(chave(P, "7."))}
<p style="margin-top:40px"><b>Próximo passo:</b> com o OK na abertura e na costura, os animatics finais de cada template, já a 23,976fps, prontos para receber a montagem.</p>`);

const htmlPath = path.join(TMP, "proposta.html");
fs.writeFileSync(htmlPath, `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>${css}</style><body>${h}</body></html>`);
const b = await chromium.launch();
const pg = await b.newPage();
await pg.goto(`file://${htmlPath}`, { waitUntil: "networkidle" });
await pg.evaluate(() => document.fonts.ready);
await pg.pdf({ path: path.join(PROJ, "proposta-hibrida.pdf"), width: "1920px", height: "1080px", printBackground: true });
await b.close();
fs.rmSync(TMP, { recursive: true, force: true });
console.log("ok", path.join(PROJ, "proposta-hibrida.pdf"));
