import React from "react";
import { Rastro } from "./Rastro";
import { AbsoluteFill, Easing, Freeze, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { roundedPolygon } from "../brand/roundedPolygon";
import { cor } from "../brand/theme";
import { GCF, GCS, SemMosca } from "./Familias";
import { ret } from "./Hibrida";
import { LogoLetras } from "./LogoLetras";
import { CENAS_M } from "./Motion";
import { R05L } from "./Revisao";
import { Camera, FOCO_BRASIL, Ilustra28 } from "./Motion";
import { Ilustra19Mapa } from "./Mapa19";
import { Acelera } from "./Movimento";
import { JANELAS_34, janelasIPO, PAN_34, PAN_IPO } from "./ColagensMidia";
import { saidaP02, TelaP02 } from "./AnimaP02";
import { Robo35Anim } from "./P02Layouts";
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

/** VS08 (2026-12-09): mesmos pretos da VS06; o "Media offline" de 174–181 s virou a animação do mascote (a 34 cobre),
 *  sem quadros de chroma; a assinatura ficou com 8,0 s. */
export const MONTAGEM6 = { src: "projects/retrospectiva-2026/montagem/VS08_RETROSPECTIVA-2026.mp4", frames: 6197 };
const FPS = 24000 / 1001;
const q = (s: number) => Math.round(s * FPS);

const pousa = Easing.bezier(0.16, 1, 0.3, 1);
const empurra = Easing.bezier(0.7, 0, 0.2, 1); // antecipação curta + pouso
const morfa = Easing.bezier(0.76, 0, 0.24, 1);
const tw = (f: number, a: number, d: number, e = pousa) =>
  interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/** Tempos da janela (quadros): encolhe → quadrado → segura ao vivo → empurrada; na volta, sobe → alarga → cresce. */
const ENCOLHE = 8; // cheia → retângulo
const PAUSA_RET = -3; // o quadrado começa antes de o retângulo assentar (um gesto só)
const QUADRA = 8; // retângulo → quadrado
const SEGURA = 25; // ~1 s na janela, com o vídeo ao vivo
const EMPURRA = 10; // empurrada pelos itens da tela seguinte
const PRE = ENCOLHE + PAUSA_RET + QUADRA + SEGURA + EMPURRA;
const ALARGA = 8; // quadrado → retângulo (volta)
const CRESCE = 10; // retângulo → cheia (volta)
const POS = EMPURRA + 3 + CRESCE;

/* ------------------------------------------------------------------ timeline */

export type Tela = { id: string; de: number; ate: number; fala: string };
/** `preto`: trecho sem imagem do export. `janela`: quando a fala termina e a imagem começa a encolher (s).
 *  `volta`: quando a imagem começa a voltar, para estar cheia no início da fala seguinte (s). */
export type Bloco = { nome: string; entrada: "janela" | "cheia"; saida: "janela" | "corte"; telas: Tela[]; ate: number; preto: [number, number]; janela?: number; volta?: number };

/**
 * Rodada 9 (2026-12-10), como na referência do Nubank: a transição não espera o vídeo acabar. A fala encolhe para a
 * janela ~2 s antes do preto, com o vídeo rodando ao vivo dentro dela, segura um instante e é empurrada pela primeira
 * tela exatamente quando o preto começa (nunca congela). A saída é no fim da fala do bloco: a janela volta quando o
 * preto termina, já com a imagem ao vivo, empurrando a última tela. As telas dividem o espaço em até 7 s (transições
 * 4 s); o que sobra vai para a primeira e a última tela, e o que falta é descontado de todas por igual.
 * Tempos das falas: transcrição da VS06 (mesmo áudio da VS08; a da VS08 não rodou, download do modelo bloqueado na rede).
 */
export const J0 = (preto: number) => Math.round((preto - 1.5) * 1000) / 1000;
const ms = (s: number) => Math.round(s * 1000) / 1000;
/** Bloco ancorado no espaço `preto` (o primeiro empurrão termina em preto[0]; a janela volta em preto[1]). */
export const blocoVS = (nome: string, preto: [number, number], telas: [string, number, string][]): Bloco => {
  const t0 = preto[0] - EMPURRA / FPS; // primeiro empurrão: termina no primeiro quadro do preto
  const t1 = preto[1]; // a janela volta com a imagem ao vivo
  const total = telas.reduce((s, x) => s + x[1], 0);
  const vao = t1 - t0;
  const k = vao < total ? vao / total : 1;
  const sobra = vao > total ? vao - total : 0;
  let t = t0;
  return {
    nome, entrada: "janela", saida: "janela", ate: ms(t1 + EMPURRA / FPS), preto, janela: ms(preto[0] - PRE / FPS),
    telas: telas.map(([id, d, fala], i) => {
      const extra = telas.length === 1 ? sobra : i === 0 || i === telas.length - 1 ? sobra / 2 : 0;
      const fim = i === telas.length - 1 ? t1 : t + d * k + extra;
      const tela = { id, de: ms(t), ate: ms(fim), fala };
      t = fim;
      return tela;
    }),
  };
};
export const BLOCOS: Bloco[] = [
  blocoVS("Transição lojas", [47.589, 49.758], [["05", 4, "(trilha)"]]),
  blocoVS("Cliente", [57.182, 61.979], [["R1", 7, "Está no cafezinho, está no bolo, e está nas pessoas que conhecem o nosso cliente pelo nome."]]),
  blocoVS("Resultados", [68.026, 108.65], [
    ["R2", 7, "alcançando resultados e marcos históricos. (trilha)"],
    ["14", 7, "Chegando a milhares de casas em todo o país,"],
    ["15", 7, "fortalecendo a nossa forma de agilizar,"],
    ["16", 7, "acolher e atender cada um. Afinal, o cliente é o nosso principal ativo,"],
    ["R3", 7, "e o resultado de tudo isso justifica novos investimentos para crescermos juntos."],
    ["19", 4, "(trilha)"],
  ]),
  blocoVS("Pessoas", [118.118, 143.685], [
    ["R4", 7, "Pessoas que sabem a importância da nossa luta e que se permitem superar desafios para crescer na jornada"],
    ["R5", 7, "ao lado dos nossos clientes, sempre alinhando os seus objetivos aos da empresa. Porque aqui, a fórmula é simples,"],
    ["27", 7, "se você cresce, o Agibank cresce por você. (trilha)"],
    ["28", 4, "(trilha)"],
  ]),
  blocoVS("Números do negócio", [151.943, 163.705], [["R6", 7, "(trilha)"]]),
  // 34 só com as notícias, por cima da fala: entra em "se conquista" (170,56) e sai quando o mascote começa (174,174)
  blocoVS("Recortes", [170.56, 174.174], [["34M", 7, "que se conquista, evolui e fica marcado ao redor do mundo."]]),
  blocoVS("IA", [186.061, 198.99], [
    ["R7", 7, "de agilizar as jornadas, de melhorar experiências"],
    ["R8", 7, "e de ganhar tempo para o que realmente importa. (trilha)"],
  ]),
  blocoVS("Mídia", [220.637, 227.477], [["MID", 14, "além da comprovação da solidez da nossa governança. Tudo isso confirmou que estamos no caminho certo."]]),
];

export const GCS_VS06 = [
  { quem: "marciano" as const, de: 4.6, ate: 9.6 },
  { quem: "marina" as const, de: 19.75, ate: 24.2 },
  { quem: "grazi" as const, de: 27.75, ate: 32.2 },
];
const ABERTURA_FIM = 3.71;
const ASSINATURA_DE = 250.459; // preto final: a janela da assinatura encolhe antes dele, com o vídeo ao vivo

/** Tudo o que muda de uma montagem para outra: o motor abaixo serve à VS06/VS08 e às propostas de montagem por blocos. */
/** `assinaturaDe`: quando a janela da assinatura começa a encolher (fim da última fala); `assinaturaPreto`: início do preto final. */
export type CfgSinc = {
  src: string; frames: number; blocos: Bloco[]; gcs: typeof GCS_VS06; aberturaFim: number; assinaturaDe: number; assinaturaPreto: number;
  /** proposta 02 (VS02): o .mov não leva vídeo; a janela é um furo transparente no cinza (encaixe no Premiere). */
  semVideo?: boolean;
  /** proposta 02 (VS02): dentro do bloco as telas saem e entram item a item (só a primeira empurra a janela). */
  itens?: boolean;
  /** VS03: com `semVideo`, o vídeo da montagem vai DENTRO da janela nas transições (fala ↔ motion), para os movimentos
   *  casarem quadro a quadro; fora delas o .mov continua transparente. */
  videoNasJanelas?: boolean;
  /** VS05: o mosaico final já vem montado no vídeo; a assinatura só sobe e empurra o vídeo (sem encaixe na janela). */
  assinaturaSobe?: boolean;
};
const CFG_VS06: CfgSinc = { src: MONTAGEM6.src, frames: MONTAGEM6.frames, blocos: BLOCOS, gcs: GCS_VS06, aberturaFim: ABERTURA_FIM, assinaturaDe: ASSINATURA_DE, assinaturaPreto: ASSINATURA_DE };
const CfgCtx = React.createContext<CfgSinc>(CFG_VS06);

/* --------------------------------------------------------------- componentes */

/** Transições cheias encaixadas no preto: a 05 (~125 quadros de animação) acelera para caber no preto dela
 *  (2,2 s na VS06 = 2,4×); 19 e 28 no tempo original. `dur`: quadros do espaço da tela. */
const CHEIAS: Record<string, React.FC<{ dur: number }>> = {
  "05": ({ dur }) => <Acelera k={Math.max(1, 125 / dur)}><R05L /></Acelera>,
  "19": () => <Ilustra19Mapa />,
  "28": () => (
    <Acelera k={1} desde={14}>
      <AbsoluteFill style={{ translate: "0 -241px" }}>
        <Camera foco={FOCO_BRASIL} de={3.4} em={22} dur={84} centro={[960, 798]}><Ilustra28 /></Camera>
      </AbsoluteFill>
    </Acelera>
  ),
};
const ehRajada = (id: string) => /^R\d$/.test(id);
/** Quadros de conteúdo já andados no início do empurrão (ilustrações cheias começam do zero: o mapa 19 abre pelo contorno). */
const adianta = (id: string) => (id in CHEIAS || id === "35R" ? 0 : 10);

const ehFigma = (id: string) => Boolean(LAYOUTS_FIGMA[id]);
/** Colagens (14, 27): transparentes e com saída item a item, como os letterings do Figma. */
const COLAGENS: Record<string, Parameters<typeof Colagem>[0]["janelas"]> = { "14": JANELAS_14, "27": JANELAS_27 };
const saiPorItens = (id: string) => ehFigma(id) || id in COLAGENS || ehRajada(id) || id === "MID" || id === "34M" || /^P\d\d$/.test(id);
/** Quadros que a saída item a item leva (a tela seguinte só entra depois). */
const durSaida = (id: string) => (/^P\d\d$/.test(id) ? saidaP02(id.slice(1)) : 28);

const ConteudoTela: React.FC<{ id: string; dur: number; durTela: number; saiEm?: number; fundoFixo?: boolean; antes?: string; depois?: string }> = ({ id, dur, durTela, saiEm, fundoFixo, antes, depois }) => {
  const { itens } = React.useContext(CfgCtx);
  if (ehRajada(id)) return <RajadaAnimada id={id} inicio={4} saiEm={saiEm} semFundo />;
  if (id === "34M") return <Colagem janelas={JANELAS_34} dur={dur} saiEm={saiEm ?? dur + 1000} semFundo pan={PAN_34} />;
  if (id === "35R") return <Robo35Anim dur={durTela} />;
  if (/^P\d\d$/.test(id)) return <TelaP02 id={id.slice(1)} dur={dur} saiEm={saiEm} inicio={fundoFixo ? EMPURRA + 2 : 0} fundoFixo={fundoFixo} antes={antes} depois={depois} />;
  if (id === "MID") return <Colagem janelas={janelasIPO(dur)} dur={dur} saiEm={saiEm ?? dur + 1000} semFundo pan={PAN_IPO} />;
  if (ehFigma(id)) return <TelaFigmaAnimada id={id} inicio={4} dur={dur} saiEm={saiEm} semFundo ritmo={itens && id === "15" ? 0.55 : 1} />;
  // sem `saiEm` a tela sai empurrada inteira: a colagem não pode sair sozinha antes (o padrão dela é sair em dur − 28)
  if (COLAGENS[id]) return <Colagem janelas={COLAGENS[id]} dur={dur} saiEm={saiEm ?? dur + 1000} semFundo pan={id === "14" ? PAN_14 : undefined} />;
  if (CHEIAS[id]) {
    const C = CHEIAS[id];
    return <C dur={durTela} />;
  }
  const C = CENAS_M.find((c) => c.id === id)?.C;
  return C ? <C /> : null;
};

/** Motion blur vertical de uma camada HTML, proporcional à velocidade em px/quadro.
 *  Rodada VS06 v2: sem filtro SVG (sumia em quadros soltos no render paralelo); rastro de cópias, ver Rastro.tsx. */
const BlurY: React.FC<{ v: number; id: string; children: React.ReactNode; style?: React.CSSProperties; max?: number }> = ({ v, children, style, max = 5 }) => (
  <Rastro dx={0} dy={v} max={max} style={style}>
    {children}
  </Rastro>
);

/** Janela com a montagem dentro, no tempo real dela (o vídeo encolhe de verdade).
 *  `desde` = quadro da montagem em que a Sequence que contém a janela começa; `congela`: segura esse quadro local. */
const JanelaVideo: React.FC<{ x: number; y: number; w: number; h: number; r: number; desde: number; congela?: number }> = ({ x, y, w, h, r, desde, congela }) => {
  const { src, semVideo, videoNasJanelas } = React.useContext(CfgCtx);
  if (semVideo && !videoNasJanelas) return null; // o furo no cinza (FundoComFuro) deixa a janela transparente
  const video = <OffthreadVideo src={staticFile(src)} startFrom={desde} muted style={{ width: 1920, height: 1080 }} />;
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

/** Cinza do bloco com a janela vazada (proposta 02 sem vídeo): fora da janela é cinza, dentro é transparente. */
const FundoComFuro: React.FC<{ c: { x: number; y: number; w: number; h: number; r: number } }> = ({ c }) => (
  <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro, clipPath: `path(evenodd, 'M0 0H1920V1080H0Z ${roundedPolygon(ret(c.x, c.y, c.w, c.h), c.r)}')` }} />
);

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
  // rodada 8: a janela e a tela que a empurra andam juntas, como um bloco só (mesma distância, curva e quadros);
  // assim a tela nunca passa por cima da janela
  const sobe = -1080;
  const gela = pretoEm ?? Infinity; // só congelaria se o preto chegasse antes do empurrão (não acontece com blocoVS)
  const { semVideo, videoNasJanelas } = React.useContext(CfgCtx);
  // congela no último quadro com imagem antes do preto (se o bloco já começa no preto, é o quadro anterior a ele)
  const jv = <JanelaVideo x={c.x} y={c.y + p * sobe} w={c.w} h={c.h} r={c.r} {...(f >= gela ? { desde: desde + gela - 1, congela: 0 } : { desde })} />;
  // rodada VS06: com o blur, as bordas da janela ficam semitransparentes e a montagem de tela cheia (embaixo, no
  // Premiere) aparecia como faixa/fantasma. Uma cópia nítida por baixo mantém o furo sempre fechado.
  const janela = (
    <>
      {Math.abs(p - pAntes) > 0.0008 ? <AbsoluteFill>{jv}</AbsoluteFill> : null}
      <BlurY v={(p - pAntes) * sobe} id={`bj-${desde}`} max={12}>
        {jv}
      </BlurY>
    </>
  );
  if (semVideo)
    return (
      <AbsoluteFill>
        <FundoComFuro c={{ ...c, y: c.y + p * sobe }} />
        {videoNasJanelas ? janela : null}
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }} />
      {janela}
    </AbsoluteFill>
  );
};

