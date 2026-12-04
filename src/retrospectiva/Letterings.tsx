import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile } from "remotion";
import { cor } from "../brand/theme";
import { fontFamily } from "../fonts";
import { Centro, MoscaF, RodapeF, Wordmark } from "./Familias";
import { Painel } from "./Hibrida";
import { caixa, fileira, VAO } from "./Modulo";
import { Fundo, T, W, X } from "./Storyboard";

/*
 * Retrospectiva 2026 · storyboard das cenas de LETTERING (07, 12, 16, 18, 24, 31, 37, 38, 39, 40).
 * Copy 100% do roteiro técnico final; nada inventado.
 *
 * Dois templates:
 *   FAIXA   (só número: 07, 12, 18, 31) — faixa azul de borda inclinada atravessando a tela,
 *           com a faixa verde em cascata atrás; rótulo, número enorme e complemento alinhados
 *           à margem esquerda (X), como na proposta C (Faixas).
 *   MÓDULO  (número + frase, marca de programa: 16, 24, 37, 38, 39, 40) — grupo centralizado na tela;
 *           todo texto fora do módulo começa na margem esquerda do módulo e não passa da direita;
 *           dentro do módulo, o número fica centralizado.
 */

export const QUADRO_L = 30;

/* ------------------------------------------------------------------ FAIXA */

export const FAIXA = { topoE: 380, topoD: 330, baseE: 800, baseD: 770 };

export const Faixa: React.FC<{
  rotulo?: string;
  numero: string;
  complemento?: string;
  sub?: string;
  rodape?: string;
}> = ({ rotulo, numero, complemento, sub, rodape }) => (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    {/* faixa verde em cascata, atrás da azul */}
    <Painel pts={[[0, FAIXA.topoE - 48], [W, FAIXA.topoD - 48], [W, FAIXA.topoD + 40], [0, FAIXA.topoE + 40]]} r={0} c={cor.verde} />
    <Painel pts={[[0, FAIXA.topoE], [W, FAIXA.topoD], [W, FAIXA.baseD], [0, FAIXA.baseE]]} r={0} c={cor.azul} />
    <div
      style={{
        position: "absolute",
        left: X,
        top: FAIXA.topoE,
        width: W - 2 * X,
        height: FAIXA.baseE - FAIXA.topoE - 10,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 6,
        fontFamily,
        color: cor.branco,
      }}
    >
      {rotulo ? <div style={{ fontSize: 52, fontWeight: 500, lineHeight: 1.1 }}>{rotulo}</div> : null}
      <div style={{ display: "flex", alignItems: "baseline", gap: 32 }}>
        <span style={{ fontSize: 250, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1, whiteSpace: "nowrap" }}>{numero}</span>
        {complemento ? <span style={{ fontSize: 68, fontWeight: 500, lineHeight: 1.1, maxWidth: 820 }}>{complemento}</span> : null}
      </div>
      {sub ? <div style={{ fontSize: 56, fontWeight: 500, lineHeight: 1.1 }}>{sub}</div> : null}
    </div>
    {rodape ? <RodapeF>{rodape}</RodapeF> : null}
    <MoscaF />
  </AbsoluteFill>
);

const L07: React.FC = () => <Faixa rotulo="Reclame AQUI" numero="90%" complemento="dos problemas resolvidos" rodape="*Novembro/25 a outubro/26" />;
const L12: React.FC = () => <Faixa numero="77%" complemento="a mais de originação bruta" rodape="*3T25 vs. 3T26" />;
const L18: React.FC = () => <Faixa rotulo="FIDC Agibank III" numero="R$ 2,1" complemento="bilhões" />;
const L31: React.FC = () => <Faixa numero="10%" complemento="de market share" sub="Crédito consignado INSS" />;

/* ----------------------------------------------------------------- MÓDULO */

/** Número-herói: frase de entrada · módulo com o número · complemento, alinhados às margens do módulo. */
const NumeroHeroi: React.FC<{ antes: string; numero: string; depois: string; largura?: number }> = ({ antes, numero, depois, largura = 900 }) => {
  const gx = (W - largura) / 2;
  const painel = caixa(gx, 330, largura, 400, { dir: true });
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <T x={gx} y={236} tam={64} c={cor.azul}>{antes}</T>
      <Painel pts={painel} r={30} c={cor.azul} />
      <Centro pts={painel}>
        <span style={{ fontSize: 330, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.03em", color: cor.branco }}>{numero}</span>
      </Centro>
      <T x={gx} y={770} tam={64} peso={500} c={cor.azul} w={largura} lh={1.12}>{depois}</T>
      <MoscaF />
    </AbsoluteFill>
  );
};

const L37: React.FC = () => <NumeroHeroi antes="Hoje, mais de" numero="40%" depois="dos nossos atendimentos já são feitos por IA" />;
const L38: React.FC = () => <NumeroHeroi antes="Dados" numero="100%" depois="centralizados e conversacionais no Databricks" largura={1000} />;

/** Marca de programa sem logo: wordmark + resto da frase, alinhados à margem esquerda do grupo. */
const L39: React.FC = () => {
  const G = 1300;
  const gx = (W - G) / 2;
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <div style={{ position: "absolute", left: gx - 8, top: 300 }}>
        <Wordmark inicio="Agi" fim="Flow" tam={230} />
      </div>
      <T x={gx} y={600} tam={76} peso={500} c={cor.azul} w={G} lh={1.1}>pode acelerar o tempo de entregas de 90 para 15 dias</T>
      <MoscaF />
    </AbsoluteFill>
  );
};

