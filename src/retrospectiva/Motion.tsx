import React from "react";
import { AbsoluteFill, Easing, Img, interpolateColors, spring, staticFile, useVideoConfig } from "remotion";
import shapesData from "../shapesData.json";
import CACOS from "./mapaCacos.json";
import { quebraBoa } from "../brand/quebraDeLinha";
import { fontFamily } from "../fonts";
import { Icone } from "../brand/Icone";
import { cor } from "../brand/theme";
import { F03, F10, F11, F17, ListaMidia, LISTA, MATERIAS, Materia, MoscaF, ModoMascara, TelaDividida, TransicaoAto, Ilustra19, BONECOS } from "./Familias";
import { GRAFICOS, GraficoComparativo } from "./Graficos";
import { L07, L12, L16, L18, L24, L31, L37, L38, L39, L40 } from "./Letterings";
import { JULIANO, MARINA, Painel, ret } from "./Hibrida";
import { EM_TELA, Entra, prog, Surge, useT } from "./Movimento";
import { AReceber, Fundo, T, X } from "./Storyboard";

/*
 * Retrospectiva 2026 · STORYBOARD DE MOTION.
 * Cada cena animada do roteiro técnico final vira uma composição curta (RET-2026-M-<cena>) com a
 * entrada real; o storyboard tira 4 quadros-chave de cada uma (scripts/storyboard-motion.mjs).
 * O estado assentado é o layout aprovado. Tempos provisórios: o corte das falas define o tempo final.
 * Copy: só o roteiro. Material não recebido aparece como etiqueta "a receber".
 */

/* ---------------------------------------------------------------- transições */

const LOJA = { src: "projects/retrospectiva-2026/midia/ilustracoes/loja-agi.png", w: 560, h: (560 * 1002) / 1400 };
export const Ilustra05: React.FC = () => {
  const t = useT();
  const junta = prog(t, 44, 20, EM_TELA);
  const some = 1 - prog(t, 58, 8);
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => {
        const x = 960 + (i - 2) * 220 - 70;
        return (
          <Surge key={i} em={16 + [0, 3, 5, 7, 8][i]} cx={x + 70} cy={760} dur={16}>
            <div style={{ position: "absolute", left: x, top: 690, translate: `${(960 - 70 - x) * junta}px 0`, opacity: some }}>
              <Icone arquivo="brand/icons/novos/store.svg" cor={i % 2 ? cor.verde : cor.azul} tamanho={140} />
            </div>
          </Surge>
        );
      })}
      {/* as lojas se juntam e viram a ilustração oficial da loja Agibank */}
      <Surge em={60} cx={960} cy={560 + LOJA.h / 2}>
        <Img src={staticFile(LOJA.src)} style={{ position: "absolute", left: 960 - LOJA.w / 2, top: 560, width: LOJA.w, height: LOJA.h }} />
      </Surge>
    </>
  );
};

/**
 * Rodada 4 · cena 05: a câmera começa fechada numa loja e abre revelando a tela cheia de lojas (todas nascem verdes e
 * viram azul Agibank em onda, do centro para fora). As lojas se afastam e a do centro vira a ilustração oficial, grande.
 */
