/* Analytic charts and an independent, small LSCM educational implementation.
   Mathematical sources and scope: docs/surface-laboratory.md. No external data. */
(() => {
 'use strict';
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
 const norm=a=>Math.sqrt(dot(a,a)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 function catenoid(u,v,b){
  const a=1/Math.cosh(b);return [a*Math.cosh(v)*Math.cos(u),a*Math.cosh(v)*Math.sin(u),a*v];
 }
 function film(b){
  const a=1/Math.cosh(b);
  return {neck:a,separation:2*a*b,areaRatio:a*a*(b+Math.sinh(b)*Math.cosh(b)),stable:b*Math.tanh(b)<1};
 }
 function texture(u,v,mode='sphere'){
  if(mode==='cylinder')return [Math.cos(u),Math.sin(u),v];
  const d=1+u*u+v*v;return [2*u/d,2*v/d,(u*u+v*v-1)/d];
 }
 function folded(x,y,amplitude){
  return [x,y,amplitude*(.23*Math.sin(4*x)*Math.cos(5*y)+.08*Math.sin(8*y))];
 }
 function flatten(amplitude=1,n=14){
  const points=[],triangles=[],rows=[];
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)points.push(folded(-1+2*i/n,-1+2*j/n,amplitude));
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;triangles.push([a,b,d],[a,d,c]);}
  // Local orthonormal coordinates per triangle; area-weighted CR residual.
  const frames=triangles.map(ids=>{
   const a=points[ids[0]],ab=sub(points[ids[1]],a),ac=sub(points[ids[2]],a),l=norm(ab),x=dot(ab,ac)/l,y=norm(cross(ab,ac))/l;
   const gx=[-1/l,1/l,0],gy=[(x/l-1)/y,-x/(l*y),1/y],area=l*y/2,s=Math.sqrt(area);
   rows.push(ids.flatMap((id,j)=>[[2*id,s*gx[j]],[2*id+1,-s*gy[j]]]));
   rows.push(ids.flatMap((id,j)=>[[2*id,s*gy[j]],[2*id+1,s*gx[j]]]));
   return {ids,l,x,y,area};
  });
  const size=2*points.length,anchor=new Map([[0,0],[1,0],[2*n,1],[2*n+1,0]]);
  const free=Array.from({length:size},(_,i)=>i).filter(i=>!anchor.has(i)),index=new Map(free.map((id,i)=>[id,i]));
  const rhs=new Float64Array(free.length),diagonal=new Float64Array(free.length);
  const reduced=rows.map(row=>{
   let fixed=0;const terms=[];for(const [id,v] of row){if(anchor.has(id))fixed+=v*anchor.get(id);else terms.push([index.get(id),v]);}
   for(const [id,v] of terms){rhs[id]-=v*fixed;diagonal[id]+=v*v;}return terms;
  });
  const multiply=x=>{const out=new Float64Array(x.length);for(const row of reduced){let s=0;for(const [id,v] of row)s+=v*x[id];for(const [id,v] of row)out[id]+=v*s;}return out;};
  const x=new Float64Array(free.length),r=rhs.slice(),z=r.map((v,i)=>v/diagonal[i]);let p=z.slice(),rz=dot(r,z),iterations=0;
  const target=Math.max(1e-24,dot(rhs,rhs)*1e-20);
  for(;iterations<1800&&dot(r,r)>target;iterations++){
   const ap=multiply(p),den=dot(p,ap);if(!(den>0))break;
   const step=rz/den;for(let i=0;i<x.length;i++){x[i]+=step*p[i];r[i]-=step*ap[i];z[i]=r[i]/diagonal[i];}
   const next=dot(r,z),beta=next/rz;for(let i=0;i<p.length;i++)p[i]=z[i]+beta*p[i];rz=next;
  }
  const full=new Float64Array(size);for(const [id,v] of anchor)full[id]=v;free.forEach((id,i)=>full[id]=x[i]);
  const uv=points.map((_,i)=>[full[2*i],full[2*i+1]]);
  let flips=0,worst=1,error=0;
  const distortion=frames.map(({ids,l,x,y,area})=>{
   const [a,b,c]=ids.map(i=>uv[i]),e=sub(b,a),f=sub(c,a),j=[e[0]/l,(f[0]-e[0]*x/l)/y,e[1]/l,(f[1]-e[1]*x/l)/y];
   const determinant=j[0]*j[3]-j[1]*j[2],s=j.reduce((v,t)=>v+t*t,0),d=Math.sqrt(Math.max(0,s*s-4*determinant*determinant));
   const small=(s-d)/2,K=small>1e-16?Math.sqrt((s+d)/2/small):Infinity;
   if(determinant<=0)flips++;worst=Math.max(worst,K);
   error+=area*((j[0]-j[3])**2+(j[2]+j[1])**2);
   return {K,areaRatio:Math.abs(determinant),signedArea:determinant};
  });
  return {points,uv,triangles,distortion,flips,worst,error,iterations,residual:Math.sqrt(dot(r,r)/Math.max(dot(rhs,rhs),1e-30)),n};
 }
 globalThis.SurfaceModels=Object.freeze({catenoid,film,texture,folded,flatten});
})();
