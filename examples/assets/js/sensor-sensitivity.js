/* Homogeneous two-strip model: 81 geometries, with a centered sensitivity. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id),canvas=$('sweep');
  const es=document.documentElement.lang==='es',t=(a,b)=>es?b:a;
  let samples=[];
  function tickLabels(values) {
    for(let precision=3;precision<=16;precision++) {
      const labels=values.map(value=>value!==0&&(Math.abs(value)<.01||Math.abs(value)>=1e4)?value.toExponential(precision-1):String(Number(value.toPrecision(precision))));
      if(new Set(labels).size===values.length||precision===16)return labels;
    }
  }
  const reading=value=>value!==0&&(Math.abs(value)<1e-4||Math.abs(value)>=1e6)?value.toExponential(4):value.toFixed(4);
  const {capacitance,study}=SensorSensitivityModel;
  function drawCurve(canvas,w,h,ratio,result,values) {
    const samples=result.rows;
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    const ctx=canvas.getContext('2d');ctx.scale(ratio,ratio);ctx.fillStyle='#fffdf7';ctx.fillRect(0,0,w,h);
    const left=60,right=w-18,top=28,bottom=h-52,min=values[1],max=values[2],peak=samples[0][1]*1.1;
    const xy=([g,c])=>[left+(g-min)/(max-min)*(right-left),bottom-c/peak*(bottom-top)];
    ctx.strokeStyle='#d9cdb8';ctx.fillStyle='#243e36';ctx.font='13px sans-serif';
    const yTicks=tickLabels(Array.from({length:5},(_,j)=>peak*j/4));
    for(let j=0;j<=4;j++){const c=peak*j/4,y=xy([min,c])[1];ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();ctx.fillText(yTicks[j],4,y+4);}
    ctx.fillText('C (pF)',4,16);ctx.fillText(t('Gap g (mm)','Separación g (mm)'),left,bottom+42);
    const xTicks=tickLabels(Array.from({length:5},(_,j)=>min+(max-min)*j/4));
    const widest=Math.max(...xTicks.map(label=>ctx.measureText(label).width));
    const stride=widest*4+24<=right-left?1:widest*2+12<=right-left?2:4;
    for(let j=0;j<=4;j+=stride){const g=min+(max-min)*j/4,x=xy([g,0])[0],label=xTicks[j],size=ctx.measureText(label).width;ctx.fillText(label,Math.max(4,Math.min(w-size-4,x-size/2)),bottom+20);}
    ctx.strokeStyle='#0a4f3c';ctx.lineWidth=2.5;ctx.beginPath();samples.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...xy(p)));ctx.stroke();
    const local=.09*(max-min),ends=[Math.max(min,values[5]-local),Math.min(max,values[5]+local)];
    ctx.save();ctx.beginPath();ctx.rect(left,top,right-left,bottom-top);ctx.clip();ctx.strokeStyle='#9d472a';ctx.lineWidth=2.5;ctx.setLineDash([7,4]);ctx.beginPath();
    ends.forEach((g,i)=>ctx[i?'lineTo':'moveTo'](...xy([g,result.C+result.slope*(g-values[5])])));ctx.stroke();ctx.restore();
    const p=xy([values[5],result.C]);ctx.beginPath();ctx.arc(...p,10,0,2*Math.PI);ctx.fillStyle='#fffdf7';ctx.fill();ctx.beginPath();ctx.arc(...p,7,0,2*Math.PI);ctx.fillStyle='#bd6647';ctx.fill();ctx.strokeStyle='#5d301f';ctx.lineWidth=1.5;ctx.stroke();
  }
  function render() {
    const inputs=['width','gap-min','gap-max','length','permittivity','gap'].map($),values=inputs.map(e=>Number(e.value));
    const valid=inputs.every(e=>e.value!==''&&e.checkValidity());let result;
    try{if(!valid)throw Error('input');result=study(...values);}catch{
      samples=[];canvas.setAttribute('aria-disabled','true');canvas.removeAttribute('aria-valuenow');canvas.removeAttribute('aria-valuetext');$('sweep-summary').textContent='—';$('status').textContent=t('Use positive dimensions, a maximum larger than the minimum, and a selected gap inside the interval.','Usa dimensiones positivas, un máximo mayor que el mínimo y una separación seleccionada dentro del intervalo.');
      for(const id of ['total','sensitivity','elasticity'])$(id).textContent='—';
      $('sample-body').replaceChildren();canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);return;
    }
    canvas.removeAttribute('aria-disabled');canvas.setAttribute('aria-valuemin',values[1]);canvas.setAttribute('aria-valuemax',values[2]);canvas.setAttribute('aria-valuenow',values[5]);canvas.setAttribute('aria-valuetext',values[5]+' mm · '+reading(result.C)+' pF');
    samples=result.rows;$('status').textContent='';
    $('total').textContent=reading(result.C)+' pF';$('sensitivity').textContent=reading(result.slope)+' pF/mm';$('elasticity').textContent=reading(result.elasticity);
    $('sweep-reading').textContent=t('A negative slope means that increasing the gap lowers capacitance. Elasticity is the local percentage change in C per percentage change in gap.','Una pendiente negativa indica que aumentar la separación reduce la capacitancia. La elasticidad es el cambio porcentual local de C por cada cambio porcentual de la separación.');
    const body=$('sample-body');body.replaceChildren();
    for(const row of samples.filter((_,i)=>i%8===0)){const tr=document.createElement('tr');for(const value of row){const td=document.createElement('td');td.textContent=value!==0&&Math.abs(value)<1e-5?value.toExponential(4):value.toFixed(5);tr.append(td);}body.append(tr);}
    $('sweep-summary').textContent=`C = ${reading(result.C)} pF · dC/dg = ${reading(result.slope)} pF/mm`;
    drawCurve(canvas,canvas.clientWidth||600,canvas.clientHeight||350,devicePixelRatio||1,result,values);
  }
  document.querySelectorAll('.parameter-controls input').forEach(e=>e.addEventListener('input',render));
  function choose(gap) {
    const min=Number($('gap-min').value),max=Number($('gap-max').value);
    if(!Number.isFinite(gap)||!(max>min&&min>0))return;
    $('gap').value=Number(Math.max(min,Math.min(max,gap)).toPrecision(12));
    $('gap').dispatchEvent(new Event('input',{bubbles:true}));
  }
  function pick(event) {
    if(!samples.length)return;
    const rect=canvas.getBoundingClientRect(),fraction=Math.max(0,Math.min(1,(event.clientX-rect.left-60)/(rect.width-78)));
    choose(Number($('gap-min').value)+fraction*(Number($('gap-max').value)-Number($('gap-min').value)));
  }
  canvas.addEventListener('pointerdown',event=>{if(event.button!==0)return;canvas.focus({preventScroll:true});canvas.setPointerCapture(event.pointerId);pick(event);});
  canvas.addEventListener('pointermove',event=>{if(canvas.hasPointerCapture(event.pointerId))pick(event);});
  canvas.addEventListener('keydown',event=>{
    if(!samples.length)return;
    const lo=Number($('gap-min').value),hi=Number($('gap-max').value),step=(hi-lo)/80*(event.shiftKey?10:1),value=Number($('gap').value);
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();choose(event.key==='Home'?lo:event.key==='End'?hi:value+(event.key==='ArrowRight'?step:-step));
  });
  new ResizeObserver(render).observe(canvas);render();
  window.PyConformalCase={figure:()=>{const values=['width','gap-min','gap-max','length','permittivity','gap'].map(id=>Number($(id).value)),result=study(...values),output=document.createElement('canvas');output.setAttribute('aria-label',canvas.getAttribute('aria-label'));drawCurve(output,1028,600,2,result,values);return [output];},capture:()=>({}),validate:(_,inputs)=>{if(inputs)study(...["width","gap-min","gap-max","length","permittivity","gap"].map(id=>Number(inputs[id])));},restore:render,csv:(record,url)=>[['gap_mm','capacitance_pF','width_mm','length_mm','eps_r','selected_gap_mm','model','case_url'],...samples.map((row,i)=>[...row,Number(record.inputs.width),Number(record.inputs.length),Number(record.inputs.permittivity),Number(record.inputs.gap),record.model,i===0?url:''])]};
  window.SensorSensitivity=Object.freeze({capacitance,study});
})();
