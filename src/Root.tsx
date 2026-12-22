import React from "react";
import { Composition, Sequence } from "remotion";
import { MSJComposition } from "./Composition";
import { CatalogoFormas } from "./components/CatalogoFormas";
import { ChecaFormas } from "./components/ChecaFormas";
import { ExportaFigma } from "./export/ExportaFigma";
import { duracaoReview } from "./versoes/VersaoBase";
import { V1NuDay } from "./versoes/v1/V1NuDay";
import { V2Modulos } from "./versoes/v2/V2Modulos";
import { RELOGIO_NO_LOOP_V3, V3Refinado } from "./versoes/v3/V3Refinado";
import { framesFase1, framesFase2, VinhetaCompletaV1, VinhetaCompletaV3 } from "./fases/VinhetaCompleta";
import tokens from "../brand/tokens.json";
import { EditorRespiroV1, schemaEditorRespiro } from "./versoes/v1/EditorV1";
import { LAYOUT_V1 } from "./versoes/v1/layoutV1";
import { FRAMES_MJA, MinutoJeitoAgi } from "./minuto-jeito-agi/MinutoJeitoAgi";
import { QUADRO, QUADROS, RetrospectivaStoryboard } from "./retrospectiva/Storyboard";
import { QUADRO_H, QUADROS_H, RetrospectivaHibrida } from "./retrospectiva/Hibrida";
import { RetTransicaoQuadrado, TRANSICAO_FRAMES } from "./retrospectiva/Transicao";
import { QUADRO_F, QUADROS_F, RetrospectivaFamilias, SemMosca } from "./retrospectiva/Familias";
import { QUADRO_G, QUADROS_G, RetrospectivaGraficos } from "./retrospectiva/Graficos";
import { QUADRO_L, QUADROS_L, RetrospectivaLetterings } from "./retrospectiva/Letterings";
import { CENAS_M, INDICE_M, IndiceM, MASCARAS } from "./retrospectiva/Motion";
import { TELAS_R } from "./retrospectiva/Revisao";
import { ExportaSvg } from "./retrospectiva/ExportaSvg";
import { TELAS_F } from "./retrospectiva/TelaFigma";

/** Telas exportadas para o Figma: as refeitas (R) + as de motion que não mudaram. */
const SVG_TELAS = [
  // rodada 7: telas em faixas (R1–R8) e os dois mosaicos de mídia (46 + 47) parados no centro
  ...RAJADAS.map((r) => ({ id: r.id, C: () => <TelaRajada r={r} />, dur: 1 })),
  ...[84, 250].map((q, i) => ({ id: `MID-${i + 1}`, C: () => <NoQuadro t={q}><MosaicoMidia /></NoQuadro>, dur: 1 })),
  ...TELAS_F.map((t) => ({ id: t.id, C: t.C, dur: 96 })),
  ...TELAS_R.filter((t) => !TELAS_F.some((f) => f.id === t.id)).map((t) => ({ id: t.id, C: t.C, dur: 96 })),
  ...CENAS_M.filter((c) => c.C && !TELAS_R.some((t) => t.id === c.id) && !TELAS_F.some((t) => t.id === c.id) && !["F", "C", "14", "27", "50", "13", "30", "09"].includes(c.id)).map((c) => ({ id: c.id, C: c.C!, dur: c.dur })),
];
import { RetSincVS02, SINC_FRAMES } from "./retrospectiva/Sinc";
import { MONTAGEM3, MotionVS03, SincVS03 } from "./retrospectiva/Sinc03";
import { MONTAGEM6, MotionVS06, SincVS06 } from "./retrospectiva/Sinc06";
import { MONTAGEM_P02, MotionP02, SincP02 } from "./retrospectiva/SincP02";
import { MONTAGEM_P02V3, MONTAGEM_P02V5, MotionP02V3, MotionP02V5, MONTAGEM_P02V6, MotionP02V6, SincP02V3, SincP02V5, SincP02V6 } from "./retrospectiva/SincP02V3";
import { CONFERE_QUADROS, ConfereP02 } from "./retrospectiva/ConfereP02";
import { Colagem34, ColagemIPO } from "./retrospectiva/ColagensMidia";
import { ABERTURA_P02V2_QUADROS, AberturaP02V2, MONTAGEM_P02V2, MotionP02V2, SincP02V2 } from "./retrospectiva/SincP02V2";
import { LayoutsP02, LayoutsP02Ajustados, P02_LAYOUTS_N, TELAS_P02 } from "./retrospectiva/P02Layouts";
import { Colagem14, Colagem27, COLAGEM_FRAMES } from "./retrospectiva/Colagem";
import { RAJADAS, Rajadas, TelaRajada } from "./retrospectiva/Rajadas";
import { MOSAICO_QUADROS, MosaicoMidia } from "./retrospectiva/Mosaico";
import { NoQuadro } from "./retrospectiva/Movimento";
import { AJUSTADAS, RajadasAjustadas } from "./retrospectiva/rajadas-ajustadas";
import { RAJADA_DUR, RajadasAnimadas } from "./retrospectiva/rajadas-ajustadas/Animada";
import { ABERTURA_FRAMES, ASSINATURA_FRAMES, RetAberturaAgi, RetAssinaturaAgibank } from "./retrospectiva/LogoAnimado";

