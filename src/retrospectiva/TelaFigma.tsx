import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { cor } from "../brand/theme";
import { fontFamily } from "../fonts";
import { quebraBoa } from "../brand/quebraDeLinha";
import { LAYOUTS_FIGMA } from "./figma";
import { LogoVeiculo, Materia } from "./Familias";
import { Painel, ret } from "./Hibrida";
import { VAO } from "./Modulo";
import { contar, Surge, useT } from "./Movimento";

/*
 * Retrospectiva 2026 · telas com o layout ajustado à mão no Figma (TUDO.zip, 2026-12-05).
 * O SVG exportado do Figma foi lido por scripts/figma/importa-svg.cjs: cada linha de texto voltou a ser
 * texto (Agibank Sans, mesmo tamanho e posição); formas, ícones e logos ficam como o vetor do Figma.
 * Ainda estático: a animação entra depois do layout aprovado.
 */

export type ElementoFigma =
  | { tipo: "svg"; markup: string; caixa: number[] }
  | { tipo: "texto"; s: string; peso: number; fs: number; ls: number; cor: string; x: number; y: number; caixa: number[] };
export type LayoutFigma = { id: string; defs: string; elementos: ElementoFigma[] };

export const TelaFigma: React.FC<{ id: string; children?: React.ReactNode }> = ({ id, children }) => {
  const l = LAYOUTS_FIGMA[id];
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs dangerouslySetInnerHTML={{ __html: l.defs }} />
        {l.elementos.map((e, i) =>
          e.tipo === "svg" ? (
            <g key={i} fill="none" dangerouslySetInnerHTML={{ __html: e.markup }} />
          ) : (
            <text
              key={i}
              x={e.x}
              y={e.y}
              fontFamily={fontFamily}
              fontWeight={e.peso}
              fontSize={e.fs}
              letterSpacing={e.ls}
              fill={e.cor}
              xmlSpace="preserve"
            >
              {e.s}
            </text>
          ),
        )}
      </svg>
      {children}
    </AbsoluteFill>
  );
};

/* ------------------------------------------- 34 · recortes (só logo e manchete) */

/** Recorte 01: manchete enviada pelo time (2026-12-05). Recorte 02: título da matéria do Finsiders Brasil.
 *  Logos em texto até chegarem os arquivos (os sites não abrem daqui). */
export const RECORTES_34: Materia[] = [
  { veiculo: "Revista Fator Brasil", headline: "Agibank é reconhecido como uma das principais fintechs do mundo na lista The World’s Top Fintech Companies" },
  { veiculo: "Finsiders Brasil", headline: "Ranking global de fintechs tem cinco brasileiros e apenas sete mulheres" },
];

const COL = { x: 960, w: 820 };
// mesmo card das reportagens (46, 47): 820 × 230, veículo 800/32, manchete 700/30 (entrelinha 35)
const H_REC = [230, 230];

const CardRecorte: React.FC<{ m: Materia; y: number; h: number; em: number }> = ({ m, y, h, em }) => (
  <Surge em={em} cx={COL.x + COL.w / 2} cy={y + h / 2}>
    <Painel pts={ret(COL.x, y, COL.w, h)} c={cor.branco} />
    <div style={{ position: "absolute", left: COL.x + 40, top: y + 26, height: 48, display: "flex", alignItems: "center" }}>
      <LogoVeiculo m={m} max={40} />
    </div>
    <div style={{ position: "absolute", left: COL.x + 40, top: y + 88, width: COL.w - 80, fontFamily, fontSize: 30, fontWeight: 700, lineHeight: "35px", color: cor.azulEscuro }}>
      {quebraBoa(m.headline)}
    </div>
  </Surge>
);

export const F34: React.FC = () => {
  const y0 = (1080 - (H_REC[0] + H_REC[1] + VAO)) / 2;
  return (
    <TelaFigma id="34">
      {RECORTES_34.map((m, i) => (
        <CardRecorte key={m.veiculo} m={m} y={i ? y0 + H_REC[0] + VAO : y0} h={H_REC[i]} em={10 + i * 6} />
      ))}
    </TelaFigma>
  );
};

/* ------------------------------------------------------------------ lista */

export const TELAS_F: { id: string; C: React.FC }[] = Object.keys(LAYOUTS_FIGMA)
  .sort()
  .map((id) => ({ id, C: id === "34" ? F34 : () => <TelaFigma id={id} /> }));

