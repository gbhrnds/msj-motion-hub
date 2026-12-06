import React from "react";
import { AbsoluteFill, Easing, Freeze, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { roundedPolygon } from "../brand/roundedPolygon";
import { cor } from "../brand/theme";
import { GCF, GCS, SemMosca } from "./Familias";
import { ret } from "./Hibrida";
import { LogoLetras } from "./LogoLetras";
import { CENAS_M } from "./Motion";
import { R05, R19, R28 } from "./Revisao";
import { TelaFigmaAnimada } from "./TelaFigma";
import { LAYOUTS_FIGMA } from "./figma";

/*
 * Retrospectiva 2026 · SINC com a montagem quase fechada (VS03, 2026-12-05).
 * Os trechos pretos da montagem são os espaços do motion; cada bloco entra e sai como no "Welcome to Nu":
 *   ENTRADA em janela: a fala encolhe para a janela (cantos 30 px) no cinza claro, segura ~1 s e o lettering
 *   sobe de baixo empurrando a janela para fora pelo topo (um único movimento vertical, sem crossfade).
 *   ENTRADA cheia (transições 05, 28): as faixas cobrem a imagem direto.
 *   ENTRE telas do mesmo bloco: a próxima empurra a anterior para cima.
 *   SAÍDA: a última tela sobe e sai, a janela entra por baixo com a fala, para no centro e cresce até a tela cheia.
 * Para o .mov com alfa, o vídeo dentro da janela é a própria montagem (por isso o encolhimento é real);
 * fora dos blocos a camada é transparente.
 */

export const MONTAGEM3 = { src: "projects/retrospectiva-2026/montagem/MONTAGEM_VS03.mp4", frames: 6695 };
const FPS = 24000 / 1001;
const q = (s: number) => Math.round(s * FPS);

const pousa = Easing.bezier(0.16, 1, 0.3, 1);
const empurra = Easing.bezier(0.7, 0, 0.2, 1); // antecipação curta + pouso
const morfa = Easing.bezier(0.76, 0, 0.24, 1);
const tw = (f: number, a: number, d: number, e = pousa) =>
  interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/* ------------------------------------------------------------------ timeline */

export type Tela = { id: string; de: number; ate: number; fala: string };
export type Bloco = { nome: string; entrada: "janela" | "cheia"; saida: "janela" | "corte"; telas: Tela[]; ate: number };

export const BLOCOS: Bloco[] = [
  { nome: "Transição lojas", entrada: "cheia", saida: "janela", ate: 51.63, telas: [{ id: "05", de: 46.84, ate: 51.63, fala: "(só trilha)" }] },
  {
    nome: "Cafezinho",
    entrada: "janela",
    saida: "janela",
    ate: 66.73,
    telas: [
      { id: "07", de: 58.0, ate: 62.35, fala: "Está no cafezinho, está no bolo" },
      { id: "08", de: 62.35, ate: 66.73, fala: "e está nas pessoas que conhecem o nosso cliente pelo nome. (+ trilha)" },
    ],
  },
  {
    nome: "Resultados",
    entrada: "janela",
    saida: "janela",
    ate: 109.9,
    telas: [
      { id: "11", de: 76.79, ate: 81.82, fala: "(trilha, depois de “alcançando resultados e marcos históricos”)" },
      { id: "12", de: 81.82, ate: 85.16, fala: "Chegando a milhares de casas em todo o país." },
      { id: "15", de: 85.16, ate: 88.4, fala: "Fortalecendo a nossa forma de agilizar," },
      { id: "16", de: 88.4, ate: 91.2, fala: "acolher e atender cada um." },
      { id: "17", de: 91.2, ate: 95.0, fala: "Afinal, o cliente é o nosso principal ativo." },
      { id: "18", de: 95.0, ate: 100.8, fala: "E o resultado de tudo isso justifica novos investimentos para crescermos juntos." },
      { id: "13", de: 100.8, ate: 105.3, fala: "(trilha)" },
      { id: "19", de: 105.3, ate: 109.9, fala: "(trilha)" },
    ],
  },
  {
    nome: "Pessoas",
    entrada: "janela",
    saida: "janela",
    ate: 136.55,
    telas: [
      { id: "21", de: 118.2, ate: 121.4, fala: "Pessoas que sabem a importância da nossa luta" },
      { id: "22", de: 121.4, ate: 124.4, fala: "e que se permitem superar desafios" },
      { id: "23", de: 124.4, ate: 127.3, fala: "para crescer na jornada ao lado dos nossos clientes." },
      { id: "24", de: 127.3, ate: 130.9, fala: "Sempre alinhando os seus objetivos aos da empresa." },
      { id: "25", de: 130.9, ate: 133.7, fala: "Porque aqui a fórmula é simples." },
      { id: "26", de: 133.7, ate: 136.55, fala: "Você cresce, o Agibank cresce com você." },
    ],
  },
  { nome: "Mapa-múndi", entrada: "cheia", saida: "janela", ate: 146.94, telas: [{ id: "28", de: 142.4, ate: 146.94, fala: "(só trilha)" }] },
  {
    nome: "Números do negócio",
    entrada: "janela",
    saida: "janela",
    ate: 173.34,
    telas: [
      { id: "30", de: 152.86, ate: 159.69, fala: "(trilha, depois de “responsabilidade com os nossos resultados”)" },
      { id: "31", de: 159.69, ate: 166.52, fala: "(trilha)" },
      { id: "32", de: 166.52, ate: 173.34, fala: "(trilha)" },
    ],
  },
  { nome: "Recortes", entrada: "janela", saida: "corte", ate: 183.25, telas: [{ id: "34", de: 178.4, ate: 183.25, fala: "que se conquista, evolui e fica marcado ao redor do mundo." }] },
  {
    nome: "IA",
    entrada: "janela",
    saida: "janela",
    ate: 209.46,
    telas: [
      { id: "37", de: 194.7, ate: 199.62, fala: "de agilizar as jornadas," },
      { id: "38", de: 199.62, ate: 204.54, fala: "de melhorar experiências" },
      { id: "39", de: 204.54, ate: 209.46, fala: "e de ganhar tempo para o que realmente importa. (+ trilha)" },
    ],
  },
  { nome: "AgêncIA", entrada: "janela", saida: "janela", ate: 219.97, telas: [{ id: "40", de: 214.84, ate: 219.97, fala: "(trilha)" }] },
  {
    nome: "Mídia",
    entrada: "janela",
    saida: "janela",
    ate: 245.75,
    telas: [
      { id: "46", de: 232.36, ate: 239.2, fala: "pelos principais investidores do mundo. (+ trilha)" },
      { id: "47", de: 239.2, ate: 245.75, fala: "Além da comprovação da solidez da nossa governança. Tudo isso confirmou que estamos no caminho certo." },
    ],
  },
];

export const GCS_VS03 = [
  { quem: "marina" as const, de: 19.56, ate: 24.0 },
  { quem: "grazi" as const, de: 27.94, ate: 32.0 },
];
const ABERTURA_FIM = 3.71;
const ASSINATURA_DE = 269.14;

/* --------------------------------------------------------------- componentes */

const CHEIAS: Record<string, React.FC> = { "05": R05, "19": R19, "28": R28 };
const ehCheia = (id: string) => id in CHEIAS;

const ehFigma = (id: string) => Boolean(LAYOUTS_FIGMA[id]);

const ConteudoTela: React.FC<{ id: string; dur: number; saiEm?: number }> = ({ id, dur, saiEm }) => {
  if (ehFigma(id)) return <TelaFigmaAnimada id={id} inicio={4} dur={dur} saiEm={saiEm} semFundo />;
  if (CHEIAS[id]) {
    const C = CHEIAS[id];
    return <C />;
  }
  const C = CENAS_M.find((c) => c.id === id)?.C;
  return C ? <C /> : null;
};

/** Motion blur vertical de uma camada HTML (filtro SVG inline), proporcional à velocidade em px/quadro. */
const BlurY: React.FC<{ v: number; id: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ v, id, children, style }) => {
  const s = Math.min(Math.abs(v) * 0.35, 60);
  return (
    <div style={{ position: "absolute", inset: 0, filter: s > 0.8 ? `url(#${id})` : undefined, ...style }}>
      {s > 0.8 ? (
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <filter id={id} x="0" y="-20%" width="100%" height="140%">
            <feGaussianBlur stdDeviation={`0 ${s.toFixed(1)}`} />
          </filter>
        </svg>
      ) : null}
      {children}
    </div>
  );
};

