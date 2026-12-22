import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Icone } from "../brand/Icone";
import { quebraBoa } from "../brand/quebraDeLinha";
import { cor } from "../brand/theme";
import { fontFamily } from "../fonts";
import { Centro, MoscaF, RodapeF } from "./Familias";
import { Painel } from "./Hibrida";
import { LH, modulo, vReta } from "./Modulo";
import { Fundo, SETA_BAIXO, SETA_CIMA, W } from "./Storyboard";
import { Assentado, Entra, est, prog, Sobe, contar, useT } from "./Movimento";

/*
 * Retrospectiva 2026 · família GRÁFICO (padrão aprovado em 2026-12-05).
 *   - duas colunas RETAS (2025 e 2026), altura proporcional ao valor;
 *   - só a BASE tem formato de módulo, separada da coluna por um corte diagonal que alterna o sentido;
 *   - padrão: ANO NA BASE, NÚMERO NA COLUNA (todos os dados comparam 2025 com 2026);
 *   - o texto fica numa área livre dentro de cada peça, com respiro das bordas e do corte;
 *   - o crescimento vem em texto ao lado (seta oficial verde + número), com o título embaixo;
 *   - período (*3T25 vs. 3T26 etc.) no rodapé da tela, quando o roteiro traz.
 * Copy das cenas: roteiro técnico final (número e unidade só quebrados em duas linhas).
 */

export type ColG = { valor: number; texto: string; unidade?: string; junto?: boolean };
export type Grafico = {
  cena: string;
  titulo: string;
  de: ColG;
  para: ColG;
  cresc: string;
  sufixo?: string;
  desce?: boolean;
  rodape?: string;
  /** proposta 02: A = texto à esquerda, colunas à direita (azul Agibank); B = espelhado (azul médio). */
  variante?: "A" | "B";
};

const BASE_Y = 900;
const LARG = 340;
const VAO_X = 40;
const ALT_MAX = 560; // da linha de corte ao topo da coluna mais alta
const ALT_MIN = 230; // coluna mínima para o número caber com respiro
const CORTE = 0.2; // inclinação do corte coluna/base
const GAP = 20;
const BASE_H = 160; // altura média da base
const RESPIRO = 28;
const TEXTO_W = 680;

const lh = (x: number, y: number, s: number): LH => ({ y0: y - s * x, s });
const tamPara = (t: string, max: number) => Math.min(max, (LARG - 2 * RESPIRO) / (t.length * 0.58));

const Coluna: React.FC<{ i: number; x: number; c: ColG; ano: string; max: number; destaque?: boolean; em: number; corDestaque?: string }> = ({ i, x, c, ano, max, destaque, em, corDestaque = cor.azul }) => {
  const t = useT();
  const xm = x + LARG / 2;
  const sentido = i % 2 === 0 ? -1 : 1; // col 0: corte sobe para a direita; col 1: desce
  const yCorte = BASE_Y - BASE_H;
  const h = Math.max(ALT_MIN, (ALT_MAX * c.valor) / max);
  const yTopo = yCorte - GAP - h;
  const meia = (LARG / 2) * CORTE;
  const col = modulo(vReta(x), vReta(x + LARG), lh(xm, yTopo, 0), lh(xm, yCorte - GAP, sentido * CORTE));
  const base = modulo(vReta(x), vReta(x + LARG), lh(xm, yCorte, sentido * CORTE), { y0: BASE_Y, s: 0 });
  const livreCol: [number, number][] = [[x + RESPIRO, yTopo + RESPIRO], [x + LARG - RESPIRO, yCorte - GAP - meia - RESPIRO]];
  const livreBase: [number, number][] = [[x + RESPIRO, yCorte + meia + RESPIRO / 2], [x + LARG - RESPIRO, BASE_Y - RESPIRO]];
  const fundo = destaque ? corDestaque : cor.branco;
  const tinta = destaque ? cor.branco : corDestaque;
  // a base entra primeiro (fade + sobe); a coluna sobe de trás do corte, com o número contando
  const subida = prog(t, em + 6, 30);
  return (
    <>
      <Sobe em={em + 6} dur={30} mascara={[[x - 4, 0], [x + LARG + 4, 0], [col[2][0] + 4, col[2][1] + 6], [col[3][0] - 4, col[3][1] + 6]]} dist={h + meia * 2 + 40}>
        <Painel pts={col} r={16} c={fundo} />
        {c.junto ? (
          <Centro pts={livreCol}>
            <span style={{ display: "flex", alignItems: "baseline", gap: 14, whiteSpace: "nowrap", color: tinta, lineHeight: 1 }}>
              <span style={{ fontSize: tamPara(c.texto + " " + c.unidade, 96), fontWeight: 800, letterSpacing: "-0.02em" }}>{contar(c.texto, subida)}</span>
              <span style={{ fontSize: 40, fontWeight: 500 }}>{c.unidade}</span>
            </span>
          </Centro>
        ) : (
          <Centro pts={livreCol} col gap={4}>
            <span style={{ fontSize: tamPara(c.texto, 96), fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1, color: tinta, whiteSpace: "nowrap" }}>{contar(c.texto, subida)}</span>
            {c.unidade ? <span style={{ fontSize: 40, fontWeight: 500, color: tinta }}>{c.unidade}</span> : null}
          </Centro>
        )}
      </Sobe>
      <Entra em={em} dist={24}>
        <Painel pts={base} r={16} c={fundo} />
        <Centro pts={livreBase}>
          <span style={{ fontSize: 44, fontWeight: destaque ? 700 : 500, color: tinta }}>{ano}</span>
        </Centro>
      </Entra>
    </>
  );
};

