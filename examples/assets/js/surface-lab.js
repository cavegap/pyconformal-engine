/* Paired views use the same parameter or mesh vertex. All computation stays local. */
(() => {
 'use strict';
 function init(){
  const kind=document.documentElement.dataset.surface;if(!kind)return;
  const es=document.documentElement.lang==='es',say=(a,b)=>es?b:a,$=id=>document.getElementById(id);
  const controls=[...document.querySelectorAll('.parameter-controls input,.parameter-controls select')];
  let mesh=null,key='',lastReadings=[];
  const project=p=>{const angle=Number($('camera').value)*Math.PI/180,x=p[0]*Math.cos(angle)-p[1]*Math.sin(angle),y=p[0]*Math.sin(angle)+p[1]*Math.cos(angle);return [x,.82*p[2]-.57*y,.82*y+.57*p[2]];};
  function draw(canvas,points,triangles,selected,flat=false,distortion=null){
   const w=700,h=520;canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');
   ctx.fillStyle=flat?'#f4f2ec':'#eef1f3';ctx.fillRect(0,0,w,h);
   const q=points.map(p=>flat?[p[0],-p[1],0]:project(p)),xs=q.map(p=>p[0]),ys=q.map(p=>p[1]);
   const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys),scale=Math.min((w-95)/(maxX-minX||1),(h-85)/(maxY-minY||1));
   const view=p=>[w/2+(p[0]-(minX+maxX)/2)*scale,h/2+(p[1]-(minY+maxY)/2)*scale];
   const order=triangles.map((ids,i)=>({ids,i,z:ids.reduce((s,k)=>s+q[k][2],0)})).sort((a,b)=>a.z-b.z);
   for(const {ids,i} of order){
    const v=ids.map(id=>view(q[id]));ctx.beginPath();v.forEach((p,j)=>j?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();
    if(distortion){const t=Math.min(1,Math.max(0,(distortion[i].K-1)/.6));ctx.fillStyle='hsl('+(195-165*t)+' 42% '+(88-21*t)+'%)';}
    else {const n=Math.round(Math.sqrt(triangles.length/2)),cell=Math.floor(i/2),checker=(Math.floor((cell%n)/4)+Math.floor(Math.floor(cell/n)/4))%2;ctx.fillStyle=checker?'#99bfca':'#e9c38e';}
    ctx.fill();ctx.strokeStyle=distortion?'#526b8170':'#476a7e60';ctx.lineWidth=.8;ctx.stroke();
   }
   if(!distortion){
    const n=Math.round(Math.sqrt(triangles.length/2));
    const border=(ids,color)=>{ctx.beginPath();ids.forEach((id,j)=>{const p=view(q[id]);j?ctx.lineTo(...p):ctx.moveTo(...p);});ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke();};
    for(const j of [0,n])border(Array.from({length:n+1},(_,i)=>j*(n+1)+i),'#9c653e');
    for(const i of [0,n])border(Array.from({length:n+1},(_,j)=>j*(n+1)+i),'#315f88');
    if(flat){ctx.fillStyle='#294c60';ctx.font='18px system-ui';ctx.fillText('u',w-33,h/2);ctx.fillText('v',w/2,26);}
   }
   const selectedView=flat?[selected[0],-selected[1],0]:project(selected),p=view(selectedView);
   ctx.beginPath();ctx.arc(...p,10,0,2*Math.PI);ctx.fillStyle='#bd285e';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();
   ctx.fillStyle='#842044';ctx.font='bold 21px system-ui';ctx.fillText('P',p[0]+13,p[1]-12);
  }
  function update(){
   const u=Number($('u').value),v=Number($('v').value),shape=Number($('shape')?.value||1);
   controls.forEach(el=>{const out=$(el.id+'-value');if(out)out.textContent=el.tagName==='SELECT'?el.selectedOptions[0].textContent:Number(el.value).toFixed(2);});
   let points=[],uv=[],triangles=[],p,flatP,readings=[],distortion=null;
   const n=kind==='cortical'?14:28;
   if(kind==='cortical'){
    if(key!==String(shape)){mesh=SurfaceModels.flatten(shape,n);key=String(shape);}
    ({points,uv,triangles,distortion}=mesh);
    const i=Math.round(u*n),j=Math.round(v*n),id=j*(n+1)+i,triangle=Math.min(triangles.length-1,2*(Math.min(j,n-1)*n+Math.min(i,n-1)));
    p=points[id];flatP=uv[id];
    readings=[
     [say('Selected vertex','Vértice seleccionado'),String(id)],
     [say('Local stretch ratio K (ideal 1)','Razón de estiramientos local K (ideal 1)'),distortion[triangle].K.toFixed(3)],
     [say('Worst K across mesh','Mayor K de la malla'),mesh.worst.toFixed(3)],
     [say('Reversed triangles','Triángulos invertidos'),String(mesh.flips)],
     [say('Relative solver residual','Residuo relativo del sistema'),mesh.residual.toExponential(2)]
    ];
   }else{
    const mode=$('mode')?.value||'sphere';
    const parameter=(s,t)=>kind==='catenoid'?[2*Math.PI*s,(-1+2*t)*shape]:[mode==='cylinder'?2*Math.PI*s:(s-.5)*2.4,(t-.5)*2.4];
    const map=(a,b)=>kind==='catenoid'?SurfaceModels.catenoid(a,b,shape):SurfaceModels.texture(a,b,mode);
    for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const pair=parameter(i/n,j/n);uv.push(pair);points.push(map(...pair));}
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;triangles.push([a,a+1,a+n+2],[a,a+n+2,a+n+1]);}
    flatP=parameter(u,v);p=map(...flatP);
    if(kind==='catenoid'){
     const f=SurfaceModels.film(shape);readings=[
      [say('Ring radius R','Radio de los aros R'),'1'],
      [say('Neck radius a/R','Radio del cuello a/R'),f.neck.toFixed(3)],
      [say('Ring separation d/R','Separación de los aros d/R'),f.separation.toFixed(3)],
      [say('Area / area of two disks','Área / área de dos discos'),f.areaRatio.toFixed(3)],
      [say('Axisymmetric stability','Estabilidad axial'),f.stable?say('Locally stable branch','Rama localmente estable'):say('Unstable branch','Rama inestable')]
     ];
    }else{
     const scale=mode==='cylinder'?1:2/(1+flatP[0]**2+flatP[1]**2);
     readings=[[say('Local length scale λ','Escala local de longitud λ'),scale.toFixed(3)],[say('Local area scale λ²','Escala local de área λ²'),(scale*scale).toFixed(3)],[say('Angle between coordinate curves','Ángulo entre curvas coordenadas'),'90°']];
    }
   }
   draw($('surface'),points,triangles,p,false,distortion);draw($('flat'),uv,triangles,flatP,true,distortion);
   lastReadings=[[say('Parameter / chart point','Parámetro / punto en la carta'),flatP.map(x=>x.toFixed(4)).join(', ')],[say('Surface point P','Punto P de la superficie'),p.map(x=>x.toFixed(4)).join(', ')],...readings];
   $('surface-results').replaceChildren(...lastReadings.map(([label,value])=>{const box=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;box.append(dt,dd);return box;}));
   $('model-status').textContent=kind==='cortical'?say('Synthetic patch · numerical LSCM · colors show K: blue ≈ 1, amber = more distortion.','Parche sintético · LSCM numérico · color según K: azul ≈ 1, ámbar = mayor distorsión.'):say('Exact conformal chart · the perspective drawing does not preserve screen angles.','Carta conforme exacta · la vista en perspectiva no conserva los ángulos en pantalla.');
  }
  controls.forEach(el=>el.addEventListener('input',update));
  window.PyConformalCase={capture:()=>({}),validate:extra=>{if(!extra||Object.keys(extra).length)throw Error('Unexpected surface record');},restore:()=>{},readings:()=>lastReadings};
  update();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
