import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { cor, raio, tela } from "../brand/theme";
import { fontFamily } from "../fonts";
import { Palavra } from "./tipos";

/**
 * Legendas queimadas no vídeo, sempre na ÚLTIMA camada (regra 1 do video-use:
 * nada pode cobrir a legenda). Agrupamento do HyperFrames para tom corporativo:
 * 3–6 palavras, quebra em pontuação e pausas, um grupo visível por vez.
 * Visual: caixa sólida azul escuro (sem transparência, Brandbook) com texto
 * branco; palavra falada opcional em verde claro (par aprovado sobre azul escuro).
 */

const CURTAS = new Set(
  "o a os as um uma uns umas de do da dos das no na nos nas em ao aos à às e ou com sem para pra por pelo pela pelos pelas que se nem mas é".split(
    " ",
  ),
);
const limpa = (t: string) => t.toLowerCase().replace(/[.,;:!?…"“”()]/g, "");

export type Grupo = { palavras: Palavra[]; inicio: number; fim: number };

export const agrupa = (palavras: Palavra[], max: number): Grupo[] => {
  const grupos: Palavra[][] = [];
  let atual: Palavra[] = [];
  palavras.forEach((p, i) => {
    atual.push(p);
    const prox = palavras[i + 1];
    const pausa = prox ? prox.start - p.end : 99;
    const fimFrase = /[.!?…]$/.test(p.text);
    const virgula = /[,;:]$/.test(p.text) && atual.length >= 3;
    const cheio = atual.length >= max && !CURTAS.has(limpa(p.text));
    if (!prox || fimFrase || virgula || pausa >= 0.35 || cheio || atual.length >= max + 2) {
      grupos.push(atual);
      atual = [];
    }
  });
  return grupos.map((g, i) => {
    const prox = grupos[i + 1];
    const ultimo = g[g.length - 1].end;
    // segura até 0,6s depois da última palavra, sem invadir o grupo seguinte
    const fim = prox ? Math.min(prox[0].start, ultimo + 0.6) : ultimo + 0.6;
    return { palavras: g, inicio: g[0].start, fim };
  });
};

export const Legendas: React.FC<{
  palavras: Palavra[];
  maxPalavras: number;
  palavraAtiva: boolean;
  /** janelas [início, fim) em que não há legenda (ex.: cartela de tela cheia) */
  ocultar: [number, number][];
}> = ({ palavras, maxPalavras, palavraAtiva, ocultar }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const grupos = React.useMemo(() => agrupa(palavras, maxPalavras), [palavras, maxPalavras]);
  if (ocultar.some(([a, b]) => t >= a && t < b)) return null;
  const g = grupos.find((x) => t >= x.inicio && t < x.fim);
  if (!g) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: tela.margem,
        right: tela.margem,
        bottom: 72,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          maxWidth: 1400,
          padding: "12px 28px 14px",
          borderRadius: raio,
          background: cor.azulEscuro,
          fontFamily,
          fontWeight: 600,
          fontSize: 44,
          lineHeight: 1.25,
          color: cor.branco,
          textAlign: "center",
        }}
      >
        {g.palavras.map((p, i) => {
          const ativa = palavraAtiva && t >= p.start && t < p.end + 0.05;
          const prox = g.palavras[i + 1];
          // mesma regra do quebraBoa: palavra curta gruda na seguinte; anti-viúva
          const gruda = prox && (CURTAS.has(limpa(p.text)) || (i === g.palavras.length - 2 && g.palavras.length >= 3));
          return (
            <React.Fragment key={i}>
              <span style={{ color: ativa ? cor.verdeClaro : cor.branco }}>{p.text}</span>
              {prox ? (gruda ? " " : " ") : null}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
