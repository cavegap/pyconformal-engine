/* Independent geometric checkpoints, not snapshots of the drawing. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context={};vm.createContext(context);vm.runInContext(fs.readFileSync('examples/assets/js/surface-models.js','utf8'),context);
const M=context.SurfaceModels,dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),diff=(a,b,h)=>a.map((v,i)=>(v-b[i])/(2*h));
function metric(map,u,v){
 const h=1e-5,du=diff(map(u+h,v),map(u-h,v),h),dv=diff(map(u,v+h),map(u,v-h),h);
 return [dot(du,du),dot(dv,dv),dot(du,dv)];
}
for(const b of [.25,.7,1.2,1.6])for(const u of [.1,1.8,5.9])for(const v of [-b,0,.8*b]){
 const [e,g,f]=metric((u,v)=>M.catenoid(u,v,b),u,v),expected=(Math.cosh(v)/Math.cosh(b))**2;
 assert(Math.abs(e-expected)<1e-8&&Math.abs(e-g)<1e-8&&Math.abs(f)<1e-8,'catenoid conformal metric');
 const boundary=M.catenoid(u,b,b);assert(Math.abs(Math.hypot(...boundary.slice(0,2))-1)<1e-12);
}
assert(M.film(.7).stable&&!M.film(1.4).stable);
for(const u of [-1.1,.2,1])for(const v of [-1,.3,1.1]){
 const [e,g,f]=metric((u,v)=>M.texture(u,v),u,v),expected=(2/(1+u*u+v*v))**2;
 assert(Math.abs(e-expected)<1e-8&&Math.abs(e-g)<1e-8&&Math.abs(f)<1e-8);
 assert(Math.abs(dot(M.texture(u,v),M.texture(u,v))-1)<1e-12);
 const [ce,cg,cf]=metric((u,v)=>M.texture(u,v,'cylinder'),u,v);assert(Math.abs(ce-1)<1e-8&&Math.abs(cg-1)<1e-8&&Math.abs(cf)<1e-8);
}
for(const amplitude of [0,.5,1,1.5]){
 const mesh=M.flatten(amplitude);
 assert(mesh.residual<1e-8,'converged linear-system residual');
 assert(mesh.flips===0,'no reversed triangles in supported range');
 assert(Number.isFinite(mesh.worst)&&mesh.worst>=1);
 if(amplitude===0){assert(mesh.worst<1.000001);assert(mesh.error<1e-14);}
 assert(Math.hypot(...mesh.uv[0])<1e-12);
 assert(Math.abs(mesh.uv[mesh.n][0]-1)<1e-12);
 console.log('folds',amplitude,'worst K',mesh.worst.toFixed(4),'residual',mesh.residual.toExponential(2));
}
console.log('Analytic metrics, sphere norm, catenoid branches and LSCM checkpoints passed.');
