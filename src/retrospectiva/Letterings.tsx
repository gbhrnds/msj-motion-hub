import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile } from "remotion";
import { cor } from "../brand/theme";
import { fontFamily } from "../fonts";
import { Centro, MoscaF, RodapeF, Wordmark } from "./Familias";
import { Painel } from "./Hibrida";
import { caixa, fileira, VAO } from "./Modulo";
import { Fundo, T, W, X } from "./Storyboard";
import { Assentado, contar, Entra, est, prog, Sobe, Surge, useT, Varre } from "./Movimento";
import { larguraTexto, tamParaLargura, useFonteMedida } from "./Medida";

/*
 * Retrospectiva 2026 · storyboard das cenas de LETTERING (07, 12, 16, 18, 24, 31, 37, 38, 39, 40).
 * Copy 100% do roteiro técnico final; nada inventado.
 *
 * Dois templates:
 *   FAIXA   (só número: 07, 12, 18, 31) — faixa azul de borda inclinada atravessando a tela,
 *           com a faixa verde em cascata atrás; rótulo, número enorme e complemento alinhados
 *           à margem esquerda (X), como na proposta C (Faixas).
 *   MÓDULO  (número + frase, marca de programa: 16, 24, 37, 38, 39, 40) — grupo centralizado na tela;
 *           o texto fora do módulo tem a MESMA LARGURA do módulo e fica centralizado nela;
 *           módulo sozinho (sem outro módulo ao lado) = box retangular de cantos arredondados.
 */

export const QUADRO_L = 30;

/* ------------------------------------------------------------------ FAIXA */

export const FAIXA = { topoE: 380, topoD: 330, baseE: 800, baseD: 770 };

/** Corpo do complemento ao lado do número: duas linhas (quebra "|" do roteiro) somam a altura do número. */
const COMPL = 84;

export const Faixa: React.FC<{
  rotulo?: string;
  /** rótulo como assinatura: escalado para a mesma largura do número (07 Reclame AQUI, 18 FIDC) */
  rotuloNaLargura?: boolean;
  numero: string;
  /** "|" marca a quebra pedida na revisão */
  complemento?: string;
  sub?: string;
  rodape?: string;
}> = ({ rotulo, rotuloNaLargura, numero, complemento, sub, rodape }) => {
  const t = useT();
  useFonteMedida();
  // cascata: a verde varre primeiro, a azul logo atrás; o texto entra quando a azul já cobriu a margem
  const n0 = rotulo ? 14 : 10;
  const NUM = 250;
  const larguraNum = larguraTexto(numero, NUM, 800, -0.03);
  const tamRotulo = rotulo && rotuloNaLargura ? tamParaLargura([rotulo], larguraNum, 700) : 52;
  const linhas = complemento ? complemento.split("|").map((l) => l.trim()) : [];
  return (
  <AbsoluteFill>
    <Fundo c={cor.cinzaClaro} />
    <Varre em={0} dur={20}>
      <Painel pts={[[0, FAIXA.topoE - 48], [W, FAIXA.topoD - 48], [W, FAIXA.topoD + 40], [0, FAIXA.topoE + 40]]} r={0} c={cor.verde} />
    </Varre>
    <Varre em={4} dur={22}>
      <Painel pts={[[0, FAIXA.topoE], [W, FAIXA.topoD], [W, FAIXA.baseD], [0, FAIXA.baseE]]} r={0} c={cor.azul} />
    </Varre>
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
        gap: rotuloNaLargura ? 0 : 6,
        fontFamily,
        color: cor.branco,
      }}
    >
      {rotulo ? (
        <div style={{ fontSize: tamRotulo, fontWeight: rotuloNaLargura ? 700 : 500, lineHeight: 1.05, whiteSpace: "nowrap", ...est(t, 10) }}>{rotulo}</div>
      ) : null}
      <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
        <span style={{ fontSize: NUM, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1, whiteSpace: "nowrap", ...est(t, n0, 48) }}>{contar(numero, prog(t, n0, 30))}</span>
        {linhas.length ? (
          // centralizado na altura do número (as linhas somam a altura dos algarismos)
          <span style={{ fontSize: COMPL, fontWeight: 500, lineHeight: 1.02, whiteSpace: "nowrap", marginTop: NUM * 0.06, ...est(t, n0 + 8) }}>
            {linhas.map((l) => (
              <div key={l}>{l}</div>
            ))}
          </span>
        ) : null}
      </div>
      {sub ? <div style={{ fontSize: 56, fontWeight: 500, lineHeight: 1.1, ...est(t, n0 + 14) }}>{sub}</div> : null}
    </div>
    {rodape ? <Entra em={n0 + 20} dist={12}><RodapeF>{rodape}</RodapeF></Entra> : null}
    <MoscaF />
  </AbsoluteFill>
  );
};

