const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test');
const publicDir=path.join(__dirname,'..'),bundle=path.join(publicDir,'motor/v1');
const read=f=>fs.readFileSync(path.join(publicDir,f),'utf8');
test('the legacy reader is not replaced by the common rendering module',()=>{assert.match(read('app.js'),/christmasExtraPlan/);assert.doesNotMatch(read('app.js'),/RevistaEditions\.sectionOrder/);assert.match(read('app.js'),/routePublic\(selected.id,resetPage\)/);});
test('shared renderer uses the same content and print data and full links',()=>{
 const s=read('motor/v1/app.js');
 assert.match(s,/RevistaEditions\.sectionOrder\(edition\)/);
 assert.match(s,/data-pdf-library="true"/);assert.match(s,/a\.dataset\.pdfLibrary\|\|a\.getAttribute/);assert.match(s,/object-fit:cover/);
 assert.match(s,/RevistaChristmas\?\.apply\(edition,pages\)/);
 assert.match(s,/const content=pages\.map/);assert.match(s,/window\.REVISTA_REVIEW\)\{draftPreview=true/);
 assert.match(s,/history\.replaceState\(null,'',location\.pathname\+location\.search\+'#/);
});
test('all rendering assets referenced by the single router exist, public latest function present',()=>{
 const s=read('motor-router.js');
 for(const name of JSON.parse(s.match(/const modernScripts=\[(.*?)\]/s)[0].split('=')[1].replace(/'/g,'"')))assert(fs.existsSync(path.join(bundle,name)),name);
 for(const name of ['style.css','reader-embed.css','christmas.css','art-pages.css','episode-video.css'])assert(fs.existsSync(path.join(bundle,name)),name);
 assert.match(read('motor/v1/publication-state.js'),/latestReadable/);
 for(const f of ['index.html','leitor.html','edicao-atual.html']){assert.match(read('motor/v1/'+f),/RevistaReaderEngine\.loadPublic\(\)/);assert.match(read(f),/motor-router\.js/);}
});
test('version boundaries are consistent for preview, review and archival routing',async()=>{
 const manifest=JSON.parse(read('motor/manifest.json')),loads=[],routes=[];
 const location={pathname:'/leitor.html',search:'',hash:'#edicao=2026-12&pagina=66',origin:'https://example.test',replace:v=>routes.push(v)};
 const document={currentScript:{src:'https://example.test/revista/motor-router.js'},documentElement:{dataset:{}},body:{classList:{contains:()=>true},append:n=>{loads.push(n.src);n.onload()}},head:{append:n=>{loads.push(n.href);n.onload()}},createElement:()=>({})};
 const window={};
 vm.runInNewContext(read('motor-router.js'),{window,location,document,URL,URLSearchParams,AbortSignal,fetch:async()=>({ok:true,json:async()=>manifest})});
 const e=window.RevistaReaderEngine;
 assert.equal(e.versionFor('2026-10'),'legacy');
 assert.equal(await e.routePublic('2026-12',false),true);assert.equal(routes[0],'https://example.test/revista/motor/v1/leitor.html#edicao=2026-12&pagina=66');
 assert.equal(e.versionFor('2027-01'),'v1');
 await e.loadReview('2026-12');assert(loads.every(x=>x.includes('/motor/v1/')));
 location.pathname='/revista/motor/v1/leitor.html';assert.equal(await e.routePublic('2026-11',true),true);
 assert.equal(routes[1],'https://example.test/revista/leitor.html#edicao=2026-11&pagina=1');
});
