/* One visual-edition source, shared by the editor and readers.
   Remote script is parsed as text, never executed. */
(function(root){
'use strict';
const base='https://prazeres-interrompidos.github.io/podcast-prazeres-interrompidos/';
const validEpisode=id=>/^episodio-[a-f0-9]{20}$/.test(id||'');
const validSpotify=id=>/^[A-Za-z0-9]{22}$/.test(id||'');
const supported=edition=>/^\d{4}-\d{2}$/.test(edition?.id||'')&&edition.id>='2026-12';
function parseIndex(script){
 const allow=/\bconst visualEditions\s*=\s*new Set\(\[([\d,\s]*)\]\);/.exec(script);
 const payload=/window\.PI\.spotifyIds\s*=\s*(\{[^{}]*\})\s*;/.exec(script);
 if(!allow||!payload)throw Error('Catálogo de edição visual inválido.');
 const numbers=new Set(allow[1].split(',').map(s=>s.trim()).filter(Boolean).map(Number));
 const ids=JSON.parse(payload[1]);
 return {numbers,ids};
}
function enrich(entries,index,{now=new Date()}={}){
 return entries.map(entry=>{
  const number=Number(/^epis[óo]dio\s+(\d+)\b/i.exec(entry.title||'')?.[1]);
  const date=new Date(entry.dateISO);
  const spotifyId=index.ids[entry.id];
  const episodeVideo=validEpisode(entry.id)&&entry.confirmedPublished===true&&Number.isFinite(date.getTime())&&date<=now&&index.numbers.has(number)&&validSpotify(spotifyId)?{episodeId:entry.id,spotifyId}:null;
  return {...entry,episodeVideo};
 });
}
async function load(entries,request=root.fetch){
 try{
  const response=await request(base+'assets/video.js',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error('Catálogo de edição visual indisponível.');
  return enrich(entries,parseIndex(await response.text()));
 }catch{return entries;}
}
function match(article){
 const v=article?.episodeVideo;
 return v&&validEpisode(v.episodeId)&&v.episodeId===article.audioEpisodeId&&validSpotify(v.spotifyId)&&article.audioManual!==true&&!!article.audio?v:null;
}
function sync(article,entry){
 // Undefined means catalogue unavailable: preserve known valid associations.
 const before=JSON.stringify(article.episodeVideo);
 if(entry?.episodeVideo&&entry.episodeVideo.episodeId===article.audioEpisodeId&&validSpotify(entry.episodeVideo.spotifyId))article.episodeVideo={...entry.episodeVideo};
 else if(!match(article)||entry?.episodeVideo===null)delete article.episodeVideo;
 return before!==JSON.stringify(article.episodeVideo);
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=id=>'https://open.spotify.com/episode/'+id;
const embed=id=>'https://open.spotify.com/embed/episode/'+id+'/video?utm_source=generator';
function image(value){
 const s=String(value||'');
 if(/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=\s]+$/.test(s))return s;
 try{const u=new URL(s,root.location.href);return s&&['http:','https:'].includes(u.protocol)?u.href:''}catch{return '';}
}
function playerMarkup(article){
 const v=match(article);if(!v)return '';
 const cover=image(article.bookCover||article.cover),title=esc(article.title);
 return '<div class="episode-video-shell" data-spotify="'+v.spotifyId+'"><div class="episode-video-stage"><button type="button" class="episode-video-poster" aria-label="Ver vídeo de '+title+'">'+(cover?'<img src="'+esc(cover)+'" alt="">':'')+'<span class="episode-video-play" aria-hidden="true">▶</span></button></div></div>';
}
function markup(article){
 if(!match(article))return '';
 return '<div class="eyebrow">EPISÓDIOS DO PODCAST · EDIÇÃO VISUAL</div><h2>'+esc(article.title)+'</h2><p class="trailer-book-meta">'+[article.author,article.publisher].filter(Boolean).map(esc).join(' · ')+'</p>'+playerMarkup(article)+'<p class="note">Voz de '+esc(article.voice||'')+'</p>';
}
function inlineMarkup(article){return '<div class="episode-video-inline">'+playerMarkup(article)+'</div>'}
function fitsInline(page,article){
 if(!page||page.article!==article||!page.cls?.includes('text-page')||!match(article)||!root.document)return false;
 const host=root.document.createElement('div');
 host.className='page '+page.cls;
 host.style.cssText='position:absolute;left:-10000px;top:0;visibility:hidden;width:460px';
 host.innerHTML='<div class="page-inner">'+page.content+inlineMarkup(article)+'<div class="folio"><span>PRAZERES INTERROMPIDOS</span><span>00</span></div></div>';
 root.document.body.append(host);
 try{
  const inner=host.firstElementChild,video=host.querySelector('.episode-video-inline'),folio=host.querySelector('.folio');
  if(!video||!folio)return false;
  const bottom=folio.offsetTop+folio.offsetHeight;
  const limit=inner.clientHeight-parseFloat(root.getComputedStyle(inner).paddingBottom);
  // Real layout, not a word-count guess. Leave clearance above the page number.
  return bottom<=limit+1&&video.offsetTop+video.offsetHeight+6<=folio.offsetTop;
 }finally{host.remove();}
}
function appendInline(page,article){
 if(!fitsInline(page,article))return false;
 page.content+=inlineMarkup(article);page.episodeVideoInline=article;return true;
}

function reflowClosing(chunks,article,makeContent,paginate){
 if(!chunks.length||!String(chunks.at(-1)||'').trim())return chunks;
 const last=chunks.at(-1),firstIndex=chunks.length-1;
 const test=(text,index)=>fitsInline({cls:'text-page',article,content:makeContent(text,index)},article);
 if(test(last,firstIndex))return chunks;
 // Reflow only the closing text, never change the article itself. Use the
 // existing formatting-aware paginator and at most one extra page.
 const parts=paginate(last,text=>test(text,firstIndex+1),()=>{});
 if(parts.length!==2||!parts.every(part=>String(part).trim())||!test(parts[1],firstIndex+1))return chunks;
 return [...chunks.slice(0,-1),...parts];
}

let active=null;
function stop(){
 if(!active)return;
 const {stage,poster,frame}=active;active=null;frame.remove();if(stage.isConnected)stage.append(poster);
}
function keepVisible(page){
 if(!active)return;const sheet=active.stage.closest('[data-sheet-index]');
 if(sheet&&![page,page+1].includes(Number(sheet.dataset.sheetIndex)))stop();
}
function preparePDF(doc){
 for(const shell of doc.querySelectorAll('.episode-video-shell')){
  const btn=shell.querySelector('.episode-video-poster');
  if(btn&&validSpotify(shell.dataset.spotify)){
   const a=doc.createElement('a');a.className=btn.className;a.href=url(shell.dataset.spotify);a.dataset.pdfVideo='true';a.innerHTML=btn.innerHTML;btn.replaceWith(a);
  }
  shell.querySelector('iframe')?.remove();
 }
}
if(root.document){
 const document=root.document;
 const protectedShells=new WeakSet();
 function protect(){document.querySelectorAll('.episode-video-shell').forEach(shell=>{if(protectedShells.has(shell))return;protectedShells.add(shell);for(const type of ['pointerdown','pointerup','pointermove','mousedown','mouseup','mousemove','touchstart','touchmove','touchend','keydown','click'])shell.addEventListener(type,e=>e.stopPropagation());shell.addEventListener('click',e=>{
  const poster=e.target.closest('.episode-video-poster');if(!poster||!validSpotify(shell.dataset.spotify))return;
  e.preventDefault();stop();root.RevistaAudio?.pause?.();root.RevistaTrailers?.stop();root.RevistaGIFs?.stop();
  const stage=poster.parentNode,frame=document.createElement('iframe');frame.title=poster.getAttribute('aria-label');frame.src=embed(shell.dataset.spotify);frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;stage.replaceChildren(frame);active={stage,poster,frame};
 });});}
 new MutationObserver(protect).observe(document.documentElement,{childList:true,subtree:true});protect();
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 document.addEventListener('pi-audio-play',stop);document.addEventListener('play',e=>{if(e.target.matches?.('video'))stop();},true);
}
root.RevistaEpisodeVideo={parseIndex,enrich,load,match,sync,supported,markup,inlineMarkup,appendInline,reflowClosing,stop,keepVisible,preparePDF};
})(typeof window==='undefined'?globalThis:window);
