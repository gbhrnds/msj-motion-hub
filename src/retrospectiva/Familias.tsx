import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile } from "remotion";
import { Icone } from "../brand/Icone";
import { cor } from "../brand/theme";
import { fontFamily } from "../fonts";
import { BROLL, GRAZI, JULIANO, MARINA, Painel, ret } from "./Hibrida";
import { Marca } from "./Marca";
import { AReceber, Formas, Fundo, SETA_BAIXO, SETA_CIMA, SETA_DIR, T, W, X } from "./Storyboard";

/*
 * Retrospectiva 2026 · famílias padronizadas (v3).
 *   LOGO      abertura agi · mosca · assinatura Agibank
 *   FALA      tela cheia + GC (nome + cargo, sem barra) · retângulo ↔ quadrado
 *   GRÁFICO   colunas verticais (mesma largura, altura = valor, base zero) + módulo de crescimento
 *             verde · de → para · ranking · curva (Agi+)
 *   TABELA    linhas de módulo de altura fixa (Ratings)
 *   LETTERING número-herói · marca de programa (logo ou wordmark) · pílulas
 *   MÍDIA     card padrão: logo do veículo + headline + nome do veículo
 *   TRANSIÇÃO faixas em cascata + ícone
 * Toda família de dado usa o MESMO cabeçalho, a MESMA linha de base e o MESMO rodapé.
 * Texto: só o copy do roteiro (e as headlines publicadas). Pessoas: frames PROVISÓRIOS.
 */

export const QUADRO_F = 30;
const DIR = 1780;

/* ================================================================ base comum */

/** Mosca: agi no canto superior direito (mesma geometria da assinatura). */
export const MOSCA_F = { altura: 56, cy: 92 };
export const moscaCx = () => DIR - (499.28 * MOSCA_F.altura) / 349.73 / 2;
export const MoscaF: React.FC<{ neg?: boolean }> = ({ neg }) => (
  <Marca altura={MOSCA_F.altura} cx={moscaCx()} cy={MOSCA_F.cy} neg={neg} />
);
const ZONA_MOSCA = { id: "mosca", x: DIR - 90, y: 60, largura: 90, altura: 64 };

/** Cabeçalho único das famílias de dado. */
export const CAB = { y: 150, tam: 56 };
export const Cabecalho: React.FC<{ children: React.ReactNode; dy?: number }> = ({ children, dy = 0 }) => (
  <div style={{ position: "absolute", left: X, top: CAB.y + dy, fontFamily, fontSize: CAB.tam, fontWeight: 500, color: cor.azul, lineHeight: 1.1, display: "flex", alignItems: "center", gap: 18 }}>
    {children}
  </div>
);

export const RodapeF: React.FC<{ children: string; dy?: number }> = ({ children, dy = 0 }) => (
  <T x={X} y={985 + dy} tam={24} c={cor.azul}>{children}</T>
);

/** GC: só texto (nome Bold + cargo Regular), sem barra. */
export const GCF: React.FC<{ nome: string; cargo?: string; dy?: number }> = ({ nome, cargo, dy = 0 }) => (
  <div style={{ position: "absolute", left: X, top: 890 + dy, fontFamily, color: cor.branco, textShadow: "0 1px 16px rgba(0,15,68,.5)" }}>
    <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.1 }}>{nome}</div>
    <div style={{ fontSize: 32, fontWeight: 400, lineHeight: 1.3, opacity: cargo ? 1 : 0.75 }}>{cargo ?? "[cargo a receber]"}</div>
  </div>
);

/* ============================================================ família GRÁFICO */

/** Geometria das colunas: mesma largura; altura proporcional ao valor (base zero). */
export const COL = { base: 880, alt: 440, larg: 480, vao: 44, vaoResultado: 96 };
export const colX = (i: number) => X + i * (COL.larg + COL.vao) + (i >= 2 ? COL.vaoResultado - COL.vao : 0);

export type Coluna = { rotulo?: string; valor: number; texto: string; sufixo?: string; destaque?: boolean };

