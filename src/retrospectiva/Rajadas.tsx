import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Icone } from "../brand/Icone";
import { quebraBoa } from "../brand/quebraDeLinha";
import { cor } from "../brand/theme";
import { fontFamily } from "../fonts";
import { LAYOUTS_FIGMA } from "./figma";
import { Faixa, SETA_BAIXO, SETA_CIMA, SETA_DIR } from "./Storyboard";

/*
 * Retrospectiva 2026 · rodada 7 · telas em faixas ("rajada", modelo C3 / cena 06 do roteiro).
 * Métricas seguidas viram uma tela só, com 2 ou 3 faixas empilhadas; cada faixa entra
 * empurrando a anterior. Tempo de tela: 7 s (1 s entrada, 5 s leitura, 1 s saída).
 * Texto, ordem, anos e notas exatamente como no roteiro técnico final (roteiro-tecnico-final.pdf):
 * os gráficos "a → b" do roteiro não levam ano; os comparativos levam 2025/2026.
 */

export const RAJADA_QUADROS = 168; // 7 s a 23,976 fps

type Valor = { n: string; u?: string; pre?: string; ano?: string };
type Linha = {
  rotulo?: string;
  /** Wordmark recortado da tela do Figma no lugar do rótulo. */
  marca?: { id: string; caixa: [number, number, number, number]; w: number; troca?: Record<string, string> };
  de?: Valor;
  para: Valor;
  /** Frase depois do número principal. */
  comp?: string;
  /** Frase acima dos números. */
  sobre?: string;
  tag?: { txt: string; seta: string };
  pilulas?: string[];
  nota?: string;
};
/** Metade da tela dividida: frase de cima, porcentagem em destaque, frase de baixo (todas do roteiro). */
type Metade = { sobre: string; n: string; comp: string };
export type Rajada = { id: string; nome: string; origem: string; linhas: Linha[]; cores?: string[]; tam?: number; xv?: number; dividida?: Metade[] };

const P = "*3T25 vs. 3T26";

