import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { cor } from "../brand/theme";
import { MARCA } from "./marcas";

/*
 * Logo agi / Agibank montado LETRA POR LETRA (abertura e assinatura da Retrospectiva 2026).
 * Cada letra sobe de dentro de uma máscara na linha de base, no próprio lugar; o pingo verde sobe da mesma
 * máscara logo atrás do "i" e quica no lugar (spring). No Agibank, o agi se monta primeiro e o bank completa. Nada de rotação, distorção ou letra fora do lugar no estado final: a animação é só
 * deslocamento vertical de cada letra dentro da máscara + escala do pingo no próprio centro.
 * Sem filtro SVG de motion blur (rodada 15/12): no render paralelo o Chrome headless deixava de desenhar letras
 * e o pingo em quadros soltos.
 */

// letras da esquerda para a direita (a, g, i, b, a, n, k)
const LETRAS_AGI = [MARCA.corpoAgi[1], MARCA.corpoAgi[0], MARCA.corpoAgi[2]];
const LETRAS_BANK = MARCA.bank;

const pousa = Easing.bezier(0.16, 1, 0.3, 1);

/** topo da haste do "i" e altura do pingo, no espaço do SVG */
const TOPO_I = 441.52;
const DESCE = TOPO_I - MARCA.agi.y; // deslocamento que esconde o pingo inteiro dentro da máscara
const ALTO = 105; // altura do primeiro pulo acima da posição final
/** Trajetória do pingo (unidades do SVG, para baixo = positivo): sai da máscara e sobe até o pico (desacelerando),
 *  cai na posição final (acelerando) e dá dois quiques menores. Nunca passa abaixo da posição final. */
const pulo = (t: number) => {
  const SOBE = 8, CAI = 7;
  if (t <= 0) return DESCE;
  if (t < SOBE) { const u = t / SOBE; return DESCE - (DESCE + ALTO) * (1 - (1 - u) * (1 - u)); }
  if (t < SOBE + CAI) { const u = (t - SOBE) / CAI; return -ALTO * (1 - u * u); }
  let t0 = SOBE + CAI;
  for (const [h, d] of [[ALTO * 0.26, 7], [ALTO * 0.07, 4]] as const) {
    if (t < t0 + d) { const u = (t - t0) / d; return -h * 4 * u * (1 - u); }
    t0 += d;
  }
  return 0;
};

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
  /** assinatura (rodada 12/12): o agi se monta no CENTRO da tela, desliza para a esquerda enquanto o bank completa,
   *  e o logo pronto recua até `escalaFinal` */
  agiNoCentro?: boolean;
  escalaFinal?: number;
}> = ({ em, altura, cx, cy, bank = false, passo = 3, pausaBank: pausa = 10, agiNoCentro = false, escalaFinal = 1 }) => {
  const f = useCurrentFrame();
  const vb = bank ? MARCA.agibank : MARCA.agi;
  const k = altura / MARCA.agi.h;
  const letras = bank ? [...LETRAS_AGI, ...LETRAS_BANK] : LETRAS_AGI;
  const base = MARCA.agi.y + MARCA.agi.h; // pé do g: a máscara corta abaixo do desenho inteiro
  const sobe = MARCA.agi.h * 1.1;
  // agi primeiro; o bank completa depois de uma pausa curta
  const desliza = em + 2 * passo + 34; // o pingo já assentou: o agi fica um instante inteiro e parado no centro
  const pausaBank = agiNoCentro ? desliza + 4 - (em + LETRAS_AGI.length * passo) : pausa;
  const inicio = (i: number) => em + i * passo + (i >= LETRAS_AGI.length ? pausaBank : 0);
  const vel = (i: number, t: number) => (1 - interpolate(t, [inicio(i), inicio(i) + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: pousa })) * sobe;
  // pingo (pedido 16/12): só aparece quando o "i" já chegou ao lugar. Sai de dentro da ponta da haste (máscara logo
  // acima do i: nunca passa por cima da letra), sobe, cai e quica sobre a própria posição final — nunca desce dela.
  const emPingo = inicio(2) + 10;
  const yPingo = (t: number) => pulo(t - emPingo);
  // deslocamento do logo inteiro (unidades do SVG): começa com o agi centralizado e termina com o Agibank centralizado
  const DESLIZE = 20;
  const suave = Easing.bezier(0.65, 0, 0.2, 1);
  const folga = agiNoCentro && bank ? vb.x + vb.w / 2 - (MARCA.agi.x + MARCA.agi.w / 2) : 0;
  const xEm = (t: number) => folga * (1 - interpolate(t, [desliza, desliza + DESLIZE], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: suave }));
  const pronto = inicio(letras.length - 1) + 8; // última letra praticamente no lugar
  const escala = interpolate(f, [pronto, pronto + 26], [1, escalaFinal], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: suave });
  return (
    <svg
      viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
      style={{ position: "absolute", left: cx - (vb.w * k) / 2, top: cy - altura / 2, width: vb.w * k, height: altura, overflow: "visible", transform: `scale(${escala})`, transformOrigin: "50% 50%" }}
    >
      <defs>
        <clipPath id="ll-mascara">
          <rect x={vb.x - 50} y={vb.y - 400} width={vb.w + 100 + folga} height={base - vb.y + 400} />
        </clipPath>
        {/* máscara do pingo: só acima da ponta do i */}
        <clipPath id="ll-pingo">
          <rect x={vb.x - 50} y={vb.y - 600} width={vb.w + 100 + folga} height={TOPO_I - 2 - (vb.y - 600)} />
        </clipPath>
      </defs>
      <g transform={`translate(${xEm(f)} 0)`}>
      <g clipPath="url(#ll-mascara)">
        {letras.map((d, i) => {
          return <path key={i} d={d} fill={cor.azul} transform={`translate(0 ${vel(i, f)})`} />;
        })}
      </g>
      {f >= emPingo ? (
        <g clipPath="url(#ll-pingo)">
          <path d={MARCA.pingo.d} fill={cor.verde} transform={`translate(0 ${yPingo(f)})`} />
        </g>
      ) : null}
      </g>
    </svg>
  );
};
