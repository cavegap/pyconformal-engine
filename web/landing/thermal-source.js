/* The same steady temperature in two conformally related domains. */
(() => {
  'use strict';
  const es=document.documentElement.lang==='es',L=(en,spanish)=>es?spanish:en;
  const S=window.SCSquare.map,sqrt2=Math.SQRT2;
  const bounds={xmin:-1.5,xmax:3,ymax:2.25,left:40,top:80,width:520,height:260};
  const xy=([x,y])=>[bounds.left+(x-bounds.xmin)*bounds.width/(bounds.xmax-bounds.xmin),bounds.top+(bounds.ymax-y)*bounds.height/bounds.ymax];
  const arc=t=>[1-sqrt2*Math.cos(t),sqrt2*Math.sin(t)];
  function locate(progress){
    const p=Math.max(0,Math.min(1,progress));let z;
    if(p===0)z=[1-sqrt2,0];else if(p===1)z=[1+sqrt2,0];
    else{const desired=-1+2*p;let lo=0,hi=Math.PI;for(let j=0;j<44;j++){const mid=(lo+hi)/2;if(S(arc(mid))[0]<desired)lo=mid;else hi=mid;}z=arc((lo+hi)/2);}
    const w=S(z);return {z,w,T:60-40*w[0]};
  }
  function rgb(T){const a=T<60?[36,83,166]:[238,243,223],b=T<60?[238,243,223]:[196,62,36],f=Math.max(0,Math.min(1,(T<60?T-20:T-60)/40));return a.map((v,i)=>Math.round(v+(b[i]-v)*f));}
  function line(c,points,color,width=1){c.beginPath();points.forEach((p,i)=>i?c.lineTo(...xy(p)):c.moveTo(...xy(p)));c.strokeStyle=color;c.lineWidth=width;c.stroke();}
  function marker(c,x,y,label,color='#ff4eaa'){
    c.save();c.beginPath();c.arc(x,y,14,0,Math.PI*2);c.lineWidth=2.5;c.strokeStyle='#fff8ef';c.stroke();
    c.beginPath();c.arc(x,y,10,0,Math.PI*2);c.fillStyle=color;c.fill();c.lineWidth=3.5;c.strokeStyle='#102d28';c.stroke();
    c.font='800 26px system-ui';c.lineWidth=5;c.strokeText(label,x+15,y-14);c.fillStyle=color;c.fillText(label,x+15,y-14);c.restore();
  }
  function inverse(target,initial=[0,1]){
    let z=initial.slice();
    for(let step=0;step<40;step++){
      const w=S(z),error=[w[0]-target[0],w[1]-target[1]],norm=Math.hypot(...error);if(norm<2e-13)return z;
      const h=1e-5*Math.max(1,Math.hypot(...z)),plus=S([z[0]+h,z[1]]),minus=S([z[0]-h,z[1]]),d=[(plus[0]-minus[0])/(2*h),(plus[1]-minus[1])/(2*h)],den=d[0]*d[0]+d[1]*d[1];
      const delta=[(error[0]*d[0]+error[1]*d[1])/den,(error[1]*d[0]-error[0]*d[1])/den];let accepted=false;
      for(let factor=1;factor>1/32768;factor/=2){const candidate=[z[0]-factor*delta[0],z[1]-factor*delta[1]];if(candidate[1]<=0)continue;const value=S(candidate);if(Math.hypot(value[0]-target[0],value[1]-target[1])<norm){z=candidate;accepted=true;break;}}
      if(!accepted)break;
    }
    const actual=S(z);if(Math.hypot(actual[0]-target[0],actual[1]-target[1])>1e-10)throw Error('Thermal isotherm inverse did not converge');return z;
  }
  let lastQ=[0,1],qCurve;
  function isothermPoint(v){lastQ=inverse([.25,v],lastQ);const w=S(lastQ);return {z:lastQ.slice(),w,T:60-40*w[0]};}

  let base;
  function prepare(){
    const canvas=document.createElement('canvas');canvas.width=600;canvas.height=490;const c=canvas.getContext('2d');
    const texture=document.createElement('canvas');texture.width=260;texture.height=130;const rc=texture.getContext('2d'),pixels=rc.createImageData(260,130);
    for(let row=0;row<130;row++)for(let col=0;col<260;col++){
      const z=[bounds.xmin+(col+.5)/260*(bounds.xmax-bounds.xmin),bounds.ymax*(1-(row+.5)/130)],T=60-40*S(z)[0],offset=4*(row*260+col);pixels.data.set([...rgb(T),255],offset);
    }
    rc.putImageData(pixels,0,0);c.drawImage(texture,bounds.left,bounds.top,bounds.width,bounds.height);
    // Triangular interpolation of Re S = constant gives the source isotherms.
    const rows=36,cols=72,nodes=Array.from({length:rows+1},(_,j)=>Array.from({length:cols+1},(_,i)=>{const z=[bounds.xmin+(bounds.xmax-bounds.xmin)*i/cols,bounds.ymax*j/rows];return {z,T:60-40*S(z)[0]};}));
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const a=nodes[j][i],b=nodes[j][i+1],d=nodes[j+1][i],e=nodes[j+1][i+1];
      for(const triangle of [[a,b,e],[a,e,d]])for(const T of [30,45,60,75,90]){
        const cuts=[];for(let k=0;k<3;k++){const a=triangle[k],b=triangle[(k+1)%3];if((a.T<T)===(b.T<T))continue;const q=(T-a.T)/(b.T-a.T);cuts.push(a.z.map((v,index)=>v+q*(b.z[index]-v)));}if(cuts.length===2)line(c,cuts,'#173e3280',1.3);
      }
    }
    line(c,[[bounds.xmin,0],[bounds.xmax,0]],'#adc4b2',2);
    line(c,[[-1,0],[0,0]],'#edb287',6);line(c,[[1,0],[3,0]],'#a6d6f2',6);
    c.font='23px system-ui';c.textAlign='center';c.fillStyle='#dce7da';
    for(const x of [-1,0,1,2]){const p=xy([x,0]);c.fillText(String(x),p[0],p[1]+26);}
    c.textAlign='start';c.fillText('Im z',bounds.left,57);c.fillText('Re z',bounds.left+bounds.width-40,383);
    const gradient=c.createLinearGradient(65,0,535,0);for(const T of [20,60,100])gradient.addColorStop((T-20)/80,`rgb(${rgb(T).join(',')})`);c.fillStyle=gradient;c.fillRect(65,424,470,16);
    c.font='21px system-ui';c.fillStyle='#f8f1e3';c.textAlign='center';for(const T of [20,40,60,80,100])c.fillText(`${T} °C`,65+(T-20)/80*470,464);
    base=canvas;
  }
  function draw(canvas,progress,phase){
    if(!base)prepare();const c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(base,0,0);
    const path=[];for(let i=0;i<=120;i++)path.push(arc(Math.PI*i/120));line(c,path,'#173c32b0',6);line(c,path,'#ffedb6',3);
    for(let j=0;j<4;j++){
      const p=(phase*.16+j*.25)%1,a=xy(locate(p).z),b=xy(locate(Math.min(1,p+.005)).z);
      c.save();c.translate(...a);c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));c.beginPath();c.moveTo(7,0);c.lineTo(-5,-4);c.lineTo(-5,4);c.closePath();c.fillStyle='#fff7d1';c.strokeStyle='#193e32';c.lineWidth=2;c.stroke();c.fill();c.restore();
    }
    if(!qCurve){qCurve=[];let previous=[0,1];for(let j=0;j<=80;j++){previous=inverse([.25,-.6+.9*j/80],previous);qCurve.push(previous);}}
    c.save();c.setLineDash([6,5]);line(c,qCurve,'#52d8ff',2.5);c.restore();
    const q=isothermPoint(-.15+.45*Math.sin(phase*.45));marker(c,...xy(q.z),'Q','#52d8ff');
    const point=locate(progress);marker(c,...xy(point.z),'P','#ff4eaa');
    const x=65+(point.T-20)/80*470;c.fillStyle='#ff4eaa';c.beginPath();c.moveTo(x,420);c.lineTo(x-5,412);c.lineTo(x+5,412);c.closePath();c.fill();c.textAlign='center';c.font='600 22px system-ui';c.fillText(`${point.T.toFixed(1)} °C`,x,402);
    canvas.dataset.x=String(point.z[0]);canvas.dataset.y=String(point.z[1]);canvas.dataset.temperature=String(point.T);canvas.dataset.imageX=String(point.w[0]);canvas.dataset.imageY=String(point.w[1]);
    canvas.setAttribute('aria-label',L('Upper-half-plane temperature field with P on a flow path and Q on a 50 degree isotherm','Campo térmico en el semiplano superior con P en una línea de flujo y Q en una isoterma de 50 grados'));
    canvas.dataset.qx=String(q.z[0]);canvas.dataset.qy=String(q.z[1]);canvas.dataset.qTemperature=String(q.T);
    return {...point,q};
  }
  window.HeroThermalSource=Object.freeze({locate,inverse,draw,marker});
})();
