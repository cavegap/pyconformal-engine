/* Portable experiment records. No account, storage service or external request. */
(() => {
  'use strict';
  const init = () => {
    const study = window.PyConformalStudy;
    const root = document.querySelector('.lab-tools');
    if (!study || !root) return;
    const es = document.documentElement.lang === 'es';
    const text = (en, spanish) => es ? spanish : en;
    const status = root.querySelector('.lab-status');
    const controls = [...document.querySelectorAll('.interactive-workspace input[id],.interactive-workspace select[id]')];
    const modes = [...document.querySelectorAll('button[data-map],button[data-view],#geometry,#electrostatics,button[data-prevertex="inf"]')];
    const label = input => { const copy=input.closest('label')?.cloneNode(true); copy?.querySelectorAll('input,select,output,.control-value').forEach(e=>e.remove()); return (copy?.textContent || input.id).replace(/\s+/g,' ').trim().replace(/\s*[=:]$/,''); };
    const version = 'pyconformal-case/1';
    let saved = null;
    const field = (element, value) => { element.textContent = value; return element; };
    const say = value => { status.textContent = value; };
    function capture() {
      return {schema:version,case:study.slug,model:study.version,
        inputs:Object.fromEntries(controls.map(e=>[e.id,e.type==='checkbox'?e.checked:e.value])),
        modes:modes.filter(e=>e.getAttribute('aria-pressed')==='true').map(e=>modes.indexOf(e)),
        extra:window.PyConformalCase?.capture() || {}};
    }
    function validate(record) {
      if (!record || record.schema!==version || record.case!==study.slug || record.model!==study.version ||
          !record.inputs || typeof record.inputs!=='object' || !Array.isArray(record.modes)) throw Error('record');
      for(const e of controls) {
        if (!Object.hasOwn(record.inputs,e.id)) throw Error('input');
        const v=record.inputs[e.id];
        if(e.type==='checkbox') { if(typeof v!=='boolean') throw Error('checkbox'); }
        else if(e.tagName==='SELECT') { if(![...e.options].some(o=>o.value===v)) throw Error('option'); }
        else if(typeof v!=='string' || v.trim()==='' || !Number.isFinite(Number(v)) ||
          (e.min!==''&&Number(v)<Number(e.min)) || (e.max!==''&&Number(v)>Number(e.max))) throw Error('range');
      }
      // Native controls sanitize or round values: reject silently altered shared points.
      for(const e of controls.filter(e=>e.type!=='checkbox'&&e.tagName!=='SELECT')) {const probe=e.cloneNode();probe.value=record.inputs[e.id];if(probe.value===''||Number(probe.value)!==Number(record.inputs[e.id]))throw Error('number');}
      if(record.modes.some(i=>!Number.isInteger(i)||i<0||i>=modes.length)) throw Error('mode');
      window.PyConformalCase?.validate(record.extra,record.inputs);
      return record;
    }
    function restore(record) {
      validate(record);
      for(const e of controls) {
        if(e.type==='checkbox') e.checked=record.inputs[e.id]; else e.value=record.inputs[e.id];
        e.dispatchEvent(new Event('input',{bubbles:true}));
        e.dispatchEvent(new Event('change',{bubbles:true}));
      }
      // Restore discrete modes after inputs, which may clear an infinity selection.
      for(const i of record.modes) modes[i].click();
      window.PyConformalCase?.restore(record.extra);
    }
    function readings() {
      if(window.PyConformalCase?.readings)return window.PyConformalCase.readings();
      return [...document.querySelectorAll('.live-results dd,.live-results output,.live-results p[id],.visual-stage small[id],.visual-stage output[id]')]
        .filter(e=>e.textContent.trim()&&!e.closest('[hidden]'))
        .map(e=>[e.previousElementSibling?.tagName==='DT'?e.previousElementSibling.textContent:e.getAttribute('aria-label')||e.closest('figure')?.querySelector('figcaption')?.textContent||text('Interpretation','Interpretación'),e.textContent.trim()]);
    }
    function rows(record=capture(), results=readings()) {
      return [['case',record.case],['model',record.model],['schema',record.schema],['url',caseURL(record)],
        ...controls.map(e=>[label(e),String(record.inputs[e.id])]),['extra_state',JSON.stringify(record.extra)],
        ['display_modes',JSON.stringify(record.modes)],
        [text('Display','Vista'),record.modes.map(i=>modes[i].textContent.trim()).join(' · ')||'—'],
        ...(window.PyConformalCase?.describe?.(record.extra)||[]),...results];
    }
    function caseURL(record) {
      const url=new URL(location.href); url.searchParams.set('lang',es?'es':'en');
      url.searchParams.set('case',JSON.stringify(record)); url.hash=''; return url.href;
    }
    function csv(rows) {
      // Quote fields and neutralize spreadsheet formulas in exported text cells.
      return '\ufeff'+rows.map(row=>row.map(v=>{
        let s=String(v); if(/^[=+@\t\r]/.test(s)||(/^-/ .test(s)&&!Number.isFinite(Number(s)))) s="'"+s;
        return '"'+s.replace(/"/g,'""')+'"';
      }).join(',')).join('\r\n');
    }
    function download(blob,name) {
      const url=URL.createObjectURL(blob),a=document.createElement('a'); a.href=url;a.download=name;a.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    }
    const comparison=root.querySelector('.lab-comparison');
    let shareChanged=false;
    function syncLinks(record) {
      for(const link of document.querySelectorAll('.language-picker a')) {
        const target=new URL(link.href);target.searchParams.set('case',JSON.stringify(record));
        link.setAttribute('href',target.pathname+target.search+target.hash);
      }
      const box=root.querySelector('.lab-share');
      if(!box.hidden) {
        const url=caseURL(record);
        if(box.querySelector('input').value!==url) {
          box.querySelector('input').value=url;
          if(!shareChanged)say(text('Inputs changed. Copy the case link again to share this version.','Los parámetros cambiaron. Copia de nuevo el enlace para compartir esta versión.'));
          shareChanged=true;
        }
      }
    }
    function difference(a,b) {
      const scalar=value=>{
        const match=String(value).trim().match(/^([+−-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(.*)$/);
        if(!match||!['','mm','m','pF','pF/m','pF/mm','F','F/m','Ω','°','°C','c','V','×','%'].includes(match[2]))return null;
        const number=Number(match[1].replace('−','-'));return Number.isFinite(number)?{number,unit:match[2]}:null;
      };
      const x=scalar(a),y=scalar(b);
      if(!x||!y||x.unit!==y.unit)return '—';
      const delta=y.number-x.number;
      if(delta===0)return '0'+(x.unit?' '+x.unit:'');
      const format=new Intl.NumberFormat(es?'es':'en',{maximumSignificantDigits:4,signDisplay:'exceptZero'});
      const change=Math.abs(delta)<.0001?delta.toExponential(3):format.format(delta);
      const ratioUnits=['mm','m','pF','pF/m','pF/mm','F','F/m','Ω','c','V','×'];
      const relative=ratioUnits.includes(x.unit)&&x.number>0&&y.number>=0?' ('+format.format(100*delta/x.number)+' %)':'';
      return change+(x.unit?' '+x.unit:'')+relative;
    }
    function compare(announce=true) {
      if(!saved) { say(text('Keep case A first, then change a parameter.','Guarda primero el caso A y después cambia un parámetro.'));return; }
      comparison.replaceChildren();comparison.hidden=false;
      try{validate(capture());}catch{
        comparison.append(field(document.createElement('p'),text('A is kept. Correct the current inputs to compare B.','A se conserva. Corrige los parámetros actuales para comparar B.')));return;
      }
      const table=document.createElement('table'),head=document.createElement('tr');
      const caption=field(document.createElement('caption'),text('A stays fixed. B and its changes update as you experiment.','A queda fijo. B y sus cambios se actualizan al experimentar.'));table.append(caption);
      for(const value of [text('Parameter or reading','Parámetro o lectura'),'A',text('B · current','B · actual'),text('Change B − A','Cambio B − A')]){
        const th=field(document.createElement('th'),value);th.scope='col';head.append(th);
      }
      const thead=document.createElement('thead');thead.append(head);table.append(thead);
      const body=document.createElement('tbody'),current=rows(),old=new Map(saved.rows);
      for(const [name,value] of current.filter(([n])=>!['url','schema','case','model','extra_state','display_modes'].includes(n))) {
        const before=old.get(name)??'—',tr=document.createElement('tr');tr.dataset.changed=String(before!==value);
        const heading=field(document.createElement('th'),name);heading.scope='row';tr.append(heading);
        for(const v of [before,value,difference(before,value)])tr.append(field(document.createElement('td'),v));
        body.append(tr);
      }
      table.append(body);comparison.append(table);
      if(announce)say(text('Comparison open. A stays fixed while you change B.','Comparación abierta. A queda fijo mientras cambias B.'));
    }
    function report() {
      const record=validate(capture());
      pythonCode();
      const current=rows(record),omit=new Set(['url','schema','case','model','extra_state','display_modes']);
      const visible=entries=>entries.filter(([name])=>!omit.has(name));
      const section=(heading,lines)=>['',heading,'-'.repeat(heading.length),...lines];
      const question=document.querySelector('.study-question p')?.textContent.trim()||'';
      const reference=document.querySelector('.study-evidence p')?.textContent.trim()||'';
      const lines=['PyConformal · '+document.querySelector('h1').textContent.trim(),
        text('Model record','Registro del modelo')+': '+study.version,
        text('Language','Idioma')+': '+document.documentElement.lang,
        ...section(text('Question','Pregunta'),[question]),
        ...section(text('Current case B','Caso actual B'),visible(current).map(([name,value])=>name+': '+value)),
        ...section(text('Reproduce B','Reproducir B'),[caseURL(record)])];
      if(saved) {
        const old=new Map(saved.rows);
        lines.push(...section(text('Kept case A','Caso A guardado'),visible(saved.rows).map(([name,value])=>name+': '+value)),
          ...section(text('Reproduce A','Reproducir A'),[caseURL(saved.record)]),
          ...section(text('Changes B − A','Cambios B − A'),visible(current).map(([name,value])=>
            name+': A = '+(old.get(name)??'—')+' | B = '+value+' | '+text('change','cambio')+' = '+difference(old.get(name)??'—',value))));
      } else lines.push('',text('No A was kept. This report contains the current case only.','No se guardó A. Este informe contiene solo el caso actual.'));
      lines.push(...section(text('Model checkpoint and scope','Referencia y alcance del modelo'),[reference,
        text('Readings use the displayed precision. A model checkpoint is not an independent validation of this run.','Las lecturas usan la precisión mostrada. La referencia del modelo no es una validación independiente de esta ejecución.')]));
      const code=document.querySelector('.lab-python code')?.textContent.trim();
      if(code)lines.push(...section(text('Python · current inputs B','Python · parámetros actuales B'),[
        text('Install this checkout with python -m pip install -e .','Instala esta copia con python -m pip install -e .'),code]));
      const links=[...document.querySelectorAll('.study-evidence a')].map(a=>a.textContent.trim()+': '+a.href);
      lines.push(...section(text('Model and reproduction notes','Notas del modelo y reproducción'),links));
      return lines.join('\n')+'\n';
    }
    function figureLayout(width,height) {
      if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)throw Error('dimensions');
      const ratio=Math.min(1028/width,680/height);return {width:width*ratio,height:height*ratio};
    }
    const visible=element=>Boolean(element&&!element.closest('[hidden]')&&element.getClientRects().length);
    const cleanText=element=>element.textContent.replace(/\s+/g,' ').trim();
    function legendEntries(element){
      if(!visible(element))return [];
      const spans=[...element.children].filter(child=>child.tagName==='SPAN');
      if(!spans.length)return cleanText(element)?[{text:cleanText(element)}]:[];
      return spans.filter(visible).map(child=>{
        const icon=child.querySelector('i'),style=getComputedStyle(icon||child,icon?null:'::before');
        let color=style.backgroundColor;
        if(!color||color==='transparent'||color==='rgba(0, 0, 0, 0)')color=Number.parseFloat(style.borderTopWidth)>0?style.borderTopColor:null;
        return {text:cleanText(child),color,dashed:style.borderTopStyle==='dashed'};
      }).filter(entry=>entry.text);
    }
    function composeFigure(){
      const record=validate(capture());
      const canvases=window.PyConformalCase?.figure?.() || [...document.querySelectorAll('.visual-stage canvas')].filter(c=>c.width&&c.height&&visible(c));
      if(!canvases.length)throw Error('canvas');
      const scale=2,width=1100,pad=36,lineHeight=24;
      const measure=document.createElement('canvas').getContext('2d');measure.font='16px sans-serif';
      const wrap=(line,available=width-2*pad)=>{
        const result=[];let current='';
        for(const character of String(line)){if(measure.measureText(current+character).width>available){const space=current.lastIndexOf(' ');result.push(space>0?current.slice(0,space):current);current=space>0?current.slice(space+1):'';}current+=character;}
        result.push(current);return result;
      };
      const source=new URL(location.href);source.search='';source.hash='';
      const header=[document.querySelector('h1')?.textContent,`PyConformal · ${study.version}`,
        text('Inputs','Parámetros')+': '+controls.map(e=>`${label(e)}: ${e.tagName==='SELECT'?e.selectedOptions[0].textContent.trim():e.type==='checkbox'?text(e.checked?'on':'off',e.checked?'activado':'desactivado'):e.value}`).join(' · '),
        ...rows(record).filter(([name])=>[text('Display','Vista')].includes(name)).map(r=>r.join(': ')),
        ...(window.PyConformalCase?.describe?.(record.extra)||[]).map(r=>r.join(': ')),
        ...readings().map(r=>r.join(': ')),source.href,
        text('Reproduce this case with its CSV or shared link.','Reproduce este caso con su CSV o enlace compartido.')].flatMap(value=>wrap(value));
      const prepare=entries=>entries.map(entry=>({...entry,lines:wrap(entry.text,width-2*pad-(entry.color?28:0))}));
      const entriesHeight=entries=>entries.reduce((sum,entry)=>sum+entry.lines.length*lineHeight,0);
      const panels=canvases.map(canvas=>{
        const figure=canvas.closest('figure'),caption=figure?.querySelector('figcaption');
        const title=wrap(caption?cleanText(caption):canvas.getAttribute('aria-label')||canvas.id);
        const notes=figure?[...figure.querySelectorAll('.diagram-key,.view-note,.thermal-note,small')].filter(node=>!node.closest('figcaption')).flatMap(legendEntries):[];
        return {canvas,title,notes:prepare(notes),layout:figureLayout(canvas.width,canvas.height)};
      });
      const globalNotes=[...document.querySelectorAll('.visual-stage>.tangent-key,.visual-stage>.legend,.visual-stage>.angle-key,.visual-stage>.window-note,#field-legend,.guide-limit')].flatMap(legendEntries);
      const scaleKey=document.getElementById('scale-key');let colorScale=null;
      if(visible(scaleKey)){
        const bar=scaleKey.querySelector('.bar'),box=bar?.getBoundingClientRect(),colors=bar?getComputedStyle(bar).backgroundImage.match(/rgba?\([^)]+\)|#[a-f0-9]{3,8}/gi):null;
        if(colors?.length>1&&box.width){
          colorScale={colors,ticks:[...scaleKey.querySelectorAll('.key span')].map((span,index,array)=>{const r=span.getBoundingClientRect();return {text:cleanText(span),position:index===0?0:index===array.length-1?1:(r.left+r.width/2-box.left)/box.width};})};
          if(bar.getAttribute('aria-label'))globalNotes.push({text:bar.getAttribute('aria-label')});
        }
        for(const note of scaleKey.querySelectorAll('p'))if(visible(note))globalNotes.push({text:cleanText(note)});
      }
      const notes=prepare(globalNotes),height=pad*2+header.length*lineHeight+
        panels.reduce((sum,panel)=>sum+54+panel.title.length*lineHeight+panel.layout.height+entriesHeight(panel.notes),0)+
        (notes.length?40+entriesHeight(notes):0)+(colorScale?72:0);
      const image=document.createElement('canvas');image.width=width*scale;image.height=Math.ceil(height*scale);
      image.dataset.panels=String(panels.length);image.dataset.legendEntries=String(notes.length+panels.reduce((sum,panel)=>sum+panel.notes.length,0));
      const ctx=image.getContext('2d');ctx.scale(scale,scale);ctx.fillStyle='#f8f1e3';ctx.fillRect(0,0,width,height);ctx.font='16px sans-serif';ctx.fillStyle='#0a4f3c';let y=pad;
      const paintEntries=entries=>{for(const entry of entries){
        if(entry.color){ctx.save();ctx.strokeStyle=entry.color;ctx.fillStyle=entry.color;ctx.lineWidth=4;if(entry.dashed)ctx.setLineDash([5,3]);ctx.beginPath();ctx.moveTo(pad,y-5);ctx.lineTo(pad+18,y-5);ctx.stroke();ctx.restore();}
        ctx.fillStyle='#0a4f3c';for(const line of entry.lines){ctx.fillText(line,pad+(entry.color?28:0),y);y+=lineHeight;}
      }};
      for(const line of header){ctx.fillText(line,pad,y);y+=lineHeight;}
      for(const panel of panels){y+=24;for(const line of panel.title){ctx.fillText(line,pad,y);y+=lineHeight;}y+=6;ctx.drawImage(panel.canvas,pad+(width-2*pad-panel.layout.width)/2,y,panel.layout.width,panel.layout.height);y+=panel.layout.height+20;paintEntries(panel.notes);}
      if(notes.length){y+=24;ctx.font='600 16px sans-serif';ctx.fillText(text('Reading the figure and model limits','Lectura de la figura y límites del modelo'),pad,y);y+=lineHeight;ctx.font='16px sans-serif';paintEntries(notes);}
      if(colorScale){y+=12;const barWidth=500,gradient=ctx.createLinearGradient(pad,0,pad+barWidth,0);colorScale.colors.forEach((color,i)=>gradient.addColorStop(i/(colorScale.colors.length-1),color));ctx.fillStyle=gradient;ctx.fillRect(pad,y,barWidth,16);ctx.fillStyle='#0a4f3c';for(const [i,tick] of colorScale.ticks.entries()){ctx.textAlign=i===0?'left':i===colorScale.ticks.length-1?'right':'center';ctx.fillText(tick.text,pad+tick.position*barWidth,y+40);}ctx.textAlign='start';}
      return image;
    }
    async function figure(){
      const image=composeFigure(),blob=await new Promise(resolve=>image.toBlob(resolve,'image/png'));if(!blob)throw Error('png');
      download(blob,study.slug+'.png');say(text('Figure downloaded with inputs, legends and model record.','Figura descargada con parámetros, leyendas y registro del modelo.'));
    }
    const parameters=document.querySelector('.parameter-controls');
    const toggle=document.createElement('button');toggle.type='button';toggle.className='mobile-controls-toggle';
    const compactViewport=matchMedia('(max-width:760px)');
    function setControlsCollapsed(collapsed){
      parameters.classList.toggle('is-collapsed',collapsed);
      toggle.setAttribute('aria-expanded',String(!collapsed));
      toggle.textContent=collapsed?text('Controls · expand','Controles · desplegar'):text('Controls · collapse','Controles · contraer');
    }
    setControlsCollapsed(compactViewport.matches);
    compactViewport.addEventListener('change',event=>setControlsCollapsed(event.matches));
    toggle.addEventListener('click',()=>setControlsCollapsed(!parameters.classList.contains('is-collapsed')));
    parameters.prepend(toggle);
    const initial=capture();
    for(const button of root.querySelectorAll('[data-lab]')) button.addEventListener('click',async()=>{
      try {
        const action=button.dataset.lab;
        if(action==='share') {
          shareChanged=false;const link=caseURL(validate(capture())),box=root.querySelector('.lab-share');box.hidden=false;box.querySelector('input').value=link;
          try{await navigator.clipboard.writeText(link);say(text('Case link copied.','Enlace del caso copiado.'));}
          catch{box.querySelector('input').select();say(text('Copy the selected link.','Copia el enlace seleccionado.'));}
        } else if(action==='save') {
          const record=validate(capture());saved={record,rows:rows(record)};root.querySelector('[data-lab=restore]').disabled=false;
          if(!comparison.hidden)compare(false);
          say(text('A saved for this visit. Change inputs and compare.','A guardado durante esta visita. Cambia parámetros y compara.'));
        } else if(action==='compare') compare();
        else if(action==='restore') {restore(saved.record);say(text('Case A restored.','Caso A restaurado.'));}
        else if(action==='reset') {restore(initial);say(text('Initial case restored.','Caso inicial restaurado.'));}
        else if(action==='csv') {
          validate(capture()); const record=validate(capture()),sweep=window.PyConformalCase?.csv?.(record,caseURL(record));
          download(new Blob([csv(sweep||rows())],{type:'text/csv;charset=utf-8'}),study.slug+'.csv');
          say(text('CSV downloaded.','CSV descargado.'));
        } else if(action==='report') {
          download(new Blob([report()],{type:'text/plain;charset=utf-8'}),study.slug+'-report.txt');
          say(text('Report downloaded with the current case and any kept A. Download the figure separately to accompany it.','Informe descargado con el caso actual y A si estaba guardado. Descarga la figura por separado para acompañarlo.'));
        } else if(action==='png') {validate(capture());await figure();}
      } catch {say(text('Check the inputs. The action could not be completed; no configuration was saved.','Revisa los parámetros. No se pudo completar la acción; no se guardó una configuración.'));}
    });
    function pythonCode() {
      const val=id=>Number(document.getElementById(id)?.value),z=()=>`complex(${val('real')}, ${val('imag')})`;
      const output=document.querySelector('.lab-python');
      try{validate(capture());}catch{output.hidden=true;return;}
      let code='';
      if(study.slug==='coplanar-sensor'||study.slug==='sensor-sensitivity') code=`from pyconformal.sc import coplanar_sensor_capacitance\n\nc_per_m = coplanar_sensor_capacitance(${val('width')}, ${val('gap')}, eps_r=${val('permittivity')})\nprint(c_per_m, "F/m")\nprint(c_per_m * ${val('length')}e-3, "F")`;
      if(study.slug==='sensor-sensitivity') code+=`\n\nimport numpy as np\nfor gap_mm in np.linspace(${val('gap-min')}, ${val('gap-max')}, 81):\n    c = coplanar_sensor_capacitance(${val('width')}, gap_mm, eps_r=${val('permittivity')})\n    print(gap_mm, c * ${val('length')}e9)  # mm, pF`;
      if(study.slug==='coplanar-waveguide') code=`from pyconformal.sc import coplanar_waveguide\n\nprint(coplanar_waveguide(${val('width')}, ${val('gap')}, eps_r=${val('permittivity')}))\n# Width and gap use the same length unit.`;
      if(study.slug==='disk-to-halfplane') {
        const input=val('radius')===1&&Math.abs(val('angle'))%360===180?'complex(-1, 0)':`rect(${val('radius')}, radians(${val('angle')}))`;
        code=`from cmath import rect\nfrom math import radians\nfrom pyconformal.mobius import disk_to_upper_half_plane\n\nz = ${input}\nprint(disk_to_upper_half_plane(z))`;
      }
      if(study.slug==='exponential-map') code=`from cmath import exp\nfrom math import radians\n\nz = complex(${val('real')}, radians(${val('angle')}))\nprint(exp(z))`;
      if(study.slug==='square-map') code=`z = ${z()}\nprint(z ** 2)\nprint(2 * z)  # derivative`;
      if(study.slug==='schwarz-christoffel-square') code=`from pyconformal.sc import upper_half_plane_to_square\n\nz = ${document.querySelector('[data-prevertex="inf"][aria-pressed="true"]')?'complex(float("inf"), 0)':z()}\nprint(upper_half_plane_to_square(z))`;
      if(study.slug==='schwarz-christoffel-heat') code=`from pyconformal.sc import upper_half_plane_to_square, square_heat_temperature\n\nz = ${z()}\nw = upper_half_plane_to_square(z)\nprint(w, square_heat_temperature(z))`;
      if(study.slug==='mobius-lab')code=window.PyConformalCase.python();
      const panel=document.querySelector('.lab-python');panel.hidden=!code;panel.querySelector('code').textContent=code;
    }
    let pending=false;
    const update=()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{
      pending=false;pythonCode();
      try{syncLinks(validate(capture()));}catch{/* Invalid edits must not replace a valid language link. */}
      if(saved&&!comparison.hidden)compare(false);
    });};
    document.addEventListener('input',update);document.addEventListener('change',update);document.addEventListener('click',update);document.addEventListener('pointerup',update);document.addEventListener('pointermove',event=>{if(event.buttons)update();});document.addEventListener('keyup',update);
    for(const link of document.querySelectorAll('.language-picker a'))link.addEventListener('click',()=>{try{syncLinks(validate(capture()));}catch{}},{capture:true});
    const query=new URL(location.href).searchParams.get('case');
    if(query) {
      try {if(query.length>14000)throw Error('size');restore(JSON.parse(query));say(text('Shared case restored.','Caso compartido restaurado.'));}
      catch{say(text('The shared case is incompatible or contains invalid inputs. The initial case is shown.','El caso compartido es incompatible o contiene parámetros no válidos. Se muestra el caso inicial.'));}
    }
    pythonCode();syncLinks(validate(capture()));
    // Read-only/export surface used by the numerical regression checks.
    window.PyConformalLab=Object.freeze({capture,validate,csv,rows,caseURL,figureLayout,composeFigure,report});
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);else init();
})();