export const GraficoComparativo: React.FC<{ g: Grafico }> = ({ g }) => {
  const colunas = 2 * LARG + VAO_X;
  const ini = (W - (colunas + 120 + TEXTO_W)) / 2;
  const espelha = g.variante === "A";
  const x0 = espelha ? ini + TEXTO_W + 120 : ini;
  const xTexto = espelha ? ini : ini + colunas + 120;
  const corD = g.variante === "B" ? cor.azulMedio : cor.azul;
  const max = Math.max(g.de.valor, g.para.valor);
  const t = useT();
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <Coluna i={0} x={x0} c={g.de} ano="2025" max={max} em={0} corDestaque={corD} />
      <Coluna i={1} x={x0 + LARG + VAO_X} c={g.para} ano="2026" max={max} destaque em={4} corDestaque={corD} />
      {/* bloco de texto alinhado às bordas do crescimento: título e sufixo começam na borda esquerda
          da seta e quebram dentro da largura seta + número (pedido da revisão de 2026-12-05) */}
      <div style={{ position: "absolute", left: xTexto, top: 340, width: TEXTO_W, height: 460, display: "flex", alignItems: "center", justifyContent: "center", fontFamily, color: cor.azul }}>
        <div style={{ display: "inline-grid", gridTemplateColumns: "max-content" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, ...est(t, 34, 40) }}>
            <Icone arquivo={g.desce ? SETA_BAIXO : SETA_CIMA} cor={cor.verde} tamanho={120} />
            <span style={{ fontSize: g.cresc.length > 4 ? 180 : 200, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1 }}>{contar(g.cresc, prog(t, 34, 26))}</span>
          </div>
          {g.sufixo ? <div style={{ width: 0, minWidth: "100%", fontSize: 56, fontWeight: 700, marginTop: 6, ...est(t, 38) }}>{g.sufixo}</div> : null}
          <div style={{ width: 0, minWidth: "100%", fontSize: 56, fontWeight: 500, marginTop: g.sufixo ? 4 : 18, lineHeight: 1.1, ...est(t, 40) }}>
            {g.titulo.includes("|")
              ? g.titulo.split("|").map((l) => <div key={l} style={{ whiteSpace: "nowrap" }}>{l.trim()}</div>)
              : quebraBoa(g.titulo)}
          </div>
        </div>
      </div>
      {g.rodape ? <Entra em={46} dist={12}><RodapeF>{g.rodape}</RodapeF></Entra> : null}
      <MoscaF />
    </AbsoluteFill>
  );
};

const P = "*3T25 vs. 3T26";
export const GRAFICOS: Grafico[] = [
  { cena: "08", titulo: "Total NPS", de: { valor: 72, texto: "72" }, para: { valor: 77, texto: "77" }, cresc: "7%", rodape: "*Janeiro/25 a novembro/26" },
  { cena: "09", titulo: "Ranking de reclamações|BCB", de: { valor: 8, texto: "8ª", unidade: "posição" }, para: { valor: 27, texto: "27ª", unidade: "posição" }, cresc: "19", sufixo: "posições", desce: true, rodape: P },
  { cena: "11", titulo: "Clientes ativos", de: { valor: 6.3, texto: "6,3", unidade: "mi." }, para: { valor: 8.3, texto: "8,3", unidade: "mi." }, cresc: "29%", rodape: P },
  { cena: "13", titulo: "Carteira de crédito", de: { valor: 34.4, texto: "R$ 34,4", unidade: "bilhões" }, para: { valor: 38.8, texto: "R$ 38,8", unidade: "bilhões" }, cresc: "12%", rodape: P },
  { cena: "17", titulo: "Funding", de: { valor: 35.3, texto: "R$ 35,3", unidade: "bi.", junto: true }, para: { valor: 40.8, texto: "R$ 40,8", unidade: "bi.", junto: true }, cresc: "15%", rodape: P },
  { cena: "21", titulo: "eNPS", de: { valor: 54, texto: "54" }, para: { valor: 68, texto: "68" }, cresc: "26%" },
  { cena: "22", titulo: "Inscritos no|Programa de Estágio", de: { valor: 4437, texto: "4.437" }, para: { valor: 5540, texto: "5.540" }, cresc: "25%" },
  { cena: "23", titulo: "Treinamentos", de: { valor: 176, texto: "176" }, para: { valor: 442, texto: "442" }, cresc: "150%" },
  { cena: "25", titulo: "Pessoas reconhecidas", de: { valor: 1726, texto: "1.726" }, para: { valor: 2133, texto: "2.133" }, cresc: "23,6%" },
  { cena: "26", titulo: "Promoções", de: { valor: 377, texto: "377" }, para: { valor: 557, texto: "557" }, cresc: "47%" },
  { cena: "30", titulo: "Lucro líquido", de: { valor: 210, texto: "R$ 210", unidade: "mi." }, para: { valor: 276, texto: "R$ 276", unidade: "mi." }, cresc: "31%", rodape: P },
];

export const QUADRO_G = 30;
export const QUADROS_G = GRAFICOS.map((g) => ({ id: `G${g.cena}`, g, C: () => <GraficoComparativo g={g} /> }));

export const RetrospectivaGraficos: React.FC = () => (
  <Assentado>
  <AbsoluteFill style={{ backgroundColor: cor.branco }}>
    {QUADROS_G.map(({ id, C }, i) => (
      <Sequence key={id} from={i * QUADRO_G} durationInFrames={QUADRO_G} name={id}>
        <C />
      </Sequence>
    ))}
  </AbsoluteFill>
  </Assentado>
);
