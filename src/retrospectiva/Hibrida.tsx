import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile } from "remotion";
import { Icone } from "../brand/Icone";
import { roundedPolygon } from "../brand/roundedPolygon";
import { cor } from "../brand/theme";
import { fontFamily } from "../fonts";
import {
  AReceber,
  Formas,
  FALA_BROLL,
  FALA_MARINA,
  FALA_PIU,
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
 * Retrospectiva 2026 · proposta híbrida "Janela + Faixas" (roteiro técnico final).
 * Tudo é módulo oficial: painéis com cantos arredondados e vãos diagonais
 * (assets/modulos do Brandbook). A fala vira janela; as faixas são os painéis
 * dos módulos entrando em cascata de baixo para cima.
 *
 * Texto: só o copy do roteiro técnico final. Pessoas: frames PROVISÓRIOS.
 */

export const QUADRO_H = 30;

type P = [number, number];
const JULIANO = FALA_PIU; // provisório
const GRAZI = FALA_MARINA; // provisório
const MARINA = FALA_BROLL; // provisório
const LOGO_AGI = "brand/logos/agi-positive.svg";
const AGI_RATIO = 733.68 / 513.87;
const VAO = 44; // vão entre painéis (~5% do módulo)

const ret = (x: number, y: number, w: number, h: number): P[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];

/** Painel de módulo: polígono de cantos arredondados; cor sólida ou imagem (cover no bbox). */
const Painel: React.FC<{
  pts: P[];
  r?: number;
  c?: string;
  src?: string;
  foco?: string;
  children?: React.ReactNode;
}> = ({ pts, r = 16, c, src, foco = "50% 30%", children }) => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, y0, x1, y1] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  return (
    <AbsoluteFill style={{ clipPath: `path('${roundedPolygon(pts, r)}')`, backgroundColor: c }}>
      {src ? (
        <Img
          src={staticFile(src)}
          style={{ position: "absolute", left: x0, top: y0, width: x1 - x0, height: y1 - y0, objectFit: "cover", objectPosition: foco }}
        />
      ) : null}
      {children}
    </AbsoluteFill>
  );
};

const Rodape: React.FC<{ children: string }> = ({ children }) => (
  <T x={X} y={985} tam={24} c={cor.azul}>{children}</T>
);

const LogoAgi: React.FC<{ cx: number; cy: number; h: number }> = ({ cx, cy, h }) => (
  <Img src={staticFile(LOGO_AGI)} style={{ position: "absolute", height: h, left: cx - (h * AGI_RATIO) / 2, top: cy - h / 2 }} />
);

/** GC: nome sem placa (técnica da referência) + traço verde de módulo. */
const GC: React.FC<{ nome: string }> = ({ nome }) => (
  <>
    <div style={{ position: "absolute", left: X, top: 900, width: 64, height: 10, borderRadius: 12, backgroundColor: cor.verde }} />
    <T x={X} y={926} tam={44} peso={700} c={cor.branco} style={{ textShadow: "0 1px 14px rgba(0,15,68,.45)" }}>
      {nome}
    </T>
  </>
);

/* ---------------------------------------------------- abertura (logo → fala) */

const H01: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <LogoAgi cx={W / 2} cy={540} h={210} />
  </AbsoluteFill>
);

const H02: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <LogoAgi cx={W / 2} cy={190} h={150} />
    <Painel pts={ret(690, 420, 540, 400)} src={JULIANO} />
  </AbsoluteFill>
);

const H03: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <Painel pts={[[90, 90], [420, 90], [330, 990], [90, 990]]} c={cor.azul} />
    <Painel pts={[[420 + VAO, 90], [1830, 90], [1830, 990], [330 + VAO, 990]]} r={30} src={JULIANO} />
  </AbsoluteFill>
);

const H04: React.FC = () => (
  <AbsoluteFill>
    <Painel pts={ret(0, 0, 1920, 1080)} r={0} src={JULIANO} />
    <GC nome="Juliano" />
  </AbsoluteFill>
);

/* ------------------------------------------------------- fala → janela → dado */

const H05: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <Painel pts={ret(610, 120, 700, 420)} r={30} src={GRAZI} foco="45% 30%" />
    <Painel pts={[[140, 620], [900, 620], [860, 1080], [140, 1080]]} c={cor.branco}>
      <T x={200} y={680} tam={48} peso={500} c={cor.azul}>Reclame AQUI</T>
    </Painel>
    <Painel pts={[[900 + VAO, 620], [1780, 620], [1780, 1080], [860 + VAO, 1080]]} c={cor.azul}>
      <T x={990} y={660} tam={260} peso={800} c={cor.branco} lh={1}>90%</T>
    </Painel>
  </AbsoluteFill>
);

/* --------------------------------------------------------------- comparativo */

