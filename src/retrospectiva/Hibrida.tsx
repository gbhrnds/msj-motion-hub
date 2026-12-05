import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile } from "remotion";
import { Icone } from "../brand/Icone";
import { roundedPolygon } from "../brand/roundedPolygon";
import { cor } from "../brand/theme";
import { fontFamily } from "../fonts";
import {
  AReceber,
  Formas,
  Fundo,
  Pilula,
  SETA_BAIXO,
  SETA_CIMA,
  SETA_DIR,
  T,
  W,
  X,
} from "./Storyboard";

/*
 * Retrospectiva 2026 · proposta híbrida "Janela + Faixas" (roteiro técnico final, v2).
 * Tudo é módulo oficial: painéis com cantos arredondados e vãos diagonais
 * (assets/modulos do Brandbook). Gesto único de costura: retângulo ↔ quadrado
 * (a fala em tela cheia vira janela quadrada e vice-versa).
 * Gráficos: todos os módulos têm a MESMA altura (MOD_H); só a largura varia com o valor.
 * Logo agi: grande e centralizado na abertura e na assinatura; mosca no canto superior
 * direito no resto do vídeo.
 *
 * Texto: só o copy do roteiro técnico final. Pessoas e b-roll: quadros da montagem VS02.
 */

export const QUADRO_H = 30;

export type P = [number, number];
export const JULIANO = "projects/retrospectiva-2026/storyboard/montagem/grazi-b.jpg"; // Juliano saiu do vídeo; mantido só para o 51 antigo
export const GRAZI = "projects/retrospectiva-2026/storyboard/montagem/grazi.jpg"; // quadro da montagem VS02
export const MARINA = "projects/retrospectiva-2026/storyboard/montagem/marina.jpg"; // quadro da montagem VS02
export const BROLL = "projects/retrospectiva-2026/storyboard/montagem/broll.jpg"; // quadro da montagem VS02
const LOGO_AGI = "brand/logos/agi-positive.svg";
const LOGO_AGI_NEG = "brand/logos/agi-negative.svg";
const AGI_RATIO = 733.68 / 513.87;
const VAO = 44; // vão entre painéis grandes (~5% do módulo)

/** Altura única dos módulos de dado (gráficos). Só a largura varia. */
export const MOD_H = 160;
const MOD_VAO = 20; // vão entre módulos de dado
const MOD_DIAG = 30; // inclinação do vão diagonal
const DIR = 1780; // borda direita da coluna de conteúdo

export const ret = (x: number, y: number, w: number, h: number): P[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];

/** Painel de módulo: polígono de cantos arredondados; cor sólida ou imagem (cover no bbox, escala uniforme). */
export const Painel: React.FC<{
  pts: P[];
  r?: number;
  c?: string;
  src?: string;
  foco?: [number, number];
  zoom?: number;
  children?: React.ReactNode;
}> = ({ pts, r = 16, c, src, foco = [0.5, 0.3], zoom = 1, children }) => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, y0, x1, y1] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const [w, h] = [(x1 - x0) * zoom, (y1 - y0) * zoom];
  return (
    <AbsoluteFill style={{ clipPath: `path('${roundedPolygon(pts, r)}')`, backgroundColor: c }}>
      {src ? (
        <Img
          src={staticFile(src)}
          style={{
            position: "absolute",
            left: x0 - (w - (x1 - x0)) * foco[0],
            top: y0 - (h - (y1 - y0)) * foco[1],
            width: w,
            height: h,
            objectFit: "cover",
            objectPosition: `${foco[0] * 100}% ${foco[1] * 100}%`,
          }}
        />
      ) : null}
      {children}
    </AbsoluteFill>
  );
};

export const Rodape: React.FC<{ children: string }> = ({ children }) => (
  <T x={X} y={985} tam={24} c={cor.azul}>{children}</T>
);

export const LogoAgi: React.FC<{ cx: number; cy: number; h: number; neg?: boolean }> = ({ cx, cy, h, neg }) => (
  <Img
    src={staticFile(neg ? LOGO_AGI_NEG : LOGO_AGI)}
    style={{ position: "absolute", height: h, left: cx - (h * AGI_RATIO) / 2, top: cy - h / 2 }}
  />
);

