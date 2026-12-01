/* Isolated integration test: shared reader files are unchanged. */
(function(){
'use strict';
const nav=document.querySelector('header nav');
const administration=document.querySelector('footer a');
if(nav&&administration){administration.classList.add('reader-admin');nav.appendChild(administration);}
if(window.self===window.top)return;
const fullscreen=document.getElementById('fullscreen');
if(!fullscreen)return;
fullscreen.hidden=true;
fullscreen.style.display='none';
const openWindow=document.createElement('button');
openWindow.type='button';
openWindow.id='openReaderWindow';
openWindow.textContent='↗ Abrir numa janela';
openWindow.title='Abrir o leitor numa janela própria, onde pode usar o ecrã completo.';
openWindow.addEventListener('click',()=>{
 const address=new URL(location.href);
 address.search='';
 address.searchParams.set('janela','1');
 const page=Number(document.getElementById('pageNumber')?.value);
 if(Number.isInteger(page)&&page>0){const hash=new URLSearchParams(address.hash.slice(1));hash.set('pagina',String(page));address.hash=hash.toString();}
 const width=Math.max(360,screen.availWidth-16),height=Math.max(480,screen.availHeight-64);
 window.open(address.href,'_blank','popup=yes,noopener,noreferrer,width='+width+',height='+height+',left=0,top=0');
});
fullscreen.insertAdjacentElement('afterend',openWindow);
})();