export const RAJADAS: Rajada[] = [
  {
    id: "R1",
    nome: "Cliente",
    origem: "07 + 08 + 09",
    linhas: [
      { rotulo: "Reclame AQUI", para: { n: "90%" }, comp: "dos problemas resolvidos", nota: "*Novembro/25 a outubro/26" },
      { rotulo: "Total NPS", de: { n: "72", ano: "2025" }, para: { n: "77", ano: "2026" }, tag: { txt: "7%", seta: SETA_CIMA }, nota: "*Janeiro/25 a novembro/26" },
      { rotulo: "Ranking de reclamações BCB", de: { n: "8ª", u: "posição" }, para: { n: "27ª", u: "posição" }, tag: { txt: "19 posições", seta: SETA_BAIXO }, nota: P },
    ],
  },
  {
    id: "R2",
    nome: "Negócio",
    origem: "11 + 12 + 13",
    tam: 104,
    linhas: [
      { rotulo: "Clientes ativos", de: { n: "6,3", u: "mi.", ano: "2025" }, para: { n: "8,3", u: "mi.", ano: "2026" }, tag: { txt: "29%", seta: SETA_CIMA }, nota: P },
      { para: { n: "77%" }, comp: "a mais de originação bruta", nota: P },
      { rotulo: "Carteira de crédito", de: { n: "R$ 34,4", u: "bilhões" }, para: { n: "R$ 38,8", u: "bilhões" }, tag: { txt: "12%", seta: SETA_CIMA }, nota: P },
    ],
  },
  {
    id: "R3",
    nome: "Funding",
    origem: "17 + 18",
    linhas: [
      { rotulo: "Funding", de: { n: "R$ 35,3", u: "bi.", ano: "2025" }, para: { n: "R$ 40,8", u: "bi.", ano: "2026" }, tag: { txt: "15%", seta: SETA_CIMA }, nota: P },
      { rotulo: "FIDC Agibank III", para: { n: "R$ 2,1" }, comp: "bilhões" },
    ],
    tam: 130,
  },
  {
    id: "R4",
    nome: "Pessoas 1",
    origem: "21 + 22 + 23",
    tam: 150,
    linhas: [
      { rotulo: "eNPS", de: { n: "54" }, para: { n: "68" }, tag: { txt: "26%", seta: SETA_CIMA } },
      { rotulo: "Inscritos no Programa de Estágio", de: { n: "4.437", ano: "2025" }, para: { n: "5.540", ano: "2026" }, tag: { txt: "25%", seta: SETA_CIMA } },
      { rotulo: "Treinamentos", de: { n: "176" }, para: { n: "442" }, tag: { txt: "150%", seta: SETA_CIMA } },
    ],
  },
  {
    id: "R5",
    nome: "Pessoas 2",
    origem: "24 + 25 + 26",
    tam: 150,
    linhas: [
      { marca: { id: "24", caixa: [186, 405, 358, 268], w: 250 }, para: { n: "421" }, comp: "contemplados em 2026" },
      { rotulo: "Pessoas reconhecidas", de: { n: "1.726", ano: "2025" }, para: { n: "2.133", ano: "2026" }, tag: { txt: "23,6%", seta: SETA_CIMA } },
      { rotulo: "Promoções", de: { n: "377" }, para: { n: "557" }, tag: { txt: "47%", seta: SETA_CIMA } },
    ],
  },
  {
    id: "R6",
    nome: "Números do negócio",
    origem: "30 + 31 + 32",
    tam: 130,
    linhas: [
      { rotulo: "Lucro líquido", de: { n: "R$ 210", u: "mi." }, para: { n: "R$ 276", u: "mi." }, tag: { txt: "31%", seta: SETA_CIMA }, nota: P },
      { rotulo: "Crédito consignado INSS", para: { n: "10%" }, comp: "de market share" },
      { rotulo: "Ratings", de: { n: "AA-" }, para: { n: "AA" }, pilulas: ["Fitch Ratings", "Moody's Local", "S&P Global"] },
    ],
  },
  {
    id: "R7",
    nome: "IA · dados",
    origem: "37 + 38 (tela dividida)",
    linhas: [],
    dividida: [
      { sobre: "Hoje, mais de", n: "40", comp: "dos nossos atendimentos já são feitos por IA" },
      { sobre: "Dados", n: "100", comp: "centralizados e conversacionais no Databricks" },
    ],
  },
  {
    id: "R8",
    nome: "AgiFlow · AgêncIA",
    origem: "39 + 40",
    tam: 170,
    xv: 760,
    cores: [cor.branco, cor.azul],
    linhas: [
      { marca: { id: "39", caixa: [660, 340, 604, 170], w: 460 }, sobre: "pode acelerar o tempo de entregas", de: { n: "90", pre: "de" }, para: { n: "15", pre: "para", u: "dias" } },
      { marca: { id: "40", caixa: [520, 290, 886, 230], w: 500, troca: { "#0064F5": cor.branco } }, para: { n: "22", pre: "com" }, comp: "agentes atuando juntos" },
    ],
  },
];

/* ---------------------------------------------------------------- peças */

const W = 1920;
const H = 1080;
const XR = 140; // coluna do rótulo
const XV = 620; // coluna dos números
const XD = 1780; // margem direita

