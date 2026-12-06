import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { cor } from "../brand/theme";
import { MARCA } from "./marcas";

/*
 * Logo agi / Agibank montado LETRA POR LETRA (abertura e assinatura da Retrospectiva 2026).
 * Cada letra sobe de dentro de uma máscara na linha de base, no próprio lugar; o pingo verde sobe da mesma
 * máscara logo atrás do "i" e quica no lugar (spring). No Agibank, o agi se monta primeiro e o bank completa. Nada de rotação, distorção ou letra fora do lugar no estado final: a animação é só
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
  /** pausa entre o agi (com o pingo) e o bank */
  pausaBank?: number;
}> = ({ em, altura, cx, cy, bank = false, passo = 3, pausaBank = 10 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const vb = bank ? MARCA.agibank : MARCA.agi;
  const k = altura / MARCA.agi.h;
  const letras = bank ? [...LETRAS_AGI, ...LETRAS_BANK] : LETRAS_AGI;
  const base = MARCA.agi.y + MARCA.agi.h; // pé do g: a máscara corta abaixo do desenho inteiro
  const sobe = MARCA.agi.h * 1.1;
  // agi primeiro; o bank completa depois de uma pausa curta
  const inicio = (i: number) => em + i * passo + (i >= LETRAS_AGI.length ? pausaBank : 0);
  const vel = (i: number, t: number) => (1 - interpolate(t, [inicio(i), inicio(i) + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: pousa })) * sobe;
  // pingo: sobe da mesma máscara logo atrás do "i" (continuidade) e quica no próprio lugar
  const emPingo = inicio(2) + 3;
  const yPingo = (t: number) => (1 - spring({ frame: t - emPingo, fps, config: { damping: 9, stiffness: 170, mass: 0.7 } })) * sobe * 1.15;
  const vPingo = Math.abs(yPingo(f) - yPingo(f - 1));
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
        {vPingo > 1 ? (
          <filter id="ll-mb-pingo" x="-20%" y="-80%" width="140%" height="260%">
            <feGaussianBlur stdDeviation={`0 ${Math.min(vPingo * 0.4, 30).toFixed(1)}`} />
          </filter>
        ) : null}
      </defs>
      <g clipPath="url(#ll-mascara)">
        {letras.map((d, i) => {
          const v = Math.abs(vel(i, f) - vel(i, f - 1));
          return <path key={i} d={d} fill={cor.azul} transform={`translate(0 ${vel(i, f)})`} filter={v > 1 ? `url(#ll-mb-${i})` : undefined} />;
        })}
        {f >= emPingo ? (
          <path d={MARCA.pingo.d} fill={cor.verde} transform={`translate(0 ${yPingo(f)})`} filter={vPingo > 1 ? "url(#ll-mb-pingo)" : undefined} />
        ) : null}
      </g>
    </svg>
  );
};
