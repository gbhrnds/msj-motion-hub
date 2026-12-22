import React from "react";
import { amostras, Media, OBTURADOR } from "./Rastro";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { cor } from "../brand/theme";
import { BrandShape } from "../brand/BrandShape";
import { fontFamily } from "../fonts";
import { quebraBoa } from "../brand/quebraDeLinha";
import { LAYOUTS_FIGMA } from "./figma";
import { LogoVeiculo, Materia } from "./Familias";
import { Painel, ret } from "./Hibrida";
import { VAO } from "./Modulo";
import { contar, Surge, useT } from "./Movimento";
import { panCurva, PASSO, VIAGEM } from "./AnimaP02";
import { nPalavras, palavraSolta, TextoVez } from "./TextoVez";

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
  { veiculo: "Revista Fator Brasil", headline: "Agibank é reconhecido como uma das principais fintechs do mundo na lista The World’s Top Fintech Companies", logo: "projects/retrospectiva-2026/midia/logos/fator-brasil.png", logoH: 34 },
  // manchete ajustada pelo time (2026-12-10)
  { veiculo: "Finsiders Brasil", headline: "Ranking global de fintechs tem apenas cinco brasileiros, incluindo Marciano Testa.", logo: "projects/retrospectiva-2026/midia/logos/finsiders-brasil.svg", logoH: 44 },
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
 * ANIMAÇÃO das telas aprovadas · gramática do "Welcome to Nu" (releitura de 2026-12-05).
 * Hierarquia: uma ideia por vez. O elemento principal entra primeiro e o secundário só depois que ele assentou.
 * As telas gráficas não levam a marca no canto (o logo fica na abertura e na assinatura).
 *   faixa     (07, 12, 18, 31): as faixas sobem em cascata; o número entra e conta; depois o rótulo, o complemento e a nota.
 *   num       (11, 21, 23, 26): o título nasce grande no centro e encolhe até o cabeçalho ("AI is central"); as
 *                               faixas sobem e, em cada uma, o número conta antes do ano.
 *   col       (08, 17, 22, 25): coluna por coluna, a base sobe e o bloco cresce de baixo com o número contando
 *                               (barras do Nubank); a seta e o percentual vêm depois, o rótulo por último.
 *   hero      (24, 32, 37, 38): o número principal (e o módulo dele) primeiro; o resto em ordem de leitura.
 *   pilulas   (16):             as pílulas entram uma por batida e a linha se recentraliza a cada entrada.
 *   noticias  (34, 46, 47):     a frase entra palavra por palavra; os veículos entram fechados (só o logo) e um
 *                               marcador desce pela lista abrindo uma manchete por vez (a lista recentraliza).
 * Sem fade: texto sobe de dentro da própria máscara; motion blur direcional proporcional à velocidade.
 * ===================================================================================== */