/** Uma coluna de dado: número acima, rótulo abaixo da linha de base. `p` = crescimento (0..1). */
export const ColunaDado: React.FC<{ i: number; c: Coluna; max: number; p?: number; dy?: number; texto?: string }> = ({
  i,
  c,
  max,
  p = 1,
  dy = 0,
  texto,
}) => {
  const h = Math.max(24, (COL.alt * c.valor * p) / max);
  const x = colX(i);
  const topo = COL.base - h + dy;
  return (
    <>
      <Painel pts={ret(x, topo, COL.larg, COL.base + dy - topo)} c={c.destaque ? cor.azul : cor.branco} />
      <div style={{ position: "absolute", left: x, top: topo - 130, width: COL.larg, fontFamily, color: cor.azul, display: "flex", alignItems: "baseline", gap: 14, opacity: p > 0.05 ? 1 : 0 }}>
        <span style={{ fontSize: (texto ?? c.texto).length > 5 ? 88 : 112, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1, whiteSpace: "nowrap" }}>{texto ?? c.texto}</span>
        {c.sufixo ? <span style={{ fontSize: 40, fontWeight: 400 }}>{c.sufixo}</span> : null}
      </div>
      {c.rotulo ? (
        <T x={x} y={COL.base + 22 + dy} tam={36} peso={c.destaque ? 700 : 400} c={cor.azul}>{c.rotulo}</T>
      ) : null}
    </>
  );
};

/** Módulo de crescimento: sempre verde, sempre a terceira coluna, altura = maior coluna. */
export const ColunaCrescimento: React.FC<{ texto: string; sufixo?: string; seta: string; h: number; dy?: number; p?: number }> = ({
  texto,
  sufixo,
  seta,
  h,
  dy = 0,
  p = 1,
}) => {
  const x = colX(2);
  const hh = Math.max(24, h * p);
  const topo = COL.base - hh + dy;
  return (
    <Painel pts={ret(x, topo, COL.larg, hh)} c={cor.verde}>
      <div style={{ position: "absolute", left: x + 44, top: topo + 44, opacity: p > 0.6 ? 1 : 0 }}>
        <Icone arquivo={seta} cor={cor.azulEscuro} tamanho={84} />
        <div style={{ fontFamily, fontWeight: 800, fontSize: sufixo ? 150 : 170, lineHeight: 1, letterSpacing: "-0.03em", color: cor.azulEscuro, marginTop: 18 }}>{texto}</div>
        {sufixo ? <div style={{ fontFamily, fontWeight: 500, fontSize: 44, color: cor.azulEscuro, marginTop: 6 }}>{sufixo}</div> : null}
      </div>
    </Painel>
  );
};

