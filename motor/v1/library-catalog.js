/* Biblioteca Universal is the sole source of links for catalogue books. */
(function(root){
'use strict';
const base='https://prazeres-interrompidos.github.io/biblioteca-universal-prazeres-interrompidos/classicos/';
const source=base+'catalogo.json';
const validId=id=>typeof id==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id);
const pageURL=id=>validId(id)?base+'livros/'+id+'/':'';
const imageKeys=['cover','bookCover'];
function audioURL(value){
 try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}
}
function normalize(data){
 if(!Array.isArray(data))throw new Error('Catálogo inválido.');
 const books=new Map();
 for(const b of data){
  if(!b||!validId(b.id)||typeof b.title!=='string'||!b.title.trim()||books.has(b.id))continue;
  books.set(b.id,{id:b.id,title:b.title,author:typeof b.author==='string'?b.author:'',audio:audioURL(b.podcastEpisode?.audioUrl),cover:base+'books/'+b.id+'/cover.jpg'});
 }
 if(data.length&&!books.size)throw new Error('Catálogo inválido.');
 return [...books.values()].sort((a,b)=>a.title.localeCompare(b.title,'pt')||a.author.localeCompare(b.author,'pt'));
}
async function load(fetcher=fetch){
 const response=await fetcher(source,{cache:'no-cache',credentials:'omit'});
 if(!response.ok)throw new Error('Não foi possível carregar o catálogo.');
 return normalize(await response.json());
}
function imageMode(entry,key,book){
 const mode=entry.libraryImageModes?.[key];
 if(['catalogue','manual','off'].includes(mode))return mode;
 return entry[key]&&entry[key]!==book?.cover?'manual':'catalogue';
}
function setImage(entry,key,mode,value=''){
 if(!imageKeys.includes(key)||!['catalogue','manual','off'].includes(mode))return;
 (entry.libraryImageModes??={})[key]=mode;
 if(entry[key]!==value&&key==='bookCover'){
  delete entry.automaticArtwork;
  delete entry.previousArtworkBackground;
  delete entry.bookArtwork;
  delete entry.bookArtworkRegion;
 }
 entry[key]=value;
}
function select(entry,next,previous){
 if(!next)return;
 if(!entry.title||entry.title===previous?.title)entry.title=next.title;
 if(!entry.author||entry.author===previous?.author)entry.author=next.author;
 if(next.cover)for(const key of imageKeys)if(imageMode(entry,key,previous||next)==='catalogue')setImage(entry,key,'catalogue',next.cover);
 entry.libraryBookId=next.id;
 entry.audio=next.audio;
}
function completeMissingImages(entry,book){
 if(!book?.cover||entry.libraryBookId!==book.id)return false;
 let changed=false;
 for(const key of imageKeys)if(!entry[key]&&imageMode(entry,key,book)==='catalogue'){
  setImage(entry,key,'catalogue',book.cover);
  changed=true;
 }
 return changed;
}
// Prefer the catalogue ID. Older magazine entries may only have title and author.
function bookKey(title,author){
 const clean=value=>typeof value==='string'?value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim():'';
 const t=clean(title),a=clean(author);
 return t&&a?t+'|'+a:'';
}
function usedBooks(editions,except){
 const ids=new Set(),keys=new Set();
 for(const edition of editions){
  if(!Array.isArray(edition?.libraryBooks))continue;
  for(const entry of edition.libraryBooks){
   if(!entry||entry===except)continue;
   if(validId(entry.libraryBookId))ids.add(entry.libraryBookId);
   else {
    const key=bookKey(entry.title,entry.author);
    if(key)keys.add(key);
   }
  }
 }
 return book=>ids.has(book.id)||keys.has(bookKey(book.title,book.author));
}
const api={pageURL,load,normalize,select,setImage,imageMode,completeMissingImages,usedBooks};
if(typeof module==='object'&&module.exports)module.exports=api;else root.RevistaLibraryCatalog=api;
})(globalThis);
