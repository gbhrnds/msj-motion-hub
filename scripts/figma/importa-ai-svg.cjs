// Importa telas ajustadas no Illustrator (SVG com texto vivo) para o formato de layout do Remotion.
//   - formas, logos e ícones: markup SVG com as cores das classes já resolvidas (fill/stroke inline);
//   - texto: <text> vivo em Agibank Sans (peso pelo nome da fonte do Illustrator), posição exata.
// Uso: node scripts/figma/importa-ai-svg.cjs <pasta-svg> <pasta-saida-json> ids...
//      (lê <pasta-svg>/RET-2026_<id>.svg e escreve <pasta-saida-json>/<id>.json)
const { chromium } = (() => { try { return require("playwright"); } catch { return require("./playwright-chrome.cjs"); } })();
const fs = require("fs");
const path = require("path");
const [dirSvg, dirOut, ...ids] = process.argv.slice(2);
const repo = path.resolve(__dirname, "../..");
const PESOS = { 300: "Light", 400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold", 800: "ExtraBold" };
const FF = Object.entries(PESOS)
  .map(([w, n]) => `@font-face{font-family:"Agibank Sans";font-weight:${w};src:url(file://${repo}/brand/fonts/AgibankSans-${n}.woff2)}`)
  .join("");

(async () => {
  fs.mkdirSync(dirOut, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  for (const id of ids) {
    const svg = fs.readFileSync(path.join(dirSvg, `RET-2026_${id}.svg`), "utf8").replace(/<\?xml[^>]*>/, "");
    await p.setContent(`<html><meta charset="utf-8"><style>${FF} body{margin:0}</style><body>${svg}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    const l = await p.evaluate(() => {
      const raiz = document.querySelector("svg");
      const pesoDe = (fam) => {
        const m = fam.match(/AgibankSans-([A-Za-z]+)/);
        const nome = m ? m[1].replace(/Italic$/, "") : "Regular";
        return { Light: 300, Regular: 400, Medium: 500, SemiBold: 600, Bold: 700, ExtraBold: 800, Black: 900 }[nome] ?? 400;
      };
      const r2 = (n) => Math.round(n * 100) / 100;
      const hex = (c) => {
        const m = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        return m ? "#" + [m[1], m[2], m[3]].map((v) => (+v).toString(16).padStart(2, "0")).join("") : c;
      };
      const caixa = (el) => {
        const bb = el.getBoundingClientRect();
        return [Math.round(bb.left), Math.round(bb.top), Math.round(bb.width), Math.round(bb.height)];
      };
      // resolve as classes em atributos (para o markup sobreviver fora deste SVG)
      // lê o estilo do original (no documento) e grava na cópia, elemento a elemento
      const inline = (orig, el) => {
        const os = [orig, ...orig.querySelectorAll("*")];
        [el, ...el.querySelectorAll("*")].forEach((e, i) => {
          if (!(e instanceof SVGElement)) return;
          const cs = getComputedStyle(os[i]);
          if (["path", "rect", "circle", "ellipse", "polygon", "polyline", "line"].includes(e.tagName)) {
            e.setAttribute("fill", cs.fill === "none" ? "none" : hex(cs.fill));
            if (cs.stroke && cs.stroke !== "none") {
              e.setAttribute("stroke", hex(cs.stroke));
              e.setAttribute("stroke-width", cs.strokeWidth);
            }
            if (cs.opacity !== "1") e.setAttribute("opacity", cs.opacity);
          }
          // máscara de recorte vinda de classe CSS (o Illustrator esconde sobras assim): vira atributo
          if (cs.clipPath && cs.clipPath !== "none") e.setAttribute("clip-path", cs.clipPath.replace(/"/g, ""));
          e.removeAttribute("class");
          e.removeAttribute("style");
        });
        return el;
      };
      const elementos = [];
      const texto = (t) => {
        const cs = getComputedStyle(t);
        const tr = t.transform.baseVal.consolidate();
        const ox = tr ? tr.matrix.e : 0;
        const oy = tr ? tr.matrix.f : 0;
        // só as tspans "folha": cada uma com o próprio estilo (o Illustrator mistura peso e cor dentro de uma linha)
        const spans = [...t.querySelectorAll("tspan")].filter((s) => !s.querySelector("tspan"));
        const partes = spans.length ? spans : [t];
        for (const s of partes) {
          const ss = getComputedStyle(s);
          const fs = parseFloat(ss.fontSize);
          const ls = ss.letterSpacing === "normal" ? 0 : parseFloat(ss.letterSpacing);
          const x = ox + (parseFloat(s.getAttribute("x")) || 0);
          const y = oy + (parseFloat(s.getAttribute("y")) || 0);
          if (y < 0 || y > 1080 + fs || x > 1920) continue; // fora da prancheta (sobras do arquivo)
          elementos.push({ tipo: "texto", s: s.textContent, peso: pesoDe(ss.fontFamily), fs: r2(fs), ls: r2(ls), cor: hex(ss.fill), x: r2(x), y: r2(y), caixa: caixa(s) });
        }
      };
      const anda = (el) => {
        for (const c of [...el.children]) {
          if (c.tagName === "defs" || c.tagName === "style" || c.tagName === "title") continue;
          if (c.tagName === "text") texto(c);
          else if (c.tagName === "g" && c.querySelector("text")) anda(c);
          else if (caixa(c)[1] > 1080) continue; // fora da prancheta
          else {
            const bx = caixa(c);
            const nome = c.getAttribute("data-name") || c.id || c.tagName;
            const m = inline(c, c.cloneNode(true));
            m.removeAttribute("id");
            m.removeAttribute("data-name");
            if (c.tagName === "g" || c.tagName === "svg") m.setAttribute("data-nome", nome);
            elementos.push({ tipo: "svg", nome, markup: m.outerHTML.replace(/\s+xmlns="[^"]*"/g, ""), caixa: bx });
          }
        }
      };
      // defs sem <style> (gradientes, recortes)
      const defs = [...raiz.querySelectorAll("defs > :not(style)")].map((d) => d.outerHTML).join("");
      anda(raiz);
      return { defs, elementos };
    });
    fs.writeFileSync(path.join(dirOut, `${id}.json`), JSON.stringify({ id, ...l }, null, 0));
    console.log(id, l.elementos.length, "elementos,", l.elementos.filter((e) => e.tipo === "texto").length, "textos");
  }
  await b.close();
})();
