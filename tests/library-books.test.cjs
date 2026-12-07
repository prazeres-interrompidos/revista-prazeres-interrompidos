const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('biblioteca-universal.js','utf8');
const fixture=JSON.parse(fs.readFileSync('tests/fixtures/library-books.json','utf8'));
function library(fetcher=async()=>({ok:true,json:async()=>fixture})){
 const context={fetch:fetcher,URL,AbortController,setTimeout,clearTimeout};vm.runInNewContext(source,context);return context.RevistaLibrary;
}
function render(lib,item){
 const pages=[],contentsEntries=[],audioArticles=[item];
 lib.append({items:[item],pages,contentsEntries,audioArticles,
  page:(content,cls='',article,text)=>pages.push({content,cls,article,text}),
  sectionDivider:(title,sectionKey,subtitle)=>pages.push({content:subtitle,cls:'cover section-divider',sectionKey}),
  splitText:text=>{assert(text.trim(),'empty presentation must not create a text page');return text.split('|')},
  textPageHeading:book=>'<h2>'+book.title+'</h2>',prose:text=>'<p>'+text+'</p>',articleCredits:()=>'<div>Créditos</div>',
  episodePlayer:(book,index,cls)=>{assert.equal(index,0);return '<div class="mini-player '+cls+'" data-episode-index="'+index+'">'+book.audio+'</div>'}});
 return {pages,contentsEntries};
}
test('cover-only books occupy one full page and create no empty presentation',()=>{
 const lib=library(),book=lib.normalize({id:'um-poeta-lirico',title:'Um poeta lírico'});
 const {pages,contentsEntries}=render(lib,book);
 assert.equal(pages.length,2,'one divider and one book page');
 assert.equal(pages[1].cls,'poster-page');assert.equal(pages[1].libraryCover,true);
 assert.match(pages[1].content,/position:absolute;inset:0;width:100%;height:100%;object-fit:fill/);
 assert.match(pages[1].content,/um-poeta-lirico\/cover\.jpg/);
 assert.doesNotMatch(pages[1].content,/mini-player|Sem ligação|text-block/);
 assert.equal(contentsEntries[0].title,'Biblioteca Universal');
 assert.equal(contentsEntries[0].subtitle,'Edição Digital de Livros em Domínio Público');
 assert.equal(contentsEntries[1].start,1);
});
test('empty or disabled text never creates pages',()=>{
 const lib=library();
 for(const item of [{hasText:true,text:' \n '},{hasText:false,text:'Texto reservado'}]){
  assert.equal(render(lib,lib.normalize({id:'a-estepe',title:'The Steppe',...item})).pages.length,2);
 }
});
test('audio-only presentation reuses the exact library episode with no extra page',async()=>{
 const lib=library(),items=await lib.load({libraryBooks:[{id:'a-estepe',hasAudio:true}]});
 const book=items[0],{pages}=render(lib,book);
 assert.equal(book.audio,fixture[0].podcastEpisode.audioUrl);
 assert.equal(pages.length,2);assert.match(pages[1].content,/mini-player poster-player/);
 assert(pages[1].content.includes(fixture[0].podcastEpisode.audioUrl));
});
test('presentation text follows the full cover and audio appears on its final page',()=>{
 const lib=library(),book=lib.normalize({id:'a-estepe',title:'The Steppe',text:'Primeira parte|Última parte'},fixture[0]);
 const {pages}=render(lib,book);
 assert.equal(pages.length,4);assert.doesNotMatch(pages[1].content,/mini-player/);
 assert.equal(pages[2].cls,'text-page');assert.equal(pages[3].cls,'text-page');
 assert.doesNotMatch(pages[2].content,/mini-player/);assert.match(pages[3].content,/mini-player/);
 assert.equal(pages[2].libraryBook,book);assert.equal(pages[3].libraryBook,book);
});
test('text background and cover are separate fields; saved images and settings survive',()=>{
 const lib=library(),cover='https://example.test/cover.jpg',background='https://example.test/background.jpg';
 const book=lib.normalize({id:'a-estepe',title:'The Steppe',cover,bookCover:background,backgroundAdjustments:{transparency:81},text:'Texto'});
 assert.equal(book.cover,cover);assert.equal(book.bookCover,background);assert.equal(book.backgroundAdjustments.transparency,81);
 assert.equal(book.backgroundWithLetters,true);
 assert.match(render(lib,book).pages[1].content,/example.test\/cover.jpg/);
 assert.doesNotMatch(render(lib,book).pages[1].content,/example.test\/background.jpg/);
});
test('selection uses the exact book id even when the episode title is in another language',async()=>{
 const lib=library(),items=await lib.load({libraryBooks:[{id:'a-estepe'},{id:'um-poeta-lirico'}]});
 assert.equal(items[0].title,'The Steppe');assert.equal(items[0].audio,fixture[0].podcastEpisode.audioUrl);
 assert.equal(items[1].audio,'');
});
test('audio can be disabled for a book that has a library episode',async()=>{
 const lib=library(),items=await lib.load({libraryBooks:[{id:'a-estepe',hasAudio:false}]});
 assert.equal(items[0].audio,'');assert.doesNotMatch(render(lib,items[0]).pages[1].content,/mini-player/);
});
test('editions without library books do not fetch or gain a section',async()=>{
 let requests=0;const lib=library(()=>{requests++;throw Error('Must not fetch')});
 assert.equal((await lib.load({articles:[]})).length,0);assert.equal(requests,0);
 assert.equal(lib.indexPlan([]).length,0);
});
test('an unavailable catalogue preserves the saved book and episode',async()=>{
 const lib=library(async()=>{throw Error('Offline')});
 const books=await lib.load({libraryBooks:[{id:'a-estepe',title:'The Steppe',podcastEpisode:fixture[0].podcastEpisode}]});
 assert.equal(books.length,1);assert.equal(books[0].audio,fixture[0].podcastEpisode.audioUrl);
});
test('fresh catalogue audio replaces the saved episode without copying an unrelated audio field',async()=>{
 const lib=library(),items=await lib.load({libraryBooks:[{id:'a-estepe',title:'The Steppe',audio:'https://example.test/wrong.mp3',podcastEpisode:{audioUrl:'https://example.test/old.mp3'}}]});
 assert.equal(items[0].audio,fixture[0].podcastEpisode.audioUrl);
});
test('unsafe image/audio values and invalid ids do not become active links',()=>{
 const lib=library();
 assert.equal(lib.normalize({id:'../wrong',title:'Wrong'}),null);
 const book=lib.normalize({id:'a-estepe',title:'<script>Livro</script>',cover:'javascript:alert(1)',bookCover:'javascript:alert(1)',podcastEpisode:{audioUrl:'javascript:alert(1)',url:'data:text/html,test'}});
 assert.equal(book.audio,'');assert.equal(book.bookCover,'');
 assert.doesNotMatch(lib.coverMarkup(book),/<script>|javascript:/);
 assert.match(lib.coverMarkup(book),/&lt;script&gt;/);
});
test('amplified cover remains complete and contains no empty metadata labels',()=>{
 const lib=library(),book=lib.normalize({id:'um-poeta-lirico',title:'Um poeta lírico'});
 const html=lib.readingMarkup({libraryBook:book,libraryCover:true},{audioArticles:[book]});
 assert.match(html,/max-height:none/);assert.doesNotMatch(html,/Voz:|Editora:|Sem ligação/);
});
test('all reader entry points load the section; publication/review/PDF use the same renderer',()=>{
 for(const file of ['index.html','leitor.html','edicao-atual.html','revisao/index.html']){
  const html=fs.readFileSync(file,'utf8');if(file!=='revisao/index.html')assert.match(html,/src="app\.js\?v=biblioteca-20261207"/,file);assert.match(html,/biblioteca-universal\.js\?v=biblioteca-20261207/,file);
 }
 for(const file of ['app.js','revisao/app.js']){
  const app=fs.readFileSync(file,'utf8');
  assert.match(app,/RevistaLibrary\?\.append/);assert.match(app,/publishedGifs,\.\.\.publishedLibraryBooks/);
  assert.match(app,/a\.dataset\.pdfLibrary/);assert.match(app,/RevistaLibrary\.readingMarkup/);
 }
 assert.match(fs.readFileSync('revisao/review-page.js','utf8'),/await prepareEditionLibrary\(record.edition\)/);
});
