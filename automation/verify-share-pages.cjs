'use strict';
const fs=require('node:fs/promises');
const BASE='https://prazeres-interrompidos.github.io/revista-prazeres-interrompidos/';
async function verify(){
 const manifest=JSON.parse(await fs.readFile('partilhas/index.json','utf8'));
 for(let attempt=0;attempt<24;attempt++){
  let pending=[];
  for(const [id,entry]of Object.entries(manifest.editions)){
   try{
    const response=await fetch(BASE+entry.url+'?v='+entry.imageVersion,{cache:'no-store',signal:AbortSignal.timeout(10000)});
    if(!response.ok)throw Error('página HTTP '+response.status);
    const html=await response.text();
    if(!html.includes('property="og:image" content="'+BASE+entry.image+'?v='+entry.imageVersion+'"')||!html.includes('edicao='+id+'&pagina=1'))throw Error('metadados ainda não atualizados');
    const picture=await fetch(BASE+entry.image+'?v='+entry.imageVersion,{cache:'no-store',signal:AbortSignal.timeout(10000)});
    const bytes=Buffer.from(await picture.arrayBuffer());
    if(!picture.ok||!picture.headers.get('content-type')?.includes('image/jpeg')||bytes[0]!==255||bytes[1]!==216)throw Error('capa indisponível');
   }catch(error){pending.push(id+': '+error.message);}
  }
  if(!pending.length){console.log('Páginas públicas e capas JPEG verificadas para '+Object.keys(manifest.editions).join(', ')+'.');return;}
  if(attempt===23)throw Error(pending.join('; '));
  console.log('A aguardar publicação: '+pending.join('; '));
  await new Promise(resolve=>setTimeout(resolve,5000));
 }
}
verify().catch(error=>{console.error(error.message);process.exitCode=1;});
