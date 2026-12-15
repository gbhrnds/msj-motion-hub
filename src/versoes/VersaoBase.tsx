import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, Series, useCurrentFrame, useVideoConfig } from "remotion";
import { motionTokens } from "../brand/theme";
import type { ShapeName } from "../brand/BrandShape";
import { Conteudo, PROJETO_NOV, Projeto } from "../dados";
import { caminhoMorph, MorphForma } from "../motion/MorphForma";

export const SEGUNDOS_FINAIS = 10;

export type TelaProps = {
  c: Conteudo;
  frames: number;
  rep: number;
  /** frame global em que a tela começa (para o relógio). */
  inicio: number;
  /** frames totais da contagem. */
  total: number;
  /** Frames até o conteúdo da tela começar (modo revelar: o fundo, o relógio e o logo já estão lá). */
  atrasoConteudo?: number;
};
export type RelogioProps = {
  segundosNoInicio: number;
  ocultarAte: number;
  /** Trechos [início, fim) em que a própria tela é o relógio (o do canto se esconde). */
  ocultar?: [number, number][];
};

type Montagem = { key: string; c: Conteudo; frames: number; rep: number };

/** Abertura (1x) + uma volta do loop + 10s finais — a duração de review de uma versão. */
/**
 * Telas do loop. Com `relogioApos`, a tela só do relógio (a mesma da abertura)
 * também entra no loop, logo depois da tela indicada.
 */
const telasDoLoop = (relogioApos?: string, projeto: Projeto = PROJETO_NOV) => {
  const telas = projeto.telas;
  const loop = telas.filter((t) => t.exibicao !== "uma_vez");
  const relogio = telas.find((t) => t.tipo === "tela_inicio_contagem");
  if (!relogioApos || !relogio) return loop;
  const i = loop.findIndex((t) => t.id === relogioApos);
  return i < 0 ? loop : [...loop.slice(0, i + 1), relogio, ...loop.slice(i + 1)];
};

export const montarReview = (fps: number, relogioApos?: string, projeto: Projeto = PROJETO_NOV) => {
  const telas = projeto.telas;
  const conteudoDe = projeto.conteudoDe;
  const seq: Montagem[] = [];
  const add = (t: (typeof telas)[number], rep: number) =>
    seq.push({ key: `${t.id}-${rep}${seq.some((s) => s.key === `${t.id}-${rep}`) ? "b" : ""}`, c: conteudoDe(t), frames: Math.round(t.duracaoSegundos * fps), rep });
  telas.filter((t) => t.exibicao === "uma_vez").forEach((t) => add(t, 0));
  const abertura = seq.reduce((a, s) => a + s.frames, 0);
  telasDoLoop(relogioApos, projeto).forEach((t) => add(t, 0));
  const conteudo = seq.reduce((a, s) => a + s.frames, 0);
  const final = Math.round(SEGUNDOS_FINAIS * fps);
  return { seq, abertura, total: conteudo + final };
};

export const duracaoReview = (fps: number, relogioApos?: string, projeto?: Projeto) => montarReview(fps, relogioApos, projeto).total;

/**
 * Fase 1 completa: abertura (1x) + o loop repetido até preencher `total` frames.
 * A última tela é cortada no fim, por baixo do painel dos 10s finais.
 */
export const montarCompleta = (fps: number, total: number, relogioApos?: string, projeto: Projeto = PROJETO_NOV) => {
  const telas = projeto.telas;
  const conteudoDe = projeto.conteudoDe;
  const seq: Montagem[] = [];
  let acc = 0;
  const add = (t: (typeof telas)[number], rep: number) => {
    const resta = total - acc;
    if (resta <= 0) return;
    const f = Math.min(Math.round(t.duracaoSegundos * fps), resta);
    const key = `${t.id}-${rep}`;
    seq.push({ key: seq.some((s) => s.key === key) ? `${key}b` : key, c: conteudoDe(t), frames: f, rep });
    acc += f;
  };
  telas.filter((t) => t.exibicao === "uma_vez").forEach((t) => add(t, 0));
  const abertura = acc;
  const loop = telasDoLoop(relogioApos, projeto);
  for (let rep = 0; acc < total && loop.length > 0; rep++) loop.forEach((t) => add(t, rep));
  return { seq, abertura, total };
};

const [m1, m2, m3, m4] = motionTokens.movimentoEmTela.easingBezier;
const easeMove = Easing.bezier(m1, m2, m3, m4);
const easeSai = Easing.bezier(0.33, 1, 0.68, 1);

/**
 * Transição por forma: a cor de fundo da próxima tela chega como uma forma
 * oficial que cresce do centro, morfando no caminho, até cobrir o quadro.
 * O corte acontece por baixo; como a forma tem a cor do novo fundo, ela some sem emenda.
 */