/** Versão B: duas colunas + "ponte" verde ligando os topos, com o crescimento em destaque. */
const Ponte: React.FC<{ h0: number; h1: number; texto: string }> = ({ h0, h1, texto }) => {
  const xa = colX(0) + COL.larg / 2;
  const xb = colX(1) + COL.larg / 2;
  const ya = COL.base - h0 - 150; // acima do número
  const yb = COL.base - h1 - 150;
  const yTopo = Math.min(ya, yb) - 60;
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M${xa} ${ya} V${yTopo} H${xb} V${yb}`} stroke={cor.verde} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", left: (xa + xb) / 2 - 150, top: yTopo - 64, width: 300, height: 128, borderRadius: 16, backgroundColor: cor.verde, display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
        <Icone arquivo={SETA_CIMA} cor={cor.azulEscuro} tamanho={60} />
        <span style={{ fontFamily, fontWeight: 800, fontSize: 84, color: cor.azulEscuro, letterSpacing: "-0.02em" }}>{texto}</span>
      </div>
    </>
  );
};

export const NPS_COL: Coluna[] = [
  { rotulo: "2025", valor: 72, texto: "72" },
  { rotulo: "2026", valor: 77, texto: "77", destaque: true },
];

const F06: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <Cabecalho>Total NPS</Cabecalho>
    <ColunaDado i={0} c={NPS_COL[0]} max={77} />
    <ColunaDado i={1} c={NPS_COL[1]} max={77} />
    <ColunaCrescimento texto="7%" seta={SETA_CIMA} h={COL.alt} />
    <RodapeF>*Janeiro/25 a novembro/26</RodapeF>
    <MoscaF />
  </AbsoluteFill>
);

/** Versão B (alternativa): ponte de crescimento sobre as colunas. */
const F07: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <Cabecalho>Total NPS</Cabecalho>
    <ColunaDado i={0} c={NPS_COL[0]} max={77} />
    <ColunaDado i={1} c={NPS_COL[1]} max={77} />
    <Ponte h0={(COL.alt * 72) / 77} h1={COL.alt} texto="7%" />
    <RodapeF>*Janeiro/25 a novembro/26</RodapeF>
    <MoscaF />
  </AbsoluteFill>
);

/** Cena 09: só 3T25 e 3T26 + o índice. */
const F08: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <Cabecalho>Ranking de reclamações BCB</Cabecalho>
    <ColunaDado i={0} c={{ rotulo: "3T25", valor: 8, texto: "8ª", sufixo: "posição" }} max={27} />
    <ColunaDado i={1} c={{ rotulo: "3T26", valor: 27, texto: "27ª", sufixo: "posição", destaque: true }} max={27} />
    <ColunaCrescimento texto="19" sufixo="posições" seta={SETA_BAIXO} h={COL.alt} />
    <RodapeF>*3T25 vs. 3T26</RodapeF>
    <MoscaF />
  </AbsoluteFill>
);

/** De → para (sem rótulo de ano no roteiro): a seta oficial ocupa o lugar do rótulo. */
const F09: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <Cabecalho>Lucro líquido</Cabecalho>
    <ColunaDado i={0} c={{ valor: 210, texto: "R$ 210 mi." }} max={276} />
    <ColunaDado i={1} c={{ valor: 276, texto: "R$ 276 mi.", destaque: true }} max={276} />
    <div style={{ position: "absolute", left: colX(1) - COL.vao / 2 - 22, top: COL.base + 26 }}>
      <Icone arquivo={SETA_DIR} cor={cor.azul} tamanho={44} />
    </div>
    <ColunaCrescimento texto="31%" seta={SETA_CIMA} h={COL.alt} />
    <RodapeF>*3T25 vs. 3T26</RodapeF>
    <MoscaF />
  </AbsoluteFill>
);

/* ------------------------------------------------- curva Agi+ (cena 15) */

const AGIMAIS = "brand/logos/agi-mais-positive.svg";
const AGIMAIS_RATIO = 690 / 354.25;
/** Curva de crescimento (área do gráfico e pontos). `p` = quanto da curva já foi desenhado. */
export const CURVA = { x0: X + 40, y0: 840, x1: 1500, y1: 380 };
const pontoCurva = (t: number) => {
  // curva exponencial suave, como no gráfico do relatório
  const x = CURVA.x0 + (CURVA.x1 - CURVA.x0) * t;
  const y = CURVA.y0 - (CURVA.y0 - CURVA.y1) * ((Math.exp(2.4 * t) - 1) / (Math.exp(2.4) - 1));
  return [x, y] as const;
};
export const AgiMaisGrafico: React.FC<{ p?: number }> = ({ p = 1 }) => {
  const n = 60;
  const pts = Array.from({ length: Math.max(2, Math.round(n * p)) }, (_, i) => pontoCurva((i / (n - 1)) * Math.min(1, p) * ((n - 1) / n) * (n / (n - 1))));
  const [xf, yf] = pts[pts.length - 1];
  const [xp, yp] = pts[Math.max(0, pts.length - 4)];
  const ang = Math.atan2(yf - yp, xf - xp);
  const seta = (s: number) => `M${xf - 34 * Math.cos(ang - s)} ${yf - 34 * Math.sin(ang - s)} L${xf} ${yf} L${xf - 34 * Math.cos(ang + s)} ${yf - 34 * Math.sin(ang + s)}`;
  return (
    <>
      <div style={{ position: "absolute", left: X, top: CAB.y - 6, display: "flex", alignItems: "center", gap: 16, fontFamily, fontSize: CAB.tam, fontWeight: 500, color: cor.azul }}>
        Assinantes do
        <Img src={staticFile(AGIMAIS)} style={{ height: 60, width: 60 * AGIMAIS_RATIO }} />
      </div>
      <T x={X} y={CAB.y + 72} tam={32} c={cor.azul}>(em milhares)</T>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M${X} 330 V880 H1600`} stroke={cor.azul} strokeOpacity={0.25} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d={`M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L")}`} stroke={cor.azulEscuro} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {p > 0.96 ? <path d={seta(0.55)} stroke={cor.azulEscuro} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      </svg>
      <T x={X + 30} y={640} tam={120} peso={800} c={cor.azul}>250K+</T>
      {p > 0.9 ? <T x={1250} y={230} tam={120} peso={800} c={cor.azul}>700K+</T> : null}
      <T x={X} y={905} tam={30} peso={700} c={cor.azul}>Call de Resultados 2T26</T>
      <T x={X} y={945} tam={26} c={cor.azul}>5 de Agosto</T>
      <T x={1280} y={905} tam={30} peso={700} c={cor.azul}>Call de Resultados 3T26</T>
      <T x={1280} y={945} tam={26} c={cor.azul}>11 de Novembro</T>
      {/* crescimento: mesmo módulo verde da família */}
      <Painel pts={ret(760, 420, 380, 220)} c={cor.verde}>
        <T x={800} y={448} tam={110} peso={800} c={cor.azulEscuro}>~3x</T>
        <T x={800} y={580} tam={32} peso={500} c={cor.azulEscuro}>Em apenas 3 meses</T>
      </Painel>
    </>
  );
};

