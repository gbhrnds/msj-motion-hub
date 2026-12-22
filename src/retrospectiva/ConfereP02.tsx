import React from "react";
import { AbsoluteFill } from "remotion";
import { TelaP02 } from "./AnimaP02";
import { TelaFigmaAnimada } from "./TelaFigma";

/** Conferência de uma tela isolada (entrada + leitura + saída), sobre o cinza do bloco.
 *  id "08" etc. = tela Pxx; "F15", "F16", "F32" = telas do TelaFigma (como no bloco). */
export const CONFERE_QUADROS = 180;
export const ConfereP02: React.FC<{ id: string }> = ({ id }) => (
  <AbsoluteFill style={{ background: "#F3F3F3" }}>
    {id.startsWith("F") ? (
      <TelaFigmaAnimada id={id.slice(1)} inicio={4} dur={CONFERE_QUADROS} saiEm={CONFERE_QUADROS - 28} semFundo ritmo={id === "F15" ? 0.55 : 1} />
    ) : (
      <TelaP02 id={id} dur={CONFERE_QUADROS} saiEm={CONFERE_QUADROS - 24} />
    )}
  </AbsoluteFill>
);
