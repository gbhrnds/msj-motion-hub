// Storyboard estático das cenas de LETTERING da Retrospectiva 2026 + análise do que falta.
// Quadros: COMP=RET-2026-Letterings node scripts/storyboard-retrospectiva.mjs projects/retrospectiva-2026/storyboard/letterings
// Uso: node scripts/storyboard-letterings-pdf.mjs
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const RAIZ = path.resolve(".");
const PROJ = path.join(RAIZ, "projects/retrospectiva-2026");
const Q = path.join(PROJ, "storyboard/letterings");
const TMP = path.join(PROJ, "storyboard/.pdf-tmp-l");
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
const A = secoes("analise-o-que-falta.md");
const chave = (obj, ini) => obj[Object.keys(obj).find((k) => k.startsWith(ini))];

/* copy do roteiro técnico final (coluna MOTION e ÁUDIO), sem edição */
const CENAS = [
  ["L07", "07", "Faixa", "Reclame AQUI · 90% dos problemas resolvidos · *Novembro/25 a outubro/26", "[ OFF Grazi ] Tá no cafezinho, no bolo", "As faixas verde e azul sobem em cascata; o rótulo entra, o 90% conta de 0 e o complemento sobe colado nele; o rodapé entra por último."],
  ["L12", "12", "Faixa", "77% a mais de originação bruta · *3T25 vs. 3T26", "[ OFF Marina ] e marcos históricos,", "Mesma faixa da 07; o 77% conta de 0."],
  ["L16", "16", "Pílulas", "Open finance, CDB e carteiras digitais para todos os clientes", "[ OFF Juliano ] acolher e atender cada um.", "Uma pílula por batida da fala, da esquerda para a direita; a frase de baixo entra centralizada na largura da fileira."],
  ["L18", "18", "Faixa", "FIDC Agibank III · R$ 2,1 bilhões", "[ OFF Juliano ] justifica novos investimentos para crescermos juntos.", "Mesma faixa; o R$ 2,1 conta e o \"bilhões\" entra depois."],
  ["L24", "24", "Programa com logo", "Tô de Dono · 421 contemplados em 2026", "[ OFF Marina ] ao lado dos nossos clientes, sempre alinhando os seus objetivos aos da empresa.", "O logo oficial sobe de uma máscara; o módulo 421 sobe e o número conta; o complemento entra centralizado na largura do box. Fundo cinza claro, logo positivo."],
  ["L31", "31", "Faixa", "10% de market share · Crédito consignado INSS", "[ Só trilha ]", "Mesma faixa; a segunda linha entra por último."],
  ["L37", "37", "Número-herói", "Hoje, mais de 40% dos nossos atendimentos já são feitos por IA", "[ Off Grazi ] de agilizar jornadas,", "A frase de entrada, o módulo (o 40% conta) e o complemento, nessa ordem, com a largura do módulo, centralizados."],
  ["L38", "38", "Número-herói", "Dados 100% centralizados e conversacionais no Databricks", "[ Off Grazi ] de melhorar experiências", "Mesmo template da 37. Databricks em texto (marca de terceiro)."],
  ["L39", "39", "Wordmark", "AgiFlow pode acelerar o tempo de entregas de 90 para 15 dias", "[ Off Grazi ] e de ganhar tempo para focar no que realmente importa:", "O wordmark escreve da esquerda para a direita (Light azul, depois Bold verde); o pingo do i nasce por último; a frase sobe centralizada."],
  ["L40", "40", "Wordmark + número", "AgêncIA com 22 agentes atuando juntos", "[ Só trilha ]", "Wordmark como na 39; na linha de baixo, \"com\", o módulo 22 (conta) e o resto da frase, em sequência."],
];

const css2 = `
.cena{display:grid;grid-template-columns:1280px 1fr;gap:44px;align-items:start}
.cena img{width:1280px;border-radius:12px;display:block}
.cena .n{font-size:110px;font-weight:800;color:#0064F5;line-height:1;margin-bottom:6px}
.cena .t{font-size:26px;font-weight:700;color:#000F44;margin-bottom:26px}
.cena dt{font-size:19px;font-weight:700;color:#0064F5;text-transform:uppercase;letter-spacing:.05em;margin-top:18px}
.cena dd{margin:6px 0 0;font-size:23px;line-height:1.35}
`;
const pag = (cls, html) => `<section class="p ${cls}">${html}</section>`;

let h = "";
h += pag("az", `<div class="k">Retrospectiva 2026 · v3.3</div>
<h1>Storyboard · lettering</h1>
<p style="font-size:44px;font-weight:700;margin:30px 0 40px">As 10 cenas com lettering do roteiro técnico final, em dois templates.</p>
<p style="font-size:28px"><b>Faixa</b> para as cenas só de número (07, 12, 18, 31), vinda da proposta C.<br><b>Módulo</b> para número + frase e marcas de programa (16, 24, 37, 38, 39, 40): grupo centralizado,<br>texto com a mesma largura do módulo e centralizado nela; módulo sozinho = box de cantos arredondados.</p>
<p style="position:absolute;bottom:80px;font-size:21px;max-width:1650px">Quadros estáticos (layout). Texto: só o copy do roteiro. A cena 27 (manchete simulada) também tem lettering, mas o texto ainda não chegou.</p>`);
h += pag("", `<div class="k">Visão geral</div><div class="g" style="grid-template-columns:repeat(4,1fr)">${CENAS.map(([id, n, t]) => `<div><img src="${jpg(id)}"><b>Cena ${n} · ${t}</b></div>`).join("")}</div>`);
for (const [id, n, t, copy, off, mov] of CENAS) {
  h += pag("", `<div class="k">Lettering · cena ${n}</div><div class="cena"><img src="${jpg(id)}"><div>
<div class="n">${n}</div><div class="t">${esc(t)}</div>
<dl><dt>Texto em tela (roteiro)</dt><dd>${esc(copy)}</dd><dt>Áudio</dt><dd>${esc(off)}</dd><dt>Movimento previsto</dt><dd>${esc(mov)}</dd></dl></div></div>`);
}
h += pag("mini", `<div class="k">O que ainda falta · 1/2</div><h2>Onde estamos</h2>${md(chave(A, "1."))}`);
h += pag("mini", `<div class="k">O que ainda falta · 2/2</div><h2>O que falta construir</h2>${md(chave(A, "2."))}`);
h += pag("mini", `<div class="k">O que depende de vocês</div>${md(chave(A, "3."))}<h3>Ordem sugerida</h3>${md(chave(A, "4."))}`);

const htmlPath = path.join(TMP, "sb.html");
fs.writeFileSync(htmlPath, `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>${css}${css2}</style><body>${h}</body></html>`);
const b = await chromium.launch();
const pg = await b.newPage();
await pg.goto(`file://${htmlPath}`, { waitUntil: "networkidle" });
await pg.evaluate(() => document.fonts.ready);
const saida = path.join(PROJ, "storyboard-letterings.pdf");
await pg.pdf({ path: saida, width: "1920px", height: "1080px", printBackground: true });
await b.close();
fs.rmSync(TMP, { recursive: true, force: true });
console.log("ok", saida);