const GRADE = { cols: 9, rows: 5, dx: 216, dy: 204, tam: 150 };
const LOJAS = Array.from({ length: GRADE.cols * GRADE.rows }, (_, i) => {
  const c = i % GRADE.cols;
  const r = Math.floor(i / GRADE.cols);
  const x = 960 + (c - (GRADE.cols - 1) / 2) * GRADE.dx;
  const y = 540 + (r - (GRADE.rows - 1) / 2) * GRADE.dy;
  return { x, y, d: Math.hypot(x - 960, (y - 540) * 1.2) };
});
const LOJA_G = { w: 900, h: (900 * 1002) / 1400 };
export const Ilustra05Lojas: React.FC = () => {
  const t = useT();
  const { fps } = useVideoConfig();
  const abre = prog(t, 4, 70, Easing.bezier(0.45, 0, 0.15, 1));
  const s = 3.2 + (1 - 3.2) * abre;
  const vira = 92; // rodada 5: as lojas se juntam no centro e formam a ilustração (nenhuma sai da tela)
  const junta = 18;
  const forma = vira + junta - 4; // a ilustração nasce quando as lojas chegam
  const ilu = spring({ frame: t - forma, fps, config: { damping: 12, stiffness: 130, mass: 0.8 } });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transformOrigin: "960px 540px", transform: `scale(${s})` }}>
        {LOJAS.map(({ x, y, d }, i) => {
          const centro = d === 0;
          const nasce = prog(t, centro ? 0 : 6 + (d / 100) * 2.6, 12, Easing.bezier(0.34, 1.56, 0.64, 1));
          if (nasce <= 0) return null;
          const acende = prog(t, 26 + (d / 100) * 3.2, 12, EM_TELA);
          // as mais próximas partem primeiro; todas chegam juntas ao centro
          const vai = prog(t, vira + (d / 1100) * 4, junta - (d / 1100) * 4, Easing.bezier(0.6, 0, 0.3, 1));
          if (t >= forma + 3) return null; // a ilustração assume o lugar
          const k = centro ? 1 + 0.4 * vai : 1 - 0.65 * vai;
          const fx = (960 - x) * vai;
          const fy = (540 - y) * vai;
          return (
            <div
              key={i}
              style={{
                position: "absolute", left: x - GRADE.tam / 2 + fx, top: y - GRADE.tam / 2 + fy,
                transform: `scale(${(0.4 + 0.6 * nasce) * k})`, transformOrigin: "50% 50%",
                zIndex: centro ? 2 : 1,
              }}
            >
              <Icone arquivo="brand/icons/novos/store.svg" cor={interpolateColors(acende, [0, 1], [cor.verde, cor.azul])} tamanho={GRADE.tam} />
            </div>
          );
        })}
      </AbsoluteFill>
      {t >= forma ? (
        <Img
          src={staticFile(LOJA.src)}
          style={{
            position: "absolute", left: 960 - LOJA_G.w / 2, top: 540 - LOJA_G.h / 2, width: LOJA_G.w, height: LOJA_G.h,
            transform: `scale(${0.2 + 0.8 * ilu})`, transformOrigin: "50% 50%",
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/**
 * Revisão 3 · cena 28: o mapa é preenchido por cacos (formas oficiais pequenas, giradas). Eles acendem a partir do
 * Brasil, nascem em azul médio e viram azul Agibank, até o mundo todo ficar azul (referência: mapa do "Welcome to Nu").
 * Células amostradas da máscara do mapa-múndi em mapaCacos.json (gerado uma vez a partir do PNG).
 */
const MAPA = { x: 390, y: 430, w: 1140 };
const KM = MAPA.w / 1800;
const BRASIL: [number, number] = [550, 860];
export const FOCO_BRASIL: [number, number] = [MAPA.x + BRASIL[0] * KM, MAPA.y + BRASIL[1] * KM];
const CACO = 18;
export const Ilustra28: React.FC = () => {
  const t = useT();
  return (
    <svg width={1920} height={1400} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {CACOS.celulas.map(([u, v, f, r], i) => {
        const d = Math.hypot(u - BRASIL[0], (v - BRASIL[1]) * 1.15);
        const em = 20 + (d / 1500) * 50 + ((i * 7) % 5);
        const nasce = prog(t, em, 9);
        if (nasce <= 0) return null;
        const acende = prog(t, em + 14, 12, EM_TELA);
        const forma = shapesData[CACOS.formas[f] as keyof typeof shapesData];
        const e = (CACO / Math.max(forma.w, forma.h)) * (0.4 + 0.6 * nasce);
        return (
          <path
            key={i}
            d={forma.d}
            fill={interpolateColors(acende, [0, 1], [cor.azulMedio, cor.azul])}
            transform={`translate(${MAPA.x + u * KM} ${MAPA.y + v * KM}) rotate(${r}) scale(${e}) translate(${-forma.w / 2} ${-forma.h / 2})`}
          />
        );
      })}
    </svg>
  );
};

/**
 * Rodada 5 · cena 19 (referência: mapa do "Welcome to Nu"): câmera fechada no Brasil ainda apagado (azul médio);
 * o país acende numa onda do centro para as bordas com um impulso de câmera, os bonequinhos pipocam do centro
 * para fora e a câmera abre até o mapa inteiro.
 */
const BR19 = { x: 710, y: 290, s: 500 };
const ORDEM19 = BONECOS.map((q, i) => ({ i, d: Math.hypot(q[0] - 260, q[1] - 230) })).sort((a, b) => a.d - b.d).map((o) => o.i);
export const Ilustra19Acende: React.FC = () => {
  const t = useT();
  const { fps } = useVideoConfig();
  const onda = prog(t, 4, 24, Easing.bezier(0.3, 0, 0.2, 1));
  const impulso = Math.sin(Math.PI * prog(t, 8, 16, Easing.inOut(Easing.sin)));
  const abre = prog(t, 30, 70, Easing.bezier(0.45, 0, 0.15, 1));
  const deriva = 1 + 0.03 * prog(t, 100, 120, Easing.linear);
  const esc = (2.5 + (1 - 2.5) * abre) * (1 + 0.12 * impulso) * deriva;
  const mapa = (c: string, clip?: string) => (
    <div style={{ position: "absolute", left: BR19.x, top: BR19.y, width: BR19.s, height: BR19.s, clipPath: clip }}>
      <Icone arquivo="brand/icons/novos/brazil-map.svg" cor={c} tamanho={BR19.s} />
    </div>
  );
  return (
    <AbsoluteFill style={{ transformOrigin: "960px 540px", transform: `scale(${esc})` }}>
      {mapa(cor.azulMedio)}
      {onda > 0 ? mapa(cor.azul, `circle(${(onda * 380).toFixed(1)}px at 250px 260px)`) : null}
      {BONECOS.map(([x, y], i) => {
        const em = 26 + Math.round(9 * Math.sqrt(ORDEM19.indexOf(i)));
        if (t < em) return null;
        const k = spring({ frame: t - em, fps, config: { damping: 9, stiffness: 230, mass: 0.6 } });
        return (
          <div key={i} style={{ position: "absolute", left: BR19.x + x - 18, top: BR19.y + y - 18, transform: `translateY(${(1 - k) * 14}px) scale(${k})`, transformOrigin: "50% 100%" }}>
            <Icone arquivo="brand/icons/user.svg" cor={i % 3 === 0 ? cor.branco : cor.verde} tamanho={36} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * Câmera das transições cheias (revisão 3): começa fechada num detalhe (`foco`, em `de` vezes) e abre até o
 * conjunto; depois segue num avanço lento para a tela nunca ficar parada. Coordenadas da ilustração.
 */
export const Camera: React.FC<{ foco: [number, number]; de: number; em?: number; dur?: number; centro?: [number, number]; children: React.ReactNode }> = ({
  foco, de, em = 6, dur = 90, centro = [960, 670], children,
}) => {
  const t = useT();
  const p = prog(t, em, dur, Easing.bezier(0.45, 0, 0.15, 1));
  const deriva = 1 + 0.035 * prog(t, em + dur * 0.6, 120, Easing.linear);
  const s = (de + (1 - de) * p) * deriva;
  const fx = foco[0] + (centro[0] - foco[0]) * p;
  const fy = foco[1] + (centro[1] - foco[1]) * p;
  return (
    <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${centro[0] - fx * s}px, ${centro[1] - fy * s}px) scale(${s})` }}>
      {children}
    </AbsoluteFill>
  );
};

export const Ilustra35: React.FC = () => {
  const t = useT();
  const S = 400;
  const aceno = 7 * Math.sin(((t - 34) / 24) * 2 * Math.PI) * prog(t, 34, 10);
  return (
    <Surge em={18} cx={960} cy={760}>
      <div style={{ position: "absolute", left: 960 - S / 2, top: 500, rotate: `${aceno}deg`, transformOrigin: "50% 100%" }}>
        <Icone arquivo="brand/icons/novos/robot.svg" cor={cor.azul} tamanho={S} />
      </div>
    </Surge>
  );
};

const M05: React.FC = () => <TransicaoAto fundo={MARINA}><Ilustra05 /></TransicaoAto>;
const M19: React.FC = () => <TransicaoAto><Ilustra19 /></TransicaoAto>;
const M28: React.FC = () => <TransicaoAto><Ilustra28 /></TransicaoAto>;
const M35: React.FC = () => <TransicaoAto><Ilustra35 /></TransicaoAto>;

/* ------------------------------------------------------- tela dividida / mídia */

const PLACE = cor.azulMedio;
/** Cena 14: máscara; os cortes das campanhas entram no Premiere, por baixo do .mov com alfa. */
const M14: React.FC<{ modo?: ModoMascara }> = ({ modo }) => (
  <TelaDividida
    modo={modo}
    paineis={[
      { c: PLACE, rotulo: "campanha Simone · vídeo no Premiere" },
      { c: PLACE, rotulo: "SJ da Thay · vídeo no Premiere" },
      { c: PLACE, rotulo: "Santos · vídeo no Premiere" },
    ]}
  />
);

/** Cena 27: feiras na tela dividida + manchete simulada no mesmo card das matérias (cenas 46/47). */
const MANCHETE = "Agibank é a empresa mais desejada para se trabalhar entre os estudantes de Campinas.";
const VEICULO_27 = "Ranking FACAMP 2026";
const M27: React.FC<{ modo?: ModoMascara }> = ({ modo }) => {
  const c = { x: 460, y: 330, w: 1000, h: 420 };
  const card = (
    <Surge em={30} cx={960} cy={c.y + c.h / 2}>
      <Painel pts={ret(c.x, c.y, c.w, c.h)} r={16} c={cor.branco}>
        <div style={{ position: "absolute", left: c.x + 60, top: c.y + 56, height: 60, display: "flex", alignItems: "center", fontFamily, fontSize: 40, fontWeight: 800, color: cor.azul }}>
          {VEICULO_27}
        </div>
        <div style={{ position: "absolute", left: c.x + 60, top: c.y + 150, width: c.w - 120, fontFamily, fontSize: 54, fontWeight: 700, lineHeight: 1.12, color: cor.azulEscuro }}>
          {quebraBoa(MANCHETE)}
        </div>
      </Painel>
    </Surge>
  );
  if (typeof modo === "number") return <TelaDividida modo={modo} paineis={[]} />;
  return (
    <TelaDividida
      modo={modo}
      paineis={[{ c: PLACE, rotulo: "feira · vídeo no Premiere" }, { c: PLACE, rotulo: "feira · vídeo no Premiere" }, { c: PLACE, rotulo: "feira · vídeo no Premiere" }]}
    >
      {card}
    </TelaDividida>
  );
};

/** Recorte 02 (cena 34): Finsiders Brasil, os dois primeiros parágrafos da matéria, sem edição. */
export const RECORTE_02 = {
  veiculo: "Finsiders Brasil",
  paragrafos: [
    "A edição de 2026 da FinTech Magazine, publicada neste mês, colocou cinco empresários ligados ao Brasil entre os 100 maiores líderes globais de fintechs. A lista reúne executivos de empresas de pagamentos, bancos digitais, crédito, infraestrutura financeira, criptomoedas e tecnologia.",
    "David Vélez, do Nubank, ficou em 5º lugar. Pedro Franceschi, da Brex, apareceu em 29º. Marcelo Kalim, do C6 Bank, ficou em 34º. Pedro Arnt, da dLocal, ocupou a 36ª posição. Marciano Testa, do Agibank, apareceu em 70º. No topo está Pony Ma, cofundador e presidente do conselho e CEO da Tencent, seguido por Patrick Collison, da Stripe, e Ryan McInerney, da Visa (veja a lista completa no fim deste texto).",
  ],
};

const M34: React.FC = () => {
  const R1 = { y: 160, h: 230 };
  const R2 = { y: 410, h: 520 };
  const c1 = ret(LISTA.x, R1.y, LISTA.w, R1.h);
  const c2 = ret(LISTA.x, R2.y, LISTA.w, R2.h);
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <Entra em={0}>
        <T x={X} y={420} tam={76} peso={700} c={cor.azul} w={720} lh={1.05}>se conquista, evolui e fica marcado ao redor do mundo.</T>
      </Entra>
      <Surge em={8} cx={LISTA.x + LISTA.w / 2} cy={R1.y + R1.h / 2}>
        <Painel pts={c1} c={cor.branco}>
          <div style={{ position: "absolute", left: LISTA.x, top: R1.y, width: LISTA.w, height: R1.h }}>
            <AReceber texto="recorte 01 · manchete · a confirmar" c={cor.azul} />
          </div>
        </Painel>
      </Surge>
      <Surge em={16} cx={LISTA.x + LISTA.w / 2} cy={R2.y + R2.h / 2}>
        <Painel pts={c2} c={cor.branco}>
          <div style={{ position: "absolute", left: LISTA.x + 48, top: R2.y + 40, width: LISTA.w - 96, fontFamily, color: cor.azulEscuro }}>
            <div style={{ fontSize: 30, fontWeight: 800, color: cor.azul, marginBottom: 18 }}>{RECORTE_02.veiculo}</div>
            {RECORTE_02.paragrafos.map((p) => (
              <p key={p.slice(0, 12)} style={{ margin: "0 0 14px", fontSize: 24, fontWeight: 400, lineHeight: 1.32 }}>{quebraBoa(p)}</p>
            ))}
          </div>
        </Painel>
      </Surge>
      <MoscaF />
    </AbsoluteFill>
  );
};

/** Lista de mídia animada: linhas em cascata; depois cada matéria abre no card, uma de cada vez. */
const PASSO_MIDIA = 36;
const MidiaAnimada: React.FC<{ frase: string; itens: Materia[] }> = ({ frase, itens }) => {
  const t = useT();
  const ab = itens.map((_, i) => {
    const abre = prog(t, 18 + i * PASSO_MIDIA, 14, EM_TELA);
    const fecha = i < itens.length - 1 ? prog(t, 18 + (i + 1) * PASSO_MIDIA, 14, EM_TELA) : 0;
    return abre - fecha;
  });
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <Entra em={0}>
        <T x={X} y={420} tam={76} peso={700} c={cor.azul} w={720} lh={1.05}>{frase}</T>
      </Entra>
      <ListaMidia itens={itens} ativo={-1} aberturas={ab} />
      <MoscaF />
    </AbsoluteFill>
  );
};
const M46: React.FC = () => (
  <MidiaAnimada frase="pelos principais investidores do mundo," itens={[MATERIAS.g1, MATERIAS.bloombergNyse, MATERIAS.finsiders, MATERIAS.forbes, MATERIAS.infomoney]} />
);
const M47: React.FC = () => (
  <MidiaAnimada frase="além da comprovação da solidez da nossa governança." itens={[MATERIAS.bloombergConsignado, MATERIAS.brazilJournal, MATERIAS.neofeed]} />
);

const M02: React.FC = () => <F03 />;
void JULIANO;

/* ------------------------------------------------------------------- roteiro */

export type CenaM = {
  id: string;
  cena: string;
  nome: string;
  familia: string;
  /** composição já existente (logo, costura); senão, RET-2026-M-<id> com o componente C */
  comp?: string;
  C?: React.FC;
  dur: number;
  chaves: number[];
  tela: string;
  audio: string;
  passos: [number, string][];
  elenco: string;
  obs?: string;
};

const g = (c: string) => GRAFICOS.find((x) => x.cena === c)!;
const Graf = (c: string): React.FC => {
  const G: React.FC = () => <GraficoComparativo g={g(c)} />;
  return G;
};

const P_GRAF: [number, string][] = [
  [0, "Bases entram (2025, depois 2026), fade + sobe."],
  [6, "Colunas sobem de trás do corte diagonal; os números contam junto, no mesmo ritmo."],
  [34, "Seta verde e crescimento entram; o percentual conta."],
  [40, "Título entra embaixo do crescimento."],
  [46, "Rodapé com o período, quando houver."],
];
const E_GRAF = "Lead: colunas + números. Support: crescimento e título. Static: fundo cinza claro e mosca.";
const C_GRAF = [6, 20, 40, 95];

const P_FAIXA = (rotulo: boolean, sub: boolean, rodape: boolean): [number, string][] => [
  [0, "Faixa verde varre da esquerda para a direita; a azul vem logo atrás (cascata)."],
  ...(rotulo ? ([[10, "Rótulo sobe."]] as [number, string][]) : []),
  [rotulo ? 14 : 10, "Número sobe e conta de 0."],
  [rotulo ? 22 : 18, "Complemento sobe colado no número."],
  ...(sub ? ([[24, "Segunda linha sobe."]] as [number, string][]) : []),
  ...(rodape ? ([[rotulo ? 34 : 30, "Rodapé entra por último."]] as [number, string][]) : []),
];
const E_FAIXA = "Lead: número. Support: rótulo, complemento, rodapé. Decoration: faixas (só varrem uma vez). Static: fundo e mosca.";
const C_FAIXA = [8, 18, 32, 83];

const P_HEROI: [number, string][] = [
  [0, "Frase de entrada sobe."],
  [6, "Box surge (fade + escala 0.95→1); o número conta de 0."],
  [22, "Complemento sobe, centralizado na largura do box."],
];
const E_HEROI = "Lead: número no box. Support: frases de cima e de baixo. Static: fundo e mosca.";

export const CENAS_M: CenaM[] = [
  {
    id: "00", cena: "00–01", nome: "Abertura · agi → quadrado → tela cheia", familia: "Logo", comp: "RET-2026-Abertura-Agi", dur: 104, chaves: [12, 46, 70, 100],
    tela: "agi positivo no cinza claro; b-roll das cenas de 0:00 a 0:23", audio: "[ V.O Marciano com IA ] Muitas pessoas não se sentem vistas…",
    passos: [[0, "agi sobe de uma máscara no centro."], [16, "Pingo do i entra."], [36, "agi voa para a mosca."], [40, "Quadrado com o b-roll sobe."], [66, "Quadrado vira retângulo de tela cheia."]],
    elenco: "Lead: logo, depois o quadrado. Static: fundo cinza claro.", obs: "Animação de logo pede aprovação.",
  },
  {
    id: "F", cena: "02…49", nome: "Falas em tela cheia + GC", familia: "Fala", C: M02, dur: 48, chaves: [0, 14, 20, 47],
    tela: "nome e cargo (GC) na primeira aparição de cada pessoa", audio: "[ Juliano ] Por isso, o nosso propósito é claro…",
    passos: [[0, "Corte seco para a fala em tela cheia; mosca negativa."], [12, "Nome sobe (Graziella Rigotti)."], [16, "Cargo sobe."]],
    elenco: "Lead: pessoa (vídeo). Support: GC. Static: mosca.", obs: "Vale para 02, 03, 04, 06, 10, 20, 29, 33, 36, 41, 43–45, 48 e 49. GCs: Marciano Testa (Founder e CEO do Agibank), Marina Zelante (Gerente Executiva Nacional de Vendas), Graziella Rigotti (Gerente de Cultura e Workplace). Juliano saiu do vídeo: as falas dele foram redistribuídas entre Marina e Grazi.",
  },
  {
    id: "C", cena: "fala ↔ dado", nome: "Costura retângulo ↔ quadrado", familia: "Transição", comp: "RET-2026-Transicao-Quadrado", dur: 210, chaves: [22, 58, 142, 190],
    tela: "—", audio: "a fala continua em OFF por baixo do dado",
    passos: [[0, "A fala em tela cheia encolhe para o quadrado."], [40, "O quadrado sai e o dado entra."], [142, "O dado sai; o quadrado volta e cresce para a tela cheia."]],
    elenco: "Lead: quadrado com a fala. Static: fundo e mosca.", obs: "O animatic ainda mostra as colunas antigas; troca pelo gráfico novo no motion final.",
  },
  {
    id: "05", cena: "05", nome: "Transição · lojas viram uma loja", familia: "Transição", C: M05, dur: 96, chaves: [10, 30, 54, 92],
    tela: "Várias Lojas ficam lado a lado, enfileiradas. Depois, com uma animação elas se juntam e formam o desenho de uma Loja.", audio: "[ Só trilha ]",
    passos: [[0, "Faixas azul, verde e branca sobem em cascata sobre o fim da fala."], [16, "Lojas entram enfileiradas, da esquerda para a direita."], [44, "As lojas deslizam e se juntam no centro."], [60, "Viram a ilustração oficial da loja Agibank."]],
    elenco: "Lead: ilustração. Decoration: faixas. Static: mosca.", obs: "Ícones oficiais store; ilustração 06_Loja_Agi_externa_final. Fundo = último quadro da cena 04.",
  },
  { id: "07", cena: "07", nome: "Reclame AQUI · 90%", familia: "Lettering · faixa", C: L07, dur: 84, chaves: C_FAIXA, tela: "Reclame AQUI · 90% dos problemas resolvidos · *Novembro/25 a outubro/26", audio: "[ OFF Grazi ] Tá no cafezinho, no bolo", passos: P_FAIXA(true, false, true), elenco: E_FAIXA },
  { id: "08", cena: "08", nome: "Total NPS", familia: "Gráfico", C: Graf("08"), dur: 96, chaves: C_GRAF, tela: "Total NPS · 2025 72 · 2026 77 · ⭡ 7% · *Janeiro/25 a novembro/26", audio: "[ OFF Grazi ] e nas pessoas que conversam e conhecem o cliente pelo nome.", passos: P_GRAF, elenco: E_GRAF },
  { id: "09", cena: "09", nome: "Ranking de reclamações BCB", familia: "Gráfico", C: Graf("09"), dur: 96, chaves: C_GRAF, tela: "Ranking de reclamações BCB · 8ª posição → 27ª posição · ↓ 19 posições · *3T25 vs. 3T26", audio: "[ OFF Grazi ] e conhecem o cliente pelo nome.", passos: P_GRAF, elenco: E_GRAF, obs: "Seta para baixo: cair no ranking de reclamações é bom." },
  { id: "11", cena: "11", nome: "Clientes ativos", familia: "Gráfico", C: Graf("11"), dur: 96, chaves: C_GRAF, tela: "Clientes ativos · 6,3 mi. → 8,3 mi. · ⭡ 29% · *3T25 vs. 3T26", audio: "[ OFF Marina ] alcançando resultados", passos: P_GRAF, elenco: E_GRAF },
  { id: "12", cena: "12", nome: "77% de originação bruta", familia: "Lettering · faixa", C: L12, dur: 84, chaves: C_FAIXA, tela: "77% a mais de originação bruta · *3T25 vs. 3T26", audio: "[ OFF Marina ] e marcos históricos,", passos: P_FAIXA(false, false, true), elenco: E_FAIXA },
  { id: "13", cena: "13", nome: "Carteira de crédito", familia: "Gráfico", C: Graf("13"), dur: 96, chaves: C_GRAF, tela: "Carteira de crédito · R$ 34,4 bilhões → R$ 38,8 bilhões · ⭡ 12% · *3T25 vs. 3T26", audio: "[ Só trilha ]", passos: P_GRAF, elenco: E_GRAF },
  {
    id: "14", cena: "14", nome: "Tela dividida · campanhas", familia: "Tela dividida", C: M14, dur: 72, chaves: [6, 14, 30, 71],
    tela: "cortes das campanhas da Simone, SJ da Thay e Santos (takes e mídia)", audio: "[ OFF Grazi ] chegando a milhares de casas por todo o país",
    passos: [[0, "Painéis entram pela borda, alternando cima/baixo (o do meio vem de baixo)."], [26, "Cortes rápidos dentro de cada painel, fora de sincronia entre si."]],
    elenco: "Lead: vídeos. Static: mosca.", obs: "Máscara: os cortes das campanhas entram no Premiere, por baixo do .mov com alfa.",
  },
  { id: "15", cena: "15", nome: "Curva Agi+", familia: "Gráfico · curva", C: F10, dur: 108, chaves: [6, 30, 52, 107], tela: "Agi+ (mesmo gráfico do relatório de resultados)", audio: "[ OFF Juliano ] e fortalecendo a nossa forma de agilizar,", passos: [[0, "Título e \"(em milhares)\" sobem."], [8, "250K+ e o rótulo do 2T26 entram."], [10, "A curva desenha da esquerda para a direita."], [50, "700K+ e o rótulo do 3T26 entram quando a curva chega."], [58, "Box verde ~3x surge."]], elenco: "Lead: curva. Support: valores e rótulos. Static: eixo, fundo e mosca." },
  { id: "16", cena: "16", nome: "Open finance, CDB e carteiras digitais", familia: "Lettering · pílulas", C: L16, dur: 72, chaves: [4, 14, 26, 71], tela: "Open finance, CDB e carteiras digitais para todos os clientes", audio: "[ OFF Juliano ] acolher e atender cada um.", passos: [[0, "Pílula 1 surge."], [10, "Pílula 2 surge."], [16, "\"e\" entra."], [20, "Pílula 3 surge."], [34, "Frase de baixo sobe."]], elenco: "Lead: pílulas, uma por batida. Support: frase. Static: fundo e mosca.", obs: "As batidas (0 · 10 · 20) acompanham o áudio editado." },
  { id: "17", cena: "17", nome: "Funding", familia: "Gráfico", C: Graf("17"), dur: 96, chaves: C_GRAF, tela: "Funding · R$ 35,3 bi. → R$ 40,8 bi. · ⭡ 15% · *3T25 vs. 3T26", audio: "[ OFF Juliano ] Afinal, o cliente é o nosso principal ativo…", passos: P_GRAF, elenco: E_GRAF },
  { id: "18", cena: "18", nome: "FIDC Agibank III", familia: "Lettering · faixa", C: L18, dur: 84, chaves: C_FAIXA, tela: "FIDC Agibank III · R$ 2,1 bilhões", audio: "[ OFF Juliano ] justifica novos investimentos para crescermos juntos.", passos: P_FAIXA(true, false, false), elenco: E_FAIXA },
  {
    id: "19", cena: "19", nome: "Transição · bonequinhos no mapa do Brasil", familia: "Transição", C: M19, dur: 96, chaves: [10, 30, 52, 95],
    tela: "Milhares de bonequinhos de pessoas acendendo ao redor do mapa do Brasil.", audio: "[ Só trilha ]",
    passos: [[0, "Faixas sobem em cascata."], [18, "Mapa do Brasil surge."], [28, "Bonequinhos acendem dentro do mapa, do centro para fora, cada vez mais rápido."]],
    elenco: "Lead: mapa e bonequinhos. Decoration: faixas. Static: mosca.",
  },
  { id: "21", cena: "21", nome: "eNPS", familia: "Gráfico", C: Graf("21"), dur: 96, chaves: C_GRAF, tela: "eNPS · 54 → 68 · ⭡ 26%", audio: "[ OFF Marina ] Pessoas que sabem a importância da nossa luta", passos: P_GRAF, elenco: E_GRAF },
  { id: "22", cena: "22", nome: "Inscritos no Programa de Estágio", familia: "Gráfico", C: Graf("22"), dur: 96, chaves: C_GRAF, tela: "Inscritos no Programa de Estágio · 4.437 → 5.540 · ⭡ 25%", audio: "[ OFF Marina ] e que se permitem superar desafios", passos: P_GRAF, elenco: E_GRAF },
  { id: "23", cena: "23", nome: "Treinamentos", familia: "Gráfico", C: Graf("23"), dur: 96, chaves: C_GRAF, tela: "Treinamentos · 176 → 442 · ⭡ 150%", audio: "[ OFF Marina ] para crescer na jornada", passos: P_GRAF, elenco: E_GRAF },
  { id: "24", cena: "24", nome: "Tô de Dono · 421", familia: "Lettering · programa", C: L24, dur: 84, chaves: [8, 18, 32, 83], tela: "Tô de Dono · 421 contemplados em 2026", audio: "[ OFF Marina ] ao lado dos nossos clientes…", passos: [[0, "Logo Tô de Dono sobe de uma máscara (sem distorcer)."], [14, "Box surge; o 421 conta."], [28, "Complemento sobe."]], elenco: "Lead: número. Support: logo do programa e complemento. Static: fundo e mosca.", obs: "Logo positivo derivado; aguarda o oficial." },
  { id: "25", cena: "25", nome: "Pessoas reconhecidas", familia: "Gráfico", C: Graf("25"), dur: 96, chaves: C_GRAF, tela: "Pessoas reconhecidas · 1.726 → 2.133 · ⭡ 23,6%", audio: "[ OFF Juliano ] Porque, aqui, a fórmula é simples:", passos: P_GRAF, elenco: E_GRAF },
  { id: "26", cena: "26", nome: "Promoções", familia: "Gráfico", C: Graf("26"), dur: 96, chaves: C_GRAF, tela: "Promoções · 377 → 557 · ⭡ 47%", audio: "[ OFF Juliano ] você cresce, o Agibank cresce com você.", passos: P_GRAF, elenco: E_GRAF },
  {
    id: "27", cena: "27", nome: "Feiras + manchete simulada", familia: "Tela dividida", C: M27, dur: 96, chaves: [6, 24, 40, 95],
    tela: "Agibank é a empresa mais desejada para se trabalhar entre os estudantes de Campinas. (manchete simulada)", audio: "[ Só trilha ]",
    passos: [[0, "Painéis das feiras entram alternando cima/baixo; cortes rápidos."], [30, "Card da manchete (formato das matérias) surge por cima, no centro."]],
    elenco: "Lead: manchete. Support: vídeos das feiras. Static: mosca.", obs: "Card no mesmo formato das matérias (46/47); veículo: Ranking FACAMP 2026. Máscara: os vídeos das feiras entram no Premiere, por baixo do .mov com alfa.",
  },
  {
    id: "28", cena: "28", nome: "Transição · mapa-múndi", familia: "Transição", C: M28, dur: 96, chaves: [10, 30, 50, 95],
    tela: "Animar um mapa mundi, com vários países acendendo.", audio: "[ Só trilha ]",
    passos: [[0, "Faixas sobem em cascata."], [18, "Mapa-múndi (base vecteezy) surge em azul médio e vai virando azul Agibank."], [34, "Pontos acendem em verde, um a um, recortados pela própria terra."]],
    elenco: "Lead: mapa. Decoration: faixas. Static: mosca.",
  },
  { id: "30", cena: "30", nome: "Lucro líquido", familia: "Gráfico", C: Graf("30"), dur: 96, chaves: C_GRAF, tela: "Lucro líquido · R$ 210 mi. → R$ 276 mi. · ⭡ 31% · *3T25 vs. 3T26", audio: "[ Só trilha ]", passos: P_GRAF, elenco: E_GRAF },
  { id: "31", cena: "31", nome: "10% de market share", familia: "Lettering · faixa", C: L31, dur: 84, chaves: C_FAIXA, tela: "10% de market share · Crédito consignado INSS", audio: "[ Só trilha ]", passos: P_FAIXA(false, true, false), elenco: E_FAIXA },
  { id: "32", cena: "32", nome: "Ratings", familia: "Tabela", C: F11, dur: 72, chaves: [8, 16, 28, 71], tela: "Ratings · AA- → AA · Fitch Ratings, Moody's Local e S&P Global", audio: "[ Só trilha ]", passos: [[0, "Título sobe."], [6, "Linhas entram em cascata (agência + AA-)."], [24, "A evolução (→ AA) surge linha a linha."]], elenco: "Lead: AA. Support: agências e AA-. Static: fundo e mosca.", obs: "Confirmar se AA- → AA vale para as três agências." },
  {
    id: "34", cena: "34", nome: "Recortes da mídia", familia: "Mídia", C: M34, dur: 84, chaves: [4, 12, 22, 83],
    tela: "Recorte 01 (manchete) · Recorte 02 (dois primeiros parágrafos)", audio: "[ Off Juliano ] se conquista, evolui e fica marcado ao redor do mundo.",
    passos: [[0, "Frase sobe."], [8, "Recorte 01 surge."], [16, "Recorte 02 surge."]],
    elenco: "Lead: recortes. Support: frase. Static: fundo e mosca.", obs: "Recorte 02: Finsiders Brasil (dois primeiros parágrafos, sem edição). Recorte 01 (Revista Fator Brasil): manchete a confirmar, o site não abriu daqui.",
  },
  {
    id: "35", cena: "35", nome: "Transição · robozinho acenando", familia: "Transição", C: M35, dur: 108, chaves: [10, 26, 40, 46],
    tela: "Animar um robozinho acenando para as pessoas que estão assistindo ao vídeo.", audio: "[ Só trilha ]",
    passos: [[0, "Faixas sobem em cascata."], [18, "Robô surge."], [34, "Robô acena: balança ±7° em torno da base, em loop suave."]],
    elenco: "Lead: robô. Decoration: faixas. Static: mosca.",
  },
  { id: "37", cena: "37", nome: "40% dos atendimentos por IA", familia: "Lettering · número-herói", C: L37, dur: 84, chaves: [4, 14, 28, 83], tela: "Hoje, mais de 40% dos nossos atendimentos já são feitos por IA", audio: "[ Off Grazi ] de agilizar jornadas,", passos: P_HEROI, elenco: E_HEROI },
  { id: "38", cena: "38", nome: "Dados 100% no Databricks", familia: "Lettering · número-herói", C: L38, dur: 84, chaves: [4, 14, 28, 83], tela: "Dados 100% centralizados e conversacionais no Databricks", audio: "[ Off Grazi ] de melhorar experiências", passos: P_HEROI, elenco: E_HEROI },
  { id: "39", cena: "39", nome: "AgiFlow", familia: "Lettering · wordmark", C: L39, dur: 72, chaves: [3, 12, 26, 71], tela: "AgiFlow pode acelerar o tempo de entregas de 90 para 15 dias", audio: "[ Off Grazi ] e de ganhar tempo para focar no que realmente importa:", passos: [[0, "Wordmark se escreve da esquerda para a direita (varredura)."], [22, "Frase sobe, centralizada."]], elenco: "Lead: wordmark. Support: frase. Static: fundo e mosca." },
  { id: "40", cena: "40", nome: "AgêncIA · 22 agentes", familia: "Lettering · wordmark", C: L40, dur: 84, chaves: [3, 22, 30, 83], tela: "AgêncIA com 22 agentes atuando juntos", audio: "[ Só trilha ]", passos: [[0, "Wordmark se escreve (varredura)."], [20, "\"com\" sobe."], [24, "Box surge; o 22 conta."], [32, "\"agentes atuando juntos\" sobe."]], elenco: "Lead: wordmark, depois o 22. Support: frase. Static: fundo e mosca." },
  {
    id: "46", cena: "46", nome: "Mídia · IPO na NYSE", familia: "Mídia", C: M46, dur: 200, chaves: [10, 28, 66, 199],
    tela: "Matéria G1 · Bloomberg Línea · Finsiders Brasil · Forbes Brasil · Infomoney (miniatura + headline)", audio: "[ Off Grazi ] pelos principais investidores do mundo,",
    passos: [[0, "Frase sobe."], [4, "Linhas da lista entram em cascata, com o logo de cada veículo."], [18, "A 1ª matéria abre no card (logo · headline · veículo)."], [54, "Ela fecha enquanto a próxima abre; e assim até a última."]],
    elenco: "Lead: card aberto. Support: lista e frase. Static: fundo e mosca.", obs: "Tempo por matéria (1,5 s) depende do áudio editado. Logo Finsiders em texto.",
  },
  {
    id: "47", cena: "47", nome: "Mídia · governança", familia: "Mídia", C: M47, dur: 130, chaves: [10, 28, 66, 129],
    tela: "Bloomberg Línea · Brazil Journal · Neofeed", audio: "[ Off Ju ] além da comprovação da solidez da nossa governança. Tudo isso confirmou que estamos no caminho certo.",
    passos: [[0, "Frase sobe."], [4, "Linhas entram em cascata."], [18, "As matérias abrem uma de cada vez, como na 46."]],
    elenco: "Lead: card aberto. Support: lista e frase. Static: fundo e mosca.", obs: "Logo Brazil Journal em texto. Frase em tela: primeira frase do áudio.",
  },
  { id: "50", cena: "50", nome: "Tela dividida · os dois juntos", familia: "Tela dividida", C: F17, dur: 60, chaves: [4, 12, 22, 59], tela: "—", audio: "[ Os três juntos ] Pode vir, 2027! Estamos prontos!", passos: [[0, "Os dois painéis entram pela borda: o da esquerda de cima, o da direita de baixo."]], elenco: "Lead: pessoas. Static: mosca.", obs: "Revisão: agora só duas pessoas, tela dividida em dois. Máscara: as pessoas entram no Premiere, por baixo do .mov com alfa." },
  {
    id: "51", cena: "51", nome: "Assinatura · Agibank", familia: "Logo", comp: "RET-2026-Assinatura-Agibank", dur: 128, chaves: [12, 40, 70, 120],
    tela: "Assinatura logo Agibank", audio: "Fim da trilha",
    passos: [[4, "Painéis laterais da tela dividida saem (cima e baixo)."], [6, "O painel do meio vira quadrado."], [44, "O quadrado sai para cima; a mosca voa para o centro."], [76, "\"bank\" se revela."], [100, "Pulso final."]],
    elenco: "Lead: logo. Static: fundo cinza claro.", obs: "Animação de logo pede aprovação. Ainda parte da tela dividida em três: acompanhar a cena 50 (agora em dois).",
  },
];

/** Índice serializável (sem os componentes), lido pelo script do storyboard. */
export const IndiceM: React.FC<{ cenas: Omit<CenaM, "C">[] }> = () => null;
/** Cenas com máscara (.mov com alfa para o Premiere): número de painéis de cada uma. */
export const MASCARAS: { id: string; C: React.FC<{ modo?: ModoMascara }>; paineis: number }[] = [
  { id: "14", C: M14, paineis: 3 },
  { id: "27", C: M27, paineis: 3 },
  { id: "50", C: F17, paineis: 2 },
];

export const INDICE_M = CENAS_M.map(({ C, ...resto }) => ({ ...resto, comp: resto.comp ?? `RET-2026-M-${resto.id}`, temC: Boolean(C) }));
