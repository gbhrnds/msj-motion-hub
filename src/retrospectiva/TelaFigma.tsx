import React from "react";
import { AbsoluteFill } from "remotion";
import { cor } from "../brand/theme";
import { fontFamily } from "../fonts";
import { quebraBoa } from "../brand/quebraDeLinha";
import { LAYOUTS_FIGMA } from "./figma";
import { LogoVeiculo, Materia } from "./Familias";
import { Painel, ret } from "./Hibrida";
import { VAO } from "./Modulo";
import { Surge } from "./Movimento";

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
const H_REC = [370, 300];

const CardRecorte: React.FC<{ m: Materia; y: number; h: number; em: number }> = ({ m, y, h, em }) => (
  <Surge em={em} cx={COL.x + COL.w / 2} cy={y + h / 2}>
    <Painel pts={ret(COL.x, y, COL.w, h)} c={cor.branco} />
    <div style={{ position: "absolute", left: COL.x + 48, top: y + 36, height: 52, display: "flex", alignItems: "center" }}>
      <LogoVeiculo m={m} max={44} />
    </div>
    <div style={{ position: "absolute", left: COL.x + 48, top: y + 116, width: COL.w - 96, fontFamily, fontSize: 40, fontWeight: 700, lineHeight: 1.14, color: cor.azulEscuro }}>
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
