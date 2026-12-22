import React from "react";
import { Rastro } from "./Rastro";
import { AbsoluteFill, Easing, interpolate, spring, useVideoConfig } from "remotion";
import { fontFamily } from "../fonts";
import { contar, useT } from "./Movimento";
import type { LayoutAjustado } from "./rajadas-ajustadas";
import { layoutP02 } from "./figma-p02";

/*
 * Retrospectiva 2026 · proposta 02 · animação dos layouts ajustados pelo time no Illustrator (2026-12-10, rodada 2026-12-11).
 * Rodada 12/11: gráficos com mais impacto — título → base 2025 cresce → barra 2025 cresce (o número sobe com o topo e conta)
 * → base 2026 → barra 2026 → seta e crescimento → notas com *. Telas só de texto: tipografia cinética.
 * Saída entre telas de motion: pan de câmera 3D (item a item, da esquerda para a direita, com blur horizontal);
 * o empurrão para cima fica só nas transições com o vídeo (feitas pelo bloco, em Sinc06).
 * Regra pedida: tudo entra e sai ELEMENTO A ELEMENTO, respeitando a hierarquia.
 *   - colunas: título → base 2025 → coluna 2025 sobe (valor conta) → base/coluna 2026 → seta + crescimento (conta)
 *     → complemento → nota;
 *   - tipografia cinética: marca/forma → linhas na ordem de leitura; o número entra maior, com mola, e conta;
 *   - saída: ordem inversa, cada item sobe de volta para dentro da própria máscara.
 * O fundo cinza é o do bloco (não é desenhado aqui). Fundo azul da tela entra como uma faixa subindo e sai subindo.
 */

