// Plan horizontal routes around inflated authored ground obstacles. Jolt still
// owns all actual movement, collision, elevation and dynamic contacts.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const inside=(p,r)=>p.x>=r.minX&&p.x<=r.maxX&&p.z>=r.minZ&&p.z<=r.maxZ;
function intersects(a,b,r){
  let lo=0,hi=1;
  for(const [key,min,max] of [['x',r.minX,r.maxX],['z',r.minZ,r.maxZ]]){
    const d=b[key]-a[key];
    if(Math.abs(d)<1e-8){if(a[key]<min||a[key]>max)return false;continue;}
    const x=(min-a[key])/d,y=(max-a[key])/d;
    lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));
    if(lo>hi)return false;
  }
  return true;
}
export class MillNavigation{
  constructor(boxes,margin=.62){
    this.rects=boxes.map(b=>({minX:b.x-b.w/2-margin,maxX:b.x+b.w/2+margin,minZ:b.z-b.d/2-margin,maxZ:b.z+b.d/2+margin}));
    this.nodes=this.rects.flatMap(r=>[r.minX-.12,r.maxX+.12].flatMap(x=>[r.minZ-.12,r.maxZ+.12].map(z=>({x,z})))).filter(p=>this.free(p));
    this.edges=this.nodes.map((a,i)=>this.nodes.flatMap((b,j)=>j!==i&&this.clear(a,b)?[[j,distance(a,b)]]:[]));
  }
  free(p){return !this.rects.some(r=>inside(p,r));}
  clear(a,b){return !this.rects.some(r=>intersects(a,b,r));}
  // Noise sources and a player hugging cover can be inside planning margin.
  project(p){
    if(this.free(p))return p;
    const choices=this.rects.filter(r=>inside(p,r)).flatMap(r=>[
      {x:r.minX-.12,z:p.z},{x:r.maxX+.12,z:p.z},
      {x:p.x,z:r.minZ-.12},{x:p.x,z:r.maxZ+.12}
    ]).concat(this.nodes).filter(q=>this.free(q));
    return choices.sort((a,b)=>distance(a,p)-distance(b,p))[0]||null;
  }
  route(start,goal){
    goal=this.project(goal);
    if(!goal)return [];
    // A capsule can be physically valid but inside the conservative margin.
    // Move toward the nearest margin exit before planning subsequent segments.
    if(!this.free(start)){const exit=this.project(start);return exit?[exit]:[];}
    if(this.clear(start,goal))return [goal];
    const nodes=[...this.nodes,start,goal],s=nodes.length-2,t=s+1;
    const costs=nodes.map(()=>Infinity),prev=nodes.map(()=>-1),closed=new Set();costs[s]=0;
    while(closed.size<nodes.length){
      let u=-1;for(let i=0;i<nodes.length;i++)if(!closed.has(i)&&(u<0||costs[i]<costs[u]))u=i;
      if(u<0||!Number.isFinite(costs[u]))return [];
      if(u===t){const path=[];for(let i=t;i!==s;i=prev[i])path.unshift(nodes[i]);return path;}
      closed.add(u);
      const adj=u===s?this.nodes.flatMap((q,i)=>this.clear(start,q)?[[i,distance(start,q)]]:[]):[...this.edges[u],...(this.clear(nodes[u],goal)?[[t,distance(nodes[u],goal)]]:[])];
      for(const [v,c] of adj)if(!closed.has(v)&&costs[u]+c<costs[v]){costs[v]=costs[u]+c;prev[v]=u;}
    }
    return [];
  }
}
