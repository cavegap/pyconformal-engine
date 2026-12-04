/* Uniform dielectric; dimensions mm, C pF. See docs/coplanar-sensor. */
(() => {
  function K(complement) {
    let a=1,b=complement;
    for(let j=0;j<80;j++) { const next=(a+b)/2;b=Math.sqrt(a*b);a=next;if(Math.abs(a-b)<1e-15*a)break; }
    return Math.PI/(2*a);
  }
  function capacitance(width,gap,length,eps) {
    if(![width,gap,length,eps].every(Number.isFinite)||Math.min(width,gap,length)<=0||eps<1)throw Error('geometry');
    const k=gap/(gap+2*width),kp=Math.sqrt((2*width/(gap+2*width))*(1+k));
    return 8.8541878128e-12*eps*K(k)/K(kp)*length*1e9; // pF, length in mm
  }
  function study(width,min,max,length,eps,gap) {
    if(![width,min,max,length,eps,gap].every(Number.isFinite)||!(max>min&&min>0&&gap>=min&&gap<=max))throw Error('interval');
    const rows=Array.from({length:81},(_,i)=>{const g=min+(max-min)*i/80;return[g,capacitance(width,g,length,eps)];});
    const h=gap*1e-4,C=capacitance(width,gap,length,eps);
    const slope=(capacitance(width,gap+h,length,eps)-capacitance(width,gap-h,length,eps))/(2*h);
    return {rows,C,slope,elasticity:slope*gap/C};
  }
globalThis.SensorSensitivityModel=Object.freeze({capacitance,study});
})();