/** Mosca: logo agi no canto superior direito (alinhado à coluna de conteúdo). */
export const MOSCA = { h: 56, cx: DIR - (56 * AGI_RATIO) / 2, cy: 64 + 28 };
export const Mosca: React.FC<{ neg?: boolean }> = ({ neg }) => <LogoAgi cx={MOSCA.cx} cy={MOSCA.cy} h={MOSCA.h} neg={neg} />;
const ZONA_MOSCA = { id: "mosca", x: DIR - 90, y: 60, largura: 90, altura: 64 };

/** GC: nome sem placa (técnica da referência) + traço verde de módulo. */
export const GC: React.FC<{ nome: string; dy?: number }> = ({ nome, dy = 0 }) => (
  <div style={{ position: "absolute", left: 0, top: dy, width: W, height: 1080 }}>
    <div style={{ position: "absolute", left: X, top: 900, width: 64, height: 10, borderRadius: 12, backgroundColor: cor.verde }} />
    <T x={X} y={926} tam={44} peso={700} c={cor.branco} style={{ textShadow: "0 1px 14px rgba(0,15,68,.45)" }}>
      {nome}
    </T>
  </div>
);

/* ------------------------------------------------- módulos de dado (gráficos) */

export type Linha = { rotulo?: string; valor: number; texto: string; destaque?: boolean };

/**
 * Linha de gráfico: [módulo-rótulo] / vão diagonal / [módulo-barra].
 * Altura fixa MOD_H; a largura da barra é proporcional ao valor (base zero).
 * `p` = crescimento da barra (0..1), `dy` = deslocamento vertical (entrada/saída).
 */
export const LinhaModulo: React.FC<{ y: number; l: Linha; max: number; p?: number; dy?: number; texto?: string }> = ({
  y: y0,
  l,
  max,
  p = 1,
  dy = 0,
  texto,
}) => {
  const y = y0 + dy;
  const rotW = l.rotulo ? 240 : 0;
  const xTop = l.rotulo ? X + rotW + MOD_VAO : X;
  const xBot = l.rotulo ? xTop - MOD_DIAG : X;
  const xe = Math.max(xTop + 60, xTop + ((DIR - xTop) * l.valor * p) / max);
  const fundo = l.destaque ? cor.azul : cor.branco;
  const tinta = l.destaque ? cor.branco : cor.azul;
  return (
    <>
      {l.rotulo ? (
        <Painel pts={[[X, y], [X + rotW, y], [X + rotW - MOD_DIAG, y + MOD_H], [X, y + MOD_H]]} c={fundo}>
          <T x={X + 36} y={y + (MOD_H - 46) / 2} tam={44} peso={l.destaque ? 700 : 400} c={tinta}>
            {l.rotulo}
          </T>
        </Painel>
      ) : null}
      <Painel pts={[[xTop, y], [xe, y], [xe, y + MOD_H], [xBot, y + MOD_H]]} c={fundo}>
        <div
          style={{
            position: "absolute",
            left: xe - 900,
            top: y + (MOD_H - 104) / 2,
            width: 860,
            textAlign: "right",
            fontFamily,
            fontWeight: 800,
            fontSize: 104,
            lineHeight: 1,
            letterSpacing: "-0.02em",
            color: tinta,
            opacity: xe - xTop > 300 ? 1 : 0,
          }}
        >
          {texto ?? l.texto}
        </div>
      </Painel>
    </>
  );
};

/** Posições do gráfico de 2 linhas (comparativo e de → para). */
export const GRAF = { titulo: 230, l1: 390, l2: 390 + MOD_H + 24, pilula: 800 };

/* ---------------------------------------------------- abertura (logo → b-roll) */

const H01: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <LogoAgi cx={W / 2} cy={540} h={210} />
  </AbsoluteFill>
);

/** O logo diminui e voa para o canto (vira mosca); o quadrado com o b-roll sobe de baixo. */
const H02: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <Mosca />
    <Painel pts={ret(690, 300, 540, 540)} r={30} src={BROLL} foco={[0.55, 0.6]} zoom={1.15} />
  </AbsoluteFill>
);

