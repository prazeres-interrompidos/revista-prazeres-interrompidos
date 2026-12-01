/* Embedded-reader controls; the separate window keeps fullscreen. */
(function(){
'use strict';
const root=window;

async function shareCurrentEdition(){
 const button=document.getElementById('sharePage');
 button.disabled=true;
 let sharedEdition=null,preview=null;
 try{const entries=await root.RevistaEditions.catalog();const selected=document.body.dataset.loadedEdition||new URLSearchParams(location.hash.slice(1)).get('edicao');sharedEdition=entries.find(entry=>entry.id===selected)||root.RevistaPublication.latestReadable(entries);preview=await root.RevistaShareLinks.resolve(sharedEdition?.id||selected);}catch{}
 finally{button.disabled=false;}
 const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
 if(!preview){const dialog=document.getElementById('panel');document.getElementById('panelContent').innerHTML='<h2>A preparar a partilha</h2><p>A capa está a ser atualizada. Volta a tentar dentro de instantes.</p><button id="retryCoverShare">Tentar novamente</button>';dialog.showModal();document.getElementById('retryCoverShare').onclick=()=>{dialog.close();void shareCurrentEdition();};return;}
 const data={url:preview.url,title:'Revista do Podcast'+(sharedEdition?' · N.º '+sharedEdition.number:''),text:(sharedEdition?.month||'Revista do Podcast')+' · Capa'};
 let cover='';
 try{const source=new URL(sharedEdition?.cover||'',root.RevistaEditions.base);if(sharedEdition?.cover&&['https:','data:'].includes(source.protocol))cover=source.href;}catch{}
 const label=sharedEdition?'N.º '+sharedEdition.number+' · '+sharedEdition.month:'Edição Atual';
 const encoded=encodeURIComponent(data.url),message=encodeURIComponent(data.title+'\n'+data.text+'\n'+data.url);
 const networks=[['WhatsApp','https://wa.me/?text='+message],['Facebook','https://www.facebook.com/sharer/sharer.php?u='+encoded],['Telegram','https://t.me/share/url?url='+encoded+'&text='+encodeURIComponent(data.title)],['X','https://twitter.com/intent/tweet?url='+encoded+'&text='+encodeURIComponent(data.title)],['LinkedIn','https://www.linkedin.com/sharing/share-offsite/?url='+encoded],['Email','mailto:?subject='+encodeURIComponent(data.title)+'&body='+message]];
 const panel=document.getElementById('panel'),content=document.getElementById('panelContent');
 content.innerHTML='<h2>Partilhar esta edição</h2>'+
 (cover?'<figure style="margin:12px 0 20px;text-align:center"><img id="shareCoverImage" src="'+esc(preview.imageURL)+'" alt="Capa para partilhar — '+esc(sharedEdition.month)+'" style="display:block;max-width:100%;width:auto;max-height:40dvh;margin:0 auto 10px;box-shadow:0 6px 20px #0002"><figcaption>'+esc(label)+'</figcaption></figure>':'<p>A capa não está disponível neste momento.</p>')+
 '<div style="display:flex;flex-wrap:wrap;gap:10px">'+networks.map(([name,url])=>'<a style="padding:12px;border:1px solid #c8bdad" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+name+'</a>').join('')+'</div>'+
 '<p style="display:flex;gap:10px;flex-wrap:wrap">'+(cover?'<a id="saveShareCover" style="padding:12px;border:1px solid #c8bdad" href="'+esc(cover)+'" download target="_blank" rel="noopener noreferrer">Guardar capa</a>':'')+'<button id="nativeCoverShare" hidden style="padding:12px">Partilhar apenas a capa</button><button id="nativeLinkShare" style="padding:12px" '+(!navigator.share?'hidden':'')+'>Partilhar ligação</button><button id="copyCurrentLink" style="padding:12px">Copiar ligação</button></p>'+
 '<input id="currentShareLink" aria-label="Ligação desta edição" readonly style="width:100%;padding:10px;box-sizing:border-box" value="'+esc(data.url)+'"><p id="currentShareState" role="status"></p><p class="note">A ligação inclui a capa desta edição para a pré-visualização e abre a revista pela capa. «Guardar capa» e «Partilhar apenas a capa» usam só a imagem.</p>';
 panel.showModal();
 const notice=document.getElementById('currentShareState');
 document.getElementById('nativeLinkShare').onclick=async()=>{try{await navigator.share(data);}catch(error){if(error.name!=='AbortError')notice.textContent='Copia a ligação para a partilhar nesta aplicação.';}};
 document.getElementById('copyCurrentLink').onclick=async()=>{try{await navigator.clipboard.writeText(data.url);notice.textContent='Ligação copiada.';}catch{document.getElementById('currentShareLink').select();notice.textContent='Seleciona e copia a ligação apresentada.';}};
 if(!cover)return;
 let objectURL='';
 panel.addEventListener('close',()=>{if(objectURL)URL.revokeObjectURL(objectURL);},{once:true});
 try{
  const response=await fetch(cover,{credentials:'omit'});
  if(!response.ok)throw Error('cover');
  const sourceBlob=await response.blob(),sourceURL=URL.createObjectURL(sourceBlob),image=new Image();
  image.src=sourceURL;
  try{
   await image.decode();
   const scale=Math.min(1,1600/image.naturalWidth),canvas=document.createElement('canvas');
   canvas.width=Math.round(image.naturalWidth*scale);canvas.height=Math.round(image.naturalHeight*scale);
   canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
   const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
   if(!png)throw Error('cover');
   if(!panel.open)return;
   objectURL=URL.createObjectURL(png);
   const filename='Revista-do-Podcast-'+sharedEdition.id+'.png',save=document.getElementById('saveShareCover');
   save.href=objectURL;save.download=filename;
   const file=new File([png],filename,{type:'image/png'});
   if(navigator.canShare?.({files:[file]})){
    const native=document.getElementById('nativeCoverShare');native.hidden=false;
    native.onclick=async()=>{try{await navigator.share({title:data.title,files:[file]});}catch(error){if(error.name!=='AbortError')notice.textContent='Guarda a capa para partilhar a imagem.';}};
   }
  }finally{URL.revokeObjectURL(sourceURL);}
 }catch{/* The original cover remains available through the download link. */}
}
const share=document.getElementById('sharePage');
if(share&&document.body.dataset.editionMode==='current'){share.textContent='↗ Partilhar esta edição';share.disabled=!document.body.dataset.loadedEdition;if(share.disabled){const ready=new MutationObserver(()=>{if(document.body.dataset.loadedEdition){share.disabled=false;ready.disconnect();}});ready.observe(document.body,{attributes:true,attributeFilter:['data-loaded-edition']});}share.onclick=()=>void shareCurrentEdition();}

if(window.self===window.top)return;
const fullscreen=document.getElementById('fullscreen');
if(!fullscreen)return;
fullscreen.hidden=true;
fullscreen.style.display='none';
const openWindow=document.createElement('button');
openWindow.type='button';
openWindow.id='openReaderWindow';
openWindow.textContent='↗ Abrir numa janela';
openWindow.title='Abrir o leitor numa janela própria, onde pode usar o ecrã completo.';
openWindow.addEventListener('click',()=>{
 const address=new URL(location.href);
 address.search='';
 address.searchParams.set('janela','1');
 const page=Number(document.getElementById('pageNumber')?.value);
 if(Number.isInteger(page)&&page>0){const hash=new URLSearchParams(address.hash.slice(1));hash.set('pagina',String(page));address.hash=hash.toString();}
 const width=Math.max(360,screen.availWidth-16),height=Math.max(480,screen.availHeight-64);
 window.open(address.href,'_blank','popup=yes,noopener,noreferrer,width='+width+',height='+height+',left=0,top=0');
});
fullscreen.insertAdjacentElement('afterend',openWindow);
})();
