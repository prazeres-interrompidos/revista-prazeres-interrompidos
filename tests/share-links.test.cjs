const {test}=require('node:test');
const assert=require('node:assert/strict');
require('../share-links.js');
const p=globalThis.RevistaShareLinks;
const manifest={version:1,editions:{'2026-10':{url:'partilhas/2026-10.html',image:'partilhas/capas/2026-10.jpg',imageVersion:'1111111111111111'},'2026-11':{url:'partilhas/2026-11.html',image:'partilhas/capas/2026-11.jpg',imageVersion:'2222222222222222'}}};
test('as partilhas de outubro e novembro têm páginas e imagens distintas',()=>{
 const oct=p.fromManifest('2026-10',manifest),nov=p.fromManifest('2026-11',manifest);
 assert.notEqual(oct.url,nov.url);assert(oct.url.includes('/2026-10.html?'));assert(nov.url.includes('/2026-11.html?'));
 assert(oct.imageURL.includes('/2026-10.jpg?'));
});
test('não devolve ligações de outra edição ou de outro domínio',()=>{
 assert.throws(()=>p.fromManifest('2026-10',{version:1,editions:{'2026-10':{...manifest.editions['2026-10'],url:'https://example.invalid/'}}}));
 assert.throws(()=>p.fromManifest('../drafts',manifest));
 assert.throws(()=>p.fromManifest('2026-12',manifest),{code:'SHARE_NOT_READY'});
});
test('a capa atualizada altera a chave da pré-visualização',()=>{
 const next=structuredClone(manifest);next.editions['2026-10'].imageVersion='3333333333333333';
 assert.notEqual(p.fromManifest('2026-10',manifest).url,p.fromManifest('2026-10',next).url);
});
test('lê apenas o manifesto público e não envia credenciais',async()=>{
 let options;const result=await p.resolve('2026-10',async(url,request)=>{options=request;assert(url.endsWith('/partilhas/index.json'));return{ok:true,json:async()=>manifest};});
 assert.equal(options.credentials,'omit');assert.equal(options.cache,'no-store');assert(result.url.includes('2026-10.html'));
 await assert.rejects(p.resolve('2026-10',async()=>({ok:false})),{code:'SHARE_NOT_READY'});
});
