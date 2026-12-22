/* Proposta 02 · layouts ajustados pelo time no Illustrator (2026-12-10), importados com scripts/figma/importa-ai-svg.cjs. */
import type { LayoutAjustado } from "../rajadas-ajustadas";
import lP02_07 from "./P02-07.json";
import lP02_08 from "./P02-08.json";
import lP02_09 from "./P02-09.json";
import lP02_11 from "./P02-11.json";
import lP02_12 from "./P02-12.json";
import lP02_13 from "./P02-13.json";
import lP02_17 from "./P02-17.json";
import lP02_18 from "./P02-18.json";
import lP02_21 from "./P02-21.json";
import lP02_22 from "./P02-22.json";
import lP02_23 from "./P02-23.json";
import lP02_24 from "./P02-24.json";
import lP02_25 from "./P02-25.json";
import lP02_26 from "./P02-26.json";
import lP02_30 from "./P02-30.json";
import lP02_31 from "./P02-31.json";
import lP02_36 from "./P02-36.json";
import lP02_37 from "./P02-37.json";
import lP02_38 from "./P02-38.json";
import lP02_39 from "./P02-39.json";
import lP02_40 from "./P02-40.json";
import lP02_41 from "./P02-41.json";
import lP02_42 from "./P02-42.json";

export const LAYOUTS_P02: LayoutAjustado[] = [lP02_07, lP02_08, lP02_09, lP02_11, lP02_12, lP02_13, lP02_17, lP02_18, lP02_21, lP02_22, lP02_23, lP02_24, lP02_25, lP02_26, lP02_30, lP02_31, lP02_36, lP02_37, lP02_38, lP02_39, lP02_40, lP02_41, lP02_42] as LayoutAjustado[];
export const layoutP02 = (id: string) => LAYOUTS_P02.find((l) => l.id === `P02-${id}`)!;
