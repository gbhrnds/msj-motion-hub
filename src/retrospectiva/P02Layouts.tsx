import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, interpolateColors, Sequence, spring, staticFile, useVideoConfig } from "remotion";
import { useT } from "./Movimento";
import { BrandShape, type ShapeName } from "../brand/BrandShape";
import { quebraBoa } from "../brand/quebraDeLinha";
import { cor } from "../brand/theme";
import { fontFamily } from "../fonts";
import { LAYOUTS_FIGMA } from "./figma";
import { GraficoComparativo, GRAFICOS, type Grafico } from "./Graficos";
import { MosaicoMidia, MosaicoRecortes } from "./Mosaico";
import { SemMosca } from "./Familias";
import { LAYOUTS_P02 } from "./figma-p02";
import { TelaAjustada } from "./rajadas-ajustadas";

/*
 * Retrospectiva 2026 · proposta 02 (montagem P2-MONTAGEM-VS02) · LAYOUTS ESTÁTICOS para aprovação (2026-12-10).
 * Nada aqui anima ainda: cada tela é o quadro de repouso. Texto: roteiro técnico final (exceto a manchete da Finsiders).
 *   - colunas (comparativo 2025 → 2026): variante A (texto à esquerda, colunas à direita, azul Agibank) e B (espelhada,
 *     azul médio), alternando quando dois dados vêm em seguida;
 *   - tipografia cinética (um lettering só): fundo azul Agibank, número protagonista, forma oficial em azul médio do
 *     lado oposto ao texto (nunca por baixo dele), alternando o lado de uma tela para a outra;
 *   - unidades sempre "bi"/"mi" ao lado do valor, com espaço (Funding fica como está).
 */

// ------------------------------------------------------------------ colunas

const COLUNAS: Record<string, { variante: "A" | "B"; ajuste?: Partial<Grafico> }> = {
  "08": { variante: "A" },
  "09": { variante: "B" },
  "11": { variante: "A", ajuste: { de: { valor: 6.4, texto: "6,4", unidade: "mi", junto: true }, para: { valor: 8.3, texto: "8,3", unidade: "mi", junto: true } } },
  "13": { variante: "B", ajuste: { de: { valor: 34.5, texto: "R$ 34,5", unidade: "bi", junto: true }, para: { valor: 38.8, texto: "R$ 38,8", unidade: "bi", junto: true } } },
  "17": { variante: "A" },
  "21": { variante: "A" },
  "22": { variante: "B" },
  "23": { variante: "A" },
  "25": { variante: "B" },
  "26": { variante: "A" },
  "30": { variante: "A", ajuste: { de: { valor: 210, texto: "R$ 210", unidade: "mi", junto: true }, para: { valor: 276, texto: "R$ 276", unidade: "mi", junto: true } } },
};
export const graficoP02 = (cena: string): Grafico => {
  const g = GRAFICOS.find((x) => x.cena === cena)!;
  const c = COLUNAS[cena];
  return { ...g, ...c.ajuste, variante: c.variante };
};

// ------------------------------------------------------------------ tipografia cinética

const MARGEM = 150;
const COL_TEXTO = 1080; // largura da coluna de texto; a forma fica no resto da tela
type Peca = { t: string; tam: number; peso?: number; cor?: string; ls?: string };
type Cin = {
  id: string;
  lado: "A" | "B"; // A: texto à esquerda, forma à direita; B: espelhado
  forma: ShapeName;
  rot?: number;
  topo?: React.ReactNode; // marca (Tô de Dono, AgiFlow, AgêncIA) acima do texto
  rotulo?: string;
  linhas: Peca[][]; // cada linha é uma sequência de peças na mesma linha de base
  rodape?: string;
};

const NUM = (t: string, tam = 400): Peca => ({ t, tam, peso: 800, ls: "-0.045em" });
const TXT = (t: string, tam = 84): Peca => ({ t, tam, peso: 700, ls: "-0.01em" });
const LEVE = (t: string, tam = 84): Peca => ({ t, tam, peso: 500 });

const Linha: React.FC<{ p: Peca[] }> = ({ p }) => (
  <div style={{ display: "flex", alignItems: "baseline", gap: "0.22em", whiteSpace: "nowrap", lineHeight: 0.92 }}>
    {p.map((x, i) => (
      <span key={i} style={{ fontSize: x.tam, fontWeight: x.peso ?? 700, letterSpacing: x.ls, color: x.cor ?? cor.branco }}>{x.t}</span>
    ))}
  </div>
);

