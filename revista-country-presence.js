/* Optional country presence. No cookies, browser storage or reading-action events. */
(function(root){
'use strict';
if(!root||!root.document)return;
const doc=root.document,location=root.location,query=new URLSearchParams(location.search);
if(location.origin!=='https://prazeres-interrompidos.github.io'||!/^\/revista-prazeres-interrompidos\/(?:index\.html)?$/.test(location.pathname))return;
if([...query.keys()].some(key=>!['edicao','pagina'].includes(key)))return;
if(root.navigator?.globalPrivacyControl===true||root.navigator?.doNotTrack==='1')return;
if(doc.querySelector('script[data-revista-country-presence]'))return;
root.fetch('revista-country-presence.json',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'}).then(response=>response.ok?response.json():null).then(config=>{
 if(!config||config.enabled!==true||typeof config.siteToken!=='string'||!/^\w{32}$/.test(config.siteToken)||doc.querySelector('script[data-revista-country-presence]'))return;
 const script=doc.createElement('script');script.type='module';script.async=true;
 // Cloudflare documents URL configuration for scripts inserted dynamically.
 script.src='https://static.cloudflareinsights.com/beacon.min.js?token='+encodeURIComponent(config.siteToken)+'&spa=false';
 script.setAttribute('data-revista-country-presence','loading');
 script.addEventListener('load',()=>script.setAttribute('data-revista-country-presence','loaded'),{once:true});
 script.addEventListener('error',()=>script.setAttribute('data-revista-country-presence','error'),{once:true});
 doc.head.appendChild(script);
 const footer=doc.querySelector('footer');if(footer&&!footer.querySelector('a[href="privacidade.html"]')){const link=doc.createElement('a');link.href='privacidade.html';link.textContent='Privacidade';link.style.marginLeft='12px';footer.appendChild(link);}
}).catch(()=>{});
})(typeof window==='undefined'?null:window);
