import React from "react";
import { Bloco, CfgSinc, GCS_VS06, J0, MotionDe, SincDe } from "./Sinc06";

/*
 * Retrospectiva 2026 · PROPOSTA 02 de montagem (por blocos, 2026-12-09): `montagem/proposta02_montagem01.mp4`, 5:33,2.
 * Regra do time: onde tem vídeo, nada por cima; vermelho é insert (o .mov fica transparente); preto recebe as telas,
 * uma a uma (cenas individuais, não as faixas R1–R8), 5 s cada, no padrão de janela. Exceções combinadas:
 *   - o preto de 79,7–109,7 s (30 s) só comporta seis telas: entram 07–09 (Atendimento) e 11–13; 14, 15 e 16 ficam de fora;
 *   - a 34 (matérias) entra por cima do vídeo, com o off "…fica marcado ao redor do mundo", até o robô entrar (228,4 s).
 * Blocos colados num insert não usam janela no lado do insert: entram cheios (depois dele) ou saem em corte (antes dele),
 * para a janela não mostrar o vermelho encolhendo por cima do insert.
 * Falas: o áudio foi alinhado com o da VS08 (mesmas gravações; transcrição da VS06).
 */

export const MONTAGEM_P02 = { src: "projects/retrospectiva-2026/montagem/proposta02_montagem01.mp4", frames: 7990 };

/** Divide [de, ate] em telas de 5 s (transições com o tempo dado); a sobra vai para a última. */
const seq = (de: number, ate: number, ids: (string | [string, number])[], falas: Record<string, string> = {}) => {
  let t = de;
  return ids.map((x, k) => {
    const [id, d] = typeof x === "string" ? [x, 5] : x;
    const fim = k === ids.length - 1 ? ate : Math.round((t + d) * 1000) / 1000;
    const tela = { id, de: t, ate: fim, fala: falas[id] ?? "(trilha)" };
    t = fim;
    return tela;
  });
};

export const BLOCOS_P02: Bloco[] = [
  // Bloco 01 · Introdução (abertura agi e GCs como na VS06) → transição lojas
  { nome: "Transição lojas", entrada: "janela", saida: "janela", ate: 50.342, preto: [46.755, 50.342], janela: J0(46.755), telas: seq(46.755, 50.342, ["05"]) },
  // Blocos 02 + 03 · falas "E quando a gente tem propósito… pelo nome. Alcançando resultados… acolher e atender" (50,3–79,7)
  { nome: "Atendimento e Big Numbers", entrada: "janela", saida: "corte", ate: 109.735, preto: [79.705, 109.735], janela: J0(79.705), telas: seq(79.705, 109.735, ["07", "08", "09", "11", "12", "13"]) },
  // insert 109,7–119,8 (off "cada um. Afinal, o cliente é o nosso principal ativo… crescermos juntos.")
  // Bloco 04 · Investimentos → transição mapa do Brasil
  { nome: "Investimentos", entrada: "cheia", saida: "janela", ate: 134.259, preto: [119.786, 134.259], telas: seq(119.786, 134.259, ["17", "18", ["19", 4.473]]) },
  // falas "Quando a gente tem… exército de agilizados" (134,3) · insert 142,0–154,5 · "se você cresce, o Agibank cresce por você." (154,5–159,0)
  // Bloco 05 · Colaboradores → transição mapa-múndi
  { nome: "Colaboradores", entrada: "janela", saida: "janela", ate: 199.074, preto: [159.034, 199.074], janela: J0(159.034), telas: seq(159.034, 199.074, ["21", "22", "23", "24", "25", "26", ["27", 6.04], ["28", 4]]) },
  // fala "Quando a gente tem propósito, a gente tem responsabilidade…" (199,1–205,0)
  // Bloco 06 · Resultados + matérias (a 34 por cima do vídeo, 220,0–226,5, com o off)
  { nome: "Resultados", entrada: "janela", saida: "janela", ate: 226.5, preto: [204.996, 220.011], janela: J0(204.996), telas: [
    ...seq(204.996, 220.011, ["30", "31", "32"]),
    { id: "34", de: 220.011, ate: 226.5, fala: "Mas resultado não é só aquilo que a gente mede, é também o que se constrói, que se conquista, evolui e fica marcado ao redor do mundo." },
  ] },
  // robô (228,4–235) e falas "…descobre novas formas de entregar valor… O crescimento do agi" (234–251,2)
  // Bloco 07 · IA
  { nome: "IA", entrada: "janela", saida: "janela", ate: 271.188, preto: [251.168, 271.188], janela: J0(251.168), telas: seq(251.168, 271.188, ["37", "38", "39", "40"]) },
  // Bloco 08 · IPO, como na VS06 (mosaico de mídia no preto de 6,84 s)
  { nome: "Mídia", entrada: "janela", saida: "janela", ate: 293.668, preto: [286.828, 293.668], janela: J0(286.828), telas: [{ id: "MID", de: 286.828, ate: 293.668, fala: "além da comprovação da solidez da nossa governança. Tudo isso confirmou que estamos no caminho certo." }] },
  // Bloco 09 · falas finais (293,7–316,7) e assinatura Agibank no preto final
];

export const CFG_P02: CfgSinc = {
  src: MONTAGEM_P02.src,
  frames: MONTAGEM_P02.frames,
  blocos: BLOCOS_P02,
  gcs: GCS_VS06, // os primeiros 46 s são os mesmos da VS08 (mesmos tempos de fala)
  aberturaFim: 3.712,
  assinaturaDe: 315.065, // janela começa 38 quadros antes do preto final, como na versão entregue
  assinaturaPreto: 316.65,
};

export const MotionP02: React.FC = () => <MotionDe cfg={CFG_P02} />;
export const SincP02: React.FC = () => <SincDe cfg={CFG_P02} />;
