import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile } from "remotion";
import { Icone } from "../brand/Icone";
import { cor } from "../brand/theme";
import { fontFamily } from "../fonts";
import { BROLL, GRAZI, JULIANO, MARINA, Painel, ret } from "./Hibrida";
import { quebraBoa } from "../brand/quebraDeLinha";
import { Marca } from "./Marca";
import { caixa, hDiag, hReta, modulo, VAO, vDiag, vReta } from "./Modulo";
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

/**
 * Geometria das colunas (formato único de módulo, ver Modulo.ts):
 *   cada coluna = MÓDULO DE VALOR (altura proporcional ao valor, base zero, número centralizado)
 *               + MÓDULO-BASE de altura fixa com o ano/período centralizado;
 *   o vão entre valor e base é uma diagonal única que atravessa a fileira inteira;
 *   os vãos entre colunas são diagonais paralelas; a 3ª coluna é o módulo verde de crescimento.
 */
export const COL = { base: 900, alt: 440, larg: 520, vao: VAO, hBase: 96 };
export const colX = (i: number) => X + i * (COL.larg + COL.vao);
const ULTIMA = 2;
/** linha do vão valor/base (mesma para a fileira toda) */
const linhaBase = (dy: number) => hDiag(X, COL.base - COL.hBase + dy);
const linhaValor = (dy: number) => hDiag(X, COL.base - COL.hBase - COL.vao + dy);
const lados = (i: number) => ({
  esq: i > 0 ? vDiag(colX(i), COL.base) : vReta(colX(i)),
  dir: i < ULTIMA ? vDiag(colX(i) + COL.larg, COL.base) : vReta(colX(i) + COL.larg),
});
const yEm = (l: { y0: number; s: number }, x: number) => l.y0 + l.s * x;

export type Coluna = { rotulo?: string; valor: number; texto: string; sufixo?: string; destaque?: boolean };

/** Caixa de conteúdo centralizada sobre um bbox. */
const Centro: React.FC<{ pts: [number, number][]; children: React.ReactNode; col?: boolean; gap?: number; o?: number }> = ({ pts, children, col, gap = 12, o = 1 }) => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return (
    <div style={{ position: "absolute", left: Math.min(...xs), top: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys), display: "flex", flexDirection: col ? "column" : "row", alignItems: "center", justifyContent: "center", gap, fontFamily, opacity: o }}>
      {children}
    </div>
  );
};

/** Uma coluna de dado: módulo de valor (número centralizado) + módulo-base (ano centralizado). */
export const ColunaDado: React.FC<{ i: number; c: Coluna; max: number; p?: number; dy?: number; texto?: string }> = ({
  i,
  c,
  max,
  p = 1,
  dy = 0,
  texto,
}) => {
  const { esq, dir } = lados(i);
  const xm = colX(i) + COL.larg / 2;
  const h = Math.max(24, (COL.alt * c.valor * p) / max);
  const topo = yEm(linhaValor(dy), xm) - h;
  const valor = modulo({ x0: esq.x0 - esq.k * dy, k: esq.k }, { x0: dir.x0 - dir.k * dy, k: dir.k }, hReta(topo), linhaValor(dy));
  const base = modulo({ x0: esq.x0 - esq.k * dy, k: esq.k }, { x0: dir.x0 - dir.k * dy, k: dir.k }, linhaBase(dy), hReta(COL.base + dy));
  const fundo = c.destaque ? cor.azul : cor.branco;
  const tinta = c.destaque ? cor.branco : cor.azul;
  const t = texto ?? c.texto;
  const tam = Math.min(t.length > 5 ? 88 : 112, (h - 28) * 0.9);
  return (
    <>
      <Painel pts={valor} c={fundo} />
      <Centro pts={valor} o={p > 0.05 ? 1 : 0} gap={14}>
        <span style={{ fontSize: tam, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1, whiteSpace: "nowrap", color: tinta }}>{t}</span>
        {c.sufixo ? <span style={{ fontSize: Math.min(40, tam * 0.42), fontWeight: 400, color: tinta, whiteSpace: "nowrap" }}>{c.sufixo}</span> : null}
      </Centro>
      <Painel pts={base} c={fundo} />
      {c.rotulo ? (
        <Centro pts={base}>
          <span style={{ fontSize: 40, fontWeight: c.destaque ? 700 : 500, color: tinta }}>{c.rotulo}</span>
        </Centro>
      ) : null}
    </>
  );
};