/** Quadrado → retângulo: a janela abre até 16:9 (a imagem só recorta, nunca distorce). */
const H03: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <Painel pts={ret(230, 130, 1460, 821)} r={30} src={BROLL} foco={[0.85, 0.8]} zoom={1.3} />
    <Mosca />
  </AbsoluteFill>
);

const H04: React.FC = () => (
  <AbsoluteFill>
    <Painel pts={ret(0, 0, 1920, 1080)} r={0} src={BROLL} foco={[0.85, 0.8]} zoom={1.3} />
    <Mosca neg />
  </AbsoluteFill>
);

/* -------------------------------------------------------------------- falas */

const H05: React.FC = () => (
  <AbsoluteFill>
    <Painel pts={ret(0, 0, 1920, 1080)} r={0} src={JULIANO} />
    <Mosca neg />
    <GC nome="Juliano" />
  </AbsoluteFill>
);

/** Retângulo → quadrado: a fala encolhe para a janela quadrada e segura ~1s no cinza. */
const H06: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <Painel pts={ret(680, 260, 560, 560)} r={30} src={GRAZI} foco={[0.45, 0.3]} />
    <Mosca />
  </AbsoluteFill>
);

/* --------------------------------------------- comparativo (mesma altura) */

export const NPS: Linha[] = [
  { rotulo: "2025", valor: 72, texto: "72" },
  { rotulo: "2026", valor: 77, texto: "77", destaque: true },
];

export const Comparativo: React.FC = () => (
  <>
    <T x={X} y={GRAF.titulo} tam={60} peso={500} c={cor.azul}>Total NPS</T>
    <LinhaModulo y={GRAF.l1} l={NPS[0]} max={77} />
    <LinhaModulo y={GRAF.l2} l={NPS[1]} max={77} />
    <Pilula x={X} y={GRAF.pilula} fundo={cor.verde} c={cor.azulEscuro} tam={44} icone={SETA_CIMA}>7%</Pilula>
    <Rodape>*Janeiro/25 a novembro/26</Rodape>
  </>
);

const H07: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <Comparativo />
    <Mosca />
  </AbsoluteFill>
);

/* ------------------------------------ ranking por trimestre (faixa de módulos) */

const TRIMESTRES: [string, number][] = [
  ["1T25", 4], ["2T25", 4], ["3T25", 8], ["4T25", 9], ["1T26", 12], ["2T26", 23], ["3T26", 27],
];

const H08: React.FC = () => {
  const y = 520;
  const gap = 16;
  const d = 20; // inclinação dos vãos
  const unid = (DIR - X - gap * (TRIMESTRES.length - 1)) / TRIMESTRES.reduce((s, [, v]) => s + v, 0);
  let x = X;
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <T x={X} y={200} tam={60} peso={500} c={cor.azul}>Ranking de reclamações BCB</T>
      <T x={X} y={296} tam={56} peso={300} c={cor.azul}>8ª posição</T>
      <div style={{ position: "absolute", left: 412, top: 310 }}>
        <Icone arquivo={SETA_DIR} cor={cor.azul} tamanho={40} />
      </div>
      <T x={476} y={290} tam={64} peso={800} c={cor.azul}>27ª posição</T>
      <Pilula x={900} y={296} fundo={cor.verde} c={cor.azulEscuro} tam={36} icone={SETA_BAIXO}>19 posições</Pilula>
      {TRIMESTRES.map(([q, v], i) => {
        const w = v * unid;
        const x0 = x;
        x += w + gap;
        const ultimo = i === TRIMESTRES.length - 1;
        const esq = i === 0 ? 0 : d; // vão diagonal entre módulos
        const dir = ultimo ? 0 : d;
        const novo = q.endsWith("26");
        const dest = q === "3T25" || q === "3T26";
        return (
          <React.Fragment key={q}>
            <Painel
              pts={[[x0 + esq / 2, y], [x0 + w + dir / 2, y], [x0 + w - dir / 2, y + MOD_H], [x0 - esq / 2, y + MOD_H]]}
              r={12}
              c={novo ? cor.azul : cor.branco}
            >
              <T
                x={x0}
                y={y + (MOD_H - (dest ? 72 : 40)) / 2}
                w={w}
                tam={dest ? (ultimo ? 72 : 52) : 40}
                peso={dest ? 800 : 500}
                c={novo ? cor.branco : cor.azul}
                style={{ textAlign: "center" }}
              >
                {`${v}ª`}
              </T>
            </Painel>
            <T x={x0} y={y + MOD_H + 22} w={w} tam={28} peso={dest ? 700 : 400} c={cor.azul} style={{ textAlign: "center" }}>
              {q}
            </T>
          </React.Fragment>
        );
      })}
      <Rodape>*3T25 vs. 3T26</Rodape>
      <Mosca />
    </AbsoluteFill>
  );
};

