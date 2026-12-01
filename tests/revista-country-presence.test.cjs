const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const source=readFileSync('revista-country-presence.js','utf8');
async function run({url='https://prazeres-interrompidos.github.io/revista-prazeres-interrompidos/',config={enabled:true,siteToken:'b'.repeat(32)},gpc=false,dnt='0',fail=false}={}){
 const scripts=[],links=[],requests=[];const footer={querySelector:()=>null,appendChild:link=>links.push(link)};
 const doc={querySelector(selector){return selector==='footer'?footer:scripts.find(script=>script.attributes['data-revista-country-presence']!==undefined)||null;},createElement(tag){return{tag,attributes:{},style:{},listeners:{},addEventListener(name,handler){this.listeners[name]=handler;},setAttribute(name,value){this.attributes[name]=value;}};},head:{appendChild(script){scripts.push(script);}}};
 Object.defineProperty(doc,'cookie',{get(){throw Error('Não ler cookies.');}});
 const root={document:doc,location:new URL(url),navigator:{globalPrivacyControl:gpc,doNotTrack:dnt},fetch:async(url,options)=>{requests.push({url,options});if(fail)throw Error('offline');return{ok:true,json:async()=>config};}};
 Object.defineProperty(root,'localStorage',{get(){throw Error('Não ler localStorage.');}});
 vm.runInNewContext(source,{window:root,URLSearchParams});await new Promise(resolve=>setImmediate(resolve));return{scripts,links,requests};
}
test('configuração desativada ou inválida não carrega estatísticas nem interface',async()=>{for(const config of [null,{enabled:false,siteToken:'b'.repeat(32)},{enabled:true,siteToken:'inválido'}]){const r=await run({config});assert.equal(r.scripts.length,0);assert.equal(r.links.length,0);}assert.equal((await run({fail:true})).scripts.length,0);});
test('só o leitor publicado carrega o beacon oficial; SPA e ações de leitura não são medidas',async()=>{const r=await run();assert.equal(r.scripts.length,1);const beaconURL=new URL(r.scripts[0].src);assert.equal(beaconURL.origin,'https://static.cloudflareinsights.com');assert.equal(beaconURL.pathname,'/beacon.min.js');assert.equal(beaconURL.searchParams.get('token'),'b'.repeat(32));assert.equal(beaconURL.searchParams.get('spa'),'false');assert.equal(r.scripts[0].type,'module');assert.equal(r.scripts[0].attributes['data-cf-beacon'],undefined);assert.equal(r.requests[0].options.credentials,'omit');assert.equal(r.links.length,0);assert.deepEqual(Object.keys(r.scripts[0].listeners),['load','error']);assert(!source.includes('sendBeacon'));});
test('pré-visualizações, outros locais, GPC e Do Not Track não fazem pedidos',async()=>{for(const options of [{url:'https://prazeres-interrompidos.github.io/revista-prazeres-interrompidos/?preview=2026-11'},{url:'https://prazeres-interrompidos.github.io/revista-prazeres-interrompidos/?code=secret'},{url:'https://preview.test/'},{url:'https://prazeres-interrompidos.github.io/revista-prazeres-interrompidos/editor.html'},{gpc:true},{dnt:'1'}]){const r=await run(options);assert.equal(r.requests.length,0);assert.equal(r.scripts.length,0);}});

test('o diagnóstico distingue carregamento de falha sem enviar eventos adicionais',async()=>{const r=await run();const beacon=r.scripts[0];assert.equal(beacon.attributes['data-revista-country-presence'],'loading');beacon.listeners.load();assert.equal(beacon.attributes['data-revista-country-presence'],'loaded');beacon.listeners.error();assert.equal(beacon.attributes['data-revista-country-presence'],'error');assert.equal(r.requests.length,1);});

test('a edição atual e a sua janela usam a ligação existente; os ensaios não recolhem países',async()=>{
 for(const url of [
 'https://prazeres-interrompidos.github.io/revista-prazeres-interrompidos/leitor.html',
 'https://prazeres-interrompidos.github.io/revista-prazeres-interrompidos/edicao-atual.html',
 'https://prazeres-interrompidos.github.io/revista-prazeres-interrompidos/edicao-atual.html?janela=1'
 ])assert.equal((await run({url})).scripts.length,1);
 for(const url of [
 'https://prazeres-interrompidos.github.io/revista-prazeres-interrompidos/edicao-atual.html?ensaio=layout',
 'https://prazeres-interrompidos.github.io/revista-prazeres-interrompidos/edicao-atual.html?preview=2026-12',
 'https://prazeres-interrompidos.github.io/revista-prazeres-interrompidos/leitor-incorporado-teste.html'
 ])assert.equal((await run({url})).requests.length,0);
});
