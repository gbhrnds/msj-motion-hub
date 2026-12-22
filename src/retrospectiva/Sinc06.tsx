import React from "react";
import { AbsoluteFill, Easing, Freeze, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { roundedPolygon } from "../brand/roundedPolygon";
import { cor } from "../brand/theme";
import { GCF, GCS, SemMosca } from "./Familias";
import { ret } from "./Hibrida";
import { LogoLetras } from "./LogoLetras";
import { CENAS_M } from "./Motion";
import { R05L } from "./Revisao";
import { Camera, FOCO_BRASIL, Ilustra19Acende, Ilustra28 } from "./Motion";
import { Acelera } from "./Movimento";
import { MosaicoMidia } from "./Mosaico";
import { RajadaAnimada } from "./rajadas-ajustadas/Animada";
import { Colagem, JANELAS_14, JANELAS_27, PAN_14 } from "./Colagem";
import { TelaFigmaAnimada } from "./TelaFigma";
import { LAYOUTS_FIGMA } from "./figma";

/*
 * Retrospectiva 2026 · SINC com a montagem de 4:25 (VS06, 2026-12-09; o arquivo veio como MONTAGEM_VS04).
 * Mesma gramática da VS03/VS05 (abaixo); o que muda é a timeline e as telas: as métricas seguidas viraram
 * as telas em faixas R1–R8 (layout ajustado pelo time) e 46 + 47 viraram o mosaico de mídia.
 * Os trechos pretos da montagem são os espaços do motion; cada bloco entra e sai como no "Welcome to Nu":
 *   ENTRADA em janela: a fala encolhe para a janela (cantos 30 px) no cinza claro, segura ~1 s e o lettering
 *   sobe de baixo empurrando a janela para fora pelo topo (um único movimento vertical, sem crossfade).
 *   ENTRADA cheia (transições 05, 28): as faixas cobrem a imagem direto.
 *   ENTRE telas do mesmo bloco: a próxima empurra a anterior para cima.
 *   SAÍDA: a última tela sobe e sai, a janela entra por baixo com a fala, para no centro e cresce até a tela cheia.
 * Para o .mov com alfa, o vídeo dentro da janela é a própria montagem (por isso o encolhimento é real);
 * fora dos blocos a camada é transparente.
 */

export const MONTAGEM6 = { src: "projects/retrospectiva-2026/montagem/MONTAGEM_VS06_RETROSPECTIVA_2026.mp4", frames: 6388 };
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
/** `preto`: trecho sem imagem do export. `janela`: quando a fala termina e a imagem começa a encolher (s).
 *  `volta`: quando a imagem começa a voltar, para estar cheia no início da fala seguinte (s). */
export type Bloco = { nome: string; entrada: "janela" | "cheia"; saida: "janela" | "corte"; telas: Tela[]; ate: number; preto: [number, number]; janela?: number; volta?: number };

/** Tempos da VS06 (pretos medidos no export, falas da transcrição palavra a palavra). A janela começa 1,5 s antes do
 *  preto, para o empurrão cair no primeiro quadro sem imagem. Nos blocos longos as telas dividem o preto em espaços
 *  de 7 s (transições 4 s), na ordem do plano; a sobra do preto vai para a primeira e a última tela. */
const J0 = (preto: number) => Math.round((preto - 1.5) * 1000) / 1000;
export const BLOCOS: Bloco[] = [
  { nome: "Transição lojas", entrada: "janela", saida: "janela", ate: 49.758, preto: [47.589, 49.758], janela: 46.1, telas: [{ id: "05", de: 47.589, ate: 49.758, fala: "(trilha)" }] },
  { nome: "Cliente", entrada: "janela", saida: "janela", ate: 61.979, preto: [57.182, 61.979], janela: J0(57.182), telas: [{ id: "R1", de: 57.182, ate: 61.979, fala: "Está no cafezinho, está no bolo, e está nas pessoas que conhecem o nosso cliente pelo nome." }] },
  { nome: "Resultados", entrada: "janela", saida: "janela", ate: 108.65, preto: [68.026, 108.65], janela: J0(68.026), telas: [
    { id: "R2", de: 68.026, ate: 75.83, fala: "alcançando resultados e marcos históricos. (trilha)" },
    { id: "14", de: 75.83, ate: 82.83, fala: "(trilha)" },
    { id: "15", de: 82.83, ate: 89.83, fala: "Chegando a milhares de casas em todo o país, fortalecendo a nossa forma de agilizar," },
    { id: "16", de: 89.83, ate: 96.83, fala: "acolher e atender cada um. Afinal, o cliente é o nosso principal ativo," },
    { id: "R3", de: 96.83, ate: 103.83, fala: "e o resultado de tudo isso justifica novos investimentos para crescermos juntos." },
    { id: "19", de: 103.83, ate: 108.65, fala: "(trilha)" },
  ] },
  { nome: "Pessoas", entrada: "janela", saida: "janela", ate: 143.685, preto: [118.118, 143.685], janela: J0(118.118), telas: [
    { id: "R4", de: 118.118, ate: 125.12, fala: "Pessoas que sabem a importância da nossa luta e que se permitem superar desafios para crescer na jornada" },
    { id: "R5", de: 125.12, ate: 132.69, fala: "ao lado dos nossos clientes, sempre alinhando os seus objetivos aos da empresa. Porque aqui, a fórmula é simples," },
    { id: "27", de: 132.69, ate: 139.69, fala: "se você cresce, o Agibank cresce por você. (trilha)" },
    { id: "28", de: 139.69, ate: 143.685, fala: "(trilha)" },
  ] },
  { nome: "Números do negócio", entrada: "janela", saida: "janela", ate: 163.705, preto: [151.943, 163.705], janela: J0(151.943), telas: [{ id: "R6", de: 151.943, ate: 163.705, fala: "(trilha)" }] },
  { nome: "Recortes", entrada: "janela", saida: "janela", ate: 180.847, preto: [174.174, 180.847], janela: J0(174.174), telas: [{ id: "34", de: 174.174, ate: 180.847, fala: "(trilha, logo depois de “evolui e fica marcado ao redor do mundo”)" }] },
  { nome: "IA", entrada: "janela", saida: "janela", ate: 198.99, preto: [186.061, 198.99], janela: J0(186.061), telas: [
    { id: "R7", de: 186.061, ate: 192.53, fala: "de agilizar as jornadas, de melhorar experiências" },
    { id: "R8", de: 192.53, ate: 198.99, fala: "e de ganhar tempo para o que realmente importa. (trilha)" },
  ] },
  { nome: "Mídia", entrada: "janela", saida: "janela", ate: 227.477, preto: [220.637, 227.477], janela: J0(220.637), telas: [{ id: "MID", de: 220.637, ate: 227.477, fala: "além da comprovação da solidez da nossa governança. Tudo isso confirmou que estamos no caminho certo." }] },
];

export const GCS_VS06 = [
  { quem: "marciano" as const, de: 4.6, ate: 9.6 },
  { quem: "marina" as const, de: 19.75, ate: 24.2 },
  { quem: "grazi" as const, de: 27.75, ate: 32.2 },
];
const ABERTURA_FIM = 3.71;
const ASSINATURA_DE = 250.459; // início do trecho final sem imagem do export

/* --------------------------------------------------------------- componentes */

/** Transições cheias encaixadas no preto da VS06: a 05 (2,2 s) corre 2,4× mais rápido; 19 e 28 no tempo original. */
const CHEIAS: Record<string, React.FC> = {
  "05": () => <Acelera k={2.4}><R05L /></Acelera>,
  "19": () => <Acelera k={1} desde={6}><Ilustra19Acende /></Acelera>,
  "28": () => (
    <Acelera k={1} desde={14}>
      <AbsoluteFill style={{ translate: "0 -130px" }}>
        <Camera foco={FOCO_BRASIL} de={3.4} em={22} dur={84} centro={[960, 798]}><Ilustra28 /></Camera>
      </AbsoluteFill>
    </Acelera>
  ),
};
const ehRajada = (id: string) => /^R\d$/.test(id);

const ehFigma = (id: string) => Boolean(LAYOUTS_FIGMA[id]);
/** Colagens (14, 27): transparentes e com saída item a item, como os letterings do Figma. */
const COLAGENS: Record<string, Parameters<typeof Colagem>[0]["janelas"]> = { "14": JANELAS_14, "27": JANELAS_27 };
const saiPorItens = (id: string) => ehFigma(id) || id in COLAGENS || ehRajada(id) || id === "MID";

const ConteudoTela: React.FC<{ id: string; dur: number; saiEm?: number }> = ({ id, dur, saiEm }) => {
  if (ehRajada(id)) return <RajadaAnimada id={id} inicio={4} saiEm={saiEm} semFundo />;
  if (id === "MID") return <MosaicoMidia semFundo dur={saiEm !== undefined ? saiEm + 20 : dur} />;
  if (ehFigma(id)) return <TelaFigmaAnimada id={id} inicio={4} dur={dur} saiEm={saiEm} semFundo />;
  if (COLAGENS[id]) return <Colagem janelas={COLAGENS[id]} dur={dur} saiEm={saiEm} semFundo pan={id === "14" ? PAN_14 : undefined} />;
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
  const video = <OffthreadVideo src={staticFile(MONTAGEM6.src)} startFrom={desde} muted style={{ width: 1920, height: 1080 }} />;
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

/**
 * Janela (rodada 4, padrão único para todas as transições): a fala encolhe para um retângulo 16:9, fica um instante,
 * vira o quadrado e só então é empurrada para cima pelos primeiros itens da tela seguinte. Na volta, o quadrado sobe
 * de baixo enquanto os últimos itens saem, vira retângulo e cresce até a tela cheia.
 */
type Caixa = { x: number; y: number; w: number; h: number; r: number };
const CHEIA: Caixa = { x: 0, y: 0, w: 1920, h: 1080, r: 0 };
const RET: Caixa = { x: 384, y: 216, w: 1152, h: 648, r: 30 };
const J: Caixa = { x: 640, y: 220, w: 640, h: 640, r: 30 };
/** Assinatura: a tela final é dividida (duas pessoas), então a janela é um retângulo menor, não o quadrado. */
const J_ASS: Caixa = { x: 510, y: 240, w: 900, h: 600, r: 30 };
const ENCOLHE = 12; // cheia → retângulo
const PAUSA_RET = 10;
const QUADRA = 12; // retângulo → quadrado
const SEGURA = 4;
const EMPURRA = 14; // empurrada pelos itens da tela seguinte
const PRE = ENCOLHE + PAUSA_RET + QUADRA + SEGURA + EMPURRA;
const ALARGA = 12; // quadrado → retângulo (volta)
const CRESCE = 14; // retângulo → cheia (volta)
const POS = EMPURRA + 4 + ALARGA + 6 + CRESCE;
/** A volta começa 6 quadros antes do fim do bloco (empurrando os últimos itens); nesse trecho a montagem ainda está sem imagem. */
const VOLTA_ANTES = 6;
const mixC = (a: Caixa, b: Caixa, p: number): Caixa => ({ x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), w: mix(a.w, b.w, p), h: mix(a.h, b.h, p), r: mix(a.r, b.r, p) });

/** Cheia → retângulo → quadrado (ou `final`) → empurrada. Sequence começa PRE − EMPURRA quadros antes do empurrão. */
const EntradaJanela: React.FC<{ desde: number; final?: Caixa; pretoEm?: number }> = ({ desde, final = J, pretoEm }) => {
  const f = useCurrentFrame();
  const e1 = tw(f, 0, ENCOLHE, morfa);
  const e2 = tw(f, ENCOLHE + PAUSA_RET, QUADRA, morfa);
  const ini = PRE - EMPURRA;
  const p = tw(f, ini, EMPURRA, empurra);
  const pAntes = tw(f - 1, ini, EMPURRA, empurra);
  const c = mixC(mixC(CHEIA, RET, e1), final, e2);
  const sobe = -(c.y + c.h + 60);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }} />
      <BlurY v={(p - pAntes) * sobe} id={`bj-${desde}`}>
        <JanelaVideo x={c.x} y={c.y + p * sobe} w={c.w} h={c.h} r={c.r} desde={desde} congela={f >= Math.min(ini, pretoEm ?? ini) ? Math.min(ini, pretoEm ?? ini) - 1 : undefined} />
      </BlurY>
    </AbsoluteFill>
  );
};