export const Cinetica: React.FC<{ c: Cin }> = ({ c }) => {
  const xTexto = c.lado === "A" ? MARGEM : 1920 - MARGEM - COL_TEXTO;
  const xForma = c.lado === "A" ? 1350 : -260;
  return (
    <AbsoluteFill style={{ backgroundColor: cor.azul, fontFamily, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: xForma, top: 170, width: 830 }}>
        <BrandShape nome={c.forma} largura={830} cor={cor.azulMedio} rotacao={c.rot ?? 0} espelhar={c.lado === "B"} />
      </div>
      <div style={{ position: "absolute", left: xTexto, top: 0, width: COL_TEXTO, height: 1080, display: "flex", flexDirection: "column", justifyContent: "center", gap: 18 }}>
        {c.topo}
        {c.rotulo ? <div style={{ fontSize: 64, fontWeight: 500, color: cor.verdeClaro, marginBottom: 6 }}>{quebraBoa(c.rotulo)}</div> : null}
        {c.linhas.map((l, i) => (
          <Linha key={i} p={l} />
        ))}
      </div>
      {c.rodape ? <div style={{ position: "absolute", left: xTexto, top: 975, fontSize: 26, fontWeight: 500, color: cor.branco }}>{c.rodape}</div> : null}
    </AbsoluteFill>
  );
};

