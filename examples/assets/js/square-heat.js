const heatSpanish=document.documentElement.lang==='es',heatText=(en,es)=>heatSpanish?es:en;
const $=id=>document.getElementById(id),map=SCSquare.map,temperature=([u,v])=>60+40*u*v;
function rgb(T){const c=T<60?[36,83,166]:[196,62,36],t=Math.abs(T-60)/40;return c.map((v,i)=>Math.round([238,243,223][i]*(1-t)+v*t));}
function createRaster(square){const canvas=document.createElement('canvas');canvas.width=360;canvas.height=360;const c=canvas.getContext('2d'),image=c.createImageData(360,360);for(let row=0;row<360;row++)for(let col=0;col<360;col++){const p=square?[-1+2*(col+.5)/360,1-2*(row+.5)/360]:[-3+6*(col+.5)/360,3-3*(row+.5)/360],T=temperature(square?p:map(p)),offset=4*(row*360+col);image.data.set([...rgb(T),255],offset);}c.putImageData(image,0,0);return canvas;}
const sourceRaster=createRaster(false),squareRaster=createRaster(true);
// Triangulated level sets in the source, sampled once and reused on resize.
const nodes=Array.from({length:61},(_,r)=>Array.from({length:91},(_,c)=>{const p=[-3+c/15,r/20];return {p,T:temperature(map(p))};})),sourceContours=[];
for(let r=0;r<60;r++)for(let c=0;c<90;c++){const a=nodes[r][c],b=nodes[r][c+1],d=nodes[r+1][c],e=nodes[r+1][c+1];for(const triangle of [[a,b,e],[a,e,d]])for(const level of [30,45,60,75,90]){const cuts=[];for(let j=0;j<3;j++){const a=triangle[j],b=triangle[(j+1)%3];if((a.T<level)===(b.T<level))continue;const t=(level-a.T)/(b.T-a.T);cuts.push(a.p.map((v,k)=>v+t*(b.p[k]-v)));}if(cuts.length===2)sourceContours.push(cuts);}}
let state;
function render(){const point=[Number($('real').value),Number($('imag').value)],w=map(point),T=temperature(w),left=plotPanel($('source'),[-3.5,3.5,-.35,3.35]),right=plotPanel($('image'),[-1.2,1.2,-1.2,1.2]);left.raster(sourceRaster,[-3,3,0,3]);right.raster(squareRaster,[-1,1,-1,1]);sourceContours.forEach(c=>left.line(c,'#17374599',.75));
for(const level of [30,45,75,90])for(const sign of [-1,1]){const product=(level-60)/40,curve=[];for(let i=1;i<=180;i++){const u=sign*i/180,v=product/u;if(Math.abs(v)<=1)curve.push([u,v]);}if(curve.length)right.line(curve,'#17374599',.9);}right.line([[-1,0],[1,0]],'#17374599',.9);right.line([[0,-1],[0,1]],'#17374599',.9);
for(let u=-.75;u<=.75;u+=.5)for(let v=-.75;v<=.75;v+=.5){const norm=Math.hypot(u,v);right.ctx.save();right.ctx.shadowColor='#173745';right.ctx.shadowBlur=3;right.arrow([u,v],[u-.15*v/norm,v-.15*u/norm],'#fff');right.ctx.restore();}
right.line([[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]],'#173745',1.5);for(const [p,label] of [[[-1,-1],'100 °C'],[[1,-1],'20 °C'],[[1,1],'100 °C'],[[-1,1],'20 °C']])right.label(label,p,p[0]>0?-56:7,p[1]>0?17:-10);
for(const [x,label] of [[-1,'−1'],[0,'0'],[1,'1']]){left.dot([x,0]);left.label(label,[x,0],-4,18);}left.dot(point,'P');right.dot(w);right.label('P′',w,w[0]>.7?-29:12,w[1]>.7?-28:28);plotCoordinates($('source'),[-3.5,3.5,-.35,3.35],left.project,['x','y']);plotCoordinates($('image'),[-1.2,1.2,-1.2,1.2],right.project,['u','v']);$('readout').textContent=`P = ${point.map(v=>v.toFixed(3)).join(' + ')}i → (${w.map(v=>v.toFixed(3)).join(', ')}) · T(P) = T(P′) = ${T.toFixed(3)} °C`;state={point,w,T};
$('temperature-value').textContent=T.toFixed(3)+' °C';
for(const id of ['source-scale','image-scale'])drawTemperatureScale($(id),T);
}
document.querySelectorAll('input').forEach(e=>e.addEventListener('input',render));function set(x,y){$('real').value=x;$('imag').value=y;render();}$('center').onclick=()=>set(0,1);$('corner').onclick=()=>set(0,0);$('reset').onclick=()=>set(.5,.7);new ResizeObserver(render).observe($('source'));render();


