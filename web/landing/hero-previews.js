/* Photographic materials, exact z² image warp and a steady thermal model. */
(() => {
  'use strict';
  const es=document.documentElement.lang==='es',text=(a,b)=>es?b:a;
  const choices=[...document.querySelectorAll('[data-scene]')],caption=document.getElementById('experiment-caption');
  const source=document.getElementById('hero-source'),image=document.getElementById('hero-image'),heat=document.getElementById('hero-heat');
  const angle=document.getElementById('hero-angle'),uInput=document.getElementById('hero-field-u');
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  const buttons={shapes:document.getElementById('hero-shape-motion'),fields:document.getElementById('hero-field-motion')};
  const readings={shapes:document.getElementById('hero-shape-reading'),fields:document.getElementById('hero-field-reading')};
  const pTemperature=document.createElement('span'),qTemperature=document.createElement('span');pTemperature.className='probe-p-reading';qTemperature.className='probe-q-reading';readings.fields.append(pTemperature,qTemperature);
  const paused={shapes:preference.matches,fields:preference.matches};
  let active='maps',request=0,previous=0,visible=true,phase=0,heatCycle=.08,morphPhase=.1;
  let mosaic=null,plate=null,thermalBase=null;
  const smooth=x=>x*x*(3-2*x);
  function morphProgress(cycle){
    const t=cycle%1;
    if(t<.1||t>.95)return 0;
    if(t<.45)return smooth((t-.1)/.35);
    if(t<.6)return 1;
    return 1-smooth((t-.6)/.35);
  }
  function probePosition(progress){return [-1+2*progress,0];}
  function mark(c,x,y,label,color='#ffe14a'){
    c.save();
    c.beginPath();c.arc(x,y,12,0,Math.PI*2);c.strokeStyle='#09271f';c.lineWidth=6;c.stroke();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();
    c.beginPath();
    if(label.startsWith('A')){c.moveTo(x,y-9);c.lineTo(x+9,y);c.lineTo(x,y+9);c.lineTo(x-9,y);c.closePath();}
    else if(label.startsWith('B'))c.rect(x-7,y-7,14,14);
    else c.arc(x,y,8,0,Math.PI*2);
    c.fillStyle=color;c.fill();c.strokeStyle='#09271f';c.lineWidth=2.5;c.stroke();
    c.font='800 19px system-ui';c.lineJoin='round';c.lineWidth=6;c.strokeText(label,x+15,y-15);c.fillStyle=color;c.fillText(label,x+15,y-15);c.restore();
  }
  function panel(canvas,extent,center=0){
    const c=canvas.getContext('2d'),size=canvas.width;c.clearRect(0,0,size,size);c.fillStyle='#112d27';c.fillRect(0,0,size,size);
    const p=([x,y])=>[size/2+(x-center)*(size-60)/(2*extent),size/2-y*(size-60)/(2*extent)];
    const line=(points,color,width=1)=>{c.beginPath();for(let i=0;i<points.length;i++){const q=p(points[i]);i?c.lineTo(...q):c.moveTo(...q);}c.strokeStyle=color;c.lineWidth=width;c.stroke();};
    line([[center-extent,0],[center+extent,0]],'#688f7e');line([[0,-extent],[0,extent]],'#688f7e');return {c,p,line};
  }
  function shapes(){
    const t=Number(angle.value)/100,z=[.65,.22],map=([x,y])=>[(1-t)*x+t*(x*x-y*y),(1-t)*y+t*2*x*y],w=map(z);
    const corners=[[.15,.5],[1.15,.5],[1.15,-.5],[.15,-.5]],colors=['#86d4c4','#e7a57b','#b1a4d8','#e9cc8b'];
    for(const [canvas,transform,extent] of [[source,p=>p,.72],[image,map,1.3]]){
      const {c,p,line}=panel(canvas,extent,.65);
      if(mosaic){
        if(canvas===source){const topLeft=p([.15,.5]),bottomRight=p([1.15,-.5]);c.drawImage(mosaic.canvas,topLeft[0],topLeft[1],bottomRight[0]-topLeft[0],bottomRight[1]-topLeft[1]);}
        else{
          const raster=c.getImageData(0,0,canvas.width,canvas.height),scale=(canvas.width-60)/(2*extent),side=mosaic.canvas.width,b=1-t;
          for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
            const wx=.65+(x-canvas.width/2)/scale,wy=(canvas.height/2-y)/scale;
            let u,v;
            if(t<1e-6){u=wx;v=wy;}
            else{const dx=b*b+4*t*wx,dy=4*t*wy,modulus=Math.hypot(dx,dy),rootReal=Math.sqrt(Math.max(0,(modulus+dx)/2)),rootImag=(dy<0?-1:1)*Math.sqrt(Math.max(0,(modulus-dx)/2));u=(-b+rootReal)/(2*t);v=rootImag/(2*t);}
            if(u<.15||u>1.15||v<-.5||v>.5)continue;
            const tx=Math.min(side-1,Math.max(0,Math.round((u-.15)*(side-1)))),ty=Math.min(side-1,Math.max(0,Math.round((.5-v)*(side-1))));
            const to=4*(y*canvas.width+x),from=4*(ty*side+tx);raster.data[to]=mosaic.pixels[from];raster.data[to+1]=mosaic.pixels[from+1];raster.data[to+2]=mosaic.pixels[from+2];raster.data[to+3]=255;
          }c.putImageData(raster,0,0);
          c.save();c.setLineDash([5,5]);line([...corners,corners[0]],'#f8f1e375',1);c.restore();
        }
      }
      // Both line families are sampled in the source and passed through the same map.
      for(let i=0;i<=6;i++){
        const x=.15+i*.2,y=-.6+i*.2,vertical=[],horizontal=[];
        for(let j=0;j<=80;j++){const q=j/80;vertical.push(transform([x,-.6+1.2*q]));horizontal.push(transform([.05+1.3*q,y]));}
        line(vertical,'#edbd9266',1);line(horizontal,'#89d8c266',1);
      }
      canvas.dataset.gridPaths='14';
      for(let edge=0;edge<4;edge++){const p0=corners[edge],p1=corners[(edge+1)%4],path=[];for(let i=0;i<=60;i++){const q=i/60;path.push(transform([p0[0]+q*(p1[0]-p0[0]),p0[1]+q*(p1[1]-p0[1])]));}line(path,colors[edge],3);}
      const A=transform(corners[0]),B=transform(corners[2]);
      mark(c,...p(A),canvas===source?'A':'A′','#26e6ff');
      mark(c,...p(B),canvas===source?'B':'B′','#ff55c3');
      const selected=transform(z);mark(c,...p(selected),canvas===source?'P':'P′','#ffe14a');
      canvas.dataset.x=String(selected[0]);canvas.dataset.y=String(selected[1]);canvas.dataset.progress=String(t);canvas.dataset.texture=String(Boolean(mosaic));
    }
    const complex=point=>{const [x,y]=point.map(v=>Math.abs(v)<.0005?0:v);return `${x.toFixed(3)} ${y<0?'−':'+'} ${Math.abs(y).toFixed(3)}i`;};
    for(const [name,point] of [['a',corners[0]],['b',corners[2]],['p',z]]){
      const label=name.toUpperCase();document.getElementById('hero-point-'+name).textContent=`${label} = ${complex(point)}\n${label}′ = ${complex(map(point))}`;
    }
    readings.shapes.textContent=text('Transformation','Transformación')+` ${Math.round(t*100)} % · `+(t<.001?'f(z) = z':t>.999?'f(z) = z²':`fₜ(z) = (1 − t)z + tz²`);
  }
  function color(t){const a=t<60?[36,83,166]:[238,243,223],b=t<60?[238,243,223]:[196,62,36],f=(t<60?t-20:t-60)/40;return a.map((v,i)=>Math.round(v+(b[i]-v)*f));}
  const size=340,left=130,top=28;
  const pixel=([u,v])=>[left+(u+1)*size/2,top+(1-v)*size/2];
  const streams=[];
  for(const v of [-.75,-.5,-.25,.25,.5,.75]){
    const path=[];for(let j=0;j<=160;j++)path.push([-1+2*j/160,v]);streams.push(path);
  }
  function makeThermalBase(){
    const base=document.createElement('canvas');base.width=heat.width;base.height=heat.height;const c=base.getContext('2d');
    if(plate){
      const face={x:.1994,y:.159,w:.5357,h:.6672};
      c.drawImage(plate,left-size*face.x/face.w,top-size*face.y/face.h,size/face.w,size/face.h);
    }
    const raster=document.createElement('canvas');raster.width=raster.height=size;const rc=raster.getContext('2d'),pixels=rc.createImageData(size,size);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){const rgb=color(100-80*x/(size-1)),i=4*(y*size+x);pixels.data.set([...rgb,plate?160:255],i);}rc.putImageData(pixels,0,0);c.drawImage(raster,left,top);
    c.strokeStyle='#dce4d5';c.lineWidth=1.5;c.strokeRect(left,top,size,size);
    for(const T of [30,45,60,75,90]){
      const u=(60-T)/40;c.beginPath();c.moveTo(...pixel([u,-1]));c.lineTo(...pixel([u,1]));c.strokeStyle='#173e3260';c.lineWidth=1.2;c.stroke();
    }
    const gradient=c.createLinearGradient(65,0,535,0);for(const t of [20,60,100])gradient.addColorStop((t-20)/80,`rgb(${color(t).join(',')})`);c.fillStyle=gradient;c.fillRect(65,424,470,16);
    c.font='20px system-ui';c.fillStyle='#f8f1e3';c.textAlign='center';for(const t of [20,40,60,80,100])c.fillText(`${t} °C`,65+(t-20)/80*470,464);
    thermalBase=base;
  }
  function fields(){
    if(!thermalBase)makeThermalBase();
    const c=heat.getContext('2d'),progress=Number(uInput.value)/100,[u,v]=probePosition(progress),T=60-40*u;
    const linked=HeroThermalSource.draw(document.getElementById('hero-heat-source'),progress,phase);c.clearRect(0,0,heat.width,heat.height);c.drawImage(thermalBase,0,0);
    for(let j=0;j<streams.length;j++){const path=streams[j];if(path.length<2)continue;
      c.beginPath();path.forEach((q,i)=>i?c.lineTo(...pixel(q)):c.moveTo(...pixel(q)));c.strokeStyle='#f8f1e343';c.lineWidth=1.1;c.stroke();
      for(let pulse=0;pulse<1;pulse++){
        const progress=(phase*.18+j*.137+pulse*.5)%1,index=Math.min(path.length-2,Math.floor(progress*(path.length-1))),q=path[index],next=path[index+1],a=pixel(q),b=pixel(next),direction=Math.atan2(b[1]-a[1],b[0]-a[0]);
        c.save();c.beginPath();for(let k=Math.max(0,index-12);k<=index;k++){const p=pixel(path[k]);k===Math.max(0,index-12)?c.moveTo(...p):c.lineTo(...p);}c.strokeStyle='#fff8e7';c.lineWidth=1.5;c.shadowBlur=3;c.shadowColor='#f9e5ac';c.stroke();c.shadowBlur=0;
        c.translate(...a);c.rotate(direction);c.beginPath();c.moveTo(6,0);c.lineTo(-4,-4);c.lineTo(-4,4);c.closePath();c.fillStyle='#fff8e7';c.strokeStyle='#123d33';c.lineWidth=1.5;c.stroke();c.fill();c.restore();
      }
    }
    // T = 60 − 40u solves the steady uniform plate with fixed edge temperatures and insulated top/bottom.
    const selectedPath=[];for(let i=0;i<=120;i++)selectedPath.push(pixel(probePosition(i/120)));
    c.save();c.beginPath();selectedPath.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle='#183a32a6';c.lineWidth=6;c.stroke();
    const pathColor=c.createLinearGradient(...selectedPath[0],...selectedPath.at(-1));pathColor.addColorStop(0,'#ffc185');pathColor.addColorStop(.5,'#fff5c9');pathColor.addColorStop(1,'#a3d7ff');c.strokeStyle=pathColor;c.lineWidth=3;c.stroke();
    for(let j=0;j<4;j++){
      const q=(phase*.16+j*.25)%1,p=probePosition(q),next=probePosition(Math.min(1,q+.005)),a=pixel(p),b=pixel(next);
      c.save();c.translate(...a);c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));c.beginPath();c.moveTo(7,0);c.lineTo(-5,-4);c.lineTo(-5,4);c.closePath();c.fillStyle='#fff7d1';c.lineWidth=2;c.strokeStyle='#193e32';c.stroke();c.fill();c.restore();
    }
    const hot=pixel(probePosition(0)),cold=pixel(probePosition(1));
    for(const [p,value,fill] of [[hot,100,'#f5ae7b'],[cold,20,'#9bd0f5']]){c.beginPath();c.arc(...p,6,0,Math.PI*2);c.fillStyle=fill;c.fill();c.lineWidth=2;c.strokeStyle='#173c32';c.stroke();}
    c.restore();
    for(const [x,y,Tc] of [[-1,1,100],[1,1,20],[-1,-1,100],[1,-1,20]]){
      const [px,py]=pixel([x,y]);c.save();c.font='700 22px system-ui';c.textAlign=x<0?'left':'right';c.lineWidth=4;c.strokeStyle='#173c32';c.strokeText(`${Tc} °C`,px+(x<0?10:-10),py+(y>0?23:-10));c.fillStyle=Tc===100?'#ffd0a1':'#c2e4ff';c.fillText(`${Tc} °C`,px+(x<0?10:-10),py+(y>0?23:-10));c.restore();
    }
    c.save();c.setLineDash([6,5]);c.beginPath();c.moveTo(...pixel([.25,-.6]));c.lineTo(...pixel([.25,.3]));c.strokeStyle='#52d8ff';c.lineWidth=2.5;c.stroke();c.restore();
    HeroThermalSource.marker(c,...pixel(linked.q.w),'Q′','#52d8ff');
    const selectedPixel=pixel([u,v]);HeroThermalSource.marker(c,...selectedPixel,'P′','#ff4eaa');const mx=65+(T-20)/80*470;c.fillStyle='#ff4eaa';c.beginPath();c.moveTo(mx,420);c.lineTo(mx-5,412);c.lineTo(mx+5,412);c.closePath();c.fill();c.font='14px system-ui';c.textAlign='center';c.fillText(`${T.toFixed(1)} °C`,mx,404);c.textAlign='start';
    heat.dataset.temperature=String(T);heat.dataset.u=String(u);heat.dataset.v=String(v);heat.dataset.progress=String(progress);heat.dataset.flowPhase=String(phase);heat.dataset.material=String(Boolean(plate));heat.dataset.model='steady-two-edge-plate/1';
    pTemperature.textContent=`T(P) = T(P′) = ${T.toFixed(1)} °C`;qTemperature.textContent=`T(Q) = T(Q′) = 50.0 °C`;
    const complex=point=>{const [x,y]=point.map(v=>Math.abs(v)<.0005?0:v);return `${x.toFixed(3)} ${y<0?'−':'+'} ${Math.abs(y).toFixed(3)}i`;};
    document.getElementById('hero-field-coordinates').textContent=`P = ${complex(linked.z)} → P′ = ${complex(linked.w)}\nQ = ${complex(linked.q.z)} → Q′ = ${complex(linked.q.w)}`;
    heat.dataset.sourceTemperature=String(linked.T);heat.dataset.qx=String(linked.q.w[0]);heat.dataset.qy=String(linked.q.w[1]);heat.dataset.qTemperature=String(60-40*linked.q.w[0]);
  }
  function updateMotion(name){
    buttons[name].setAttribute('aria-pressed',String(paused[name]));buttons[name].textContent=paused[name]?'▶':'Ⅱ';
    const action=paused[name]?text('Play animation','Reproducir animación'):text('Pause animation','Pausar animación');
    buttons[name].setAttribute('aria-label',action);buttons[name].title=action;
    readings[name].setAttribute('aria-live',paused[name]?'polite':'off');
  }
  function schedule(){if(request)cancelAnimationFrame(request);request=0;previous=0;if(active!=='maps'&&!paused[active]&&!document.hidden&&visible)request=requestAnimationFrame(tick);}
  function tick(now){request=0;if(active==='maps'||paused[active]||document.hidden||!visible){previous=0;return;}if(!previous)previous=now;
    const dt=now-previous;if(dt>=80){const delta=Math.min(dt,160)/1000;phase+=delta;
      if(active==='shapes'){morphPhase+=delta/14;angle.value=String(100*morphProgress(morphPhase));shapes();}
      else{heatCycle=(heatCycle+delta/9)%1;uInput.value=String(100*Math.max(0,Math.min(1,(heatCycle-.08)/.84)));fields();}previous=now;}
    request=requestAnimationFrame(tick);
  }
  function select(name){
    active=name;for(const b of choices){const selected=b.dataset.scene===name;b.setAttribute('aria-pressed',String(selected));document.getElementById('hero-'+b.dataset.scene).hidden=!selected;}
    caption.hidden=name!=='maps';document.querySelector('.live-label').lastChild.textContent=name==='fields'?text(' Geometry. Temperature.',' Geometría. Temperatura.'):text(' Same point. Two views.',' Un punto. Dos vistas.');
    const figure=caption.closest('figure');if(name==='maps'){figure.setAttribute('aria-labelledby','experiment-caption');figure.removeAttribute('aria-label');}else{figure.removeAttribute('aria-labelledby');figure.setAttribute('aria-label',name==='shapes'?text('Image deformation preview','Vista previa de deformación de imágenes'):text('Thermal field preview','Vista previa del campo térmico'));updateMotion(name);}
    if(name==='shapes')shapes();if(name==='fields')fields();schedule();
  }
  for(const b of choices)b.addEventListener('click',()=>select(b.dataset.scene));
  for(const name of ['shapes','fields']){updateMotion(name);buttons[name].addEventListener('click',()=>{paused[name]=!paused[name];updateMotion(name);schedule();});}
  angle.addEventListener('input',()=>{let lo=0,hi=1;for(let i=0;i<24;i++){const mid=(lo+hi)/2;if(smooth(mid)<Number(angle.value)/100)lo=mid;else hi=mid;}morphPhase=.1+.35*(lo+hi)/2;paused.shapes=true;updateMotion('shapes');shapes();schedule();});
  uInput.addEventListener('input',()=>{paused.fields=true;heatCycle=.08+.84*Number(uInput.value)/100;updateMotion('fields');fields();schedule();});
  preference.addEventListener('change',e=>{for(const name of ['shapes','fields']){paused[name]=e.matches;updateMotion(name);}schedule();});
  document.addEventListener('visibilitychange',schedule);new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();}).observe(document.querySelector('.experiment'));
  const mosaicImage=new Image();mosaicImage.onload=()=>{const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const c=canvas.getContext('2d');c.drawImage(mosaicImage,0,0,512,512);mosaic={canvas,pixels:c.getImageData(0,0,512,512).data};if(active==='shapes')shapes();};
  mosaicImage.src='assets/landing/hero-ceramic-mosaic.webp';
  const plateImage=new Image();plateImage.onload=()=>{plate=plateImage;thermalBase=null;if(active==='fields')fields();};plateImage.src='assets/landing/hero-heat-transfer.webp';
  document.querySelector('.hero-choices').hidden=false;
})();