/** Quadrado sobe de baixo (empurrando os últimos itens) → retângulo → tela cheia, no tempo real da montagem. */
const caixaSaida = (f: number) => {
  const p = tw(f, 0, EMPURRA, empurra);
  const c = mixC(mixC(J, RET, tw(f, EMPURRA - 2, ALARGA, morfa)), CHEIA, tw(f, EMPURRA + 3, CRESCE, morfa));
  return { ...c, y: c.y + (1 - p) * 1080 };
};
/** Proposta 02 sem vídeo: o cinza do bloco com o furo da janela que volta (desenhado embaixo das telas). */
const SaidaFuro: React.FC = () => {
  const f = useCurrentFrame();
  const c = caixaSaida(f);
  return c.w >= 1919 && c.y <= 0.5 ? null : <FundoComFuro c={c} />;
};
const SaidaJanela: React.FC<{ desde: number; pretoAte?: number }> = ({ desde, pretoAte = 0 }) => {
  const f = useCurrentFrame();
  const p = tw(f, 0, EMPURRA, empurra);
  const pAntes = tw(f - 1, 0, EMPURRA, empurra);
  const e1 = tw(f, EMPURRA - 2, ALARGA, morfa);
  const e2 = tw(f, EMPURRA + 3, CRESCE, morfa);
  const c = mixC(mixC(J, RET, e1), CHEIA, e2);
  const dy = (1 - p) * 1080; // sobe colada à última tela, que é empurrada os mesmos 1080 px
  // sem fundo próprio: o cinza vem do fundo do bloco, embaixo das telas, para a janela subir sobre a última tela sem escondê-la
  return (
    <AbsoluteFill>
      {/* cópia nítida por baixo do blur (mesmo motivo da entrada) */}
      {Math.abs(p - pAntes) > 0.0008 ? (
        <AbsoluteFill>
          <JanelaVideo x={c.x} y={c.y + dy} w={c.w} h={c.h} r={c.r} desde={desde} congela={f < pretoAte ? pretoAte : undefined} />
        </AbsoluteFill>
      ) : null}
      <BlurY v={-(p - pAntes) * 1080} id={`bs-${desde}`} max={12}>
        <JanelaVideo x={c.x} y={c.y + dy} w={c.w} h={c.h} r={c.r} desde={desde} congela={f < pretoAte ? pretoAte : undefined} />
      </BlurY>
    </AbsoluteFill>
  );
};

