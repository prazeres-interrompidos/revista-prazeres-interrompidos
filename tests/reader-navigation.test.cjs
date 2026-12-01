const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');const vm=require('node:vm');
const source=fs.readFileSync('reader-navigation.js','utf8');
function make(initial=new Map(),mode=false){
 const data=new Map(initial),handlers=new Map(),sent=[];let copied,child;
 const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 const root={sessionStorage:storage,document:{body:{dataset:mode?{editionMode:'current'}:{}}},addEventListener:(n,h)=>handlers.set(n,h),removeEventListener:n=>handlers.delete(n),setInterval:()=>1,clearInterval:()=>{},open:url=>{copied=new Map(data);child={opener:{},closed:false,length:0,postMessage:message=>sent.push(message)};return child;}};
 Object.defineProperty(root,'localStorage',{get(){throw Error('No persistent storage needed');}});
 vm.runInNewContext(source,{window:root,URL,URLSearchParams,Date,Math,Set});
 return{root,data,handlers,sent,get copied(){return copied;},get child(){return child;}};
}
test('a capa de outubro passa a seleção ao novo separador e limpa o pedido no catálogo',()=>{
 const original=make();assert(original.root.RevistaNavigation.openEdition('2026-10'));
 assert.equal(original.data.size,0);assert.equal(original.child.opener,null);
 const reader=make(original.copied,true);
 assert.equal(reader.root.RevistaNavigation.requestedEdition(),'2026-10');
 assert.match(original.root.RevistaNavigation.editionURL('2026-10'),/Edicao-Atual#edicao=2026-10$/);
});
test('um pedido antigo ou inválido não substitui a edição atual',()=>{
 const sourceTab=make();sourceTab.root.RevistaNavigation.remember('2026-10');
 const key=[...sourceTab.data.keys()][0];
 sourceTab.data.set(key,JSON.stringify({id:'2026-10',at:Date.now()-86400001}));
 assert.equal(sourceTab.root.RevistaNavigation.requestedEdition(),null);
 sourceTab.data.set(key,'invalid');
 assert.equal(sourceTab.root.RevistaNavigation.requestedEdition(),null);
});
test('a passagem por mensagem confirma só a edição carregada e ignora outras origens',async()=>{
 const reader=make(new Map(),true),acks=[];let opened;
 reader.root.openPublishedEdition=async id=>{opened=id;reader.root.document.body.dataset.loadedEdition=id;return true;};
 const message={origin:'https://prazeres-interrompidos.github.io',data:{type:'pi-open-edition',id:'2026-10',token:'a'.repeat(24)},source:{postMessage:value=>acks.push(value)}};
 await reader.handlers.get('message')({...message,origin:'https://other.invalid'});
 assert.equal(opened,undefined);
 await reader.handlers.get('message')(message);
 assert.equal(opened,'2026-10');assert.equal(acks[0].type,'pi-edition-opened');
});
test('um bloqueio de janelas permite ao catálogo conservar a ligação alternativa',()=>{
 const tab=make();tab.root.open=()=>null;
 assert.equal(tab.root.RevistaNavigation.openEdition('2026-10'),false);
 assert.equal(tab.data.size,0);
});
