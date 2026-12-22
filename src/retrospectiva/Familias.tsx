import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile } from "remotion";
import { Icone } from "../brand/Icone";
import { cor } from "../brand/theme";
import { fontFamily } from "../fonts";
import { BROLL, GRAZI, Painel, ret } from "./Hibrida";
import { quebraBoa } from "../brand/quebraDeLinha";
import { GRAFICOS, GraficoComparativo } from "./Graficos";
import { L16, L24, L37, L39 } from "./Letterings";
import { Marca } from "./Marca";
import { caixa, fileira, hDiag, hReta, linhaVao, modulo, VAO, vReta } from "./Modulo";
import { AReceber, Fundo, SETA_DIR, T, X } from "./Storyboard";
import { Assentado, Desliza, EM_TELA, Entra, est, prog, Surge, useT } from "./Movimento";
import { FraseVez } from "./TextoVez";
import { roundedPolygon } from "../brand/roundedPolygon";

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
/** No sinc (gramática do Nubank) as telas gráficas não repetem a marca no canto: o logo fica na abertura e na assinatura. */
export const SemMosca = React.createContext(false);
export const MoscaF: React.FC<{ neg?: boolean }> = ({ neg }) =>
  React.useContext(SemMosca) ? null : <Marca altura={MOSCA_F.altura} cx={moscaCx()} cy={MOSCA_F.cy} neg={neg} />;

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

/** GCs (nome e cargo enviados pelo time em 2026-12-05). Juliano não está mais no vídeo. */
export const GCS = {
  marciano: { nome: "Marciano Testa", cargo: "Founder e CEO do Agibank" },
  marina: { nome: "Marina Zelante", cargo: "Gerente Executiva Nacional de Vendas" },
  grazi: { nome: "Graziella Rigotti", cargo: "Gerente de Cultura e Workplace" },
};

/** GC: só texto (nome Bold + cargo Regular), sem barra. Nome, sobrenome e cargo entram palavra por palavra. */
export const GCF: React.FC<{ nome: string; cargo?: string; dy?: number; em?: number }> = ({ nome, cargo, dy = 0, em = 12 }) => {
  const t = useT();
  return (
    <div style={{ position: "absolute", left: X, top: 890 + dy, fontFamily, color: cor.branco, textShadow: "0 1px 16px rgba(0,15,68,.5)" }}>
      <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.1 }}><FraseVez s={nome} t={t} em={em} /></div>
      <div style={{ fontSize: 32, fontWeight: 400, lineHeight: 1.3 }}><FraseVez s={cargo ?? "[cargo a receber]"} t={t} em={em + 6} dist={16} /></div>
    </div>
  );
};

/* ============================================================ família GRÁFICO */

/**
 * Geometria das colunas (formato único de módulo, ver Modulo.ts):
 *   regra do Brandbook: todos os módulos da fileira têm a MESMA ALTURA e se encaixam;
 *   cada coluna = MÓDULO DE VALOR (número centralizado) + MÓDULO-BASE (ano/período centralizado);
 *   os vãos entre colunas alternam o sentido da diagonal (formas irregulares, sempre encaixadas);
 *   a 3ª coluna é o módulo verde de crescimento, da altura total. O valor fica no número.
 */
export const COL = { base: 900, alt: 440, larg: 520, vao: VAO, hBase: 96 };
export const colX = (i: number) => X + i * (COL.larg + COL.vao);
const ULTIMA = 2;
/** linha do vão valor/base (mesma para a fileira toda) */
const linhaBase = (dy: number) => hDiag(X, COL.base - COL.hBase + dy);
const linhaValor = (dy: number) => hDiag(X, COL.base - COL.hBase - COL.vao + dy);
const Y_MEIO = COL.base - (COL.alt + COL.vao + COL.hBase) / 2;
const lados = (i: number) => ({
  esq: i > 0 ? linhaVao(colX(i), Y_MEIO, i - 1) : vReta(colX(i)),
  dir: i < ULTIMA ? linhaVao(colX(i) + COL.larg, Y_MEIO, i) : vReta(colX(i) + COL.larg),
});
const yEm = (l: { y0: number; s: number }, x: number) => l.y0 + l.s * x;

