import React from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import tokens from "../../brand/tokens.json";
import { Logo } from "../brand/Logo";
import { cor, tela } from "../brand/theme";
import { fontFamily } from "../fonts";
import { GraficoNaTela } from "./Graficos";
import { Legendas } from "./Legendas";
import { EdicaoProps } from "./tipos";

/**
 * Estúdio de edição: vídeo bruto já cortado (base.mp4, com áudio) + motion
 * graphics da marca + legendas. Camadas, de baixo para cima:
 *   1. vídeo   2. logo fixo   3. gráficos   4. legendas (SEMPRE por último)
 * Props: projects/<projeto>/edicao/props.json (scripts/edicao/monta_props.py).
 */
export const EdicaoVideo: React.FC<EdicaoProps> = ({ video, palavras, legendas, logo, graficos }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cartelas = graficos
    .filter((g) => g.tipo === "cartela")
    .map((g) => [g.inicio, g.inicio + g.duracao] as [number, number]);
  const emCartela = cartelas.some(([a, b]) => t >= a && t < b);

  if (!video) {
    return (
      <AbsoluteFill style={{ background: cor.azulEscuro, justifyContent: "center", alignItems: "center" }}>
        <div style={{ fontFamily, color: cor.branco, fontSize: 40, textAlign: "center", lineHeight: 1.4 }}>
          EdicaoVideo sem vídeo.
          <br />
          Renderize com --props=projects/&lt;projeto&gt;/edicao/props.json
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ background: cor.azulEscuro }}>
      <OffthreadVideo src={staticFile(video)} />

      {/* logo fixo some durante as cartelas, que trazem o próprio logo */}
      {logo.ativo && !emCartela ? (
        <div style={{ position: "absolute", right: tela.margem, top: tela.margem }}>
          <Logo arquivo="brand/logos/agi-positive.svg" versao={logo.versao} altura={48} />
        </div>
      ) : null}

      {graficos.map((g) => {
        const dur = Math.max(1, Math.round(g.duracao * fps));
        return (
          <Sequence key={g.id} from={Math.round(g.inicio * fps)} durationInFrames={dur} name={`${g.id} ${g.tipo}`} layout="none">
            <GraficoNaTela g={g} total={dur} />
          </Sequence>
        );
      })}

      {legendas.ativo ? (
        <Legendas palavras={palavras} maxPalavras={legendas.maxPalavras} palavraAtiva={legendas.palavraAtiva} ocultar={cartelas} />
      ) : null}
    </AbsoluteFill>
  );
};

export const calculaEdicao: CalculateMetadataFunction<EdicaoProps> = ({ props }) => ({
  durationInFrames: Math.max(1, Math.round(props.duracao * tokens.video.fps)),
});