type E = LayoutAjustado["elementos"][number];
type Txt = Extract<E, { tipo: "texto" }>;
const pousa = Easing.bezier(0.16, 1, 0.3, 1);
const tw = (t: number, a: number, d: number, e = pousa) => interpolate(t, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

export const VIAGEM = 14; // quadros de cada item no pan de saída
export const PASSO = 1; // defasagem entre um item e o seguinte
export const panCurva = Easing.bezier(0.7, 0, 0.2, 1);
const sobeCurva = Easing.bezier(0.16, 1, 0.3, 1);
const topo = (l: LayoutAjustado) => planoP02(l).ordem.filter((o) => o.dono === undefined && !(E_branco(l, o.i)));
const E_branco = (l: LayoutAjustado, i: number) => { const e = l.elementos[i]; return e.tipo === "texto" && !e.s.trim(); };
/** Quadros que a saída (pan) inteira leva: a tela seguinte começa a se montar logo depois. */
export const saidaP02 = (id: string) => VIAGEM + PASSO * (topo(ajusta(layoutP02(id))).length - 1);
/** Cor da faixa de fundo da tela (null quando o fundo é o cinza do bloco). */
export const faixaP02 = (id: string | undefined) => {
  if (!id || !/^P\d\d$/.test(id)) return null;
  const f = ajusta(layoutP02(id.slice(1))).elementos.find((e) => ehFundo(e) && !fundoCinza(e));
  return f && f.tipo === "svg" ? (f.markup.match(/#[0-9a-f]{6}/i)?.[0].toLowerCase() ?? "faixa") : null;
};
/** Ordem do pan: da esquerda para a direita (todos na mesma curva: quem está à direita nunca alcança quem está à
 *  esquerda, então nada se cruza); a faixa de fundo sai por último. */
export const ordensP02 = (l: LayoutAjustado) => {
  const P = planoP02(l);
  const E = l.elementos;
  const its = topo(l).map((o) => P.porI.get(o.i)!);
  const porX = its.filter((o) => o.tipo !== "faixa").sort((x, y) => E[x.i].caixa[0] - E[y.i].caixa[0] || E[x.i].caixa[1] - E[y.i].caixa[1]);
  const faixa = its.filter((o) => o.tipo === "faixa");
  return { saida: [...porX, ...faixa], P };
};

/** Ajustes de texto combinados depois do layout: só "bi"/"mi" (sem "bilhões"), com a linha recentralizada. */
const ajusta = (l0: LayoutAjustado): LayoutAjustado => {
  // ids dos recortes do Illustrator ("clippath-1"…) ganham o id da tela: duas telas no mesmo quadro não colidem
  const pre = (s: string) => s.replace(/id="([^"]+)"/g, `id="${l0.id}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#${l0.id}-$1)`);
  const l: LayoutAjustado = { ...l0, defs: pre(l0.defs), elementos: l0.elementos.map((e) => (e.tipo === "svg" ? { ...e, markup: pre(e.markup) } : e)) };
  // erro de digitação do arquivo (roteiro técnico: "Promoções")
  if (l.id === "P02-26") return { ...l, elementos: l.elementos.map((e) => (e.tipo === "texto" && e.s === "Promomoções" ? { ...e, s: "Promoções" } : e)) };
  // notas dos gráficos 08, 11, 17 e 30 (pedido de 12/12): embaixo das barras, alinhadas à direita da última barra
  if (["P02-08", "P02-11", "P02-17", "P02-30"].includes(l.id)) {
    const cols = colunasDe(l.elementos).map((i) => l.elementos[i]);
    const dir = Math.max(...cols.map((c) => c.caixa[0] + c.caixa[2]));
    const fundo = Math.max(...cols.map((c) => c.caixa[1] + c.caixa[3]));
    return {
      ...l,
      elementos: l.elementos.map((e) => {
        if (!ehNota(e) || e.tipo !== "texto") return e;
        const dx = dir - (e.caixa[0] + e.caixa[2]);
        const dy = fundo + 48 - e.y;
        return { ...e, x: e.x + dx, y: e.y + dy, caixa: [e.caixa[0] + dx, e.caixa[1] + dy, e.caixa[2], e.caixa[3]] as [number, number, number, number] };
      }),
    };
  }
  if (l.id !== "P02-18") return l;
  const els = l.elementos.map((e) => (e.tipo === "texto" && e.s === "bilhões" ? { ...e, s: "bi" } : e));
  // "bilhões" (299 px) → "bi" (~84 px): a linha R$ 2,1 bi anda metade da diferença para continuar centralizada
  const dx = (299 - 84) / 2;
  return { ...l, elementos: els.map((e) => (e.tipo === "texto" && ["R$", "2,1", "bi"].includes(e.s) ? { ...e, x: e.x + dx, caixa: [e.caixa[0] + dx, e.caixa[1], e.caixa[2], e.caixa[3]] as [number, number, number, number] } : e)) };
};

const ehFundo = (e: E) => e.tipo === "svg" && e.caixa[2] >= 1900 && e.caixa[3] >= 1000;
const fundoCinza = (e: E) => e.tipo === "svg" && /#f3f3f3/i.test(e.markup);
const ehNumero = (e: E) => e.tipo === "texto" && /\d/.test(e.s) && !/^20\d\d$/.test(e.s) && !e.s.startsWith("*");
const ehNota = (e: E) => e.tipo === "texto" && e.s.startsWith("*");
/** Colunas do gráfico: retângulos de 180–420 px de largura que aparecem pelo menos 2 vezes com a mesma largura
 *  (rodada 14/12: as colunas passaram de 340 para 253–294 px). */
const colunasDe = (E: E[]) => {
  const cand = E.map((e, i) => ({ e, i })).filter(({ e }) => e.tipo === "svg" && !ehFundo(e) && e.caixa[2] >= 180 && e.caixa[2] <= 420);
  return cand.filter(({ e }) => cand.filter((o) => Math.abs(o.e.caixa[2] - e.caixa[2]) < 4).length >= 2).map(({ i }) => i);
};
const dentro = (a: E, b: E) => {
  const [x, y, w, h] = a.caixa;
  const [X, Y, W, H] = b.caixa;
  const cx = x + w / 2;
  const cy = y + h / 2;
  return cx > X && cx < X + W && cy > Y && cy < Y + H;
};

type Item = { i: number; em: number; tipo: "texto" | "corpo" | "base" | "seta" | "marca" | "faixa"; conta?: boolean; mola?: boolean; dono?: number };
type Plano = { ordem: Item[]; porI: Map<number, Item> };

/** Coreografia derivada do próprio layout. */
export const planoP02 = (l: LayoutAjustado, inicio = 4): Plano => {
  const E = l.elementos;
  const idx = E.map((_, i) => i);
  const ordem: Item[] = [];
  const add = (it: Item) => ordem.push(it);
  const fundo = idx.find((i) => ehFundo(E[i]));
  if (fundo !== undefined && !fundoCinza(E[fundo])) add({ i: fundo, em: inicio - 4, tipo: "faixa" });
  const colunas = colunasDe(E);
  if (colunas.length) {
    // ------------------------------------------------------------ colunas
    // bases = a fileira de baixo (mesmo topo); corpos = as de cima
    const topoBase = Math.max(...colunas.map((i) => E[i].caixa[1]));
    const corpos = colunas.filter((i) => E[i].caixa[1] < topoBase - 10).sort((a, b) => E[a].caixa[0] - E[b].caixa[0]);
    const bases = colunas.filter((i) => !corpos.includes(i)).sort((a, b) => E[a].caixa[0] - E[b].caixa[0]);
    const daColuna = (c: number) => idx.filter((i) => E[i].tipo === "texto" && dentro(E[i], E[c]));
    const livres = idx.filter((i) => E[i].tipo === "texto" && !colunas.some((c) => dentro(E[i], E[c])) && !ehNota(E[i]));
    const cresc = livres.filter((i) => ehNumero(E[i])).sort((a, b) => (E[b] as Txt).fs - (E[a] as Txt).fs)[0];
    // título: o texto acima do número de crescimento (no layout novo, no alto da tela); o resto acompanha o número
    const capC = (E[cresc] as Txt).y - 0.7 * (E[cresc] as Txt).fs; // topo das letras do número (a caixa inclui folga)
    const titulo = livres.filter((i) => i !== cresc && (E[i] as Txt).y < capC + 10).sort((a, b) => E[a].caixa[1] - E[b].caixa[1] || E[a].caixa[0] - E[b].caixa[0]);
    const junto = livres.filter((i) => i !== cresc && !titulo.includes(i) && (E[i] as Txt).s.trim()); // "posições"
    const seta = idx.find((i) => E[i].tipo === "svg" && !ehFundo(E[i]) && !colunas.includes(i));
    let t = inicio;
    // rodada 12/11 (tempo de leitura): mesma ordem, mas cada etapa começa antes de a anterior terminar
    titulo.forEach((i) => {
      add({ i, em: t, tipo: "texto" });
      t += 2;
    });
    t += 2;
    // 2025 inteiro (base → barra), depois 2026
    corpos.forEach((c, k) => {
      const b = bases[k];
      const t0 = t + k * 6;
      if (b !== undefined) {
        add({ i: b, em: t0, tipo: "base" });
        daColuna(b).forEach((i) => add({ i, em: t0, tipo: "texto", dono: b }));
      }
      add({ i: c, em: t0 + 3, tipo: "corpo" });
      daColuna(c).forEach((i) => add({ i, em: t0 + 3, tipo: "texto", conta: ehNumero(E[i]), dono: c }));
    });
    t += 6 * corpos.length + 8;
    if (seta !== undefined) add({ i: seta, em: t, tipo: "seta" });
    if (cresc !== undefined) add({ i: cresc, em: t + 1, tipo: "texto", conta: true, mola: true });
    junto.forEach((i) => add({ i, em: t + 4, tipo: "texto" }));
    idx.filter((i) => ehNota(E[i])).forEach((i) => add({ i, em: t + 8, tipo: "texto" }));
  } else {
    // ------------------------------------------------------------ tipografia cinética
    let t = inicio;
    const textos0 = idx.filter((i) => E[i].tipo === "texto" && !ehNota(E[i]) && (E[i] as Txt).s.trim());
    const leitura = (lista: number[]) =>
      [...lista].sort((a, b) => (Math.abs((E[a] as Txt).y - (E[b] as Txt).y) < 50 ? E[a].caixa[0] - E[b].caixa[0] : (E[a] as Txt).y - (E[b] as Txt).y));
    const entra = (i: number) => {
      const grande = (E[i] as Txt).fs >= 150;
      add({ i, em: t, tipo: "texto", conta: grande && ehNumero(E[i]), mola: grande });
      t += grande ? 6 : Math.max(4, PASSO_PALAVRA * nPalavras((E[i] as Txt).s));
    };
    // VS06 · tela dividida (Cybersegurança): título, o fio do meio, a coluna da esquerda inteira e depois a da direita
    const div = idx.find((i) => E[i].tipo === "svg" && (E[i] as { nome?: string }).nome === "divisor");
    if (div !== undefined) {
      const [dx, dy] = E[div].caixa;
      const cxDe = (i: number) => E[i].caixa[0] + E[i].caixa[2] / 2;
      leitura(textos0.filter((i) => E[i].caixa[1] + E[i].caixa[3] < dy)).forEach(entra);
      leitura(textos0.filter((i) => E[i].caixa[1] + E[i].caixa[3] >= dy && cxDe(i) < dx)).forEach(entra);
      t += 2;
      // pedido 16/12: o fio só entra quando o número da direita ("99,2%") começa a animar
      add({ i: div, em: t, tipo: "marca" });
      leitura(textos0.filter((i) => E[i].caixa[1] + E[i].caixa[3] >= dy && cxDe(i) >= dx)).forEach(entra);
      idx.filter((i) => ehNota(E[i])).forEach((i) => add({ i, em: t + 8, tipo: "texto" }));
      return { ordem, porI: new Map(ordem.map((o) => [o.i, o])) };
    }
    const marcas = idx.filter((i) => E[i].tipo === "svg" && i !== fundo).sort((a, b) => E[b].caixa[2] * E[b].caixa[3] - E[a].caixa[2] * E[a].caixa[3]);
    marcas.forEach((i) => {
      add({ i, em: t, tipo: "marca" });
      t += 4;
    });
    if (marcas.length) t += 2;
    // ordem de leitura: linhas (pela linha de base) de cima para baixo, da esquerda para a direita
    const textos = idx.filter((i) => E[i].tipo === "texto" && !ehNota(E[i]) && (E[i] as Txt).s.trim());
    const base = (i: number) => (E[i] as Txt).y;
    const ordenados = [...textos].sort((a, b) => (Math.abs(base(a) - base(b)) < 50 ? E[a].caixa[0] - E[b].caixa[0] : base(a) - base(b)));
    ordenados.forEach((i) => {
      const grande = (E[i] as Txt).fs >= 150;
      add({ i, em: t, tipo: "texto", conta: grande && ehNumero(E[i]), mola: grande });
      t += grande ? 6 : Math.max(4, PASSO_PALAVRA * nPalavras((E[i] as Txt).s));
    });
    idx.filter((i) => ehNota(E[i])).forEach((i) => add({ i, em: t + 8, tipo: "texto" }));
  }
  return { ordem, porI: new Map(ordem.map((o) => [o.i, o])) };
};

/** Texto palavra por palavra: cada palavra sobe e acende na sua vez (tspans, sem medir nada). `p0`: quadro da 1ª palavra. */
export const PASSO_PALAVRA = 2;
const SOBE_PALAVRA = 10;
const TextoPalavras: React.FC<{ e: Txt; t: number; p0: number }> = ({ e, t, p0 }) => {
  const ws = e.s.split(/(?<= )/); // mantém o espaço grudado na palavra
  let antes = 0;
  return (
    <text x={e.x} y={e.y} fontFamily={fontFamily} fontWeight={e.peso} fontSize={e.fs} letterSpacing={e.ls} fill={e.cor} xmlSpace="preserve">
      {ws.map((w, k) => {
        const em = p0 + k * PASSO_PALAVRA;
        const o = (1 - tw(t, em, SOBE_PALAVRA, sobeCurva)) * e.fs * 0.55;
        const dy = o - antes;
        antes = o;
        return (
          <tspan key={k} dy={dy} fillOpacity={interpolate(t, [em, em + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
            {w}
          </tspan>
        );
      })}
    </text>
  );
};
/** texto que entra palavra por palavra (sem deslocamento do item inteiro: não leva rastro) */
const palavras0 = (it: Item, e: E) => e.tipo === "texto" && it.tipo !== "faixa" && !it.mola && !it.conta && nPalavras((e as Txt).s) > 1;
export const nPalavras = (s: string) => s.trim().split(/\s+/).length;

/** `ancora`: o número que conta fica preso pela direita (quando vem "bi"/"mi" depois) ou pelo centro da barra,
 *  para não abrir vão nem andar enquanto os dígitos mudam de largura. */
const TextoVivo: React.FC<{ e: Txt; s?: string; ancora?: "end" | "middle" }> = ({ e, s, ancora }) => (
  <text
    x={ancora === "end" ? e.caixa[0] + e.caixa[2] : ancora === "middle" ? e.caixa[0] + e.caixa[2] / 2 : e.x}
    textAnchor={ancora}
    y={e.y} fontFamily={fontFamily} fontWeight={e.peso} fontSize={e.fs} letterSpacing={e.ls} fill={e.cor} xmlSpace="preserve"
  >
    {s ?? e.s}
  </text>
);


/** Barra que cresce de verdade: o topo (cantos arredondados) sobe e o corpo acompanha, a base fica parada. */
const altura = (p: number, h: number, cap: number, min: number) => Math.max(min, Math.min(h, min + (h - min) * p));
const Cresce: React.FC<{ e: E; p: number; pAntes: number; base: boolean; cid: string; filhos: { e: Txt; s?: string; ancora?: "end" | "middle" }[] }> = ({ e, p, pAntes, base, cid, filhos }) => {
  const [x, y, w, h] = e.caixa;
  const k = w / 340; // medidas do desenho original (colunas de 340 px), proporcionais à largura atual
  const cap = base ? Math.min(h * 0.55, 95 * k) : 42 * k;
  const min = Math.min(h, base ? cap + 12 * k : cap + 78 * k);
  const H = altura(p, h, cap, min);
  const d = h - H;
  void pAntes;
  const op = Math.min(1, p * 8);
  const mk = e.tipo === "svg" ? e.markup : "";
  return (
    <g opacity={op}>
      <defs>
        <clipPath id={`${cid}-c`}>
          <rect x={x - 12} y={y - 12} width={w + 24} height={cap + 16} />
        </clipPath>
        <clipPath id={`${cid}-b`}>
          <rect x={x - 12} y={y + d + cap} width={w + 24} height={H - cap + 20} />
        </clipPath>
        <clipPath id={`${cid}-t`}>
          {/* só a parte reta da barra: o número nunca aparece no corte inclinado de baixo nem no vão até a base */}
          <rect x={x} y={y + d} width={w} height={Math.max(0, H - (base ? 0 : 82 * k))} />
        </clipPath>
      </defs>
      {/* rodada 14/12: sem blur no crescimento. O blur só no topo vazava acima da barra e deixava uma emenda clara. */}
      <g clipPath={`url(#${cid}-b)`} dangerouslySetInnerHTML={{ __html: mk }} />
      <g transform={`translate(0 ${d})`} clipPath={`url(#${cid}-c)`} dangerouslySetInnerHTML={{ __html: mk }} />
      {/* número e ano sobem com o topo, sempre dentro da barra */}
      <g clipPath={`url(#${cid}-t)`}>
        <g transform={`translate(0 ${d})`}>
          {filhos.map((f, k) => (
            <TextoVivo key={k} e={f.e} s={f.s} ancora={f.ancora} />
          ))}
        </g>
      </g>
    </g>
  );
};

/**
 * `fundoFixo`: a camada da tela já chega empurrando a janela (primeira tela do bloco): a faixa de fundo fica parada.
 * `saiEm`: quadro em que começa o pan de saída (item a item). Sem `saiEm`, a tela sai inteira com o bloco.
 */
export const TelaP02: React.FC<{ id: string; dur: number; saiEm?: number; inicio?: number; fundoFixo?: boolean; antes?: string; depois?: string }> = ({ id, dur, saiEm, inicio = 0, fundoFixo, antes, depois }) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const l = React.useMemo(() => ajusta(layoutP02(id)), [id]);
  const O = React.useMemo(() => ordensP02(l), [l]);
  const P = React.useMemo(() => planoP02(l, inicio), [l, inicio]);
  const E = l.elementos;
  // duas telas seguidas com a mesma faixa de fundo: a faixa fica parada (só os itens trocam)
  const minha = faixaP02(`P${id}`);
  const faixaChegou = minha !== null && faixaP02(antes) === minha;
  const faixaFica = minha !== null && faixaP02(depois) === minha;
  void dur;
  const pan = (it: Item, tt: number) => {
    const k = O.saida.findIndex((o) => o.i === it.i);
    if (saiEm === undefined || k < 0 || (it.tipo === "faixa" && faixaFica)) return 0;
    return tw(tt, saiEm + k * PASSO, VIAGEM, panCurva);
  };
  const itens = P.ordem.filter((o) => o.dono === undefined && !E_branco(l, o.i));
  return (
    <AbsoluteFill style={{ perspective: 1700, perspectiveOrigin: "960px 540px" }}>
      {itens.map((it) => {
        const e = E[it.i];
        const [x, y, w, h] = e.caixa;
        const ps = pan(it, t);
        if (ps >= 0.999) return null;
        const vx = (ps - pan(it, t - 1)) * 2400;
        const cid = `p02-${id}-${it.i}`;
        const filhos = P.ordem.filter((o) => o.dono === it.i);
        // ---- entrada
        let corpo: React.ReactNode;
        let dyE = 0;
        let vy = 0;
        let op = 1;
        let sc = 1;
        if (it.tipo === "faixa") {
          const fixa = fundoFixo || faixaChegou;
          const p = fixa ? 1 : tw(t, it.em, 16, panCurva);
          dyE = (1 - p) * 1080;
          vy = fixa ? 0 : dyE - (1 - tw(t - 1, it.em, 16, panCurva)) * 1080;
          corpo = <g dangerouslySetInnerHTML={{ __html: e.tipo === "svg" ? e.markup : "" }} />;
        } else if (it.tipo === "corpo" || it.tipo === "base") {
          if (t < it.em) return null;
          const dur = it.tipo === "corpo" ? 15 : 9;
          const cont = (o: Item) => {
            const ft = E[o.i] as Txt;
            const unidade = filhos.some((f) => f.i !== o.i && /^(bi|mi)\.?$/.test((E[f.i] as Txt).s.trim()));
            return { e: ft, s: o.conta ? contar(ft.s, tw(t, o.em, dur + 4, Easing.bezier(0.33, 0, 0.2, 1))) : undefined, ancora: o.conta ? (unidade ? ("end" as const) : ("middle" as const)) : undefined };
          };
          corpo = <Cresce e={e} p={tw(t, it.em, dur, sobeCurva)} pAntes={tw(t - 1, it.em, dur, sobeCurva)} base={it.tipo === "base"} cid={cid} filhos={filhos.map(cont)} />;
        } else {
          if (t < it.em) return null;
          // texto, seta e marcas: sobem com blur e acendem; o número grande entra com mola e conta (tipografia cinética)
          const palavras = e.tipo === "texto" && !it.mola && !it.conta && nPalavras((e as Txt).s) > 1;
          const dist = palavras ? 0 : it.tipo === "seta" ? 110 : it.mola ? 60 : 80;
          const p = tw(t, it.em, it.mola ? 14 : 11, sobeCurva);
          dyE = (1 - p) * dist;
          vy = dyE - (1 - tw(t - 1, it.em, it.mola ? 14 : 11, sobeCurva)) * dist;
          op = palavras ? 1 : interpolate(t, [it.em, it.em + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          if (palavras) {
            const fimP = it.em + PASSO_PALAVRA * nPalavras((e as Txt).s) + SOBE_PALAVRA;
            vy = t < fimP ? (e as Txt).fs * 0.04 : 0; // blur leve enquanto as palavras sobem
          }
          if (it.mola) sc = 0.72 + 0.28 * spring({ frame: t - it.em, fps, config: { damping: 12, stiffness: 140, mass: 0.8 } });
          if (it.tipo === "marca" && w * h > 800000) sc = 0.6 + 0.4 * spring({ frame: t - it.em, fps, config: { damping: 16, stiffness: 90 } });
          const ft = e as Txt;
          // pedido 16/12: o fio da Cybersegurança é desenhado de baixo para cima (caminho), sem posição nem opacidade
          const fio = e.tipo === "svg" && (e as { nome?: string }).nome === "divisor";
          if (fio) {
            const pf = tw(t, it.em, 14, sobeCurva);
            dyE = 0; vy = 0; op = 1; sc = 1;
            corpo = (
              <g>
                <defs>
                  <clipPath id={`${cid}-fio`}>
                    <rect x={x - 4} y={y + h * (1 - pf)} width={w + 8} height={h * pf} />
                  </clipPath>
                </defs>
                <g clipPath={`url(#${cid}-fio)`} dangerouslySetInnerHTML={{ __html: e.markup }} />
              </g>
            );
          } else
          corpo =
            e.tipo === "texto" && palavras ? (
              <TextoPalavras e={ft} t={t} p0={it.em} />
            ) : e.tipo === "texto" ? (
              <TextoVivo e={ft} s={it.conta ? contar(ft.s, tw(t, it.em + 1, 18, Easing.bezier(0.33, 0, 0.2, 1)), true) : undefined} />
            ) : (
              <g dangerouslySetInnerHTML={{ __html: e.markup }} />
            );
        }
        const cx = x + w / 2;
        const cy = y + h / 2;
        // rastro sem filtro SVG (ver Rastro.tsx): cópias ao longo do último quadro de movimento
        const rastroDy = palavras0(it, e) ? 0 : vy;
        return (
          <div
            key={it.i}
            style={{
              position: "absolute", inset: 0, opacity: op,
              // pan de câmera 3D: o item corre para a esquerda e gira um pouco, como se a câmera passasse por ele
              transform: ps > 0 ? `translateX(${-ps * 2400}px) rotateY(${ps * 30}deg)` : undefined,
              transformOrigin: `${cx}px ${cy}px`,
            }}
          >
            <Rastro dx={-vx} dy={rastroDy}>
              <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                <defs dangerouslySetInnerHTML={{ __html: l.defs }} />
                <g transform={`translate(0 ${dyE}) translate(${cx} ${cy}) scale(${sc}) translate(${-cx} ${-cy})`}>{corpo}</g>
              </svg>
            </Rastro>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
