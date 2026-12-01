import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Logo } from "../brand/Logo";
import { quebraBoa } from "../brand/quebraDeLinha";
import { raio, tela, tipo } from "../brand/theme";
import { fontFamily } from "../fonts";
import { atrasoStagger, escalaModulo, vida } from "./anima";
import { Grafico, paleta } from "./tipos";

/**
 * Motion graphics sobre o vídeo editado. Todos seguem o Brandbook:
 * fundos sólidos da paleta, texto pela tabela de contraste, cantos 12–17px,
 * Agibank Sans, entrada única de texto (depois estático) e saída em fade.
 */

const M = tela.margem; // safe area (80px)
/** Faixa reservada para as legendas: lower third e cartões laterais ficam acima dela. */
export const TOPO_LEGENDA = 1080 - 200;

const Texto: React.FC<{
  children: string;
  peso: number;
  tamanho: number;
  altura?: number;
  corTexto: string;
  progresso: number;
  distancia?: number;
  style?: React.CSSProperties;
}> = ({ children, peso, tamanho, altura = 1.15, corTexto, progresso, distancia = 16, style }) => (
  <div
    style={{
      fontFamily,
      fontWeight: peso,
      fontSize: tamanho,
      lineHeight: altura,
      color: corTexto,
      opacity: progresso,
      translate: `0 ${(1 - progresso) * distancia}px`,
      ...style,
    }}
  >
    {quebraBoa(children)}
  </div>
);

// ---------------------------------------------------------------- lower third

const LowerThird: React.FC<{ g: Extract<Grafico, { tipo: "lowerThird" }>; total: number }> = ({ g, total }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = paleta(g.fundo ?? "branco");
  const caixa = vida(frame, fps, total);
  return (
    <div
      style={{
        position: "absolute",
        left: M,
        bottom: 1080 - TOPO_LEGENDA + 24,
        maxWidth: 820,
        padding: "24px 36px 26px",
        borderRadius: raio,
        background: p.fundo,
        opacity: caixa,
        scale: escalaModulo(frame),
        transformOrigin: "left bottom",
      }}
    >
      <Texto peso={700} tamanho={tipo.subtitulo.sizePx} corTexto={p.texto} progresso={vida(frame, fps, total, 4)}>
        {g.nome}
      </Texto>
      {g.cargo ? (
        <Texto
          peso={400}
          tamanho={30}
          corTexto={p.apoio}
          progresso={vida(frame, fps, total, 4 + atrasoStagger(1))}
          distancia={10}
          style={{ marginTop: 6 }}
        >
          {g.cargo}
        </Texto>
      ) : null}
    </div>
  );
};

// ------------------------------------------------------------------ destaque

const Destaque: React.FC<{ g: Extract<Grafico, { tipo: "destaque" }>; total: number }> = ({ g, total }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = paleta(g.fundo ?? "azul");
  const lado = g.lado ?? "direita";
  return (
    <div
      style={{
        position: "absolute",
        [lado === "direita" ? "right" : "left"]: M,
        top: 260,
        width: 560,
        padding: "40px 44px 44px",
        borderRadius: raio,
        background: p.fundo,
        opacity: vida(frame, fps, total),
        scale: escalaModulo(frame),
      }}
    >
      <Texto
        peso={800}
        tamanho={tipo.destaqueNumero.sizePx}
        altura={tipo.destaqueNumero.lineHeight}
        corTexto={p.texto}
        progresso={vida(frame, fps, total, 4)}
        distancia={24}
      >
        {g.valor}
      </Texto>
      {g.texto ? (
        <Texto
          peso={400}
          tamanho={tipo.corpo.sizePx}
          altura={tipo.corpo.lineHeight}
          corTexto={p.apoio}
          progresso={vida(frame, fps, total, 4 + atrasoStagger(1))}
          style={{ marginTop: 16 }}
        >
          {g.texto}
        </Texto>
      ) : null}
    </div>
  );
};

// ------------------------------------------------------------------- tópicos

const Topicos: React.FC<{ g: Extract<Grafico, { tipo: "topicos" }>; total: number }> = ({ g, total }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = paleta(g.fundo ?? "branco");
  const lado = g.lado ?? "direita";
  const base = g.titulo ? 1 : 0;
  return (
    <div
      style={{
        position: "absolute",
        [lado === "direita" ? "right" : "left"]: M,
        top: 200,
        width: 640,
        padding: "40px 44px 44px",
        borderRadius: raio,
        background: p.fundo,
        opacity: vida(frame, fps, total),
        scale: escalaModulo(frame),
      }}
    >
      {g.titulo ? (
        <Texto peso={700} tamanho={tipo.subtitulo.sizePx} corTexto={p.texto} progresso={vida(frame, fps, total, 4)}>
          {g.titulo}
        </Texto>
      ) : null}
      {g.itens.map((it, i) => {
        // item ancorado na fala entra quando é dito; senão, um por vez a cada 0,6s
        // (nunca revelar dois elementos independentes ao mesmo tempo)
        const atraso = it.inicio !== null ? Math.round(it.inicio * fps) : 8 + (base + i) * Math.round(0.6 * fps);
        const pr = vida(frame, fps, total, atraso);
        return (
          // sem marcador: o Brandbook não tem bullet e cantos < 12px são proibidos
          <Texto
            key={i}
            peso={400}
            tamanho={tipo.corpo.sizePx}
            altura={tipo.corpo.lineHeight}
            corTexto={p.texto}
            progresso={pr}
            style={{ marginTop: i === 0 && !g.titulo ? 0 : 22 }}
          >
            {it.texto}
          </Texto>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------- cartela

const Cartela: React.FC<{ g: Extract<Grafico, { tipo: "cartela" }>; total: number }> = ({ g, total }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = paleta(g.fundo ?? "azul");
  return (
    <AbsoluteFill style={{ background: p.fundo, opacity: vida(frame, fps, total) }}>
      <div style={{ position: "absolute", left: tela.colunaX, right: tela.colunaX, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <Texto
          peso={800}
          tamanho={tipo.titulo.sizePx}
          altura={tipo.titulo.lineHeight}
          corTexto={p.texto}
          progresso={vida(frame, fps, total, 6)}
          distancia={28}
          style={{ maxWidth: 1400 }}
        >
          {g.titulo}
        </Texto>
        {g.subtitulo ? (
          <Texto
            peso={500}
            tamanho={tipo.subtitulo.sizePx}
            altura={tipo.subtitulo.lineHeight}
            corTexto={p.apoio}
            progresso={vida(frame, fps, total, 6 + atrasoStagger(1))}
            style={{ marginTop: 28, maxWidth: 1300 }}
          >
            {g.subtitulo}
          </Texto>
        ) : null}
      </div>
      <div style={{ position: "absolute", right: M, bottom: M, opacity: vida(frame, fps, total, 10) }}>
        <Logo arquivo="brand/logos/agi-positive.svg" versao={p.logo} altura={56} />
      </div>
    </AbsoluteFill>
  );
};

export const GraficoNaTela: React.FC<{ g: Grafico; total: number }> = ({ g, total }) => {
  switch (g.tipo) {
    case "lowerThird":
      return <LowerThird g={g} total={total} />;
    case "destaque":
      return <Destaque g={g} total={total} />;
    case "topicos":
      return <Topicos g={g} total={total} />;
    case "cartela":
      return <Cartela g={g} total={total} />;
    default:
      return null;
  }
};