const H06: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <T x={X} y={150} tam={52} peso={500} c={cor.azul}>Total NPS</T>
    <Painel pts={[[140, 470], [760, 470], [716, 920], [140, 920]]} c={cor.branco}>
      <T x={196} y={510} tam={34} c={cor.azul}>2025</T>
      <T x={186} y={690} tam={210} peso={800} c={cor.azul}>72</T>
    </Painel>
    <Painel pts={[[820, 300], [1780, 300], [1780, 920], [760, 920]]} c={cor.azul}>
      <T x={880} y={344} tam={34} c={cor.branco}>2026</T>
      <T x={866} y={560} tam={320} peso={800} c={cor.branco} lh={1}>77</T>
    </Painel>
    <Pilula x={1500} y={350} fundo={cor.verde} c={cor.azulEscuro} tam={44} icone={SETA_CIMA}>7%</Pilula>
    <Rodape>*Janeiro/25 a novembro/26</Rodape>
    <Formas
      tela="H06"
      formas={[{ id: "a", nome: "triangle-04", x: 1660, y: 110, largura: 100, cor: cor.verde }]}
      zonas={[
        { id: "t", x: X, y: 150, largura: 300, altura: 60 },
        { id: "m", x: 140, y: 300, largura: 1640, altura: 620 },
      ]}
    />
  </AbsoluteFill>
);

/* ---------------------------------------------------- gráfico (dado do pptx) */

const TRIMESTRES: [string, number][] = [
  ["1T25", 4], ["2T25", 4], ["3T25", 8], ["4T25", 9], ["1T26", 12], ["2T26", 23], ["3T26", 27],
];

const H07: React.FC = () => {
  const base = 880;
  const larg = 190;
  const passo = 236;
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <T x={X} y={120} tam={52} peso={500} c={cor.azul}>Ranking de reclamações BCB</T>
      <T x={X} y={196} tam={64} peso={300} c={cor.azul}>8ª posição</T>
      <div style={{ position: "absolute", left: 470, top: 214 }}>
        <Icone arquivo={SETA_DIR} cor={cor.azul} tamanho={44} />
      </div>
      <T x={540} y={190} tam={72} peso={800} c={cor.azul}>27ª posição</T>
      <Pilula x={1040} y={204} fundo={cor.verde} c={cor.azulEscuro} tam={38} icone={SETA_BAIXO}>19 posições</Pilula>
      {TRIMESTRES.map(([q, v], i) => {
        const h = (520 * v) / 27;
        const x = 180 + i * passo;
        const dest = q === "3T25" || q === "3T26";
        const novo = q.endsWith("26");
        return (
          <React.Fragment key={q}>
            <Painel pts={ret(x, base - h, larg, h)} c={novo ? cor.azul : cor.branco} />
            <T x={x} y={base - h - (dest ? 92 : 56)} w={larg} tam={dest ? 72 : 40} peso={dest ? 800 : 500} c={cor.azul} style={{ textAlign: "center" }}>
              {`${v}ª`}
            </T>
            <T x={x} y={base + 18} w={larg} tam={30} peso={dest ? 700 : 400} c={cor.azul} style={{ textAlign: "center" }}>
              {q}
            </T>
          </React.Fragment>
        );
      })}
      <Rodape>*3T25 vs. 3T26</Rodape>
    </AbsoluteFill>
  );
};

/* -------------------------------------------- gráfico simples (de → para) */

const H08: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <Painel pts={[[140, 150], [1780, 150], [1780, 330], [140, 380]]} c={cor.azul}>
      <T x={210} y={208} tam={60} peso={500} c={cor.branco}>Lucro líquido</T>
    </Painel>
    <Painel pts={[[140, 380 + VAO], [1780, 330 + VAO], [1780, 900], [140, 900]]} c={cor.branco}>
      <T x={210} y={580} tam={110} peso={300} c={cor.azul}>R$ 210 mi.</T>
      <div style={{ position: "absolute", left: 790, top: 612 }}>
        <Icone arquivo={SETA_DIR} cor={cor.azul} tamanho={60} />
      </div>
      <T x={890} y={540} tam={160} peso={800} c={cor.azul}>R$ 276 mi.</T>
      <Pilula x={210} y={760} fundo={cor.verde} c={cor.azulEscuro} tam={44} icone={SETA_CIMA}>31%</Pilula>
    </Painel>
    <Rodape>*3T25 vs. 3T26</Rodape>
  </AbsoluteFill>
);

/* ----------------------------------------------------------------- lettering */

const H09: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <T x={X} y={220} tam={64} c={cor.azul}>Hoje, mais de</T>
    <Painel pts={[[140, 330], [1080, 330], [1010, 830], [140, 830]]} r={30} c={cor.azul}>
      <T x={200} y={400} tam={380} peso={800} c={cor.branco} lh={1}>40%</T>
    </Painel>
    <T x={1110} y={420} tam={68} peso={500} c={cor.azul} w={680} lh={1.12}>dos nossos atendimentos já são feitos por IA</T>
    <Formas
      tela="H09"
      formas={[
        { id: "a", nome: "quadrilateral-13", x: 1420, y: 840, largura: 200, cor: cor.verde, modo: "outline", rotacao: -8 },
        { id: "b", nome: "triangle-09", x: 1640, y: 140, largura: 90, cor: cor.amarelo },
      ]}
      zonas={[
        { id: "t0", x: X, y: 220, largura: 400, altura: 80 },
        { id: "p", x: 140, y: 330, largura: 940, altura: 500 },
        { id: "t1", x: 1110, y: 420, largura: 680, altura: 320 },
      ]}
    />
  </AbsoluteFill>
);