/** Janela com a montagem dentro, no tempo real dela (o vídeo encolhe de verdade).
 *  `desde` = quadro da montagem em que a Sequence que contém a janela começa; `congela`: segura esse quadro local. */
const JanelaVideo: React.FC<{ x: number; y: number; w: number; h: number; r: number; desde: number; congela?: number }> = ({ x, y, w, h, r, desde, congela }) => {
  const video = <OffthreadVideo src={staticFile(MONTAGEM3.src)} startFrom={desde} muted style={{ width: 1920, height: 1080 }} />;
  const esc = Math.max(w / 1920, h / 1080);
  return (
    <AbsoluteFill style={{ clipPath: `path('${roundedPolygon(ret(x, y, w, h), r)}')` }}>
      {/* o vídeo preenche a janela (recorte central, como no Nubank): escala "cover" sobre o retângulo atual */}
      <div style={{ position: "absolute", left: x + (w - 1920 * esc) / 2, top: y + (h - 1080 * esc) / 2, width: 1920, height: 1080, transform: `scale(${esc})`, transformOrigin: "0 0" }}>
        {congela !== undefined ? <Freeze frame={congela}>{video}</Freeze> : video}
      </div>
    </AbsoluteFill>
  );
};

/** Janela da rodada 3: a fala sai de 16:9 e vira um quadrado (canto de módulo grande). */
const J = { x: 640, y: 220, w: 640, h: 640, r: 30 };
const ENCOLHE = 14;
const SEGURA = 14;
const EMPURRA = 12;
const CRESCE = 16;

