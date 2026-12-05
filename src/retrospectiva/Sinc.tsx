import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from "remotion";
import tokens from "../../brand/tokens.json";
import { GCF, GCS } from "./Familias";
import { RetAberturaAgi, RetAssinaturaAgibank } from "./LogoAnimado";
import { CENAS_M, MASCARAS } from "./Motion";

/*
 * Retrospectiva 2026 · SINC com a montagem do Premiere (VS02, 2026-12-05).
 * A montagem fica por baixo (com o áudio) e cada motion entra no tempo da fala que ele ilustra,
 * pela transcrição da própria montagem (palavra a palavra). Tempos em segundos da montagem.
 *   tipo "cheia": a tela de motion cobre a imagem (dado em OFF, transição);
 *   tipo "alpha": máscara com os painéis vazados (a imagem da montagem aparece nos painéis);
 *   tipo "gc":    só o GC por cima da fala.
 */

export const MONTAGEM = { src: "projects/retrospectiva-2026/montagem/MONTAGEM_VS02.mp4", frames: 5885 };
const FPS = tokens.video.fps;
export const quadro = (s: number) => Math.round(s * FPS);

export type Entrada = { cena: string; de: number; ate: number; tipo: "cheia" | "alpha" | "gc"; fala: string };

export const TIMELINE: Entrada[] = [
  { cena: "00", de: 0, ate: 3.71, tipo: "cheia", fala: "(abertura agi, antes do b-roll)" },
  { cena: "GC Marina", de: 19.56, ate: 24.0, tipo: "gc", fala: "Por isso, o nosso propósito é claro." },
  { cena: "GC Grazi", de: 27.96, ate: 32.0, tipo: "gc", fala: "Em 2026, seguimos firmes nessa luta," },
  { cena: "05", de: 47.17, ate: 51.63, tipo: "cheia", fala: "(só trilha)" },
  { cena: "07", de: 58.06, ate: 60.04, tipo: "cheia", fala: "Está no cafezinho, está no bolo" },
  { cena: "08", de: 60.04, ate: 61.78, tipo: "cheia", fala: "e está nas pessoas que conhecem" },
  { cena: "09", de: 61.78, ate: 63.32, tipo: "cheia", fala: "o nosso cliente pelo nome." },
  { cena: "11", de: 69.52, ate: 70.94, tipo: "cheia", fala: "alcançando resultados" },
  { cena: "12", de: 70.94, ate: 73.44, tipo: "cheia", fala: "e marcos históricos." },
  { cena: "14", de: 73.44, ate: 76.74, tipo: "alpha", fala: "Chegando a milhares de casas em todo o país." },
  { cena: "15", de: 76.74, ate: 79.66, tipo: "cheia", fala: "Fortalecendo a nossa forma de agilizar," },
  { cena: "16", de: 79.66, ate: 81.46, tipo: "cheia", fala: "acolher e atender cada um." },
  { cena: "17", de: 81.46, ate: 85.28, tipo: "cheia", fala: "Afinal, o cliente é o nosso principal ativo." },
  { cena: "18", de: 85.28, ate: 91.51, tipo: "cheia", fala: "E o resultado de tudo isso justifica novos investimentos para crescermos juntos." },
  { cena: "21", de: 99.7, ate: 102.92, tipo: "cheia", fala: "Pessoas que sabem a importância da nossa luta" },
  { cena: "22", de: 102.92, ate: 105.6, tipo: "cheia", fala: "e que se permitem superar desafios" },
  { cena: "23", de: 105.6, ate: 107.16, tipo: "cheia", fala: "para crescer na jornada" },
  { cena: "24", de: 107.16, ate: 112.45, tipo: "cheia", fala: "ao lado dos nossos clientes. Sempre alinhando os seus objetivos aos da empresa." },
  { cena: "25", de: 112.7, ate: 115.08, tipo: "cheia", fala: "Porque aqui a fórmula é simples." },
  { cena: "26", de: 115.08, ate: 118.16, tipo: "cheia", fala: "Se você cresce, o Agibank cresce com você." },
  { cena: "27", de: 118.16, ate: 121.4, tipo: "alpha", fala: "(só trilha)" },
  { cena: "28", de: 121.4, ate: 124.29, tipo: "cheia", fala: "(só trilha)" },
  { cena: "34", de: 135.88, ate: 141.52, tipo: "cheia", fala: "Que se conquista. Evolui. E fica marcado ao redor do mundo." },
  { cena: "35", de: 141.52, ate: 143.6, tipo: "cheia", fala: "(só trilha)" },
  { cena: "37", de: 149.3, ate: 151.18, tipo: "cheia", fala: "De agilizar jornadas." },
  { cena: "38", de: 151.18, ate: 152.64, tipo: "cheia", fala: "De melhorar experiências." },
  { cena: "39", de: 152.64, ate: 155.24, tipo: "cheia", fala: "E de ganhar tempo para o que realmente importa." },
  { cena: "40", de: 155.24, ate: 159.41, tipo: "cheia", fala: "(só trilha)" },
  { cena: "46", de: 179.94, ate: 182.24, tipo: "cheia", fala: "pelos principais investidores do mundo." },
  { cena: "47", de: 182.24, ate: 188.86, tipo: "cheia", fala: "Além da comprovação da solidez da nossa governança. Tudo isso confirmou que estamos no caminho certo." },
  { cena: "50", de: 211.63, ate: 215.88, tipo: "alpha", fala: "Pode vir 2027! Estamos prontos!" },
  { cena: "51", de: 215.88, ate: 215.88 + 128 / FPS, tipo: "cheia", fala: "(fim da trilha)" },
];

const Cena: React.FC<{ e: Entrada }> = ({ e }) => {
  if (e.tipo === "gc") {
    const g = e.cena.includes("Grazi") ? GCS.grazi : GCS.marina;
    return <GCF {...g} em={4} />;
  }
  if (e.cena === "00") return <RetAberturaAgi />;
  if (e.cena === "51") return <RetAssinaturaAgibank />;
  if (e.tipo === "alpha") {
    const M = MASCARAS.find((m) => m.id === e.cena)!.C;
    return <M modo="alpha" />;
  }
  const C = CENAS_M.find((c) => c.id === e.cena)?.C;
  return C ? <C /> : null;
};

export const SINC_FRAMES = MONTAGEM.frames;

export const RetSincVS02: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <OffthreadVideo src={staticFile(MONTAGEM.src)} />
    {TIMELINE.map((e) => (
      <Sequence key={e.cena} from={quadro(e.de)} durationInFrames={Math.max(1, quadro(e.ate) - quadro(e.de))} name={e.cena}>
        <Cena e={e} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
