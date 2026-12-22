import React from "react";
import { blocoVS, CfgSinc, GCS_VS06, MotionDe, SincDe } from "./Sinc06";

/*
 * Retrospectiva 2026 · PROPOSTA 02 sobre a montagem `montagem/P2-MONTAGEM-VS03.mp4` (2026-12-11, 8.355 quadros).
 * Check aprovado em projects/retrospectiva-2026/check-P02-VS03.md:
 *   - ordem do roteiro: voltam 14 (Campanhas), 15 (Agi+) e 16 (Open Finance), como já estavam montadas;
 *   - a 34 (matérias) fica no fim do bloco 04, logo antes da transição do robô;
 *   - bloco 06 (matérias IPO) no preto de 6,8 s, com a narração;
 *   - o preto da abertura voltou: abertura agi no .mov principal; GCs nos tempos da VS08 (mesmo começo).
 * Mantém tudo da v4: layouts do Illustrator (Pxx), barras, palavra por palavra, pan 3D, empurrão só no vídeo.
 */

export const MONTAGEM_P02V3 = { src: "projects/retrospectiva-2026/montagem/P2-MONTAGEM-VS03.mp4", frames: 8355 };

export const BLOCOS_P02V3 = [
  blocoVS("Transição lojas", [46.755, 50.342], [["05", 4, "(trilha)"]]),
  // depois de "…acolher e atender"; a fala seguinte é "cada um. Afinal, o cliente…"
  blocoVS("Bloco 01", [79.705, 124.75], [
    // rodada 12/12: Clientes ativos no tempo dos outros gráficos; o ganho vai para Campanhas (4 manchetes) e Agi+
    ["P07", 4.2, "Reclame AQUI"], ["P08", 4.3, "Total NPS"], ["P09", 4.3, "Ranking BCB"], ["P11", 4.5, "Clientes ativos"],
    ["P12", 3.7, "Originação"], ["P13", 4.4, "Carteira de crédito"], ["14", 8.7, "Campanhas (Simone, Thay OG e Santos)"],
    ["15", 7, "Agi+"], ["16", 4.3, "Open Finance"],
  ]),
  blocoVS("Bloco 02", [134.801, 149.858], [["P17", 5.5, "Funding"], ["P18", 5.5, "FIDC Agibank III"], ["19", 4, "mapa do Brasil"]]),
  blocoVS("Bloco 03", [175.634, 215.674], [
    ["P21", 6, "eNPS"], ["P22", 4.5, "Programa de Estágio"], ["P23", 6, "Treinamentos"], ["P24", 4.5, "Tô de Dono"],
    ["P25", 4.5, "Pessoas reconhecidas"], ["P26", 4.5, "Promoções"], ["27", 6, "Feiras"], ["28", 4, "mapa-múndi"],
  ]),
  blocoVS("Bloco 04", [226.726, 251.71], [["P30", 4, "Lucro líquido"], ["P31", 4, "Market share"], ["32", 7, "Ratings"], ["34M", 6, "Matérias"], ["35R", 4, "robô IA"]]),
  blocoVS("Bloco 05", [267.934, 293.001], [["P37", 6.5, "Atendimentos IA"], ["P38", 5, "Databricks"], ["P39", 7, "AgiFlow"], ["P40", 7, "AgêncIA"]]),
  blocoVS("Bloco 06", [308.642, 315.482], [["MID", 7, "além da comprovação da solidez da nossa governança… caminho certo."]]),
];

export const CFG_P02V3: CfgSinc = {
  src: MONTAGEM_P02V3.src,
  frames: MONTAGEM_P02V3.frames,
  blocos: BLOCOS_P02V3,
  gcs: GCS_VS06,
  aberturaFim: 3.712,
  assinaturaDe: 338.463,
  assinaturaPreto: 338.463,
  semVideo: true,
  itens: true,
  videoNasJanelas: true, // transições fala ↔ motion já com o vídeo dentro da janela
};

export const MotionP02V3: React.FC = () => <MotionDe cfg={CFG_P02V3} />;
export const SincP02V3: React.FC = () => <SincDe cfg={CFG_P02V3} />;

/*
 * Montagem P2-MONTAGEM-VS05.mp4 (2026-12-14, 9.315 quadros). Mesmos blocos e letterings da VS03; mudanças:
 *   - bloco 01 com 60,1 s (+15 s): o tempo a mais vai para a leitura dos gráficos e do Open Finance;
 *   - do bloco 02 em diante tudo anda +14,85 s (o bloco 02 ficou 0,2 s mais curto);
 *   - 34 e 46+47 viram colagens com fotos (ColagensMidia);
 *   - o mosaico final já vem montado no vídeo: a assinatura só sobe e empurra o mosaico.
 */
export const MONTAGEM_P02V5 = { src: "projects/retrospectiva-2026/montagem/P2-MONTAGEM-VS05.mp4", frames: 9315 };

