/* Native language paths take precedence over remembered preferences. */
(() => {
 const current=document.documentElement.lang,url=new URL(location.href),explicit=url.searchParams.get('lang');
 try {localStorage.setItem('pyconformal-language',explicit==='es'||explicit==='en'?explicit:current);}catch{}
 document.addEventListener('DOMContentLoaded',()=>{
  const links=[...document.querySelectorAll('.language-picker a')];
  for(const link of links){const target=new URL(link.href);for(const [key,value] of url.searchParams)if(key!=='lang')target.searchParams.set(key,value);target.hash=location.hash;link.setAttribute('href',target.pathname+target.search+target.hash);}
  if((explicit==='es'||explicit==='en')&&explicit!==current){const target=links.find(a=>a.lang===explicit);if(target)location.replace(target.href);}
 });
})();