const L07: React.FC = () => <Faixa rotulo="Reclame AQUI" rotuloNaLargura numero="90%" complemento="dos problemas|resolvidos" rodape="*Novembro/25 a outubro/26" />;
const L12: React.FC = () => <Faixa numero="77%" complemento="a mais de originação|bruta" rodape="*3T25 vs. 3T26" />;
const L18: React.FC = () => <Faixa rotulo="FIDC Agibank III" rotuloNaLargura numero="R$ 2,1" complemento="bilhões" />;
const L31: React.FC = () => <Faixa rotulo="Crédito consignado INSS" numero="10%" complemento="de market share" />;

/* ----------------------------------------------------------------- MÓDULO */

/** Número-herói: frase de entrada · módulo com o número · complemento, alinhados às margens do módulo. */
const NumeroHeroi: React.FC<{ antes: string; numero: string; depois: string; largura?: number }> = ({ antes, numero, depois, largura = 900 }) => {
  const gx = (W - largura) / 2;
  const painel = caixa(gx, 330, largura, 400);
  const t = useT();
  useFonteMedida();
  // frase de cima na largura do box (revisão 37/38), com teto abaixo do corpo do número
  const tamAntes = tamParaLargura([antes], largura, 400, -0.02, 150);
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <Entra em={0}>
        <div style={{ position: "absolute", left: gx, width: largura, top: 330 - 28 - tamAntes, height: tamAntes, display: "flex", alignItems: "flex-end", justifyContent: "center", fontFamily, fontSize: tamAntes, fontWeight: 400, lineHeight: 1, letterSpacing: "-0.02em", color: cor.azul, whiteSpace: "nowrap" }}>{antes}</div>
      </Entra>
      <Surge em={6} cx={W / 2} cy={530}>
        <Painel pts={painel} r={30} c={cor.azul} />
        <Centro pts={painel}>
          <span style={{ fontSize: 330, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.03em", color: cor.branco }}>{contar(numero, prog(t, 10, 30))}</span>
        </Centro>
      </Surge>
      <Entra em={22}><T x={gx} y={770} tam={64} peso={500} c={cor.azul} w={largura} lh={1.12} style={{ textAlign: "center" }}>{depois}</T></Entra>
      <MoscaF />
    </AbsoluteFill>
  );
};

const L37: React.FC = () => <NumeroHeroi antes="Hoje, mais de" numero="40%" depois="dos nossos atendimentos já são feitos por IA" />;
const L38: React.FC = () => <NumeroHeroi antes="Dados" numero="100%" depois="centralizados e conversacionais no Databricks" largura={1000} />;

/** Marca de programa sem logo: wordmark e frase centralizados, a frase com a largura do grupo. */
const L39: React.FC = () => {
  const G = 1100;
  const gx = (W - G) / 2;
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <Varre em={0} x0={480} x1={1600} dur={26}>
        <div style={{ position: "absolute", left: 0, top: 300, width: W, textAlign: "center" }}>
          <Wordmark inicio="Agi" fim="Flow" tam={230} />
        </div>
      </Varre>
      <Entra em={22}><T x={gx} y={600} tam={76} peso={500} c={cor.azul} w={G} lh={1.1} style={{ textAlign: "center" }}>pode acelerar o tempo de entregas de 90 para 15 dias</T></Entra>
      <MoscaF />
    </AbsoluteFill>
  );
};