/** Uma tela dentro do bloco: entra empurrando (de baixo) e sai empurrada (para cima). */
/** `empurraEm`: última tela do bloco que sai inteira (transições 19, 28) é empurrada junto com a subida da janela que volta. */
const CamadaTela: React.FC<{ t: Tela; entra: "empurra" | "fixa"; sai: "empurra" | "fica" | "itens"; dur: number; saiEm?: number; empurraEm?: number; antes?: string; depois?: string }> = ({ t, entra, sai, dur, saiEm, empurraEm, antes, depois }) => {
  const f = useCurrentFrame();
  const yEm = (g: number) => (entra === "empurra" ? (1 - tw(g, 0, EMPURRA, empurra)) * 1080 : 0);
  const ySai = (g: number) => (sai === "empurra" ? -tw(g, empurraEm ?? dur - EMPURRA / 2, EMPURRA, empurra) * 1080 : 0);
  const y = yEm(f) + ySai(f);
  // rodada 12/11 (VS03): a 1ª tela Pxx do bloco empurra a janela só com o fundo; os itens se montam depois, na hierarquia
  const ad = entra === "empurra" && !/^P\d\d$/.test(t.id) ? adianta(t.id) : 0;
  const v = y - (yEm(f - 1) + ySai(f - 1));
  return (
    <BlurY v={v} id={`bt-${t.id}`} style={{ transform: `translateY(${y}px)` }} max={8}>
      {/* o conteúdo começa ADIANTA quadros antes do empurrão: as faixas e os textos já vêm subindo junto com a tela,
          em vez de a tela entrar vazia (cinza) e só depois ganhar os itens */}
      <Sequence from={-ad} layout="none">
        <ConteudoTela id={t.id} dur={dur + ad} durTela={q(t.ate) - q(t.de)} saiEm={sai === "itens" && saiEm !== undefined ? saiEm + ad : undefined} fundoFixo={entra === "empurra"} antes={antes} depois={depois} />
      </Sequence>
    </BlurY>
  );
};

