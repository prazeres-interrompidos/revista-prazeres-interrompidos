const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const code=fs.readFileSync(require('node:path').join(__dirname,'../reader-analytics.js'),'utf8');
const canonical='https://prazeres-interrompidos.github.io/revista-prazeres-interrompidos/';
function browser(options={}){
 class Element{
  constructor(tag){this.tagName=tag;this.children=[];this.listeners={};this.attributes={};this.textContent='';}
  append(...children){for(const child of children)this.appendChild(child);}
  appendChild(child){this.children.push(child);child.parent=this;return child;}
  setAttribute(name,value){this.attributes[name]=value;}
  addEventListener(name,callback){this.listeners[name]=callback;}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(child=>child!==this);}
 }
 const head=new Element('head'),body=new Element('body'),footer=new Element('footer'),book=new Element('div'),cookieWrites=[];
 const listeners={};
 const document={head,body,visibilityState:'visible',createElement:tag=>new Element(tag),querySelector:selector=>selector==='footer'?footer:null,getElementById:()=>book,addEventListener:(name,callback)=>{listeners[name]=callback;}};
 Object.defineProperty(document,'cookie',{get:()=>options.cookies||'',set:value=>cookieWrites.push(value)});
 const storage=new Map();if(options.choice)storage.set('pi-revista-statistics-consent-v1',JSON.stringify({choice:options.choice,at:Date.now()}));
 const window={document,location:new URL(options.url||canonical),navigator:{globalPrivacyControl:!!options.gpc},console:{info(){}},localStorage:{getItem:key=>{if(options.storageFails)throw Error('blocked');return storage.get(key)||null;},setItem:(key,value)=>{if(options.storageFails)throw Error('blocked');storage.set(key,value);}}};
 const context=vm.createContext({window,URLSearchParams,Date,Set});vm.runInContext(code,context);
 const find=(element,text)=>{if(element.tagName==='button'&&element.textContent===text)return element;for(const child of element.children){const result=find(child,text);if(result)return result;}};
 return{window,document,head,body,storage,cookieWrites,context,api:window.RevistaAnalytics,
  interact:()=>listeners.pointerdown?.({isTrusted:true,target:{closest:()=>true}}),
  click:text=>{const button=find(body,text)||find(footer,text);assert(button,text);button.listeners.click();},
  scripts:()=>head.children.filter(el=>el.tagName==='script'),
  events:()=>Array.from(window.dataLayer||[]).filter(args=>args[0]==='event').map(args=>({name:args[1],parameters:JSON.parse(JSON.stringify(args[2]))})),
  commands:()=>Array.from(window.dataLayer||[]).map(args=>Array.from(args))};
}
const edition={id:'2026-11',released:true};
test('no Google script or reading events before consent; refusal keeps reading untracked',()=>{
 const b=browser();b.api.open(edition,0);b.interact();b.api.page(edition,1);b.api.pdf(edition);
 assert.equal(b.scripts().length,0);assert.equal(b.events().length,0);
 b.click('Recusar');b.api.page(edition,2);assert.equal(b.events().length,0);assert.equal(b.scripts().length,0);
});
test('published edition opening, first page change and PDF request are distinct and deduplicated',()=>{
 const b=browser({choice:'granted'});b.api.open(edition,4);b.api.page(edition,4);b.api.page(edition,0);
 assert.deepEqual(b.events().map(e=>e.name),['revista_aberta']);
 b.interact();b.api.page(edition,5);b.api.page(edition,6);b.api.pdf(edition);b.api.pdf(edition);
 assert.deepEqual(b.events().map(e=>e.name),['revista_aberta','revista_folheada','revista_pdf_pedido']);
 b.api.open({id:'2026-10',released:true},0);assert.equal(b.events().at(-1).parameters.content_id,'2026-10');
 assert.equal(b.scripts().length,1);
});
test('granting consent does not replay page turns or PDF requests made before it',()=>{
 const b=browser();b.api.open(edition,0);b.interact();b.api.page(edition,1);b.api.pdf(edition);b.click('Aceitar estatísticas');
 assert.deepEqual(b.events().map(e=>e.name),['revista_aberta']);
 b.api.page(edition,2);assert.equal(b.events().at(-1).name,'revista_folheada');
 const config=b.commands().find(command=>command[0]==='config')[2];
 assert.equal(config.send_page_view,false);assert.equal(config.cookie_expires,0);assert.equal(config.allow_google_signals,false);assert.equal(config.allow_ad_personalization_signals,false);
});
test('editor previews, drafts, other hosts and unpublished editions never emit events',()=>{
 for(const url of [canonical+'?preview=embedded',canonical+'?rascunho=1','https://other.example/','https://prazeres-interrompidos.github.io/revista-prazeres-interrompidos/editor.html']){
  const b=browser({url,choice:'granted'});b.api.open(edition,0);b.api.page(edition,1);b.api.pdf(edition);assert.equal(b.scripts().length,0);assert.equal(b.events().length,0);
 }
 const b=browser({choice:'granted'});b.api.open({...edition,released:false},0);b.api.page(edition,1);assert.equal(b.events().length,0);
 b.api.open(edition,0,true);assert.equal(b.events().length,0);
});
test('diagnostic events cannot enter live source groups; URL parameters and fragments are stripped',()=>{
 const b=browser({url:canonical+'?analytics_test=1&private=do-not-send#draft-secret',choice:'granted'});
 b.api.open(edition,0);b.interact();b.api.page(edition,1);b.api.pdf(edition);
 assert(b.events().every(event=>event.name==='revista_diagnostico'));
 assert.deepEqual(b.events().map(event=>event.parameters.test_event),['revista_aberta','revista_folheada','revista_pdf_pedido']);
 assert(b.events().every(event=>event.parameters.page_location===canonical&&event.parameters.page_referrer===''));
 assert(!JSON.stringify(b.events()).includes('do-not-send'));assert(!JSON.stringify(b.events()).includes('draft-secret'));
});
test('revocation stops events and clears only the magazine statistics cookies',()=>{
 const b=browser({choice:'granted',cookies:'pi_revista_ga=one; other_cookie=two'});b.api.open(edition,0);b.scripts()[0].onload();
 b.click('Privacidade');b.click('Recusar');const count=b.events().length;b.api.page(edition,1);b.api.pdf(edition);
 assert.equal(b.events().length,count);assert.equal(b.window['ga-disable-G-HL645FYJ6Q'],true);
 assert(b.cookieWrites.length);assert(b.cookieWrites.every(value=>value.startsWith('pi_revista_ga=')));
});
test('global privacy control and blocked storage are respected without breaking the reader',()=>{
 const blocked=browser({choice:'granted',gpc:true});blocked.api.open(edition,0);blocked.api.page(edition,1);assert.equal(blocked.scripts().length,0);
 const b=browser({storageFails:true});b.api.open(edition,0);b.click('Aceitar estatísticas');assert.equal(b.events().length,1);
 vm.runInContext(code,b.context);assert.equal(b.scripts().length,1);
});
