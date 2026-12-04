import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { roundedPolygon } from "../brand/roundedPolygon";
import { cor } from "../brand/theme";
import { moscaCx, MOSCA_F } from "./Familias";
import { BROLL, GRAZI, JULIANO, MARINA, Painel, ret } from "./Hibrida";
import { Marca, MarcaCruzando } from "./Marca";
import { Fundo } from "./Storyboard";

/*
 * Animações de logo da Retrospectiva 2026 (animatics; pessoas e b-roll PROVISÓRIOS).
 *
 * ABERTURA · "agi na janela" (cena 00 → 01)
 *   um quadrado verde e, colado nele, um azul sobem em cascata (as faixas, em forma de janela);
 *   o agi branco sobe de dentro do quadrado; o pingo verde nasce no lugar;
 *   o agi encolhe e voa para o canto (vira a mosca) trocando de versão exatamente
 *   quando cruza a borda do quadrado; o b-roll sobe dentro do quadrado, empurrando o azul,
 *   e o quadrado abre até a tela cheia.
 *
 * ASSINATURA · "do agi ao Agibank" (cena 50 → 51)
 *   os três painéis da tela dividida saem para cima em cascata e revelam o azul;
 *   a mosca volta ao centro e cresce; o "bank" é revelado por um corte diagonal
 *   (o ângulo do vão dos módulos) enquanto o conjunto se recentraliza; o pingo pulsa uma vez.
 *   O agi da mosca é exatamente a parte agi do logo Agibank (mesma geometria), então a
 *   assinatura nasce da própria mosca, sem troca de arte.
 *
 * Regras do logo: nada de rotação, distorção ou letras fora do lugar; só máscara,
 * escala uniforme, deslocamento do conjunto e o pingo crescendo no próprio lugar.
 */

export const ABERTURA_FRAMES = 112;
export const ASSINATURA_FRAMES = 132;

const pousa = Easing.bezier(0.16, 1, 0.3, 1);
const sai = Easing.bezier(0.7, 0, 0.84, 0);
const morfa = Easing.bezier(0.76, 0, 0.24, 1);
const mola = Easing.bezier(0.34, 1.7, 0.5, 1); // passa um pouco e volta (pingo)
const tw = (f: number, a: number, b: number, e = pousa) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

const Q = { x: 680, y: 260, w: 560, h: 560, r: 30 };
const contorno = (x: number, y: number, w: number, h: number, r: number) => roundedPolygon(ret(x, y, w, h), r);

/* ------------------------------------------------------------------ abertura */

export const RetAberturaAgi: React.FC = () => {
  const f = useCurrentFrame();
  const verdeY = mix(900, 0, tw(f, 2, 16));
  const azulY = mix(900, 0, tw(f, 6, 20));
  const corpoDy = mix(320, 0, tw(f, 14, 30));
  const pingo = f < 26 ? 0 : interpolate(f, [26, 36], [0, 1], { extrapolateRight: "clamp", easing: mola });

  // logo → mosca (50–68)
  const voo = tw(f, 50, 68, morfa);
  const alt = mix(200, MOSCA_F.altura, voo);
  const cx = mix(960, moscaCx(), voo);
  const cy = mix(540, MOSCA_F.cy, voo);

  // b-roll sobe dentro do quadrado (54–72), empurrando o azul
  const troca = tw(f, 54, 72, morfa);
  // quadrado → tela cheia (76–94)
  const abre = tw(f, 76, 94, morfa);
  const caixa = {
    x: mix(Q.x, 0, abre),
    y: mix(Q.y, 0, abre),
    w: mix(Q.w, 1920, abre),
    h: mix(Q.h, 1080, abre),
    r: mix(Q.r, 0, abre),
  };

  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      {f < 76 ? (
        <>
          {verdeY < 900 ? <Painel pts={ret(Q.x, Q.y + verdeY, Q.w, Q.h)} r={Q.r} c={cor.verde} /> : null}
          {azulY < 900 ? (
            <AbsoluteFill style={{ clipPath: `path('${contorno(Q.x, Q.y + azulY, Q.w, Q.h, Q.r)}')` }}>
              <Painel pts={ret(Q.x, Q.y + azulY - troca * Q.h, Q.w, Q.h)} r={0} c={cor.azul} />
              {troca > 0 ? (
                <Painel pts={ret(Q.x, Q.y + (1 - troca) * Q.h, Q.w, Q.h)} r={0} src={BROLL} foco={[0.55, 0.6]} zoom={1.15} />
              ) : null}
              {/* agi branco subindo de dentro do quadrado, antes do voo */}
              {f < 50 ? <Marca altura={200} cx={960} cy={540 + corpoDy} neg pingo={pingo} /> : null}
            </AbsoluteFill>
          ) : null}
        </>
      ) : (
        <Painel
          pts={ret(caixa.x, caixa.y, caixa.w, caixa.h)}
          r={caixa.r}
          src={BROLL}
          foco={[mix(0.55, 0.85, abre), mix(0.6, 0.8, abre)]}
          zoom={mix(1.15, 1.3, abre)}
        />
      )}
      {f >= 50 ? (
        <MarcaCruzando
          altura={alt}
          cx={cx}
          cy={cy}
          painel={f < 76 ? contorno(Q.x, Q.y, Q.w, Q.h, Q.r) : contorno(caixa.x, caixa.y, caixa.w, caixa.h, caixa.r)}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- assinatura */

const PAINEIS: { pts: [number, number][]; src: string; foco: [number, number]; r: number }[] = [
  { pts: [[0, 0], [620, 0], [700, 1080], [0, 1080]], src: MARINA, foco: [0.62, 0.3], r: 0 },
  { pts: [[664, 0], [1290, 0], [1210, 1080], [744, 1080]], src: JULIANO, foco: [0.35, 0.3], r: 16 },
  { pts: [[1334, 0], [1920, 0], [1920, 1080], [1254, 1080]], src: GRAZI, foco: [0.4, 0.3], r: 0 },
];

export const RetAssinaturaAgibank: React.FC = () => {
  const f = useCurrentFrame();
  const voo = tw(f, 14, 42, morfa);
  const bank = tw(f, 50, 76, morfa);
  const pulso = f < 76 ? 1 : interpolate(f, [76, 82, 92], [1, 1.22, 1], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  const alt = mix(MOSCA_F.altura, 190, voo);
  return (
    <AbsoluteFill>
      <Fundo c={cor.azul} />
      {/* faixa verde atravessa por baixo dos painéis (assinatura das transições) */}
      {(() => {
        const y = interpolate(f, [10, 40], [1100, -1250], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
        return y > -1250 && y < 1100 ? <Painel pts={[[0, y + 60], [1920, y], [1920, y + 1180], [0, y + 1240]]} r={0} c={cor.verde} /> : null;
      })()}
      {PAINEIS.map((p, i) => {
        const dy = mix(0, -1200, tw(f, 8 + i * 4, 28 + i * 4, sai));
        return dy > -1200 ? (
          <Painel key={i} pts={p.pts.map(([x, y]) => [x, y + dy] as [number, number])} r={p.r} src={p.src} foco={p.foco} />
        ) : null;
      })}
      <Marca altura={alt} cx={mix(moscaCx(), 960, voo)} cy={mix(MOSCA_F.cy, 540, voo)} neg bank={bank} pingo={pulso} />
    </AbsoluteFill>
  );
};