/** Fala → janela → empurrada pelo lettering. Sequence começa em (inicio do bloco − ENCOLHE − SEGURA − EMPURRA). */
const EntradaJanela: React.FC<{ desde: number }> = ({ desde }) => {
  const f = useCurrentFrame();
  const e = tw(f, 0, ENCOLHE, morfa);
  const p = tw(f, ENCOLHE + SEGURA, EMPURRA, empurra);
  const pAntes = tw(f - 1, ENCOLHE + SEGURA, EMPURRA, empurra);
  const sobe = -(J.y + J.h + 40);
  const w = mix(1920, J.w, e);
  const h = mix(1080, J.h, e);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }} />
      <BlurY v={(p - pAntes) * sobe} id={`bj-${desde}`}>
        <JanelaVideo x={mix(0, J.x, e)} y={mix(0, J.y, e) + p * sobe} w={w} h={h} r={mix(0, J.r, e)} desde={desde} />
      </BlurY>
    </AbsoluteFill>
  );
};

/** Lettering sai → janela entra por baixo, para no centro e cresce até a tela cheia (no tempo real da montagem). */
const SaidaJanela: React.FC<{ desde: number }> = ({ desde }) => {
  const f = useCurrentFrame();
  const p = tw(f, 0, EMPURRA, empurra);
  const pAntes = tw(f - 1, 0, EMPURRA, empurra);
  const c = tw(f, EMPURRA + 2, CRESCE, morfa);
  const dy = (1 - p) * (1080 - J.y);
  return (
    <AbsoluteFill>
      {c < 1 ? <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }} /> : null}
      <BlurY v={(p - pAntes) * (1080 - J.y)} id={`bs-${desde}`}>
        <JanelaVideo x={mix(J.x, 0, c)} y={mix(J.y, 0, c) + dy} w={mix(J.w, 1920, c)} h={mix(J.h, 1080, c)} r={mix(J.r, 0, c)} desde={desde} />
      </BlurY>
    </AbsoluteFill>
  );
};