/** Quadrado sobe de baixo (empurrando os últimos itens) → retângulo → tela cheia, no tempo real da montagem. */
const SaidaJanela: React.FC<{ desde: number; pretoAte?: number }> = ({ desde, pretoAte = VOLTA_ANTES }) => {
  const f = useCurrentFrame();
  const p = tw(f, 0, EMPURRA, empurra);
  const pAntes = tw(f - 1, 0, EMPURRA, empurra);
  const e1 = tw(f, EMPURRA + 4, ALARGA, morfa);
  const e2 = tw(f, EMPURRA + 4 + ALARGA + 6, CRESCE, morfa);
  const c = mixC(mixC(J, RET, e1), CHEIA, e2);
  const dy = (1 - p) * (1080 - J.y + 40);
  return (
    <AbsoluteFill>
      {/* até a janela assentar, quem dá o cinza é o fundo do bloco: um fundo aqui apagaria os últimos itens no meio da saída */}
      {f >= EMPURRA && e2 < 1 ? <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }} /> : null}
      <BlurY v={(p - pAntes) * (1080 - J.y)} id={`bs-${desde}`}>
        <JanelaVideo x={c.x} y={c.y + dy} w={c.w} h={c.h} r={c.r} desde={desde} congela={f < pretoAte ? pretoAte : undefined} />
      </BlurY>
    </AbsoluteFill>
  );
};