/** AgêncIA: wordmark; embaixo, "com" · box 22 · "agentes atuando juntos", tudo centralizado. */
const L40: React.FC = () => {
  const larguras = { com: 150, mod: 300, resto: 820, vao: 36 };
  const total = larguras.com + larguras.mod + larguras.resto + 2 * larguras.vao;
  const gx = (W - total) / 2;
  const mod = { x: gx + larguras.com + larguras.vao, y: 560, w: larguras.mod, h: 200 };
  const painel = caixa(mod.x, mod.y, mod.w, mod.h);
  const linha = mod.y + mod.h / 2 - 42;
  const t = useT();
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <Varre em={0} x0={480} x1={1600} dur={26}>
        <div style={{ position: "absolute", left: 0, top: 280, width: W, textAlign: "center" }}>
          <Wordmark inicio="Agênc" fim="IA" tam={230} />
        </div>
      </Varre>
      <Entra em={20}><T x={gx} y={linha} tam={76} peso={500} c={cor.azul} w={larguras.com} style={{ textAlign: "right" }}>com</T></Entra>
      <Surge em={24} cx={mod.x + mod.w / 2} cy={mod.y + mod.h / 2}>
        <Painel pts={painel} c={cor.azul} />
        <Centro pts={painel}>
          <span style={{ fontSize: 160, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.02em", color: cor.branco }}>{contar("22", prog(t, 26, 24))}</span>
        </Centro>
      </Surge>
      <Entra em={32}><T x={mod.x + mod.w + larguras.vao} y={linha} tam={76} peso={500} c={cor.azul}>agentes atuando juntos</T></Entra>
      <MoscaF />
    </AbsoluteFill>
  );
};

/** Tô de Dono: logo oficial (positivo) no cinza; box 421 e complemento centralizados na largura do box. */
const TDD_RATIO = 1847.5 / 331.5;
const L24: React.FC = () => {
  const G = 900;
  const gx = (W - G) / 2;
  const box = { w: 560, h: 250 };
  const painel = caixa((W - box.w) / 2, 480, box.w, box.h);
  const t = useT();
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <Sobe em={0} dur={24} dist={G / TDD_RATIO + 20} mascara={[[0, 0], [W, 0], [W, 250 + G / TDD_RATIO + 8], [0, 250 + G / TDD_RATIO + 8]]}>
        <Img src={staticFile("brand/logos/to-de-dono-positive.svg")} style={{ position: "absolute", left: gx, top: 250, width: G, height: G / TDD_RATIO }} />
      </Sobe>
      <Surge em={14} cx={W / 2} cy={480 + box.h / 2}>
        <Painel pts={painel} r={30} c={cor.azul} />
        <Centro pts={painel}>
          <span style={{ fontSize: 200, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.02em", color: cor.branco }}>{contar("421", prog(t, 16, 30))}</span>
        </Centro>
      </Surge>
      <Entra em={28}><T x={(W - box.w) / 2} y={770} tam={56} peso={500} c={cor.azul} w={box.w} style={{ textAlign: "center" }}>contemplados em 2026</T></Entra>
      <MoscaF />
    </AbsoluteFill>
  );
};

const BATIDAS = [0, 10, 20];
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
  useFonteMedida();
  const FRASE = "para todos os clientes";
  const tamFrase = tamParaLargura([FRASE], total, 400, -0.02);
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      {/* uma pílula por batida da fala (provisório: 0 · 10 · 20 frames, ajustar ao corte do áudio) */}
      {itens.map((it, i) => (
        <Surge key={it.t} em={BATIDAS[i]} cx={xs[i] + it.w / 2} cy={y + h / 2}>
          <Painel pts={mods[i]} c={it.c} />
          <Centro pts={mods[i]}>
            <span style={{ fontSize: 68, fontWeight: 700, color: cor.branco, whiteSpace: "nowrap" }}>{it.t}</span>
          </Centro>
        </Surge>
      ))}
      <Entra em={BATIDAS[2] - 4} dist={16}>
        <div style={{ position: "absolute", left: xs[1] + itens[1].w, top: y, width: vaoE, height: h, display: "flex", alignItems: "center", justifyContent: "center", fontFamily, fontSize: 68, color: cor.azul }}>e</div>
      </Entra>
      <Entra em={BATIDAS[2] + 14}>
        {/* frase na mesma largura da fileira de pílulas (revisão 16) */}
        <div style={{ position: "absolute", left: x0, top: y + h + 40, width: total, textAlign: "center", fontFamily, fontSize: tamFrase, fontWeight: 400, lineHeight: 1, letterSpacing: "-0.02em", color: cor.azul, whiteSpace: "nowrap" }}>{FRASE}</div>
      </Entra>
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
  <Assentado>
  <AbsoluteFill style={{ backgroundColor: cor.branco }}>
    {QUADROS_L.map(({ id, C }, i) => (
      <Sequence key={id} from={i * QUADRO_L} durationInFrames={QUADRO_L} name={id}>
        <C />
      </Sequence>
    ))}
  </AbsoluteFill>
  </Assentado>
);

export { L07, L12, L18, L31, L38, L40, L16, L24, L37, L39 };