/** Módulo de crescimento: sempre verde, sempre a terceira coluna, altura total da fileira; conteúdo centralizado. */
export const ColunaCrescimento: React.FC<{ texto: string; sufixo?: string; seta: string; h: number; dy?: number; p?: number }> = ({
  texto,
  sufixo,
  seta,
  h,
  dy = 0,
  p = 1,
}) => {
  const { esq, dir } = lados(ULTIMA);
  const total = h + COL.vao + COL.hBase;
  const hh = Math.max(24, total * p);
  const pts = modulo({ x0: esq.x0 - esq.k * dy, k: esq.k }, dir, hReta(COL.base + dy - hh), hReta(COL.base + dy));
  return (
    <>
      <Painel pts={pts} c={cor.verde} />
      <Centro pts={pts} col gap={10} o={p > 0.6 ? 1 : 0}>
        <Icone arquivo={seta} cor={cor.azulEscuro} tamanho={84} />
        <div style={{ fontWeight: 800, fontSize: sufixo ? 150 : 170, lineHeight: 1, letterSpacing: "-0.03em", color: cor.azulEscuro }}>{texto}</div>
        {sufixo ? <div style={{ fontWeight: 500, fontSize: 44, color: cor.azulEscuro }}>{sufixo}</div> : null}
      </Centro>
    </>
  );
};

