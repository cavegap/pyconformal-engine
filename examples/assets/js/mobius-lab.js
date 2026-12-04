/* Three source anchors, a target triple and one point shared by both views. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id),es=document.documentElement.lang==='es',t=(en,sp)=>es?sp:en;
  const {Mobius,distance}=MobiusModel,bounds=[-3.4,3.4,-3.4,3.4],targetBounds=[-4.2,4.2,-4.2,4.2];
  const targetSets={line:[[0,0],[1,0],null],circle:[[1,0],[0,1],[-1,0]],triangle:[[-1,-.5],[1,-.5],[0,1]]};
  const colors=['#b17b1e','#397baa','#795c93'],ids=['p','z1','z2','z3'];
  const inputs=[...document.querySelectorAll('.parameter-controls input')];
  let current=null,panels=[],dragging=false;
  const point=id=>[Number($(id+'-x').value),Number($(id+'-y').value)];
  const format=z=>z===null?'∞':`${z[0].toFixed(3)} ${z[1]<0?'−':'+'} ${Math.abs(z[1]).toFixed(3)}i`;
  const inside=(z,b)=>z&&z.every(Number.isFinite)&&z[0]>=b[0]&&z[0]<=b[1]&&z[1]>=b[2]&&z[1]<=b[3];
  function data(values) {
    const value=id=>values?values[id]:$(id).value;
    const source=['z1','z2','z3'].map(id=>[Number(value(id+'-x')),Number(value(id+'-y'))]);
    const target=targetSets[value('target')];
    if(!target)throw Error('target');
    return {source,target,map:Mobius.fromThreePoints(source,target)};
  }
  function splitCurve(panel,points,color,width=1) {
    let path=[];
    const flush=()=>{if(path.length>1)panel.line(path,color,width);path=[];};
    for(const p of points) {
      if(!p||!p.every(Number.isFinite)||Math.max(...p.map(Math.abs))>60){flush();continue;}
      if(path.length&&Math.hypot(p[0]-path.at(-1)[0],p[1]-path.at(-1)[1])>1.5)flush();
      path.push(p);
    }
    flush();
  }
  const grid=[];
  for(let k=-5;k<=5;k++) {
    grid.push(Array.from({length:121},(_,j)=>[-3+6*j/120,k/2]));
    grid.push(Array.from({length:121},(_,j)=>[k/2,-3+6*j/120]));
  }
  const circle=Array.from({length:361},(_,j)=>[Math.cos(j*Math.PI/180),Math.sin(j*Math.PI/180)]);
  function render() {
    const left=plotPanel($('source'),bounds),right=plotPanel($('image'),targetBounds);panels=[left,right];
    left.grid(1);right.grid(1);
    for(const [panel,b,variable] of [[left,bounds,'z'],[right,targetBounds,'w']]) {
      panel.label('Re '+variable,[b[1],0],-42,18);panel.label('Im '+variable,[0,b[3]],8,4);
      for(const tick of [-2,2]) {panel.label(String(tick),[tick,0],-5,18);panel.label(String(tick),[0,tick],8,4);}
    }
    try {
      if(inputs.some(e=>e.value===''||!Number.isFinite(Number(e.value))||Number(e.value)<Number(e.min)||Number(e.value)>Number(e.max)))throw Error('input');
      current=data();
    }catch{
      current=null;for(const id of ['point-value','reference-1','reference-2','reference-3'])$(id).textContent='—';
      for(const id of ['mapped','pole-value','inverse-error','anchor-error','scale','area','rotation','coefficients'])$(id).textContent='—';
      $('status').textContent=t('Use three distinct, separated source points and finite coordinates within the displayed control limits.','Usa tres puntos de origen distintos y separados, con coordenadas finitas dentro de los límites indicados.');
      $('source').setAttribute('aria-disabled','true');$('image').setAttribute('aria-disabled','true');return;
    }
    $('source').removeAttribute('aria-disabled');$('image').removeAttribute('aria-disabled');
    const {source,target,map}=current,p=point('p'),w=map.apply(p),back=map.inverse().apply(w),pole=map.pole;
    for(const line of grid) {left.line(line,'#9ab9ad',.8);splitCurve(right,line.map(z=>map.apply(z)),'#9ab9ad',.8);}
    left.line(circle,'#246b51',2.6);splitCurve(right,circle.map(z=>map.apply(z)),'#246b51',2.6);
    const same=(a,b)=>a&&b&&distance(a,b)<1e-10;
    source.forEach((z,i)=>{
      $('reference-'+(i+1)).textContent='z'+(i+1)+' = '+format(z)+' → w'+(i+1)+' = '+format(target[i]);
      const label='z'+(i+1)+(same(z,p)?' · P':'')+(same(z,pole)?' · '+t('pole','polo'):'');
      if(inside(z,bounds))left.dot(z,label,colors[i]);
      if(inside(target[i],targetBounds))right.dot(target[i],'w'+(i+1)+(same(target[i],w)?' · P′':''),colors[i]);
    });
    if(inside(pole,bounds)&&!source.some(z=>same(z,pole)))left.dot(pole,t('pole','polo')+(same(p,pole)?' · P':''),same(p,pole)?'#bd6647':'#e8bf9a');
    if(inside(p,bounds)&&!source.some(z=>same(z,p))&&!same(p,pole))left.dot(p,'P','#bd6647');
    if(inside(w,targetBounds)&&!target.some(z=>same(z,w)))right.dot(w,'P′','#bd6647');
    $('mapped').textContent=format(w);$('pole-value').textContent=format(pole);
    $('inverse-error').textContent=distance(p,back).toExponential(2);
    $('anchor-error').textContent=Math.max(...source.map((z,i)=>distance(map.apply(z),target[i]))).toExponential(2);
    $('coefficients').textContent=['a','b','c','d'].map(key=>key+' = '+format(map[key])).join(' · ');
    if(w===null) {
      for(const id of ['scale','area','rotation'])$(id).textContent='—';
      $('status').textContent=t('P is the pole: P′ is infinity. The finite-chart derivative is undefined here; the map is regular on the sphere.','P es el polo: P′ es infinito. La derivada en estas coordenadas finitas no está definida aquí; la aplicación es regular en la esfera.');
    }else {
      const derivative=map.derivative(p),scale=Math.hypot(...derivative);
      $('scale').textContent=scale.toPrecision(5)+'×';$('area').textContent=(scale*scale).toPrecision(5)+'×';
      $('rotation').textContent=(Math.atan2(derivative[1],derivative[0])*180/Math.PI).toFixed(2)+'°';
      $('status').textContent=inside(w,targetBounds)?t('P and P′ correspond. The green circle and its image are probes; the three anchors determine the map.','P y P′ se corresponden. El círculo verde y su imagen son curvas de prueba; los tres puntos de referencia determinan la aplicación.'):
        t('P′ is finite but outside the image window. Its coordinates remain available in the readout.','P′ es finito pero está fuera de la ventana de imagen. Sus coordenadas siguen disponibles en la lectura.');
    }
    $('point-value').textContent='P = '+format(p)+' · P′ = '+format(w);
    $('pole').disabled=pole===null||pole.some(v=>Math.abs(v)>1000);
  }
  function choose(id,z) {
    if(!z||!z.every(Number.isFinite))return;
    const limit=id==='p'?1000:3;
    if(z.some(v=>Math.abs(v)>limit)){$('status').textContent=t('The selected point is outside the finite control range. Keep the current point or edit the coordinates.','El punto seleccionado está fuera del intervalo finito de los controles. Conserva el punto actual o edita las coordenadas.');return;}
    $(id+'-x').value=z[0];$(id+'-y').value=z[1];
    $(id+'-x').dispatchEvent(new Event('input',{bubbles:true}));
  }
  function unproject(event,index) {
    const canvas=index?$('image'):$('source'),rect=canvas.getBoundingClientRect(),b=index?targetBounds:bounds,unit=panels[index].unit;
    const x=(event.clientX-rect.left)*canvas.clientWidth/rect.width,y=(event.clientY-rect.top)*canvas.clientHeight/rect.height;
    return [(x-canvas.clientWidth/2)/unit+(b[0]+b[1])/2,(canvas.clientHeight/2-y)/unit+(b[2]+b[3])/2];
  }
  $('source').addEventListener('pointerdown',event=>{
    if(event.button!==0||!current)return;
    const rect=$('source').getBoundingClientRect(),pixel=[(event.clientX-rect.left)*$('source').clientWidth/rect.width,(event.clientY-rect.top)*$('source').clientHeight/rect.height];
    const distances=ids.map(id=>Math.hypot(...panels[0].project(point(id)).map((v,i)=>v-pixel[i])));
    const closest=distances.indexOf(Math.min(...distances));$('move').value=distances[closest]<18?ids[closest]:'p';
    dragging=true;$('source').focus({preventScroll:true});$('source').setPointerCapture(event.pointerId);
    const id=$('move').value,z=unproject(event,0),limit=id==='p'?3.4:3;
    choose(id,z.map(v=>Math.max(-limit,Math.min(limit,v))));
  });
  $('source').addEventListener('pointermove',event=>{if(dragging){const id=$('move').value,limit=id==='p'?3.4:3;choose(id,unproject(event,0).map(v=>Math.max(-limit,Math.min(limit,v))));}});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])$('source').addEventListener(name,()=>dragging=false);
  $('image').addEventListener('click',event=>{if(current)choose('p',current.map.inverse().apply(unproject(event,1)));});
  for(const [id,index] of [['source',0],['image',1]])$(id).addEventListener('keydown',event=>{
    if(!current||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
    event.preventDefault();const selected=index?'p':$('move').value,origin=index?current.map.apply(point('p')):point(selected);
    if(!origin)return;const step=event.shiftKey ? .01 : .05,delta={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,step],ArrowDown:[0,-step]}[event.key],next=origin.map((v,i)=>v+delta[i]);
    choose(selected,index?current.map.inverse().apply(next):next);
  });
  $('pole').addEventListener('click',()=>{if(current)choose('p',current.map.pole);});
  for(const input of inputs)input.addEventListener('input',render);
  $('target').addEventListener('change',render);$('move').addEventListener('change',render);
  const py=z=>z===null?'complex(float("inf"), 0)':`complex(${z[0]}, ${z[1]})`;
  window.PyConformalCase={readings:()=>[
    ...[1,2,3].map(i=>['z'+i+' → w'+i,$('reference-'+i).textContent]),
    ['P → P′',$('point-value').textContent],
    ...[...document.querySelectorAll('.live-results dd')].map(e=>[e.previousElementSibling.textContent,e.textContent]),
    [t('Interpretation','Interpretación'),$('status').textContent]],capture:()=>({}),validate:(_,values)=>data(values),restore:render,
    python:()=>{const {source,target,map}=data(),p=point('p'),pole=map.pole,atPole=pole&&p.every((v,i)=>v===pole[i]);return `from pyconformal.mobius import Mobius, chordal_distance\n\nf = Mobius.from_three_points(\n    (${source.map(py).join(', ')}),\n    (${target.map(py).join(', ')}),\n)\nz = ${atPole?'f.pole':py(p)}\nw = f(z)\nprint(w)\nprint(chordal_distance(f.inverse()(w), z))`;
    }};
  new ResizeObserver(render).observe($('source'));render();
})();