/* -------------------------------------------- gráfico de → para (mesma altura) */

const H09: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <T x={X} y={GRAF.titulo} tam={60} peso={500} c={cor.azul}>Lucro líquido</T>
    <LinhaModulo y={GRAF.l1} l={{ valor: 210, texto: "R$ 210 mi." }} max={276} />
    <LinhaModulo y={GRAF.l2} l={{ valor: 276, texto: "R$ 276 mi.", destaque: true }} max={276} />
    <Pilula x={X} y={GRAF.pilula} fundo={cor.verde} c={cor.azulEscuro} tam={44} icone={SETA_CIMA}>31%</Pilula>
    <Rodape>*3T25 vs. 3T26</Rodape>
    <Mosca />
  </AbsoluteFill>
);

/* ----------------------------------------------------------------- lettering */

const H10: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <T x={X} y={220} tam={64} c={cor.azul}>Hoje, mais de</T>
    <Painel pts={[[140, 330], [1080, 330], [1010, 830], [140, 830]]} r={30} c={cor.azul}>
      <T x={200} y={400} tam={380} peso={800} c={cor.branco} lh={1}>40%</T>
    </Painel>
    <T x={1110} y={420} tam={68} peso={500} c={cor.azul} w={680} lh={1.12}>dos nossos atendimentos já são feitos por IA</T>
    <Mosca />
    <Formas
      tela="H10"
      formas={[
        { id: "a", nome: "quadrilateral-13", x: 1420, y: 840, largura: 200, cor: cor.verde, modo: "outline", rotacao: -8 },
        { id: "b", nome: "triangle-09", x: 1500, y: 170, largura: 90, cor: cor.amarelo },
      ]}
      zonas={[
        { id: "t0", x: X, y: 220, largura: 400, altura: 80 },
        { id: "p", x: 140, y: 330, largura: 940, altura: 500 },
        { id: "t1", x: 1110, y: 420, largura: 680, altura: 320 },
        ZONA_MOSCA,
      ]}
    />
  </AbsoluteFill>
);

/* ------------------------------------------------------------------- pílulas */