const F10: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <AgiMaisGrafico />
    <MoscaF />
  </AbsoluteFill>
);

/* ============================================================== família TABELA */

const AGENCIAS = ["Fitch Ratings", "Moody's Local", "S&P Global"];
const F11: React.FC = () => {
  const h = 150;
  const y0 = 330;
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <Cabecalho>Ratings</Cabecalho>
      {AGENCIAS.map((a, i) => {
        const y = y0 + i * (h + 24);
        return (
          <React.Fragment key={a}>
            <Painel pts={[[X, y], [760, y], [730, y + h], [X, y + h]]} c={cor.branco}>
              <T x={X + 44} y={y + (h - 48) / 2} tam={46} peso={500} c={cor.azul}>{a}</T>
            </Painel>
            <Painel pts={[[780, y], [1180, y], [1150, y + h], [750, y + h]]} c={cor.branco}>
              <T x={840} y={y + (h - 96) / 2} tam={96} peso={300} c={cor.azul}>AA-</T>
            </Painel>
            <div style={{ position: "absolute", left: 1196, top: y + h / 2 - 26 }}>
              <Icone arquivo={SETA_DIR} cor={cor.azul} tamanho={52} />
            </div>
            <Painel pts={ret(1270, y, 510, h)} c={cor.azul}>
              <T x={1320} y={y + (h - 104) / 2} tam={104} peso={800} c={cor.branco}>AA</T>
            </Painel>
          </React.Fragment>
        );
      })}
      <MoscaF />
    </AbsoluteFill>
  );
};

/* =========================================================== família LETTERING */

const F12: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <T x={X} y={220} tam={64} c={cor.azul}>Hoje, mais de</T>
    <Painel pts={[[140, 330], [1080, 330], [1010, 830], [140, 830]]} r={30} c={cor.azul}>
      <T x={200} y={400} tam={380} peso={800} c={cor.branco} lh={1}>40%</T>
    </Painel>
    <T x={1110} y={420} tam={68} peso={500} c={cor.azul} w={680} lh={1.12}>dos nossos atendimentos já são feitos por IA</T>
    <MoscaF />
    <Formas
      tela="F12"
      formas={[{ id: "a", nome: "quadrilateral-13", x: 1420, y: 840, largura: 200, cor: cor.verde, modo: "outline", rotacao: -8 }]}
      zonas={[
        { id: "t0", x: X, y: 220, largura: 400, altura: 80 },
        { id: "p", x: 140, y: 330, largura: 940, altura: 500 },
        { id: "t1", x: 1110, y: 420, largura: 680, altura: 320 },
        ZONA_MOSCA,
      ]}
    />
  </AbsoluteFill>
);

/**
 * Wordmark de programa sem logo: início Light azul, final Bold verde; o pingo de todo "i"
 * fica verde (o "i" é desenhado azul e recebe por cima o pingo verde, recortado da própria letra).
 */