/** Telas que saem item a item (letterings do Figma e colagens). As transições ilustradas saem empurradas inteiras.
 *  Entrada "cheia" (bloco logo depois de um insert): sem janela, o cinza corta no primeiro quadro preto e as telas sobem.
 *  Saída "corte" (bloco logo antes de um insert): sem janela de volta, as telas saem e o cinza corta no último quadro preto. */
const BlocoSinc: React.FC<{ b: Bloco }> = ({ b }) => {
  const { semVideo, itens } = React.useContext(CfgCtx);
  const cheia = b.entrada === "cheia";
  const corte = b.saida === "corte";
  // a imagem encolhe quando começa o áudio do bloco (`janela`) e a janela termina de voltar no início da fala seguinte (`ate`)
  const comeco = b.janela !== undefined ? q(b.janela) : q(b.telas[0].de) - 6 - (PRE - EMPURRA);
  const fim = q(b.ate);
  const empurrao = cheia ? q(b.preto[0]) : comeco + PRE - EMPURRA;
  // rodada 8: a janela que volta empurra a última tela e termina o empurrão no quadro `fim` (as telas já saíram)
  const volta = fim - EMPURRA;
  const SAI_ANTES = 20; // só antes de um insert (saída em corte): a última tela sai item a item dentro do preto
  return (
    <>
      {/* fundo cinza único do bloco, embaixo da janela e das telas */}
      {/* sem vídeo: o cinza cheio só existe entre as janelas (nelas, o cinza tem o furo) */}
      <Sequence from={semVideo && !cheia ? empurrao + EMPURRA : empurrao} durationInFrames={(corte ? fim : semVideo ? volta : volta + POS) - (semVideo && !cheia ? empurrao + EMPURRA : empurrao)} name={`${b.nome} · fundo`}>
        <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }} />
      </Sequence>
      {semVideo && !corte ? (
        <Sequence from={volta} durationInFrames={POS + 2} name={`${b.nome} · furo da volta`}>
          <SaidaFuro />
        </Sequence>
      ) : null}
      {cheia ? null : (
        <Sequence from={comeco} durationInFrames={PRE + 2} name={`${b.nome} · janela entra`}>
          <EntradaJanela desde={comeco} pretoEm={q(b.preto[0]) - comeco} />
        </Sequence>
      )}
      {b.telas.map((t, k) => {
        const prox = b.telas[k + 1];
        // rodada 8: cada tela entra empurrando a anterior (ou a janela) como um bloco rígido: as duas andam 1080 px juntas,
        // com a mesma curva e nos mesmos quadros. Nada sai item a item, então nada se sobrepõe nem pisca.
        const a = k === 0 ? empurrao : q(t.de);
        const proxA = prox ? q(prox.de) : volta;
        if (!prox && corte) {
          const saiEm = fim - 2 * SAI_ANTES - a;
          return (
            <Sequence key={t.id} from={a} durationInFrames={fim - a} name={`${t.id}`}>
              <CamadaTela t={t} entra="empurra" sai={saiPorItens(t.id) ? "itens" : "empurra"} dur={fim - a} saiEm={saiEm} empurraEm={fim - EMPURRA - a} />
            </Sequence>
          );
        }
        if (itens) {
          // proposta 02: só a primeira tela empurra a janela; as outras entram item a item depois que a anterior saiu
          // item a item. A última é empurrada inteira pela janela que volta.
          const entra = k === 0 ? "empurra" : "fixa";
          if (prox && saiPorItens(t.id)) {
            // telas Pxx: os itens saem por cima nos MESMOS quadros em que os da tela seguinte entram por baixo (empurrão)
            const p02 = /^P\d\d$/.test(t.id);
            // a tela seguinte só começa a entrar depois que o último item desta começou a sair (empurrão em pilha)
            // rodada 12/11: a tela sai inteira (pan) antes de a seguinte começar a se montar
            const saiEm = p02 ? proxA - durSaida(t.id) - a : proxA - durSaida(t.id) + 6 - a;
            const fimSeq = p02 ? a + saiEm + durSaida(t.id) + 1 : proxA + 8;
            return (
              <Sequence key={t.id} from={a} durationInFrames={fimSeq - a} name={`${t.id}`}>
                <CamadaTela t={t} entra={entra} sai="itens" dur={fimSeq - a} saiEm={saiEm} antes={b.telas[k - 1]?.id} depois={prox.id} />
              </Sequence>
            );
          }
          const zz = proxA + EMPURRA + 1;
          return (
            <Sequence key={t.id} from={a} durationInFrames={zz - a} name={`${t.id}`}>
              <CamadaTela t={t} entra={entra} sai="empurra" dur={zz - a} empurraEm={proxA - a} antes={b.telas[k - 1]?.id} />
            </Sequence>
          );
        }
        const z = proxA + EMPURRA + 1;
        return (
          <Sequence key={t.id} from={a} durationInFrames={z - a} name={`${t.id}`}>
            <CamadaTela t={t} entra="empurra" sai="empurra" dur={z - a} empurraEm={proxA - a} />
          </Sequence>
        );
      })}
      {!corte ? (
        <Sequence from={volta} durationInFrames={Math.max(POS + 2, q(b.preto[1]) - volta + 1)} name={`${b.nome} · janela volta`}>
          <SaidaJanela desde={volta} pretoAte={Math.max(0, q(b.preto[1]) - volta)} />
        </Sequence>
      ) : null}
    </>
  );
};