/** Uma tela dentro do bloco: entra empurrando (de baixo) e sai empurrada (para cima). */
const CamadaTela: React.FC<{ t: Tela; entra: "empurra" | "fixa"; sai: "empurra" | "fica" | "itens"; dur: number; saiEm?: number }> = ({ t, entra, sai, dur, saiEm }) => {
  const f = useCurrentFrame();
  const yEm = (g: number) => (entra === "empurra" ? (1 - tw(g, 0, EMPURRA, empurra)) * 1080 : 0);
  const ySai = (g: number) => (sai === "empurra" ? -tw(g, dur - EMPURRA / 2, EMPURRA, empurra) * 1080 : 0);
  const y = yEm(f) + ySai(f);
  const v = y - (yEm(f - 1) + ySai(f - 1));
  return (
    <BlurY v={v} id={`bt-${t.id}`} style={{ transform: `translateY(${y}px)` }}>
      <ConteudoTela id={t.id} dur={dur} saiEm={sai === "itens" ? saiEm : undefined} />
    </BlurY>
  );
};

const BlocoSinc: React.FC<{ b: Bloco }> = ({ b }) => {
  const ini = q(b.telas[0].de);
  const fim = q(b.ate);
  const pre = b.entrada === "janela" ? ENCOLHE + SEGURA + EMPURRA : 0;
  return (
    <>
      {b.entrada === "janela" ? (
        <Sequence from={ini - pre} durationInFrames={pre + 2} name={`${b.nome} · janela entra`}>
          <EntradaJanela desde={ini - pre} />
        </Sequence>
      ) : null}
      {/* fundo cinza único do bloco: as telas de lettering são transparentes, então a seguinte sobe por baixo da que sai */}
      {b.entrada === "janela" ? (
        <Sequence from={ini - EMPURRA} durationInFrames={fim - ini + EMPURRA + 2} name={`${b.nome} · fundo`}>
          <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }} />
        </Sequence>
      ) : null}
      {b.telas.map((t, k) => {
        const ant = b.telas[k - 1];
        const prox = b.telas[k + 1];
        const proxCheia = prox ? ehCheia(prox.id) : false;
        // troca entre letterings: a anterior sai item a item e a próxima já sobe (sem corte seco)
        const continua = k > 0 && ehFigma(t.id) && ehFigma(ant.id);
        const a = q(t.de) - (k === 0 && b.entrada === "janela" ? EMPURRA : k === 0 ? 0 : continua ? 6 : EMPURRA / 2);
        const fimTela = prox ? q(prox.de) : fim;
        const itens = ehFigma(t.id) && !proxCheia && (!prox || ehFigma(prox.id)) && b.entrada === "janela";
        const saiEm = fimTela - 8 - a;
        const z = itens ? fimTela + 34 : prox ? q(prox.de) + (proxCheia ? 22 : EMPURRA / 2) : fim + (b.saida === "janela" ? EMPURRA : 0);
        const entra = k === 0 ? (b.entrada === "janela" ? "empurra" : "fixa") : ehCheia(t.id) || continua ? "fixa" : "empurra";
        const sai = itens ? "itens" : prox ? (proxCheia ? "fica" : "empurra") : "empurra";
        return (
          <Sequence key={t.id} from={a} durationInFrames={z - a} name={`${t.id}`}>
            <CamadaTela t={t} entra={entra} sai={sai} dur={z - a} saiEm={saiEm} />
          </Sequence>
        );
      })}
      {b.saida === "janela" ? (
        <Sequence from={fim} durationInFrames={EMPURRA + 2 + CRESCE} name={`${b.nome} · janela volta`}>
          <SaidaJanela desde={fim} />
        </Sequence>
      ) : null}
    </>
  );
};