export const BLOCOS_P02V5 = [
  blocoVS("Transição lojas", [46.755, 50.342], [["05", 4, "(trilha)"]]),
  blocoVS("Bloco 01", [79.705, 139.806], [
    ["P07", 6.2, "Reclame AQUI"], ["P08", 6.2, "Total NPS"], ["P09", 6.2, "Ranking BCB"], ["P11", 6.5, "Clientes ativos"],
    ["P12", 5.9, "Originação"], ["P13", 6.5, "Carteira de crédito"], ["14", 8.7, "Campanhas (Simone, Thay OG e Santos)"],
    ["15", 7, "Agi+"], ["16", 7, "Open Finance"],
  ]),
  blocoVS("Bloco 02", [149.858, 164.706], [["P17", 5.5, "Funding"], ["P18", 5.5, "FIDC Agibank III"], ["19", 4, "mapa do Brasil"]]),
  blocoVS("Bloco 03", [190.482, 230.522], [
    ["P21", 6, "eNPS"], ["P22", 4.5, "Programa de Estágio"], ["P23", 6, "Treinamentos"], ["P24", 4.5, "Tô de Dono"],
    ["P25", 4.5, "Pessoas reconhecidas"], ["P26", 4.5, "Promoções"], ["27", 6, "Feiras"], ["28", 4, "mapa-múndi"],
  ]),
  blocoVS("Bloco 04", [241.575, 266.558], [["P30", 4, "Lucro líquido"], ["P31", 4, "Market share"], ["32", 7, "Ratings"], ["34M", 6, "Matérias"], ["35R", 4, "robô IA"]]),
  blocoVS("Bloco 05", [282.783, 307.849], [["P37", 6.5, "Atendimentos IA"], ["P38", 5, "Databricks"], ["P39", 7, "AgiFlow"], ["P40", 7, "AgêncIA"]]),
  blocoVS("Bloco 06", [323.49, 330.33], [["MID", 7, "além da comprovação da solidez da nossa governança… caminho certo."]]),
];

export const CFG_P02V5: CfgSinc = { ...CFG_P02V3, src: MONTAGEM_P02V5.src, frames: MONTAGEM_P02V5.frames, blocos: BLOCOS_P02V5, assinaturaDe: 353.311, assinaturaPreto: 353.311, assinaturaSobe: true };

export const MotionP02V5: React.FC = () => <MotionDe cfg={CFG_P02V5} />;
export const SincP02V5: React.FC = () => <SincDe cfg={CFG_P02V5} />;

/*
 * Montagem P2-MONTAGEM-VS06.mp4 (2026-12-15, refeita: 9.337 quadros). Blocos mais espaçados para leitura:
 *   - lojas, blocos 01 e 03 iguais à VS05 (bloco 03 só anda +0,17 s); bloco 02 +0,17 s;
 *   - bloco 04 +2 s: Lucro líquido 6 s (+2), Market share +0,5 s, Matérias +1 s; o robô (só transição) cai para 3 s;
 *   - bloco 05 (IA) com 39,9 s (+14,8 s), refeito: 2 mil agentes, Atendimentos, Databricks via Genie, Cybersegurança, Projeto Themis
 *     (saem AgiFlow e AgêncIA);
 *   - bloco 06 (IPO) com 13,6 s (era 6,8 s): mesmo desenho da v4, esticado (pan mais lento);
 *   - bloco 06 anda +14,8 s; preto final em 373,331 s: a assinatura sobe sobre o mosaico, como na VS05.
 */
export const MONTAGEM_P02V6 = { src: "projects/retrospectiva-2026/montagem/P2-MONTAGEM-VS06.mp4", frames: 9337 };

export const BLOCOS_P02V6 = [
  blocoVS("Transição lojas", [46.755, 50.342], [["05", 4, "(trilha)"]]),
  blocoVS("Bloco 01", [79.705, 139.806], [
    ["P07", 6.2, "Reclame AQUI"], ["P08", 6.2, "Total NPS"], ["P09", 6.2, "Ranking BCB"], ["P11", 6.5, "Clientes ativos"],
    ["P12", 5.9, "Originação"], ["P13", 6.5, "Carteira de crédito"], ["14", 8.7, "Campanhas (Simone, Thay OG e Santos)"],
    ["15", 7, "Agi+"], ["16", 7, "Open Finance"],
  ]),
  blocoVS("Bloco 02", [149.858, 164.873], [["P17", 5.7, "Funding"], ["P18", 5.7, "FIDC Agibank III"], ["19", 4, "mapa do Brasil"]]),
  blocoVS("Bloco 03", [190.649, 230.689], [
    ["P21", 6, "eNPS"], ["P22", 4.5, "Programa de Estágio"], ["P23", 6, "Treinamentos"], ["P24", 4.5, "Tô de Dono"],
    ["P25", 4.5, "Pessoas reconhecidas"], ["P26", 4.5, "Promoções"], ["27", 6, "Feiras"], ["28", 4, "mapa-múndi"],
  ]),
  blocoVS("Bloco 04", [241.742, 268.769], [["P30", 6, "Lucro líquido"], ["P31", 4.5, "Market share"], ["32", 7, "Ratings"], ["34M", 7, "Matérias"], ["35R", 3, "robô IA (transição)"]]),
  blocoVS("Bloco 05", [284.993, 324.866], [
    ["P36", 7, "+ de 2 mil agentes"], ["P37", 7.5, "Atendimentos IA"], ["P38", 8, "Databricks via Genie"],
    ["P41", 9.5, "Cybersegurança"], ["P42", 8.3, "Projeto Themis"],
  ]),
  blocoVS("Bloco 06", [336.711, 350.35], [["MID", 14, "além da comprovação da solidez da nossa governança… caminho certo."]]),
];

export const CFG_P02V6: CfgSinc = { ...CFG_P02V3, src: MONTAGEM_P02V6.src, frames: MONTAGEM_P02V6.frames, blocos: BLOCOS_P02V6, assinaturaDe: 373.331, assinaturaPreto: 373.331, assinaturaSobe: true };

export const MotionP02V6: React.FC = () => <MotionDe cfg={CFG_P02V6} />;
export const SincP02V6: React.FC = () => <SincDe cfg={CFG_P02V6} />;