/** Recorte de um wordmark desenhado na tela do Figma (as letras em svg), na mesma cor. */
const MarcaFigma: React.FC<{ id: string; caixa: [number, number, number, number]; w: number; x: number; cy: number; troca?: Record<string, string> }> = ({ id, caixa, w, x, cy, troca }) => {
  const l = LAYOUTS_FIGMA[id];
  const [bx, by, bw, bh] = caixa;
  const dentro = l.elementos.filter(
    (e) => e.tipo === "svg" && ((e.caixa[2] === 0 && e.caixa[3] === 0) || (e.caixa[0] >= bx && e.caixa[1] >= by && e.caixa[0] + e.caixa[2] <= bx + bw && e.caixa[1] + e.caixa[3] <= by + bh)),
  );
  const h = (w * bh) / bw;
  return (
    <svg
      viewBox={`${bx} ${by} ${bw} ${bh}`}
      width={w}
      height={h}
      style={{ position: "absolute", left: x, top: cy - h / 2, overflow: "visible" }}
      dangerouslySetInnerHTML={{ __html: `<defs>${l.defs ?? ""}</defs>${dentro.map((e) => (e.tipo === "svg" ? Object.entries(troca ?? {}).reduce((m, [de, para]) => m.split(`"${de}"`).join(`"${para}"`), e.markup) : "")).join("")}` }}
    />
  );
};

/** Número com unidade; o ano fica pendurado embaixo, alinhado pela base dos números. */
const Num: React.FC<{ v: Valor; tam: number; peso: number; c: string }> = ({ v, tam, peso, c }) => (
  <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: tam * 0.08, whiteSpace: "nowrap" }}>
    {v.pre ? <span style={{ fontSize: Math.max(36, tam * 0.24), fontWeight: 500, marginRight: tam * 0.04 }}>{v.pre}</span> : null}
    <span style={{ fontSize: tam, fontWeight: peso, letterSpacing: "-0.02em", lineHeight: 1 }}>{v.n}</span>
    {v.u ? <span style={{ fontSize: Math.max(32, tam * 0.24), fontWeight: 500 }}>{v.u}</span> : null}
    {v.ano ? <span style={{ position: "absolute", left: 0, top: "100%", marginTop: 10, fontSize: 30, fontWeight: peso > 500 ? 700 : 500, color: c }}>{v.ano}</span> : null}
  </div>
);

const Etiqueta: React.FC<{ fundo: string; c: string; icone?: string; tam?: number; largura?: number; children: string }> = ({ fundo, c, icone, tam = 40, largura, children }) => (
  <div style={{ width: largura, boxSizing: "border-box", justifyContent: largura ? "center" : undefined, display: "flex", alignItems: "center", gap: tam * 0.3, height: tam * 1.7, padding: `0 ${tam * 0.6}px`, borderRadius: 14, backgroundColor: fundo, fontWeight: 700, fontSize: tam, color: c, whiteSpace: "nowrap" }}>
    {icone ? <Icone arquivo={icone} cor={c} tamanho={tam * 0.9} /> : null}
    {children}
  </div>
);

/** Geometria das faixas: bordas levemente inclinadas, alternando o sentido. */
const geometria = (n: number): { topo: [number, number]; base: [number, number] }[] => {
  if (n === 2) return [{ topo: [0, 0], base: [560, 520] }, { topo: [560, 520], base: [H, H] }];
  return [
    { topo: [0, 0], base: [372, 340] },
    { topo: [372, 340], base: [712, 728] },
    { topo: [712, 728], base: [H, H] },
  ];
};

const CORES_PADRAO = [cor.branco, cor.azul, cor.azulMedio];

/** Tela dividida (37 + 38): duas metades com o mesmo lettering; a divisa é inclinada, como as faixas. */
const DIVISA = { topo: 1010, base: 910 };
const TelaDividida: React.FC<{ metades: Metade[] }> = ({ metades }) => (
  <AbsoluteFill style={{ backgroundColor: cor.branco, fontFamily }}>
    <AbsoluteFill style={{ backgroundColor: cor.azul, clipPath: `polygon(0 0, ${DIVISA.topo}px 0, ${DIVISA.base}px ${H}px, 0 ${H}px)` }} />
    {metades.map((m, i) => {
      const c = i === 0 ? cor.branco : cor.azul;
      return (
        <div key={i} style={{ position: "absolute", left: i === 0 ? XR : 1100, top: 300, width: 700, color: c }}>
          <div style={{ fontSize: 48, fontWeight: 500, lineHeight: 1.15 }}>{quebraBoa(m.sobre)}</div>
          <div style={{ display: "flex", alignItems: "baseline", marginTop: 6, marginLeft: -12, lineHeight: 1 }}>
            <span style={{ fontSize: 330, fontWeight: 800, letterSpacing: "-0.04em" }}>{m.n}</span>
            <span style={{ fontSize: 170, fontWeight: 800, marginLeft: 6 }}>%</span>
          </div>
          <div style={{ marginTop: 18, fontSize: 48, fontWeight: 500, lineHeight: 1.15, maxWidth: 560 }}>{quebraBoa(m.comp)}</div>
        </div>
      );
    })}
  </AbsoluteFill>
);

