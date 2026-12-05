import React from "react";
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

type Papel = "fundo" | "mosca" | "faixa" | "texto" | "modulo" | "titulo" | "coluna" | "oculto";
type Plano = {
  papel: Papel;
  em: number;
  dentroDe?: number;
  conta: boolean;
  /** coluna: [x, largura, linha de base] — o elemento sobe de trás dessa linha */
  corte?: number[];
  sobe?: number;
  dx?: (t: number) => number;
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
      const [, ya] = centroDe(l.elementos[a]);
      const [, yb] = centroDe(l.elementos[b]);
      if (Math.abs(ya - yb) > 40) return ya - yb;
      return l.elementos[a].caixa[0] - l.elementos[b].caixa[0];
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

type Familia = "faixa" | "num" | "col" | "hero" | "pilulas" | "noticias";
const FAMILIA: Record<string, Familia> = {
  "07": "faixa", "12": "faixa", "18": "faixa", "31": "faixa",
  "11": "num", "21": "num", "23": "num", "26": "num",
  "08": "col", "17": "col", "22": "col", "25": "col",
  "24": "hero", "32": "hero", "37": "hero", "38": "hero",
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
      P[hero].em = F;
      P[hero].conta = true;
      const [hx, hy, hw] = E[hero].caixa;
      let k = 0;
      conteudo
        .filter((i) => i !== hero)
        .forEach((i) => {
          const [x, y] = E[i].caixa;
          if (nota(i)) P[i].em = F + 26;
          else if (y < hy - 10 && x < hx + hw) P[i].em = F + 10; // rótulo, acima do número
          else P[i].em = F + 14 + 3 * k++; // complemento, à direita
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
        if (nota(i)) P[i].em = base + 16;
        else if (E[i].tipo === "svg") P[i].em = base;
        else if (digitos(i) && fs(i) >= 120) {
          P[i].em = base;
          P[i].conta = true;
        } else P[i].em = base + 4;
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

  if (fam === "hero") {
    const hero = maior(conteudo, false);
    if (hero !== undefined) {
      const mod = conteudo.find((i) => E[i].tipo === "svg" && dentroCaixa(l, hero, i));
      let f = inicio + 2;
      if (mod !== undefined) {
        P[mod].em = f;
        f += 4;
      }
      P[hero].em = f;
      P[hero].conta = digitos(hero) && fs(hero) >= 90;
      f += 14;
      conteudo
        .filter((i) => i !== hero && i !== mod)
        .forEach((i, k) => {
          P[i].em = f;
          f += k < 2 ? 4 : k < 5 ? 3 : 2;
        });
    }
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

  if (fam === "noticias") idx.forEach((i) => P[i].papel !== "fundo" && P[i].papel !== "mosca" && E[i].caixa[0] >= 900 && (P[i].papel = "oculto"));

  return P;
};

/** Deslocamento vertical de cada faixa no tempo t (sobe da borda de baixo). */
const dyFaixa = (t: number, p: Plano, e: ElementoFigma) => (1 - tw(t, p.em, 18)) * (1100 - e.caixa[1]);

const estado = (t: number, l: LayoutFigma, planos: Plano[], i: number) => {
  const e = l.elementos[i];
  const p = planos[i];
  let dy = 0;
  let escala = 1;
  let opac = 1;
  let reveal = 0;
  const dx = p.dx ? p.dx(t) : 0;
  if (p.papel === "faixa") dy = dyFaixa(t, p, e);
  if (p.papel === "coluna") dy = (1 - tw(t, p.em, 20)) * (p.sobe ?? 0);
  if (p.papel === "modulo") {
    const k = tw(t, p.em, 16, mola);
    escala = 0.9 + 0.1 * k;
    opac = tw(t, p.em, 5, Easing.linear);
    dy = (1 - tw(t, p.em, 16)) * 24;
  }
  if ((p.papel === "texto" || p.papel === "titulo") && e.tipo === "texto") reveal = (1 - tw(t, p.em, 16)) * e.caixa[3] * 1.25;
  if (p.dentroDe !== undefined) dy += dyFaixa(t, planos[p.dentroDe], l.elementos[p.dentroDe]);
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

const ListaNoticias: React.FC<{ cards: CardLista[]; em: number; dur: number }> = ({ cards, em, dur }) => {
  const t = useT();
  const n = cards.length;
  const S = em + n * 3 + 12;
  const per = Math.max(18, (dur - 16 - S) / n);
  const abre = (k: number) => tw(t, S + k * per, 12, morfa) - (k < n - 1 ? tw(t, S + (k + 1) * per, 12, morfa) : 0);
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
              top: ys[k] + (1 - ent) * 40,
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
            top: my + mh / 2 - MARCADOR.h / 2,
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

export const TelaFigmaAnimada: React.FC<{ id: string; inicio?: number; dur?: number; children?: React.ReactNode }> = ({ id, inicio = 0, dur = 150, children }) => {
  const t = useT();
  const l = LAYOUTS_FIGMA[id];
  const planos = React.useMemo(() => coreografia(id, l, inicio), [id, l, inicio]);
  const noticias = FAMILIA[id] === "noticias";
  const emLista = noticias ? Math.max(...planos.filter((p) => p.papel === "texto").map((p) => p.em)) + 6 : 0;
  const cards = React.useMemo(() => (noticias ? (id === "34" ? CARDS_34 : cardsDoLayout(l)) : []), [noticias, id, l]);
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs dangerouslySetInnerHTML={{ __html: l.defs }} />
        {l.elementos.map((e, i) => {
          const p = planos[i];
          if (p.papel === "mosca" || p.papel === "oculto") return null;
          if (p.papel === "fundo") return e.tipo === "svg" ? <g key={i} fill="none" dangerouslySetInnerHTML={{ __html: e.markup }} /> : null;
          const agora = estado(t, l, planos, i);
          const antes = estado(t - 1, l, planos, i);
          let v = Math.abs(agora.dy + agora.reveal - (antes.dy + antes.reveal));
          let tit: ReturnType<typeof tituloT> | null = null;
          if (p.papel === "titulo") {
            tit = tituloT(t, p, e);
            v += Math.abs(tit.Y - tituloT(t - 1, p, e).Y);
          }
          const blur = Math.min(v * 0.45, 40);
          const [x, y, w, h] = e.caixa;
          const idF = `mb-${id}-${i}`;
          const idC = `mk-${id}-${i}`;
          const filtro = blur > 0.6 ? `url(#${idF})` : undefined;
          const filtroDef =
            blur > 0.6 ? (
              <filter id={idF} x="-5%" y="-50%" width="110%" height="200%">
                <feGaussianBlur stdDeviation={`0 ${blur.toFixed(2)}`} />
              </filter>
            ) : null;
          const s = e.tipo === "texto" && p.conta ? contar(e.s, tw(t, p.em, 26, Easing.bezier(0.65, 0, 0.35, 1))) : undefined;

          // coluna: sobe de trás da própria linha de base (o bloco "cresce" com o número junto)
          if (p.papel === "coluna" && p.corte) {
            const [cx0, cw, base] = p.corte;
            return (
              <g key={i}>
                <defs>
                  {filtroDef}
                  <clipPath id={idC}>
                    <rect x={cx0 - 10} y={-2000} width={cw + 20} height={base + 2000} />
                  </clipPath>
                </defs>
                <g clipPath={`url(#${idC})`}>
                  <g transform={`translate(0 ${agora.dy})`} filter={filtro}>
                    {e.tipo === "svg" ? <g fill="none" dangerouslySetInnerHTML={{ __html: e.markup }} /> : <Texto e={e} s={s} />}
                  </g>
                </g>
              </g>
            );
          }

          if (e.tipo === "svg") {
            const cx = x + w / 2;
            const cy = y + h / 2;
            return (
              <g key={i} opacity={agora.opac} filter={filtro}>
                <defs>{filtroDef}</defs>
                <g
                  fill="none"
                  transform={`translate(${agora.dx} ${agora.dy}) translate(${cx} ${cy}) scale(${agora.escala}) translate(${-cx} ${-cy})`}
                  dangerouslySetInnerHTML={{ __html: e.markup }}
                />
              </g>
            );
          }
          const grupo = tit
            ? `translate(${tit.X} ${tit.Y}) scale(${tit.S}) translate(${-tit.cx} ${-tit.cy})`
            : `translate(${agora.dx} ${agora.dy})`;
          return (
            <g key={i} transform={grupo}>
              <defs>
                {filtroDef}
                <clipPath id={idC}>
                  <rect x={x - 20} y={y - e.fs * 0.35} width={w + 40} height={h + e.fs * 0.35 + 6} />
                </clipPath>
              </defs>
              <g clipPath={`url(#${idC})`}>
                <Texto e={e} s={s} dy={agora.reveal} filtro={filtro} />
              </g>
            </g>
          );
        })}
      </svg>
      {noticias ? <ListaNoticias cards={cards} em={emLista} dur={dur} /> : null}
      {children}
    </AbsoluteFill>
  );
};

/** 34 animada: frase palavra por palavra e os dois recortes na lista com seletor. */
export const F34Animada: React.FC<{ dur?: number }> = ({ dur }) => <TelaFigmaAnimada id="34" inicio={4} dur={dur} />;
