/* Optional reading statistics. Only published editions; no editor or draft data. */
(function(root){
'use strict';
if(!root||root.RevistaAnalytics)return;
const doc=root.document,id='G-HL645FYJ6Q',canonical='https://prazeres-interrompidos.github.io/revista-prazeres-interrompidos/';
const prefKey='pi-revista-statistics-consent-v1',maxAge=180*86400000;
const query=new URLSearchParams(root.location?.search||'');
const eligible=!!doc&&root.location?.origin==='https://prazeres-interrompidos.github.io'&&/^\/revista-prazeres-interrompidos\/(?:index\.html)?$/.test(root.location.pathname)&&!query.has('preview')&&!query.has('rascunho');
const noop=()=>{};
if(!eligible){root.RevistaAnalytics={open:noop,page:noop,pdf:noop,preferences:noop};return;}
const test=query.get('analytics_test')==='1',blocked=root.navigator?.globalPrivacyControl===true;
let choice=null,current=null,visible=!root.IntersectionObserver,observer=null,banner=null,tagStarted=false,tagReady=false,tagScript=null,interactionUntil=0;
const sent=new Set();
try{const pref=JSON.parse(root.localStorage.getItem(prefKey)||'null');if(pref&&['granted','denied'].includes(pref.choice)&&Date.now()-pref.at<maxAge)choice=pref.choice;}catch{}
if(blocked)choice='denied';
root['ga-disable-'+id]=choice!=='granted';
const denied={analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
function tag(){root.gtag.apply(root,arguments);}
function startTag(){
 if(choice!=='granted'||blocked||tagStarted)return;
 root['ga-disable-'+id]=false;
 root.dataLayer=root.dataLayer||[];
 if(typeof root.gtag!=='function')root.gtag=function(){root.dataLayer.push(arguments);};
 tag('consent','default',denied);
 tag('consent','update',{...denied,analytics_storage:'granted'});
 tag('js',new Date());
 tag('config',id,{send_page_view:false,page_location:canonical,page_referrer:'',page_title:'Leitor da Revista do Podcast',ignore_referrer:true,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_prefix:'pi_revista',cookie_expires:0,cookie_flags:'SameSite=None;Secure'});
 tagScript=doc.createElement('script');tagScript.async=true;tagScript.src='https://www.googletagmanager.com/gtag/js?id='+id;
 tagScript.onload=()=>{tagReady=true;if(test)root.console?.info('Revista: etiqueta de diagnóstico carregada.');};
 tagScript.onerror=()=>{if(test)root.console?.info('Revista: etiqueta de diagnóstico indisponível.');};
 tagStarted=true;doc.head.appendChild(tagScript);
}
function send(name,edition){
 if(choice!=='granted'||blocked||!edition||doc.visibilityState==='hidden')return;
 const key=name+':'+edition;
 if(sent.has(key))return;
 startTag();if(!tagStarted)return;
 sent.add(key);
 const parameters={send_to:id,content_id:edition,content_type:'revista',page_location:canonical,page_referrer:'',page_title:'Leitor da Revista do Podcast'};
 if(test){parameters.test_event=name;parameters.event_callback=()=>root.console?.info('Revista: diagnóstico processado ('+name+').');}
 tag('event',test?'revista_diagnostico':name,parameters);
}
function maybeOpen(){if(current&&visible)send('revista_aberta',current.id);}
function forgetCookies(){
 for(const item of String(doc.cookie||'').split(';')){const name=item.trim().split('=')[0];if(!name.startsWith('pi_revista'))continue;
  for(const domain of ['',`; domain=${root.location.hostname}`,`; domain=.${root.location.hostname}`])doc.cookie=name+'=; Max-Age=0; path=/'+domain+'; SameSite=None; Secure';
 }
}
function setChoice(next){
 choice=blocked?'denied':next;
 try{root.localStorage.setItem(prefKey,JSON.stringify({choice,at:Date.now()}));}catch{}
 root['ga-disable-'+id]=choice!=='granted';
 if(choice==='granted'){
  if(tagStarted)tag('consent','update',{...denied,analytics_storage:'granted'});
  else startTag();
  maybeOpen();
 }else{
  if(typeof root.gtag==='function')tag('consent','update',denied);
  if(!tagReady&&tagStarted){root.dataLayer.length=0;tagScript?.remove();tagStarted=false;}
  sent.clear();forgetCookies();
 }
 banner?.remove();banner=null;
}
function element(name,text){const el=doc.createElement(name);if(text)el.textContent=text;return el;}
function preferences(){
 if(banner)return;
 banner=element('section');banner.className='pi-statistics-banner';banner.setAttribute('aria-label','Preferências de estatísticas da revista');
 const heading=element('h2','Estatísticas de leitura'),copy=element('p',blocked?'O seu navegador pediu para não partilhar estatísticas. A recolha está desativada.':'Podemos usar cookies do Google Analytics para conhecer os países de quem consulta a revista? A leitura funciona também sem aceitar.');
 const details=element('details'),summary=element('summary','Mais informação'),description=element('p','Medimos a edição aberta, o primeiro folhear e o pedido para guardar em PDF. Não enviamos nomes nem contactos. O Google Analytics recebe também dados técnicos de navegação. Os cookies de estatísticas são de sessão; guardamos a sua escolha durante seis meses. Pode alterá-la em «Privacidade».');
 const policy=element('a','Política de Privacidade da Google');policy.href='https://policies.google.com/privacy?hl=pt-PT';policy.target='_blank';policy.rel='noopener noreferrer';details.append(summary,description,policy);
 const actions=element('div');actions.className='pi-statistics-actions';
 const accept=element('button','Aceitar estatísticas'),reject=element('button','Recusar'),close=element('button','Fechar');
 accept.type=reject.type=close.type='button';accept.disabled=blocked;
 accept.addEventListener('click',()=>setChoice('granted'));reject.addEventListener('click',()=>setChoice('denied'));close.addEventListener('click',()=>{banner.remove();banner=null;});
 actions.append(accept,reject,close);banner.append(heading,copy,details,actions);doc.body.appendChild(banner);
}
function open(edition,initialPage,preview=false){
 observer?.disconnect();interactionUntil=0;
 if(preview||edition?.released!==true||!/^[-A-Za-z0-9_]{1,64}$/.test(edition.id||'')){current=null;return;}
 current={id:edition.id,initial:Number(initialPage)||0};
 const target=doc.getElementById('bookWrap');
 if(root.IntersectionObserver&&target){visible=false;observer=new root.IntersectionObserver(entries=>{visible=entries.some(entry=>entry.isIntersecting);maybeOpen();},{threshold:0.1});observer.observe(target);}else visible=true;
 if(choice===null)preferences();
 maybeOpen();
}
function page(edition,index){if(current?.id===edition?.id&&Number(index)!==current.initial&&visible&&Date.now()<=interactionUntil){maybeOpen();send('revista_folheada',current.id);}}
function pdf(edition){if(current?.id===edition?.id){maybeOpen();send('revista_pdf_pedido',current.id);}}
const css=element('style');css.textContent='.pi-statistics-banner{position:fixed;z-index:1000;right:16px;bottom:16px;box-sizing:border-box;width:min(440px,calc(100vw - 32px));padding:20px;background:#fffefa;color:#32272b;border:1px solid #bba6a0;border-radius:12px;box-shadow:0 5px 30px #20121e30;font:14px/1.5 Arial,sans-serif}.pi-statistics-banner h2{font-size:17px;margin:0 0 10px}.pi-statistics-banner p{margin:8px 0 12px}.pi-statistics-banner summary{cursor:pointer}.pi-statistics-banner a{color:#532b35}.pi-statistics-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}.pi-statistics-actions button{padding:10px 12px;border:1px solid #795b63;background:#fffefa;color:#532b35;border-radius:6px;font:14px Arial;cursor:pointer;min-height:40px}.pi-statistics-actions button:focus-visible,.pi-statistics-preferences:focus-visible{outline:3px solid #bb974c;outline-offset:2px}.pi-statistics-actions button:disabled{opacity:.5;cursor:default}.pi-statistics-preferences{border:0;background:transparent;font:inherit;font-size:14px;color:inherit;text-decoration:underline;cursor:pointer;padding:3px 5px}@media print{.pi-statistics-banner,.pi-statistics-preferences{display:none!important}}';doc.head.appendChild(css);
const footer=doc.querySelector('footer');if(footer){const button=element('button','Privacidade');button.type='button';button.className='pi-statistics-preferences';button.addEventListener('click',preferences);footer.appendChild(button);}
doc.addEventListener('visibilitychange',maybeOpen);
doc.addEventListener('pointerdown',event=>{if(event.isTrusted&&event.target?.closest?.('#reader,.controls,#reading,#panel [data-page]'))interactionUntil=Date.now()+5000;},true);
doc.addEventListener('keydown',event=>{if(event.isTrusted&&(['ArrowLeft','ArrowRight'].includes(event.key)||(['Enter',' '].includes(event.key)&&event.target?.closest?.('#reader,.controls,#reading,#panel [data-page]'))))interactionUntil=Date.now()+5000;},true);
root.RevistaAnalytics={open,page,pdf,preferences};
})(typeof window==='undefined'?null:window);
