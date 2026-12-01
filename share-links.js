/* Resolve the public, edition-specific link preview. No reader preferences or credentials. */
(function(root){
'use strict';
const base='https://prazeres-interrompidos.github.io/revista-prazeres-interrompidos/';
const validId=id=>typeof id==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(id);
function notReady(){const error=Error('A partilha está a ser atualizada. Volta a tentar dentro de instantes.');error.code='SHARE_NOT_READY';return error;}
function fromManifest(id,manifest){
 if(!validId(id)||manifest?.version!==1)throw notReady();
 const entry=manifest.editions?.[id];
 if(!entry||entry.url!=='partilhas/'+id+'.html'||entry.image!=='partilhas/capas/'+id+'.jpg'||!/^[a-f0-9]{16}$/.test(entry.imageVersion))throw notReady();
 return {url:base+entry.url+'?v='+entry.imageVersion,imageURL:base+entry.image+'?v='+entry.imageVersion};
}
async function resolve(id,fetcher=root.fetch){
 if(!validId(id))throw notReady();
 const response=await fetcher(base+'partilhas/index.json',{cache:'no-store',credentials:'omit',signal:root.AbortSignal?.timeout?.(10000)});
 if(!response.ok)throw notReady();
 return fromManifest(id,await response.json());
}

async function copyLink(input){
 const doc=input.ownerDocument,previous=doc.activeElement;
 input.focus({preventScroll:true});
 input.select();
 input.setSelectionRange(0,input.value.length);
 let copied=false;
 // Copy during the click: embedded readers may lack clipboard-write delegation.
 try{copied=doc.execCommand('copy')===true;}catch{}
 if(!copied){
  const clipboard=doc.defaultView?.navigator?.clipboard;
  if(!clipboard?.writeText)throw Error('A cópia automática não está disponível.');
  await clipboard.writeText(input.value);
 }
 input.setSelectionRange(0,0);
 if(previous&&previous!==input)previous.focus({preventScroll:true});
}
root.RevistaShareLinks={fromManifest,resolve,copyLink};
})(typeof window==='undefined'?globalThis:window);