/** Wordmark de um layout do Figma (letras em SVG), redesenhado em branco no tamanho pedido. */
const WordmarkFigma: React.FC<{ id: string; de: number; ate: number; altura: number }> = ({ id, de, ate, altura }) => {
  const l = LAYOUTS_FIGMA[id];
  const els = l.elementos.slice(de, ate + 1).filter((e) => e.tipo === "svg" && e.caixa[2] > 0);
  const x0 = Math.min(...els.map((e) => e.caixa[0]));
  const y0 = Math.min(...els.map((e) => e.caixa[1]));
  const x1 = Math.max(...els.map((e) => e.caixa[0] + e.caixa[2]));
  const y1 = Math.max(...els.map((e) => e.caixa[1] + e.caixa[3]));
  const w = x1 - x0;
  const h = y1 - y0;
  return (
    <svg width={(altura * w) / h} height={altura} viewBox={`${x0} ${y0} ${w} ${h}`} style={{ marginBottom: 24 }}>
      <defs dangerouslySetInnerHTML={{ __html: l.defs }} />
      {els.map((e, i) => (e.tipo === "svg" ? <g key={i} dangerouslySetInnerHTML={{ __html: e.markup.replace(/fill="(?!none)[^"]*"/g, `fill="${cor.branco}"`) }} /> : null))}
    </svg>
  );
};

const TDD_RATIO = 282 / 99;
export const CINETICAS: Cin[] = [
  { id: "07", lado: "A", forma: "quadrilateral-07", rot: 8, rotulo: "Reclame AQUI", linhas: [[NUM("90%")], [TXT("dos problemas resolvidos")]], rodape: "*Novembro/25 a outubro/26" },
  { id: "12", lado: "B", forma: "pentagon-03", rot: -6, linhas: [[NUM("77%")], [TXT("a mais de")], [TXT("originação bruta")]], rodape: "*3T25 vs. 3T26" },
  { id: "18", lado: "B", forma: "quadrilateral-12", rot: 4, rotulo: "FIDC Agibank III", linhas: [[LEVE("R$", 140), NUM("2,1"), LEVE("bi", 180)]] },
  {
    id: "24", lado: "B", forma: "pentagon-05", rot: 10,
    topo: <Img src={staticFile("brand/logos/to-de-dono-negative.svg")} style={{ width: 460, height: 460 / TDD_RATIO, marginBottom: 30 }} />,
    linhas: [[NUM("421")], [TXT("contemplados em 2026")]],
  },
  { id: "31", lado: "B", forma: "quadrilateral-03", rot: -8, rotulo: "Crédito consignado INSS", linhas: [[NUM("10%")], [TXT("de market share", 110)]] },
  { id: "37", lado: "A", forma: "quadrilateral-18", rot: 6, rotulo: "Hoje, mais de", linhas: [[NUM("40%")], [TXT("dos nossos atendimentos")], [TXT("já são feitos por IA")]] },
  { id: "38", lado: "B", forma: "pentagon-01", rot: -4, rotulo: "Dados", linhas: [[NUM("100%")], [TXT("centralizados e conversacionais")], [TXT("no Databricks")]] },
  {
    id: "39", lado: "A", forma: "quadrilateral-21", rot: 4,
    topo: <WordmarkFigma id="39" de={1} ate={9} altura={150} />,
    linhas: [[TXT("pode acelerar o tempo de entregas", 64)], [LEVE("de", 84), NUM("90", 300), LEVE("para", 84), NUM("15", 300), LEVE("dias", 84)]],
  },
  {
    id: "40", lado: "B", forma: "pentagon-06", rot: -10,
    topo: <WordmarkFigma id="40" de={1} ate={7} altura={160} />,
    linhas: [[LEVE("com", 84), NUM("22", 340)], [TXT("agentes atuando juntos")]],
  },
];

// ------------------------------------------------------------------ robô (35)

// contorno do ícone oficial brand/icons/novos/robot.svg: cabeça e antena (olhos e boca redesenhados para sorrir e piscar)
const ROBO_CABECA =
  "M1.14,47.97C0.62,47.89 0.14,47.46 0.01,46.98C-0.07,46.70 0.51,13.96 0.60,13.68C0.79,13.04 1.29,12.66 2.02,12.58C2.44,12.54 38.04,11.80 40.15,11.79C41.16,11.79 41.67,12.09 41.89,12.82C41.98,13.11 42.56,45.97 42.49,46.26C42.32,46.87 41.79,47.21 40.89,47.30C40.55,47.34 31.84,47.50 21.52,47.67C11.20,47.84 2.46,47.98 2.09,48.00C1.73,48.01 1.30,48.00 1.14,47.97Z";
const ROBO_ANTENA =
  "M20.52,10.40C19.75,10.26 19.38,9.73 19.33,8.70C19.30,7.87 19.27,7.81 18.69,7.35C15.86,5.08 17.12,0.50 20.70,0.04C24.84,-0.49 27.06,4.74 23.80,7.35C23.23,7.81 23.16,7.94 23.16,8.61C23.16,9.49 22.93,9.97 22.37,10.26C22.05,10.43 21.07,10.50 20.52,10.40Z";

/** Robô: `piscada` 0 = olho direito aberto, 1 = fechado (arco); `sorriso` 0 = boca reta (como o ícone), 1 = sorriso leve. */
export const Robo: React.FC<{ tam: number; c: string; fundo: string; piscada?: number; sorriso?: number }> = ({ tam, c, fundo, piscada = 0, sorriso = 1 }) => {
  const curva = 3.2 * sorriso;
  return (
    <svg width={(tam * 42.49) / 48} height={tam} viewBox="-1 -1 44.49 50" style={{ overflow: "visible" }}>
      <path d={ROBO_CABECA} fill={c} />
      <path d={ROBO_ANTENA} fill={c} />
      <circle cx={12.3} cy={27.3} r={4.15} fill={fundo} />
      {piscada < 0.5 ? (
        <ellipse cx={30.55} cy={26.9} rx={4.15} ry={4.15 * (1 - piscada * 1.6)} fill={fundo} />
      ) : (
        <path d="M26.6,27.6 Q30.55,24.2 34.5,27.6" fill="none" stroke={fundo} strokeWidth={2.4} strokeLinecap="round" />
      )}
      <path d={`M12.2,37.2 Q21.3,${37.2 + curva} 30.4,36.8`} fill="none" stroke={fundo} strokeWidth={3.6} strokeLinecap="round" />
    </svg>
  );
};

/** Quadros-chave do 35: (a) a grade de robôs, como as lojas do 05; (b) o robô grande que sorri e pisca. */
export const Robo35: React.FC<{ quadro: "grade" | "final" }> = ({ quadro }) => {
  if (quadro === "final")
    return (
      <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro, alignItems: "center", justifyContent: "center" }}>
        <Robo tam={460} c={cor.azul} fundo={cor.cinzaClaro} piscada={1} sorriso={1} />
      </AbsoluteFill>
    );
  const T = 92;
  const itens: React.ReactNode[] = [];
  for (let l = -3; l <= 3; l++)
    for (let k = -6; k <= 6; k++) {
      const d = Math.hypot(k, l * 1.4);
      itens.push(
        <div key={`${k}${l}`} style={{ position: "absolute", left: 960 + k * 150 - (T * 42.49) / 96, top: 540 + l * 150 - T / 2 }}>
          <Robo tam={T} c={d < 3.2 ? cor.azul : cor.verde} fundo={cor.cinzaClaro} sorriso={0.6} />
        </div>,
      );
    }
  return <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }}>{itens}</AbsoluteFill>;
};

// ------------------------------------------------------------------ contact sheet

export const TELAS_P02: { id: string; nome: string; C: React.FC; t?: number }[] = [
  ...["07", "08", "09", "11", "12", "13", "17", "18", "21", "22", "23", "24", "25", "26", "30", "31", "37", "38", "39", "40"].map((id) => {
    const cin = CINETICAS.find((c) => c.id === id);
    return cin
      ? { id, nome: `${id} · tipografia cinética (lado ${cin.lado})`, C: () => <Cinetica c={cin} /> }
      : { id, nome: `${id} · colunas ${COLUNAS[id].variante}`, C: () => <GraficoComparativo g={graficoP02(id)} /> };
  }),
  { id: "34", nome: "34 · recortes (como os veículos)", C: () => <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }}><MosaicoRecortes dur={180} /></AbsoluteFill> },
  { id: "35a", nome: "35 · robôs (como as lojas)", C: () => <Robo35 quadro="grade" /> },
  { id: "35b", nome: "35 · robô sorri e pisca", C: () => <Robo35 quadro="final" /> },
  { id: "MID", nome: "46 + 47 · veículos", C: () => <MosaicoMidia />, t: 110 },
];

