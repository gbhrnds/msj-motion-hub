import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { cor } from "../brand/theme";
import { MARCA } from "./marcas";

/*
 * Logo agi / Agibank da abertura e da assinatura da Retrospectiva 2026.
 * O logo sobe INTEIRO (letras, bank e pingo) de dentro de uma única máscara, em um só movimento. Quando assenta, o
 * pingo verde pulsa uma vez no próprio centro. Até 2026-12-22 ele se montava letra por letra: as letras apareciam
 * cortadas em alturas diferentes e o pingo atravessava o "i", o que parecia falha de render.
 */

const pousa = Easing.bezier(0.16, 1, 0.3, 1);
const SOBE = 20; // duração da subida
const PULSO = 14;

export const LogoLetras: React.FC<{
  /** frame (relativo) em que o logo começa a subir */
  em: number;
  altura: number;
  cx: number;
  cy: number;
  bank?: boolean;
}> = ({ em, altura, cx, cy, bank = false }) => {
  const f = useCurrentFrame();
  const vb = bank ? MARCA.agibank : MARCA.agi;
  const k = altura / MARCA.agi.h;
  const letras = bank ? [...MARCA.corpoAgi, ...MARCA.bank] : MARCA.corpoAgi;
  const base = MARCA.agi.y + MARCA.agi.h; // pé do g: a máscara corta abaixo do desenho inteiro
  const y = (t: number) => (1 - interpolate(t, [em, em + SOBE], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: pousa })) * vb.h * 1.1;
  const v = Math.abs(y(f) - y(f - 1));
  const pulso = interpolate(f, [em + SOBE - 4, em + SOBE - 4 + PULSO / 2, em + SOBE - 4 + PULSO], [1, 1.18, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  return (
    <svg
      viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
      style={{ position: "absolute", left: cx - (vb.w * k) / 2, top: cy - altura / 2, width: vb.w * k, height: altura, overflow: "visible" }}
    >
      <defs>
        <clipPath id="ll-mascara">
          <rect x={vb.x - 50} y={vb.y - 400} width={vb.w + 100} height={base - vb.y + 400} />
        </clipPath>
        {v > 1 ? (
          <filter id="ll-mb" x="-5%" y="-60%" width="110%" height="220%">
            <feGaussianBlur stdDeviation={`0 ${Math.min(v * 0.3, 20).toFixed(1)}`} />
          </filter>
        ) : null}
      </defs>
      <g clipPath="url(#ll-mascara)">
        <g transform={`translate(0 ${y(f)})`} filter={v > 1 ? "url(#ll-mb)" : undefined}>
          {letras.map((d, i) => (
            <path key={i} d={d} fill={cor.azul} />
          ))}
          <path d={MARCA.pingo.d} fill={cor.verde} style={{ transformBox: "fill-box", transformOrigin: "center", transform: `scale(${pulso})` }} />
        </g>
      </g>
    </svg>
  );
};
