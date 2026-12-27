/* Functional edition selection between the catalogue and its Google Sites reader. */
(function(root){
'use strict';
const siteURL='https://www.prazeresinterrompidos.pt/revista-do-podcast/Edicao-Atual';
const readerOrigin='https://prazeres-interrompidos.github.io';
const key='pi-revista-selected-edition-v1';
const valid=id=>typeof id==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(id);
function remember(id){if(!valid(id))return;try{root.sessionStorage.setItem(key,JSON.stringify({id,at:Date.now()}));}catch{}}
function requestedEdition(){
 try{const item=JSON.parse(root.sessionStorage.getItem(key)||'null');
 if(item&&valid(item.id)&&Number.isFinite(item.at)&&Date.now()-item.at>=0&&Date.now()-item.at<86400000)return item.id;
 root.sessionStorage.removeItem(key);
 }catch{}return null;
}
function editionURL(id){const url=new URL(siteURL);if(valid(id))url.hash=new URLSearchParams({edicao:id}).toString();return url.href;}
function openEdition(id){
 if(!valid(id))return false;
 let previous=null,canStore=false,child;
 try{previous=root.sessionStorage.getItem(key);remember(id);canStore=true;}catch{}
 try{child=root.open(editionURL(id),'_blank');}catch{child=null;}finally{
  if(canStore)try{if(previous===null)root.sessionStorage.removeItem(key);else root.sessionStorage.setItem(key,previous);}catch{}
 }
 if(!child)return false;
 try{child.opener=null;}catch{}
 const token=(Date.now().toString(16)+Math.random().toString(16).slice(2)).padEnd(24,'0');
 const payload={type:'pi-open-edition',id,token};
 let attempts=0,timer;
 const stop=()=>{root.clearInterval(timer);root.removeEventListener('message',ack);};
 function ack(event){if(event.origin===readerOrigin&&event.data?.type==='pi-edition-opened'&&event.data.token===token)stop();}
 function send(target,depth){
  try{target.postMessage(payload,readerOrigin);}catch{}
  if(depth>0)try{for(let i=0;i<Math.min(target.length,8);i++)send(target.frames[i],depth-1);}catch{}
 }
 function deliver(){if(++attempts>75){stop();return}try{if(child.closed){stop();return}}catch{}send(child,3);}
 root.addEventListener('message',ack);timer=root.setInterval(deliver,400);deliver();
 return true;
}
root.RevistaNavigation={siteURL,editionURL,openEdition,requestedEdition,remember};
if(root.document?.body?.dataset.editionMode!=='current')return;
const running=new Set(),done=new Set();
root.addEventListener('message',async event=>{
 const data=event.data;
 if(event.origin!==readerOrigin||data?.type!=='pi-open-edition'||!valid(data.id)||typeof data.token!=='string'||!/^[a-f0-9]{24,64}$/.test(data.token))return;
 const ack=()=>{try{event.source?.postMessage({type:'pi-edition-opened',token:data.token},event.origin);}catch{}};
 if(done.has(data.token)){ack();return}
 if(running.has(data.token))return;
 remember(data.id);
 if(root.document.body.dataset.loadedEdition===data.id){done.add(data.token);ack();return}
 if(typeof root.openPublishedEdition!=='function')return;
 running.add(data.token);
 try{if(await root.openPublishedEdition(data.id,undefined,true)){done.add(data.token);ack();}}finally{running.delete(data.token);}
});
})(typeof window==='undefined'?globalThis:window);