export const TelaRajada: React.FC<{ r: Rajada }> = ({ r }) => {
  const g = geometria(r.linhas.length);
  const cores = r.cores ?? CORES_PADRAO;
  const tam = r.tam ?? 190;
  const xv = r.xv ?? XV;
  if (r.dividida) return <TelaDividida metades={r.dividida} />;
  return (
    <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro, fontFamily }}>
      {r.linhas.map((l, i) => {
        const fundo = cores[i];
        const claro = fundo === cor.branco;
        const c = claro ? cor.azul : cor.branco;
        const { topo, base } = g[i];
        const y0 = Math.max(topo[0], topo[1]);
        const y1 = Math.min(base[0], base[1]);
        const yc = y0 + (y1 - y0) / 2 + (i === 0 ? 10 : 0);
        return (
          <Faixa key={i} c={fundo} topo={topo} base={base}>
            {l.marca ? (
              <MarcaFigma {...l.marca} x={XR} cy={yc} />
            ) : l.rotulo ? (
              <div style={{ position: "absolute", left: XR, top: yc, transform: "translateY(-50%)", width: 420, fontSize: 40, fontWeight: 500, lineHeight: 1.15, color: c }}>
                {quebraBoa(l.rotulo)}
              </div>
            ) : null}
            <div style={{ position: "absolute", left: xv, right: W - XD, top: yc, transform: "translateY(-50%)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 48, color: c }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {l.sobre ? <div style={{ fontSize: 44, fontWeight: 500 }}>{quebraBoa(l.sobre)}</div> : null}
                <div style={{ display: "flex", alignItems: "flex-end", gap: 36 }}>
                  {l.de ? (
                    <>
                      <Num v={l.de} tam={tam * 0.75} peso={300} c={c} />
                      <Icone arquivo={SETA_DIR} cor={claro ? cor.azul : cor.verde} tamanho={tam * 0.32} style={{ marginBottom: tam * 0.3 }} />
                    </>
                  ) : null}
                  <Num v={l.para} tam={tam} peso={800} c={c} />
                  {l.comp ? <div style={{ fontSize: 48, fontWeight: 500, maxWidth: 560, lineHeight: 1.15, alignSelf: "center" }}>{quebraBoa(l.comp)}</div> : null}
                </div>
              </div>
              {l.tag ? <Etiqueta fundo={cor.verde} c={cor.azulEscuro} icone={l.tag.seta}>{l.tag.txt}</Etiqueta> : null}
              {l.pilulas ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {l.pilulas.map((p) => (
                    <Etiqueta key={p} fundo={claro ? cor.azul : cor.branco} c={claro ? cor.branco : cor.azul} tam={32} largura={300}>{p}</Etiqueta>
                  ))}
                </div>
              ) : null}
            </div>
            {l.nota ? <div style={{ position: "absolute", right: W - XD, top: y1 - 46, fontSize: 20, color: c }}>{l.nota}</div> : null}
          </Faixa>
        );
      })}
    </AbsoluteFill>
  );
};

/** Prancha de aprovação: uma rajada por quadro (still no quadro 0 de cada Sequence). */
export const Rajadas: React.FC = () => (
  <AbsoluteFill>
    {RAJADAS.map((r, i) => (
      <Sequence key={r.id} from={i} durationInFrames={1}>
        <TelaRajada r={r} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
