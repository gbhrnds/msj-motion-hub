import React, { createContext, useContext } from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import tokens from "../../brand/tokens.json";

/*
 * Retrospectiva 2026 · primitivas de movimento (storyboard de motion → motion final).
 * Regras do agente 05: entrada única por elemento, ease-out forte, texto parado depois de entrar,
 * stagger que diminui, coreografia de entrada em até ~2 s, sem scale partindo de 0 (mín. 0.95).
 *
 * Os quadros estáticos (storyboard de layout) usam <Assentado>: o tempo vira "infinito" e toda
 * cena aparece no estado final, idêntico ao layout aprovado.
 */

const TempoCtx = createContext<number | null>(null);
export const Assentado: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <TempoCtx.Provider value={100000}>{children}</TempoCtx.Provider>
);
/** Cena parada num quadro fixo (exportação de quadros para o Figma). */
export const NoQuadro: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => (
  <TempoCtx.Provider value={t}>{children}</TempoCtx.Provider>
);
/** Cena num tempo acelerado (`k` vezes) e adiantado (`desde` quadros): encaixa uma transição num preto mais curto. */
export const Acelera: React.FC<{ k: number; desde?: number; children: React.ReactNode }> = ({ k, desde = 0, children }) => {
  const f = useCurrentFrame();
  return <TempoCtx.Provider value={f * k + desde}>{children}</TempoCtx.Provider>;
};
/** Frame atual da cena (ou "assentado" nos quadros estáticos). */
export const useT = () => {
  const f = useCurrentFrame();
  const o = useContext(TempoCtx);
  return o ?? f;
};

const B = tokens.motion.entradaGrafismo.easingBezier as [number, number, number, number];
export const SAIDA_FORTE = Easing.bezier(...B); // entrada: ease-out forte
export const EM_TELA = Easing.bezier(0.65, 0, 0.35, 1); // movimento em tela: ease-in-out
export const DUR_TEXTO = tokens.motion.textReveal.durationFrames; // 18
export const DUR_MODULO = tokens.motion.entradaGrafismo.durationFrames; // 22

/** Progresso 0→1 entre `em` e `em + dur`. */
export const prog = (t: number, em: number, dur = DUR_TEXTO, easing = SAIDA_FORTE) =>
  interpolate(t, [em, em + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

/** Estilo de entrada de texto (TextReveal): fade + translateY. Para usar dentro de layouts flex. */
export const est = (t: number, em: number, dist = 28, dur = DUR_TEXTO): React.CSSProperties => {
  const p = prog(t, em, dur);
  return { opacity: p, translate: `0 ${(1 - p) * dist}px` };
};

const Camada: React.FC<{ style: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div style={{ position: "absolute", inset: 0, ...style }}>{children}</div>
);

/** Texto/elemento posicionado em absoluto: fade + translateY. */
export const Entra: React.FC<{ em: number; dist?: number; dur?: number; children: React.ReactNode }> = ({ em, dist = 28, dur, children }) => {
  const t = useT();
  return <Camada style={est(t, em, dist, dur)}>{children}</Camada>;
};

/** Módulo: fade + scale 0.95→1 a partir do próprio centro (tokens.motion.entradaGrafismo). */
export const Surge: React.FC<{ em: number; cx: number; cy: number; dur?: number; children: React.ReactNode }> = ({ em, cx, cy, dur = DUR_MODULO, children }) => {
  const t = useT();
  const p = prog(t, em, dur);
  const s = tokens.motion.entradaGrafismo.scaleFrom;
  return <Camada style={{ opacity: p, scale: `${s + (1 - s) * p}`, transformOrigin: `${cx}px ${cy}px` }}>{children}</Camada>;
};

/** Revelação por máscara: o conteúdo sobe de dentro do polígono `mascara` (sem fade). */
export const Sobe: React.FC<{ em: number; mascara: [number, number][]; dist: number; dur?: number; children: React.ReactNode }> = ({
  em,
  mascara,
  dist,
  dur = 24,
  children,
}) => {
  const t = useT();
  const p = prog(t, em, dur);
  return (
    <Camada style={{ clipPath: `polygon(${mascara.map(([x, y]) => `${x}px ${y}px`).join(",")})` }}>
      <Camada style={{ translate: `0 ${(1 - p) * dist}px` }}>{children}</Camada>
    </Camada>
  );
};

/** Varredura da esquerda para a direita entre x0 e x1 (faixas, wordmark). */
export const Varre: React.FC<{ em: number; x0?: number; x1?: number; dur?: number; children: React.ReactNode }> = ({
  em,
  x0 = 0,
  x1 = 1920,
  dur = 22,
  children,
}) => {
  const t = useT();
  const p = prog(t, em, dur);
  const x = x0 + (x1 - x0) * p;
  return <Camada style={{ clipPath: `inset(0 ${Math.max(0, 1920 - x)}px 0 0)` }}>{children}</Camada>;
};

/**
 * Contagem: troca o primeiro número do texto pelo valor interpolado, mantendo o formato
 * pt-BR (milhar com ponto, decimais com vírgula) e tudo o que vem antes/depois ("R$ ", "%", "ª").
 */
/** `fixo`: conta sem mudar a quantidade de dígitos (450 vai de 100 a 450), para o número não encolher e abrir vão
 *  ao lado do texto vizinho enquanto conta (os dígitos da Agibank Sans têm largura igual). */
export const contar = (texto: string, p: number, fixo = false) => {
  const m = texto.match(/\d{1,3}(?:\.\d{3})+|\d+(?:,\d+)?/);
  if (!m || p >= 1) return texto;
  const bruto = m[0];
  const milhar = bruto.includes(".");
  const dec = bruto.includes(",") ? bruto.split(",")[1].length : 0;
  const alvo = Number(bruto.replace(/\./g, "").replace(",", "."));
  const piso = fixo ? Math.pow(10, Math.max(0, Math.floor(alvo).toString().length - 1)) : 0;
  const v = piso + (alvo - piso) * p;
  let s = dec ? v.toFixed(dec).replace(".", ",") : String(Math.round(v));
  if (milhar) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return texto.replace(bruto, s);
};

/** Contagem a partir do tempo da cena. */
export const useConta = (texto: string, em: number, dur = 30) => contar(texto, prog(useT(), em, dur, EM_TELA));

/** Deslizamento sem fade (painéis grandes que entram pela borda da tela). */
export const Desliza: React.FC<{ em: number; dx?: number; dy?: number; dur?: number; children: React.ReactNode }> = ({ em, dx = 0, dy = 0, dur = 24, children }) => {
  const t = useT();
  const p = prog(t, em, dur);
  return <Camada style={{ translate: `${(1 - p) * dx}px ${(1 - p) * dy}px` }}>{children}</Camada>;
};