export const Wordmark: React.FC<{ inicio: string; fim: string; tam: number; claro?: boolean }> = ({ inicio, fim, tam, claro }) => {
  const base = claro ? cor.branco : cor.azul;
  const letra = (ch: string, i: number, c: string, peso: number) =>
    ch === "i" ? (
      <span key={i} style={{ position: "relative", display: "inline-block", color: c, fontWeight: peso }}>
        i
        <span style={{ position: "absolute", left: 0, top: 0, color: cor.verde, clipPath: "inset(0 -10% 67% -10%)" }}>i</span>
      </span>
    ) : (
      <span key={i} style={{ fontWeight: peso, color: c }}>{ch}</span>
    );
  return (
    <span style={{ fontFamily, fontSize: tam, lineHeight: 1, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>
      {[...inicio].map((ch, i) => letra(ch, i, base, 300))}
      {[...fim].map((ch, i) => letra(ch, 100 + i, cor.verde, 700))}
    </span>
  );
};

/** Cena 39: AgiFlow (wordmark) + resto da frase do roteiro. */
const F13: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <div style={{ position: "absolute", left: X, top: 250 }}>
      <Wordmark inicio="Agi" fim="Flow" tam={230} />
    </div>
    <T x={X} y={560} tam={76} peso={500} c={cor.azul} w={1300} lh={1.1}>pode acelerar o tempo de entregas de 90 para 15 dias</T>
    <MoscaF />
  </AbsoluteFill>
);

/** Cena 24: programa com logo próprio (Tô de Dono). */
const F14: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.azulEscuro} />
    <Img src={staticFile("brand/logos/to-de-dono-negative.svg")} style={{ position: "absolute", left: X, top: 300, width: 1100 }} />
    <Painel pts={[[X, 560], [900, 560], [860, 820], [X, 820]]} r={30} c={cor.azul}>
      <T x={X + 50} y={590} tam={200} peso={800} c={cor.branco} lh={1}>421</T>
    </Painel>
    <T x={940} y={640} tam={64} peso={500} c={cor.branco} w={760} lh={1.1}>contemplados em 2026</T>
    <MoscaF neg />
  </AbsoluteFill>
);