/** Versão B: duas colunas + "ponte" verde ligando os topos, com o crescimento num módulo centralizado. */
const Ponte: React.FC<{ h0: number; h1: number; texto: string }> = ({ h0, h1, texto }) => {
  const xa = colX(0) + COL.larg / 2;
  const xb = colX(1) + COL.larg / 2;
  const ya = yEm(linhaValor(0), xa) - h0 - 24;
  const yb = yEm(linhaValor(0), xb) - h1 - 24;
  const yTopo = Math.min(ya, yb) - 90;
  const caixaP = caixa((xa + xb) / 2 - 160, yTopo - 60, 320, 120, { dir: true });
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M${xa} ${ya} V${yTopo} H${xb} V${yb}`} stroke={cor.verde} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Painel pts={caixaP} c={cor.verde} />
      <Centro pts={caixaP} gap={12}>
        <Icone arquivo={SETA_CIMA} cor={cor.azulEscuro} tamanho={60} />
        <span style={{ fontWeight: 800, fontSize: 84, color: cor.azulEscuro, letterSpacing: "-0.02em" }}>{texto}</span>
      </Centro>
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

/** De → para (cena 30): base com o período do rodapé (3T25 vs. 3T26). */
const F09: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <Cabecalho>Lucro líquido</Cabecalho>
    <ColunaDado i={0} c={{ rotulo: "3T25", valor: 210, texto: "R$ 210 mi." }} max={276} />
    <ColunaDado i={1} c={{ rotulo: "3T26", valor: 276, texto: "R$ 276 mi.", destaque: true }} max={276} />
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
      {/* crescimento: mesmo módulo verde da família, conteúdo centralizado */}
      {(() => {
        const pts = caixa(760, 420, 380, 220, { dir: true });
        return (
          <>
            <Painel pts={pts} c={cor.verde} />
            <Centro pts={pts} col gap={6}>
              <span style={{ fontSize: 110, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.02em", color: cor.azulEscuro }}>~3x</span>
              <span style={{ fontSize: 32, fontWeight: 500, color: cor.azulEscuro }}>Em apenas 3 meses</span>
            </Centro>
          </>
        );
      })()}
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
/** Tabela: mesma fileira de módulos (vãos diagonais paralelos), texto centralizado em cada célula. */
const F11: React.FC = () => {
  const h = 150;
  const y0 = 330;
  const cols = [
    { x: X, w: 620 },
    { x: X + 620 + VAO, w: 440 },
    { x: X + 1080 + 2 * VAO, w: DIR - (X + 1080 + 2 * VAO) },
  ];
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <Cabecalho>Ratings</Cabecalho>
      {AGENCIAS.map((a, i) => {
        const y = y0 + i * (h + VAO);
        const topo = i > 0 ? hDiag(X, y) : hReta(y);
        const base = i < AGENCIAS.length - 1 ? hDiag(X, y + h) : hReta(y + h);
        const cel = (j: number) =>
          modulo(j > 0 ? vDiag(cols[j].x, y0 + 3 * h + 2 * VAO) : vReta(cols[j].x), j < 2 ? vDiag(cols[j].x + cols[j].w, y0 + 3 * h + 2 * VAO) : vReta(cols[j].x + cols[j].w), topo, base);
        return (
          <React.Fragment key={a}>
            <Painel pts={cel(0)} c={cor.branco} />
            <Centro pts={cel(0)}>
              <span style={{ fontSize: 46, fontWeight: 500, color: cor.azul }}>{a}</span>
            </Centro>
            <Painel pts={cel(1)} c={cor.branco} />
            <Centro pts={cel(1)}>
              <span style={{ fontSize: 96, fontWeight: 300, color: cor.azul, lineHeight: 1 }}>AA-</span>
            </Centro>
            <Painel pts={cel(2)} c={cor.azul} />
            <Centro pts={cel(2)} gap={24}>
              <Icone arquivo={SETA_DIR} cor={cor.branco} tamanho={56} />
              <span style={{ fontSize: 104, fontWeight: 800, color: cor.branco, lineHeight: 1 }}>AA</span>
            </Centro>
          </React.Fragment>
        );
      })}
      <MoscaF />
    </AbsoluteFill>
  );
};

/* =========================================================== família LETTERING */

/** Lettering centralizado: frase de entrada · número-herói num módulo grande · complemento. */
const F12: React.FC = () => {
  const painel = caixa(510, 320, 900, 420, { dir: true });
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <T x={0} y={220} tam={64} c={cor.azul} centro>Hoje, mais de</T>
      <Painel pts={painel} r={30} c={cor.azul} />
      <Centro pts={painel}>
        <span style={{ fontSize: 340, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.03em", color: cor.branco }}>40%</span>
      </Centro>
      <T x={0} y={790} tam={68} peso={500} c={cor.azul} centro lh={1.12}>dos nossos atendimentos já são feitos por IA</T>
      <MoscaF />
      <Formas
        tela="F12"
        formas={[{ id: "a", nome: "quadrilateral-13", x: 1560, y: 500, largura: 200, cor: cor.verde, modo: "outline", rotacao: -8 }]}
        zonas={[
          { id: "t0", x: 700, y: 220, largura: 520, altura: 80 },
          { id: "p", x: 510, y: 320, largura: 900, altura: 420 },
          { id: "t1", x: 200, y: 790, largura: 1520, altura: 90 },
          ZONA_MOSCA,
        ]}
      />
    </AbsoluteFill>
  );
};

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

/** Cena 39: AgiFlow (wordmark) + resto da frase do roteiro, centralizados. */
const F13: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <div style={{ position: "absolute", left: 0, top: 330, width: W, textAlign: "center" }}>
      <Wordmark inicio="Agi" fim="Flow" tam={230} />
    </div>
    <T x={0} y={640} tam={76} peso={500} c={cor.azul} centro lh={1.1}>pode acelerar o tempo de entregas de 90 para 15 dias</T>
    <MoscaF />
  </AbsoluteFill>
);

/** Cena 24: programa com logo próprio (Tô de Dono), centralizado. */
const TDD_RATIO = 1847.5 / 331.5;
const F14: React.FC = () => {
  const painel = caixa(710, 470, 500, 250, { dir: true });
  return (
    <AbsoluteFill>
      <Fundo c={cor.azulEscuro} />
      <Img src={staticFile("brand/logos/to-de-dono-negative.svg")} style={{ position: "absolute", left: (W - 1000) / 2, top: 230, width: 1000, height: 1000 / TDD_RATIO }} />
      <Painel pts={painel} r={30} c={cor.azul} />
      <Centro pts={painel}>
        <span style={{ fontSize: 200, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.02em", color: cor.branco }}>421</span>
      </Centro>
      <T x={0} y={770} tam={64} peso={500} c={cor.branco} centro>contemplados em 2026</T>
      <MoscaF neg />
    </AbsoluteFill>
  );
};

/** Pílulas: a mesma fileira de módulos (vãos diagonais), texto centralizado. */
const F15: React.FC = () => {
  const h = 120;
  const y = 400;
  const itens = [
    { t: "Open finance,", w: 520, c: cor.azul },
    { t: "CDB", w: 230, c: cor.azulMedio },
    { t: "carteiras digitais", w: 620, c: cor.azulEscuro },
  ];
  const vaoE = 96; // vão maior para o "e" do roteiro
  const total = itens.reduce((a, b) => a + b.w, 0) + VAO + vaoE;
  const x0 = (W - total) / 2;
  const xs = [x0, x0 + itens[0].w + VAO, x0 + itens[0].w + VAO + itens[1].w + vaoE];
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      {itens.map((it, i) => {
        const pts = caixa(xs[i], y, it.w, h, { esq: i > 0, dir: i < 2 });
        return (
          <React.Fragment key={it.t}>
            <Painel pts={pts} c={it.c} />
            <Centro pts={pts}>
              <span style={{ fontSize: 68, fontWeight: 700, color: cor.branco, whiteSpace: "nowrap" }}>{it.t}</span>
            </Centro>
          </React.Fragment>
        );
      })}
      <Centro pts={caixa(xs[1] + itens[1].w, y, vaoE, h)}>
        <span style={{ fontSize: 68, color: cor.azul }}>e</span>
      </Centro>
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

/** Logo do veículo: monocromático escuro no card aberto, branco na linha fechada (azul). */
const LogoVeiculo: React.FC<{ m: Materia; claro?: boolean; max?: number }> = ({ m, claro, max = 44 }) =>
  m.logo ? (
    m.logoFundo ? (
      <div style={{ width: max + 12, height: max + 12, borderRadius: 12, backgroundColor: m.logoFundo, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Img src={staticFile(m.logo)} style={{ width: max - 4, height: max - 4 }} />
      </div>
    ) : (
      <Img src={staticFile(m.logo)} style={{ height: Math.min(m.logoH ?? 40, max), filter: claro ? "brightness(0) invert(1)" : undefined }} />
    )
  ) : (
    <span style={{ fontFamily, fontSize: 32, fontWeight: 800, letterSpacing: "-0.01em", color: claro ? cor.branco : "#111111" }}>{m.veiculo}</span>
  );

/**
 * Lista de mídia (cenas 46 e 47): frase do roteiro à esquerda; à direita, uma pilha de módulos
 * (mesmo formato, vãos horizontais diagonais). Cada linha fechada mostra o logo do veículo;
 * a linha ativa se abre no card padrão: logo · headline · nome do veículo.
 */
export const LISTA = { x: 1000, w: 780, fechada: 84, aberta: 420 };
export const ListaMidia: React.FC<{ itens: Materia[]; ativo: number; y0?: number }> = ({ itens, ativo, y0 = 160 }) => {
  let y = y0;
  return (
    <>
      {itens.map((m, i) => {
        const h = i === ativo ? LISTA.aberta : LISTA.fechada;
        const pts = modulo(vReta(LISTA.x), vReta(LISTA.x + LISTA.w), i > 0 ? hDiag(LISTA.x, y) : hReta(y), i < itens.length - 1 ? hDiag(LISTA.x, y + h) : hReta(y + h));
        const yi = y;
        y += h + VAO;
        const aberto = i === ativo;
        return (
          <React.Fragment key={i}>
            {aberto ? (
              <div style={{ position: "absolute", left: LISTA.x - 56, top: yi + h / 2 - 15 }}>
                <Icone arquivo="brand/icons/triangle-up.svg" cor={cor.verde} tamanho={30} style={{ rotate: "90deg" }} />
              </div>
            ) : null}
            <Painel pts={pts} c={aberto ? cor.branco : cor.azul} />
            {aberto ? (
              <>
                <div style={{ position: "absolute", left: LISTA.x + 48, top: yi + 44, height: 60, display: "flex", alignItems: "center" }}>
                  <LogoVeiculo m={m} max={52} />
                </div>
                <div style={{ position: "absolute", left: LISTA.x + 48, top: yi + 136, width: LISTA.w - 96, fontFamily, fontSize: 40, fontWeight: 700, lineHeight: 1.14, color: cor.azulEscuro }}>
                  {quebraBoa(m.headline)}
                </div>
                <div style={{ position: "absolute", left: LISTA.x + 48, top: yi + h - 70, fontFamily, fontSize: 26, fontWeight: 500, color: cor.azul }}>{m.veiculo}</div>
              </>
            ) : (
              <div style={{ position: "absolute", left: LISTA.x + 40, top: yi + 4, height: h - 4, display: "flex", alignItems: "center" }}>
                <LogoVeiculo m={m} claro max={40} />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </>
  );
};

const F16: React.FC = () => {
  const lista = [MATERIAS.g1, MATERIAS.bloombergNyse, MATERIAS.finsiders, MATERIAS.forbes, MATERIAS.infomoney];
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <T x={X} y={420} tam={76} peso={700} c={cor.azul} w={720} lh={1.05}>pelos principais investidores do mundo,</T>
      <ListaMidia itens={lista} ativo={1} />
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
  { id: "F16", familia: "Mídia", titulo: "lista + card de matéria (cena 46)", C: F16 },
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