/* =====================================================================================
 * ANIMAÇÃO das telas aprovadas (fase de motion, depois do layout ok).
 * Coreografia derivada do próprio layout:
 *   - fundo e mosca: parados (papel "static");
 *   - faixas (formas largas, ≥ 1200 px): sobem da borda de baixo em cascata, sem fade, com pouso suave;
 *   - texto: cada linha sobe de dentro da própria caixa (máscara), sem fade; números grandes contam;
 *   - módulos, ícones e setas: escala 0,9 → 1 com um leve overshoot (antecipação + assentamento);
 *   - o que está dentro de uma faixa anda junto com ela (follow-through);
 *   - motion blur direcional (só no eixo do movimento) proporcional à velocidade de cada elemento.
 * ===================================================================================== */


const pousa = Easing.bezier(0.16, 1, 0.3, 1);
const mola = Easing.bezier(0.34, 1.56, 0.64, 1);
const tw = (t: number, a: number, d: number, e = pousa) =>
  interpolate(t, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

type Papel = "fundo" | "mosca" | "faixa" | "texto" | "modulo";
type Plano = { papel: Papel; em: number; dentroDe?: number; conta: boolean };

const papelDe = (e: ElementoFigma, i: number): Papel => {
  const [x, y, w, h] = e.caixa;
  if (i === 0 && w >= 1900 && h >= 1000) return "fundo";
  if (x >= 1650 && y < 140 && w < 140) return "mosca";
  if (e.tipo === "texto") return "texto";
  if (w >= 1200) return "faixa";
  return "modulo";
};

/** Ordem de entrada: faixas de cima para baixo; depois o conteúdo em ordem de leitura (linha, depois coluna). */
export const planoDe = (l: LayoutFigma, inicio = 0, colunas = false): Plano[] => {
  const papeis = l.elementos.map(papelDe);
  const planos: Plano[] = l.elementos.map((_, i) => ({ papel: papeis[i], em: 0, conta: false }));
  const faixas = papeis.map((p, i) => (p === "faixa" ? i : -1)).filter((i) => i >= 0).sort((a, b) => l.elementos[a].caixa[1] - l.elementos[b].caixa[1]);
  faixas.forEach((i, k) => (planos[i].em = inicio + k * 4));
  const fimFaixas = faixas.length ? inicio + (faixas.length - 1) * 4 + 8 : inicio;
  const centro = (i: number) => {
    const [x, y, w, h] = l.elementos[i].caixa;
    return [x + w / 2, y + h / 2];
  };
  const conteudo = papeis
    .map((p, i) => (p === "texto" || p === "modulo" ? i : -1))
    .filter((i) => i >= 0)
    .sort((a, b) => {
      // telas de mídia: primeiro a frase da esquerda (palavra por palavra), depois os cards da direita
      if (colunas) {
        const ca = l.elementos[a].caixa[0] >= 900 ? 1 : 0;
        const cb = l.elementos[b].caixa[0] >= 900 ? 1 : 0;
        if (ca !== cb) return ca - cb;
      }
      const [, ya] = centro(a);
      const [, yb] = centro(b);
      if (Math.abs(ya - yb) > 40) return ya - yb;
      return l.elementos[a].caixa[0] - l.elementos[b].caixa[0];
    });
  // módulo que contém texto entra antes do texto; stagger que diminui (4, 4, 3, 3, 2…)
  let f = fimFaixas;
  conteudo.forEach((i, k) => {
    planos[i].em = f;
    f += k < 2 ? 4 : k < 5 ? 3 : 2;
    const [cx, cy] = centro(i);
    const dono = faixas.filter((j) => {
      const [x, y, w, h] = l.elementos[j].caixa;
      return cx > x && cx < x + w && cy > y && cy < y + h;
    }).pop();
    if (dono !== undefined) planos[i].dentroDe = dono;
    const e = l.elementos[i];
    planos[i].conta = e.tipo === "texto" && e.fs >= 120 && /\d/.test(e.s) && !/^20\d\d$/.test(e.s);
  });
  return planos;
};

/** Deslocamento vertical de cada faixa no tempo t (sobe da borda de baixo). */
const dyFaixa = (t: number, p: Plano, e: ElementoFigma) => (1 - tw(t, p.em, 18)) * (1100 - e.caixa[1]);

const estado = (t: number, l: LayoutFigma, planos: Plano[], i: number) => {
  const e = l.elementos[i];
  const p = planos[i];
  let dy = 0;
  let escala = 1;
  let opac = 1;
  let reveal = 0; // deslocamento interno do texto dentro da máscara
  if (p.papel === "faixa") dy = dyFaixa(t, p, e);
  if (p.papel === "modulo") {
    const k = tw(t, p.em, 16, mola);
    escala = 0.9 + 0.1 * k;
    opac = tw(t, p.em, 5, Easing.linear);
    dy = (1 - tw(t, p.em, 16)) * 24;
  }
  if (p.papel === "texto" && e.tipo === "texto") reveal = (1 - tw(t, p.em, 16)) * e.caixa[3] * 1.25;
  if (p.dentroDe !== undefined) dy += dyFaixa(t, planos[p.dentroDe], l.elementos[p.dentroDe]);
  return { dy, escala, opac, reveal };
};

export const TelaFigmaAnimada: React.FC<{ id: string; inicio?: number; children?: React.ReactNode }> = ({ id, inicio = 0, children }) => {
  const t = useT();
  const l = LAYOUTS_FIGMA[id];
  const colunas = ["34", "46", "47"].includes(id);
  const planos = React.useMemo(() => planoDe(l, inicio, colunas), [l, inicio, colunas]);
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs dangerouslySetInnerHTML={{ __html: l.defs }} />
        {l.elementos.map((e, i) => {
          const p = planos[i];
          if (p.papel === "fundo" || p.papel === "mosca")
            return e.tipo === "svg" ? <g key={i} fill="none" dangerouslySetInnerHTML={{ __html: e.markup }} /> : null;
          const agora = estado(t, l, planos, i);
          const antes = estado(t - 1, l, planos, i);
          const v = Math.abs(agora.dy + agora.reveal - (antes.dy + antes.reveal));
          const blur = Math.min(v * 0.45, 40);
          const [x, y, w, h] = e.caixa;
          const idF = `mb-${id}-${i}`;
          const idC = `mk-${id}-${i}`;
          const filtro = blur > 0.6 ? `url(#${idF})` : undefined;
          const defs = (
            <defs>
              {blur > 0.6 ? (
                <filter id={idF} x="-5%" y="-50%" width="110%" height="200%">
                  <feGaussianBlur stdDeviation={`0 ${blur.toFixed(2)}`} />
                </filter>
              ) : null}
              {e.tipo === "texto" ? (
                <clipPath id={idC}>
                  <rect x={x - 20} y={y - e.fs * 0.35} width={w + 40} height={h + e.fs * 0.35 + 6} />
                </clipPath>
              ) : null}
            </defs>
          );
          if (e.tipo === "svg") {
            const cx = x + w / 2;
            const cy = y + h / 2;
            return (
              <g key={i} opacity={agora.opac} filter={filtro}>
                {defs}
                <g
                  fill="none"
                  transform={`translate(0 ${agora.dy}) translate(${cx} ${cy}) scale(${agora.escala}) translate(${-cx} ${-cy})`}
                  dangerouslySetInnerHTML={{ __html: e.markup }}
                />
              </g>
            );
          }
          const s = p.conta ? contar(e.s, tw(t, p.em, 26, Easing.bezier(0.65, 0, 0.35, 1))) : e.s;
          return (
            <g key={i} transform={`translate(0 ${agora.dy})`}>
              {defs}
              <g clipPath={`url(#${idC})`}>
                <text
                  x={e.x}
                  y={e.y + agora.reveal}
                  fontFamily={fontFamily}
                  fontWeight={e.peso}
                  fontSize={e.fs}
                  letterSpacing={e.ls}
                  fill={e.cor}
                  xmlSpace="preserve"
                  filter={filtro}
                >
                  {s}
                </text>
              </g>
            </g>
          );
        })}
      </svg>
      {children}
    </AbsoluteFill>
  );
};

/** 34 animada: frase palavra por palavra (layout do Figma) e os dois recortes entrando depois, como as reportagens. */
export const F34Animada: React.FC = () => {
  const y0 = (1080 - (H_REC[0] + H_REC[1] + VAO)) / 2;
  return (
    <TelaFigmaAnimada id="34" inicio={4}>
      {RECORTES_34.map((m, i) => (
        <CardRecorte key={m.veiculo} m={m} y={i ? y0 + H_REC[0] + VAO : y0} h={H_REC[i]} em={34 + i * 6} />
      ))}
    </TelaFigmaAnimada>
  );
};
