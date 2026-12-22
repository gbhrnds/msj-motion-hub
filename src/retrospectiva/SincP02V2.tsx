import React from "react";
import { AberturaSo, blocoVS, CfgSinc, GCS_VS06, MotionDe, SincDe } from "./Sinc06";

/*
 * Retrospectiva 2026 · PROPOSTA 02 sobre a montagem `montagem/P2-MONTAGEM-VS02.mp4` (export de 10/12, 16:21, 8.360 quadros).
 * Pretos detectados quadro a quadro; falas alinhadas pelo áudio com a VS08 (transcrição da VS06).
 * Regras do time (2026-12-10):
 *   - o .mov leva SÓ o motion: onde tem vídeo, e dentro das janelas, é transparente (encaixe no Premiere);
 *   - textos do roteiro técnico; layouts ajustados no Illustrator (src/retrospectiva/figma-p02), ids "Pxx";
 *   - dentro do bloco as telas entram e saem item a item; só a primeira empurra a janela, a janela que volta empurra a última;
 *   - tempos: Clientes ativos +3 s, eNPS e Treinamentos +2 s, Ratings +2 s, AgiFlow/AgêncIA +4 s;
 *   - a 34 (só as notícias, como os veículos) entra no meio da fala, em "se conquista", e liga a fala à transição do robô.
 * A montagem começa direto no vídeo (sem o preto da abertura): a abertura agi sai num .mov separado (RET-2026-Motion-P02V2-Abertura).
 */

export const MONTAGEM_P02V2 = { src: "projects/retrospectiva-2026/montagem/P2-MONTAGEM-VS02.mp4", frames: 8360 };
/** Esta montagem começa 3,715 s depois da VS08 (sem o preto da abertura). */
const DESLOCA = -3.715;

export const BLOCOS_P02V2 = [
  blocoVS("Transição lojas", [43.043, 46.63], [["05", 4, "(trilha)"]]),
  // fala anterior: "…acolher e atender cada um." (até ~76,0)
  blocoVS("Atendimento e Big Numbers", [75.993, 111.069], [
    ["P07", 5.4, "(trilha)"], ["P08", 5.4, "(trilha)"], ["P09", 5.4, "(trilha)"],
    ["P11", 8, "(trilha) · Clientes ativos +3 s"], ["P12", 5.4, "(trilha)"], ["P13", 5.4, "(trilha)"],
  ]),
  // fala anterior: "Afinal, o cliente é o nosso principal ativo… crescermos juntos."
  blocoVS("Investimentos", [121.121, 135.594], [["P17", 5.2, "(trilha)"], ["P18", 5.2, "(trilha)"], ["19", 4, "(trilha)"]]),
  // fala anterior: "…se você cresce, o Agibank cresce por você."
  blocoVS("Colaboradores", [160.369, 204.996], [
    ["P21", 7, "(trilha) · eNPS +2 s"], ["P22", 5, "(trilha)"], ["P23", 7, "(trilha) · Treinamentos +2 s"], ["P24", 5, "(trilha)"],
    ["P25", 5, "(trilha)"], ["P26", 5, "(trilha)"], ["27", 6.6, "(trilha)"], ["28", 4, "(trilha)"],
  ]),
  // fala anterior: "Quando a gente tem propósito, a gente tem responsabilidade com os nossos resultados."
  blocoVS("Resultados", [210.919, 225.934], [["P30", 4, "(trilha)"], ["P31", 4, "(trilha)"], ["32", 7, "(trilha) · Ratings +2 s"]]),
  // a janela encolhe em "se conquista" (~230,6 s) e a 34 a empurra no meio da fala; o preto começa em 235,11
  blocoVS("Recortes e robô", [231.3, 241.366], [["34M", 6, "…se conquista, evolui e fica marcado ao redor do mundo."], ["35R", 4, "(trilha)"]]),
  // fala anterior: "…de ganhar tempo para o que realmente importa. O crescimento do Agi…"
  blocoVS("IA", [257.591, 282.657], [["P37", 4, "(trilha)"], ["P38", 4, "(trilha)"], ["P39", 8.5, "(trilha) · AgiFlow +4 s"], ["P40", 8.5, "(trilha) · AgêncIA +4 s"]]),
  // off "além da comprovação da solidez da nossa governança… caminho certo."
  blocoVS("Mídia", [298.298, 305.138], [["MID", 7, "além da comprovação da solidez da nossa governança. Tudo isso confirmou que estamos no caminho certo."]]),
];

export const CFG_P02V2: CfgSinc = {
  src: MONTAGEM_P02V2.src,
  frames: MONTAGEM_P02V2.frames,
  blocos: BLOCOS_P02V2,
  gcs: GCS_VS06.map((g) => ({ ...g, de: Math.round((g.de + DESLOCA) * 1000) / 1000, ate: Math.round((g.ate + DESLOCA) * 1000) / 1000 })),
  aberturaFim: 0, // ver o .mov separado da abertura
  assinaturaDe: 328.119,
  assinaturaPreto: 328.119,
  semVideo: true,
  itens: true,
};

export const MotionP02V2: React.FC = () => <MotionDe cfg={CFG_P02V2} />;
export const SincP02V2: React.FC = () => <SincDe cfg={CFG_P02V2} />;
/** Abertura agi sozinha (3,71 s de logo + a janela que cresce), transparente na janela. */
export const ABERTURA_P02V2_QUADROS = 89 + 6 + 10 + 4;
export const AberturaP02V2: React.FC = () => <AberturaSo cfg={{ ...CFG_P02V2, aberturaFim: 3.712 }} />;
