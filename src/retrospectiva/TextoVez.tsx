import React from "react";
import { Easing, interpolate } from "remotion";
import { fontFamily } from "../fonts";

/*
 * Regra de entrada de texto (pedido de 22/12): mais de uma palavra = PALAVRA POR PALAVRA (nomes, sobrenomes e cargos
 * também); uma única palavra = LETRA POR LETRA. Cada pedaço sobe um pouco e acende na sua vez.
 * Números que contam ficam de fora: a contagem já é a animação deles.
 */
export const PASSO_PALAVRA = 2;
export const PASSO_LETRA = 1.25;
export const SOBE_PALAVRA = 10;
const curva = Easing.bezier(0.16, 1, 0.3, 1);
const lim = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const nPalavras = (s: string) => s.trim().split(/\s+/).length;
/** O texto em pedaços: palavras (o espaço, inclusive o que não quebra, fica grudado nelas) ou letras. */
export const pedacos = (s: string) => (nPalavras(s) > 1 ? s.split(/(?<=[ \u00a0])/) : [...s]);
export const passoDe = (s: string) => (nPalavras(s) > 1 ? PASSO_PALAVRA : PASSO_LETRA);
/** Quadros entre o começo do texto e o do que vem depois dele. */
export const tempoDe = (s: string) => Math.ceil(passoDe(s) * pedacos(s.trim()).length);

type TextoSvg = { s: string; peso: number; fs: number; ls: number; cor: string; x: number; y: number; caixa: number[] };
type Elem = { tipo: string; s?: string; y?: number; caixa: number[] };
/** Palavra única de verdade: não é pedaço de uma frase montada com vários textos na mesma linha ("via " + "Genie"). */
export const palavraSolta = (E: readonly Elem[], i: number) => {
  const a = E[i];
  if (a.tipo !== "texto" || !a.s?.trim() || nPalavras(a.s) > 1 || /\d/.test(a.s)) return false;
  return !E.some((b, j) => {
    if (j === i || b.tipo !== "texto" || !b.s?.trim()) return false;
    const desce = (b.y ?? 0) - (a.y ?? 0);
    // a frase continua na linha de baixo ("Ranking" / "de reclamações BCB"): também é palavra por palavra
    if (desce > 30 && desce < a.caixa[3] && b.caixa[0] < a.caixa[0] + a.caixa[2] && a.caixa[0] < b.caixa[0] + b.caixa[2] && /^[a-zà-ú]/.test(b.s.trim())) return true;
    if (Math.abs(desce) > 30) return false;
    const vao = Math.max(b.caixa[0] - (a.caixa[0] + a.caixa[2]), a.caixa[0] - (b.caixa[0] + b.caixa[2]));
    return vao < 60;
  });
};

/** Versão SVG (tspans, sem medir nada). `p0`: quadro do primeiro pedaço. */
export const TextoVez: React.FC<{ e: TextoSvg; t: number; p0: number }> = ({ e, t, p0 }) => {
  const ws = pedacos(e.s);
  const passo = passoDe(e.s);
  const off = (k: number) => (1 - interpolate(t, [p0 + k * passo, p0 + k * passo + SOBE_PALAVRA], [0, 1], { ...lim, easing: curva })) * e.fs * 0.55;
  return (
    <text x={e.x} y={e.y} fontFamily={fontFamily} fontWeight={e.peso} fontSize={e.fs} letterSpacing={e.ls} fill={e.cor} xmlSpace="preserve">
      {ws.map((w, k) => (
        <tspan key={k} dy={off(k) - (k ? off(k - 1) : 0)} fillOpacity={interpolate(t, [p0 + k * passo, p0 + k * passo + 5], [0, 1], lim)}>
          {w}
        </tspan>
      ))}
    </text>
  );
};

/** Versão HTML, para GCs e manchetes. */
export const FraseVez: React.FC<{ s: string; t: number; em: number; dist?: number }> = ({ s, t, em, dist = 24 }) => {
  const passo = passoDe(s);
  return (
    <>
      {pedacos(s).map((w, k) => {
        const a = em + k * passo;
        return (
          <span
            key={k}
            style={{
              display: "inline-block", whiteSpace: "pre",
              opacity: interpolate(t, [a, a + 5], [0, 1], lim),
              transform: `translateY(${(1 - interpolate(t, [a, a + SOBE_PALAVRA], [0, 1], { ...lim, easing: curva })) * dist}px)`,
            }}
          >
            {w}
          </span>
        );
      })}
    </>
  );
};
