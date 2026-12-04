// uso: COMP=<id> node scripts/animatic-transicao.mjs <saida> [mp4 | f1,f2,...]
//   sem "mp4": quadros-chave em PNG (meia escala); com "mp4": o animatic inteiro (fora do git).
//   COMP padrão: RET-2026-Transicao-Quadrado
import {bundle} from '@remotion/bundler';
import {renderStill, renderMedia, selectComposition} from '@remotion/renderer';
import path from 'path';
const [,, outDir, modo = ''] = process.argv;
const COMP = process.env.COMP ?? 'RET-2026-Transicao-Quadrado';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('.'), rspack: true, ignoreRegisterRootWarning: true, onProgress: () => {}});
const opts = {serveUrl, browserExecutable: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', chromeMode: 'chrome-for-testing', logLevel: 'error'};
const composition = await selectComposition({...opts, id: COMP});
if (modo === 'mp4') {
  await renderMedia({...opts, composition, codec: 'h264', muted: true, outputLocation: path.join(outDir, `${COMP}.mp4`)});
  console.log('mp4 ok');
} else {
  const quadros = modo ? modo.split(',').map(Number) : [0, 22, 40, 58, 80, 142, 178, 205];
  for (const fr of quadros) await renderStill({...opts, composition, frame: fr, scale: 0.5, output: path.join(outDir, `t${String(fr).padStart(3, '0')}.png`)});
  console.log('ok');
}
