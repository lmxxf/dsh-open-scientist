// Keep reproducible profile declarations outside the ignored runtime directory.
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const root=resolve(import.meta.dirname,'..');
for(const name of ['ost-worker','ost-headless','ost-web']){
 const path=resolve(root,'.dsh/profiles',name);await mkdir(path,{recursive:true});
 const bundles=['@deepseek-ai/dsh-base',name==='ost-web'?'@deepseek-ai/dsh-web-app':'@deepseek-ai/dsh-headless'];if(name!=='ost-worker')bundles.push('dsh-open-scientist');
 await writeFile(path+'/package.json',JSON.stringify({name:'dsh-profile-'+name,private:true,dependencies:{'dsh-open-scientist':'link:'+root},dsh:{profile:{bundles}}},null,2));
 await writeFile(path+'/cordis.yml','[]\n');await writeFile(path+'/pnpm-workspace.yaml','packages:\n  - .\nnodeLinker: hoisted\nautoInstallPeers: false\n');
 await writeFile(path+'/cordis.patch.yml',await readFile(resolve(root,'templates',name+'.yml')));
}