const pousa = Easing.bezier(0.16, 1, 0.3, 1);
const mola = Easing.bezier(0.34, 1.56, 0.64, 1);
const morfa = Easing.bezier(0.76, 0, 0.24, 1);
const tw = (t: number, a: number, d: number, e = pousa) =>
  interpolate(t, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

type Papel = "fundo" | "mosca" | "faixa" | "texto" | "modulo" | "titulo" | "coluna" | "oculto" | "traco" | "revelaX";
type Plano = {
  papel: Papel;
  em: number;
  dentroDe?: number;
  conta: boolean;
  /** coluna: [x, largura, linha de base] — o elemento sobe de trás dessa linha */
  corte?: number[];
  sobe?: number;
  dx?: (t: number) => number;
  /** ordem de saída (item a item, de cima para baixo) */
  saiK?: number;
  /** traço que se desenha: duração em quadros */
  desenha?: number;
  /** pulso de destaque (quadro) depois de assentar */
  pulso?: number;
};

const papelDe = (e: ElementoFigma, i: number): Papel => {
  const [x, y, w, h] = e.caixa;
  if (i === 0 && w >= 1900 && h >= 1000) return "fundo";
  if (x >= 1650 && y < 140 && w < 140) return "mosca";
  if (e.tipo === "texto") return "texto";
  if (w >= 1200) return "faixa";
  return "modulo";
};

const centroDe = (e: ElementoFigma) => [e.caixa[0] + e.caixa[2] / 2, e.caixa[1] + e.caixa[3] / 2];
/** Mesma linha de leitura: as caixas se sobrepõem na vertical por mais da metade da menor altura. */
const mesmaLinha = (a: ElementoFigma, b: ElementoFigma) => {
  const [, ya, , ha] = a.caixa;
  const [, yb, , hb] = b.caixa;
  return Math.min(ya + ha, yb + hb) - Math.max(ya, yb) > 0.5 * Math.min(ha, hb);
};
const dentroCaixa = (l: LayoutFigma, i: number, j: number) => {
  const [cx, cy] = centroDe(l.elementos[i]);
  const [x, y, w, h] = l.elementos[j].caixa;
  return i !== j && cx > x && cx < x + w && cy > y && cy < y + h;
};

/** Ordem base: faixas de cima para baixo; depois o conteúdo em ordem de leitura. */
export const planoDe = (l: LayoutFigma, inicio = 0, colunas = false): Plano[] => {
  const papeis = l.elementos.map(papelDe);
  const planos: Plano[] = l.elementos.map((_, i) => ({ papel: papeis[i], em: 0, conta: false }));
  const faixas = papeis.map((p, i) => (p === "faixa" ? i : -1)).filter((i) => i >= 0).sort((a, b) => l.elementos[a].caixa[1] - l.elementos[b].caixa[1]);
  faixas.forEach((i, k) => (planos[i].em = inicio + k * 4));
  const fimFaixas = faixas.length ? inicio + (faixas.length - 1) * 4 + 8 : inicio;
  const conteudo = papeis
    .map((p, i) => (p === "texto" || p === "modulo" ? i : -1))
    .filter((i) => i >= 0)
    .sort((a, b) => {
      if (colunas) {
        const ca = l.elementos[a].caixa[0] >= 900 ? 1 : 0;
        const cb = l.elementos[b].caixa[0] >= 900 ? 1 : 0;
        if (ca !== cb) return ca - cb;
      }
      if (mesmaLinha(l.elementos[a], l.elementos[b])) return l.elementos[a].caixa[0] - l.elementos[b].caixa[0];
      return centroDe(l.elementos[a])[1] - centroDe(l.elementos[b])[1];
    });
  let f = fimFaixas;
  conteudo.forEach((i, k) => {
    planos[i].em = f;
    f += k < 2 ? 4 : k < 5 ? 3 : 2;
    const dono = faixas.filter((j) => dentroCaixa(l, i, j)).pop();
    if (dono !== undefined) planos[i].dentroDe = dono;
    const e = l.elementos[i];
    planos[i].conta = e.tipo === "texto" && e.fs >= 120 && /\d/.test(e.s) && !/^20\d\d$/.test(e.s);
  });
  return planos;
};

type Familia = "faixa" | "num" | "col" | "leitura" | "pilulas" | "noticias" | "marca" | "grafico" | "ratings";
const FAMILIA: Record<string, Familia> = {
  "07": "faixa", "12": "faixa", "18": "faixa", "31": "faixa",
  "11": "num", "21": "num", "23": "num", "26": "num",
  "08": "col", "17": "col", "22": "col", "25": "col",
  "15": "grafico", "32": "ratings",
  "24": "leitura", "37": "leitura", "38": "leitura",
  "39": "marca", "40": "marca",
  "16": "pilulas",
  "34": "noticias", "46": "noticias", "47": "noticias",
};

/** Coreografia por família (hierarquia da referência) sobre a ordem base. */
export const coreografia = (id: string, l: LayoutFigma, inicio: number): Plano[] => {
  const fam = FAMILIA[id];
  const P = planoDe(l, inicio, fam === "noticias");
  const E = l.elementos;
  const idx = E.map((_, i) => i);
  const conteudo = idx.filter((i) => P[i].papel === "texto" || P[i].papel === "modulo").sort((a, b) => P[a].em - P[b].em);
  const fs = (i: number) => {
    const e = E[i];
    return e.tipo === "texto" ? e.fs : 0;
  };
  const txt = (i: number) => {
    const e = E[i];
    return e.tipo === "texto" ? e.s : "";
  };
  const nota = (i: number) => E[i].tipo === "texto" && fs(i) < 30;
  const digitos = (i: number) => /\d/.test(txt(i)) && !/^20\d\d$/.test(txt(i));
  const maior = (cands: number[], soDigitos: boolean) =>
    cands.filter((i) => E[i].tipo === "texto" && (!soDigitos || digitos(i))).sort((a, b) => fs(b) - fs(a))[0];

  if (fam === "faixa") {
    const faixas = idx.filter((i) => P[i].papel === "faixa");
    const F = faixas.length ? Math.max(...faixas.map((i) => P[i].em)) + 8 : inicio;
    const hero = maior(conteudo, true);
    if (hero !== undefined) {
      const [hx, hy, hw] = E[hero].caixa;
      const rotulo = conteudo.filter((i) => E[i].tipo === "texto" && !nota(i) && E[i].caixa[1] < hy - 10 && E[i].caixa[0] < hx + hw);
      const temRotulo = rotulo.length > 0;
      rotulo.forEach((i) => (P[i].em = F));
      P[hero].em = F + (temRotulo ? 8 : 0);
      P[hero].conta = true;
      // módulo azul do número (rodada 5): surge 3 quadros antes do número
      idx.filter((j) => E[j].tipo === "svg" && P[j].papel === "modulo" && dentroCaixa(l, hero, j)).forEach((j) => (P[j].em = P[hero].em - 3));
      let k = 0;
      conteudo
        .filter((i) => i !== hero && !rotulo.includes(i) && !(E[i].tipo === "svg" && dentroCaixa(l, hero, i)))
        .forEach((i) => {
          if (nota(i)) P[i].em = P[hero].em + 34; // comparativo por último
          else P[i].em = P[hero].em + 14 + 4 * k++; // complemento, à direita
        });
    }
  }

  if (fam === "num") {
    const tit = conteudo.find((i) => E[i].tipo === "texto" && E[i].caixa[1] < 260 && fs(i) >= 90);
    if (tit !== undefined) {
      P[tit].papel = "titulo";
      P[tit].em = inicio;
      P[tit].dentroDe = undefined;
    }
    idx
      .filter((i) => P[i].papel === "faixa")
      .sort((a, b) => E[a].caixa[1] - E[b].caixa[1])
      .forEach((i, k) => (P[i].em = inicio + 22 + k * 3));
    conteudo
      .filter((i) => i !== tit)
      .forEach((i) => {
        const dono = P[i].dentroDe;
        const base = dono !== undefined ? P[dono].em + 8 : inicio + 30;
        const ehAno = /^20\d\d$/.test(txt(i));
        if (nota(i)) P[i].em = base + 18;
        else if (E[i].tipo === "svg" || ehAno) P[i].em = base; // seta ou ano abrem a linha
        else if (digitos(i) && fs(i) >= 120) {
          P[i].em = base + 4;
          P[i].conta = true;
        } else P[i].em = base + 8; // unidade

      });
  }

  if (fam === "col") {
    const blocos = idx.filter((i) => E[i].tipo === "svg" && P[i].papel === "modulo" && Math.abs(E[i].caixa[2] - 340) < 5);
    const xs = [...new Set(blocos.map((i) => Math.round(E[i].caixa[0])))].sort((a, b) => a - b);
    let fim = inicio;
    xs.forEach((x, c) => {
      blocos
        .filter((i) => Math.round(E[i].caixa[0]) === x)
        .sort((a, b) => E[b].caixa[1] - E[a].caixa[1]) // a base (mais baixa) primeiro
        .forEach((b, k) => {
          const [bx, by, bw, bh] = E[b].caixa;
          const em = inicio + 2 + c * 12 + k * 4;
          const membros = [b, ...conteudo.filter((i) => E[i].tipo === "texto" && dentroCaixa(l, i, b))];
          membros.forEach((i) => {
            P[i] = { ...P[i], papel: "coluna", em, corte: [bx, bw, by + bh], sobe: bh + 30, dentroDe: undefined };
            if (i !== b && digitos(i) && fs(i) >= 80) P[i].conta = true;
          });
          fim = em;
        });
    });
    let k = 0;
    conteudo
      .filter((i) => P[i].papel !== "coluna")
      .forEach((i) => {
        if (nota(i)) P[i].em = fim + 32;
        else if (E[i].tipo === "svg") P[i].em = fim + 12;
        else if (digitos(i)) {
          P[i].em = fim + 14;
          P[i].conta = true;
        } else P[i].em = fim + 22 + 3 * k++;
      });
  }

  if (fam === "leitura") {
    // a tela se monta na ordem em que se lê ("Hoje, mais de" → 40% → resto); o destaque vem pelo tamanho e pela contagem
    let f = inicio + 2;
    conteudo.forEach((i) => {
      const caixaDeTexto = E[i].tipo === "svg" && conteudo.some((j) => E[j].tipo === "texto" && dentroCaixa(l, j, i));
      P[i].em = f;
      if (E[i].tipo === "texto" && digitos(i) && fs(i) >= 90) P[i].conta = true;
      f += caixaDeTexto ? 3 : E[i].tipo === "texto" && fs(i) >= 90 ? 10 : 6;
    });
  }

  if (fam === "marca") {
    // wordmark (AgiFlow, AgêncIA): letra por letra da esquerda para a direita, subindo da linha de base; depois a frase
    const letras = conteudo
      .filter((i) => E[i].tipo === "svg" && E[i].caixa[3] >= 80 && E[i].caixa[1] < 540 && E[i].caixa[2] > 0)
      .sort((a, b) => E[a].caixa[0] - E[b].caixa[0]);
    if (letras.length) {
      const base = Math.max(...letras.map((i) => E[i].caixa[1] + E[i].caixa[3]));
      const topo = Math.min(...letras.map((i) => E[i].caixa[1]));
      letras.forEach((i, k) => {
        P[i] = { ...P[i], papel: "coluna", em: inicio + 2 + k * 3, corte: [E[i].caixa[0] - 40, E[i].caixa[2] + 80, base + 4], sobe: (base - topo) * 1.1 };
      });
      let f = inicio + 2 + letras.length * 3 + 12;
      conteudo
        .filter((i) => !letras.includes(i))
        .forEach((i) => {
          P[i].em = f;
          if (E[i].tipo === "texto" && digitos(i) && fs(i) >= 90) P[i].conta = true;
          f += E[i].tipo === "texto" && fs(i) >= 90 ? 8 : 5;
        });
    }
  }

  if (id === "24") {
    // rodada 5: o logo "tô de dono." se escreve inteiro (linha a linha, letra a letra) antes do número e da frase
    const letras = conteudo.filter((i) => E[i].tipo === "svg" && E[i].caixa[0] + E[i].caixa[2] < 600 && E[i].caixa[1] > 300);
    const linhas: number[][] = [];
    [...letras].sort((a, b) => E[a].caixa[1] + E[a].caixa[3] - (E[b].caixa[1] + E[b].caixa[3])).forEach((i) => {
      const bi = E[i].caixa[1] + E[i].caixa[3];
      const l0 = linhas.find((ln) => Math.abs(E[ln[0]].caixa[1] + E[ln[0]].caixa[3] - bi) < 40);
      if (l0) l0.push(i); else linhas.push([i]);
    });
    let k = 0;
    linhas.forEach((ln) => {
      const base = Math.max(...ln.map((i) => E[i].caixa[1] + E[i].caixa[3]));
      const topo = Math.min(...ln.map((i) => E[i].caixa[1]));
      ln.sort((a, b) => E[a].caixa[0] - E[b].caixa[0]).forEach((i) => {
        P[i] = { ...P[i], papel: "coluna", em: inicio + 2 + k++ * 3, corte: [E[i].caixa[0] - 30, E[i].caixa[2] + 60, base + 4], sobe: (base - topo) * 1.1 };
      });
    });
    let f = inicio + 2 + k * 3 + 14;
    conteudo
      .filter((i) => !letras.includes(i))
      .sort((a, b) => P[a].em - P[b].em)
      .forEach((i) => {
        P[i].em = f;
        if (E[i].tipo === "texto" && digitos(i) && fs(i) >= 90) P[i].conta = true;
        f += 5;
      });
  }

  if (fam === "pilulas") {
    const pil = conteudo.filter((i) => E[i].tipo === "svg" && E[i].caixa[3] > 100).sort((a, b) => E[a].caixa[0] - E[b].caixa[0]);
    const ems = pil.map((_, k) => inicio + 4 + k * 9);
    const esq = E[pil[0]].caixa[0];
    const alvo = pil.map((p) => 960 - (esq + E[p].caixa[0] + E[p].caixa[2]) / 2);
    const dx = (t: number) => alvo.reduce((v, a, k) => (k ? v + (a - alvo[k - 1]) * tw(t, ems[k], 14, morfa) : a), 0);
    pil.forEach((p, k) => {
      P[p].em = ems[k];
      P[p].dx = dx;
      conteudo.filter((i) => E[i].tipo === "texto" && dentroCaixa(l, i, p)).forEach((i) => {
        P[i].em = ems[k] + 3;
        P[i].dx = dx;
      });
    });
    const fim = ems[ems.length - 1] + 18;
    conteudo.filter((i) => !P[i].dx).forEach((i, k) => (P[i].em = fim + 3 * k));
  }

  if (fam === "grafico") {
    // Agi+: título → eixo → 250K+ e 2T26 → a curva desenha → 700K+ e 3T26 quando a curva chega → caixa ~3x
    const T = (s0: string) => conteudo.find((i) => txt(i).replace(/\u00a0/g, " ").startsWith(s0));
    const S = (f: (c: number[]) => boolean) => idx.find((i) => i > 0 && E[i].tipo === "svg" && P[i].papel !== "mosca" && f(E[i].caixa));
    const set = (i: number | undefined, em: number, extra: Partial<Plano> = {}) => {
      if (i !== undefined) P[i] = { ...P[i], em, dentroDe: undefined, ...extra };
    };
    const a = inicio + 2;
    set(T("Assinantes"), a);
    set(S((c) => c[0] > 480 && c[0] < 540 && c[1] < 220), a + 5); // logo agi+
    set(T("(em"), a + 9);
    set(S((c) => c[2] > 1400 && c[3] > 500), a + 14, { papel: "traco", desenha: 16 }); // eixo
    set(T("250K"), a + 22, { conta: true });
    set(T("Call de Resultados 2T26"), a + 26);
    set(T("5 de"), a + 29);
    const curva = a + 30;
    set(S((c) => c[2] > 1200 && c[3] > 400 && c[3] < 500), curva, { papel: "traco", desenha: 42 });
    set(S((c) => c[2] < 40 && c[3] < 40), curva + 40); // ponta da seta
    set(T("700K"), curva + 34, { conta: true });
    set(T("Call de Resultados 3T26"), curva + 40);
    set(T("11 de"), curva + 43);
    set(S((c) => c[2] === 380 || (c[2] > 370 && c[2] < 390)), curva + 50); // caixa verde
    set(T("~3x"), curva + 54);
    set(T("Em apenas"), curva + 58);
  }

  if (fam === "ratings") {
    // Ratings → AA- → seta → AA (o destaque cresce e pulsa) → agências uma a uma
    let f = inicio + 2;
    const ordem = [...conteudo].sort((a, b) => (mesmaLinha(E[a], E[b]) ? E[a].caixa[0] - E[b].caixa[0] : E[a].caixa[1] - E[b].caixa[1]));
    const titulo = ordem.find((i) => txt(i) === "Ratings");
    const aaMenos = ordem.find((i) => txt(i) === "AA-");
    const seta = conteudo.find((i) => E[i].tipo === "svg" && E[i].caixa[2] === 100);
    const modAA = conteudo.find((i) => E[i].tipo === "svg" && E[i].caixa[2] === 520);
    const aa = ordem.find((i) => txt(i) === "AA");
    if (titulo !== undefined) P[titulo].em = f;
    if (aaMenos !== undefined) P[aaMenos].em = f += 8;
    if (seta !== undefined) P[seta] = { ...P[seta], papel: "revelaX", em: (f += 12) };
    if (modAA !== undefined) P[modAA] = { ...P[modAA], em: (f += 8), pulso: f + 22 };
    if (aa !== undefined) P[aa].em = f + 4;
    f += 30;
    const pilulas = conteudo.filter((i) => E[i].caixa[1] >= 740).sort((a, b) => E[a].caixa[0] - E[b].caixa[0]);
    const caixas = pilulas.filter((i) => E[i].tipo === "svg");
    caixas.forEach((c, k) => {
      P[c].em = f + k * 6;
      pilulas.filter((i) => E[i].tipo === "texto" && dentroCaixa(l, i, c)).forEach((i) => (P[i].em = f + k * 6 + 3));
    });
  }

  // saída (rodada 14/12): pan de câmera como nas telas Pxx, da esquerda para a direita. Itens que se tocam no layout
  // (curva + ponta da seta + caixa verde, título + logo agi+, texto + módulo) formam um grupo e saem juntos:
  // assim nada cruza por cima de nada nem se solta na saída.
  const saem = idx.filter((i) => P[i].papel !== "fundo" && P[i].papel !== "mosca" && P[i].papel !== "oculto");
  const pai = new Map(saem.map((i) => [i, i]));
  const raiz = (i: number): number => (pai.get(i) === i ? i : raiz(pai.get(i)!));
  const toca = (a: number, b: number, m = 14) => {
    const [x, y, w, h] = E[a].caixa;
    const [X, Y, W, H] = E[b].caixa;
    return x - m < X + W && X - m < x + w && y - m < Y + H && Y - m < y + h;
  };
  // folga maior para peças pequenas (ponta da seta) e para logo/texto na mesma linha (título + agi+)
  const pequeno = (i: number) => E[i].caixa[2] < 80 && E[i].caixa[3] < 80;
  const folga = (a: number, b: number) => (pequeno(a) || pequeno(b) ? 70 : E[a].tipo !== E[b].tipo && mesmaLinha(E[a], E[b]) ? 50 : 14);
  saem.forEach((a) => saem.forEach((b) => a < b && P[a].papel !== "faixa" && P[b].papel !== "faixa" && toca(a, b, folga(a, b)) && pai.set(raiz(b), raiz(a))));
  const grupos = [...new Set(saem.map(raiz))];
  const xMin = (g: number) => Math.min(...saem.filter((i) => raiz(i) === g).map((i) => E[i].caixa[0]));
  const faixa = (g: number) => saem.some((i) => raiz(i) === g && P[i].papel === "faixa");
  grupos
    .sort((a, b) => Number(faixa(a)) - Number(faixa(b)) || xMin(a) - xMin(b))
    .forEach((g, k) => saem.filter((i) => raiz(i) === g).forEach((i) => (P[i].saiK = k)));

  if (fam === "noticias") idx.forEach((i) => P[i].papel !== "fundo" && P[i].papel !== "mosca" && E[i].caixa[0] >= 900 && (P[i].papel = "oculto"));

  return P;
};

/** Deslocamento vertical de cada faixa no tempo t (sobe da borda de baixo). */
const dyFaixa = (t: number, p: Plano, e: ElementoFigma) => (1 - tw(t, p.em, 18)) * (1100 - e.caixa[1]);

/** Saída item a item: cada elemento sobe e sai pelo topo, de cima para baixo, com 2 quadros de defasagem. */
const saiCurva = Easing.bezier(0.5, 0, 0.75, 0);
/** Saída item a item: defasagem por item e duração de cada um. A tela inteira sai em até 8·1,2 + 14 ≈ 24 quadros. */
export const SAI = { passo: 1.2, dur: 14, total: 24 };
/** Pan de saída (mesma curva, viagem e defasagem das telas Pxx). */
const dxSai = (t: number, saiEm: number | undefined, p: Plano) =>
  saiEm === undefined || p.saiK === undefined ? 0 : -tw(t, saiEm + p.saiK * PASSO, VIAGEM, panCurva) * 2400;

const estado = (t: number, l: LayoutFigma, planos: Plano[], i: number, saiEm?: number) => {
  const e = l.elementos[i];
  const p = planos[i];
  let dy = 0;
  let escala = 1;
  let opac = 1;
  let reveal = 0;
  let dx = p.dx ? p.dx(t) : 0;
  if (p.papel === "faixa") dy = dyFaixa(t, p, e);
  if (p.papel === "coluna") dy = (1 - tw(t, p.em, 20)) * (p.sobe ?? 0);
  if (p.papel === "modulo" || p.papel === "traco" || p.papel === "revelaX") {
    const k = p.papel === "modulo" ? tw(t, p.em, 16, mola) : 1;
    escala = (p.papel === "modulo" ? 0.9 + 0.1 * k : 1) * (p.pulso !== undefined ? 1 + 0.06 * Math.sin(Math.PI * tw(t, p.pulso, 12, Easing.inOut(Easing.sin))) : 1);
    if (p.papel === "modulo") {
      opac = tw(t, p.em, 5, Easing.linear);
      dy = (1 - tw(t, p.em, 16)) * 24;
    }
  }
  if ((p.papel === "texto" || p.papel === "titulo") && e.tipo === "texto") reveal = (1 - tw(t, p.em, 16)) * e.caixa[3] * 1.25;
  if (p.dentroDe !== undefined) {
    dy += dyFaixa(t, planos[p.dentroDe], l.elementos[p.dentroDe]);
    dx += dxSai(t, saiEm, planos[p.dentroDe]); // sai junto com a faixa
  } else dx += dxSai(t, saiEm, p);
  return { dx, dy, escala, opac, reveal };
};

/** Título que nasce grande no centro e encolhe até o lugar dele. */
const tituloT = (t: number, p: Plano, e: ElementoFigma) => {
  const [x, y, w, h] = e.caixa;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const k = tw(t, p.em + 16, 13, morfa);
  return { S: mix(Math.min(2.2, 1640 / w), 1, k), X: mix(960, cx, k), Y: mix(540, cy, k), cx, cy };
};

const Texto: React.FC<{ e: Extract<ElementoFigma, { tipo: "texto" }>; s?: string; dy?: number; filtro?: string }> = ({ e, s, dy = 0, filtro }) => (
  <text x={e.x} y={e.y + dy} fontFamily={fontFamily} fontWeight={e.peso} fontSize={e.fs} letterSpacing={e.ls} fill={e.cor} xmlSpace="preserve" filter={filtro}>
    {s ?? e.s}
  </text>
);

/* ----------------------------------------------------- lista de notícias com seletor */

type CardLista = { h: number; conteudo: React.ReactNode };
const LST = { x: 960, w: 820, fechado: 84, vao: 20 };
const MARCADOR = { w: 36, h: (36 * 100.41) / 104.25 };

const ListaNoticias: React.FC<{ cards: CardLista[]; em: number; dur: number; saiEm?: number; abertos?: number[] }> = ({ cards, em, dur, saiEm, abertos }) => {
  const t = useT();
  const n = cards.length;
  // todos os cards abrem, um por vez, dividindo o tempo de leitura da tela
  const ordem = abertos ?? cards.map((_, k) => k);
  const m = ordem.length;
  const S = em + n * 3 + 12;
  const fimLeitura = (saiEm ?? dur) - 16;
  const per = Math.max(18, (fimLeitura - S) / m);
  const abreJ = (j: number) => tw(t, S + j * per, 12, morfa) - (j < m - 1 ? tw(t, S + (j + 1) * per, 12, morfa) : 0);
  const abre = (k: number) => (ordem.includes(k) ? abreJ(ordem.indexOf(k)) : 0);
  const sai = (k: number) => (saiEm === undefined ? 0 : -tw(t, saiEm + Math.min(k, 8) * SAI.passo, SAI.dur, saiCurva) * 1200);
  const pesos = cards.map((_, k) => abre(k));
  const hs = cards.map((c, k) => LST.fechado + (c.h - LST.fechado) * pesos[k]);
  const H = hs.reduce((a, b) => a + b, 0) + LST.vao * (n - 1);
  let acc = 540 - H / 2;
  const ys = hs.map((h) => {
    const v = acc;
    acc += h + LST.vao;
    return v;
  });
  // marcador: média ponderada pela abertura (passa de um card ao outro junto com a troca)
  const soma = Math.max(pesos.reduce((a, b) => a + b, 0), 0.001);
  const my = soma > 0.01 ? pesos.reduce((a, p, k) => a + p * ys[k], 0) / soma : ys[0];
  const mh = soma > 0.01 ? pesos.reduce((a, p, k) => a + p * hs[k], 0) / soma : hs[0];
  return (
    <AbsoluteFill>
      {cards.map((c, k) => {
        const a = em + k * 3;
        if (t < a) return null;
        const ent = tw(t, a, 16);
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              left: LST.x,
              top: ys[k] + (1 - ent) * 40 + sai(k),
              width: LST.w,
              height: hs[k],
              borderRadius: 16,
              backgroundColor: cor.branco,
              overflow: "hidden",
              opacity: tw(t, a, 5, Easing.linear),
              transform: `scale(${0.9 + 0.1 * tw(t, a, 16, mola)})`,
            }}
          >
            {c.conteudo}
          </div>
        );
      })}
      {/* marcador: forma oficial triangle-05 espelhada (aponta para o card); desce pela lista até o card aberto */}
      {t >= S ? (
        <div
          style={{
            position: "absolute",
            left: LST.x - 30 - MARCADOR.w,
            top: my + mh / 2 - MARCADOR.h / 2 + sai(0),
            width: MARCADOR.w,
            height: MARCADOR.h,
            transform: `scale(${tw(t, S, 14, mola)})`,
          }}
        >
          <BrandShape nome="triangle-05" largura={MARCADOR.w} cor={cor.azul} espelhar />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** Cards de notícia a partir do layout do Figma (46, 47): fundo branco + o que estiver dentro dele. */
const cardsDoLayout = (l: LayoutFigma): CardLista[] => {
  const E = l.elementos;
  const idx = E.map((_, i) => i);
  return idx
    .filter((i) => E[i].tipo === "svg" && Math.abs(E[i].caixa[2] - 820) < 2 && E[i].caixa[0] >= 900)
    .map((f) => {
      const [x, y, w, h] = E[f].caixa;
      const membros = idx.filter((i) => i !== f && E[i].caixa[2] > 0 && dentroCaixa(l, i, f));
      return {
        h,
        conteudo: (
          <svg width={w} height={h} viewBox={`${x} ${y} ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0 }}>
            {membros.map((i) => {
              const e = E[i];
              return e.tipo === "svg" ? <g key={i} fill="none" dangerouslySetInnerHTML={{ __html: e.markup }} /> : <Texto key={i} e={e} />;
            })}
          </svg>
        ),
      };
    });
};

const CARDS_34: CardLista[] = RECORTES_34.map((m) => ({
  h: H_REC[0],
  conteudo: (
    <>
      <div style={{ position: "absolute", left: 40, top: 26, height: 48, display: "flex", alignItems: "center" }}>
        <LogoVeiculo m={m} max={40} />
      </div>
      <div style={{ position: "absolute", left: 40, top: 88, width: COL.w - 80, fontFamily, fontSize: 30, fontWeight: 700, lineHeight: "35px", color: cor.azulEscuro }}>
        {quebraBoa(m.headline)}
      </div>
    </>
  ),
}));

/* --------------------------------------------------------------- tela animada */

export const TelaFigmaAnimada: React.FC<{
  id: string;
  inicio?: number;
  dur?: number;
  /** quadro (relativo) em que a tela começa a sair item a item; sem ele, a tela não sai sozinha */
  saiEm?: number;
  /** o fundo cinza fica a cargo do bloco (para a tela seguinte entrar por baixo da que sai) */
  semFundo?: boolean;
  /** < 1 = a tela se monta mais rápido, na mesma ordem (sobra tempo de leitura) */
  ritmo?: number;
  children?: React.ReactNode;
}> = ({ id, inicio = 0, dur = 150, saiEm, semFundo = false, ritmo = 1, children }) => {
  const t = useT();
  const l = LAYOUTS_FIGMA[id];
  const planos = React.useMemo(
    () => coreografia(id, l, inicio).map((p) => (ritmo === 1 ? p : { ...p, em: inicio + (p.em - inicio) * ritmo, desenha: p.desenha && p.desenha * ritmo })),
    [id, l, inicio, ritmo],
  );
  const noticias = FAMILIA[id] === "noticias";
  // rodada 5: a frase e os veículos sobem juntos, já no empurrão da janela
  const emLista = noticias ? Math.min(...planos.filter((p) => p.papel === "texto").map((p) => p.em)) + 2 : 0;
  const cards = React.useMemo(() => (noticias ? (id === "34" ? CARDS_34 : cardsDoLayout(l)) : []), [noticias, id, l]);
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs dangerouslySetInnerHTML={{ __html: l.defs }} />
        {l.elementos.map((e, i) => {
          const p = planos[i];
          if (p.papel === "mosca" || p.papel === "oculto") return null;
          if (p.papel === "fundo") return e.tipo === "svg" && !semFundo ? <g key={i} fill="none" dangerouslySetInnerHTML={{ __html: e.markup }} /> : null;
          const agora = estado(t, l, planos, i, saiEm);
          const antes = estado(t - 1, l, planos, i, saiEm);
          let v = Math.abs(agora.dy + agora.reveal - (antes.dy + antes.reveal));
          let tit: ReturnType<typeof tituloT> | null = null;
          if (p.papel === "titulo") {
            tit = tituloT(t, p, e);
            v += Math.abs(tit.Y - tituloT(t - 1, p, e).Y);
          }
          // rodada VS06 v2: sem <filter> SVG (o Chrome deixava de desenhar o item em quadros soltos no render paralelo).
          // O rastro são cópias do item ao longo do último quadro de movimento (ver Rastro.tsx).
          void v;
          const [x, y, w, h] = e.caixa;
          const ddx = agora.dx - antes.dx;
          const ddy = agora.dy - antes.dy;
          const idC = `mk-${id}-${i}`;
          const rastro = (no: React.ReactNode) => {
            const dist = Math.hypot(ddx, ddy);
            const n = amostras(dist, 25);
            if (n === 1) return no;
            // média certa também nas bordas: soma de cópias num grupo isolado (ver Rastro.tsx)
            return (
              <g style={{ isolation: "isolate", filter: `blur(${Math.min(8, (dist * OBTURADOR) / (n - 1) / 2).toFixed(1)}px)` }}>
                <Media n={n} Tag="g" copia={(q) => <g transform={`translate(${(-ddx * q).toFixed(2)} ${(-ddy * q).toFixed(2)})`}>{no}</g>} />
              </g>
            );
          };
          const s = e.tipo === "texto" && p.conta ? contar(e.s, tw(t, p.em, 26, Easing.bezier(0.65, 0, 0.35, 1)), true) : undefined;

          // coluna: sobe de trás da própria linha de base (o bloco "cresce" com o número junto)
          if (p.papel === "coluna" && p.corte) {
            const base = p.corte[2];
            return (
              <g key={i}>
                <defs>
                  <clipPath id={idC}>
                    {/* só corta embaixo (linha de base): na horizontal o pan e o rastro passam livres */}
                    <rect x={-4000} y={-2000} width={10000} height={base + 2000} />
                  </clipPath>
                </defs>
                <g clipPath={`url(#${idC})`}>
                  {rastro(
                    <g transform={`translate(${agora.dx} ${agora.dy})`}>
                      {e.tipo === "svg" ? <g fill="none" dangerouslySetInnerHTML={{ __html: e.markup }} /> : <Texto e={e} s={s} />}
                    </g>,
                  )}
                </g>
              </g>
            );
          }

          if (e.tipo === "svg" && (p.papel === "traco" || p.papel === "revelaX")) {
            if (t < p.em) return null;
            const k = tw(t, p.em, p.desenha ?? 14, p.papel === "traco" ? Easing.bezier(0.45, 0, 0.25, 1) : pousa);
            const idR = `rv-${id}-${i}`;
            // traço: o próprio path se desenha (pathLength normalizado); revelaX: a forma abre da esquerda para a direita
            const markup =
              p.papel === "traco" ? e.markup.replace(/<path /g, `<path pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${(1 - k).toFixed(4)}" `) : e.markup;
            return (
              <g key={i}>
                {p.papel === "revelaX" ? (
                  <defs>
                    <clipPath id={idR}>
                      <rect x={x - 10} y={y - 10} width={(w + 20) * k} height={h + 20} />
                    </clipPath>
                  </defs>
                ) : null}
                {rastro(
                  <g transform={`translate(${agora.dx} ${agora.dy})`}>
                    <g fill="none" clipPath={p.papel === "revelaX" ? `url(#${idR})` : undefined} dangerouslySetInnerHTML={{ __html: markup }} />
                  </g>,
                )}
              </g>
            );
          }

          if (e.tipo === "svg") {
            const cx = x + w / 2;
            const cy = y + h / 2;
            return (
              <g key={i} opacity={agora.opac}>
                {rastro(
                  <g
                    fill="none"
                    transform={`translate(${agora.dx} ${agora.dy}) translate(${cx} ${cy}) scale(${agora.escala}) translate(${-cx} ${-cy})`}
                    dangerouslySetInnerHTML={{ __html: e.markup }}
                  />,
                )}
              </g>
            );
          }
          // 22/12: texto palavra por palavra; palavra única, letra por letra (números continuam contando)
          if (!tit && !p.conta && !/^~?\d+[%x]?$/.test(e.s.trim()) && (nPalavras(e.s) > 1 || palavraSolta(l.elementos, i))) {
            if (t < p.em) return null;
            return (
              <g key={i}>
                {rastro(
                  <g transform={`translate(${agora.dx} ${agora.dy})`}>
                    <TextoVez e={e} t={t} p0={p.em} />
                  </g>,
                )}
              </g>
            );
          }
          // números: sobem e acendem inteiros enquanto contam (sem máscara: ela cortava o número ao meio)
          if (!tit) {
            if (t < p.em) return null;
            const k = tw(t, p.em, 12);
            return (
              <g key={i} opacity={tw(t, p.em, 5, Easing.linear)}>
                {rastro(
                  <g transform={`translate(${agora.dx} ${agora.dy})`}>
                    <Texto e={e} s={s} dy={(1 - k) * e.fs * 0.35} />
                  </g>,
                )}
              </g>
            );
          }
          const grupo = `translate(${agora.dx} ${agora.dy}) translate(${tit.X} ${tit.Y}) scale(${tit.S}) translate(${-tit.cx} ${-tit.cy})`;
          return (
            <g key={i}>
              <defs>
                <clipPath id={idC}>
                  <rect x={x - 400} y={y - e.fs * 0.35} width={w + 800} height={h + e.fs * 0.35 + 6} />
                </clipPath>
              </defs>
              {rastro(
                <g transform={grupo}>
                  <g clipPath={`url(#${idC})`}>
                    <Texto e={e} s={s} dy={agora.reveal} />
                  </g>
                </g>,
              )}
            </g>
          );
        })}
      </svg>
      {noticias ? <ListaNoticias cards={cards} em={emLista} dur={dur} saiEm={saiEm}  /> : null}
      {children}
    </AbsoluteFill>
  );
};

/** 34 animada: frase palavra por palavra e os dois recortes na lista com seletor. */
export const F34Animada: React.FC<{ dur?: number }> = ({ dur }) => <TelaFigmaAnimada id="34" inicio={4} dur={dur} />;
