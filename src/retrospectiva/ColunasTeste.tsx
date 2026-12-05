import React from "react";
import { AbsoluteFill } from "remotion";
import { Icone } from "../brand/Icone";
import { cor } from "../brand/theme";
import { fontFamily } from "../fonts";
import { Centro, MoscaF } from "./Familias";
import { Painel } from "./Hibrida";
import { LH, modulo, vReta } from "./Modulo";
import { Fundo, SETA_CIMA, W } from "./Storyboard";

/*
 * TESTE (esboço do cliente, 2026-12-05; refinado): colunas RETAS (laterais e topo retos) com altura
 * proporcional ao valor; só a base tem formato de módulo, separada por um corte diagonal que alterna
 * o sentido; número e ano ficam na área livre do módulo, com respiro;
 * o crescimento vem em texto, ao lado das colunas, com o título embaixo.
 * Cenas de exemplo: 25 (Pessoas reconhecidas, com ano) e 26 (Promoções, sem ano).
 */

type Col = { valor: number; texto: string; base?: string; destaque?: boolean };

const BASE_Y = 900;
const LARG = 300;
const VAO_X = 40;
const ALT_MAX = 560; // da linha de corte ao topo da coluna mais alta
const CORTE = 0.2; // inclinação do corte coluna/base
const GAP = 20;
const BASE_H = 160; // altura média da base
const RESPIRO = 28;

const lh = (x: number, y: number, s: number): LH => ({ y0: y - s * x, s });

const Colunas: React.FC<{ cols: Col[]; x0: number }> = ({ cols, x0 }) => {
  const max = Math.max(...cols.map((c) => c.valor));
  return (
    <>
      {cols.map((c, i) => {
        const x = x0 + i * (LARG + VAO_X);
        const xm = x + LARG / 2;
        const sentido = i % 2 === 0 ? -1 : 1; // col 0: corte sobe para a direita; col 1: desce
        const yCorte = BASE_Y - BASE_H;
        const corteBase = lh(xm, yCorte, sentido * CORTE);
        const corteCol = lh(xm, yCorte - GAP, sentido * CORTE);
        const h = (ALT_MAX * c.valor) / max;
        const yTopo = yCorte - GAP - h;
        const topo = lh(xm, yTopo, 0);
        const esq = vReta(x);
        const dir = vReta(x + LARG);
        // áreas livres (retângulos dentro do módulo, longe do corte) para o texto respirar
        const meia = (LARG / 2) * CORTE;
        const livreCol: [number, number][] = [[x + RESPIRO, yTopo + RESPIRO], [x + LARG - RESPIRO, yCorte - GAP - meia - RESPIRO]];
        const livreBase: [number, number][] = [[x + RESPIRO, yCorte + meia + RESPIRO / 2], [x + LARG - RESPIRO, BASE_Y - RESPIRO]];
        const col = modulo(esq, dir, topo, corteCol);
        const base = modulo(esq, dir, corteBase, { y0: BASE_Y, s: 0 });
        const fundo = c.destaque ? cor.azul : cor.branco;
        const tinta = c.destaque ? cor.branco : cor.azul;
        const noBase = !c.base; // sem ano: o número vai para a base
        return (
          <React.Fragment key={i}>
            <Painel pts={col} r={16} c={fundo} />
            {!noBase ? (
              <Centro pts={livreCol}>
                <span style={{ fontSize: 84, fontWeight: 800, letterSpacing: "-0.02em", color: tinta, whiteSpace: "nowrap" }}>{c.texto}</span>
              </Centro>
            ) : null}
            <Painel pts={base} r={16} c={fundo} />
            <Centro pts={livreBase}>
              <span style={{ fontSize: noBase ? 64 : 40, fontWeight: noBase ? 800 : 600, color: tinta, whiteSpace: "nowrap" }}>{noBase ? c.texto : c.base}</span>
            </Centro>
          </React.Fragment>
        );
      })}
    </>
  );
};

const Crescimento: React.FC<{ x: number; w: number; texto: string; titulo: string }> = ({ x, w, texto, titulo }) => (
  <div style={{ position: "absolute", left: x, top: 380, width: w, height: 420, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", fontFamily, color: cor.azul, textAlign: "center" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <Icone arquivo={SETA_CIMA} cor={cor.verde} tamanho={120} />
      <span style={{ fontSize: 200, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1 }}>{texto}</span>
    </div>
    <div style={{ fontSize: 56, fontWeight: 500, marginTop: 18 }}>{titulo}</div>
  </div>
);

const grupo = (larguraTexto: number) => {
  const colunas = 2 * LARG + VAO_X;
  const total = colunas + 120 + larguraTexto;
  const x0 = (W - total) / 2;
  return { x0, xTexto: x0 + colunas + 120 };
};

export const TesteColunas25: React.FC = () => {
  const g = grupo(720);
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <Colunas x0={g.x0} cols={[{ valor: 1726, texto: "1.726", base: "2025" }, { valor: 2133, texto: "2.133", base: "2026", destaque: true }]} />
      <Crescimento x={g.xTexto} w={720} texto="23,6%" titulo="Pessoas reconhecidas" />
      <MoscaF />
    </AbsoluteFill>
  );
};

export const TesteColunas26: React.FC = () => {
  const g = grupo(620);
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      <Colunas x0={g.x0} cols={[{ valor: 377, texto: "377" }, { valor: 557, texto: "557", destaque: true }]} />
      <Crescimento x={g.xTexto} w={620} texto="47%" titulo="Promoções" />
      <MoscaF />
    </AbsoluteFill>
  );
};
