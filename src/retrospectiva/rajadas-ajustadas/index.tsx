import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { fontFamily } from "../../fonts";
import type { ElementoFigma } from "../TelaFigma";
import r1 from "./R1.json";
import r2 from "./R2.json";
import r3 from "./R3.json";
import r4 from "./R4.json";
import r5 from "./R5.json";
import r6 from "./R6.json";
import r7 from "./R7.json";
import r8 from "./R8.json";

/*
 * Rodada 7 · telas em faixas ajustadas à mão pelo time (Illustrator, 2026-12-07).
 * Importadas com scripts/figma/importa-ai-svg.cjs: formas e logos como saíram do arquivo, texto vivo em Agibank Sans.
 * Este é o layout aprovado que o motion vai animar (o gerador em ../Rajadas.tsx fica só como origem).
 */
export type LayoutAjustado = { id: string; defs: string; elementos: (ElementoFigma & { nome?: string })[] };
export const AJUSTADAS: LayoutAjustado[] = [r1, r2, r3, r4, r5, r6, r7, r8] as LayoutAjustado[];

export const TelaAjustada: React.FC<{ l: LayoutAjustado }> = ({ l }) => (
  <AbsoluteFill>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      <defs dangerouslySetInnerHTML={{ __html: l.defs }} />
      {l.elementos.map((e, i) =>
        e.tipo === "svg" ? (
          <g key={i} dangerouslySetInnerHTML={{ __html: e.markup }} />
        ) : (
          <text key={i} x={e.x} y={e.y} fontFamily={fontFamily} fontWeight={e.peso} fontSize={e.fs} letterSpacing={e.ls} fill={e.cor} xmlSpace="preserve">
            {e.s}
          </text>
        ),
      )}
    </svg>
  </AbsoluteFill>
);

export const RajadasAjustadas: React.FC = () => (
  <AbsoluteFill>
    {AJUSTADAS.map((l, i) => (
      <Sequence key={l.id} from={i} durationInFrames={1}>
        <TelaAjustada l={l} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
