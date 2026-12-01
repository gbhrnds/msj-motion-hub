import { Easing, interpolate, spring } from "remotion";
import { motionTokens } from "../brand/theme";

const [x1, y1, x2, y2] = motionTokens.entradaGrafismo.easingBezier;
export const easeEntrada = Easing.bezier(x1, y1, x2, y2);

/** Quadros de saída de um gráfico (fade curto, sem deslocamento). */
export const SAIDA_FRAMES = 8;

/**
 * Entrada (spring suave, sem overshoot) e saída (fade) de um gráfico que vive
 * `total` quadros. Retorna 0→1 na entrada e 1→0 nos últimos SAIDA_FRAMES.
 */
export const vida = (frame: number, fps: number, total: number, atraso = 0) => {
  const entra = spring({
    frame: frame - atraso,
    fps,
    durationInFrames: motionTokens.textReveal.durationFrames,
    config: { damping: 200, stiffness: 120 },
  });
  const sai = interpolate(frame, [total - SAIDA_FRAMES, total], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  return Math.min(entra, sai);
};

/** Escala de entrada de módulo/cartão (0,95 → 1), papel "decoration" da skill choreograph. */
export const escalaModulo = (frame: number, atraso = 0) =>
  interpolate(frame - atraso, [0, motionTokens.entradaGrafismo.durationFrames], [motionTokens.entradaGrafismo.scaleFrom, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeEntrada,
  });

/** Stagger decrescente do tokens.json (nunca uniforme). */
export const atrasoStagger = (i: number) =>
  motionTokens.staggerFrames.sequencia.slice(0, i).reduce((a, b) => a + b, 0) +
  Math.max(0, i - motionTokens.staggerFrames.sequencia.length) * 2;
