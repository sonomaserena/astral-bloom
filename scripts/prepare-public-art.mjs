import {readFile,copyFile,mkdir,rm,stat} from 'node:fs/promises';
const catalog=JSON.parse(await readFile('src/content/art-sources.json','utf8'));
await rm('public/art/v1',{recursive:true,force:true});
await mkdir('public/art/v1',{recursive:true});
for(const [id,a] of Object.entries(catalog)){
 for(const [variant,path] of [['small',a.source],['large',a.large]]){
  if(!path.startsWith('assets/')||!path.endsWith('.webp'))throw Error('Unexpected public asset '+id+': '+path);
  const bytes=(await stat(path)).size;
  if(variant==='small'&&id.startsWith('AB-MAP')&&bytes>=500000)throw Error('Map budget '+id);
  if(variant==='small'&&id.startsWith('AB-DST')&&bytes>=350000)throw Error('Scene budget '+id);
  await copyFile(path,'public/art/v1/'+id+'-r'+a.revision+'-'+variant+'.webp');
 }
}
console.log('Prepared '+Object.keys(catalog).length+' allowlisted artwork groups; no masters or internal records copied.');