/** Uma tela dentro do bloco: entra empurrando (de baixo) e sai empurrada (para cima). */
const CamadaTela: React.FC<{ t: Tela; entra: "empurra" | "fixa"; sai: "empurra" | "fica" | "itens"; dur: number; saiEm?: number }> = ({ t, entra, sai, dur, saiEm }) => {
  const f = useCurrentFrame();
  const yEm = (g: number) => (entra === "empurra" ? (1 - tw(g, 0, EMPURRA, empurra)) * 1080 : 0);
  const ySai = (g: number) => (sai === "empurra" ? -tw(g, dur - EMPURRA - VOLTA_ANTES, EMPURRA, empurra) * 1080 : 0);
  const y = yEm(f) + ySai(f);
  const v = y - (yEm(f - 1) + ySai(f - 1));
  return (
    <BlurY v={v} id={`bt-${t.id}`} style={{ transform: `translateY(${y}px)` }}>
      <ConteudoTela id={t.id} dur={dur} saiEm={sai === "itens" ? saiEm : undefined} />
    </BlurY>
  );
};

/** Telas que saem item a item (letterings do Figma e colagens). As transições ilustradas saem empurradas inteiras. */
const BlocoSinc: React.FC<{ b: Bloco }> = ({ b }) => {
  // rodada 5: a imagem encolhe logo que a fala termina (`janela`) e volta a tempo de estar cheia no início da fala seguinte (`volta`)
  const comeco = b.janela !== undefined ? q(b.janela) : q(b.telas[0].de) - 6 - (PRE - EMPURRA);
  const fim = q(b.ate);
  // o empurrão da janela acontece junto com a subida dos primeiros itens da primeira tela
  const empurrao = comeco + PRE - EMPURRA;
  const volta = fim - VOLTA_ANTES;
  const SAI_ANTES = 20; // a tela começa a sair 20 quadros antes da próxima e termina quando os primeiros itens da outra já sobem
  return (
    <>
      {/* fundo cinza único do bloco, por baixo da janela (senão ela some em vez de ser empurrada): as telas são transparentes, então a seguinte sobe por baixo da que sai */}
      <Sequence from={empurrao} durationInFrames={fim - empurrao + EMPURRA + 2} name={`${b.nome} · fundo`}>
        <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }} />
      </Sequence>
      <Sequence from={comeco} durationInFrames={PRE + 2} name={`${b.nome} · janela entra`}>
        <EntradaJanela desde={comeco} pretoEm={q(b.preto[0]) - comeco} />
      </Sequence>
      {b.telas.map((t, k) => {
        const prox = b.telas[k + 1];
        // a primeira tela nasce no empurrão (os itens dela empurram a janela; uma ilustração sobe inteira); as outras, 2 quadros antes
        // tela em faixas depois de outra: nasce 10 quadros antes, para as faixas novas subirem enquanto as antigas saem
        // (itens soltos esperam a janela sair, para nenhum texto ou logo nascer em cima da imagem)
        const a = k === 0 ? empurrao + (t.id === "MID" ? 5 : saiPorItens(t.id) && !ehRajada(t.id) ? 2 : -4) : q(t.de) - 2 - (ehRajada(t.id) ? 10 : 0);
        const fimTela = prox ? q(prox.de) : fim;
        const itens = saiPorItens(t.id);
        const saiEm = fimTela - SAI_ANTES - a;
        const z = itens ? fimTela + SAI_ANTES : fimTela + EMPURRA;
        return (
          <Sequence key={t.id} from={a} durationInFrames={z - a} name={`${t.id}`}>
            <CamadaTela t={t} entra={k === 0 && !itens ? "empurra" : "fixa"} sai={itens ? "itens" : "empurra"} dur={z - a} saiEm={saiEm} />
          </Sequence>
        );
      })}
      {b.saida === "janela" ? (
        <Sequence from={volta} durationInFrames={POS + 2} name={`${b.nome} · janela volta`}>
          <SaidaJanela desde={volta} pretoAte={Math.max(0, q(b.preto[1]) - volta)} />
        </Sequence>
      ) : null}
    </>
  );
};

