/* Generate the no-JavaScript SVG fallback from the exact live preview scenes. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=process.cwd(),context={document:{readyState:'loading',addEventListener(){}},console};
context.window=context;vm.createContext(context);
for(const file of ['examples/assets/js/sc-square.js','examples/assets/js/peirce-map.js','examples/assets/js/sensor-sensitivity-model.js','examples/assets/js/riemann-torus-math.js','examples/assets/js/surface-models.js','examples/assets/js/gallery-preview.js']){
 vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file,timeout:5000});
}
const escape=value=>String(typeof value==='number'?Number(value.toFixed(4)):value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const svg=slug=>'<svg viewBox="0 0 360 160" aria-hidden="true" focusable="false">'+context.GalleryPreviews.scene(slug,0).nodes.map(node=>{
 const attrs=Object.entries(node.attrs).map(([key,value])=>key+'="'+escape(value)+'"').join(' ');
 return node.text===undefined?'<'+node.tag+' '+attrs+'/>':'<'+node.tag+' '+attrs+'>'+escape(node.text)+'</'+node.tag+'>';
}).join('')+'</svg>';
const file=path.join(root,'examples/index.html'),source=fs.readFileSync(file,'utf8');let count=0;
const updated=source.replace(/(<div class="(?:card|figure)-preview"[^>]*data-model="([^"]+)"[^>]*>)[\s\S]*?(<\/div>)/g,(_,start,slug,end)=>{count++;return start+svg(slug)+end;});
if(count!==23)throw Error('Expected 18 cases and five companion figures, got '+count);
if(process.argv.includes('--write')){fs.writeFileSync(file,updated);console.log('Generated 23 mathematical gallery previews.');}
else{if(updated!==source)throw Error('Stale gallery fallbacks: node scripts/build_gallery_previews.cjs --write');console.log('All 23 gallery fallbacks match the live preview models.');}
