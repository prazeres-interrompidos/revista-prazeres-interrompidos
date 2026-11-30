const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const source=readFileSync('revista-country-presence.js','utf8');
async function run({url='https://prazeres-interrompidos.github.io/revista-prazeres-interrompidos/',config={enabled:true,siteToken:'b'.repeat(32)},gpc=false,dnt='0',fail=false}={}){
 const scripts=[],links=[],requests=[];const footer={querySelector:()=>null,appendChild:link=>links.push(link)};
 const doc={querySelector(selector){return selector==='footer'?footer:scripts.find(script=>script.attributes['data-revista-country-presence']!==undefined)||null;},createElement(tag){return{tag,attributes:{},style:{},setAttribute(name,value){this.attributes[name]=value;}};},head:{appendChild(script){scripts.push(script);}}};
 Object.defineProperty(doc,'cookie',{get(){throw Error('Não ler cookies.');}});
 const root={document:doc,location:new URL(url),navigator:{globalPrivacyControl:gpc,doNotTrack:dnt},fetch:async(url,options)=>{requests.push({url,options});if(fail)throw Error('offline');return{ok:true,json:async()=>config};}};
 Object.defineProperty(root,'localStorage',{get(){throw Error('Não ler localStorage.');}});
 vm.runInNewContext(source,{window:root,URLSearchParams});await new Promise(resolve=>setImmediate(resolve));return{scripts,links,requests};
}
test('configuração desativada ou inválida não carrega estatísticas nem interface',async()=>{for(const config of [null,{enabled:false,siteToken:'b'.repeat(32)},{enabled:true,siteToken:'inválido'}]){const r=await run({config});assert.equal(r.scripts.length,0);assert.equal(r.links.length,0);}assert.equal((await run({fail:true})).scripts.length,0);});
test('só o leitor publicado carrega o beacon oficial; SPA e ações de leitura não são medidas',async()=>{const r=await run();assert.equal(r.scripts.length,1);assert.equal(r.scripts[0].src,'https://static.cloudflareinsights.com/beacon.min.js');assert.equal(r.scripts[0].type,'module');assert.deepEqual(JSON.parse(r.scripts[0].attributes['data-cf-beacon']),{token:'b'.repeat(32),spa:false});assert.equal(r.requests[0].options.credentials,'omit');assert.equal(r.links[0].href,'privacidade.html');assert(!source.includes('addEventListener'));});
test('pré-visualizações, outros locais, GPC e Do Not Track não fazem pedidos',async()=>{for(const options of [{url:'https://prazeres-interrompidos.github.io/revista-prazeres-interrompidos/?preview=2026-11'},{url:'https://prazeres-interrompidos.github.io/revista-prazeres-interrompidos/?code=secret'},{url:'https://preview.test/'},{url:'https://prazeres-interrompidos.github.io/revista-prazeres-interrompidos/editor.html'},{gpc:true},{dnt:'1'}]){const r=await run(options);assert.equal(r.requests.length,0);assert.equal(r.scripts.length,0);}});
