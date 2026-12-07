/* Livros da Biblioteca Universal na Revista do Podcast. */
(function(root){
'use strict';
const base='https://prazeres-interrompidos.github.io/biblioteca-universal-prazeres-interrompidos/classicos/';
const sectionTitle='Biblioteca Universal';
const sectionSubtitle='Edição Digital de Livros em Domínio Público';
const validId=id=>typeof id==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function url(value){if(typeof value!=='string'||!value.trim())return '';try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}}
const image=value=>/^data:image\/(png|jpeg|webp);base64,/i.test(value||'')?value:url(value);
const hasText=book=>book?.hasText!==false&&!!String(book?.text||'').trim();
let catalogPromise;
function catalog(){
 if(catalogPromise)return catalogPromise;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
 catalogPromise=root.fetch(base+'catalogo.json',{cache:'no-cache',signal:controller.signal})
  .then(response=>{if(!response.ok)throw Error('Não foi possível carregar os livros da Biblioteca Universal.');return response.json()})
  .then(data=>{if(!Array.isArray(data))throw Error('O catálogo da Biblioteca Universal não é válido.');return data.filter(book=>validId(book?.id))})
  .catch(error=>{catalogPromise=null;throw error}).finally(()=>clearTimeout(timer));
 return catalogPromise;
}
function normalize(item,source){
 if(!item||!validId(item.id))return null;
 const episode=source?source.podcastEpisode:item.podcastEpisode;
 const podcastEpisode=episode&&typeof episode==='object'?{...episode,audioUrl:url(episode.audioUrl),url:url(episode.url)}:null;
 const book={...item,title:String(item.title||source?.title||'').trim(),author:String(item.author||source?.author||'').trim(),
  cover:image(item.cover)||base+'books/'+item.id+'/cover.jpg',url:base+'livros/'+item.id+'/',
  section:sectionTitle,podcastEpisode};
 // The audio always comes from the episode associated with this exact library book.
 book.audio=item.hasAudio===false?'':podcastEpisode?.audioUrl||podcastEpisode?.url||'';
 book.hasText=hasText(item);
 // bookCover is the optional image chosen for the presentation text's background.
 book.bookCover=image(item.bookCover);
 if(book.bookCover)book.backgroundWithLetters=item.backgroundWithLetters!==false;
 return book.title?book:null;
}
async function load(edition){
 const entries=Array.isArray(edition?.libraryBooks)?edition.libraryBooks:[];
 if(!entries.length)return [];
 let sources=[];
 try{sources=await catalog()}catch{/* Saved book and episode data keeps existing drafts readable offline. */}
 const byId=new Map(sources.map(book=>[book.id,book]));
 return entries.map(item=>normalize(item,byId.get(item?.id))).filter(Boolean);
}
function books(edition){return (Array.isArray(edition?.libraryBooks)?edition.libraryBooks:[]).map(item=>normalize(item)).filter(Boolean)}
function indexPlan(items){return items.length?[{kind:'section',title:sectionTitle,subtitle:sectionSubtitle},...items.map(book=>({kind:'item',title:book.title,subtitle:book.author}))]:[]}
function coverMarkup(book,player='',zoom=false){
 const frame=zoom?'display:block;width:100%;height:auto;max-height:none':'position:absolute;inset:0;width:100%;height:100%;object-fit:fill';
 return '<a data-pdf-library="true" href="'+esc(book.url)+'" target="_blank" rel="noopener noreferrer" aria-label="Ler '+esc(book.title)+' na Biblioteca Universal" style="'+(zoom?'display:block':'position:absolute;inset:0;display:block')+'"><img src="'+esc(book.cover)+'" alt="Capa de '+esc(book.title)+'" style="'+frame+'"></a>'+player;
}
function append({items,pages,page,contentsEntries,sectionDivider,splitText,textPageHeading,prose,articleCredits,episodePlayer,audioArticles}){
 if(!items.length)return;
 contentsEntries.push({kind:'section',title:sectionTitle,subtitle:sectionSubtitle,start:pages.length});
 sectionDivider('Biblioteca\nUniversal','libraryBooks',sectionSubtitle);
 for(const book of items){
  contentsEntries.push({kind:'item',title:book.title,subtitle:book.author,start:pages.length});
  const player=cls=>book.audio?episodePlayer(book,audioArticles.indexOf(book),cls):'';
  page(coverMarkup(book,hasText(book)?'':player('poster-player')),'poster-page',book);
  pages[pages.length-1].libraryBook=book;
  pages[pages.length-1].libraryCover=true;
  if(!hasText(book))continue;
  const chunks=splitText(book.text,book);
  chunks.forEach((text,index)=>{
   const last=index===chunks.length-1;
   page(textPageHeading(book,index>0)+'<div class="text-block article-prose">'+prose(text)+'</div>'+(last?articleCredits(book)+player(''):''),'text-page',book,text);
   pages[pages.length-1].libraryBook=book;
  });
 }
}
function readingMarkup(page,{prose,articleCredits,episodePlayer,audioArticles}){
 const book=page.libraryBook,player=book.audio?episodePlayer(book,audioArticles.indexOf(book)):'';
 if(page.libraryCover)return coverMarkup(book,hasText(book)?'':player,true);
 return '<div class="episode-decoration" aria-hidden="true"><span class="episode-motif-base"></span></div><h2>'+esc(book.title)+'</h2><div class="article-prose">'+prose(book.text)+'</div>'+articleCredits(book)+player;
}
root.RevistaLibrary={base,sectionTitle,sectionSubtitle,validId,catalog,normalize,load,books,hasText,indexPlan,coverMarkup,append,readingMarkup};
})(typeof window==='undefined'?globalThis:window);
