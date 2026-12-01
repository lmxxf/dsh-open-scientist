import { build } from 'esbuild';
import { mkdir, writeFile } from 'node:fs/promises';
await mkdir('lib',{recursive:true});
await build({entryPoints:['src/index.ts','src/worker.ts'],outdir:'lib',bundle:true,platform:'node',format:'esm',target:'node24',packages:'external',sourcemap:true});
const browser=await build({entryPoints:['src/client.tsx'],bundle:true,platform:'browser',format:'cjs',target:'es2022',jsx:'automatic',external:['react','react/jsx-runtime','react-dom/client'],write:false});
await writeFile('lib/client.js',`window.__ModuleLoader__.load({id:"dsh-open-scientist",factory:(require)=>{var module={exports:{}};var exports=module.exports;\n${browser.outputFiles[0].text}\nreturn module.exports;}});\n`);
