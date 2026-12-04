// PDF das famílias padronizadas (v3.1) da Retrospectiva 2026.
// Lê projects/retrospectiva-2026/proposta-familias.md e os PNGs de storyboard/familias
// (COMP=RET-2026-Familias node scripts/storyboard-retrospectiva.mjs ... + quadros-chave dos animatics).
// Uso: node scripts/proposta-familias-pdf.mjs
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const RAIZ = path.resolve(".");
const PROJ = path.join(RAIZ, "projects/retrospectiva-2026");
const Q = path.join(PROJ, "storyboard/familias");
const TMP = path.join(PROJ, "storyboard/.pdf-tmp-f");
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
const P = secoes("proposta-familias.md");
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


const kf = (dir, lista, legendas) =>
  `<div class="g" style="grid-template-columns:repeat(4,1fr)">${lista.map((t, i) => `<div><img src="file://${path.join(Q, dir, `t${t}.png`)}"><b>${legendas[i]}</b></div>`).join("")}</div>`;

let h = "";
h += pag("az", `<div class="k">Retrospectiva 2026 · v3.1</div>
<h1>Famílias</h1>
<p style="font-size:44px;font-weight:700;margin:30px 0 40px">Gráficos, tabelas, letterings, mídia e logo com uma regra só cada.</p>
<p style="font-size:28px">Colunas verticais com o crescimento em destaque, GC só texto, card padrão de matéria,<br>gráfico do Agi+ recriado, marcas de programa e as animações de abertura (agi) e assinatura (Agibank).</p>
<p style="position:absolute;bottom:80px;font-size:21px;max-width:1650px">Quadros estáticos + 3 animatics (mp4 à parte). Texto: só o copy do roteiro e as headlines publicadas. Pessoas e b-roll: frames provisórios.</p>`);

h += pag("mini", `<div class="k">O que mudou</div>${md(chave(P, "1."))}<div class="k" style="margin-top:24px">As famílias</div>${md(chave(P, "2."))}`);

const tres = chave(P, "3.");
const corte = tres.indexOf("**Assinatura");
const tresA = tres.slice(0, corte);
const tresB = tres.slice(corte);
h += pag("", `<div class="k">Logo · abertura "agi na janela" · RET-2026-Abertura-Agi</div>` +
  kf("abertura", ["0.4", "0.8", "1.3", "2.0", "2.4", "2.9", "3.4", "4.6"], ["quadrado verde sobe", "o azul cobre o verde", "o agi sobe de dentro", "o pingo nasce no lugar", "o agi voa para o canto", "a cor troca na borda", "o b-roll sobe no quadrado", "quadrado → tela cheia"]) +
  `<div style="margin-top:26px">${md(tresA)}</div>`);

h += pag("", `<div class="k">Logo · assinatura "do agi ao Agibank" · RET-2026-Assinatura-Agibank</div>` +
  kf("assinatura", ["0.3", "0.8", "1.2", "1.7", "2.2", "2.6", "3.3", "5.0"], ["tela dividida (cena 50)", "painéis sobem; faixa verde", "o azul aparece", "a mosca vem ao centro", "agi grande", "o bank é revelado", "Agibank completo", "assinatura"]) +
  `<div style="margin-top:26px">${md(tresB)}</div>`);

h += pag("", `<div class="k">Fala · costura retângulo ↔ quadrado com a família de colunas · RET-2026-Transicao-Quadrado</div>` +
  kf("transicao", ["0.2", "1.0", "2.0", "2.6", "3.6", "6.0", "7.5", "8.5"], ["fala em tela cheia", "retângulo → quadrado", "quadrado segura", "o título empurra o quadrado", "colunas crescem; crescimento", "próxima fala empurra o dado", "quadrado → retângulo", "GC só texto"]));

h += pag("", `<div class="k">Fala e gráfico (1/2)</div>` + grade(3, [
  ["F03", "GC só texto", "Nome em Bold e cargo em Regular, sem barra; mosca negativa sobre o vídeo."],
  ["F06", "comparativo · versão A", "Módulo de valor (número centralizado) + módulo-base com o ano; o crescimento é a 3ª coluna, verde."],
  ["F07", "comparativo · versão B", "Alternativa: ponte verde ligando o topo das colunas, com o crescimento no meio."],
  ["F08", "ranking · cena 09", "Só 3T25 e 3T26; o índice (↓ 19 posições) no módulo verde."],
  ["F09", "de → para · cena 30", "Base com o período do rodapé (3T25 · 3T26); número centralizado."],
  ["F10", "curva Agi+ · cena 15", "Recriado do relatório; logo Agi+ oficial no título; ~3x no módulo verde."],
]));

h += pag("", `<div class="k">Tabela e lettering</div>` + grade(3, [
  ["F11", "tabela · Ratings (cena 32)", "Fileira de módulos por agência, texto centralizado; AA- em Light, seta + AA em módulo azul."],
  ["F12", "número-herói · cena 37", "Composição centralizada; número centralizado no módulo azul."],
  ["F13", "wordmark · AgiFlow (cena 39)", "Início Light azul, final Bold verde, pingo do i verde. Mesma regra para AgêncIA."],
  ["F14", "programa com logo · cena 24", "Logo oficial do Tô de Dono + número em painel."],
  ["F15", "pílulas · cena 16", "Fileira de módulos (mesmo vão diagonal), texto centralizado; uma por batida da fala."],
  ["F05", "retângulo → quadrado", "A fala fecha no quadrado antes do dado."],
]));

h += pag("", `<div class="k">Mídia, tela dividida, transição e assinatura</div><div style="width:1400px;margin:0 auto">` + grade(2, [
  ["F16", "mídia · cena 46", "Lista da v1: linhas com o logo do veículo; a ativa abre no card (logo · headline · veículo)."],
  ["F17", "tela dividida · cena 50", "Três painéis diagonais; ponto de partida da assinatura."],
  ["F18", "transição · cena 19", "Faixas em cascata; mapa do Brasil (ícone novo) e bonequinhos acendendo."],
  ["F19", "assinatura · cena 51", "Agibank negativo sobre o azul."],
]) + `</div>`);

h += pag("mini", `<div class="k">Mídia · matérias lidas dos links</div>${md(chave(P, "4."))}<div class="k" style="margin-top:24px">Ícones novos</div>${md(chave(P, "5."))}`);
h += pag("", `<div class="k">Para decidir</div><h2>Decisões e dúvidas</h2>${md(chave(P, "6."))}
<p style="margin-top:40px"><b>Próximo passo:</b> com a família de gráfico escolhida (A ou B) e as animações de logo aprovadas, os animatics de cada família no tempo do roteiro.</p>`);

const htmlPath = path.join(TMP, "proposta.html");
fs.writeFileSync(htmlPath, `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>${css}</style><body>${h}</body></html>`);
const b = await chromium.launch();
const pg = await b.newPage();
await pg.goto(`file://${htmlPath}`, { waitUntil: "networkidle" });
await pg.evaluate(() => document.fonts.ready);
await pg.pdf({ path: path.join(PROJ, "proposta-familias.pdf"), width: "1920px", height: "1080px", printBackground: true });
await b.close();
fs.rmSync(TMP, { recursive: true, force: true });
console.log("ok", path.join(PROJ, "proposta-familias.pdf"));
