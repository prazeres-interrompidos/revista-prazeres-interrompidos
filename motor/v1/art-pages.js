/* Full-page artwork is part of an edition, independently of seasonal decorations. */
(function(root){
'use strict';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function image(value){
 if(typeof value!=='string'||!value.trim())return '';
 if(/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=\s]+$/.test(value))return value;
 try{const url=new URL(value,root.document?.baseURI||'https://prazeres-interrompidos.github.io/revista-prazeres-interrompidos/');return ['https:','http:'].includes(url.protocol)?url.href:'';}catch{return '';}
}
const number=(value,min,max,fallback)=>Number.isFinite(Number(value))?Math.min(max,Math.max(min,Number(value))):fallback;
function imageSettings(value){
 if(!value||typeof value!=='object'||Array.isArray(value))return null;
 return {id:typeof value.id==='string'?value.id:'',title:typeof value.title==='string'?value.title:'',image:image(value.image),page:Math.round(number(value.page,2,100000,3)),fit:value.fit==='cover'?'cover':'contain',size:number(value.size,10,100,100),x:number(value.x,0,100,50),y:number(value.y,0,100,50),background:/^#[a-f0-9]{6}$/i.test(value.background||'')?value.background:'#ffffff'};
}
function normalize(value){const art=imageSettings(value);return art?{...art,mode:value.mode==='group'?'group':'single',second:imageSettings(value.second)}:null;}
function entries(edition){return (Array.isArray(edition?.artPages)?edition.artPages:[]).map(normalize).filter(item=>item?.image&&(item.mode!=='group'||item.second?.image));}
const count=edition=>entries(edition).reduce((total,art)=>total+(art.mode==='group'?2:1),0);
function markup(item,reading=false){
 const art=normalize(item);if(!art?.image)return '';
 const left=(100-art.size)*art.x/100,top=(100-art.size)*art.y/100;
 return '<div class="art-page-canvas'+(reading?' art-page-reading':'')+'" style="background:'+art.background+'"><img class="art-page-image" src="'+esc(art.image)+'" alt="'+esc(art.title||'Página artística')+'" style="width:'+art.size+'%;height:'+art.size+'%;left:'+left+'%;top:'+top+'%;object-fit:'+art.fit+';object-position:'+art.x+'% '+art.y+'%"></div>';
}
function validPages(pages){
 const ranges=new Map();
 pages.forEach((page,index)=>{
  const key=page.article||page.news||(page.artGroup?'art:'+page.artGroup:/(^|\s)editorial-page(\s|$)/.test(page.cls||'')?'editorial':/(^|\s)toc(\s|$)/.test(page.cls||'')?'toc':null);
  if(key){const range=ranges.get(key)||[index,index];range[1]=index;ranges.set(key,range);}
 });
 const possible=[];
 for(let index=1;index<pages.length;index++){
  if((index+1)%2||pages[index-1].lastPageImage||/(^|\s)(section-divider|news-transition)(\s|$)/.test(pages[index-1].cls||''))continue;
  if([...ranges.values()].some(([start,end])=>index>start&&index<=end))continue;
  possible.push(index+1);
 }
 return possible;
}
const choosePage=(requested,possible)=>possible.find(page=>page>=requested)??possible.at(-1);
function insert(edition,pages){
 const original=pages.slice(),ordered=entries(edition).map((art,order)=>({art,order})).sort((a,b)=>a.art.page-b.art.page||a.order-b.order);
 let previous=0;
 for(const {art,order}of ordered){
  const sheet=value=>({cls:'poster-page art-page',content:markup(value),artPage:value,article:null,text:null});
  if(art.mode==='group'){
   const possible=validPages(pages),following=possible.filter(page=>page-1>previous),target=choosePage(art.page,following.length?following:possible);
   if(target===undefined)continue;
   const index=target-1,key=art.id||'group-'+order;
   pages.splice(index,0,{...sheet(art),artGroup:key,artSide:'left'},{...sheet(art.second),artGroup:key,artSide:'right'});previous=index+1;
  }else{
   const index=Math.min(pages.length-1,Math.max(1,previous+1,art.page-1));
   pages.splice(index,0,sheet(art));previous=index;
  }
 }
 return new Map(original.map((page,index)=>[index,pages.indexOf(page)]));
}
function layouts(edition,pages){
 return (edition.artPages||[]).flatMap((raw,index)=>{
  const art=normalize(raw);if(art?.mode!=='group')return [];
  const copy=pages.slice();insert({...edition,artPages:edition.artPages.filter((_,i)=>i!==index)},copy);
  const numbers=validPages(copy).filter(page=>{
   const candidate=pages.slice();insert({...edition,artPages:edition.artPages.map((item,i)=>i===index?{...item,page}:item)},candidate);
   return candidate.findIndex(sheet=>sheet.artGroup===(art.id||'group-'+index)&&sheet.artSide==='left')+1===page;
  });return [{id:art.id,numbers,page:choosePage(art.page,numbers)}];
 });
}
function pair(edition,index,partnerIndex){
 const art=edition.artPages[index],partner=edition.artPages[partnerIndex];
 if(!art||!partner||index===partnerIndex||partner.mode==='group')return false;
 art.mode='group';art.second={...partner};delete art.second.mode;delete art.second.second;
 edition.artPages.splice(partnerIndex,1);return true;
}
function separate(edition,index){
 const art=edition.artPages[index];if(!art)return;
 art.mode='single';if(art.second?.image)edition.artPages.splice(index+1,0,{...art.second,mode:'single',page:normalize(art).page+1});delete art.second;
}
root.RevistaArtPages={image,normalize,entries,count,markup,insert,validPages,choosePage,layouts,pair,separate};
})(typeof window==='undefined'?globalThis:window);