/** Abertura: agi letra por letra, pingo com bounce; a janela com a montagem sobe empurrando o logo e cresce. */
const AberturaVS03: React.FC = () => {
  const f = useCurrentFrame();
  const fimPreto = q(ABERTURA_FIM);
  const sobeEm = fimPreto - EMPURRA;
  const p = tw(f, sobeEm, EMPURRA, empurra);
  const c = tw(f, fimPreto + 6, CRESCE, morfa);
  const logoY = -p * 700;
  const dy = (1 - p) * (1080 - J.y);
  return (
    <AbsoluteFill>
      {c < 1 ? <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }} /> : null}
      {p < 1 ? (
        <BlurY v={-(p - tw(f - 1, sobeEm, EMPURRA, empurra)) * 700} id="ab-logo" style={{ transform: `translateY(${logoY}px)` }}>
          <LogoLetras em={6} altura={200} cx={960} cy={540} passo={4} />
        </BlurY>
      ) : null}
      {f >= sobeEm ? (
        <JanelaVideo
          x={mix(J.x, 0, c)}
          y={mix(J.y, 0, c) + dy}
          w={mix(J.w, 1920, c)}
          h={mix(J.h, 1080, c)}
          r={mix(J.r, 0, c)}
          desde={0}
          congela={f < fimPreto ? fimPreto : undefined}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/** Assinatura: a tela dividida encolhe para a janela, o Agibank sobe letra por letra e empurra a janela; pingo com bounce. */
const AssinaturaVS03: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pre = ENCOLHE + SEGURA + EMPURRA;
  const p = tw(f, pre - EMPURRA, EMPURRA, empurra);
  return (
    <AbsoluteFill>
      {f < pre + 2 ? <EntradaJanela desde={q(ASSINATURA_DE) - pre} /> : <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }} />}
      {f >= pre - EMPURRA && f < dur ? (
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - p) * 1080}px)` }}>
          <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }} />
          <Sequence from={pre - EMPURRA}>
            <LogoLetras em={8} altura={190} cx={960} cy={540} bank passo={3} />
          </Sequence>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ camadas */

/** Só o motion (fundo transparente): é esta camada que vira o .mov com alfa. */
export const MotionVS03: React.FC = () => {
  const preAss = ENCOLHE + SEGURA + EMPURRA;
  const durAss = MONTAGEM3.frames - (q(ASSINATURA_DE) - preAss);
  return (
    <SemMosca.Provider value>
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={q(ABERTURA_FIM) + 6 + CRESCE + 1} name="Abertura agi">
        <AberturaVS03 />
      </Sequence>
      {GCS_VS03.map((g) => (
        <Sequence key={g.quem} from={q(g.de)} durationInFrames={q(g.ate) - q(g.de)} name={`GC ${g.quem}`}>
          <GCF {...GCS[g.quem]} em={4} />
        </Sequence>
      ))}
      {BLOCOS.map((b) => (
        <BlocoSinc key={b.nome} b={b} />
      ))}
      <Sequence from={q(ASSINATURA_DE) - preAss} durationInFrames={durAss} name="Assinatura Agibank">
        <AssinaturaVS03 dur={durAss} />
      </Sequence>
    </AbsoluteFill>
    </SemMosca.Provider>
  );
};

/** Prévia: a montagem (com áudio) por baixo do motion. */
export const SincVS03: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <OffthreadVideo src={staticFile(MONTAGEM3.src)} />
    <MotionVS03 />
  </AbsoluteFill>
);
