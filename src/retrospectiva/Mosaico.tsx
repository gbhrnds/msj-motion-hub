import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useVideoConfig } from "remotion";
import { quebraBoa } from "../brand/quebraDeLinha";
import { cor } from "../brand/theme";
import { fontFamily } from "../fonts";
import { LogoVeiculo, MATERIAS, type Materia } from "./Familias";
import { useT } from "./Movimento";

/*
 * Cenas 46 + 47 · mídia em mosaico (rodada 7). Mesma linguagem da colagem das campanhas (14) e das feiras (27):
 * a câmera anda em pan para a esquerda e os cards desfocam quando saem do centro da tela.
 * Os 8 recortes do roteiro técnico (46: G1, Bloomberg Línea, Finsiders Brasil, Forbes Brasil, InfoMoney;
 * 47: Bloomberg Línea, Brazil Journal, NeoFeed) vão de 4 em 4: cada mosaico para no centro ~5 s para leitura
 * e a câmera desliza até o próximo. Só logo, headline e veículo (roteiro: "miniatura das matérias, com a headline").
 */

export const MOSAICO_QUADROS = 336; // 14 s: 46 (7 s) + 47 (7 s) seguidas
export const GRUPOS: Materia[][] = [
  [MATERIAS.g1, MATERIAS.bloombergNyse, MATERIAS.finsiders, MATERIAS.forbes],
  [MATERIAS.infomoney, MATERIAS.bloombergConsignado, MATERIAS.brazilJournal, MATERIAS.neofeed],
];

const CW = 620; // largura do card
const DIST = 1700; // distância entre os centros dos mosaicos
// posição de cada card em relação ao centro do mosaico: grade 2×2 desencontrada
const LUGAR = [
  { x: -345, y: -205 },
  { x: 330, y: -250 },
  { x: -310, y: 215 },
  { x: 365, y: 170 },
];

/** Tempos da câmera para uma duração D: entra, segura no mosaico 1, desliza ao 2, segura e sai. */
export const tempos = (D: number) => {
  const ent = D >= 300 ? 24 : 16;
  const mov = D >= 300 ? 48 : 26;
  const sai = D >= 300 ? 24 : 16;
  const seg = (D - ent - mov - sai) / 2;
  return { ent, seg, mov, sai, a: ent + seg, b: ent + seg + mov, c: D - sai };
};
/** Câmera: entra pela direita, para no mosaico 1, desliza ao 2, para, e sai pela esquerda (curvas suaves). */
const camera = (t: number, D: number) => {
  const { ent, a, b, c } = tempos(D);
  const e = Easing.bezier(0.65, 0, 0.35, 1);
  const deriva = (t0: number, t1: number) => interpolate(t, [t0, t1], [-40, 40], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (t < ent) return interpolate(t, [0, ent], [-1100, -40], { easing: Easing.out(Easing.cubic) });
  if (t < a) return deriva(ent, a);
  if (t < b) return 40 + interpolate(t, [a, b], [0, DIST - 80], { easing: e });
  if (t < c) return DIST + deriva(b, c);
  return DIST + 40 + interpolate(t, [c, D], [0, 1100], { easing: Easing.in(Easing.cubic), extrapolateRight: "clamp" });
};

const Card: React.FC<{ m: Materia }> = ({ m }) => (
  <div style={{ width: CW, padding: "36px 40px 34px", boxSizing: "border-box", backgroundColor: cor.branco, borderRadius: 16 }}>
    <div style={{ height: 56, display: "flex", alignItems: "center" }}>
      <LogoVeiculo m={m} max={48} />
    </div>
    <div style={{ marginTop: 22, fontFamily, fontSize: 38, fontWeight: 700, lineHeight: 1.14, color: cor.azulEscuro }}>{quebraBoa(m.headline)}</div>
    <div style={{ marginTop: 22, fontFamily, fontSize: 24, fontWeight: 500, color: cor.azul }}>{m.veiculo}</div>
  </div>
);

export const MosaicoMidia: React.FC<{ semFundo?: boolean; dur?: number }> = ({ semFundo, dur = MOSAICO_QUADROS }) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const c = camera(t, dur);
  const T = tempos(dur);
  return (
    <AbsoluteFill style={{ backgroundColor: semFundo ? undefined : cor.cinzaClaro, overflow: "hidden" }}>
      {GRUPOS.flatMap((g, gi) =>
        g.map((m, i) => {
          const cx = 960 + gi * DIST + LUGAR[i].x - c;
          const cy = 540 + LUGAR[i].y;
          // entrada: cada card nasce com mola quando chega perto da tela, em cascata
          const em = gi === 0 ? 4 + i * (dur >= 300 ? 4 : 2) : T.a + 10 + i * (dur >= 300 ? 4 : 2);
          if (t < em) return null;
          const mola = spring({ frame: t - em, fps, config: { damping: 15, stiffness: 140, mass: 0.8 } });
          // desfoque pela distância ao centro da tela
          const longe = Math.abs(cx - 960);
          const blur = interpolate(longe, [560, 900], [0, 9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          if (cx < -CW || cx > 1920 + CW) return null;
          return (
            <div
              key={`${gi}-${i}`}
              style={{
                position: "absolute", left: cx - CW / 2, top: cy,
                transform: `translateY(-50%) translateY(${(1 - mola) * 90}px) scale(${0.6 + 0.4 * mola})`,
                filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined,
              }}
            >
              <Card m={m} />
            </div>
          );
        }),
      )}
    </AbsoluteFill>
  );
};
