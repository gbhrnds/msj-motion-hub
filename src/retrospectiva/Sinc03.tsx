import React from "react";
import { AbsoluteFill, Easing, Freeze, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { roundedPolygon } from "../brand/roundedPolygon";
import { cor } from "../brand/theme";
import { GCF, GCS, SemMosca } from "./Familias";
import { ret } from "./Hibrida";
import { LogoLetras } from "./LogoLetras";
import { CENAS_M } from "./Motion";
import { R05L, R19L, R28L } from "./Revisao";
import { Colagem, JANELAS_14, JANELAS_27, PAN_14 } from "./Colagem";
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

export const MONTAGEM3 = { src: "projects/retrospectiva-2026/montagem/MONTAGEM_VS03_RETROSPECTIVA_2026_v2.mp4", frames: 8997 };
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

/** Tempos da MONTAGEM_VS03_RETROSPECTIVA_2026 exportada (2026-12-06): cada bloco ocupa o trecho sem imagem do export;
 *  dentro dele, as telas dividem o tempo na proporção da lista do Premiere. 40 fica sozinha (decisão do time). */
export const BLOCOS: Bloco[] = [
  { nome: "Transição lojas", entrada: "janela", saida: "janela", ate: 53.095, telas: [{ id: "05", de: 48.006, ate: 53.095, fala: "" }] },
  { nome: "Cafezinho", entrada: "janela", saida: "janela", ate: 72.406, telas: [{ id: "07", de: 60.519, ate: 68.1, fala: "Está no cafezinho, está no bolo" }, { id: "08", de: 68.1, ate: 72.406, fala: "e está nas pessoas que conhecem o nosso cliente pelo nome." }] },
  { nome: "Resultados", entrada: "janela", saida: "janela", ate: 147.856, telas: [{ id: "11", de: 79.121, ate: 88.6, fala: "(trilha)" }, { id: "13", de: 88.6, ate: 98.4, fala: "(trilha)" }, { id: "12", de: 98.4, ate: 102.9, fala: "Chegando a milhares de casas em todo o país." }, { id: "14", de: 102.9, ate: 110.4, fala: "(trilha)" }, { id: "15", de: 110.4, ate: 119.0, fala: "Fortalecendo a nossa forma de agilizar," }, { id: "16", de: 119.0, ate: 128.9, fala: "acolher e atender cada um." }, { id: "17", de: 128.9, ate: 134.3, fala: "Afinal, o cliente é o nosso principal ativo." }, { id: "18", de: 134.3, ate: 141.0, fala: "E o resultado de tudo isso justifica novos investimentos para crescermos juntos." }, { id: "19", de: 141.0, ate: 147.856, fala: "(trilha)" }] },
  { nome: "Pessoas", entrada: "janela", saida: "janela", ate: 209.501, telas: [{ id: "21", de: 157.324, ate: 163.604, fala: "" }, { id: "22", de: 163.604, ate: 171.335, fala: "" }, { id: "23", de: 171.335, ate: 177.615, fala: "" }, { id: "24", de: 177.615, ate: 182.447, fala: "" }, { id: "25", de: 182.447, ate: 189.693, fala: "" }, { id: "26", de: 189.693, ate: 195.973, fala: "" }, { id: "27", de: 195.973, ate: 203.704, fala: "" }, { id: "28", de: 203.704, ate: 209.501, fala: "" }] },
  { nome: "Números do negócio", entrada: "janela", saida: "janela", ate: 236.403, telas: [{ id: "30", de: 217.759, ate: 224.132, fala: "" }, { id: "31", de: 224.132, ate: 229.138, fala: "" }, { id: "32", de: 229.138, ate: 236.403, fala: "" }] },
  { nome: "Recortes", entrada: "janela", saida: "janela", ate: 250.709, telas: [{ id: "34", de: 241.6, ate: 250.709, fala: "" }] },
  { nome: "IA", entrada: "janela", saida: "janela", ate: 290.165, telas: [{ id: "37", de: 259.384, ate: 271.0, fala: "de agilizar as jornadas," }, { id: "38", de: 271.0, ate: 281.6, fala: "de melhorar experiências" }, { id: "39", de: 281.6, ate: 290.165, fala: "e de ganhar tempo para focar no que realmente importa:" }] },
  // 40 AgêncIA: "só trilha" entre a fala da Marina e o IPO; na v2 o espaço dela (296,2–300,3 s) está com takes da NYSE por baixo.
  { nome: "AgêncIA", entrada: "janela", saida: "janela", ate: 300.9, telas: [{ id: "40", de: 296.171, ate: 300.9, fala: "(só trilha)" }] },
  { nome: "Mídia", entrada: "janela", saida: "janela", ate: 336.253, telas: [{ id: "46", de: 315.023, ate: 325.6, fala: "pelos principais investidores do mundo." }, { id: "47", de: 325.6, ate: 336.253, fala: "Além da comprovação da solidez da nossa governança. Tudo isso confirmou que estamos no caminho certo." }] },
];

export const GCS_VS03 = [
  { quem: "marciano" as const, de: 4.6, ate: 9.6 },
  { quem: "marina" as const, de: 19.519, ate: 24.0 },
  { quem: "grazi" as const, de: 28.07, ate: 32.6 },
];
const ABERTURA_FIM = 3.71;
const ASSINATURA_DE = 359.651; // início do trecho final sem imagem do export

/* --------------------------------------------------------------- componentes */

const CHEIAS: Record<string, React.FC> = { "05": R05L, "19": R19L, "28": R28L };

const ehFigma = (id: string) => Boolean(LAYOUTS_FIGMA[id]);
/** Colagens (14, 27): transparentes e com saída item a item, como os letterings do Figma. */
const COLAGENS: Record<string, Parameters<typeof Colagem>[0]["janelas"]> = { "14": JANELAS_14, "27": JANELAS_27 };
const saiPorItens = (id: string) => ehFigma(id) || id in COLAGENS;

const ConteudoTela: React.FC<{ id: string; dur: number; saiEm?: number }> = ({ id, dur, saiEm }) => {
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
const EntradaJanela: React.FC<{ desde: number; final?: Caixa }> = ({ desde, final = J }) => {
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
        <JanelaVideo x={c.x} y={c.y + p * sobe} w={c.w} h={c.h} r={c.r} desde={desde} congela={f >= ini ? ini - 1 : undefined} />
      </BlurY>
    </AbsoluteFill>
  );
};

/** Quadrado sobe de baixo (empurrando os últimos itens) → retângulo → tela cheia, no tempo real da montagem. */
const SaidaJanela: React.FC<{ desde: number }> = ({ desde }) => {
  const f = useCurrentFrame();
  const p = tw(f, 0, EMPURRA, empurra);
  const pAntes = tw(f - 1, 0, EMPURRA, empurra);
  const e1 = tw(f, EMPURRA + 4, ALARGA, morfa);
  const e2 = tw(f, EMPURRA + 4 + ALARGA + 6, CRESCE, morfa);
  const c = mixC(mixC(J, RET, e1), CHEIA, e2);
  const dy = (1 - p) * (1080 - J.y + 40);
  return (
    <AbsoluteFill>
      {e2 < 1 ? <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }} /> : null}
      <BlurY v={(p - pAntes) * (1080 - J.y)} id={`bs-${desde}`}>
        <JanelaVideo x={c.x} y={c.y + dy} w={c.w} h={c.h} r={c.r} desde={desde} congela={f < VOLTA_ANTES ? VOLTA_ANTES : undefined} />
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

/** Telas que saem item a item (letterings do Figma e colagens). As transições ilustradas saem empurradas inteiras. */
const BlocoSinc: React.FC<{ b: Bloco }> = ({ b }) => {
  const ini = q(b.telas[0].de);
  const fim = q(b.ate);
  // o empurrão da janela acontece junto com a subida dos primeiros itens da primeira tela
  const empurrao = ini - 6;
  const SAI_ANTES = 20; // a tela começa a sair 20 quadros antes da próxima e termina quando os primeiros itens da outra já sobem
  return (
    <>
      <Sequence from={empurrao - (PRE - EMPURRA)} durationInFrames={PRE + 2} name={`${b.nome} · janela entra`}>
        <EntradaJanela desde={empurrao - (PRE - EMPURRA)} />
      </Sequence>
      {/* fundo cinza único do bloco: as telas são transparentes, então a seguinte sobe por baixo da que sai */}
      <Sequence from={empurrao} durationInFrames={fim - empurrao + EMPURRA + 2} name={`${b.nome} · fundo`}>
        <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }} />
      </Sequence>
      {b.telas.map((t, k) => {
        const prox = b.telas[k + 1];
        // a primeira tela nasce no empurrão (os itens dela empurram a janela; uma ilustração sobe inteira); as outras, 2 quadros antes
        const a = k === 0 ? empurrao - 4 : q(t.de) - 2;
        const fimTela = prox ? q(prox.de) : fim;
        const itens = saiPorItens(t.id);
        const saiEm = fimTela - SAI_ANTES - a;
        const z = itens ? fimTela + SAI_ANTES : fimTela + (prox ? 4 : EMPURRA);
        return (
          <Sequence key={t.id} from={a} durationInFrames={z - a} name={`${t.id}`}>
            <CamadaTela t={t} entra={k === 0 && !itens ? "empurra" : "fixa"} sai={itens ? "itens" : "empurra"} dur={z - a} saiEm={saiEm} />
          </Sequence>
        );
      })}
      {b.saida === "janela" ? (
        <Sequence from={fim - VOLTA_ANTES} durationInFrames={POS + 2} name={`${b.nome} · janela volta`}>
          <SaidaJanela desde={fim - VOLTA_ANTES} />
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
  const ini = PRE - EMPURRA;
  const p = tw(f, ini, EMPURRA, empurra);
  return (
    <AbsoluteFill>
      {f < PRE + 2 ? <EntradaJanela desde={q(ASSINATURA_DE) - ini} final={J_ASS} /> : <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }} />}
      {f >= ini && f < dur ? (
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - p) * 1080}px)` }}>
          <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }} />
          <Sequence from={ini}>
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
  const preAss = PRE - EMPURRA;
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
