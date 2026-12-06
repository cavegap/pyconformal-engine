/* Progressive enhancement: copy exact code, never execute it. */
(() => {
 const init=()=>{
  const main=document.querySelector('main.document');if(!main)return;
  main.classList.add('repro-document');
  const es=document.documentElement.lang==='es',word=(en,spanish)=>es?spanish:en;
  for(const [index,pre] of [...main.querySelectorAll('pre')].entries()){
   const code=pre.querySelector('code');if(!code)continue;
   const block=document.createElement('div');block.className='command-block';pre.before(block);block.append(pre);
   const tools=document.createElement('div');tools.className='command-tools';
   const label=document.createElement('span');label.textContent=code.classList.contains('language-powershell')?'PowerShell':code.classList.contains('language-bash')?'Bash / PowerShell':word('Text','Texto');
   if(code.textContent.startsWith('source ')||code.textContent.startsWith('MPLBACKEND='))label.textContent='Bash / zsh';
   const button=document.createElement('button');button.type='button';button.textContent=word('Copy','Copiar');button.setAttribute('aria-label',word('Copy block ','Copiar bloque ')+(index+1));
   const status=document.createElement('span');status.className='command-status';status.setAttribute('role','status');
   button.addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(code.textContent);status.textContent=word('Copied','Copiado');}
    catch{code.tabIndex=0;code.focus();const range=document.createRange();range.selectNodeContents(code);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);status.textContent=word('Selected. Copy with your keyboard.','Seleccionado. Copia con el teclado.');}
   });
   tools.append(label,button,status);block.prepend(tools);
  }
  const table=[...main.querySelectorAll('table')].find(t=>t.querySelector('thead')?.textContent.includes(word('Direct local scripts','Scripts locales directos')));
  if(table){table.classList.add('repro-inventory');const headings=[...table.querySelectorAll('thead th')].map(th=>th.textContent);for(const row of table.querySelectorAll('tbody tr'))[...row.cells].forEach((cell,i)=>cell.dataset.label=headings[i]);}
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
