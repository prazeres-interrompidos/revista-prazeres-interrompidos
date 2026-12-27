/* One edition renderer for preview, review, online reading and print.
   The original public engine stays in place for October and November 2026.
   Introduce any future incompatible visual change under a new immutable engine
   directory and append an edition boundary; never rewrite an archived engine. */
(function(root){
'use strict';
const base=new URL('./',document.currentScript.src);
let versions=Object.freeze([]);
const integrity=Object.freeze({"legacy":{"art-pages.js":"sha384-w+Qpy761ixBGQR2ZqLF42pBYrIVbOh+ZirfZCXzx+ms3OAufZo9Kj9tBC/6w2EkZ","christmas.js":"sha384-iZ7NcXLYrmip7Fj3JZowJ7T9RehzCboRYnzLibKyFVSxFLrfUliXIFPVjyaRh8r6","vendor/page-flip.js":"sha384-L4eWrYFdqQ+LoGA0MMuqLqzV13x7SKkQaqacy4MED8e815dS37tTKlO/6xBEUpZW","audio-player.js":"sha384-GDjszWEiZbBgo++SoNmAS0Glrw082ugkUCkCa9NyuU1df607irHkHl8R+qfOzFHE","trailer-catalog.js":"sha384-t7iBOgVyW/WGUdMJbRRm4S1JNyybtn9Q2HwvVN7c7noC2f1ZU0GB8BZXUi+SyvSp","episode-video.js":"sha384-ehCZDkDLZV4i7tgde/qU43kXS/c3hElKWbaUuqDbZsYAx+vwi8CL4PmV3GcyE3P6","book-trailers.js":"sha384-rPq1TZ+INtyFFVQai1taox46U6//2iwIZFfdmz6SKwjRFtvBXmynbFsIG1W+97Q8","book-gifs.js":"sha384-ej8K+B4mqj+X8H5nRy6ldzQSU7vNUsJi5u0sr91FcX9O9AiSnoUMLLSV74TV7GvF","automatic-background.js":"sha384-JTd+iFADTk73xcW02NZRLNdrttRNQbOdmKhiTKvjW/ppTKe+Oo0GyOERLl+PEpjI","episode-theme.js":"sha384-QKwQtPEiUMvpN8MWDSrfyri3bsZ0l8BcFiE02ejb2IPKG2e5Obird4NawQvP7ICh","publication-state.js":"sha384-Aqvq/x2zumoGc3jejXQyYEJAvc3uj5x1vPOR1HtRGZRrO0d9cjsL0aFE0kYoZXGI","poetry.js":"sha384-Za0O5tWTp1JpSPFqMkiier50ShNUitrMHNKL7wMKfQ62elXx0drRRdACs3rUFFMh","edition-store.js":"sha384-81a3xN2QrqCqZoqf75NDCK6EcLyyaH/dpz86TKjlD0XcMxua7cvHPkR2/1RhBYMZ","edition-color.js":"sha384-79fHE3SJnQAHHcpXgDor7vdUzkVKeLAK8RYXlSEXK/zJyjBNPP58fPNdoc0FwJnc","reader-navigation.js":"sha384-HvSXeHZstJTu57C2ChU9UBy2KAGKcn8YJRFMcyRHPbGHc2pDs/vfLdUFrCLtiRwT","share-links.js":"sha384-zmy8cTPsZYmdjwYSC1ZpTNKA+j6MIQ7xP1vRuK1GxAzKqHWC4zEJ1LWUrX2sww/3","app.js":"sha384-XH73G10zFeD3RaZ8aGpwEOAmZUCFJtN1z377C/9VSquPROfVO9eCmCqdr6R5nQW0","style.css":"sha384-bLlXF6oAM7WiTVbUHLGzNrQSm1Oft91vmXENhHv4845lpTrHNSBXQgp8yp2xUw37","reader-embed.css":"sha384-6mL+9/QB4YqcHEr3h1i6fHjxMwgdHsrU0DuCeOcjPksLgIkk7Q+0X1iwXW0zYM0f","christmas.css":"sha384-OiKiLM6Tmiv/52jV01n7+N3sw+qUrKsR0iuhM+SLEjd41l4NooJ7AdREJ502lri7","art-pages.css":"sha384-WsUDPMktkkDZSQY2MYQpzvcHkoEteu+cSwIkDlrpDhqaqBpJPhlqlImC7WFW653w","episode-video.css":"sha384-yVym89/E+L2UaMpzz1SjNrCJE9byf/tSfb0nFHIO8qA4YO5J8ja5PA4INR/7FS6P","reader-sync.js":"sha384-YMyElPc+vkJg4u+T+4exZacXvqN14Gzos47ATdCMOu97IDT3TuExS+WbzmvyMdIg","reader-embed.js":"sha384-4gKwxXR7CS1QMt4HFutXa6B+vo4eWnZ8a+5YUh5YRfizSiUmbczE7XxbRcoq4jax","revista-country-presence.js":"sha384-1tklB4bNT969BUs8NAVNYBx/cUIUR0zQIV1o9encoOTQ3vItzTm+2rZGNKOUvkm3"},"v1":{"art-pages.js":"sha384-w+Qpy761ixBGQR2ZqLF42pBYrIVbOh+ZirfZCXzx+ms3OAufZo9Kj9tBC/6w2EkZ","christmas.js":"sha384-iZ7NcXLYrmip7Fj3JZowJ7T9RehzCboRYnzLibKyFVSxFLrfUliXIFPVjyaRh8r6","vendor/page-flip.js":"sha384-L4eWrYFdqQ+LoGA0MMuqLqzV13x7SKkQaqacy4MED8e815dS37tTKlO/6xBEUpZW","audio-player.js":"sha384-GDjszWEiZbBgo++SoNmAS0Glrw082ugkUCkCa9NyuU1df607irHkHl8R+qfOzFHE","trailer-catalog.js":"sha384-t7iBOgVyW/WGUdMJbRRm4S1JNyybtn9Q2HwvVN7c7noC2f1ZU0GB8BZXUi+SyvSp","episode-video.js":"sha384-ehCZDkDLZV4i7tgde/qU43kXS/c3hElKWbaUuqDbZsYAx+vwi8CL4PmV3GcyE3P6","book-trailers.js":"sha384-rPq1TZ+INtyFFVQai1taox46U6//2iwIZFfdmz6SKwjRFtvBXmynbFsIG1W+97Q8","book-gifs.js":"sha384-ej8K+B4mqj+X8H5nRy6ldzQSU7vNUsJi5u0sr91FcX9O9AiSnoUMLLSV74TV7GvF","automatic-background.js":"sha384-NtESSIUQbjssYmBi/YQSoEaOfh1fz4hr1+yLeIvCOI1CV2ECv5LAkKodNlTPolDZ","episode-theme.js":"sha384-FM5qTGdAKlN7aUzQj2hQU5EfgtSdb4bj0PjUka76LS8oKXazd2voCmxOW2DDPgzP","library-catalog.js":"sha384-qMjiPw4dTCiUGI6sHg49Ro1dHQLKA9sqHvvz0n6VILX9Q8BRLal2Ve9YBd79L2f6","publication-state.js":"sha384-bbdAAy8xF0njMyMOAAjYupr5qvdEXPhqCVrnKCI1HdOnTlPI//WD0Qhf2qRj4N1p","poetry.js":"sha384-Za0O5tWTp1JpSPFqMkiier50ShNUitrMHNKL7wMKfQ62elXx0drRRdACs3rUFFMh","edition-store.js":"sha384-WvHmMnPtDRKqXPZIl7zsTMW+/iAxR2mzsNliUZ+8v9TujR/xOkU/xLRGnOKTZFdf","edition-color.js":"sha384-lW9p0mvsGXYDq36nrmtcJcRZdnUA1uxVo2f5YO6aZIOmlqx2CCqTUVP6i+uIf51R","reader-navigation.js":"sha384-HvSXeHZstJTu57C2ChU9UBy2KAGKcn8YJRFMcyRHPbGHc2pDs/vfLdUFrCLtiRwT","share-links.js":"sha384-zmy8cTPsZYmdjwYSC1ZpTNKA+j6MIQ7xP1vRuK1GxAzKqHWC4zEJ1LWUrX2sww/3","app.js":"sha384-VecvgBdNtxWl7H/HPNo+4X0Go2EP+3A1+IrU9Z71ALG4CutA45XtVwTNe0Lc6idQ","style.css":"sha384-8xpPepps/ojHbdmepS4Uwr8+Axo9xGwgd2kA4KPbIbEKe8QJ6Zx7DxEmO63yw/Lp","reader-embed.css":"sha384-6mL+9/QB4YqcHEr3h1i6fHjxMwgdHsrU0DuCeOcjPksLgIkk7Q+0X1iwXW0zYM0f","christmas.css":"sha384-OiKiLM6Tmiv/52jV01n7+N3sw+qUrKsR0iuhM+SLEjd41l4NooJ7AdREJ502lri7","art-pages.css":"sha384-WsUDPMktkkDZSQY2MYQpzvcHkoEteu+cSwIkDlrpDhqaqBpJPhlqlImC7WFW653w","episode-video.css":"sha384-yVym89/E+L2UaMpzz1SjNrCJE9byf/tSfb0nFHIO8qA4YO5J8ja5PA4INR/7FS6P","reader-sync.js":"sha384-YMyElPc+vkJg4u+T+4exZacXvqN14Gzos47ATdCMOu97IDT3TuExS+WbzmvyMdIg","reader-embed.js":"sha384-4gKwxXR7CS1QMt4HFutXa6B+vo4eWnZ8a+5YUh5YRfizSiUmbczE7XxbRcoq4jax","revista-country-presence.js":"sha384-1tklB4bNT969BUs8NAVNYBx/cUIUR0zQIV1o9encoOTQ3vItzTm+2rZGNKOUvkm3"}});
const validId=id=>typeof id==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(id);
const ready=fetch(new URL('motor/manifest.json',base),{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(15000)})
 .then(response=>{if(!response.ok)throw Error('Manifesto indisponível.');return response.json()})
 .then(manifest=>{
  if(manifest.version!==1||!Array.isArray(manifest.engines)||!manifest.engines.length||manifest.engines[0].from!=='2026-12'||manifest.engines.some((v,i)=>!validId(v.from)||!/^v[1-9][0-9]*$/.test(v.name)||!Object.hasOwn(integrity,v.name)||i>0&&manifest.engines[i-1].from>=v.from)||new Set(manifest.engines.map(v=>v.name)).size!==manifest.engines.length)throw Error('Manifesto de apresentação inválido.');
  versions=Object.freeze(manifest.engines.map(v=>Object.freeze({from:v.from,name:v.name})));return true;
 }).catch(()=>false);
async function requireManifest(){if(!await ready)throw Error('Não foi possível confirmar a versão de apresentação da revista.');}

function versionFor(id){if(validId(id)&&id<'2026-12')return 'legacy';if(!versions.length)throw Error('Versão de apresentação não confirmada.');if(!validId(id))return versions.at(-1).name;return versions.filter(v=>v.from<=id).at(-1)?.name||'legacy'}
const currentVersion=()=>location.pathname.match(/\/motor\/(v[0-9]+)\//)?.[1]||'legacy';
async function routePublic(id,resetPage=false){
 if(!validId(id)||location.origin!==base.origin)return false;
 if(id>='2026-12')await requireManifest();
 const target=versionFor(id);
 if(target===currentVersion())return false;
 const file=location.pathname.endsWith('/edicao-atual.html')?'edicao-atual.html':location.pathname.endsWith('/leitor.html')?'leitor.html':'index.html';
 const url=new URL((target==='legacy'?'':'motor/'+target+'/')+file,base);
 const params=new URLSearchParams(location.hash.slice(1));
 const page=!resetPage&&params.get('edicao')===id?params.get('pagina')||'1':'1';
 url.search=location.search;url.hash=new URLSearchParams({edicao:id,pagina:page}).toString();
 location.replace(url.href);return true;
}
const modernScripts=['art-pages.js','christmas.js','vendor/page-flip.js','audio-player.js','trailer-catalog.js','episode-video.js','book-trailers.js','book-gifs.js','automatic-background.js','episode-theme.js','library-catalog.js','publication-state.js','poetry.js','edition-store.js','edition-color.js','reader-navigation.js','share-links.js','app.js'];
const legacyScripts=modernScripts.filter(path=>path!=='library-catalog.js');
function engineURL(version,path){return new URL((version==='legacy'?'':'motor/'+version+'/')+path,base).href}
function css(url,hash){return new Promise((resolve,reject)=>{const node=document.createElement('link');node.rel='stylesheet';node.href=url;node.integrity=hash;node.crossOrigin='anonymous';node.onload=resolve;node.onerror=()=>reject(Error('Não foi possível carregar a folha de apresentação.'));document.head.append(node)})}
function js(url,hash){return new Promise((resolve,reject)=>{const node=document.createElement('script');node.src=url;node.integrity=hash;node.crossOrigin='anonymous';node.async=false;node.onload=resolve;node.onerror=()=>reject(Error('Não foi possível carregar o motor da revista.'));document.body.append(node)})}
let loading=null,active=null;
function load(version,mode){
 if(!['legacy',...versions.map(v=>v.name)].includes(version))return Promise.reject(Error('Versão de apresentação inválida.'));
 if(loading){if(version!==active)return Promise.reject(Error('A edição utiliza outra versão. Reabra a pré-visualização.'));return loading}
 active=version;document.documentElement.dataset.readerEngine=version;
 loading=(async()=>{
  const styles=['style.css',...(mode==='public'&&document.body.classList.contains('embedded-reader')?['reader-embed.css']:[]),'art-pages.css','christmas.css','episode-video.css'];
  const hash=path=>{const value=integrity[version]?.[path];if(!value)throw Error('Ficheiro de apresentação não verificado.');return value};
  await Promise.all(styles.map(path=>css(engineURL(version,path),hash(path))));
  for(const path of (version==='legacy'?legacyScripts:modernScripts)){
   await js(engineURL(version,path),hash(path));
  }
  if(mode==='public'){
   await js(engineURL(version,'reader-sync.js'),hash('reader-sync.js'));
   if(document.body.classList.contains('embedded-reader'))await js(engineURL(version,'reader-embed.js'),hash('reader-embed.js'));
   await js(engineURL(version,'revista-country-presence.js'),hash('revista-country-presence.js'));
  }
  return version;
 })();
 return loading;
}
function showFailure(error){const hint=document.getElementById('hint');if(hint)hint.textContent=error.message+' Atualize a página e tente novamente.';else throw error}
async function loadPublic(){try{await requireManifest();return await load(currentVersion(),'public')}catch(error){showFailure(error)}}
async function loadPreview(){try{const q=new URLSearchParams(location.search),id=q.get('edicao')||new URLSearchParams(location.hash.slice(1)).get('edicao');if(!validId(id)||id>='2026-12')await requireManifest();return await load(versionFor(id),'preview')}catch(error){showFailure(error)}}
async function loadReview(id){if(!validId(id)||id>='2026-12')await requireManifest();return load(versionFor(id),'review')}
root.RevistaReaderEngine={versionFor,routePublic,engineURL,loadPublic,loadPreview,loadReview,publicBase:base.href};
})(window);