const TransicaoForma: React.FC<{ cor: string; formas: ShapeName[]; dur: number; rotacao: number }> = ({
  cor,
  formas,
  dur,
  rotacao,
}) => {
  const frame = useCurrentFrame();
  const p = easeMove(interpolate(frame, [0, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const tam = 4600 * p;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", pointerEvents: "none" }}>
      {/* sem fade: a forma já nasce pequena e cresce cobrindo o quadro */}
      <MorphForma formas={formas} tamanho={tam} cor={cor} segurar={0} morfar={dur} rotacao={rotacao + p * 40} />
    </AbsoluteFill>
  );
};

/** Duração da transição por revelação (frames) e momento em que o conteúdo da próxima tela começa. */
export const DUR_REVELA = 22;
export const ATRASO_CONTEUDO = 2;

/**
 * Transição por revelação (ajuste do usuário, MSJ dez/2026): a próxima tela
 * inteira (fundo, relógio, logo agi e conteúdo) aparece DENTRO de uma forma
 * oficial que cresce do centro morfando, até cobrir 100% do quadro antes do
 * fim da transição. Como a tela nova já traz o próprio relógio, ele nunca some:
 * só muda de cor quando a forma passa por ele.
 */
export const RevelaForma: React.FC<{
  children: React.ReactNode;
  formas: ShapeName[];
  rotacao: number;
  dur?: number;
  ativo?: boolean;
}> = ({ children, formas, rotacao, dur = DUR_REVELA, ativo = true }) => {
  const frame = useCurrentFrame();
  const id = `revela-${React.useId().replace(/:/g, "")}`;
  if (!ativo || frame >= dur) return <AbsoluteFill>{children}</AbsoluteFill>;
  // ease-out forte: a forma cobre a maior parte do quadro logo no início e
  // completa a tela aos 80% da transição (os últimos frames já são tela cheia)
  const p = easeSai(interpolate(frame, [0, dur * 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const lado = 6200 * p;
  const d = caminhoMorph(formas[0], formas[1] ?? formas[0], p);
  return (
    <AbsoluteFill style={{ clipPath: `url(#${id})` }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <clipPath id={id} clipPathUnits="userSpaceOnUse">
            <path d={d} transform={`translate(960 540) rotate(${rotacao + p * 40}) scale(${lado / 100}) translate(-50 -50)`} />
          </clipPath>
        </defs>
      </svg>
      {children}
    </AbsoluteFill>
  );
};

type VersaoProps = {
  Tela: React.FC<TelaProps>;
  Relogio: React.FC<RelogioProps>;
  /** Cor de fundo de cada tela (usada pela transição por forma). */
  fundo?: (c: Conteudo) => string;
  /** Pares de formas oficiais usados nas transições (alternam a cada corte). */
  formasTransicao?: ShapeName[][];
  durTransicao?: number;
  /** Duração total em frames (Fase 1 completa). Sem isso: montagem de review (1 volta). */
  duracao?: number;
  /** Id da tela depois da qual a tela do relógio entra no loop (sem isso, ela só aparece na abertura). */
  relogioApos?: string;
  /** Mês/projeto a montar (padrão: novembro/2025). */
  projeto?: Projeto;
  /**
   * Transição por revelação (a próxima tela aparece dentro da forma que cresce,
   * com relógio contínuo e conteúdo entrando no meio da transição). Sem isso:
   * forma na cor do próximo fundo por cima de tudo + corte (vinheta de novembro).
   */
  revelar?: boolean;
};

export const VersaoBase: React.FC<VersaoProps> = ({
  Tela,
  Relogio,
  fundo,
  formasTransicao = [["pentagon-05", "quadrilateral-05"], ["quadrilateral-16", "pentagon-03"], ["pentagon-06", "quadrilateral-01"]],
  durTransicao = 20,
  duracao,
  relogioApos,
  projeto,
  revelar,
}) => {
  const { fps, durationInFrames: duracaoComp } = useVideoConfig();
  const durationInFrames = duracao ?? duracaoComp;
  const { seq, abertura } = duracao ? montarCompleta(fps, duracao, relogioApos, projeto) : montarReview(fps, relogioApos, projeto);
  const cortes: { frame: number; cor: string }[] = [];
  let acc = 0;
  seq.forEach((s, i) => {
    acc += s.frames;
    const prox = seq[i + 1];
    if (prox && fundo) cortes.push({ frame: acc, cor: fundo(prox.c) });
  });
  const inicios = seq.map((_, i) => seq.slice(0, i).reduce((a, x) => a + x.frames, 0));
  const relogio = (
    <Relogio
      segundosNoInicio={Math.round(durationInFrames / fps)}
      ocultarAte={abertura}
      ocultar={seq.flatMap((s, i) => (s.c.tipo === "abertura" ? [[inicios[i], inicios[i] + s.frames] as [number, number]] : []))}
    />
  );
  if (revelar) {
    // cada tela entra DUR_REVELA frames antes do corte, revelada pela forma,
    // e fica por baixo da seguinte até a seguinte cobrir o quadro
    return (
      <AbsoluteFill>
        {seq.map((s, i) => {
          const de = i === 0 ? 0 : inicios[i] - durTransicao;
          const dur = s.frames + (i === 0 ? 0 : durTransicao);
          const atraso = i === 0 ? 0 : ATRASO_CONTEUDO;
          return (
            <Sequence key={s.key} from={de} durationInFrames={dur} name={s.key}>
              <RevelaForma ativo={i > 0} dur={durTransicao} formas={formasTransicao[(i - 1 + formasTransicao.length) % formasTransicao.length]} rotacao={i * 37}>
                <Tela c={s.c} frames={dur - atraso} rep={s.rep} inicio={de} total={durationInFrames} atrasoConteudo={atraso} />
              </RevelaForma>
            </Sequence>
          );
        })}
        {relogio}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Series>
        {seq.map((s, i) => (
          <Series.Sequence key={s.key} durationInFrames={s.frames} name={s.key}>
            <Tela c={s.c} frames={s.frames} rep={s.rep} inicio={inicios[i]} total={durationInFrames} />
          </Series.Sequence>
        ))}
      </Series>
      {cortes.map((k, i) => (
        <Sequence key={k.frame} from={k.frame - durTransicao} durationInFrames={durTransicao + 1} name={`transição ${i + 1}`}>
          <TransicaoForma cor={k.cor} formas={formasTransicao[i % formasTransicao.length]} dur={durTransicao} rotacao={i * 37} />
        </Sequence>
      ))}
      {relogio}
    </AbsoluteFill>
  );
};
