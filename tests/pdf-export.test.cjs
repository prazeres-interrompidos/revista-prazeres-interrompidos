const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('app.js','utf8');
const handler=source.slice(source.indexOf('let pdfFrame;'));
function setup({embedded=true,blocked=false,brokenImage=false}={}){
 const events=[],listeners=new Map(),button={disabled:false},notice={textContent:''};
 let html='',opened;
 const doc={body:{style:{},textContent:''},readyState:'complete',images:brokenImage?[{complete:true,naturalWidth:0}]:[],fonts:{ready:Promise.resolve()},
  open(){},write(value){html=value;},close(){},querySelectorAll(){return[];}};
 const target={document:doc,closed:false,opener:{},
  focus(){events.push('focus');},print(){events.push('print');},
  close(){target.closed=true;events.push('close');},
  addEventListener(name,fn){listeners.set(name,fn);}};
 const frame={contentDocument:doc,contentWindow:target,style:{},remove(){}};
 const document={body:{append(){events.push('iframe');}},
  createElement(tag){assert.equal(tag,'iframe');return frame;},
  querySelectorAll(){return[{href:'https://example.test/style.css'}];}};
 const root={screen:{availWidth:1920,availHeight:1080,availLeft:0,availTop:0},open(url,name,features){opened={url,name,features};events.push('open');return blocked?null:target;},
  RevistaTheme:{ready(){events.push('theme');return Promise.resolve();},css(){return'';}},
  RevistaTrailers:{preparePDF(){events.push('trailers');}},
  RevistaGIFs:{preparePDF(){events.push('gifs');},fitFrames(){events.push('fit');}}};
 root.self=root;root.top=embedded?{}:root;
 const context={window:root,document,$:selector=>selector==='#downloadPDF'?button:notice,
  edition:{month:'novembro 2026',number:'01'},pages:[{cls:'uploaded-cover',content:'<img alt="Capa">'},{cls:'text-page',content:'Editorial'}],
  editionColorReady:Promise.resolve(),sectionColorReady:Promise.resolve(),
  textStyles:{textContent:''},editionColorStyle:{textContent:''},sectionColorStyle:{textContent:''},esc:value=>String(value)};
 vm.runInNewContext(handler,context);
 return{events,listeners,button,notice,target,get html(){return html;},get opened(){return opened;}};
}
test('o leitor incorporado abre a janela de PDF durante o clique e imprime a mesma edição',async()=>{
 const state=setup(),work=state.button.onclick();
 assert.equal(state.events[0],'open');
 const size=Object.fromEntries(state.opened.features.split(',').map(item=>item.split('=')));
 assert(Number(size.width)>1500&&Number(size.width)<1920,'pré-visualização ampla que cabe no ecrã');
 assert(Number(size.height)>900&&Number(size.height)<1080);
 assert.equal(Number(size.left)*2+Number(size.width),1920,'janela centrada na horizontal');
 assert.equal(Number(size.top)*2+Number(size.height),1080,'janela centrada na vertical');
 assert.equal(state.html,'','a janela abre antes de aguardar imagens e tipos de letra');
 await work;
 assert(!state.events.includes('iframe'));
 assert(state.events.includes('print'));
 assert(state.events.includes('trailers')&&state.events.includes('gifs'));
 assert(state.html.includes('novembro 2026 - N.º 01'));
 assert(state.html.includes('@page{size:460px 640px;margin:0}'));
 assert(state.html.includes('pdf-page-1')&&state.html.includes('pdf-page-2'));
 assert.equal(state.target.opener,null);
 assert.equal(state.notice.textContent,'');
 assert.equal(state.button.disabled,false);
 assert.equal(state.target.closed,false);
 state.listeners.get('afterprint')();
 assert.equal(state.target.closed,true);
});
test('o leitor original mantém a impressão na moldura preparada sem abrir outra janela',async()=>{
 const state=setup({embedded:false});
 await state.button.onclick();
 assert(!state.events.includes('open'));
 assert(state.events.includes('iframe')&&state.events.includes('print'));
 assert(!state.listeners.has('afterprint'));
 assert.equal(state.button.disabled,false);
});
test('uma janela bloqueada não deixa uma indicação falsa de que a impressão abriu',async()=>{
 const state=setup({blocked:true});await state.button.onclick();
 assert(!state.events.includes('print'));
 assert.match(state.notice.textContent,/Abra a revista numa janela própria/);
 assert.equal(state.button.disabled,false);
});
test('uma imagem em falta interrompe a exportação e fecha a janela de preparação',async()=>{
 const state=setup({brokenImage:true});await state.button.onclick();
 assert(!state.events.includes('print'));
 assert.equal(state.target.closed,true);
 assert.match(state.notice.textContent,/Uma imagem não carregou/);
 assert.equal(state.button.disabled,false);
});
