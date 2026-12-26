const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('app.js','utf8');
const code=source.slice(source.indexOf('function frontCoverSource('),source.indexOf('async function openPublishedEdition('));
const fn=vm.runInNewContext(code+'\nfrontCoverSource');
const base='https://prazeres-interrompidos.github.io/revista-prazeres-interrompidos/covers/normalizadas/';
test('a capa normalizada do catálogo substitui apenas a imagem de rosto publicada',()=>{
 const old={id:'2026-10',cover:'data:image/webp;base64,OLD',articles:[{text:'Texto original'}],backCover:'original'},snapshot=JSON.stringify(old);
 const approved=base+'2026-10-0db6ab90ec87363c.webp';
 assert.equal(fn(old,approved,'2026-10'),approved);
 assert.equal(JSON.stringify(old),snapshot);
 assert.equal(fn(old,approved,'2026-10',true),old.cover);
 assert.equal(fn(old,base+'2026-11-fd1d54447346e2be.webp','2026-10'),old.cover);
 assert.equal(fn(old,'https://example.com/cover.webp','2026-10'),old.cover);
 const coverLine=source.split('\n').find(l=>l.startsWith('if(frontCover)page'));
 assert.match(coverLine,/object-fit:contain/);
 assert.match(source,/if\(edition.backCover\)page/);
});
test('o leitor verifica mudanças de capa independentemente da revisão do conteúdo',()=>{
 const sync=fs.readFileSync('reader-sync.js','utf8');
 assert.match(sync,/next\?\.revision===loadedRevision&&\(next\?\.cover\|\|''\)===loadedCatalogueCover/);
 for(const name of ['index.html','leitor.html','edicao-atual.html']){
  const html=fs.readFileSync(name,'utf8');assert.match(html,/app\.js\?v=/);assert.match(html,/reader-sync\.js\?v=/);
 }
});
