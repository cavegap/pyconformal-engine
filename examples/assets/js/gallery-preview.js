/* Small deterministic model views. Shared numerical kernels match the experiments. */
(() => {
 'use strict';
 const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]];
 const div=(a,b)=>{const d=b[0]**2+b[1]**2;return [(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d];};
 const exp=([x,y])=>[Math.exp(x)*Math.cos(y),Math.exp(x)*Math.sin(y)],log=([x,y])=>[Math.log(Math.hypot(x,y)),Math.atan2(y,x)];
 const cayley=z=>mul([0,1],div([1-z[0],-z[1]],[1+z[0],z[1]]));
 const colors={source:'#237e6b',image:'#bc633d',point:'#d13879',pair:'#276ec1',grid:'#9db1a0',ink:'#294b3a'};
 const samples=(f,n=40)=>Array.from({length:n+1},(_,i)=>f(i/n));
 const house=[[-.65,-.65],[.65,-.65],[.65,.25],[0,.85],[-.65,.25],[-.65,-.65]];
 const houseAt=t=>{const a=((t%1)+1)%1*(house.length-1),j=Math.floor(a),r=a-j;return house[j].map((v,i)=>v+(house[j+1][i]-v)*r);};
 const K=k=>{let a=1,b=Math.sqrt(1-k*k);for(let i=0;i<30;i++){const c=(a+b)/2;b=Math.sqrt(a*b);a=c;}return Math.PI/(2*a);};
 const impedance=g=>{const k=2/(2+2*g);return 376.730313668/(4*Math.sqrt(4))*K(Math.sqrt(1-k*k))/K(k);};
 const labels={"Original": "Original", "Reflection": "Reflexión", "Source curves": "Curvas de origen", "Mapped curves": "Curvas imagen", "Source plane": "Plano de origen", "Image plane": "Plano imagen", "Before Log": "Antes de Log", "After Log": "Después de Log", "Unit disk": "Disco unidad", "Half-plane": "Semiplano", "Three anchors": "Tres referencias", "Three images": "Tres imágenes", "Straight grid": "Retícula recta", "Circles and rays": "Círculos y rayos", "Square plate": "Placa cuadrada", "Square": "Cuadrado", "Hemisphere": "Hemisferio", "Normalized crop": "Recorte normalizado", "Cubic image": "Imagen cúbica", "Torus": "Toro", "Sphere": "Esfera", "Ideal guide": "Guía ideal", "50 Ω target": "Objetivo: 50 Ω", "Ground": "Tierra", "Signal": "Señal", "Electrodes": "Electrodos", "Capacitance": "Capacitancia", "Local slope": "Pendiente local", "Lunar coordinates": "Coordenadas lunares", "Peirce map": "Mapa de Peirce", "Globe": "Globo", "Mercator": "Mercator", "Peirce": "Peirce", "Global Peirce": "Peirce global", "One Moon": "Una Luna", "Local length scale": "Escala local de longitud", "Repeated tiles": "Piezas repetidas", "One location, three copies": "Una ubicación, tres copias", "Tycho": "Tycho", "Local tangent": "Tangente local", "Angles and local scale": "Ángulos y escala local", "Numerical conformal fit": "Ajuste conforme numérico", "Sphere texture": "Textura esférica", "Soap film": "Película de jabón", "Folded patch": "Parche plegado", "Planar chart": "Carta plana", "Synthetic chart": "Carta sintética", "Two points \u00b7 one image": "Dos puntos · una imagen", "Paired edges": "Bordes identificados"};
 const cache=new Map();
 function sample(slug,t){
  const p=[.45+.22*Math.cos(t*.65),.4+.2*Math.sin(t*.65)];
  if(slug==='group-p'){
   const a=.25+.28*Math.sin(t*.45),R=([x,y])=>[Math.cos(2*a)*x+Math.sin(2*a)*y,Math.sin(2*a)*x-Math.cos(2*a)*y];
   const vertices=[[-.65,-.55],[.5+.12*Math.cos(t*.6),-.5],[.05,.75]];
   return {p:vertices[1],q:R(vertices[1]),vertices,image:vertices.map(R),axis:a};
  }
  if(slug==='object-reveal'){const q=houseAt(.12+t*.055);return {p:exp(q),q};}
  if(slug==='disk-to-halfplane'){const p=[.6*Math.cos(t*.35),.6*Math.sin(t*.35)];return {p,q:cayley(p)};}
  if(slug==='mobius-lab'){
   const p=[.68*Math.cos(t*.35),.52*Math.sin(t*.35)],a=[.35,.1],f=z=>div([z[0]-a[0],z[1]-a[1]],[1-a[0]*z[0]-a[1]*z[1],-a[0]*z[1]+a[1]*z[0]]);
   return {p,q:f(p),map:f};
  }
  if(slug==='exponential-map'){const p=[.25*Math.sin(t*.5),1.1*Math.sin(t*.3)];return {p,q:exp(p)};}
  if(slug.startsWith('schwarz-christoffel')){
   const p=[.7*Math.cos(t*.5),.9+.3*Math.sin(t*.5)],q=SCSquare.map(p);return {p,q,temperature:60+40*q[0]*q[1]};
  }
  if(['coplanar-waveguide','coplanar-sensor','sensor-sensitivity'].includes(slug)){
   const gap=.3+.9*(.5+.5*Math.sin(t*.45)),study=SensorSensitivityModel.study(2,.2,1.4,30,4,gap);
   return {gap,study,value:slug==='coplanar-waveguide'?impedance(gap):study.C};
  }
  if(['peirce-atlas','lunar-thesis-interactive','figure-mosaic','figure-global','figure-tiles'].includes(slug)){
   const lon=15+40*Math.sin(t*.23),lat=25+18*Math.cos(t*.3),q=PeirceMap.project(lon,lat);
   const l=lon*Math.PI/180,f=lat*Math.PI/180;
   return {lon,lat,q,relative:PeirceMap.relativeScale(lon,lat),globe:[Math.cos(f)*Math.sin(l),Math.sin(f)],mercator:[l,Math.log(Math.tan(Math.PI/4+f/2))]};
  }
  if(['catenoid','surface-texture','cortical-flattening'].includes(slug)){
   const p=[.5+.28*Math.sin(t*.45),.5+.24*Math.cos(t*.32)];
   return {p};
  }
  if(slug==='riemann-torus'){
   const p=[.24+.12*Math.sin(t*.4),.31+.11*Math.cos(t*.3)],mate=RiemannTorus.mate(p);
   return {p,mate,q:RiemannTorus.evaluate(p).sphere,paired:RiemannTorus.evaluate(mate).sphere,torus:RiemannTorus.torus(p),torusMate:RiemannTorus.torus(mate)};
  }
  if(slug==='figure-north'){const p=[.6*Math.cos(t*.3),.6*Math.sin(t*.3)];return {p,q:SCSquare.map(cayley(p))};}
  return {p,q:slug==='figure-cube'?mul(mul(p,p),p):mul(p,p)};
 }

 // Normalized SC field direction, with the same phase convention as the two experiments.
 function fieldDirection(x,y,k,sensor){
  const phase=(Math.atan2(y,x+1)+Math.atan2(y,x+k)+Math.atan2(y,x-k)+Math.atan2(y,x-1))/2;
  return sensor?[Math.cos(phase),Math.sin(phase)]:[Math.sin(phase),-Math.cos(phase)];
 }
 function fieldTrace(start,k,sensor,halfSpan){
  const points=[[start,0]],step=Math.min(.018,(1-k)/12);let x=start,y=step/3;
  for(let i=0;i<360;i++){
   points.push([x,y]);const [dx,dy]=fieldDirection(x,y,k,sensor),mid=y+dy*step/2;
   if(mid<=0){points.push([x-dx*y/dy,0]);break;}
   const [mx,my]=fieldDirection(x+dx*step/2,mid,k,sensor),nx=x+mx*step,ny=y+my*step;
   if(ny<=0){points.push([x+(nx-x)*y/(y-ny),0]);break;}
   if(Math.abs(nx*halfSpan)>3.65||ny*halfSpan>1.4)break;
   x=nx;y=ny;
  }
  return points;
 }
 function scene(slug,t,language='en'){
  const word=value=>language==='es'?(labels[value]||value):value;
  const nodes=[],state=sample(slug,t),push=(tag,attrs,text)=>nodes.push({tag,attrs,text});
  const path=(points,color,width=1.6,dash,maxJump=Infinity)=>{let d='',previous=null;for(const p of points){if(!p||!p.every(Number.isFinite)){previous=null;continue;}const jump=previous&&Math.hypot(p[0]-previous[0],p[1]-previous[1])>maxJump;d+=(previous&&!jump?'L':'M')+p.map(v=>v.toFixed(2)).join(' ');previous=p;}push('path',{d,fill:'none',stroke:color,'stroke-width':width,'stroke-linecap':'round',...(dash?{'stroke-dasharray':dash}:{})});};
  const line=(a,b,color=colors.grid,width=1)=>path([a,b],color,width);
  const text=(x,y,value,color=colors.ink,size=12)=>push('text',{x,y,fill:color,'font-size':size,'font-family':'system-ui','text-anchor':'middle'},word(value));
  const dot=(p,label='P',color=colors.point)=>{push('circle',{cx:p[0],cy:p[1],r:4.7,fill:color,stroke:'#fffaf0','stroke-width':2});if(label)text(p[0]+10,p[1]-8,label,color,11);};
  const project=(cx,cy,scale)=>p=>[cx+p[0]*scale,cy-p[1]*scale];
  const L=project(84,82,51),R=project(274,82,51);
  const axes=(view)=>{line(view([-1.15,0]),view([1.15,0]));line(view([0,-1.15]),view([0,1.15]));};
  const arrow=()=>{line([170,82],[190,82],colors.ink,1.4);path([[185,77],[190,82],[185,87]],colors.ink,1.4);};
  const circle=(view,r=1,color=colors.grid)=>path(samples(i=>view([r*Math.cos(i*2*Math.PI),r*Math.sin(i*2*Math.PI)]),64),color);
  const image=(href,x,y,width,height,transform)=>push('image',{href,x,y,width,height,...(transform?{transform}:{})});
  const square=(x,y,size)=>push('rect',{x,y,width:size,height:size,rx:2,fill:'none',stroke:colors.grid,'stroke-width':1});
  const heatColor=value=>{const a=value<60?[51,120,170]:[247,236,207],b=value<60?[247,236,207]:[196,83,53],r=Math.max(0,Math.min(1,value<60?(value-20)/40:(value-60)/40));return 'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*r)).join(',')+')';};
  const mappedGrid=(map,view)=>{for(const v of [-.8,-.4,0,.4,.8]){path(samples(s=>view(map([v,-.95+1.9*s]))),colors.grid,.8);path(samples(s=>view(map([-.95+1.9*s,v]))),colors.grid,.8);}};
  if(slug==='group-p'){
   axes(L);axes(R);arrow();path([...state.vertices,state.vertices[0]].map(L),colors.source,2.4);path([...state.image,state.image[0]].map(R),colors.image,2.4);
   path([[-1.1*Math.cos(state.axis),-1.1*Math.sin(state.axis)],[1.1*Math.cos(state.axis),1.1*Math.sin(state.axis)]].map(L),'#8e7ca1',1,'4 4');
   state.vertices.forEach((p,i)=>dot(L(p),['O','A','B'][i],[colors.ink,colors.point,colors.pair][i]));state.image.forEach((p,i)=>dot(R(p),['O′','A′','B′'][i],[colors.ink,colors.point,colors.pair][i]));
  }else if(['square-map','conformal-angle','figure-cube'].includes(slug)){
   const map=slug==='figure-cube'?z=>mul(mul(z,z),z):z=>mul(z,z);mappedGrid(z=>z,L);mappedGrid(map,R);axes(L);axes(R);arrow();
   if(slug==='conformal-angle'){
    for(const [j,T] of [[0,[1,.15]],[1,[.3,1]]]){
     const curve=s=>add(state.p,[s*T[0]+.22*s*s,s*T[1]-.14*s*s]);
     path(samples(i=>L(curve(-.65+1.3*i))),j?colors.pair:colors.source,2);
     path(samples(i=>R(map(curve(-.65+1.3*i)))),j?colors.pair:colors.image,2);
     const tangent=mul([2*state.p[0],2*state.p[1]],T);path([-.36,.36].map(s=>L(add(state.p,T.map(v=>v*s)))),'#795d91',1.3,'4 3');path([-.36,.36].map(s=>R(add(state.q,tangent.map(v=>v*s)))),'#795d91',1.3,'4 3');
    }
   }
   dot(L(state.p));dot(R(state.q),'P′');text(180,145,slug==='figure-cube'?'w = z³':'w = z²');
  }else if(slug==='object-reveal'){
   const A=project(84,98,34),B=project(274,88,57),outline=samples(i=>houseAt(i===1?.999999:i),100);arrow();path(outline.map(p=>A(exp(p))),colors.source,2.3);path(outline.map(B),colors.image,2.3);dot(A(state.p));dot(B(state.q),'P′');text(180,145,'w = Log(z)');
  }else if(['disk-to-halfplane','mobius-lab','exponential-map','figure-north'].includes(slug)){
   const isC=slug==='disk-to-halfplane',isN=slug==='figure-north',map=isC?cayley:isN?z=>SCSquare.map(cayley(z)):slug==='mobius-lab'?state.map:exp;
   const A=slug==='exponential-map'?project(84,82,20):L,B=isC?project(274,119,23):slug==='exponential-map'?project(274,82,18):R;
   arrow();if(slug==='exponential-map'){
    for(const x of [-1,-.5,0,.5,1]){const points=samples(i=>[x,-Math.PI+2*Math.PI*i],64);path(points.map(A),colors.grid);path(points.map(p=>B(exp(p))),colors.image,1);}
    for(const y of [-Math.PI,-Math.PI/2,0,Math.PI/2,Math.PI]){const points=samples(i=>[-1+2*i,y]);path(points.map(A),colors.grid);path(points.map(p=>B(exp(p))),colors.image,1);}
   }
   else{circle(A,1,colors.source);if(!isC&&!isN)circle(B,1,colors.image);if(isN)square(223,31,102);for(const r of [.3,.6,.86]){circle(A,r);path(samples(i=>{const q=B(map([r*Math.cos(i*2*Math.PI),r*Math.sin(i*2*Math.PI)]));return isC&&(q[0]<210||q[0]>340||q[1]<14||q[1]>136)?null:q;},120),colors.image,1);}}
   if(isC)line([211,119],[337,119],colors.ink,1.3);dot(A(state.p));dot(B(state.q),'P′');text(180,146,isC?'w = i(1 − z)/(1 + z)':isN?'S(Cayley(z))':slug==='mobius-lab'?'w = (z − a)/(1 − āz)':'w = exp(z)');
  }else if(slug.startsWith('schwarz-christoffel')){
   const A=p=>[84+p[0]*35,130-p[1]*35],B=project(274,80,52),thermal=slug.endsWith('heat');
   if(thermal){
    if(!cache.has('heat')){const cells=[];for(let i=0;i<10;i++)for(let j=0;j<10;j++){const p=[-1.7+i*.34,.08+j*.245],q=SCSquare.map(add(p,[.17,.1225]));cells.push({x:A(p)[0],y:A([p[0],p[1]+.245])[1],width:12,height:8.7,fill:heatColor(60+40*q[0]*q[1])});const u=-1+i*.2,v=-1+j*.2;cells.push({x:B([u,v])[0],y:B([u,v+.2])[1],width:10.5,height:10.5,fill:heatColor(60+40*(u+.1)*(v+.1))});}cache.set('heat',cells);}
    for(const cell of cache.get('heat'))push('rect',cell);
   }else{
    if(!cache.has('sc-lines'))cache.set('sc-lines',[.25,.6,1,1.7,2.5].map(v=>{const points=samples(i=>[-1.7+3.4*i,v],24);return [points,points.map(p=>SCSquare.map(p))];}));
    for(const [source,image] of cache.get('sc-lines')){path(source.map(A),colors.grid);path(image.map(B),colors.image,1);}
   }
   line(A([-1.9,0]),A([1.9,0]),colors.source,2);square(222,28,104);arrow();dot(A(state.p));dot(B(state.q),'P′');text(180,148,thermal?'T(P) = T(P′) = '+state.temperature.toFixed(1)+' °C':'w = S(z)');

  }else if(['coplanar-waveguide','coplanar-sensor','sensor-sensitivity'].includes(slug)){
   const sensor=slug!=='coplanar-waveguide',sensitivity=slug==='sensor-sensitivity',g=state.gap;
   const rows=sensor?state.study.rows:samples(i=>{const g=.2+i*1.2;return [g,impedance(g)];},80),yMax=Math.max(...rows.map(p=>p[1]))*1.15;
   const B=p=>[211+(p[0]-.2)/1.2*126,114-p[1]/yMax*76];

   const chartGrid=(view,yTicks,bottom,left,right,top)=>{
    for(const x of [.2,.8,1.4]){
     const a=view([x,0]);line([a[0],top],[a[0],bottom],'#c4cbb7',.65);
     text(a[0],bottom+11,x.toFixed(1),colors.ink,8);
    }
    for(const value of yTicks)if(value<yMax){
     const a=view([.2,value]);line([left,a[1]],[right,a[1]],'#c4cbb7',.65);text(left-9,a[1]+2.7,String(value),colors.ink,8);
    }
    text(left-8,bottom+3,'0',colors.ink,8);
   };
   const copper=(x,width,signal=false)=>push('rect',{x,y:77,width,height:7,rx:1.3,fill:signal?'#b95f3c':'#ac774a',stroke:'#7f573a','stroke-width':.6});
   const dimension=(left,right)=>{line([left,61],[right,61],colors.ink,1);line([left,57],[left,65],colors.ink,1);line([right,57],[right,65],colors.ink,1);text((left+right)/2,54,sensor?'g':'s',colors.ink,10);};
   if(sensitivity){
    const V=p=>[32+(p[0]-.2)/1.2*298,121-p[1]/yMax*84];
    chartGrid(V,[1,2,3],121,32,330,29);
    line([32,121],[330,121],'#7d9482');line([32,121],[32,29],'#7d9482');
    text(56,18,'C (pF)',colors.ink,10);text(310,141,'g (mm)',colors.ink,9);
    line([111,14],[130,14],colors.source,2);text(150,18,'C(g)',colors.ink,10);path([[195,14],[216,14]],colors.image,2,'4 3');text(262,18,'Local tangent',colors.ink,10);
    path(rows.map(V),colors.source,2.4);const d=.25;
    path([[-d,-d*state.study.slope],[d,d*state.study.slope]].map(p=>V([g+p[0],state.study.C+p[1]])),colors.image,2.2,'5 4');
    line(V([g,0]),V([g,state.study.C]),'#a39479',.8);dot(V([g,state.study.C]),'');
    text(180,153,word('Local slope')+': '+state.study.slope.toFixed(1)+' pF/mm',colors.ink,11);
   }else{
    push('rect',{x:15,y:49,width:136,height:65,rx:5,fill:'#e6ddbf',stroke:'#d4c7a5','stroke-width':.7});
    const gap=g*18;
    text(83,15,sensor?'Electrodes':'Ideal guide',colors.ink,11);
    text(274,15,sensor?'Capacitance':'50 Ω target',colors.ink,11);
    if(sensor){
     copper(83-gap/2-36,36);copper(83+gap/2,36);
     text(83-gap/2-18,72,'−',colors.ink,12);text(83+gap/2+18,72,'+',colors.ink,12);
     dimension(83-gap/2,83+gap/2);
    }else{
     copper(23,65-gap-23);copper(65,36,true);copper(101+gap,151-101-gap);
     text(37,41,'Ground',colors.ink,9);text(83,41,'Signal',colors.ink,9);text(135,41,'Ground',colors.ink,9);
     dimension(101,101+gap);
    }
    const halfSpan=sensor?2+g/2:1+g,k=sensor?(g/2)/halfSpan:1/halfSpan;
    const seeds=sensor?[.045,.115,.2].map(v=>k+v*(1-k)):[-.9,-.7,.7,.9].map(v=>v*k);
    for(const seed of seeds){
     const points=fieldTrace(seed,k,sensor,halfSpan).map(p=>[83+18*halfSpan*p[0],84+18*halfSpan*p[1]]);
     path(points,'#377e6d',1.15);
     if(points.length>8){const i=Math.floor(points.length*.55),p=points[i],previous=points[i-2],angle=Math.atan2(p[1]-previous[1],p[0]-previous[0]);path([[p[0]-3*Math.cos(angle-.55),p[1]-3*Math.sin(angle-.55)],p,[p[0]-3*Math.cos(angle+.55),p[1]-3*Math.sin(angle+.55)]],'#377e6d',1.1);}
    }
    text(83,127,'E · εᵣ = 4',colors.ink,10);text(83,146,(sensor?'g':'s')+' = '+g.toFixed(2)+' mm',colors.ink,11);
    arrow();chartGrid(B,sensor?[1,2,3]:[25,50,75],114,211,337,33);line([211,114],[337,114],'#7d9482');line([211,114],[211,33],'#7d9482');
    text(231,29,sensor?'C (pF)':'Z₀ (Ω)',colors.ink,9.5);text(274,137,sensor?'g (mm)':'s (mm)',colors.ink,9);
    if(!sensor){
     if(!cache.has('cpw-target')){let lo=.2,hi=1.4;for(let i=0;i<45;i++){const mid=(lo+hi)/2;if(impedance(mid)<50)lo=mid;else hi=mid;}cache.set('cpw-target',(lo+hi)/2);}
     path([[.2,50],[1.4,50]].map(B),'#8b8d6a',1,'3 4');text(324,B([1.4,50])[1]-4,'50 Ω',colors.ink,8.5);
     const q=B([cache.get('cpw-target'),50]);push('circle',{cx:q[0],cy:q[1],r:3.5,fill:'#fffaf0',stroke:'#816443','stroke-width':1.4});
    }
    path(rows.map(B),colors.image,2.2);
    path([B([g,0]),B([g,state.value])],'#a39479',.8,'2 3');dot(B([g,state.value]),'',colors.point);
    text(274,148,(sensor?'C(g) = ':'Z₀(s) = ')+state.value.toFixed(1)+(sensor?' pF':' Ω'),colors.ink,11);
   }
  }else if(['catenoid','surface-texture','cortical-flattening'].includes(slug)){
   const folded=slug==='cortical-flattening',film=slug==='catenoid';
   const view=p=>[274+43*(p[0]*.92-p[1]*.38),84+43*(p[0]*.23+p[1]*.55-p[2]*.8)];
   const domain=p=>[25+120*p[0],127-86*p[1]];
   let map;
   if(folded){
    if(!cache.has('folded-preview'))cache.set('folded-preview',SurfaceModels.flatten(1));
    const mesh=cache.get('folded-preview'),us=mesh.uv.map(p=>p[0]),vs=mesh.uv.map(p=>p[1]),lo=[Math.min(...us),Math.min(...vs)],span=[Math.max(...us)-Math.min(...us),Math.max(...vs)-Math.min(...vs)];
    const source=p=>[84+44*(p[0]*.92-p[1]*.38),83+44*(p[0]*.23+p[1]*.55-p[2]*.8)];
    const flat=p=>[220+108*(p[0]-lo[0])/span[0],126-88*(p[1]-lo[1])/span[1]];
    for(let j=0;j<=mesh.n;j+=2)for(const vertical of [false,true]){
     const ids=Array.from({length:mesh.n+1},(_,i)=>vertical?i*(mesh.n+1)+j:j*(mesh.n+1)+i);
     path(ids.map(i=>source(mesh.points[i])),'#4f8295',.85);
     path(ids.map(i=>flat(mesh.uv[i])),'#ad7951',.85);
    }
    const id=Math.round(state.p[1]*mesh.n)*(mesh.n+1)+Math.round(state.p[0]*mesh.n);
    dot(source(mesh.points[id]));dot(flat(mesh.uv[id]),'P');
    text(84,16,'Folded patch',colors.ink,10);text(274,16,'Planar chart',colors.ink,10);
   }else{
    if(film)map=p=>SurfaceModels.catenoid(2*Math.PI*p[0],(-1+2*p[1])*.9,.9);
    else map=p=>SurfaceModels.texture((p[0]-.5)*2.4,(p[1]-.5)*2.4);
    for(let j=0;j<=10;j++){
     const v=j/10;
     for(const points of [samples(i=>[v,i],32),samples(i=>[i,v],32)]){
      path(points.map(domain),'#9cabb7',.7);path(points.map(p=>view(map(p))),'#4f8295',.85);
     }
    }
    dot(domain(state.p));dot(view(map(state.p)),'P');
    text(84,16,'Planar chart',colors.ink,10);text(274,16,film?'Soap film':'Sphere texture',colors.ink,10);
   }
   arrow();text(180,153,folded?'Numerical conformal fit':'Angles and local scale',colors.ink,10);

  }else if(slug==='riemann-torus'){
   const A=p=>[17+58*p[0],113-58*p[1]],T=p=>[170+40*p[0],83+20*p[1]-40*p[2]],B=p=>[302+43*p[0],82-43*p[2]];
   // The embedded torus is an illustration of the quotient, not an isometric chart.
   square(17,55,58);
   for(const v of [.25,.5,.75]){line(A([v,0]),A([v,1]),colors.grid,.55);line(A([0,v]),A([1,v]),colors.grid,.55);}
   for(const v of [0,1]){
    line(A([0,v]),A([1,v]),colors.source,1.8);line(A([v,0]),A([v,1]),colors.pair,1.8);
    path([A([.43,v-.05]),A([.52,v]),A([.43,v+.05])],colors.source,1.3);
    path([A([v-.05,.43]),A([v,.52]),A([v+.05,.43])],colors.pair,1.3);
   }
   if(!cache.has('torus-wire')){
    const curves=[];
    for(let j=0;j<12;j++)curves.push(samples(u=>T(RiemannTorus.torus([j/12,u])),48));
    for(let j=0;j<8;j++)curves.push(samples(u=>T(RiemannTorus.torus([u,j/8])),64));
    cache.set('torus-wire',curves);
   }
   for(const curve of cache.get('torus-wire'))path(curve,'#91b5a3',.65);
   path(samples(u=>T(RiemannTorus.torus([u,0])),64),colors.source,1.4);
   path(samples(u=>T(RiemannTorus.torus([0,u])),48),colors.pair,1.3);
   push('circle',{cx:302,cy:82,r:43,fill:'#edf0e5',stroke:colors.grid,'stroke-width':1});
   for(const lat of [-45,0,45]){
    const f=lat*Math.PI/180;
    path(samples(u=>B([Math.cos(f)*Math.sin(u*Math.PI*2),0,Math.sin(f)]),48),colors.grid,.65);
   }
   for(const angle of [-60,-30,0,30,60]){
    const a=angle*Math.PI/180;
    path(samples(u=>{const f=-Math.PI/2+Math.PI*u;return B([Math.cos(f)*Math.sin(a),0,Math.sin(f)]);}),colors.grid,.65);
   }
   dot(A(state.p));dot(A(state.mate),'Q',colors.pair);
   dot(T(state.torus),'P',colors.point);dot(T(state.torusMate),'Q',colors.pair);
   const common=B(state.q);
   push('circle',{cx:common[0],cy:common[1],r:6.5,fill:colors.pair,stroke:'#fffaf0','stroke-width':1.5});
   push('circle',{cx:common[0],cy:common[1],r:3.3,fill:colors.point});
   text(46,130,'Paired edges',colors.ink,9);
   text(170,130,'P ≠ Q',colors.ink,10);
   text(302,137,'F(P) = F(Q)',colors.ink,10);
   text(180,155,'Two points · one image',colors.ink,10);

  }else if(slug==='figure-tiles'){
   text(180,13,'Repeated tiles',colors.ink,11);
   for(let j=0;j<3;j++){const x=10+j*117,sign=j%2?-1:1;image('assets/images/lunar-thesis-tile.jpg',x,24,106,106,j%2?'rotate(180 '+(x+53)+' 77)':null);path([[x,77],[x+53,24],[x+106,77],[x+53,130],[x,77]],'#9dcfc4',.8);dot([x+53+53*sign*state.q[0],77-53*sign*state.q[1]],'P');}
   text(180,151,'One location, three copies',colors.ink,10.5);
  }else if(slug==='figure-global'){
   const B=project(180,80,62);text(180,11,'Global Peirce',colors.ink,10);
   if(!cache.has('graticule')){const curves=[];for(const lat of [-60,-30,0,30,60])curves.push(samples(i=>PeirceMap.project(-179+358*i,lat),120));for(const lon of [-135,-90,-45,0,45,90,135])curves.push(samples(i=>PeirceMap.project(lon,-89+178*i),100));cache.set('graticule',curves);}
   for(const curve of cache.get('graticule'))path(curve.map(B),colors.grid,.8,undefined,100);
   square(118,18,124);path([[-1,0],[0,1],[1,0],[0,-1],[-1,0]].map(B),'#348986',1.6);
   text(180,77,'N',colors.ink,9);for(const p of [[-1,-1],[-1,1],[1,-1],[1,1]])text(B(p)[0]+(p[0]<0?-7:7),B(p)[1]+3,'S',colors.ink,8);
   dot(B(state.q),'P');text(180,157,'One Moon',colors.ink,10);
  }else if(slug==='figure-mosaic'){
   text(180,13,'Local length scale',colors.ink,11);
   image('assets/images/lunar-thesis-tile.jpg',80,23,122,122);path([[80,84],[141,23],[202,84],[141,145],[80,84]],'#84eddd',1.2);dot([141+61*state.q[0],84-61*state.q[1]],'P');
   const palette=['#fde725','#5ec962','#21918c','#3b528b','#440154'];palette.forEach((fill,i)=>push('rect',{x:251,y:35+i*17,width:12,height:18,fill}));
   text(286,39,'5×+',colors.ink,10);text(286,121,'1×',colors.ink,10);
   const level=120-85*Math.log(Math.max(1,Math.min(5,state.relative)))/Math.log(5);
   path([[244,level-3],[249,level],[244,level+3]],colors.point,2);
   text(293,85,state.relative.toFixed(2)+'×',colors.ink,11);
  }else if(slug==='lunar-thesis-interactive'){
   const G=p=>[58+42*p.globe[0],78-42*p.globe[1]],M=project(178,102,32),W=p=>[297+49*p.q[0],78-49*p.q[1]];
   push('circle',{cx:58,cy:78,r:42,fill:'#dae1d4',stroke:colors.grid,'stroke-width':1});
   for(const lat of [-45,0,45])path(samples(i=>{const l=(-90+180*i)*Math.PI/180,f=lat*Math.PI/180;return [58+42*Math.cos(f)*Math.sin(l),78-42*Math.sin(f)];}),colors.grid,.8);
   for(const lon of [-50,0,50])path(samples(i=>{const f=(-90+180*i)*Math.PI/180,l=lon*Math.PI/180;return [58+42*Math.cos(f)*Math.sin(l),78-42*Math.sin(f)];}),colors.grid,.8);

   for(const lon of [-60,0,60]){const x=M([lon*Math.PI/180,0])[0];line([x,43],[x,128],colors.grid,.65);}
   for(const lat of [-15,0,30,60]){const y=M([0,Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))])[1];line([133,y],[215,y],colors.grid,.65);}
   for(const [lon,lat] of [[-11.36,-43.31],[-20.08,9.62]]){const l=lon*Math.PI/180,f=lat*Math.PI/180;push('ellipse',{cx:58+42*Math.cos(f)*Math.sin(l),cy:78-42*Math.sin(f),rx:3,ry:2,fill:'#c5cebd',stroke:'#a6b69d','stroke-width':.7});}
   line([133,128],[215,128]);line([133,128],[133,28]);image('assets/images/lunar-thesis-tile.jpg',248,29,98,98);

   path([[248,78],[297,29],[346,78],[297,127],[248,78]],'#a3d1c5',.8);
   const trail=samples(i=>sample(slug,t-3+3*i),20);path(trail.map(G),'#b9688d',1.2);path(trail.map(p=>M(p.mercator)),'#b9688d',1.2);path(trail.map(W),'#b9688d',1.2);
   dot(G(state),'P');dot(M(state.mercator),'P');dot(W(state),'P');
   for(const [a,b] of [[108,123],[222,239]]){line([a,80],[b,80],colors.ink,1);path([[b-4,77],[b,80],[b-4,83]],colors.ink,1);}
   text(58,14,'Globe',colors.ink,10.5);text(178,14,'Mercator',colors.ink,10.5);text(297,14,'Peirce',colors.ink,10.5);
   text(180,151,'λ = '+state.lon.toFixed(0)+'° · φ = '+state.lat.toFixed(0)+'°',colors.ink,11);
  }else{
   const A=p=>[13+(p.lon+180)/360*145,44+(90-p.lat)/180*72.5],B=p=>[281+62*p.q[0],82-62*p.q[1]];
   text(84,14,'Lunar coordinates',colors.ink,10.5);text(281,14,'Peirce map',colors.ink,10.5);
   image('assets/images/lunar-global-wac.jpg',13,44,145,72.5);image('assets/images/lunar-thesis-tile.jpg',219,20,124,124);
   for(const lon of [-90,0,90])line([13+(lon+180)/360*145,44],[13+(lon+180)/360*145,116.5],'#a8c9b6',.6);
   for(const lat of [-45,0,45])line([13,44+(90-lat)/180*72.5],[158,44+(90-lat)/180*72.5],'#a8c9b6',.6);
   path([[219,82],[281,20],[343,82],[281,144],[219,82]],'#9bd5c5',1);
   const crater={lon:-11.36,lat:-43.31,q:PeirceMap.project(-11.36,-43.31)};
   for(const v of [A(crater),B(crater)]){push('circle',{cx:v[0],cy:v[1],r:2.2,fill:'none',stroke:'#e4d4a3','stroke-width':1.1});text(v[0]+10,v[1]+10,'Tycho','#e4d4a3',8);}
   const trail=samples(i=>sample(slug,t-3+3*i),20);path(trail.map(A),'#e29ab5',1.2);path(trail.map(B),'#e29ab5',1.2);
   dot(A(state),'P');dot(B(state),'P′');arrow();
   text(83,141,'λ '+state.lon.toFixed(0)+'° · φ '+state.lat.toFixed(0)+'°',colors.ink,10.5);
  }
  const headings={
   'group-p':['Original','Reflection'],'conformal-angle':['Source curves','Mapped curves'],'square-map':['Source plane','Image plane'],
   'object-reveal':['Before Log','After Log'],'disk-to-halfplane':['Unit disk','Half-plane'],'mobius-lab':['Three anchors','Three images'],
   'exponential-map':['Straight grid','Circles and rays'],'schwarz-christoffel-square':['Half-plane','Square'],
   'schwarz-christoffel-heat':['Half-plane','Square plate'],'figure-cube':['Normalized crop','Cubic image'],'figure-north':['Hemisphere','Square']
  };
  if(headings[slug])for(const [i,title] of headings[slug].entries()){const x=i?274:84;push('rect',{x:x-68,y:1,width:136,height:17,rx:3,fill:'#fffaf0','fill-opacity':.85});text(x,13,title,colors.ink,10.5);}
  const arc=(center,a,b,radius,color)=>{
   let angle=b-a;while(angle>Math.PI)angle-=2*Math.PI;while(angle<-Math.PI)angle+=2*Math.PI;
   path(samples(i=>[center[0]+radius*Math.cos(a+angle*i),center[1]-radius*Math.sin(a+angle*i)],16),color,1.8);
  };
  if(slug==='group-p'){
   for(const [vertices,view] of [[state.vertices,L],[state.image,R]]){const [o,a,b]=vertices,u=[a[0]-o[0],a[1]-o[1]],v=[b[0]-o[0],b[1]-o[1]];arc(view(o),Math.atan2(u[1],u[0]),Math.atan2(v[1],v[0]),14,'#8a6799');}
   const [o,a,b]=state.vertices,u=[a[0]-o[0],a[1]-o[1]],v=[b[0]-o[0],b[1]-o[1]],angle=Math.acos((u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v)))*180/Math.PI;
   text(180,151,'θ = '+angle.toFixed(0)+'° → '+angle.toFixed(0)+'°',colors.ink,11);
  }
  if(slug==='square-map')for(const view of [L,R]){const p=view([0,0]);push('circle',{cx:p[0],cy:p[1],r:2.5,fill:'#fffaf0',stroke:'#8b846c','stroke-width':1});text(p[0]-7,p[1]+12,'0',colors.ink,9);}
  if(slug==='conformal-angle'){const a=Math.atan2(.15,1),b=Math.atan2(1,.3),rotation=Math.atan2(state.p[1],state.p[0]);arc(L(state.p),a,b,11,'#8a6799');arc(R(state.q),a+rotation,b+rotation,11,'#8a6799');}
  if(slug==='disk-to-halfplane'){const p=L([-1,0]);push('circle',{cx:p[0],cy:p[1],r:3,fill:'#fffaf0',stroke:colors.image,'stroke-width':1.4});text(p[0]-7,p[1]+14,'−1',colors.ink,9);text(336,132,'ℝ',colors.ink,10);}
  if(slug==='mobius-lab'){const anchors=[[1,0],[0,1],[-1,0]],palette=['#bd833d','#526ca7','#607c68'];anchors.forEach((p,i)=>{for(const q of [L(p),R(state.map(p))])push('circle',{cx:q[0],cy:q[1],r:3.2,fill:palette[i],stroke:'#fffaf0','stroke-width':1});});}
  if(slug==='schwarz-christoffel-square')for(const [i,x] of [-1,0,1].entries()){const palette=['#b9803c','#677ea6','#6e8a6b'],a=[84+x*35,130],q=SCSquare.map([x,0]),b=[274+52*q[0],80-52*q[1]];for(const p of [a,b])push('circle',{cx:p[0],cy:p[1],r:2.8,fill:palette[i],stroke:'#fffaf0','stroke-width':1});}
  if(slug==='schwarz-christoffel-heat'){for(const [x,value] of [[24,20],[336,100]]){push('circle',{cx:x,cy:148,r:3.5,fill:heatColor(value)});text(x+(x<180?14:-14),151,String(value),colors.ink,8);}}
  if(slug==='riemann-torus'){text(46,14,'Square',colors.ink,10.5);text(170,14,'Torus',colors.ink,10.5);text(302,14,'Sphere',colors.ink,10.5);for(const [a,b] of [[85,105],[232,250]]){line([a,82],[b,82],colors.ink,1);path([[b-4,79],[b,82],[b-4,85]],colors.ink,1);}}
  return {nodes,state};
 }
 globalThis.GalleryPreviews=Object.freeze({sample,scene,fieldDirection,fieldTrace});
 function init(){
  const ns='http://www.w3.org/2000/svg',preference=matchMedia('(prefers-reduced-motion: reduce)'),active=new Set();
  const boxes=[...document.querySelectorAll('.card-preview[data-model],.figure-preview[data-model],.application-preview[data-model]')],entries=[];
  const render=(entry,t)=>{
   const nodes=scene(entry.slug,t,document.documentElement.lang).nodes;
   nodes.forEach((node,i)=>{let el=entry.svg.children[i];if(!el||el.localName!==node.tag){const replacement=document.createElementNS(ns,node.tag);if(el)el.replaceWith(replacement);else entry.svg.append(replacement);el=replacement;}
    for(const attr of [...el.attributes])if(!(attr.name in node.attrs))el.removeAttribute(attr.name);
    for(const [key,raw] of Object.entries(node.attrs)){const value=key==='href'&&entry.box.dataset.assetRoot&&String(raw).startsWith('assets/')?entry.box.dataset.assetRoot+raw:String(raw);if(el.getAttribute(key)!==value)el.setAttribute(key,value);}
    if(node.text!==undefined&&el.textContent!==node.text)el.textContent=node.text;
   });
   while(entry.svg.children.length>nodes.length)entry.svg.lastElementChild.remove();
   entry.box.dataset.frame=String(t);
  };
  for(const box of boxes){const svg=box.querySelector('svg'),entry={box,svg,slug:box.dataset.model};entries.push(entry);render(entry,0);}
  let tick=null,elapsed=0,last=null;
  const eligible=entry=>!entry.box.closest('[hidden]')&&!document.hidden&&!preference.matches;
  function frame(now){
   tick=null;if(last!==null)elapsed+=Math.min(now-last,100)/1000;last=now;
   for(const entry of active)if(eligible(entry))render(entry,elapsed);
   if([...active].some(eligible))tick=requestAnimationFrame(frame);else last=null;
  }
  const wake=()=>{document.body.classList.toggle('gallery-paused',preference.matches);if(tick===null&&[...active].some(eligible)){last=null;tick=requestAnimationFrame(frame);}};
  const observer=new IntersectionObserver(records=>{for(const record of records){const entry=entries.find(e=>e.box===record.target);if(record.isIntersecting)active.add(entry);else active.delete(entry);}wake();},{rootMargin:'20px'});
  entries.forEach(entry=>observer.observe(entry.box));preference.addEventListener('change',wake);document.addEventListener('visibilitychange',wake);wake();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