const H11: React.FC = () => {
  const pilulas: [string, string][] = [
    ["Open finance,", cor.azul],
    ["CDB", cor.azulMedio],
  ];
  const caixa = (t: string, c: string) => (
    <div key={t} style={{ height: 120, padding: "0 48px", borderRadius: 16, backgroundColor: c, display: "flex", alignItems: "center", fontFamily, fontWeight: 700, fontSize: 68, color: cor.branco }}>
      {t}
    </div>
  );
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <div style={{ position: "absolute", left: 0, top: 400, width: W, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
        {pilulas.map(([t, c]) => caixa(t, c))}
        <div style={{ fontFamily, fontSize: 68, color: cor.azul, padding: "0 4px" }}>e</div>
        {caixa("carteiras digitais", cor.azulEscuro)}
      </div>
      <T x={0} y={580} tam={64} c={cor.azul} centro>para todos os clientes</T>
      <Mosca />
      <Formas
        tela="H11"
        formas={[
          { id: "a", nome: "pentagon-01", x: 1580, y: 780, largura: 190, cor: cor.verde },
          { id: "b", nome: "triangle-04", x: 220, y: 160, largura: 110, cor: cor.azul, modo: "outline" },
        ]}
        zonas={[
          { id: "p", x: 230, y: 400, largura: 1460, altura: 120 },
          { id: "t", x: 600, y: 580, largura: 720, altura: 80 },
          ZONA_MOSCA,
        ]}
      />
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------------------- mídia */

const VEICULOS_46 = ["G1", "Bloomberg Línea", "Finsiders Brasil", "Forbes Brasil", "Infomoney"];

const H12: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <T x={X} y={400} tam={76} peso={700} c={cor.azul} w={640} lh={1.05}>pelos principais investidores do mundo,</T>
    {VEICULOS_46.map((v, i) => {
      const aberto = i === 1;
      const y = 170 + i * 110 + (i > 1 ? 330 : 0);
      return (
        <React.Fragment key={v}>
          {aberto ? (
            <div style={{ position: "absolute", left: 990, top: y + 24 }}>
              <Icone arquivo="brand/icons/triangle-up.svg" cor={cor.verde} tamanho={30} style={{ rotate: "90deg" }} />
            </div>
          ) : null}
          <Painel pts={ret(1050, y, 730, aberto ? 420 : 80)} c={aberto ? cor.branco : cor.azul}>
            <T x={1090} y={y + 20} tam={34} peso={600} c={aberto ? cor.azul : cor.branco}>{v}</T>
            {aberto ? (
              <Painel pts={ret(1090, y + 90, 650, 290)} r={12} c={cor.cinzaClaro}>
                <div style={{ position: "absolute", left: 1090, top: y + 90, width: 650, height: 290 }}>
                  <AReceber texto="miniatura da matéria + headline (cena 46)" c={cor.azul} />
                </div>
              </Painel>
            ) : null}
          </Painel>
        </React.Fragment>
      );
    })}
    <Mosca />
  </AbsoluteFill>
);

/* ----------------------------------------------------------- tela dividida */

const H13: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <Painel pts={[[0, 0], [620, 0], [700, 1080], [0, 1080]]} r={0} src={MARINA} foco={[0.62, 0.3]} />
    <Painel pts={[[620 + VAO, 0], [1290, 0], [1210, 1080], [700 + VAO, 1080]]} src={JULIANO} foco={[0.35, 0.3]} />
    <Painel pts={[[1290 + VAO, 0], [1920, 0], [1920, 1080], [1210 + VAO, 1080]]} r={0} src={GRAZI} foco={[0.4, 0.3]} />
    <Mosca neg />
  </AbsoluteFill>
);

/* ---------------------------------------------------- transição com ilustração */

const H14: React.FC = () => (
  <AbsoluteFill>
    <Painel pts={ret(0, 0, 1920, 1080)} r={0} src={GRAZI} />
    <Painel pts={[[0, 300], [1920, 250], [1920, 1080], [0, 1080]]} r={0} c={cor.azul} />
    <Painel pts={[[90, 300 + VAO + 40], [1830, 250 + VAO + 70], [1830, 1080], [90, 1080]]} c={cor.verde} />
    <Painel pts={[[90, 470], [1830, 440], [1830, 1080], [90, 1080]]} c={cor.branco}>
      <div style={{ position: "absolute", left: 90, top: 470, width: 1740, height: 600 }}>
        <AReceber texto="cena 19 · ilustração: bonequinhos acendendo no mapa do Brasil" c={cor.azul} />
      </div>
    </Painel>
    <Mosca neg />
  </AbsoluteFill>
);

/* -------------------------------------------------- assinatura (cena 51) */

/** A mosca volta ao centro e cresce: fecha o vídeo como abriu. */
const H15: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <LogoAgi cx={W / 2} cy={540} h={210} />
  </AbsoluteFill>
);

export const QUADROS_H: { id: string; C: React.FC }[] = [
  { id: "H01", C: H01 }, { id: "H02", C: H02 }, { id: "H03", C: H03 }, { id: "H04", C: H04 },
  { id: "H05", C: H05 }, { id: "H06", C: H06 }, { id: "H07", C: H07 }, { id: "H08", C: H08 },
  { id: "H09", C: H09 }, { id: "H10", C: H10 }, { id: "H11", C: H11 }, { id: "H12", C: H12 },
  { id: "H13", C: H13 }, { id: "H14", C: H14 }, { id: "H15", C: H15 },
];

export const RetrospectivaHibrida: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: cor.branco }}>
    {QUADROS_H.map(({ id, C }, i) => (
      <Sequence key={id} from={i * QUADRO_H} durationInFrames={QUADRO_H} name={id}>
        <C />
      </Sequence>
    ))}
  </AbsoluteFill>
);