const F15: React.FC = () => {
  const caixa = (t: string, c: string) => (
    <div key={t} style={{ height: 120, padding: "0 48px", borderRadius: 16, backgroundColor: c, display: "flex", alignItems: "center", fontFamily, fontWeight: 700, fontSize: 68, color: cor.branco }}>{t}</div>
  );
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <div style={{ position: "absolute", left: 0, top: 400, width: W, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
        {caixa("Open finance,", cor.azul)}
        {caixa("CDB", cor.azulMedio)}
        <div style={{ fontFamily, fontSize: 68, color: cor.azul, padding: "0 4px" }}>e</div>
        {caixa("carteiras digitais", cor.azulEscuro)}
      </div>
      <T x={0} y={580} tam={64} c={cor.azul} centro>para todos os clientes</T>
      <MoscaF />
    </AbsoluteFill>
  );
};

/* =============================================================== família MÍDIA */

export type Materia = { veiculo: string; headline: string; logo?: string; logoH?: number; logoFundo?: string };
const LG = "projects/retrospectiva-2026/midia/logos/";
export const MATERIAS: Record<string, Materia> = {
  g1: { veiculo: "G1", headline: "Agibank precifica IPO nos EUA a US$ 12 por ação e estreia na Bolsa de Nova York nesta quarta-feira", logo: LG + "g1.svg", logoH: 64, logoFundo: "#C4170C" },
  bloombergNyse: { veiculo: "Bloomberg Línea", headline: "Agibank estreia após primeiro IPO de empresa brasileira na NYSE desde o Nubank", logo: LG + "bloomberg-linea.png", logoH: 34 },
  finsiders: { veiculo: "Finsiders Brasil", headline: "Agibank capta US$ 240 milhões e estreia na Nyse valendo US$ 1,9 bi" },
  forbes: { veiculo: "Forbes Brasil", headline: "Agibank Movimenta US$ 276 Milhões em Sua Estreia na Bolsa de NY", logo: LG + "forbes-brasil.svg", logoH: 46 },
  infomoney: { veiculo: "InfoMoney", headline: "Agibank lança IPO nos EUA que pode levantar US$ 830 milhões", logo: LG + "infomoney.svg", logoH: 40 },
  bloombergConsignado: { veiculo: "Bloomberg Línea", headline: "Agibank supera turbulência no consignado e volta a crescer com aumento nos empréstimos", logo: LG + "bloomberg-linea.png", logoH: 34 },
  brazilJournal: { veiculo: "Brazil Journal", headline: "Em “founder mode”, Marciano volta ao comando do Agibank" },
  neofeed: { veiculo: "NeoFeed", headline: "Agibank vai além do consignado e busca receita recorrente com assinatura para a baixa renda", logo: LG + "neofeed.png", logoH: 30 },
};

/** Tamanho único do card (todas as cenas de mídia). */
export const CARD = { w: 520, h: 400, tam: 35 };

/** Card padrão de matéria: logo do veículo · headline · nome do veículo. */
export const CardMateria: React.FC<{ m: Materia; x: number; y: number; w?: number; h?: number; tam?: number }> = ({ m, x, y, w = 760, h = 330, tam = 44 }) => (
  <Painel pts={ret(x, y, w, h)} c={cor.branco}>
    <div style={{ position: "absolute", left: x + 44, top: y + 40, height: 64, display: "flex", alignItems: "center" }}>
      {m.logo ? (
        m.logoFundo ? (
          <div style={{ width: 64, height: 64, borderRadius: 12, backgroundColor: m.logoFundo, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Img src={staticFile(m.logo)} style={{ width: 48, height: 48 }} />
          </div>
        ) : (
          <Img src={staticFile(m.logo)} style={{ height: m.logoH ?? 40 }} />
        )
      ) : (
        <span style={{ fontFamily, fontSize: 34, fontWeight: 800, color: "#111111", letterSpacing: "-0.01em" }}>{m.veiculo}</span>
      )}
    </div>
    <div style={{ position: "absolute", left: x + 44, top: y + 130, width: w - 88, fontFamily, fontSize: tam, fontWeight: 700, lineHeight: 1.14, color: cor.azulEscuro }}>
      {m.headline}
    </div>
    <div style={{ position: "absolute", left: x + 44, top: y + h - 58, fontFamily, fontSize: 24, fontWeight: 500, color: cor.azul }}>{m.veiculo}</div>
  </Painel>
);

/** Cena 46: os cinco veículos em cascata (cada card entra subindo, defasado). */
const F16: React.FC = () => {
  const lista = [MATERIAS.g1, MATERIAS.bloombergNyse, MATERIAS.finsiders, MATERIAS.forbes, MATERIAS.infomoney];
  const pos: [number, number][] = [[X, 130], [700, 160], [1260, 130], [420, 580], [980, 620]];
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      {lista.map((m, i) => (
        <CardMateria key={i} m={m} x={pos[i][0]} y={pos[i][1]} w={CARD.w} h={CARD.h} tam={CARD.tam} />
      ))}
      <MoscaF />
    </AbsoluteFill>
  );
};

/* ===================================================== tela dividida e transição */

const F17: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <Painel pts={[[0, 0], [620, 0], [700, 1080], [0, 1080]]} r={0} src={MARINA} foco={[0.62, 0.3]} />
    <Painel pts={[[664, 0], [1290, 0], [1210, 1080], [744, 1080]]} src={JULIANO} foco={[0.35, 0.3]} />
    <Painel pts={[[1334, 0], [1920, 0], [1920, 1080], [1254, 1080]]} r={0} src={GRAZI} foco={[0.4, 0.3]} />
    <MoscaF neg />
  </AbsoluteFill>
);

const F18: React.FC = () => (
  <AbsoluteFill>
    <Painel pts={ret(0, 0, 1920, 1080)} r={0} src={GRAZI} />
    <Painel pts={[[0, 300], [1920, 250], [1920, 1080], [0, 1080]]} r={0} c={cor.azul} />
    <Painel pts={[[90, 384], [1830, 364], [1830, 1080], [90, 1080]]} c={cor.verde} />
    <Painel pts={[[90, 470], [1830, 440], [1830, 1080], [90, 1080]]} c={cor.branco} />
    <div style={{ position: "absolute", left: 760, top: 520 }}>
      <Icone arquivo="brand/icons/novos/brazil-map.svg" cor={cor.azul} tamanho={440} />
    </div>
    {[
      [600, 600], [640, 820], [1250, 560], [1290, 780], [700, 980], [1180, 960],
    ].map(([x, y], i) => (
      <div key={i} style={{ position: "absolute", left: x, top: y - 40 }}>
        <Icone arquivo="brand/icons/user.svg" cor={i % 2 ? cor.azul : cor.verde} tamanho={64} />
      </div>
    ))}
    <MoscaF neg />
  </AbsoluteFill>
);

/* ===================================================================== LOGO */

const F01: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <Painel pts={ret(680, 260, 560, 560)} r={30} c={cor.azul} />
    <Marca altura={200} cx={960} cy={540} neg />
  </AbsoluteFill>
);

