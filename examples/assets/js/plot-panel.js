// Equal-unit canvas panels for the standalone teaching examples.
window.plotPanel = function(canvas, bounds) {
  const width = canvas.clientWidth, height = canvas.clientHeight;
  const density = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * density); canvas.height = Math.round(height * density);
  const ctx = canvas.getContext('2d'); ctx.scale(density, density);
  const [left, right, bottom, top] = bounds;
  const unit = Math.min((width - 50)/(right-left), (height - 50)/(top-bottom));
  const project = ([x,y]) => [width/2 + (x-(left+right)/2)*unit, height/2 - (y-(bottom+top)/2)*unit];
  function line(points, color, weight=1.5, dash=[]) {
    ctx.save(); ctx.beginPath(); ctx.rect(8,8,width-16,height-16); ctx.clip();
    ctx.beginPath(); points.forEach((p,i) => i ? ctx.lineTo(...project(p)) : ctx.moveTo(...project(p)));
    ctx.strokeStyle=color; ctx.lineWidth=weight; ctx.setLineDash(dash); ctx.stroke(); ctx.restore();
  }
  function label(text, point, dx=9, dy=-9, color='#17374a') {
    const [x,y]=project(point); ctx.font='bold 12px system-ui'; ctx.lineWidth=4;
    const labelX=Math.max(8,Math.min(width-8-ctx.measureText(text).width,x+dx));
    const labelY=Math.max(16,Math.min(height-8,y+dy));
    ctx.strokeStyle='white'; ctx.strokeText(text,labelX,labelY); ctx.fillStyle=color; ctx.fillText(text,labelX,labelY);
  }
  function dot(point, text='', color='#ffd479') {
    const [x,y]=project(point); ctx.beginPath(); ctx.arc(x,y,5.5,0,2*Math.PI);
    ctx.fillStyle=color; ctx.fill(); ctx.strokeStyle='#17374a'; ctx.lineWidth=1.7; ctx.stroke();
    if(text)label(text,point);
  }
  function arrow(a,b,color) {
    line([a,b],color,2.2); const p=project(a),q=project(b),angle=Math.atan2(q[1]-p[1],q[0]-p[0]);
    ctx.beginPath(); ctx.moveTo(...q); ctx.lineTo(q[0]-9*Math.cos(angle-.4),q[1]-9*Math.sin(angle-.4));
    ctx.lineTo(q[0]-9*Math.cos(angle+.4),q[1]-9*Math.sin(angle+.4)); ctx.closePath(); ctx.fillStyle=color; ctx.fill();
  }
  function raster(image, extent) {
    const [l,r,b,t]=extent,[x,y]=project([l,t]); ctx.drawImage(image,x,y,(r-l)*unit,(t-b)*unit);
  }
  function grid(step=.5) {
    for(let x=Math.ceil(left/step)*step;x<=right;x+=step)line([[x,bottom],[x,top]],'#d6e3e3',.7);
    for(let y=Math.ceil(bottom/step)*step;y<=top;y+=step)line([[left,y],[right,y]],'#d6e3e3',.7);
    line([[left,0],[right,0]],'#819b9c',1); line([[0,bottom],[0,top]],'#819b9c',1);
  }
  return {ctx,project,line,label,dot,arrow,raster,grid,unit};
};

// Coordinate reference frames are independent of the transformed source grid.
window.plotCoordinates=function(canvas,bounds,project,names){
  const ctx=canvas.getContext('2d'),[l,r,b,t]=bounds,a=project([l,t]),z=project([r,b]);
  const left=Math.max(24,a[0]),right=Math.min(canvas.clientWidth-38,z[0]),top=Math.max(25,a[1]),bottom=Math.min(canvas.clientHeight-25,z[1]);
  if(right-left<40||bottom-top<40)return;
  const step=span=>{const raw=span/4,p=10**Math.floor(Math.log10(raw)),q=raw/p;return(q<=1?1:q<=2?2:q<=5?5:10)*p;};
  const format=(value,unit)=>Math.abs(value)<unit*1e-8?'0':Number(value.toPrecision(5)).toString();
  const xAt=p=>l+(p-a[0])/(z[0]-a[0])*(r-l),yAt=p=>t-(p-a[1])/(z[1]-a[1])*(t-b);
  ctx.save();ctx.setLineDash([]);ctx.strokeStyle='#7d8e91';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(left,top);ctx.lineTo(left,bottom);ctx.lineTo(right,bottom);ctx.stroke();
  const text=(value,x,y,align='left')=>{ctx.textAlign=align;ctx.strokeStyle='#fffdf7';ctx.lineWidth=4;ctx.strokeText(value,x,y);ctx.fillStyle='#405b61';ctx.fillText(value,x,y);};
  ctx.font='11px system-ui';const dx=step(xAt(right)-xAt(left)),dy=step(yAt(top)-yAt(bottom));
  for(let n=Math.ceil(xAt(left)/dx);n<=Math.floor(xAt(right)/dx);n++){const v=n*dx,x=project([v,b])[0];text(format(v,dx),x,bottom+17,'center');}
  for(let n=Math.ceil(yAt(bottom)/dy);n<=Math.floor(yAt(top)/dy);n++){const v=n*dy,y=project([l,v])[1];if(y>top+10&&y<bottom-12)text(format(v,dy),left+5,y+4);}
  ctx.font='bold 13px system-ui';text(names[0],right+7,bottom+3);text(names[1],left-14,top-8);ctx.restore();
};
