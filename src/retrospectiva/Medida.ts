import { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";
import { fontFamily, fontsLoaded } from "../fonts";

/*
 * Medida de texto real (canvas, mesma fonte carregada pelo Remotion), para os pedidos de
 * "texto na mesma largura de X": escala o corpo até o texto ocupar a largura pedida.
 */

let ctx: CanvasRenderingContext2D | null = null;
const cache = new Map<string, number>();

/** Largura em px de `texto` no corpo `tam`, peso `peso` e tracking `ls` (em em). */
export const larguraTexto = (texto: string, tam: number, peso: number, ls = 0): number => {
  const k = `${texto}|${peso}|${ls}`;
  let w100 = cache.get(k);
  if (w100 === undefined) {
    if (!ctx) ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return texto.length * tam * 0.55;
    const pronta = document.fonts.check(`${peso} 100px "${fontFamily}"`);
    ctx.font = `${peso} 100px "${fontFamily}"`;
    w100 = ctx.measureText(texto).width + ls * 100 * Math.max(0, texto.length - 1);
    if (pronta) cache.set(k, w100);
  }
  return (w100 * tam) / 100;
};

/** Corpo para a linha mais longa de `linhas` ocupar exatamente `largura` (com teto opcional). */
export const tamParaLargura = (linhas: string[], largura: number, peso: number, ls = 0, teto = Infinity): number =>
  Math.min(teto, ...linhas.map((l) => (largura * 100) / larguraTexto(l, 100, peso, ls)));

/**
 * Garante que a medida aconteça com a fonte já carregada: segura o render (delayRender)
 * até a Agibank Sans estar pronta e então re-renderiza quem mediu.
 */
export const useFonteMedida = () => {
  const pronta = () => typeof document !== "undefined" && document.fonts.check(`800 100px "${fontFamily}"`) && document.fonts.check(`500 100px "${fontFamily}"`);
  const [ok, setOk] = useState(pronta);
  useEffect(() => {
    if (ok) return;
    const h = delayRender("fonte para medida");
    fontsLoaded.then(() => {
      cache.clear();
      setOk(true);
      continueRender(h);
    });
  }, [ok]);
  return ok;
};