/** Layouts ajustados pelo time (Illustrator) + as telas que não foram mexidas, para conferência. */
export const TELAS_P02_AJUSTADAS: { id: string; C: React.FC; t?: number }[] = [
  ...LAYOUTS_P02.map((l) => ({ id: l.id, C: () => <TelaAjustada l={l} /> })),
  ...TELAS_P02.filter((x) => ["34", "35a", "35b", "MID"].includes(x.id)),
];
export const LayoutsP02Ajustados: React.FC = () => (
  <SemMosca.Provider value>
    <AbsoluteFill style={{ backgroundColor: cor.branco }}>
      {TELAS_P02_AJUSTADAS.map(({ id, C, t }, i) => (
        <Sequence key={id} from={i} durationInFrames={1} name={id}>
          <Sequence from={-(t ?? 300)} layout="none">
            <C />
          </Sequence>
        </Sequence>
      ))}
    </AbsoluteFill>
  </SemMosca.Provider>
);

/** Uma tela por quadro (o quadro N da composição é a tela N, no repouso). */
export const LayoutsP02: React.FC = () => (
  <SemMosca.Provider value>
    <AbsoluteFill style={{ backgroundColor: cor.branco }}>
      {TELAS_P02.map(({ id, C, t }, i) => (
        <Sequence key={id} from={i} durationInFrames={1} name={id}>
          <Sequence from={-(t ?? 300)} layout="none">
            <C />
          </Sequence>
        </Sequence>
      ))}
    </AbsoluteFill>
  </SemMosca.Provider>
);
export const P02_LAYOUTS_N = TELAS_P02.length;

/**
 * 35 · transição do robô (como as lojas do 05): a grade de robôs nasce do centro para fora, os robôs se juntam no
 * centro e viram um robô grande, que acena (balança) para quem assiste, sorri e dá uma piscadinha.
 */
export const Robo35Anim: React.FC<{ dur: number }> = ({ dur }) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const k = Math.max(1, 96 / Math.max(dur, 1)); // cabe em espaços menores que 4 s
  const f = t * k;
  const T = 92;
  const junta = 34;
  const forma = junta + 16;
  const robos: React.ReactNode[] = [];
  if (f < forma + 2)
    for (let l = -3; l <= 3; l++)
      for (let c = -6; c <= 6; c++) {
        const d = Math.hypot(c, l * 1.4);
        const nasce = spring({ frame: f - d * 1.6, fps, config: { damping: 12, stiffness: 160 } });
        if (nasce <= 0.01) continue;
        const acende = interpolate(f, [8 + d * 2, 16 + d * 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const vai = interpolate(f, [junta + d * 0.4, forma], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.6, 0, 0.3, 1) });
        const x = (960 + c * 150) * (1 - vai) + 960 * vai;
        const y = (540 + l * 150) * (1 - vai) + 540 * vai;
        robos.push(
          <div key={`${c}${l}`} style={{ position: "absolute", left: x - (T * 42.49) / 96, top: y - T / 2, transform: `scale(${nasce * (1 - 0.5 * vai)})` }}>
            <Robo tam={T} c={interpolateColors(acende, [0, 1], [cor.verde, cor.azul])} fundo={cor.cinzaClaro} sorriso={0.4} />
          </div>,
        );
      }
  const g = spring({ frame: f - forma, fps, config: { damping: 11, stiffness: 140, mass: 0.8 } });
  const aceno = f > forma + 10 ? Math.sin(((f - forma - 10) / 18) * Math.PI * 2) * 8 * interpolate(f, [forma + 10, forma + 46], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const sorriso = interpolate(f, [forma + 6, forma + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pisca = interpolate(f, [forma + 26, forma + 30, forma + 38, forma + 42], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      {robos}
      {f >= forma ? (
        <div style={{ position: "absolute", left: 960 - (420 * 42.49) / 96, top: 540 - 210, transform: `scale(${0.25 + 0.75 * g}) rotate(${aceno}deg)`, transformOrigin: "50% 90%" }}>
          <Robo tam={420} c={cor.azul} fundo={cor.cinzaClaro} sorriso={sorriso} piscada={pisca} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
