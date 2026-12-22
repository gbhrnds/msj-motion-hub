import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence } from "remotion";
import { fontFamily } from "../../fonts";
import { contar, useT } from "../Movimento";
import { AJUSTADAS, type LayoutAjustado } from ".";

/*
 * Rodada 7 · animação das telas em faixas (layout ajustado pelo time). Regra de tempo: 1 s de entrada,
 * 5 s de leitura, 1 s de saída (7 s por tela).
 *   ENTRADA (≈1 s): as faixas sobem em cascata, cada uma empurrando a anterior para o lugar; o conteúdo de
 *   cada faixa sobe de dentro da própria máscara logo atrás dela: rótulo → valor de antes → seta (abre da
 *   esquerda) → valor de agora (conta) → selo verde com um leve overshoot (o verde marca o resultado). Notas por último.
 *   R7 (tela dividida): os dois painéis sobem defasados; o "40%" e o "100%" contam; a pílula verde pulsa uma vez.
 *   SAÍDA (≈1 s): as faixas sobem e saem pelo topo, de cima para baixo, levando o conteúdo junto.
 * Sem fade; motion blur só no eixo do movimento.
 */

type E = LayoutAjustado["elementos"][number];
type Papel = "fundo" | "faixa" | "texto" | "seta" | "selo" | "marca" | "forma";
type Plano = { papel: Papel; em: number; faixa: number; conta?: boolean; de?: string; grupo?: number; pulso?: number };

/** Número do texto em pt-BR ("1.726", "34,4", "27ª") → valor. */
const valor = (s: string) => {
  const m = s.match(/\d{1,3}(?:\.\d{3})+|\d+(?:,\d+)?/);
  return m ? Number(m[0].replace(/\./g, "").replace(",", ".")) : 0;
};
/** Conta de `de` até o valor do próprio texto, mantendo o formato (milhar, decimais, prefixo e sufixo). */
const contaDe = (texto: string, de: string | undefined, p: number) => {
  if (!de) return contar(texto, p);
  const m = texto.match(/\d{1,3}(?:\.\d{3})+|\d+(?:,\d+)?/);
  if (!m || p >= 1) return texto;
  const bruto = m[0];
  const dec = bruto.includes(",") ? bruto.split(",")[1].length : 0;
  const v = valor(de) + (valor(texto) - valor(de)) * p;
  let n = dec ? v.toFixed(dec).replace(".", ",") : String(Math.round(v));
  if (bruto.includes(".")) n = n.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return texto.replace(bruto, n);
};

