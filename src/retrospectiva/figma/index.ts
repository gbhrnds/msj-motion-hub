/* Gerado a partir de scripts/figma/importa-svg.cjs: layouts ajustados à mão no Figma (RETRO-2026). */
import type { LayoutFigma } from "../TelaFigma";
import { cor } from "../../brand/theme";
import f07 from "./07.json";
import f08 from "./08.json";
import f11 from "./11.json";
import f12 from "./12.json";
import f15 from "./15.json";
import f16 from "./16.json";
import f17 from "./17.json";
import f18 from "./18.json";
import f21 from "./21.json";
import f22 from "./22.json";
import f23 from "./23.json";
import f24 from "./24.json";
import f25 from "./25.json";
import f26 from "./26.json";
import f31 from "./31.json";
import f32 from "./32.json";
import f34 from "./34.json";
import f35 from "./35.json";
import f37 from "./37.json";
import f38 from "./38.json";
import f39 from "./39.json";
import f40 from "./40.json";
import f46 from "./46.json";
import f47 from "./47.json";

/**
 * Rodada 5 (pedido do time: "padronizar todas as telas"): as telas de faixa (07, 12, 18, 31) perdem as
 * faixas azul/verde e ficam no cinza claro sólido, como as demais. Texto sobre cinza claro: azul escuro.
 */
function soCinza(l: LayoutFigma): LayoutFigma {
  const branco = /^(#fff(fff)?|white)$/i;
  const elementos = l.elementos
    .filter((e, i) => !(i > 0 && e.tipo === "svg" && e.caixa[2] >= 1200))
    .map((e) =>
      e.tipo === "texto"
        ? branco.test(e.cor) ? { ...e, cor: cor.azulEscuro } : e
        : { ...e, markup: e.markup.replace(/(fill|stroke)="(white|#fff(fff)?)"/gi, `$1="${cor.azulEscuro}"`) },
    );
  return { ...l, elementos };
}

export const LAYOUTS_FIGMA: Record<string, LayoutFigma> = {
  "07": soCinza(f07 as LayoutFigma),
  "08": f08 as LayoutFigma,
  "11": f11 as LayoutFigma,
  "12": soCinza(f12 as LayoutFigma),
  "15": f15 as LayoutFigma,
  "16": f16 as LayoutFigma,
  "17": f17 as LayoutFigma,
  "18": soCinza(f18 as LayoutFigma),
  "21": f21 as LayoutFigma,
  "22": f22 as LayoutFigma,
  "23": f23 as LayoutFigma,
  "24": f24 as LayoutFigma,
  "25": f25 as LayoutFigma,
  "26": f26 as LayoutFigma,
  "31": soCinza(f31 as LayoutFigma),
  "32": f32 as LayoutFigma,
  "34": f34 as LayoutFigma,
  "35": f35 as LayoutFigma,
  "37": f37 as LayoutFigma,
  "38": f38 as LayoutFigma,
  "39": f39 as LayoutFigma,
  "40": f40 as LayoutFigma,
  "46": f46 as LayoutFigma,
  "47": f47 as LayoutFigma,
};