/* ------------------------------------------------------------------- pílulas */

const H10: React.FC = () => {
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
      <Formas
        tela="H10"
        formas={[
          { id: "a", nome: "pentagon-01", x: 1580, y: 780, largura: 190, cor: cor.verde },
          { id: "b", nome: "triangle-04", x: 220, y: 160, largura: 110, cor: cor.azul, modo: "outline" },
        ]}
        zonas={[
          { id: "p", x: 230, y: 400, largura: 1460, altura: 120 },
          { id: "t", x: 600, y: 580, largura: 720, altura: 80 },
        ]}
      />
    </AbsoluteFill>
  );
};

/* --------------------------------------------------------------------- mídia */

const VEICULOS_45 = ["G1", "Bloomberg Línea", "Finsiders Brasil", "Forbes Brasil", "Infomoney"];

const H11: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <T x={X} y={400} tam={76} peso={700} c={cor.azul} w={640} lh={1.05}>pelos principais investidores do mundo,</T>
    {VEICULOS_45.map((v, i) => {
      const aberto = i === 1;
      const y = 140 + i * 116 + (i > 1 ? 330 : 0);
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
                  <AReceber texto="captura da matéria (link no roteiro)" c={cor.azul} />
                </div>
              </Painel>
            ) : null}
          </Painel>
        </React.Fragment>
      );
    })}
  </AbsoluteFill>
);

/* ----------------------------------------------------------- tela dividida */

const H12: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <Painel pts={[[0, 0], [620, 0], [700, 1080], [0, 1080]]} r={0} src={MARINA} foco="62% 30%" />
    <Painel pts={[[620 + VAO, 0], [1290, 0], [1210, 1080], [700 + VAO, 1080]]} src={JULIANO} foco="35% 30%" />
    <Painel pts={[[1290 + VAO, 0], [1920, 0], [1920, 1080], [1210 + VAO, 1080]]} r={0} src={GRAZI} foco="40% 30%" />
  </AbsoluteFill>
);

/* ---------------------------------------------------- transição com ilustração */

const H13: React.FC = () => (
  <AbsoluteFill>
    <Painel pts={ret(0, 0, 1920, 1080)} r={0} src={GRAZI} />
    <Painel pts={[[0, 300], [1920, 250], [1920, 1080], [0, 1080]]} r={0} c={cor.azul} />
    <Painel pts={[[90, 300 + VAO + 40], [1830, 250 + VAO + 70], [1830, 1080], [90, 1080]]} c={cor.verde} />
    <Painel pts={[[90, 470], [1830, 440], [1830, 1080], [90, 1080]]} c={cor.branco}>
      <div style={{ position: "absolute", left: 90, top: 470, width: 1740, height: 600 }}>
        <AReceber texto="cena 19 · ilustração: bonequinhos acendendo no mapa do Brasil" c={cor.azul} />
      </div>
    </Painel>
  </AbsoluteFill>
);

/* -------------------------------------------------------------- encerramento */

const H14: React.FC = () => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <T x={0} y={250} tam={120} peso={700} c={cor.azul} centro>Pode vir, 2027!</T>
    <T x={0} y={400} tam={72} c={cor.azul} centro>Estamos prontos!</T>
    <LogoAgi cx={W / 2} cy={720} h={130} />
    <Formas
      tela="H14"
      formas={[
        { id: "a", nome: "quadrilateral-19", x: 1480, y: 790, largura: 560, cor: cor.azul, sangra: true },
        { id: "b", nome: "triangle-07", x: 230, y: 150, largura: 110, cor: cor.verde },
      ]}
      zonas={[
        { id: "t", x: 520, y: 250, largura: 880, altura: 240 },
        { id: "logo", x: 860, y: 650, largura: 200, altura: 140 },
      ]}
    />
  </AbsoluteFill>
);

export const QUADROS_H: { id: string; C: React.FC }[] = [
  { id: "H01", C: H01 }, { id: "H02", C: H02 }, { id: "H03", C: H03 }, { id: "H04", C: H04 },
  { id: "H05", C: H05 }, { id: "H06", C: H06 }, { id: "H07", C: H07 }, { id: "H08", C: H08 },
  { id: "H09", C: H09 }, { id: "H10", C: H10 }, { id: "H11", C: H11 }, { id: "H12", C: H12 },
  { id: "H13", C: H13 }, { id: "H14", C: H14 },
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
