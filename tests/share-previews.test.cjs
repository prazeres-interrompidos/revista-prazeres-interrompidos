const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const p=require('../automation/generate-share-pages.cjs');
const image={path:'partilhas/capas/2026-10.jpg',hash:'abc123',width:600,height:900};
test('cada edição tem URL e capa próprias, legíveis sem JavaScript',()=>{
 const html=p.renderHTML({id:'2026-10',month:'outubro 2026',number:'00'},image);
 assert(html.includes('property="og:url" content="'+p.BASE+'partilhas/2026-10.html"'));
 assert(html.includes('property="og:image" content="'+p.BASE+'partilhas/capas/2026-10.jpg?v=abc123"'));
 assert(html.includes('property="og:image:type" content="image/jpeg"'));
 assert(html.includes('leitor.html#edicao=2026-10&pagina=1'));
 assert(!html.includes('http-equiv="refresh"'));
 const november=p.renderHTML({id:'2026-11',month:'novembro 2026',number:'01'},{...image,path:'partilhas/capas/2026-11.jpg'});
 assert(november.includes('partilhas/2026-11.html'));assert(!november.includes('edicao=2026-10'));
});
test('metadados são escapados e identificadores inválidos são recusados',()=>{
 const html=p.renderHTML({id:'2026-10',month:'outubro "<script>alert(1)</script>',number:'00'},image);
 assert(!html.includes('"<script>alert(1)</script>'));assert(html.includes('&lt;script&gt;'));
 assert.throws(()=>p.readerURL('../drafts'));assert.throws(()=>p.readerURL('2026-13'));
});
test('rascunhos e edições retiradas não ganham uma página de partilha',()=>{
 const entries=[{id:'2026-10',released:true,cover:'cover.png'},{id:'2026-11',coverReleased:true,cover:'cover.png'},{id:'2026-12',released:false,cover:'cover.png'}];
 assert.deepEqual(p.published(entries).map(e=>e.id),['2026-10','2026-11']);
});
test('uma edição futura gera página e imagem; retirar o lançamento limpa só os seus ficheiros',async()=>{
 const sharp=require(process.env.PI_SHARE_SHARP||'sharp'),temp=await fs.mkdtemp(path.join(os.tmpdir(),'pi-share-'));
 try{
  await fs.writeFile(path.join(temp,'cover.png'),await sharp({create:{width:600,height:900,channels:3,background:'#d9b39d'}}).png().toBuffer());
  const entry={id:'2031-02',month:'fevereiro 2031',number:'52',released:true,cover:'cover.png'};
  await fs.writeFile(path.join(temp,'catalog.json'),JSON.stringify({version:1,editions:[entry]}));
  const first=await p.build(temp,sharp);assert(first.editions['2031-02']);
  const html=await fs.readFile(path.join(temp,'partilhas','2031-02.html'),'utf8');assert(html.includes('edicao=2031-02&pagina=1'));
  const picture=await sharp(path.join(temp,'partilhas','capas','2031-02.jpg')).metadata();assert.equal(picture.format,'jpeg');
  const snapshot=await fs.readFile(path.join(temp,'partilhas','index.json'),'utf8');
  await p.build(temp,sharp);assert.equal(await fs.readFile(path.join(temp,'partilhas','index.json'),'utf8'),snapshot);
  await fs.writeFile(path.join(temp,'partilhas','manual.txt'),'preservar');
  await fs.writeFile(path.join(temp,'catalog.json'),JSON.stringify({version:1,editions:[{...entry,released:false,coverReleased:false}]}));
  const last=await p.build(temp,sharp);assert.equal(Object.keys(last.editions).length,0);
  await assert.rejects(fs.stat(path.join(temp,'partilhas','2031-02.html')));
  assert.equal(await fs.readFile(path.join(temp,'partilhas','manual.txt'),'utf8'),'preservar');
 }finally{await fs.rm(temp,{recursive:true,force:true});}
});