/** AgêncIA: wordmark; na linha de baixo, "com" · módulo 22 · "agentes atuando juntos". */
const L40: React.FC = () => {
  const G = 1300;
  const gx = (W - G) / 2;
  const mod = { x: gx + 170, y: 560, w: 300, h: 200 };
  const painel = caixa(mod.x, mod.y, mod.w, mod.h, { dir: true });
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <div style={{ position: "absolute", left: gx - 8, top: 280 }}>
        <Wordmark inicio="Agênc" fim="IA" tam={230} />
      </div>
      <T x={gx} y={mod.y + mod.h / 2 - 42} tam={76} peso={500} c={cor.azul}>com</T>
      <Painel pts={painel} c={cor.azul} />
      <Centro pts={painel}>
        <span style={{ fontSize: 160, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.02em", color: cor.branco }}>22</span>
      </Centro>
      <T x={mod.x + mod.w + 36} y={mod.y + mod.h / 2 - 42} tam={76} peso={500} c={cor.azul}>agentes atuando juntos</T>
      <MoscaF />
    </AbsoluteFill>
  );
};

/** Tô de Dono: logo oficial; módulo 421 e complemento alinhados à margem esquerda do logo. */
const TDD_RATIO = 1847.5 / 331.5;
const L24: React.FC = () => {
  const G = 1000;
  const gx = (W - G) / 2;
  const painel = caixa(gx, 480, 520, 250, { dir: true });
  return (
    <AbsoluteFill>
      <Fundo c={cor.azulEscuro} />
      <Img src={staticFile("brand/logos/to-de-dono-negative.svg")} style={{ position: "absolute", left: gx, top: 240, width: G, height: G / TDD_RATIO }} />
      <Painel pts={painel} r={30} c={cor.azul} />
      <Centro pts={painel}>
        <span style={{ fontSize: 200, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.02em", color: cor.branco }}>421</span>
      </Centro>
      <T x={gx} y={770} tam={64} peso={500} c={cor.branco}>contemplados em 2026</T>
      <MoscaF neg />
    </AbsoluteFill>
  );
};

/** Pílulas: fileira de módulos de mesma altura, vãos alternados; a frase segue a margem da fileira. */
const L16: React.FC = () => {
  const h = 130;
  const y = 400;
  const itens = [
    { t: "Open finance,", w: 520, c: cor.azul },
    { t: "CDB", w: 240, c: cor.azulMedio },
    { t: "carteiras digitais", w: 620, c: cor.azulEscuro },
  ];
  const vaoE = 96; // vão maior para o "e" do roteiro
  const total = itens.reduce((a, b) => a + b.w, 0) + VAO + vaoE;
  const x0 = (W - total) / 2;
  const xs = [x0, x0 + itens[0].w + VAO, x0 + itens[0].w + VAO + itens[1].w + vaoE];
  const mods = fileira(itens.map((it, i) => ({ x: xs[i], w: it.w })), y, h);
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      {itens.map((it, i) => (
        <React.Fragment key={it.t}>
          <Painel pts={mods[i]} c={it.c} />
          <Centro pts={mods[i]}>
            <span style={{ fontSize: 68, fontWeight: 700, color: cor.branco, whiteSpace: "nowrap" }}>{it.t}</span>
          </Centro>
        </React.Fragment>
      ))}
      <div style={{ position: "absolute", left: xs[1] + itens[1].w, top: y, width: vaoE, height: h, display: "flex", alignItems: "center", justifyContent: "center", fontFamily, fontSize: 68, color: cor.azul }}>e</div>
      <T x={x0} y={y + h + 50} tam={64} c={cor.azul}>para todos os clientes</T>
      <MoscaF />
    </AbsoluteFill>
  );
};

export const QUADROS_L: { id: string; cena: string; template: string; C: React.FC }[] = [
  { id: "L07", cena: "07", template: "Faixa", C: L07 },
  { id: "L12", cena: "12", template: "Faixa", C: L12 },
  { id: "L16", cena: "16", template: "Pílulas", C: L16 },
  { id: "L18", cena: "18", template: "Faixa", C: L18 },
  { id: "L24", cena: "24", template: "Programa com logo", C: L24 },
  { id: "L31", cena: "31", template: "Faixa", C: L31 },
  { id: "L37", cena: "37", template: "Número-herói", C: L37 },
  { id: "L38", cena: "38", template: "Número-herói", C: L38 },
  { id: "L39", cena: "39", template: "Wordmark", C: L39 },
  { id: "L40", cena: "40", template: "Wordmark + número", C: L40 },
];

export const RetrospectivaLetterings: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: cor.branco }}>
    {QUADROS_L.map(({ id, C }, i) => (
      <Sequence key={id} from={i * QUADRO_L} durationInFrames={QUADRO_L} name={id}>
        <C />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export { L16, L24, L37, L39 };
