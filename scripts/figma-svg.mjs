// Exporta as telas da Retrospectiva como SVG editável para o Figma (+ PNG de referência).
// Uso: node scripts/figma-svg.mjs <pasta-saida> [ids...]   (sem ids: todas as RET-2026-SVG-*)
import { bundle } from "@remotion/bundler";
import { getCompositions, renderStill } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
const [saida, ...ids] = process.argv.slice(2);
fs.mkdirSync(saida, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("."), rspack: true, ignoreRegisterRootWarning: true, onProgress: () => {} });
const opts = { serveUrl, browserExecutable: "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome", chromeMode: "chrome-for-testing", logLevel: "error" };
const comps = (await getCompositions(serveUrl, opts)).filter((c) => c.id.startsWith("RET-2026-SVG-") && (!ids.length || ids.includes(c.id.slice(13))));
for (const composition of comps) {
  const id = composition.id.slice(13);
  const pedacos = [];
  await renderStill({
    ...opts,
    composition,
    frame: composition.durationInFrames - 1,
    output: path.join(saida, `RET-2026_${id}.png`),
    onBrowserLog: (l) => {
      const m = l.text.match(/^SVG\|(\d+)\|(\d+)\|([\s\S]*)$/);
      if (m) pedacos[Number(m[1])] = m[3];
    },
  });
  fs.writeFileSync(path.join(saida, `RET-2026_${id}.svg`), '<?xml version="1.0" encoding="UTF-8"?>\n' + pedacos.join(""));
  console.log(id, Math.round(pedacos.join("").length / 1024) + "KB");
}