/** Abertura: agi letra por letra, pingo com bounce; a janela com a montagem sobe empurrando o logo e cresce. */
const AberturaVS06: React.FC = () => {
  const f = useCurrentFrame();
  const { aberturaFim, semVideo } = React.useContext(CfgCtx);
  const fimPreto = q(aberturaFim);
  const sobeEm = fimPreto;
  const p = tw(f, sobeEm, EMPURRA, empurra);
  const c = tw(f, fimPreto + 6, CRESCE, morfa);
  const logoY = -p * 700;
  const dy = (1 - p) * (1080 - J.y);
  return (
    <AbsoluteFill>
      {c < 1 && !semVideo ? <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }} /> : null}
      {c < 1 && semVideo ? (
        f >= sobeEm ? <FundoComFuro c={{ x: mix(J.x, 0, c), y: mix(J.y, 0, c) + dy, w: mix(J.w, 1920, c), h: mix(J.h, 1080, c), r: mix(J.r, 0, c) }} /> : <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }} />
      ) : null}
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
        />
      ) : null}
    </AbsoluteFill>
  );
};

/** Assinatura: a tela dividida encolhe para a janela, o Agibank sobe letra por letra e empurra a janela; pingo com bounce. */
const AssinaturaVS06: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { assinaturaPreto, itens, assinaturaSobe, src } = React.useContext(CfgCtx);
  const assDe = q(assinaturaPreto) - PRE;
  const ini = PRE - EMPURRA;
  const p = tw(f, ini, EMPURRA, empurra);
  return (
    <AbsoluteFill>
      {assinaturaSobe ? (
        f >= ini && f < PRE + 2 ? (
          <Sequence from={ini} durationInFrames={EMPURRA + 2} name="Mosaico empurrado">
            <div style={{ position: "absolute", inset: 0, transform: `translateY(${-p * 1080}px)` }}>
              <OffthreadVideo src={staticFile(src)} startFrom={assDe + ini} muted style={{ width: 1920, height: 1080 }} />
            </div>
          </Sequence>
        ) : f >= PRE + 2 ? <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }} /> : null
      ) : f < PRE + 2 ? <EntradaJanela desde={assDe} final={J_ASS} pretoEm={PRE} /> : <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }} />}
      {f >= ini && f < dur ? (
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - p) * 1080}px)` }}>
          <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }} />
          <Sequence from={ini}>
            <LogoLetras em={8} altura={190} cx={960} cy={540} bank passo={3} {...(itens ? { agiNoCentro: true, escalaFinal: 0.8 } : {})} />
          </Sequence>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ camadas */

/** Só o motion (fundo transparente) de uma montagem: é esta camada que vira o .mov com alfa. */
export const MotionDe: React.FC<{ cfg: CfgSinc }> = ({ cfg }) => {
  const assDe = q(cfg.assinaturaPreto) - PRE;
  const durAss = cfg.frames - assDe;
  return (
    <CfgCtx.Provider value={cfg}>
    <SemMosca.Provider value>
    <AbsoluteFill>
      {cfg.aberturaFim > 0 ? (
        <Sequence durationInFrames={q(cfg.aberturaFim) + 6 + CRESCE + 1} name="Abertura agi">
          <AberturaVS06 />
        </Sequence>
      ) : null}
      {cfg.gcs.map((g) => (
        <Sequence key={g.quem} from={q(g.de)} durationInFrames={q(g.ate) - q(g.de)} name={`GC ${g.quem}`}>
          <GCF {...GCS[g.quem]} em={4} />
        </Sequence>
      ))}
      {cfg.blocos.map((b) => (
        <BlocoSinc key={b.nome} b={b} />
      ))}
      <Sequence from={assDe} durationInFrames={durAss} name="Assinatura Agibank">
        <AssinaturaVS06 dur={durAss} />
      </Sequence>
    </AbsoluteFill>
    </SemMosca.Provider>
    </CfgCtx.Provider>
  );
};

/** Prévia: a montagem (com áudio) por baixo do motion. */
export const SincDe: React.FC<{ cfg: CfgSinc }> = ({ cfg }) => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <OffthreadVideo src={staticFile(cfg.src)} />
    <MotionDe cfg={cfg} />
  </AbsoluteFill>
);

export const MotionVS06: React.FC = () => <MotionDe cfg={CFG_VS06} />;
/** Só a abertura agi (para encaixar no começo da montagem quando ela tiver o preto inicial). */
export const AberturaSo: React.FC<{ cfg: CfgSinc }> = ({ cfg }) => (
  <CfgCtx.Provider value={cfg}>
    <AberturaVS06 />
  </CfgCtx.Provider>
);
export { EMPURRA, PRE, q as quadros };
export const SincVS06: React.FC = () => <SincDe cfg={CFG_VS06} />;