const F02: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <Painel pts={ret(680, 260, 560, 560)} r={30} src={BROLL} foco={[0.55, 0.6]} zoom={1.15} />
    <MoscaF />
  </AbsoluteFill>
);

const F03: React.FC = () => (
  <AbsoluteFill>
    <Painel pts={ret(0, 0, 1920, 1080)} r={0} src={JULIANO} />
    <MoscaF neg />
    <GCF nome="Juliano" />
  </AbsoluteFill>
);

const F19: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.azul} />
    <Marca altura={190} cx={960} cy={540} neg bank={1} />
  </AbsoluteFill>
);

const F05: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <Painel pts={ret(680, 260, 560, 560)} r={30} src={GRAZI} foco={[0.45, 0.3]} />
    <MoscaF />
  </AbsoluteFill>
);

export const QUADROS_F: { id: string; familia: string; titulo: string; C: React.FC }[] = [
  { id: "F01", familia: "Logo", titulo: "abertura: agi no quadrado azul", C: F01 },
  { id: "F02", familia: "Logo", titulo: "agi vira mosca; b-roll no quadrado", C: F02 },
  { id: "F03", familia: "Fala", titulo: "tela cheia + GC (nome e cargo)", C: F03 },
  { id: "F05", familia: "Fala", titulo: "retângulo → quadrado", C: F05 },
  { id: "F06", familia: "Gráfico", titulo: "comparativo · versão A (3ª coluna)", C: F06 },
  { id: "F07", familia: "Gráfico", titulo: "comparativo · versão B (ponte)", C: F07 },
  { id: "F08", familia: "Gráfico", titulo: "ranking 3T25 × 3T26 (cena 09)", C: F08 },
  { id: "F09", familia: "Gráfico", titulo: "de → para (cena 30)", C: F09 },
  { id: "F10", familia: "Gráfico", titulo: "curva Agi+ (cena 15)", C: F10 },
  { id: "F11", familia: "Tabela", titulo: "Ratings (cena 32)", C: F11 },
  { id: "F12", familia: "Lettering", titulo: "número-herói (cena 37)", C: F12 },
  { id: "F13", familia: "Lettering", titulo: "wordmark de programa (cena 39)", C: F13 },
  { id: "F14", familia: "Lettering", titulo: "programa com logo (cena 24)", C: F14 },
  { id: "F15", familia: "Lettering", titulo: "pílulas (cena 16)", C: F15 },
  { id: "F16", familia: "Mídia", titulo: "cards de matéria (cena 46)", C: F16 },
  { id: "F17", familia: "Fala", titulo: "tela dividida (cena 50)", C: F17 },
  { id: "F18", familia: "Transição", titulo: "faixas + ícone (cena 19)", C: F18 },
  { id: "F19", familia: "Logo", titulo: "assinatura Agibank (cena 51)", C: F19 },
];

export const RetrospectivaFamilias: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: cor.branco }}>
    {QUADROS_F.map(({ id, C }, i) => (
      <Sequence key={id} from={i * QUADRO_F} durationInFrames={QUADRO_F} name={id}>
        <C />
      </Sequence>
    ))}
  </AbsoluteFill>
);

void AReceber;