function paintTemperatureScale(ctx,width,T,top=0){
  const left=32,right=width-32,barTop=top+28,barHeight=16;
  const gradient=ctx.createLinearGradient(left,0,right,0);
  for(const [position,value] of [[0,20],[.5,60],[1,100]])gradient.addColorStop(position,'rgb('+rgb(value).join(',')+')');
  ctx.fillStyle=gradient;ctx.fillRect(left,barTop,right-left,barHeight);
  ctx.strokeStyle='#6b7467';ctx.lineWidth=1;ctx.strokeRect(left,barTop,right-left,barHeight);
  ctx.font='12px system-ui';ctx.fillStyle='#243e36';ctx.textAlign='center';
  for(const value of [20,40,60,80,100]){const x=left+(value-20)/80*(right-left);ctx.beginPath();ctx.moveTo(x,barTop+barHeight);ctx.lineTo(x,barTop+barHeight+5);ctx.stroke();ctx.fillText(value+' °C',x,top+66);}
  const x=left+Math.max(0,Math.min(1,(T-20)/80))*(right-left),label=T.toFixed(2)+' °C';
  ctx.font='600 13px system-ui';const half=ctx.measureText(label).width/2;
  ctx.fillStyle='#0a4f3c';ctx.fillText(label,Math.max(half+2,Math.min(width-half-2,x)),top+13);
  ctx.beginPath();ctx.moveTo(x-5,barTop-7);ctx.lineTo(x+5,barTop-7);ctx.lineTo(x,barTop-1);ctx.closePath();ctx.fill();ctx.textAlign='start';
}
function drawTemperatureScale(canvas,T){
  const width=canvas.clientWidth||360,density=devicePixelRatio||1;
  canvas.width=Math.round(width*density);canvas.height=84*density;
  const ctx=canvas.getContext('2d');ctx.scale(density,density);
  paintTemperatureScale(ctx,width,T);
  canvas.setAttribute('aria-label',heatText('Temperature at P and P prime: ','Temperatura en P y P prima: ')+T.toFixed(3)+' °C'+heatText('; fixed scale 20 to 100 °C.','; escala fija de 20 a 100 °C.'));
  canvas.dataset.temperature=String(T);
}
function thermalFigure(){
  render();
  const width=1100,pad=20,gap=24,column=(width-2*pad-gap)/2,plots=[$('source'),$('image')];
  const heights=plots.map(canvas=>column*canvas.height/canvas.width),height=Math.ceil(Math.max(...heights)+190);
  const output=document.createElement('canvas');output.width=width*2;output.height=height*2;
  output.setAttribute('aria-label',heatText('Thermal fields with their scales, selected temperature and legends','Campos térmicos con sus escalas, temperatura seleccionada y leyendas'));
  const ctx=output.getContext('2d');ctx.scale(2,2);ctx.fillStyle='#fffdf7';ctx.fillRect(0,0,width,height);
  const notes=[heatText('Dark curves: isotherms (30, 45, 60, 75, 90 °C).','Curvas oscuras: isotermas (30, 45, 60, 75, 90 °C).'),heatText('White arrows: direction only; not flux magnitude.','Flechas blancas: dirección; no magnitud del flujo.')];
  plots.forEach((canvas,i)=>{
    ctx.save();ctx.translate(pad+i*(column+gap),0);ctx.fillStyle='#0a4f3c';ctx.font='600 17px Georgia';
    ctx.fillText(canvas.closest('figure').querySelector('figcaption').textContent,0,24);
    ctx.drawImage(canvas,0,40,column,heights[i]);paintTemperatureScale(ctx,column,state.T,48+heights[i]);
    ctx.fillStyle='#243e36';ctx.font='13px system-ui';ctx.fillText(notes[0],0,heights[i]+144);if(i)ctx.fillText(notes[1],0,heights[i]+166);ctx.restore();
  });
  output.dataset.temperature=String(state.T);
  return [output];
}
window.PyConformalCase={capture:()=>({}),validate:extra=>{if(!extra||typeof extra!=='object'||Array.isArray(extra)||Object.keys(extra).length)throw Error('extra');},restore:render,figure:thermalFigure,readings:()=>[
  [heatText('Source point P','Punto de origen P'),state.point[0].toFixed(3)+' + '+state.point[1].toFixed(3)+'i'],
  [heatText('Image point P prime','Punto imagen P prima'),state.w.map(v=>v.toFixed(3)).join(', ')],
  [heatText('Shared temperature','Temperatura compartida'),state.T.toFixed(3)+' °C'],
  [heatText('Fixed temperature scale','Escala fija de temperatura'),'20–100 °C'],
  [heatText('Isotherms','Isotermas'),'30, 45, 60, 75, 90 °C'],
  [heatText('White arrows','Flechas blancas'),heatText('Heat-flow direction only','Solo dirección del flujo térmico')]
]};
