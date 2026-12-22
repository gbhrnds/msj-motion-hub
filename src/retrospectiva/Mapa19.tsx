import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useVideoConfig } from "remotion";
import { Icone } from "../brand/Icone";
import { cor } from "../brand/theme";
import { BONECOS } from "./Familias";
import { MAPA_BRASIL } from "./mapaBrasil";
import { useT } from "./Movimento";

/*
 * Cena 19 · rodada 8 (pedido do time, 2026-12-10; referência: plano inclinado com os pontos em profundidade).
 * 1. O contorno do Brasil se desenha (traço azul Agibank).
 * 2. O mapa se preenche do centro para as bordas.
 * 3. A câmera inclina o mapa (plano 3D) e gira de leve.
 * 4. Os bonequinhos ficam de pé sobre o plano, espalhados pelo mapa: a perspectiva deixa menores os do fundo e maiores
 *    os da frente. Eles nascem do centro para fora.
 * Durante tudo, a câmera faz um zoom out contínuo e lento.
 * Mapa e boneco são os ícones oficiais (`brand/icons/novos/brazil-map.svg`, `brand/icons/user.svg`).
 */

const S = 640; // lado do mapa no plano (px)
const [, , VW, VH] = MAPA_BRASIL.viewBox.split(" ").map(Number);
const H = (S * VH) / VW;
const K = S / 500; // BONECOS estão no espaço de 500 px do mapa
const BONECO = 46;
const CENTRO: [number, number] = [260, 230];
const ORDEM = BONECOS.map((p, i) => ({ i, d: Math.hypot(p[0] - CENTRO[0], p[1] - CENTRO[1]) }))
  .sort((a, b) => a.d - b.d)
  .map((o) => o.i);

const suave = Easing.bezier(0.45, 0, 0.2, 1);
const sai = Easing.bezier(0.16, 1, 0.3, 1);
const p = (t: number, a: number, d: number, e = suave) =>
  interpolate(t, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

export const Ilustra19Mapa: React.FC = () => {
  const t = useT();
  const { fps } = useVideoConfig();
  const traco = p(t, 0, 22);
  const enche = p(t, 14, 20);
  const tilt = 56 * p(t, 16, 40);
  const giro = -10 * p(t, 16, 70);
  const zoom = 1.75 + (1.18 - 1.75) * p(t, 0, 96, sai);
  return (
    <AbsoluteFill style={{ perspective: 1500, perspectiveOrigin: "960px 470px" }}>
      <div
        style={{
          position: "absolute", left: 960 - S / 2, top: 560 - H / 2, width: S, height: H,
          transformStyle: "preserve-3d",
          transform: `scale(${zoom}) rotateX(${tilt}deg) rotateZ(${giro}deg)`,
        }}
      >
        <svg width={S} height={H} viewBox={MAPA_BRASIL.viewBox} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <defs>
            <clipPath id="enche19">
              <circle cx={VW / 2} cy={VH / 2} r={enche * 36} />
            </clipPath>
          </defs>
          <path d={MAPA_BRASIL.d} fill={cor.azul} clipPath="url(#enche19)" />
          <path
            d={MAPA_BRASIL.d} fill="none" stroke={cor.azul} strokeWidth={0.32} strokeLinejoin="round" pathLength={1}
            strokeDasharray={1} strokeDashoffset={1 - traco}
          />
        </svg>
        {BONECOS.map(([x, y], i) => {
          const em = 32 + Math.round(7 * Math.sqrt(ORDEM.indexOf(i)));
          if (t < em) return null;
          const k = spring({ frame: t - em, fps, config: { damping: 12, stiffness: 200, mass: 0.7 } });
          return (
            <div
              key={i}
              style={{ position: "absolute", left: x * K - BONECO / 2, top: y * K - BONECO, width: BONECO, height: BONECO, transformStyle: "preserve-3d" }}
            >
              {/* de pé sobre o plano: desfaz a inclinação e o giro do mapa, com a base no ponto */}
              <div style={{ transformOrigin: "50% 100%", transform: `rotateZ(${-giro}deg) rotateX(${-tilt}deg) scale(${k})` }}>
                <Icone arquivo="brand/icons/user.svg" cor={i % 3 === 0 ? cor.branco : cor.verde} tamanho={BONECO} />
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
