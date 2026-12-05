import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
// uso: node scripts/storyboard-retrospectiva.mjs <saida> [ids...]  (COMP=RET-2026-Hibrida para a proposta híbrida)
const [,, outDir, ...ids] = process.argv;
const COMP = process.env.COMP ?? 'RET-2026-Storyboard';
const todos = COMP === 'RET-2026-Graficos' ? ['08','09','11','13','17','21','22','23','25','26','30'].map(c=>'G'+c) : COMP === 'RET-2026-Letterings' ? ['L07','L12','L16','L18','L24','L31','L37','L38','L39','L40'] : COMP === 'RET-2026-Familias' ? ['F01','F02','F03','F05','F06','F08','F09','F10','F11','F12','F13','F14','F15','F16','F17','F18','F19'] : COMP === 'RET-2026-Hibrida' ? Array.from({length: 15}, (_, i) => 'H' + String(i + 1).padStart(2, '0')) : ['A','B','C'].flatMap(p=>[0,1,2,3,4,5,6].map(n=>p+n));
const alvo = ids.length ? ids : todos;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('.'), rspack: true, ignoreRegisterRootWarning: true, onProgress: () => {}});
const opts={serveUrl, browserExecutable:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', chromeMode:'chrome-for-testing', logLevel:'error'};
const composition = await selectComposition({...opts, id: COMP});
for (const id of alvo) {
  const i = todos.indexOf(id);
  try { await renderStill({...opts, composition, frame: i*30+29, output: path.join(outDir, `${id}.png`)}); console.log('ok', id); }
  catch (e) { console.log('ERRO', id, String(e.message).split('\n')[0]); }
}