const pousa = Easing.bezier(0.16, 1, 0.3, 1);
const empurra = Easing.bezier(0.7, 0, 0.2, 1);
const mola = Easing.bezier(0.34, 1.56, 0.64, 1);
const saiCurva = Easing.bezier(0.5, 0, 0.75, 0);
const tw = (t: number, a: number, d: number, e = pousa) =>
  interpolate(t, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

export const ENTRADA = 24;
export const SAIDA = 24;

const cx = (e: E) => e.caixa[0] + e.caixa[2] / 2;
const cy = (e: E) => e.caixa[1] + e.caixa[3] / 2;
const dentro = (a: E, b: E, folga = 0) => {
  const [x, y, w, h] = b.caixa;
  return cx(a) > x - folga && cx(a) < x + w + folga && cy(a) > y - folga && cy(a) < y + h + folga;
};
const txt = (e: E) => (e.tipo === "texto" ? e.s : "");
const ehNumero = (e: E) => e.tipo === "texto" && /\d/.test(e.s) && !/^20\d\d$/.test(e.s) && e.fs >= 60;
const ehNota = (e: E) => e.tipo === "texto" && e.fs <= 22;

/** Coreografia de uma tela: tudo derivado do próprio layout (faixas, selos, setas, números). */
export const planoRajada = (l: LayoutAjustado, inicio = 0): Plano[] => {
  const E = l.elementos;
  const idx = E.map((_, i) => i);
  const P: Plano[] = E.map((e, i) => ({ papel: i === 0 && e.caixa[2] >= 1900 ? "fundo" : e.nome === "faixa" ? "faixa" : e.tipo === "texto" ? "texto" : "forma", em: inicio, faixa: -1 }));
  // fundo que não é o cinza do bloco (R7, branco) entra como a primeira faixa, cobrindo a tela anterior
  if (E[0].tipo === "svg" && !/#f3f3f3/i.test(E[0].markup)) P[0].papel = "faixa";
  const faixas = idx.filter((i) => P[i].papel === "faixa").sort((a, b) => E[a].caixa[1] - E[b].caixa[1] || E[a].caixa[0] - E[b].caixa[0]);
  const donos = faixas.filter((f) => !(E[f].caixa[2] >= 1900 && E[f].caixa[3] >= 1000));
  // dono de cada elemento: a faixa que o contém com mais folga (as bordas inclinadas se sobrepõem uns 30 px)
  idx.forEach((i) => {
    if (P[i].papel === "fundo" || P[i].papel === "faixa") return;
    let melhor = -1;
    let folga = -Infinity;
    donos.forEach((f) => {
      const [x, y, w, h] = E[f].caixa;
      const m = Math.min(cy(E[i]) - y, y + h - cy(E[i]), cx(E[i]) - x, x + w - cx(E[i]));
      if (m > folga) {
        folga = m;
        melhor = f;
      }
    });
    P[i].faixa = melhor;
  });
  // selos: retângulos pequenos com texto dentro (o selo verde, as pílulas das agências, a pílula do 40%)
  const selos = idx.filter((i) => E[i].tipo === "svg" && P[i].papel === "forma" && E[i].caixa[2] < 420 && E[i].caixa[3] < 120 && idx.some((j) => j !== i && E[j].caixa[2] < E[i].caixa[2] && dentro(E[j], E[i])));
  selos.forEach((s) => {
    P[s].papel = "selo";
    P[s].grupo = s;
    idx.filter((j) => j !== s && E[j].caixa[2] < E[s].caixa[2] && dentro(E[j], E[s])).forEach((j) => (P[j].grupo = s));
  });
  // setas "→" entre os valores (grupos ~40–60 px de largura)
  idx.filter((i) => P[i].papel === "forma" && P[i].grupo === undefined && E[i].caixa[2] >= 40 && E[i].caixa[2] <= 64 && E[i].caixa[3] <= 40).forEach((i) => (P[i].papel = "seta"));
  idx.filter((i) => P[i].papel === "forma" && P[i].grupo === undefined).forEach((i) => (P[i].papel = "marca"));

  faixas.forEach((f, k) => {
    const em0 = inicio + k * 5; // cascata: cada faixa sobe 5 quadros depois da anterior
    P[f].em = em0;
    const base = em0 + 7;
    const meus = idx.filter((i) => P[i].faixa === f);
    // marcas (wordmarks, "tô de dono"): letra por letra da esquerda para a direita
    meus.filter((i) => P[i].papel === "marca").sort((a, b) => E[a].caixa[0] - E[b].caixa[0]).forEach((i, n) => (P[i].em = base + n * 1.5));
    const numeros = meus.filter((i) => ehNumero(E[i]) && P[i].grupo === undefined);
    const heroi = [...numeros].sort((a, b) => (E[b].tipo === "texto" ? E[b].fs : 0) - (E[a].tipo === "texto" ? E[a].fs : 0))[0];
    const setas = meus.filter((i) => P[i].papel === "seta");
    // ordem de leitura dentro da faixa: da esquerda para a direita
    meus
      .filter((i) => P[i].papel === "texto" && P[i].grupo === undefined)
      .forEach((i) => {
        const e = E[i];
        const x = cx(e);
        if (ehNota(e)) P[i].em = base + 18;
        else if (i === heroi) {
          P[i].em = base + (setas.length ? 6 : 2);
          P[i].conta = true;
          // "a → b": o valor de agora conta a partir do de antes (72 → 77, não 0 → 77)
          const antes = numeros.filter((n) => n !== heroi && E[n].caixa[0] < e.caixa[0]).sort((a, b) => E[b].caixa[0] - E[a].caixa[0])[0];
          if (setas.length && antes !== undefined) P[i].de = txt(E[antes]);
        } else if (ehNumero(e)) {
          P[i].em = base + 2;
          P[i].conta = !setas.length; // numa linha "a → b" só o valor de agora conta
        } else {
          // rótulos à esquerda, anos/unidades com o número que acompanham, complementos à direita
          const dono = numeros.filter((n) => Math.abs(E[n].caixa[0] - e.caixa[0]) < 40 || (e.caixa[0] >= E[n].caixa[0] + E[n].caixa[2] - 10 && e.caixa[0] - (E[n].caixa[0] + E[n].caixa[2]) < 40)).pop();
          if (dono !== undefined) P[i].em = (dono === heroi ? base + (setas.length ? 6 : 2) : base + 2) + 3;
          else P[i].em = x < 560 ? base : base + 8;
        }
      });
    setas.forEach((i) => (P[i].em = base + 4));
    selos.filter((s) => P[s].faixa === f).forEach((s, n) => {
      // o selo verde só entra quando o número de agora já contou boa parte; pílulas das agências em sequência
      P[s].em = base + 12 + n * 3;
      idx.filter((j) => P[j].grupo === s).forEach((j) => {
        P[j].em = P[s].em + 2;
        if (ehNumero(E[j])) {
          P[j].conta = true;
          P[s].pulso = P[s].em + 30;
        }
      });
    });
  });
  if (l.id === "R7") planoR7(E, P, faixas, idx);
  return P;
};

/**
 * R7 (rodada 9, pedido do time): um painel de cada vez, em ordem de leitura.
 * Entra o painel azul → o texto dele anima, trecho por trecho (o número conta na vez dele) → só então entra o
 * painel cinza → o texto dele anima. Dentro do painel: linha a linha, da esquerda para a direita.
 */
const planoR7 = (E: E[], P: Plano[], faixas: number[], idx: number[]) => {
  const fundo = faixas.find((f) => E[f].caixa[2] >= 1900);
  const paineis = faixas.filter((f) => f !== fundo).sort((a, b) => E[a].caixa[0] - E[b].caixa[0]);
  let em = fundo !== undefined ? P[fundo].em + 5 : P[paineis[0]].em;
  const linha = (i: number) => Math.round(cy(E[i]) / 40);
  paineis.forEach((f) => {
    P[f].em = em;
    let t = em + 12; // o painel assenta antes do texto
    const meus = idx.filter((i) => P[i].faixa === f && (P[i].papel === "selo" || (P[i].papel === "texto" && P[i].grupo === undefined)));
    meus
      .sort((a, b) => linha(a) - linha(b) || E[a].caixa[0] - E[b].caixa[0])
      .forEach((i) => {
        const unidade = E[i].tipo === "texto" && /^%+$/.test(txt(E[i]).trim());
        if (unidade) {
          P[i].em = t - 3; // o "%" acompanha o número
          return;
        }
        const destaque = P[i].papel === "selo" || ehNumero(E[i]);
        P[i].em = t;
        if (P[i].papel === "selo") {
          P[i].pulso = t + 28;
          idx.filter((j) => P[j].grupo === i).forEach((j) => {
            P[j].em = t + 2;
            if (ehNumero(E[j])) P[j].conta = true;
          });
        } else if (destaque) P[i].conta = true;
        t += destaque ? 14 : 6; // o número tem tempo de contar antes do trecho seguinte
      });
    em = t + 10; // o próximo painel só entra depois que o texto deste terminou
  });
};

/** Deslocamento de cada faixa: sobe da borda de baixo (entrada) e sai pelo topo (saída), em cascata. */
const dyFaixa = (t: number, l: LayoutAjustado, P: Plano[], f: number, saiEm?: number, nFaixas = 3, k = 0) => {
  const e = l.elementos[f];
  const entra = (1 - tw(t, P[f].em, 16, empurra)) * (1080 - e.caixa[1] + 40);
  const sai = saiEm === undefined ? 0 : -tw(t, saiEm + k * 3, SAIDA - (nFaixas - 1) * 3, saiCurva) * (e.caixa[1] + e.caixa[3] + 80);
  return entra + sai;
};

const Texto: React.FC<{ e: Extract<E, { tipo: "texto" }>; s?: string; dy?: number }> = ({ e, s, dy = 0 }) => (
  <text x={e.x} y={e.y + dy} fontFamily={fontFamily} fontWeight={e.peso} fontSize={e.fs} letterSpacing={e.ls} fill={e.cor} xmlSpace="preserve">
    {s ?? e.s}
  </text>
);

export const RajadaAnimada: React.FC<{ id: string; inicio?: number; saiEm?: number; semFundo?: boolean }> = ({ id, inicio = 0, saiEm, semFundo }) => {
  const t = useT();
  const l = AJUSTADAS.find((a) => a.id === id)!;
  const P = React.useMemo(() => planoRajada(l, inicio), [l, inicio]);
  const E = l.elementos;
  const faixas = E.map((_, i) => i).filter((i) => P[i].papel === "faixa").sort((a, b) => P[a].em - P[b].em);
  const kDe = (f: number) => faixas.indexOf(f);
  const dyF = (tt: number, f: number) => (f < 0 ? 0 : dyFaixa(tt, l, P, f, saiEm, faixas.length, kDe(f)));
  const blurDef = (key: string, v: number) => {
    const s = Math.min(Math.abs(v) * 0.3, 40);
    return s > 0.7 ? { url: `url(#${key})`, def: <filter id={key} x="-5%" y="-40%" width="110%" height="180%"><feGaussianBlur stdDeviation={`0 ${s.toFixed(1)}`} /></filter> } : { url: undefined, def: null };
  };
  // o fundo do layout (cinza/branco) entra com a primeira faixa: ele é a tela, não um grafismo
  const fundo = E[0];
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs dangerouslySetInnerHTML={{ __html: l.defs }} />
        {!semFundo && P[0].papel === "fundo" && fundo.tipo === "svg" ? <g dangerouslySetInnerHTML={{ __html: fundo.markup }} /> : null}
        {faixas.map((f) => {
          const dy = dyF(t, f);
          const v = dy - dyF(t - 1, f);
          const b = blurDef(`rf-${id}-${f}`, v);
          const meus = E.map((_, i) => i).filter((i) => P[i].faixa === f);
          const ef = E[f];
          return (
            <g key={f} transform={`translate(0 ${dy})`}>
              <defs>{b.def}</defs>
              <g filter={b.url}>
                {ef.tipo === "svg" ? <g dangerouslySetInnerHTML={{ __html: ef.markup }} /> : null}
                {meus.map((i) => (
                  <Item key={i} i={i} e={E[i]} p={P[i]} P={P} E={E} t={t} id={id} />
                ))}
              </g>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Um item dentro da faixa: sobe da própria máscara (texto/marca), abre da esquerda (seta) ou nasce com mola (selo). */
const Item: React.FC<{ i: number; e: E; p: Plano; P: Plano[]; E: E[]; t: number; id: string }> = ({ i, e, p, P, E, t, id }) => {
  const [x, y, w, h] = e.caixa;
  const idC = `rc-${id}-${i}`;
  if (p.grupo !== undefined && p.grupo !== i) return null; // desenhado junto com o selo
  if (p.papel === "selo") {
    const k = tw(t, p.em, 16, mola);
    if (t < p.em) return null;
    const pul = p.pulso !== undefined ? 1 + 0.07 * Math.sin(Math.PI * tw(t, p.pulso, 12, Easing.inOut(Easing.sin))) : 1;
    const s = (0.6 + 0.4 * k) * pul;
    const membros = E.map((_, j) => j).filter((j) => j !== i && P[j].grupo === i);
    return (
      <g transform={`translate(${x + w / 2} ${y + h / 2}) scale(${s}) translate(${-(x + w / 2)} ${-(y + h / 2)})`} opacity={tw(t, p.em, 4, Easing.linear)}>
        {e.tipo === "svg" ? <g dangerouslySetInnerHTML={{ __html: e.markup }} /> : null}
        {membros.map((j) => {
          const m = E[j];
          const pj = P[j];
          if (m.tipo === "texto") return <Texto key={j} e={m} s={pj.conta ? contar(m.s, tw(t, pj.em, 22, Easing.bezier(0.65, 0, 0.35, 1))) : undefined} />;
          return <g key={j} dangerouslySetInnerHTML={{ __html: m.markup }} />;
        })}
      </g>
    );
  }
  if (p.papel === "seta") {
    const k = tw(t, p.em, 12);
    return (
      <g>
        <defs>
          <clipPath id={idC}>
            <rect x={x - 6} y={y - 6} width={(w + 12) * k} height={h + 12} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${idC})`} transform={`translate(${(1 - k) * -18} 0)`} dangerouslySetInnerHTML={{ __html: e.tipo === "svg" ? e.markup : "" }} />
      </g>
    );
  }
  // texto e marcas: sobem de dentro da própria máscara
  const fs = e.tipo === "texto" ? e.fs : h;
  const reveal = (1 - tw(t, p.em, 14)) * h * 1.3;
  const s = e.tipo === "texto" && p.conta ? contaDe(e.s, p.de, tw(t, p.em, 26, Easing.bezier(0.65, 0, 0.35, 1))) : undefined;
  return (
    <g>
      <defs>
        <clipPath id={idC}>
          <rect x={0} y={y - fs * 0.35} width={1920} height={h + fs * 0.35 + 6} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${idC})`}>
        {e.tipo === "texto" ? <Texto e={e} s={s} dy={reveal} /> : <g transform={`translate(0 ${reveal})`} dangerouslySetInnerHTML={{ __html: e.markup }} />}
      </g>
    </g>
  );
};

/** Prévia: as 8 telas em sequência, 7 s cada (entrada, leitura, saída). */
export const RAJADA_DUR = 168;

export const RajadasAnimadas: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#f3f3f3" }}>
    {AJUSTADAS.map((l, i) => (
      <Sequence key={l.id} from={i * RAJADA_DUR} durationInFrames={RAJADA_DUR} name={l.id}>
        <RajadaAnimada id={l.id} inicio={2} saiEm={RAJADA_DUR - SAIDA} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
