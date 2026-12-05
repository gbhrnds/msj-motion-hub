import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { cor } from "../brand/theme";
import { MARCA } from "./marcas";

/*
 * Logo agi / Agibank montado LETRA POR LETRA (abertura e assinatura da Retrospectiva 2026).
 * Cada letra sobe de dentro de uma máscara na linha de base, no próprio lugar; o pingo verde entra por último
 * com bounce (spring). Nada de rotação, distorção ou letra fora do lugar no estado final: a animação é só
 * deslocamento vertical de cada letra dentro da máscara + escala do pingo no próprio centro.
 */

// letras da esquerda para a direita (a, g, i, b, a, n, k)
const LETRAS_AGI = [MARCA.corpoAgi[1], MARCA.corpoAgi[0], MARCA.corpoAgi[2]];
const LETRAS_BANK = MARCA.bank;

const pousa = Easing.bezier(0.16, 1, 0.3, 1);

export const LogoLetras: React.FC<{
  /** frame (relativo) em que a primeira letra começa a subir */
  em: number;
  altura: number;
  cx: number;
  cy: number;
  bank?: boolean;
  passo?: number;
}> = ({ em, altura, cx, cy, bank = false, passo = 3 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const vb = bank ? MARCA.agibank : MARCA.agi;
  const k = altura / MARCA.agi.h;
  const letras = bank ? [...LETRAS_AGI, ...LETRAS_BANK] : LETRAS_AGI;
  const base = MARCA.agi.y + MARCA.agi.h; // pé do g: a máscara corta abaixo do desenho inteiro
  const sobe = MARCA.agi.h * 1.1;
  const fimLetras = em + (letras.length - 1) * passo + 14;
  const pingo = spring({ frame: f - (fimLetras - 4), fps, config: { damping: 7, stiffness: 160, mass: 0.6 } });
  // motion blur direcional nas letras que ainda estão subindo
  const vel = (i: number, t: number) => (1 - interpolate(t, [em + i * passo, em + i * passo + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: pousa })) * sobe;
  return (
    <svg
      viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
      style={{ position: "absolute", left: cx - (vb.w * k) / 2, top: cy - altura / 2, width: vb.w * k, height: altura, overflow: "visible" }}
    >
      <defs>
        <clipPath id="ll-mascara">
          <rect x={vb.x - 50} y={vb.y - 400} width={vb.w + 100} height={base - vb.y + 400} />
        </clipPath>
        {letras.map((_, i) => {
          const v = Math.abs(vel(i, f) - vel(i, f - 1));
          return v > 1 ? (
            <filter key={i} id={`ll-mb-${i}`} x="-10%" y="-60%" width="120%" height="220%">
              <feGaussianBlur stdDeviation={`0 ${Math.min(v * 0.4, 30).toFixed(1)}`} />
            </filter>
          ) : null;
        })}
      </defs>
      <g clipPath="url(#ll-mascara)">
        {letras.map((d, i) => {
          const v = Math.abs(vel(i, f) - vel(i, f - 1));
          return <path key={i} d={d} fill={cor.azul} transform={`translate(0 ${vel(i, f)})`} filter={v > 1 ? `url(#ll-mb-${i})` : undefined} />;
        })}
      </g>
      {f >= fimLetras - 4 ? (
        <path
          d={MARCA.pingo.d}
          fill={cor.verde}
          transform={`translate(${MARCA.pingo.cx} ${MARCA.pingo.cy}) scale(${Math.max(0, pingo)}) translate(${-MARCA.pingo.cx} ${-MARCA.pingo.cy})`}
        />
      ) : null}
    </svg>
  );
};