const fps = tokens.video.fps;
// Fase 1 completa: 10 minutos de loop de conteudo (CLAUDE.md / tokens.json).
// O buffer de 5min so-logo (Fase 2) e o render final entram no Agente 06.
const durationInSeconds = tokens.timing.contentLoopMinutes * 60;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MSJ-2025-11-Abertura-Fase1"
        component={MSJComposition}
        durationInFrames={Math.round(durationInSeconds * fps)}
        fps={fps}
        width={tokens.video.resolution.width}
        height={tokens.video.resolution.height}
      />
      <Composition
        id="CatalogoFormas"
        component={CatalogoFormas}
        durationInFrames={1}
        fps={fps}
        width={tokens.video.resolution.width}
        height={tokens.video.resolution.height}
      />
      <Composition
        id="ChecaFormas"
        component={ChecaFormas}
        durationInFrames={1}
        fps={fps}
        width={tokens.video.resolution.width}
        height={tokens.video.resolution.height}
      />
      {/* Etapa 3: versões novas da vinheta (1 volta do loop + 10s finais) */}
      <Composition
        id="Versao1-NuDay"
        component={V1NuDay}
        durationInFrames={duracaoReview(fps)}
        fps={fps}
        width={tokens.video.resolution.width}
        height={tokens.video.resolution.height}
      />
      <Composition
        id="Versao2-Modulos"
        component={V2Modulos}
        durationInFrames={duracaoReview(fps)}
        fps={fps}
        width={tokens.video.resolution.width}
        height={tokens.video.resolution.height}
      />
      <Composition
        id="Versao3-MotionRefinado"
        component={V3Refinado}
        durationInFrames={duracaoReview(fps, RELOGIO_NO_LOOP_V3)}
        fps={fps}
        width={tokens.video.resolution.width}
        height={tokens.video.resolution.height}
      />
      {/* Vinheta final: Fase 1 (10 min, V3) + Fase 2 (5 min só logo) = 15 min */}
      <Composition
        id="MSJ-2025-11-Abertura-V3-Completa"
        component={VinhetaCompletaV3}
        durationInFrames={framesFase1(fps) + framesFase2(fps)}
        fps={fps}
        width={tokens.video.resolution.width}
        height={tokens.video.resolution.height}
      />
      {/* Vinheta final da V1: Fase 1 (10 min) + Fase 2 (5 min só logo) = 15 min */}
      <Composition
        id="MSJ-2025-11-Abertura-V1-Completa"
        component={VinhetaCompletaV1}
        durationInFrames={framesFase1(fps) + framesFase2(fps)}
        fps={fps}
        width={tokens.video.resolution.width}
        height={tokens.video.resolution.height}
      />
      {/* Vinhetas genéricas do app (projeto do evento chega por props) */}
      <Composition
        id="Vinheta-V1-Completa"
        component={VinhetaCompletaV1}
        durationInFrames={framesFase1(fps) + framesFase2(fps)}
        fps={fps}
        width={tokens.video.resolution.width}
        height={tokens.video.resolution.height}
        defaultProps={{}}
      />
      <Composition
        id="Vinheta-V3-Completa"
        component={VinhetaCompletaV3}
        durationInFrames={framesFase1(fps) + framesFase2(fps)}
        fps={fps}
        width={tokens.video.resolution.width}
        height={tokens.video.resolution.height}
        defaultProps={{}}
      />
      {/* Editor de layout da V1 (sem Figma): ajuste no painel Props e "Salvar layout" no quadro */}
      <Composition
        id="V1-Editor-Respiro"
        component={EditorRespiroV1}
        schema={schemaEditorRespiro}
        durationInFrames={Math.round(10 * fps)}
        fps={fps}
        width={tokens.video.resolution.width}
        height={tokens.video.resolution.height}
        defaultProps={{ variante: "semLogo" as const, mostrarGuias: true, layout: LAYOUT_V1 }}
      />
      {/* Minuto Jeito Agi (nov): vídeo editado + cartelas animadas, com a voz */}
      <Composition
        id="MJA-2025-11-Final"
        component={MinutoJeitoAgi}
        durationInFrames={FRAMES_MJA}
        fps={fps}
        width={tokens.video.resolution.width}
        height={tokens.video.resolution.height}
      />
      {/* Só o motion do Minuto Jeito Agi, com alfa (render em PNG → .mov QuickTime Animation) */}
      <Composition
        id="MJA-2025-11-Motion-Alpha"
        component={MinutoJeitoAgi}
        durationInFrames={FRAMES_MJA}
        fps={fps}
        width={tokens.video.resolution.width}
        height={tokens.video.resolution.height}
        defaultProps={{ comVideo: false }}
      />
      <Composition
        id="RET-2026-Storyboard"
        component={RetrospectivaStoryboard}
        durationInFrames={QUADROS.length * QUADRO}
        fps={fps}
        width={tokens.video.resolution.width}
        height={tokens.video.resolution.height}
      />
      <Composition
        id="RET-2026-Hibrida"
        component={RetrospectivaHibrida}
        durationInFrames={QUADROS_H.length * QUADRO_H}
        fps={fps}
        width={tokens.video.resolution.width}
        height={tokens.video.resolution.height}
      />
      <Composition
        id="RET-2026-Transicao-Quadrado"
        component={RetTransicaoQuadrado}
        durationInFrames={TRANSICAO_FRAMES}
        fps={fps}
        width={tokens.video.resolution.width}
        height={tokens.video.resolution.height}
      />
      <Composition
        id="RET-2026-Graficos"
        component={RetrospectivaGraficos}
        durationInFrames={QUADRO_G * QUADROS_G.length}
        fps={fps}
        width={1920}
        height={1080}
      />
      <Composition
        id="RET-2026-Letterings"
        component={RetrospectivaLetterings}
        durationInFrames={QUADRO_L * QUADROS_L.length}
        fps={fps}
        width={1920}
        height={1080}
      />
      <Composition
        id="RET-2026-Familias"
        component={RetrospectivaFamilias}
        durationInFrames={QUADROS_F.length * QUADRO_F}
        fps={fps}
        width={tokens.video.resolution.width}
        height={tokens.video.resolution.height}
      />
      <Composition
        id="RET-2026-Abertura-Agi"
        component={RetAberturaAgi}
        durationInFrames={ABERTURA_FRAMES}
        fps={fps}
        width={tokens.video.resolution.width}
        height={tokens.video.resolution.height}
      />
      <Composition
        id="RET-2026-Assinatura-Agibank"
        component={RetAssinaturaAgibank}
        durationInFrames={ASSINATURA_FRAMES}
        fps={fps}
        width={tokens.video.resolution.width}
        height={tokens.video.resolution.height}
      />
      {/* Retrospectiva 2026 · storyboard de motion: uma composição curta por cena animada */}
      {CENAS_M.filter((c) => c.C).map((c) => (
        <Composition
          key={c.id}
          id={`RET-2026-M-${c.id}`}
          component={c.C!}
          durationInFrames={c.dur}
          fps={fps}
          width={tokens.video.resolution.width}
          height={tokens.video.resolution.height}
        />
      ))}
      {/* Retrospectiva 2026 · revisão de layout pós-sinc (VS02): telas refeitas */}
      {TELAS_R.map((c) => (
        <Composition
          key={c.id}
          id={`RET-2026-R-${c.id}`}
          component={c.C}
          durationInFrames={96}
          fps={fps}
          width={tokens.video.resolution.width}
          height={tokens.video.resolution.height}
        />
      ))}
      {/* Retrospectiva 2026 · layouts ajustados à mão no Figma (TUDO.zip) */}
      {TELAS_F.map((c) => (
        <Composition
          key={c.id}
          id={`RET-2026-F-${c.id}`}
          component={c.C}
          durationInFrames={96}
          fps={fps}
          width={tokens.video.resolution.width}
          height={tokens.video.resolution.height}
        />
      ))}
      {/* Exportação para o Figma: a tela parada no último quadro vira SVG editável (scripts/figma-svg.mjs) */}
      {TELAS_P02.map((c) => (
        <Composition
          key={`p02-${c.id}`}
          id={`RET-2026-SVG-P02-${c.id}`}
          component={() => (
            <ExportaSvg>
              <SemMosca.Provider value>
                <Sequence from={-(c.t ?? 300)} layout="none">
                  <c.C />
                </Sequence>
              </SemMosca.Provider>
            </ExportaSvg>
          )}
          durationInFrames={1}
          fps={fps}
          width={tokens.video.resolution.width}
          height={tokens.video.resolution.height}
        />
      ))}
      {SVG_TELAS.map((c) => (
        <Composition
          key={c.id}
          id={`RET-2026-SVG-${c.id}`}
          component={() => (
            <ExportaSvg>
              <c.C />
            </ExportaSvg>
          )}
          durationInFrames={c.dur}
          fps={fps}
          width={tokens.video.resolution.width}
          height={tokens.video.resolution.height}
        />
      ))}
      {/* Máscaras para o Premiere (.mov QuickTime Animation com alfa): modo "alpha" ou matte do painel i */}
      {MASCARAS.map((m) => (
        <Composition
          key={m.id}
          id={`RET-2026-Mascara-${m.id}`}
          component={m.C}
          durationInFrames={240}
          fps={fps}
          width={tokens.video.resolution.width}
          height={tokens.video.resolution.height}
          defaultProps={{ modo: "alpha" as "alpha" | number }}
        />
      ))}
      {/* VS03: prévia (montagem + motion) e a camada de motion sozinha (vira o .mov com alfa) */}
      <Composition id="RET-2026-Sinc-VS06" component={SincVS06} durationInFrames={MONTAGEM6.frames} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-Motion-VS06" component={MotionVS06} durationInFrames={MONTAGEM6.frames} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      {/* proposta 02 de montagem (por blocos, cenas individuais) */}
      <Composition id="RET-2026-Sinc-P02" component={SincP02} durationInFrames={MONTAGEM_P02.frames} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-Motion-P02V5" component={MotionP02V5} durationInFrames={MONTAGEM_P02V5.frames} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-Sinc-P02V5" component={SincP02V5} durationInFrames={MONTAGEM_P02V5.frames} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-Motion-P02V6" component={MotionP02V6} durationInFrames={MONTAGEM_P02V6.frames} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-Sinc-P02V6" component={SincP02V6} durationInFrames={MONTAGEM_P02V6.frames} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-Motion-P02V3" component={MotionP02V3} durationInFrames={MONTAGEM_P02V3.frames} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-Colagem-34" component={Colagem34} durationInFrames={144} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-Colagem-IPO" component={ColagemIPO} durationInFrames={174} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-Confere-P02" component={ConfereP02} durationInFrames={CONFERE_QUADROS} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} defaultProps={{ id: "08" }} />
      <Composition id="RET-2026-Sinc-P02V3" component={SincP02V3} durationInFrames={MONTAGEM_P02V3.frames} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-Motion-P02V2" component={MotionP02V2} durationInFrames={MONTAGEM_P02V2.frames} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-Sinc-P02V2" component={SincP02V2} durationInFrames={MONTAGEM_P02V2.frames} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-Motion-P02V2-Abertura" component={AberturaP02V2} durationInFrames={ABERTURA_P02V2_QUADROS} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-P02-Ajustados" component={LayoutsP02Ajustados} durationInFrames={P02_LAYOUTS_N} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-P02-Layouts" component={LayoutsP02} durationInFrames={P02_LAYOUTS_N} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-Motion-P02" component={MotionP02} durationInFrames={MONTAGEM_P02.frames} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-Sinc-VS03" component={SincVS03} durationInFrames={MONTAGEM3.frames} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-Rajadas" component={Rajadas} durationInFrames={RAJADAS.length} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-Mosaico-Midia" component={MosaicoMidia} durationInFrames={MOSAICO_QUADROS} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-Rajadas-Ajustadas" component={RajadasAjustadas} durationInFrames={AJUSTADAS.length} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-Rajadas-Animadas" component={RajadasAnimadas} durationInFrames={AJUSTADAS.length * RAJADA_DUR} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-Colagem-14" component={Colagem14} durationInFrames={240} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-Colagem-27" component={Colagem27} durationInFrames={COLAGEM_FRAMES} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      <Composition id="RET-2026-Motion-VS03" component={MotionVS03} durationInFrames={MONTAGEM3.frames} fps={fps} width={tokens.video.resolution.width} height={tokens.video.resolution.height} />
      {/* Sinc do motion com a montagem do Premiere (prévia com áudio) */}
      <Composition
        id="RET-2026-Sinc-VS02"
        component={RetSincVS02}
        durationInFrames={SINC_FRAMES}
        fps={fps}
        width={tokens.video.resolution.width}
        height={tokens.video.resolution.height}
      />
      <Composition
        id="RET-2026-M-Indice"
        component={IndiceM}
        durationInFrames={1}
        fps={fps}
        width={tokens.video.resolution.width}
        height={tokens.video.resolution.height}
        defaultProps={{ cenas: INDICE_M }}
      />
      {/* Só para exportar telas ao Figma (npm run figma:exporta) */}
      <Composition
        id="ExportaFigma"
        component={ExportaFigma}
        durationInFrames={Math.round(durationInSeconds * fps)}
        fps={fps}
        width={tokens.video.resolution.width}
        height={tokens.video.resolution.height}
        defaultProps={{ frame: 0, tela: "tela", coletor: "http://localhost:4599" }}
      />
    </>
  );
};
