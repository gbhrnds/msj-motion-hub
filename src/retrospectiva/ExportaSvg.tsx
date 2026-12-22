import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { fontsLoaded } from "../fonts";

/*
 * Exporta uma tela parada como SVG editável no Figma (arrastar o arquivo para o canvas).
 * Percorre o DOM já renderizado e escreve, na ordem de pintura:
 *   - formas: painéis (clip-path: path) e retângulos com fundo → <path>/<rect>;
 *   - fotos: <image> recortada pelo painel; logos SVG e ícones (máscara) → vetores inline;
 *   - textos: <text> com Agibank Sans, peso, corpo, cor e uma <tspan> por linha real.
 * Cada camada recebe um id legível (vira o nome da camada no Figma).
 * O SVG sai pelo console em pedaços ("SVG|<parte>|<total>|<texto>"), lidos por scripts/figma-svg.mjs.
 */

const r = (n: number) => Math.round(n * 100) / 100;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const visivel = (c: string) => c && c !== "transparent" && !/rgba\(.*,\s*0\)$/.test(c);
const nomeDe = (s: string) => s.replace(/\s+/g, " ").trim().slice(0, 48);

const opacidade = (el: Element | null, raiz: Element): number => {
  let o = 1;
  for (let e = el; e && e !== raiz.parentElement; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
  return o;
};

/** Fill único para um SVG oficial (ícones e logos pintados por máscara). */
const pinta = (svg: string, c: string) =>
  svg
    .replace(/<\?xml[^>]*>|<!--[\s\S]*?-->/g, "")
    .replace(/fill="(?!none)[^"]*"/g, `fill="${c}"`)
    .replace(/fill:\s*(?!none)[^;"}]+/g, `fill:${c}`)
    .replace(/<svg\b/, `<svg fill="${c}"`);

const urlDe = (bg: string) => {
  const m = bg.match(/url\("?([^")]+)"?\)/);
  return m ? m[1] : null;
};

const dataUrl = async (src: string): Promise<string> => {
  const b = await (await fetch(src)).blob();
  return await new Promise((ok) => {
    const fr = new FileReader();
    fr.onload = () => ok(String(fr.result));
    fr.readAsDataURL(b);
  });
};

/** SVG externo → <svg x y w h viewBox> interno (sem cabeçalho XML). */
const aninha = (txt: string, x: number, y: number, w: number, h: number, id: string, extra = "") => {
  const corpo = txt.replace(/<\?xml[^>]*>|<!--[\s\S]*?-->|<!DOCTYPE[^>]*>/g, "");
  return corpo.replace(/<svg\b([^>]*)>/, (_m, at: string) => {
    const vb = at.match(/viewBox="([^"]+)"/);
    const limpo = at.replace(/\s(width|height|x|y|id|style)="[^"]*"/g, "");
    return `<svg id="${esc(id)}" x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}"${vb ? "" : ""}${limpo}${extra}>`;
  });
};

async function exporta(raiz: HTMLElement): Promise<string> {
  const ox = raiz.getBoundingClientRect().left;
  const oy = raiz.getBoundingClientRect().top;
  const partes: string[] = [];
  let nClip = 0;
  const cache = new Map<string, string>();
  const texto = async (u: string) => {
    if (!cache.has(u)) cache.set(u, await (await fetch(u)).text());
    return cache.get(u)!;
  };

  const percorre = async (el: Element) => {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") return;
    const op = opacidade(el, raiz);
    if (op < 0.02) return;
    const b = el.getBoundingClientRect();
    const [x, y, w, h] = [b.left - ox, b.top - oy, b.width, b.height];
    const opa = op < 0.999 ? ` opacity="${r(op)}"` : "";

    if (el instanceof SVGSVGElement) {
      const nome = el.getAttribute("data-camada") ?? "logo";
      // formas giradas/espelhadas (CSS rotate/scale): exporta no tamanho real e gira no SVG, sem esticar para a caixa
      const ang = parseFloat(cs.rotate) || 0;
      const esp = /^-1\b/.test(cs.scale);
      if (ang || esp) {
        const w0 = el.width.baseVal.value;
        const h0 = el.height.baseVal.value;
        const cx = x + w / 2;
        const cy = y + h / 2;
        const tr = `rotate(${r(ang)} ${r(cx)} ${r(cy)})${esp ? ` translate(${r(2 * cx)} 0) scale(-1 1)` : ""}`;
        partes.push(`<g id="${esc(nome)}" transform="${tr}">${aninha(el.outerHTML, cx - w0 / 2, cy - h0 / 2, w0, h0, nome + " forma", opa)}</g>`);
        return;
      }
      partes.push(aninha(el.outerHTML, x, y, w, h, nome, opa));
      return;
    }
    if (el instanceof HTMLImageElement) {
      const src = el.currentSrc || el.src;
      const nome = decodeURIComponent(src.split("/").pop() ?? "imagem");
      // recorte: o painel (clip-path: path) mais próximo acima da imagem
      let clipAttr = "";
      for (let p = el.parentElement; p && p !== raiz; p = p.parentElement) {
        const m = getComputedStyle(p).clipPath.match(/path\("([^"]+)"\)/);
        if (m) {
          const pb = p.getBoundingClientRect();
          const id = `recorte${nClip++}`;
          partes.push(`<clipPath id="${id}"><path d="${m[1]}" transform="translate(${r(pb.left - ox)} ${r(pb.top - oy)})"/></clipPath>`);
          clipAttr = ` clip-path="url(#${id})"`;
          break;
        }
      }
      if (/\.svg($|\?)/.test(src)) {
        let t = await texto(src);
        if (getComputedStyle(el).filter.includes("invert")) t = pinta(t, "#FFFFFF");
        partes.push(`<g id="${esc(nome)}"${clipAttr}${opa}>${aninha(t, x, y, w, h, nome)}</g>`);
      } else {
        const d = await dataUrl(src);
        const fit = getComputedStyle(el).objectFit === "cover" ? "slice" : "meet";
        partes.push(`<g id="foto ${esc(nome)}"${clipAttr}${opa}><image x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" preserveAspectRatio="xMidYMid ${fit}" href="${d}"/></g>`);
      }
      return;
    }

    // forma: painel recortado por path() ou bloco com cor de fundo
    let clip = cs.clipPath.match(/path\("([^"]+)"\)/);
    // faixas: clip-path: polygon(...) em px ou % da caixa → path equivalente
    const poli = cs.clipPath.match(/^polygon\((.+)\)$/);
    if (!clip && poli) {
      const v = (t: string, tot: number) => (t.endsWith("%") ? (parseFloat(t) / 100) * tot : parseFloat(t));
      const pts = poli[1].split(",").map((pp) => pp.trim().split(/\s+/)).map(([a, b]) => `${r(v(a, w))} ${r(v(b, h))}`);
      clip = ["", "M" + pts.join("L") + "Z"] as unknown as RegExpMatchArray;
    }
    const mask = urlDe(cs.maskImage || (cs as unknown as Record<string, string>).webkitMaskImage || "");
    if (mask) {
      // ícone oficial pintado por máscara: vira vetor com fill único
      const t = await texto(mask);
      const nome = "ícone " + decodeURIComponent(mask.split("/").pop()!.replace(/\.(svg|png)$/, ""));
      if (/\.svg($|\?)/.test(mask)) {
        let extra = "";
        if (cs.maskSize.includes("100%")) extra = ` preserveAspectRatio="none"`;
        partes.push(aninha(pinta(t, cs.backgroundColor), x, y, w, h, nome, opa + extra));
      } else {
        // máscara raster (mapa-múndi): pinta num canvas
        const img = new Image();
        img.src = mask;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = Math.round(w);
        c.height = Math.round(h);
        const g = c.getContext("2d")!;
        g.drawImage(img, 0, 0, c.width, c.height);
        g.globalCompositeOperation = "source-in";
        g.fillStyle = cs.backgroundColor;
        g.fillRect(0, 0, c.width, c.height);
        const cc = cs.clipPath.match(/circle\(([\d.]+)px at ([\d.]+)px ([\d.]+)px\)/);
        let cl = "";
        if (cc) {
          const id = `recorte${nClip++}`;
          partes.push(`<clipPath id="${id}"><circle cx="${r(x + Number(cc[2]))}" cy="${r(y + Number(cc[3]))}" r="${cc[1]}"/></clipPath>`);
          cl = ` clip-path="url(#${id})"`;
          if (Number(cc[1]) < 0.5) return;
        }
        partes.push(`<g id="${esc(nome)}"${cl}${opa}><image x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" href="${c.toDataURL("image/png")}"/></g>`);
      }
      return;
    }
    if (clip && visivel(cs.backgroundColor)) {
      const nome = poli ? "faixa" : w >= 1919 && h >= 1079 && clip[1].split(/[LC]/).length <= 6 ? "fundo" : "módulo";
      partes.push(`<path id="${nome}" d="${clip[1]}" transform="translate(${r(x)} ${r(y)})" fill="${cs.backgroundColor}"${opa}/>`);
    } else if (visivel(cs.backgroundColor) && w > 0 && h > 0) {
      const rx = parseFloat(cs.borderTopLeftRadius) || 0;
      const nome = w >= 1919 && h >= 1079 ? "fundo" : "bloco";
      partes.push(`<rect id="${nome}" x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${r(rx)}" fill="${cs.backgroundColor}"${opa}/>`);
    }

    for (const n of Array.from(el.childNodes)) {
      if (n.nodeType === Node.TEXT_NODE) {
        const s = n.textContent ?? "";
        if (s.trim()) escreveTexto(n as Text, el as HTMLElement, op);
      } else if (n.nodeType === Node.ELEMENT_NODE) {
        await percorre(n as Element);
      }
    }
  };

  const escreveTexto = (no: Text, pai: HTMLElement, op: number) => {
    const cs = getComputedStyle(pai);
    const s = no.textContent ?? "";
    const rg = document.createRange();
    // agrupa os caracteres em linhas pela posição vertical real
    const linhas: { x: number; topo: number; base: number; txt: string }[] = [];
    for (let i = 0; i < s.length; i++) {
      rg.setStart(no, i);
      rg.setEnd(no, i + 1);
      const rs = rg.getClientRects();
      if (!rs.length) continue;
      const q = rs[0];
      const ult = linhas[linhas.length - 1];
      if (ult && Math.abs(q.top - ult.topo) < q.height * 0.5) ult.txt += s[i];
      else linhas.push({ x: q.left - ox, topo: q.top, base: q.bottom, txt: s[i] });
    }
    if (!linhas.length) return;
    const tam = parseFloat(cs.fontSize);
    const peso = cs.fontWeight;
    const ls = cs.letterSpacing === "normal" ? 0 : parseFloat(cs.letterSpacing);
    // baseline: topo da caixa da linha + ascendente da fonte (medida no canvas)
    const cv = document.createElement("canvas").getContext("2d")!;
    cv.font = `${peso} ${tam}px "Agibank Sans"`;
    const m = cv.measureText("Hg");
    const asc = m.fontBoundingBoxAscent;
    const desc = m.fontBoundingBoxDescent;
    // recorte do pingo do "i" (Wordmark): clip-path inset no próprio span
    let cl = "";
    const ins = cs.clipPath.match(/inset\(([^)]+)\)/);
    if (ins) {
      const pb = pai.getBoundingClientRect();
      const v = ins[1].split(/\s+/).map((k) => (k.endsWith("%") ? parseFloat(k) / 100 : parseFloat(k)));
      const [t0, d0, b0, e0] = [v[0], v[1] ?? v[0], v[2] ?? v[0], v[3] ?? v[1] ?? v[0]];
      const id = `recorte${nClip++}`;
      partes.push(
        `<clipPath id="${id}"><rect x="${r(pb.left - ox + e0 * pb.width)}" y="${r(pb.top - oy + t0 * pb.height)}" width="${r(pb.width * (1 - e0 - d0))}" height="${r(pb.height * (1 - t0 - b0))}"/></clipPath>`,
      );
      cl = ` clip-path="url(#${id})"`;
    }
    const tspans = linhas
      .map((l) => {
        const meio = (l.topo + l.base) / 2 - oy;
        const y = meio + (asc - desc) / 2;
        return `<tspan x="${r(l.x)}" y="${r(y)}">${esc(l.txt.replace(/\s+$/, ""))}</tspan>`;
      })
      .join("");
    const opa = op < 0.999 ? ` opacity="${r(op)}"` : "";
    partes.push(
      `<text id="${esc(nomeDe(s))}" font-family="Agibank Sans" font-weight="${peso}" font-size="${r(tam)}" letter-spacing="${r(ls)}" fill="${cs.color}" xml:space="preserve"${cl}${opa}>${tspans}</text>`,
    );
  };

  await percorre(raiz);
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1920" height="1080" viewBox="0 0 1920 1080">${partes.join("")}</svg>`;
}

export const ExportaSvg: React.FC<{ children: React.ReactNode; atraso?: number }> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [h] = useState(() => delayRender("exporta svg"));
  useEffect(() => {
    (async () => {
      await fontsLoaded;
      await document.fonts.ready;
      await Promise.all(Array.from(document.images).map((i) => (i.complete ? null : i.decode().catch(() => null))));
      await new Promise((ok) => setTimeout(ok, 300));
      const svg = await exporta(ref.current!);
      const N = 8000;
      const total = Math.ceil(svg.length / N);
      for (let i = 0; i < total; i++) console.log(`SVG|${i}|${total}|${svg.slice(i * N, (i + 1) * N)}`);
      continueRender(h);
    })();
  }, [h]);
  return (
    <AbsoluteFill ref={ref} style={{ overflow: "hidden" }}>
      {children}
    </AbsoluteFill>
  );
};
