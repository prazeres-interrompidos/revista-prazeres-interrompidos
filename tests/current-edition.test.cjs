const {test}=require('node:test');
const assert=require('node:assert/strict');
require('../publication-state.js');
const p=globalThis.RevistaPublication;
test('a edição atual ignora capas futuras, rascunhos e a ordem do catálogo',()=>{
 const entries=[{id:'2027-01',coverReleased:true,released:false},{id:'2026-10',released:true},{id:'2026-12',released:false},{id:'2026-11',released:true}];
 assert.equal(p.latestReadable(entries).id,'2026-11');
 assert.deepEqual(entries.map(e=>e.id),['2027-01','2026-10','2026-12','2026-11']);
});
test('lançar uma nova edição muda a atual; retirar o lançamento recupera a anterior',()=>{
 const earlier={id:'2026-11',released:true};
 const next={id:'2026-12',cover:'cover.webp'};
 const entries=[earlier,next];
 p.apply(next,'launch-cover');
 assert.equal(p.latestReadable(entries),earlier);
 p.apply(next,'launch-edition');
 assert.equal(p.latestReadable(entries),next);
 p.apply(next,'withdraw-edition');
 assert.equal(p.latestReadable(entries),earlier);
});
test('sem edições completas não é escolhida apenas uma capa',()=>{
 assert.equal(p.latestReadable([{id:'2026-12',coverReleased:true,released:false}]),null);
 assert.equal(p.latestReadable([]),null);
});
