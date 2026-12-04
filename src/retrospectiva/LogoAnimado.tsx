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
 * Logo sempre POSITIVO sobre o cinza claro (#F3F3F3); a costura é o quadrado ↔ retângulo.
 *
 * ABERTURA (cena 00 → 01)
 *   o agi sobe de uma máscara no centro e o pingo verde nasce no lugar, com um leve rebote;
 *   o agi encolhe e voa para o canto (vira a mosca) enquanto um quadrado com o b-roll sobe;
 *   o QUADRADO VIRA RETÂNGULO até a tela cheia; a mosca troca de versão exatamente quando
 *   o vídeo passa por baixo dela.
 *
 * ASSINATURA (cena 50 → 51)
 *   na tela dividida, os painéis laterais saem (um para cima, outro para baixo) e o do meio
 *   vira um quadrado (O RETÂNGULO VIRA QUADRADO); o quadrado sai para cima e revela o cinza;
 *   a mosca volta ao centro e cresce; o "bank" é revelado por um corte diagonal e o pingo pulsa.
 *   O agi da mosca é exatamente a parte agi do logo Agibank (mesma geometria).
 *
 * Regras do logo: nada de rotação, distorção ou letras fora do lugar; só máscara,
 * escala uniforme, deslocamento do conjunto e o pingo crescendo no próprio lugar.
 */

export const ABERTURA_FRAMES = 104;
export const ASSINATURA_FRAMES = 128;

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
  // agi positivo sobe de dentro de uma máscara (0–20); pingo nasce no lugar (16–28)
  const corpoDy = mix(240, 0, tw(f, 0, 20));
  const pingo = f < 16 ? 0 : interpolate(f, [16, 28], [0, 1], { extrapolateRight: "clamp", easing: mola });

  // logo → mosca (36–56)
  const voo = tw(f, 36, 56, morfa);
  const alt = mix(200, MOSCA_F.altura, voo);
  const cx = mix(960, moscaCx(), voo);
  const cy = mix(540, MOSCA_F.cy, voo);

  // quadrado com o b-roll sobe (40–60) e vira retângulo até a tela cheia (66–86)
  const sobe = mix(900, 0, tw(f, 40, 60));
  const abre = tw(f, 66, 86, morfa);
  const caixa = {
    x: mix(Q.x, 0, abre),
    y: mix(Q.y + sobe, 0, abre),
    w: mix(Q.w, 1920, abre),
    h: mix(Q.h, 1080, abre),
    r: mix(Q.r, 0, abre),
  };
  const temQuadrado = f >= 40;

  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      {temQuadrado ? (
        <Painel
          pts={ret(caixa.x, caixa.y, caixa.w, caixa.h)}
          r={caixa.r}
          src={BROLL}
          foco={[mix(0.55, 0.85, abre), mix(0.6, 0.8, abre)]}
          zoom={mix(1.15, 1.3, abre)}
        />
      ) : null}
      {f < 36 ? (
        <Marca altura={200} cx={960} cy={540 + corpoDy} pingo={pingo} recorte="inset(428px 0 428px 0)" />
      ) : (
        <MarcaCruzando altura={alt} cx={cx} cy={cy} painel={temQuadrado ? contorno(caixa.x, caixa.y, caixa.w, caixa.h, caixa.r) : null} />
      )}
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- assinatura */

const PAINEIS: { pts: [number, number][]; src: string; foco: [number, number]; r: number }[] = [
  { pts: [[0, 0], [620, 0], [700, 1080], [0, 1080]], src: MARINA, foco: [0.62, 0.3], r: 0 },
  { pts: [[664, 0], [1290, 0], [1210, 1080], [744, 1080]], src: JULIANO, foco: [0.35, 0.3], r: 16 },
  { pts: [[1334, 0], [1920, 0], [1920, 1080], [1254, 1080]], src: GRAZI, foco: [0.4, 0.3], r: 0 },
];
const QUAD: [number, number][] = ret(Q.x, Q.y, Q.w, Q.h);
const desloca = (pts: [number, number][], dy: number) => pts.map(([x, y]) => [x, y + dy] as [number, number]);

export const RetAssinaturaAgibank: React.FC = () => {
  const f = useCurrentFrame();
  // laterais saem (4–22 para cima, 8–26 para baixo)
  const dyE = mix(0, -1200, tw(f, 4, 22, sai));
  const dyD = mix(0, 1200, tw(f, 8, 26, sai));
  // o painel do meio vira quadrado (6–30) e depois sai para cima (44–60)
  const vira = tw(f, 6, 30, morfa);
  const meio = desloca(
    PAINEIS[1].pts.map(([x, y], i) => [mix(x, QUAD[i][0], vira), mix(y, QUAD[i][1], vira)] as [number, number]),
    mix(0, -1000, tw(f, 44, 60, sai)),
  );
  const rMeio = mix(16, Q.r, vira);
  // mosca → centro (48–70); bank (76–100); pulso (100–116)
  const voo = tw(f, 48, 70, morfa);
  const bank = tw(f, 76, 100, morfa);
  const pulso = f < 100 ? 1 : interpolate(f, [100, 107, 116], [1, 1.22, 1], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  const alt = mix(MOSCA_F.altura, 190, voo);
  const direita = desloca(PAINEIS[2].pts, dyD);
  const painelMosca = f < 30 ? roundedPolygon(direita, 0) : meio[2][1] > 0 ? roundedPolygon(meio, rMeio) : null;
  return (
    <AbsoluteFill>
      <Fundo c={cor.cinzaClaro} />
      {dyE > -1200 ? <Painel pts={desloca(PAINEIS[0].pts, dyE)} r={0} src={PAINEIS[0].src} foco={PAINEIS[0].foco} /> : null}
      {dyD < 1200 ? <Painel pts={direita} r={0} src={PAINEIS[2].src} foco={PAINEIS[2].foco} /> : null}
      {meio[2][1] > 0 ? <Painel pts={meio} r={rMeio} src={PAINEIS[1].src} foco={PAINEIS[1].foco} /> : null}
      <MarcaCruzando altura={alt} cx={mix(moscaCx(), 960, voo)} cy={mix(MOSCA_F.cy, 540, voo)} bank={bank} pingo={pulso} painel={painelMosca} />
    </AbsoluteFill>
  );
};
