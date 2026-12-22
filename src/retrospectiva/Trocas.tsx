import React from "react";
import { AbsoluteFill } from "remotion";
import { cor } from "../brand/theme";
import { SemMosca } from "./Familias";
import { LogoLetras } from "./LogoLetras";
import { CamadaTela } from "./Sinc03";

/*
 * Clipes de troca (2026-12-22): cada tela corrigida sozinha, sobre o cinza do bloco, para substituir direto no Premiere
 * sem renderizar o filme inteiro. Entrada → leitura → saída; para esticar, segure um quadro da leitura.
 */
export const TROCA_FRAMES = 240; // 10 s
const SAI = 28;

const Tela: React.FC<{ id: string }> = ({ id }) => (
  <SemMosca.Provider value>
    <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }}>
      <CamadaTela t={{ id, de: 0, ate: 10, fala: "" }} entra="fixa" sai={id === "13" ? "empurra" : "itens"} dur={TROCA_FRAMES} saiEm={TROCA_FRAMES - SAI} />
    </AbsoluteFill>
  </SemMosca.Provider>
);

const Logo: React.FC<{ bank?: boolean }> = ({ bank }) => (
  <AbsoluteFill style={{ backgroundColor: cor.cinzaClaro }}>
    <LogoLetras em={6} altura={bank ? 190 : 200} cx={960} cy={540} bank={bank} />
  </AbsoluteFill>
);

export const TROCAS: { id: string; C: React.FC }[] = [
  { id: "11-clientes-ativos", C: () => <Tela id="11" /> },
  { id: "13-carteira-de-credito", C: () => <Tela id="13" /> },
  { id: "24-to-de-dono", C: () => <Tela id="24" /> },
  { id: "25-pessoas-reconhecidas", C: () => <Tela id="25" /> },
  { id: "39-agiflow", C: () => <Tela id="39" /> },
  { id: "40-agencia", C: () => <Tela id="40" /> },
  { id: "logo-abertura-agi", C: () => <Logo /> },
  { id: "logo-assinatura-agibank", C: () => <Logo bank /> },
];
