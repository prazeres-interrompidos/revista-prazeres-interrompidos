/* Generate link previews from the published catalogue, without changing publication. */
'use strict';
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const BASE='https://prazeres-interrompidos.github.io/revista-prazeres-interrompidos/';
const validId=id=>typeof id==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(id);
function escapeHTML(value){return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
function published(entries){return entries.filter(e=>validId(e?.id)&&(e.released===true||e.coverReleased===true)&&typeof e.cover==='string'&&e.cover.trim()).sort((a,b)=>a.id.localeCompare(b.id));}
function readerURL(id){if(!validId(id))throw Error('Identificador de edição inválido.');return BASE+'leitor.html#'+new URLSearchParams({edicao:id,pagina:'1'});}
function renderHTML(edition,image){
 if(!validId(edition.id))throw Error('Identificador de edição inválido.');
 const url=BASE+'partilhas/'+edition.id+'.html',label=String(edition.month||edition.id);
 const title='Revista do Podcast — '+label.charAt(0).toLocaleUpperCase('pt-PT')+label.slice(1)+' · N.º '+edition.number;
 const description='Prazeres Interrompidos — Revista do Podcast. Livros, autores e vozes. Abre esta edição pela capa.';
 const imageURL=BASE+image.path+'?v='+image.hash,destination=readerURL(edition.id);
 return '<!doctype html>\n<html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n'+
 '<meta name="robots" content="noindex,follow"><title>'+escapeHTML(title)+'</title>\n'+
 '<link rel="canonical" href="'+url+'"><meta name="description" content="'+escapeHTML(description)+'">\n'+
 '<meta property="og:type" content="article"><meta property="og:locale" content="pt_PT"><meta property="og:site_name" content="Prazeres Interrompidos">\n'+
 '<meta property="og:url" content="'+url+'"><meta property="og:title" content="'+escapeHTML(title)+'"><meta property="og:description" content="'+escapeHTML(description)+'">\n'+
 '<meta property="og:image" content="'+imageURL+'"><meta property="og:image:secure_url" content="'+imageURL+'"><meta property="og:image:type" content="image/jpeg">\n'+
 '<meta property="og:image:width" content="'+image.width+'"><meta property="og:image:height" content="'+image.height+'"><meta property="og:image:alt" content="Capa da revista — '+escapeHTML(label)+'">\n'+
 '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+escapeHTML(title)+'"><meta name="twitter:description" content="'+escapeHTML(description)+'"><meta name="twitter:image" content="'+imageURL+'">\n'+
 '<style>body{margin:0;padding:24px;text-align:center;background:#e9e6df;color:#292522;font:16px/1.5 Arial,sans-serif}img{max-width:90vw;max-height:70vh}a{color:inherit}</style></head>\n'+
 '<body><main><h1>'+escapeHTML(title)+'</h1><a href="'+escapeHTML(destination)+'"><img src="'+imageURL+'" alt="Capa da revista — '+escapeHTML(label)+'"><p>Ler esta edição</p></a></main>\n'+
 '<script>location.replace('+JSON.stringify(destination)+');</script></body></html>\n';
}
async function imageBytes(root,source){
 if(/^data:image\/(?:png|jpeg|webp);base64,/i.test(source))return Buffer.from(source.slice(source.indexOf(',')+1),'base64');
 const url=new URL(source,BASE);
 if(url.origin!==new URL(BASE).origin||!url.pathname.startsWith(new URL(BASE).pathname))throw Error('A capa deve estar publicada no repositório da revista.');
 const resolved=path.resolve(root,decodeURIComponent(url.pathname.slice(new URL(BASE).pathname.length)));
 if(!resolved.startsWith(path.resolve(root)+path.sep))throw Error('Caminho da capa inválido.');
 const bytes=await fs.readFile(resolved);
 if(bytes.subarray(0,300).toString('utf8').trimStart().startsWith('<')){
  const embedded=bytes.toString('utf8').match(/(?:href|xlink:href)=["']data:image\/(?:png|jpeg|webp);base64,([^"']+)["']/i);
  if(embedded)return Buffer.from(embedded[1],'base64');
 }
 return bytes;
}
async function build(root=process.cwd(),sharp){
 sharp=sharp||require(process.env.PI_SHARE_SHARP||'sharp');
 const catalog=JSON.parse(await fs.readFile(path.join(root,'catalog.json'),'utf8'));
 if(catalog.version!==1||!Array.isArray(catalog.editions))throw Error('Catálogo inválido.');
 const folder=path.join(root,'partilhas'),covers=path.join(folder,'capas');
 await fs.mkdir(covers,{recursive:true});
 let previous={editions:{}};
 try{previous=JSON.parse(await fs.readFile(path.join(folder,'index.json'),'utf8'));}catch{}
 const manifest={version:1,editions:{}};
 for(const edition of published(catalog.editions)){
  const source=await imageBytes(root,edition.cover);
  const bytes=await sharp(source,{limitInputPixels:40000000}).rotate().resize({width:900,height:1350,fit:'inside',withoutEnlargement:true}).flatten({background:'#e9e6df'}).jpeg({quality:82,mozjpeg:true}).toBuffer();
  const meta=await sharp(bytes).metadata();
  if(meta.width<200||meta.height<200)throw Error('Capa demasiado pequena: '+edition.id);
  const image={path:'partilhas/capas/'+edition.id+'.jpg',hash:crypto.createHash('sha256').update(bytes).digest('hex').slice(0,16),width:meta.width,height:meta.height};
  await fs.writeFile(path.join(covers,edition.id+'.jpg'),bytes);
  await fs.writeFile(path.join(folder,edition.id+'.html'),renderHTML(edition,image));
  manifest.editions[edition.id]={url:'partilhas/'+edition.id+'.html',image:image.path,imageVersion:image.hash,coverSource:edition.cover,width:image.width,height:image.height};
  console.log(edition.id+': capa '+Math.ceil(bytes.length/1024)+' KiB; ligação com capa e edição próprias.');
 }
 for(const id of Object.keys(previous.editions||{}))if(validId(id)&&!manifest.editions[id]){
  await fs.rm(path.join(folder,id+'.html'),{force:true});
  await fs.rm(path.join(covers,id+'.jpg'),{force:true});
 }
 await fs.writeFile(path.join(folder,'index.json'),JSON.stringify(manifest,null,2)+'\n');
 return manifest;
}
module.exports={BASE,validId,published,readerURL,renderHTML,build};
if(require.main===module)build().catch(error=>{console.error(error.message);process.exitCode=1;});
