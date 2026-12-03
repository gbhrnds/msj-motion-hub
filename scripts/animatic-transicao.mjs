// uso: node scripts/animatic-transicao.mjs <saida> [mp4]  → quadros-chave (PNG, meia escala) ou o animatic em mp4 (fora do git)
import {bundle} from '@remotion/bundler';
import {renderStill, renderMedia, selectComposition} from '@remotion/renderer';
import path from 'path';
const [,, outDir, modo] = process.argv;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('.'), rspack: true, ignoreRegisterRootWarning: true, onProgress: () => {}});
const opts={serveUrl, browserExecutable:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', chromeMode:'chrome-for-testing', logLevel:'error'};
const composition = await selectComposition({...opts, id: 'RET-2026-Transicao-Quadrado'});
if (modo==='mp4') { await renderMedia({...opts, composition, codec:'h264', muted:true, scale:1, outputLocation: path.join(outDir,'transicao-quadrado.mp4')}); console.log('mp4 ok'); }
else for (const fr of [0,22,40,58,62,66,70,80,100,136,142,148,154,172,178,205]) { await renderStill({...opts, composition, frame: fr, scale:0.5, output: path.join(outDir, `t${String(fr).padStart(3,'0')}.png`)}); }
console.log('ok');
