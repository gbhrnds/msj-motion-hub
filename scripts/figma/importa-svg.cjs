// Importa as telas ajustadas no Figma (SVG exportado com texto contornado) de volta para o Remotion.
//   - formas, logos, ícones e imagens: entram exatamente como o Figma exportou (markup SVG);
//   - texto: cada contorno de texto é casado com a linha original (mesma cor, mesma proporção da tinta,
//     ordem de camadas) e volta como <text> vivo em Agibank Sans, com corpo e posição recalculados
//     para a tinta cair exatamente onde está no Figma.
// Uso: node scripts/figma/importa-svg.cjs <pasta-figma> <pasta-svg-original> <saida-json> [ajustes.json] ids...
const { chromium } = (() => { try { return require("playwright"); } catch { return require("./playwright-chrome.cjs"); } })();
const fs = require('fs');
const path = require('path');
const [dirFig, dirOrig, dirOut, ajustesArq, ...ids] = process.argv.slice(2);
const ajustes = ajustesArq && fs.existsSync(ajustesArq) ? JSON.parse(fs.readFileSync(ajustesArq, 'utf8')) : {};
const repo = path.resolve(__dirname, '../..');
const PESOS = { 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold', 800: 'ExtraBold' };
const FF = Object.entries(PESOS).map(([w, n]) => `@font-face{font-family:"Agibank Sans";font-weight:${w};src:url(file://${repo}/brand/fonts/AgibankSans-${n}.woff2)}`).join('');
const norm = (c) => {
  if (!c) return '';
  c = c.trim().toLowerCase();
  if (c === 'white') return '#ffffff';
  const m = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (m) return '#' + [m[1], m[2], m[3]].map((v) => (+v).toString(16).padStart(2, '0')).join('');
  return c;
};

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const os = require('os');
  const base = path.join(os.tmpdir(), 'importa-figma.html');
  fs.writeFileSync(base, `<html><meta charset="utf-8"><style>${FF} body{margin:0}</style><body></body></html>`);
  await p.goto('file://' + base);
  await p.evaluate(() => document.fonts.load('400 100px "Agibank Sans"'));
  // tinta de uma string a 100px (caixa relativa à origem x / linha de base), medida em pixels
  const cacheTinta = new Map();
  const tinta = async (s, peso, lsEm) => {
    const k = [s, peso, lsEm].join('|');
    if (cacheTinta.has(k)) return cacheTinta.get(k);
    const r = await p.evaluate(async ({ s, peso, lsEm }) => {
      await document.fonts.load(`${peso} 100px "Agibank Sans"`);
      const c = document.createElement('canvas'); c.width = 4000; c.height = 400;
      const g = c.getContext('2d');
      g.font = `${peso} 100px "Agibank Sans"`; g.letterSpacing = `${lsEm * 100}px`;
      g.fillStyle = '#000'; g.fillText(s, 200, 250);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 100) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      return { dx: x0 - 200, dy: y0 - 250, w: x1 - x0 + 1, h: y1 - y0 + 1 };
    }, { s, peso, lsEm });
    cacheTinta.set(k, r);
    return r;
  };

  fs.mkdirSync(dirOut, { recursive: true });
  for (const id of ids) {
    const orig = fs.readFileSync(path.join(dirOrig, `RET-2026_${id}.svg`), 'utf8').replace(/<\?xml[^>]*>/, '');
    const fig = fs.readFileSync(path.join(dirFig, `RET-2026_${id}.svg`), 'utf8');
    // linhas originais (ordem de pintura)
    const linhas = [];
    for (const t of orig.matchAll(/<text\b([^>]*)>([\s\S]*?)<\/text>/g)) {
      const at = (n) => (t[1].match(new RegExp(`\\s${n}="([^"]*)"`)) || [])[1];
      const fsz = +at('font-size'), ls = +(at('letter-spacing') || 0);
      for (const sp of t[2].matchAll(/<tspan[^>]*>([\s\S]*?)<\/tspan>/g)) {
        const s = sp[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
        linhas.push({ s, peso: +at('font-weight'), lsEm: ls / fsz, cor: norm(at('fill')) });
      }
    }
    // elementos do Figma em ordem (filhos do grupo do frame), com caixa
    const els = await p.evaluate((fig) => {
      document.body.innerHTML = fig;
      const raiz = document.querySelector('svg');
      let g = raiz;
      const filhos = () => [...g.children].filter((c) => !['defs'].includes(c.tagName.toLowerCase()));
      // desce no grupo de recorte do frame
      while (filhos().length === 1 && filhos()[0].tagName.toLowerCase() === 'g') g = filhos()[0];
      const defs = [...raiz.querySelectorAll('defs')].map((d) => d.innerHTML).join('');
      return {
        defs,
        lista: filhos().map((c) => {
          const bb = c.getBoundingClientRect();
          return { tag: c.tagName.toLowerCase(), fill: c.getAttribute('fill') || '', markup: c.outerHTML, x: bb.left, y: bb.top, w: bb.width, h: bb.height };
        }),
      };
    }, fig);
    const aj = ajustes[id] || {};
    const usados = new Set();
    let cursor = 0;
    const textos = {}; // índice do elemento Figma -> texto
    for (const [k, v] of Object.entries(aj.textos || {})) { textos[+k] = { lsEm: 0, ...v }; usados.add(+k); }
    // linhas cujo texto foi trocado à mão no ajuste não procuram par
    const trocadas = new Set(aj.trocadas || []);
    for (const l of linhas) {
      // letra solta (wordmark montado letra a letra): fica como contorno do Figma
      if ([...l.s].length < 2 || trocadas.has(l.s)) continue;
      const t100 = await tinta(l.s, l.peso, l.lsEm);
      const ar = t100.w / t100.h;
      let achou = -1;
      for (let i = cursor; i < els.lista.length && achou < 0; i++) {
        const e = els.lista[i];
        if (usados.has(i) || textos[i] || e.tag !== 'path' || norm(e.fill) !== l.cor) continue;
        const arF = e.w / e.h;
        const fsN = (e.w / t100.w) * 100;
        const alt = e.h / ((t100.h * fsN) / 100);
        if (Math.abs(arF / ar - 1) < 0.12 && fsN > 8 && fsN < 420 && alt > 0.92 && alt < 1.08) achou = i;
      }
      if (achou >= 0) { textos[achou] = l; usados.add(achou); cursor = achou + 1; }
      else l.semPar = true;
    }
    const saida = { id, defs: els.defs, elementos: [] };
    const relatorio = [];
    for (let i = 0; i < els.lista.length; i++) {
      const e = els.lista[i];
      const l = textos[i];
      if (aj.remover && aj.remover.includes(i)) continue;
      if (!l) { saida.elementos.push({ tipo: 'svg', markup: e.markup, caixa: [e.x, e.y, e.w, e.h].map(Math.round) }); continue; }
      const t100 = await tinta(l.s, l.peso, l.lsEm);
      const fsN = (e.w / t100.w) * 100;
      const x = e.x - (t100.dx * fsN) / 100;
      const y = e.y - (t100.dy * fsN) / 100;
      saida.elementos.push({ tipo: 'texto', s: l.s, peso: l.peso, fs: +fsN.toFixed(2), ls: +(l.lsEm * fsN).toFixed(2), cor: l.cor, x: +x.toFixed(1), y: +y.toFixed(1), caixa: [e.x, e.y, e.w, e.h].map(Math.round) });
      relatorio.push(`  [${i}] "${l.s}" ${l.peso} fs ${fsN.toFixed(1)} (alt ${(e.h / ((t100.h * fsN) / 100)).toFixed(2)})`);
    }
    fs.writeFileSync(path.join(dirOut, `${id}.json`), JSON.stringify(saida));
    console.log(`== ${id}: ${Object.keys(textos).length}/${linhas.length} textos`);
    console.log(relatorio.join('\n'));
    const sobras = linhas.filter((l) => l.semPar).map((l) => l.s);
    if (sobras.length) console.log('  SEM PAR:', JSON.stringify(sobras));
    const naoTexto = els.lista.map((e, i) => [i, e]).filter(([i, e]) => !textos[i] && e.tag === 'path' && e.h < 260 && e.w > 30 && !/^#f3f3f3$|^#ffffff$/.test(norm(e.fill)) || false);
    console.log('  paths não-texto:', naoTexto.map(([i, e]) => `[${i}]${norm(e.fill)} ${Math.round(e.x)},${Math.round(e.y)} ${Math.round(e.w)}x${Math.round(e.h)}`).join(' '));
  }
  await b.close();
})();