export type Coluna = { rotulo?: string; valor: number; texto: string; sufixo?: string; destaque?: boolean };

/** Caixa de conteúdo centralizada sobre um bbox. */
export const Centro: React.FC<{ pts: [number, number][]; children: React.ReactNode; col?: boolean; gap?: number; o?: number }> = ({ pts, children, col, gap = 12, o = 1 }) => {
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
  const h = Math.max(24, COL.alt * p); // mesma altura para todos (regra de módulo)
  void max;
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
  const pts = modulo({ x0: esq.x0 - esq.k * dy, k: esq.k }, { x0: dir.x0 - dir.k * dy, k: dir.k }, hReta(COL.base + dy - hh), hReta(COL.base + dy));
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

export const NPS_COL: Coluna[] = [
  { rotulo: "2025", valor: 72, texto: "72" },
  { rotulo: "2026", valor: 77, texto: "77", destaque: true },
];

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
export const AgiMaisGrafico: React.FC<{ p?: number }> = ({ p: pFixo }) => {
  const t = useT();
  // a curva desenha da esquerda para a direita (ease-in-out); os rótulos acompanham
  const p = pFixo ?? prog(t, 10, 44, EM_TELA);
  const n = 60;
  const pts = Array.from({ length: Math.max(2, Math.round(n * p)) }, (_, i) => pontoCurva((i / (n - 1)) * Math.min(1, p) * ((n - 1) / n) * (n / (n - 1))));
  const [xf, yf] = pts[pts.length - 1];
  const [xp, yp] = pts[Math.max(0, pts.length - 4)];
  const ang = Math.atan2(yf - yp, xf - xp);
  const seta = (s: number) => `M${xf - 34 * Math.cos(ang - s)} ${yf - 34 * Math.sin(ang - s)} L${xf} ${yf} L${xf - 34 * Math.cos(ang + s)} ${yf - 34 * Math.sin(ang + s)}`;
  return (
    <>
      <div style={{ position: "absolute", left: X, top: CAB.y - 6, display: "flex", alignItems: "center", gap: 16, fontFamily, fontSize: CAB.tam, fontWeight: 500, color: cor.azul, ...est(t, 0) }}>
        Assinantes do
        <Img src={staticFile(AGIMAIS)} style={{ height: 60, width: 60 * AGIMAIS_RATIO }} />
      </div>
      <Entra em={4}><T x={X} y={CAB.y + 72} tam={32} c={cor.azul}>(em milhares)</T></Entra>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M${X} 330 V880 H1600`} stroke={cor.azul} strokeOpacity={0.25} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d={`M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L")}`} stroke={cor.azulEscuro} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {p > 0.96 ? <path d={seta(0.55)} stroke={cor.azulEscuro} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      </svg>
      <Entra em={8} dist={40}><T x={X + 30} y={640} tam={120} peso={800} c={cor.azul}>250K+</T></Entra>
      <Entra em={8}>
        <T x={X} y={905} tam={30} peso={700} c={cor.azul}>Call de Resultados 2T26</T>
        <T x={X} y={945} tam={26} c={cor.azul}>5 de Agosto</T>
      </Entra>
      {p > 0.9 ? <Entra em={pFixo === undefined ? 50 : -100} dist={40}><T x={1250} y={230} tam={120} peso={800} c={cor.azul}>700K+</T></Entra> : null}
      <Entra em={pFixo === undefined ? 50 : -100}>
        <T x={1280} y={905} tam={30} peso={700} c={cor.azul}>Call de Resultados 3T26</T>
        <T x={1280} y={945} tam={26} c={cor.azul}>11 de Novembro</T>
      </Entra>
      {/* crescimento: mesmo módulo verde da família, conteúdo centralizado */}
      {(() => {
        const pts = caixa(760, 420, 380, 220);
        return (
          <Surge em={pFixo === undefined ? 58 : -100} cx={950} cy={530}>
            <Painel pts={pts} c={cor.verde} />
            <Centro pts={pts} col gap={6}>
              <span style={{ fontSize: 110, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.02em", color: cor.azulEscuro }}>~3x</span>
              <span style={{ fontSize: 32, fontWeight: 500, color: cor.azulEscuro }}>Em apenas 3 meses</span>
            </Centro>
          </Surge>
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
      <Entra em={0}><Cabecalho>Ratings</Cabecalho></Entra>
      {AGENCIAS.map((a, i) => {
        const em = [6, 10, 13][i]; // linhas em cascata (stagger que diminui)
        const y = y0 + i * (h + VAO);
        const cel = (j: number) => fileira(cols, y, h, y0 + (3 * h + 2 * VAO) / 2)[j];
        return (
          <React.Fragment key={a}>
            <Entra em={em} dist={36}>
            <Painel pts={cel(0)} c={cor.branco} />
            <Centro pts={cel(0)}>
              <span style={{ fontSize: 46, fontWeight: 500, color: cor.azul }}>{a}</span>
            </Centro>
            <Painel pts={cel(1)} c={cor.branco} />
            <Centro pts={cel(1)}>
              <span style={{ fontSize: 96, fontWeight: 300, color: cor.azul, lineHeight: 1 }}>AA-</span>
            </Centro>
            </Entra>
            {/* a evolução (→ AA) chega depois, linha a linha */}
            <Surge em={em + 18} cx={(cols[2].x + cols[2].x + cols[2].w) / 2} cy={y + h / 2}>
            <Painel pts={cel(2)} c={cor.azul} />
            <Centro pts={cel(2)} gap={24}>
              <Icone arquivo={SETA_DIR} cor={cor.branco} tamanho={56} />
              <span style={{ fontSize: 104, fontWeight: 800, color: cor.branco, lineHeight: 1 }}>AA</span>
            </Centro>
            </Surge>
          </React.Fragment>
        );
      })}
      <MoscaF />
    </AbsoluteFill>
  );
};

/* =========================================================== família LETTERING */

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

/* =============================================================== família MÍDIA */

export type Materia = { veiculo: string; headline: string; logo?: string; logoH?: number; logoFundo?: string };
const LG = "projects/retrospectiva-2026/midia/logos/";
export const MATERIAS: Record<string, Materia> = {
  g1: { veiculo: "G1", headline: "Agibank precifica IPO nos EUA a US$ 12 por ação e estreia na Bolsa de Nova York nesta quarta-feira", logo: LG + "g1.svg", logoH: 64, logoFundo: "#C4170C" },
  bloombergNyse: { veiculo: "Bloomberg Línea", headline: "Agibank estreia após primeiro IPO de empresa brasileira na NYSE desde o Nubank", logo: LG + "bloomberg-linea.png", logoH: 34 },
  finsiders: { veiculo: "Finsiders Brasil", headline: "Agibank capta US$ 240 milhões e estreia na Nyse valendo US$ 1,9 bi", logo: LG + "finsiders-brasil.svg", logoH: 44 },
  forbes: { veiculo: "Forbes Brasil", headline: "Agibank Movimenta US$ 276 Milhões em Sua Estreia na Bolsa de NY", logo: LG + "forbes-brasil.svg", logoH: 46 },
  infomoney: { veiculo: "InfoMoney", headline: "Agibank lança IPO nos EUA que pode levantar US$ 830 milhões", logo: LG + "infomoney.svg", logoH: 40 },
  bloombergConsignado: { veiculo: "Bloomberg Línea", headline: "Agibank supera turbulência no consignado e volta a crescer com aumento nos empréstimos", logo: LG + "bloomberg-linea.png", logoH: 34 },
  brazilJournal: { veiculo: "Brazil Journal", headline: "Em “founder mode”, Marciano volta ao comando do Agibank", logo: LG + "brazil-journal.png", logoH: 30 },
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
export const LogoVeiculo: React.FC<{ m: Materia; claro?: boolean; max?: number }> = ({ m, claro, max = 44 }) =>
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
export const ListaMidia: React.FC<{ itens: Materia[]; ativo: number; y0?: number; aberturas?: number[]; emLinhas?: number }> = ({
  itens,
  ativo,
  y0 = 160,
  aberturas,
  emLinhas = 4,
}) => {
  let y = y0;
  const STAGGER = [0, 4, 7, 9, 11, 12];
  return (
    <>
      {itens.map((m, i) => {
        const a = aberturas ? aberturas[i] : i === ativo ? 1 : 0; // 0 = linha fechada, 1 = card aberto
        const h = LISTA.fechada + (LISTA.aberta - LISTA.fechada) * a;
        const pts = modulo(vReta(LISTA.x), vReta(LISTA.x + LISTA.w), i > 0 ? hDiag(LISTA.x, y) : hReta(y), i < itens.length - 1 ? hDiag(LISTA.x, y + h) : hReta(y + h));
        const yi = y;
        y += h + VAO;
        const aberto = a > 0.5;
        const oCard = Math.max(0, Math.min(1, (a - 0.6) / 0.4));
        const oLogo = Math.max(0, 1 - a / 0.3);
        return (
          <Entra key={i} em={emLinhas + STAGGER[Math.min(i, STAGGER.length - 1)]} dist={30}>
            {aberto ? (
              <div style={{ position: "absolute", left: LISTA.x - 56, top: yi + h / 2 - 15 }}>
                <Icone arquivo="brand/icons/triangle-up.svg" cor={cor.verde} tamanho={30} style={{ rotate: "90deg" }} />
              </div>
            ) : null}
            <Painel pts={pts} c={aberto ? cor.branco : cor.azul} />
            {aberto ? (
              <div style={{ opacity: oCard }}>
                <div style={{ position: "absolute", left: LISTA.x + 48, top: yi + 44, height: 60, display: "flex", alignItems: "center" }}>
                  <LogoVeiculo m={m} max={52} />
                </div>
                <div style={{ position: "absolute", left: LISTA.x + 48, top: yi + 136, width: LISTA.w - 96, fontFamily, fontSize: 40, fontWeight: 700, lineHeight: 1.14, color: cor.azulEscuro }}>
                  {quebraBoa(m.headline)}
                </div>
                <div style={{ position: "absolute", left: LISTA.x + 48, top: yi + h - 70, fontFamily, fontSize: 26, fontWeight: 500, color: cor.azul }}>{m.veiculo}</div>
              </div>
            ) : (
              <div style={{ position: "absolute", left: LISTA.x + 40, top: yi + 4, height: LISTA.fechada - 4, display: "flex", alignItems: "center", opacity: oLogo }}>
                <LogoVeiculo m={m} claro max={40} />
              </div>
            )}
          </Entra>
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

/** Tela dividida em três (vãos diagonais alternados). Os painéis entram pela borda, alternando cima/baixo. */
export const TERCOS: P2[][] = [
  [[0, 0], [620, 0], [700, 1080], [0, 1080]],
  [[664, 0], [1290, 0], [1210, 1080], [744, 1080]],
  [[1334, 0], [1920, 0], [1920, 1080], [1254, 1080]],
];
/** Tela dividida em dois (cena 50, revisão: agora só duas pessoas); mesmo vão e mesma diagonal dos terços. */
export const METADES: P2[][] = [
  [[0, 0], [1000, 0], [920, 1080], [0, 1080]],
  [[1044, 0], [1920, 0], [1920, 1080], [964, 1080]],
];
type P2 = [number, number];
const ATRASO = [0, 4, 7];
const raioPainel = (i: number, n: number) => (i > 0 && i < n - 1 ? 16 : 0);
const sentido = (i: number) => (i % 2 ? 1080 : -1080); // ímpares vêm de baixo

/**
 * modo de saída:
 *  - "quadro" (padrão): storyboard/KV, painéis preenchidos (foto ou etiqueta "vídeo · Premiere");
 *  - "alpha": .mov com alfa para o Premiere: só o cinza com os painéis VAZADOS (e o que vai por cima);
 *  - número i: matte do painel i (branco opaco no formato do painel, resto transparente) para o
 *    Track Matte Key do Premiere, se quiser recortar cada vídeo no seu painel.
 */
export type ModoMascara = "quadro" | "alpha" | number;

export const TelaDividida: React.FC<{
  paineis: { src?: string; foco?: [number, number]; c?: string; rotulo?: string }[];
  em?: number;
  formas?: P2[][];
  modo?: ModoMascara;
  children?: React.ReactNode;
}> = ({ paineis, em = 0, formas = TERCOS, modo = "quadro", children }) => {
  const t = useT();
  const n = formas.length;
  if (typeof modo === "number") {
    return (
      <AbsoluteFill>
        <Desliza em={em + ATRASO[modo]} dy={sentido(modo)} dur={26}>
          <Painel pts={formas[modo]} r={raioPainel(modo, n)} c={cor.branco} />
        </Desliza>
      </AbsoluteFill>
    );
  }
  if (modo === "alpha") {
    const furos = formas.map((f, i) => {
      const dy = (1 - prog(t, em + ATRASO[i], 26)) * sentido(i);
      return roundedPolygon(f.map(([x, y]) => [x, y + dy] as P2), raioPainel(i, n));
    });
    return (
      <AbsoluteFill>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <path fillRule="evenodd" fill={cor.cinzaClaro} d={`M0 0H1920V1080H0Z ${furos.join(" ")}`} />
        </svg>
        {children}
        <MoscaF neg />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      {paineis.slice(0, n).map((pn, i) => (
        <Desliza key={i} em={em + ATRASO[i]} dy={sentido(i)} dur={26}>
          <Painel pts={formas[i]} r={raioPainel(i, n)} src={pn.src} foco={pn.foco} c={pn.c}>
            {pn.rotulo ? (
              <div style={{ position: "absolute", left: Math.min(...formas[i].map((q) => q[0])), width: Math.max(...formas[i].map((q) => q[0])) - Math.min(...formas[i].map((q) => q[0])), top: 0, height: 1080 }}>
                <AReceber texto={pn.rotulo} c={cor.branco} />
              </div>
            ) : null}
          </Painel>
        </Desliza>
      ))}
      {children}
      <MoscaF neg />
    </AbsoluteFill>
  );
};

/** Cena 50: os dois juntos (máscara: as pessoas entram no Premiere). */
const F17: React.FC<{ modo?: ModoMascara }> = ({ modo }) => (
  <TelaDividida
    formas={METADES}
    modo={modo}
    paineis={[
      { c: cor.azulMedio, rotulo: "pessoa 1 · vídeo no Premiere" },
      { c: cor.azulMedio, rotulo: "pessoa 2 · vídeo no Premiere" },
    ]}
  />
);

/**
 * Transição de ato: as faixas (azul, verde, branca) sobem em cascata por cima do último quadro da
 * cena anterior; a ilustração entra no módulo branco. `fundo` = foto provisória da cena anterior.
 */
export const TransicaoAto: React.FC<{ fundo?: string; children?: React.ReactNode }> = ({ fundo = GRAZI, children }) => (
  <AbsoluteFill>
    <Painel pts={ret(0, 0, 1920, 1080)} r={0} src={fundo} />
    <Desliza em={0} dy={900} dur={22}>
      <Painel pts={[[0, 300], [1920, 250], [1920, 1080], [0, 1080]]} r={0} c={cor.azul} />
    </Desliza>
    <Desliza em={4} dy={800} dur={22}>
      <Painel pts={[[90, 384], [1830, 364], [1830, 1080], [90, 1080]]} c={cor.verde} />
    </Desliza>
    <Desliza em={7} dy={720} dur={22}>
      <Painel pts={[[90, 470], [1830, 440], [1830, 1080], [90, 1080]]} c={cor.branco} />
    </Desliza>
    {children}
    <MoscaF neg />
  </AbsoluteFill>
);

/** Cena 19: bonequinhos acendendo DENTRO do mapa do Brasil (pontos sorteados no interior do mapa, com margem). */
export const BR = { x: 710, y: 470, s: 500 };
export const BONECOS: [number, number][] = [
  [198, 60], [102, 78], [258, 96], [156, 102], [336, 108], [390, 126], [192, 150], [282, 156], [438, 162], [54, 168],
  [114, 174], [336, 180], [162, 204], [222, 204], [366, 228], [312, 246], [252, 252], [414, 270], [282, 300], [360, 300],
  [228, 324], [336, 354], [270, 402], [252, 456],
];
// ordem de acender: do centro para fora
const ORDEM = BONECOS.map((q, i) => ({ i, d: Math.hypot(q[0] - 260, q[1] - 230) })).sort((a, b) => a.d - b.d).map((o) => o.i);
export const Ilustra19: React.FC = () => (
  <>
    <Surge em={18} cx={BR.x + BR.s / 2} cy={BR.y + BR.s / 2}>
      <div style={{ position: "absolute", left: BR.x, top: BR.y }}>
        <Icone arquivo="brand/icons/novos/brazil-map.svg" cor={cor.azul} tamanho={BR.s} />
      </div>
    </Surge>
    {BONECOS.map(([x, y], i) => {
      // acendem um a um, cada vez mais rápido (stagger que diminui)
      const em = 28 + Math.round(9 * Math.sqrt(ORDEM.indexOf(i)) * 1.5);
      return (
        <Surge key={i} em={em} cx={BR.x + x} cy={BR.y + y} dur={12}>
          <div style={{ position: "absolute", left: BR.x + x - 18, top: BR.y + y - 18 }}>
            <Icone arquivo="brand/icons/user.svg" cor={i % 3 === 0 ? cor.branco : cor.verde} tamanho={36} />
          </div>
        </Surge>
      );
    })}
  </>
);

const F18: React.FC = () => (
  <TransicaoAto>
    <Ilustra19 />
  </TransicaoAto>
);

/* ===================================================================== LOGO */

const F01: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <Marca altura={200} cx={960} cy={540} />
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
    <Painel pts={ret(0, 0, 1920, 1080)} r={0} src={GRAZI} foco={[0.45, 0.3]} />
    <MoscaF neg />
    <GCF {...GCS.grazi} />
  </AbsoluteFill>
);

const F19: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <Marca altura={190} cx={960} cy={540} bank={1} />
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
  { id: "F01", familia: "Logo", titulo: "abertura: agi positivo no cinza claro", C: F01 },
  { id: "F02", familia: "Logo", titulo: "agi vira mosca; b-roll no quadrado", C: F02 },
  { id: "F03", familia: "Fala", titulo: "tela cheia + GC (nome e cargo)", C: F03 },
  { id: "F05", familia: "Fala", titulo: "retângulo → quadrado", C: F05 },
  { id: "F06", familia: "Gráfico", titulo: "comparativo (cena 08)", C: () => <GraficoComparativo g={GRAFICOS[0]} /> },
  { id: "F08", familia: "Gráfico", titulo: "ranking (cena 09)", C: () => <GraficoComparativo g={GRAFICOS[1]} /> },
  { id: "F09", familia: "Gráfico", titulo: "lucro líquido (cena 30)", C: () => <GraficoComparativo g={GRAFICOS[10]} /> },
  { id: "F10", familia: "Gráfico", titulo: "curva Agi+ (cena 15)", C: F10 },
  { id: "F11", familia: "Tabela", titulo: "Ratings (cena 32)", C: F11 },
  { id: "F12", familia: "Lettering", titulo: "número-herói (cena 37)", C: L37 },
  { id: "F13", familia: "Lettering", titulo: "wordmark de programa (cena 39)", C: L39 },
  { id: "F14", familia: "Lettering", titulo: "programa com logo (cena 24)", C: L24 },
  { id: "F15", familia: "Lettering", titulo: "pílulas (cena 16)", C: L16 },
  { id: "F16", familia: "Mídia", titulo: "lista + card de matéria (cena 46)", C: F16 },
  { id: "F17", familia: "Fala", titulo: "tela dividida (cena 50)", C: F17 },
  { id: "F18", familia: "Transição", titulo: "faixas + ícone (cena 19)", C: F18 },
  { id: "F19", familia: "Logo", titulo: "assinatura Agibank positivo (cena 51)", C: F19 },
];

export const RetrospectivaFamilias: React.FC = () => (
  <Assentado>
  <AbsoluteFill style={{ backgroundColor: cor.branco }}>
    {QUADROS_F.map(({ id, C }, i) => (
      <Sequence key={id} from={i * QUADRO_F} durationInFrames={QUADRO_F} name={id}>
        <C />
      </Sequence>
    ))}
  </AbsoluteFill>
  </Assentado>
);

export { F03, F10, F11, F16, F17, F18 };