/** Abertura: o agi sobe inteiro e o pingo pulsa; a janela com a montagem sobe empurrando o logo e cresce. */
const AberturaVS06: React.FC = () => {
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
          <LogoLetras em={6} altura={200} cx={960} cy={540} />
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

/** Assinatura: a tela dividida encolhe para a janela, a camada cinza empurra a janela e o Agibank sobe inteiro; o pingo pulsa no fim. */
const AssinaturaVS06: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const ini = PRE - EMPURRA;
  const p = tw(f, ini, EMPURRA, empurra);
  return (
    <AbsoluteFill>
      {f < PRE + 2 ? <EntradaJanela desde={q(ASSINATURA_DE) - ini} final={J_ASS} /> : <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }} />}
      {f >= ini && f < dur ? (
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - p) * 1080}px)` }}>
          <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }} />
          <Sequence from={ini}>
            <LogoLetras em={EMPURRA - 4} altura={190} cx={960} cy={540} bank />
          </Sequence>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ camadas */

/** Só o motion (fundo transparente): é esta camada que vira o .mov com alfa. */
export const MotionVS06: React.FC = () => {
  const preAss = PRE - EMPURRA;
  const durAss = MONTAGEM6.frames - (q(ASSINATURA_DE) - preAss);
  return (
    <SemMosca.Provider value>
    <AbsoluteFill>
      <Sequence  durationInFrames={q(ABERTURA_FIM) + 6 + CRESCE + 1} name="Abertura agi">
        <AberturaVS06 />
      </Sequence>
      {GCS_VS06.map((g) => (
        <Sequence key={g.quem} from={q(g.de)} durationInFrames={q(g.ate) - q(g.de)} name={`GC ${g.quem}`}>
          <GCF {...GCS[g.quem]} em={4} />
        </Sequence>
      ))}
      {BLOCOS.map((b) => (
        <BlocoSinc key={b.nome} b={b} />
      ))}
      <Sequence from={q(ASSINATURA_DE) - preAss} durationInFrames={durAss} name="Assinatura Agibank">
        <AssinaturaVS06 dur={durAss} />
      </Sequence>
    </AbsoluteFill>
    </SemMosca.Provider>
  );
};

/** Prévia: a montagem (com áudio) por baixo do motion. */
export const SincVS06: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <OffthreadVideo src={staticFile(MONTAGEM6.src)} />
    <MotionVS06 />
  </AbsoluteFill>
);
