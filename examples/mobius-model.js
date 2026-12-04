/* Bounded homogeneous coordinates; null denotes the point at infinity. */
(() => {
  'use strict';
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],neg=a=>[-a[0],-a[1]],sub=(a,b)=>add(a,neg(b));
  const mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],abs=a=>Math.hypot(...a);
  function div(a,b) {
    const scale=Math.max(Math.abs(b[0]),Math.abs(b[1]));if(!scale)return null;
    const d=b.map(v=>v/scale),n=a.map(v=>v/scale),den=d[0]*d[0]+d[1]*d[1];
    return [(n[0]*d[0]+n[1]*d[1])/den,(n[1]*d[0]-n[0]*d[1])/den];
  }
  function point(z) {
    if(z===null)return [[1,0],[0,0]];
    if(!Array.isArray(z)||z.length!==2||!z.every(Number.isFinite))throw Error('point');
    const scale=Math.max(1,...z.map(Math.abs));return [z.map(v=>v/scale),[1/scale,0]];
  }
  const cross=(p,q)=>sub(mul(p[0],q[1]),mul(p[1],q[0]));
  function distance(z,w) {
    const p=point(z),q=point(w);return abs(cross(p,q))/(Math.hypot(abs(p[0]),abs(p[1]))*Math.hypot(abs(q[0]),abs(q[1])));
  }
  class Mobius {
    constructor(a,b,c,d) {
      let values=[a,b,c,d];if(values.some(z=>!Array.isArray(z)||z.length!==2||!z.every(Number.isFinite)))throw Error('coefficients');
      const scale=Math.max(...values.flat().map(Math.abs));if(!scale)throw Error('singular');
      values=values.map(z=>z.map(v=>v/scale));const size=Math.max(...values.map(abs));
      [this.a,this.b,this.c,this.d]=values.map(z=>z.map(v=>v/size));
      this.det=sub(mul(this.a,this.d),mul(this.b,this.c));if(abs(this.det)<=8e-15)throw Error('condition');
    }
    get pole(){return abs(this.c)?div(neg(this.d),this.c):null;}
    apply(z) {
      const [u,v]=point(z),pole=this.pole;
      if(z&&pole&&z.every((x,i)=>x===pole[i]))return null;
      return div(add(mul(this.a,u),mul(this.b,v)),add(mul(this.c,u),mul(this.d,v)));
    }
    inverse(){return new Mobius(this.d,neg(this.b),neg(this.c),this.a);}
    compose(other){return new Mobius(add(mul(this.a,other.a),mul(this.b,other.c)),add(mul(this.a,other.b),mul(this.b,other.d)),add(mul(this.c,other.a),mul(this.d,other.c)),add(mul(this.c,other.b),mul(this.d,other.d)));}
    derivative(z) {
      const [u,v]=point(z),pole=this.pole,den=add(mul(this.c,u),mul(this.d,v));
      if(!abs(v)||!abs(den)||(z&&pole&&z.every((x,i)=>x===pole[i])))throw Error('derivative');
      const ratio=div(v,den);return mul(this.det,mul(ratio,ratio));
    }
    static fromThreePoints(source,target) {
      function canonical(points) {
        if(!Array.isArray(points)||points.length!==3)throw Error('triple');
        for(const [i,j] of [[0,1],[0,2],[1,2]])if(distance(points[i],points[j])<=1e-12)throw Error('separation');
        const [p,q,r]=points.map(point),a=cross(q,r),b=cross(q,p);
        return new Mobius(mul(a,p[1]),neg(mul(a,p[0])),mul(b,r[1]),neg(mul(b,r[0])));
      }
      return canonical(target).inverse().compose(canonical(source));
    }
  }
  globalThis.MobiusModel=Object.freeze({Mobius,distance});
})();
