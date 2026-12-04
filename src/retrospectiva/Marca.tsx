import React from "react";
import { cor } from "../brand/theme";
import { MARCA } from "./marcas";

/*
 * Logo agi / Agibank desenhado a partir da geometria oficial (marcas.ts).
 * Regras do Brandbook respeitadas por construção: o desenho nunca rotaciona, distorce
 * nem muda a posição relativa das letras. Animação só por:
 *   - escala uniforme e deslocamento do conjunto (altura, cx, cy);
 *   - máscara (o "bank" é revelado por um corte diagonal, no ângulo do vão dos módulos);
 *   - o pingo cresce no próprio lugar.
 * `recorte` permite pintar a versão negativa só dentro de uma área e a positiva fora
 * (a cor troca exatamente onde o logo cruza a borda do painel).
 */

export type MarcaProps = {
  /** altura do logo (do topo do pingo ao pé do g), em px */
  altura: number;
  /** centro do que está visível (agi sozinho ou agibank inteiro) */
  cx: number;
  cy: number;
  neg?: boolean;
  /** 0 = só agi, 1 = agibank completo */
  bank?: number;
  /** escala do pingo no próprio lugar (0..1+) */
  pingo?: number;
  /** clip-path CSS aplicado ao logo inteiro (coordenadas da tela) */
  recorte?: string;
};

const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const DIAG = 40; // inclinação do corte, igual ao vão diagonal dos módulos

export const larguraMarca = (altura: number, bank = 0) =>
  (mix(MARCA.agi.w, MARCA.agibank.w, bank) * altura) / MARCA.agi.h;

export const Marca: React.FC<MarcaProps> = ({ altura, cx, cy, neg, bank = 0, pingo = 1, recorte }) => {
  const k = altura / MARCA.agi.h;
  const visivel = mix(MARCA.agi.w, MARCA.agibank.w, bank);
  const corpo = neg ? cor.branco : cor.azul;
  // borda do corte do "bank": vai de antes do b até depois do k
  const x0 = 870;
  const e = mix(x0 - DIAG, MARCA.agibank.x + MARCA.agibank.w + DIAG + 10, bank);
  const yA = MARCA.agibank.y - 20;
  const yB = MARCA.agibank.y + MARCA.agibank.h + 20;
  const id = `bk-${Math.round(cx)}-${Math.round(cy)}-${Math.round(altura)}`;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        clipPath: recorte,
        pointerEvents: "none",
      }}
    >
      <svg
        viewBox={`${MARCA.agibank.x} ${MARCA.agibank.y} ${MARCA.agibank.w} ${MARCA.agibank.h}`}
        style={{
          position: "absolute",
          left: cx - (visivel * k) / 2,
          top: cy - altura / 2,
          width: MARCA.agibank.w * k,
          height: altura,
          overflow: "visible",
        }}
      >
        <defs>
          <clipPath id={id}>
            <polygon points={`${x0},${yA} ${e + DIAG},${yA} ${e - DIAG},${yB} ${x0},${yB}`} />
          </clipPath>
        </defs>
        {MARCA.corpoAgi.map((d, i) => (
          <path key={i} d={d} fill={corpo} />
        ))}
        {bank > 0 ? (
          <g clipPath={`url(#${id})`}>
            {MARCA.bank.map((d, i) => (
              <path key={i} d={d} fill={corpo} />
            ))}
          </g>
        ) : null}
        {pingo > 0 ? (
          <path
            d={MARCA.pingo.d}
            fill={cor.verde}
            transform={`translate(${MARCA.pingo.cx} ${MARCA.pingo.cy}) scale(${pingo}) translate(${-MARCA.pingo.cx} ${-MARCA.pingo.cy})`}
          />
        ) : null}
      </svg>
    </div>
  );
};

/** Caminho de recorte "fora do retângulo arredondado" (evenodd), para a versão positiva. */
export const foraDe = (dRet: string) => `path(evenodd, 'M0 0H1920V1080H0Z ${dRet}')`;
export const dentroDe = (dRet: string) => `path('${dRet}')`;

/**
 * Logo que troca de versão ao cruzar a borda de um painel de vídeo/azul:
 * negativa dentro do painel, positiva fora.
 */
export const MarcaCruzando: React.FC<Omit<MarcaProps, "neg" | "recorte"> & { painel: string | null }> = ({
  painel,
  ...p
}) =>
  painel ? (
    <>
      <Marca {...p} recorte={foraDe(painel)} />
      <Marca {...p} neg recorte={dentroDe(painel)} />
    </>
  ) : (
    <Marca {...p} />
  );
