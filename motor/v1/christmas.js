/* Decorations belong to an edition, never to the date on the reader's clock. */
(function(root){
'use strict';
const version=2;
const backgrounds=[['none','Sem fundo'],['book-tree','Árvore de livros'],['book-silhouette','Árvore de livros em silhueta'],['stars','Estrelas'],['pine','Ramos de pinheiro'],['lights','Luzes de Natal']];
const symbols=[['none','Sem símbolo'],['book-star','Livro com estrela'],['holly','Azevinho'],['star','Estrela de Natal'],['book-tree','Árvore de livros'],['ornament','Bola com livro'],['bell','Sino']];
const palettes={original:['#315346','#a04443','#bd944f','#f0dfb8'],gold:['#ae8136','#c49b58','#9c7027','#f4e4c4'],green:['#315346','#557761','#8c9b64','#e1e9d8'],white:['#ffffff','#ffffff','#ffffff','#e5e9e7']};
const assetKey=value=>typeof value==='string'&&/^[a-z0-9][a-z0-9_-]{0,80}$/.test(value);
function asset(value){
 if(!value||typeof value!=='object'||!assetKey(value.id)||typeof value.image!=='string'||value.image.length>1600000)return null;
 const image=value.image;
 if(!/^data:image\/(?:svg\+xml|png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(image)&&!/^https:\/\/prazeres-interrompidos\.github\.io\/revista-prazeres-interrompidos\/reviews\/assets\/[a-f0-9]{64}\.(?:png|jpg|webp)$/.test(image))return null;
 return {id:value.id,label:String(value.label||'Enfeite carregado').slice(0,100),image,origin:value.origin==='catalog'?'catalog':'upload',source:typeof value.source==='string'&&/^https:\/\//.test(value.source)?value.source.slice(0,400):'',license:String(value.license||'').slice(0,80)};
}
function assets(value){
 if(!value||typeof value!=='object'||Array.isArray(value))return {};
 const result={};for(const [id,item] of Object.entries(value).slice(0,100)){const valid=asset(item);if(valid&&valid.id===id)result[id]=valid;}return result;
}
function eligible(edition){
 const match=String(edition?.id||'').match(/^\d{4}-(0[1-9]|1[0-2])$/);
 if(match)return match[1]==='12';
 return /\bdezembro(?:\s+de)?\s+\d{4}\b/i.test(String(edition?.month||''));
}
const choice=(value,options,fallback)=>options.includes(value)?value:fallback;
function number(value,min,max,fallback){const n=typeof value==='number'?value:Number(value);return value===null||value===''||!Number.isFinite(n)?fallback:Math.max(min,Math.min(max,n));}
function pageNumbers(value){
 if(Array.isArray(value))return [...new Set(value.filter(n=>Number.isSafeInteger(n)&&n>0&&n<=10000))].sort((a,b)=>a-b);
 if(typeof value!=='string')return [];
 const pages=new Set();
 for(const token of value.trim().split(/[,;\s]+/).filter(Boolean)){
  const match=token.match(/^(\d+)(?:-(\d+))?$/);
  if(!match)throw Error('Use números ou intervalos, por exemplo: 2, 4-6.');
  const first=Number(match[1]),last=Number(match[2]||match[1]);
  if(first<1||last<first||last>10000)throw Error('Use páginas entre 1 e 10000 e intervalos por ordem crescente.');
  for(let n=first;n<=last;n++)pages.add(n);
 }
 return [...pages].sort((a,b)=>a-b);
}
function normalize(saved){
 const s=saved&&typeof saved==='object'&&!Array.isArray(saved)?saved:{};
 const pages=value=>{try{return pageNumbers(value)}catch{return []}};
 const stored=assets(s.assets),keys=Object.keys(stored).map(id=>'asset:'+id);
 return {version,enabled:s.enabled===true,assets:stored,background:choice(s.background,[...backgrounds.map(x=>x[0]),...keys],s.version===1?'book-tree':'none'),backgroundScope:choice(s.backgroundScope,['opening','all','custom'],'opening'),backgroundPages:pages(s.backgroundPages),backgroundPosition:choice(s.backgroundPosition,['center','bottom'],'center'),backgroundSize:number(s.backgroundSize,40,120,90),backgroundOpacity:number(s.backgroundOpacity,0,45,14),symbol:choice(s.symbol,[...symbols.map(x=>x[0]),...keys],s.version===1?'book-star':'none'),symbolScope:choice(s.symbolScope,['all','custom'],'all'),symbolPages:pages(s.symbolPages),symbolSize:number(s.symbolSize,18,64,28),symbolOpacity:number(s.symbolOpacity,0,100,85),symbolPosition:choice(s.symbolPosition,['top-right','top-left','bottom-right','bottom-left'],'top-right'),color:choice(s.color,Object.keys(palettes),'original'),excludedPages:pages(s.excludedPages)};
}
function resetPrevious(edition){
 if(!eligible(edition)||edition.released===true||!edition.christmas||edition.christmas.version===version)return false;
 edition.christmas=normalize();
 return true;
}
const star=(x,y,r,color)=>'<path d="M0 -10 2.8 -3 10 0 2.8 3 0 10 -2.8 3 -10 0 -2.8 -3Z" transform="translate('+x+' '+y+') scale('+r/10+')" fill="'+color+'"/>';
function bookTree(p,silhouette=false){
 const books=[[-38,26,76,-4,0],[-46,36,92,3,1],[-59,48,118,-3,0],[-68,61,136,3,2],[-82,75,164,-2,1],[-95,90,190,2,0],[-107,107,214,-2,1],[-119,126,238,2,0]];
 return '<g transform="translate(160 52)">'+star(0,0,17,p[2])+books.map(([x,y,w,rotation,c],i)=>'<g transform="rotate('+rotation+' 0 '+y+')"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+(10+i)+'" rx="3" fill="'+p[silhouette?0:c]+'"/>'+(silhouette?'':'<path d="M'+(x+10)+' '+(y+4)+'H'+(x+w-5)+'v'+(4+i)+'H'+(x+10)+'Z" fill="'+p[3]+'"/><path d="M'+(x+6)+' '+(y+2)+'v'+(6+i)+'" stroke="'+p[2]+'" stroke-width="1.5"/>')+'</g>').join('')+'<path d="M-22 150H22V172H-22Z" fill="'+p[0]+'"/>'+(silhouette?'':'<path d="M-30 47Q55 61-53 88T70 122" fill="none" stroke="'+p[2]+'" stroke-width="2" stroke-dasharray="2 7"/>')+'</g>';
}
function drawing(kind,color='original',stored={}){
 if(typeof kind==='string'&&kind.startsWith('asset:')){
  const image=asset(stored[kind.slice(6)]);if(!image)return '';
  return '<img class="christmas-asset christmas-color-'+choice(color,Object.keys(palettes),'original')+'" src="'+image.image+'" alt="" decoding="sync">';
 }
 const p=palettes[choice(color,Object.keys(palettes),'original')];
 let body='',view='0 0 64 64';
 if(kind==='book-tree'||kind==='book-silhouette'){view='0 0 320 240';body=bookTree(p,kind==='book-silhouette');}
 if(kind==='book-star')body='<path d="M7 28Q20 23 32 31Q44 23 57 28V54Q43 48 32 56Q20 48 7 54Z" fill="none" stroke="'+p[2]+'" stroke-width="2.5" stroke-linejoin="round"/><path d="M32 31V56M13 34Q22 32 27 36M13 41Q22 39 27 43M37 36Q44 32 51 34M37 43Q44 39 51 41" fill="none" stroke="'+p[2]+'" stroke-width="1.5"/>'+star(32,13,10,p[2]);
 if(kind==='star')body=star(32,32,27,p[2])+'<path d="M12 12 17 17M47 47 52 52M12 52 17 47M47 17 52 12" stroke="'+p[2]+'" stroke-width="1.5"/>';
 if(kind==='holly')body='<path d="M31 34Q12 37 7 12L15 15 16 6 24 13 29 9 29 20 36 22Z M34 35Q37 13 58 16L53 23 61 28 51 32 55 39 44 38 41 45Z" fill="'+p[0]+'"/><path d="M15 17 31 34M51 23 34 35" fill="none" stroke="'+p[2]+'" stroke-width="1.2"/><g fill="'+p[1]+'"><circle cx="28" cy="42" r="6"/><circle cx="40" cy="43" r="6"/><circle cx="34" cy="52" r="6"/></g>';
 if(kind==='ornament')body='<path d="M32 0V10M25 14V9H39V14" fill="none" stroke="'+p[2]+'" stroke-width="2"/><circle cx="32" cy="37" r="22" fill="none" stroke="'+p[2]+'" stroke-width="2"/><path d="M18 29Q25 26 32 31Q39 26 46 29V44Q39 41 32 46Q25 41 18 44ZM32 31V46" fill="none" stroke="'+p[0]+'" stroke-width="2"/>';
 if(kind==='bell')body='<path d="M29 12V8Q32 3 35 8V12M15 47Q21 39 21 25Q21 12 32 12Q43 12 43 25Q43 39 49 47Z" fill="none" stroke="'+p[2]+'" stroke-width="2.5" stroke-linejoin="round"/><path d="M27 51Q32 59 37 51M22 21Q24 16 28 16" fill="none" stroke="'+p[2]+'" stroke-width="2"/><path d="M32 12Q13 1 17 14Q23 19 32 12Q51 1 47 14Q41 19 32 12" fill="none" stroke="'+p[1]+'" stroke-width="2"/>';
 if(kind==='stars'){view='0 0 320 440';body=[[45,55,14],[244,37,8],[171,113,18],[74,220,10],[267,264,16],[133,348,12],[277,397,8],[40,402,8]].map(([x,y,r])=>star(x,y,r,p[2])).join('');}
 if(kind==='pine'){
  view='0 0 320 440';
  const branch='<path d="M0 0Q35 40 95 70" fill="none" stroke="'+p[2]+'" stroke-width="2"/>'+Array.from({length:9},(_,i)=>{const x=8+i*9,y=8+i*6;return '<path d="M'+x+' '+y+'l-3 -19m3 19 19 -5m-10 10-6 -19m6 19 19 -4" stroke="'+p[0]+'" stroke-width="2" fill="none"/>'}).join('');
  body='<g transform="translate(0 10)">'+branch+'</g><g transform="translate(320 430) rotate(180)">'+branch+'</g>';
 }
 if(kind==='lights'){
  view='0 0 320 440';body='<path d="M0 24Q160 120 320 24M0 382Q160 478 320 382" fill="none" stroke="'+p[0]+'" stroke-width="1.8"/>';
  for(const base of [24,382])for(let i=1;i<10;i++){const x=i*32,y=base+48*(1-((x-160)/160)**2);body+='<path d="M'+x+' '+y+'v8" stroke="'+p[0]+'"/><ellipse cx="'+x+'" cy="'+(y+13)+'" rx="4" ry="6" fill="'+p[i%3]+'"/>';}
 }
 return body?'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'" aria-hidden="true" focusable="false">'+body+'</svg>':'';
}
function interior(page,index,total){return index>0&&index<total-1&&!String(page.cls||'').split(/\s+/).some(c=>['uploaded-cover','uploaded-back-cover','generated-back-cover','last-page-image','art-page'].includes(c));}
function markup(edition,page,index,total){
 const s=normalize(edition?.christmas),n=index+1;
 if(!eligible(edition)||!s.enabled||!interior(page,index,total)||s.excludedPages.includes(n))return '';
 let html='';
 const background=s.background!=='none'&&(s.backgroundScope==='all'||s.backgroundScope==='opening'&&index===1||s.backgroundScope==='custom'&&s.backgroundPages.includes(n));
 const symbol=s.symbol!=='none'&&(s.symbolScope==='all'||s.symbolPages.includes(n));
 if(background)html+='<span class="christmas-background christmas-background-'+s.backgroundPosition+'" aria-hidden="true" style="--christmas-background-size:'+s.backgroundSize+'%;opacity:'+s.backgroundOpacity/100+'">'+drawing(s.background,s.color,s.assets)+'</span>';
 if(symbol)html+='<span class="christmas-symbol christmas-symbol-'+s.symbolPosition+'" aria-hidden="true" style="width:'+s.symbolSize+'px;height:'+s.symbolSize+'px;opacity:'+s.symbolOpacity/100+'">'+drawing(s.symbol,s.color,s.assets)+'</span>';
 return html;
}
function apply(edition,pages){
 pages.forEach((page,index)=>{const decoration=markup(edition,page,index,pages.length);if(!decoration)return;page.themeClass=[page.themeClass,'christmas-page'].filter(Boolean).join(' ');page.content+=decoration;});
}
function reading(container,edition,page,index,total){
 container.querySelectorAll('.christmas-background,.christmas-symbol').forEach(node=>node.remove());
 const decoration=markup(edition,page,index,total);
 container.classList.toggle('christmas-reading',!!decoration);
 if(decoration)container.insertAdjacentHTML('beforeend',decoration);
}
root.RevistaChristmas={version,eligible,normalize,pageNumbers,backgrounds,symbols,drawing,markup,apply,reading,asset,resetPrevious};
})(typeof window==='undefined'?globalThis:window);
