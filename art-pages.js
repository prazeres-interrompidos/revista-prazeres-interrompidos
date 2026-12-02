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
function normalize(value){
 if(!value||typeof value!=='object'||Array.isArray(value))return null;
 return {id:typeof value.id==='string'?value.id:'',title:typeof value.title==='string'?value.title:'',image:image(value.image),page:Math.round(number(value.page,2,100000,3)),fit:value.fit==='cover'?'cover':'contain',size:number(value.size,10,100,100),x:number(value.x,0,100,50),y:number(value.y,0,100,50),background:/^#[a-f0-9]{6}$/i.test(value.background||'')?value.background:'#ffffff'};
}
function entries(edition){return (Array.isArray(edition?.artPages)?edition.artPages:[]).map(normalize).filter(item=>item?.image);}
function markup(item,reading=false){
 const art=normalize(item);if(!art?.image)return '';
 const left=(100-art.size)*art.x/100,top=(100-art.size)*art.y/100;
 return '<div class="art-page-canvas'+(reading?' art-page-reading':'')+'" style="background:'+art.background+'"><img class="art-page-image" src="'+esc(art.image)+'" alt="'+esc(art.title||'Página artística')+'" style="width:'+art.size+'%;height:'+art.size+'%;left:'+left+'%;top:'+top+'%;object-fit:'+art.fit+';object-position:'+art.x+'% '+art.y+'%"></div>';
}
function insert(edition,pages){
 const original=pages.slice(),ordered=entries(edition).map((art,order)=>({art,order})).sort((a,b)=>a.art.page-b.art.page||a.order-b.order);
 let previous=0;
 for(const {art}of ordered){
  const index=Math.min(pages.length-1,Math.max(1,previous+1,art.page-1));
  pages.splice(index,0,{cls:'poster-page art-page',content:markup(art),artPage:art,article:null,text:null});previous=index;
 }
 return new Map(original.map((page,index)=>[index,pages.indexOf(page)]));
}
root.RevistaArtPages={image,normalize,entries,markup,insert};
})(typeof window==='undefined'?globalThis:window);
