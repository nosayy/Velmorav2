import * as T from 'three';
import {rng} from './surfaces.js';
const {sin,cos,PI}=Math,TAU=2*PI;
export function masonry(world,m,low,seed,interior=false){
  const random=rng(seed);
  function surface(cols,rows,sample,material=m.carved,cap=false,project=false){
    const p=[],uv=[],colors=[],indices=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      if(cap&&j===rows&&i===0){
        // Duplicate the rim so flat stone uses planar UVs independently of the wall.
        const first=p.length/3-cols-1;
        for(let k=first;k<=first+cols;k++){
          p.push(p[k*3],p[k*3+1],p[k*3+2]);
          colors.push(colors[k*3],colors[k*3+1],colors[k*3+2]);
          uv.push(p[k*3]*.43,p[k*3+2]*.43);
        }
      }
      const n=p.length/3;
      const [x,y,z,u,v,c=1]=sample(i,j,i/cols,j/rows);
      p.push(x,y,z);if(cap&&j===rows)uv.push(x*.43,z*.43);else uv.push(u,v);
      const damp=Math.min(1,Math.max(.4,.55+y*.55));
      const moss=Math.min(1,Math.max(0,sin(x*2+z)*.33+cos(y*6+z*2)*.24+.12));
      colors.push(c*damp*(1-moss*.42),c*damp*(1-moss*.08),c*damp*(1-moss*.38));
      if(i&&j)indices.push(n-cols-2,n-cols-1,n,n-cols-2,n,n-1);
    }
    const g=new T.BufferGeometry();
    for(const [key,a,d] of [['position',p,3],['uv',uv,2],['color',colors,3]])g.setAttribute(key,new T.Float32BufferAttribute(a,d));
    g.setIndex(indices);g.computeVertexNormals();
    if(project)projectRock(g);
    world.add(g,material);
  }
  // Weathered closed profiles. Horizontal slices pinch into ledges along strata.
  function strata(x,y,z,rx,h,rz,style='cliff'){
    const cliff=style==='cliff',column=style==='shaft';
    const small=rx<1.1;
    const far=low&&(z < -5||Math.abs(x)>8);
    const reduced=interior&&low;
    const rings=reduced?(column?6:5):cliff?(small?6:far?6:low?7:10):column?7:5;
    const sides=reduced?(column?18:small?8:10):cliff?(small?9:far?8:low?10:13):column?24:12;
    const phase=random()*TAU;
    surface(sides,rings,(i,j,s,t)=>{
      const a=s*TAU;
      let r=cliff?1+.13*sin(3*a+phase)+.1*cos(5*a+2)+.055*sin(j*2.7+phase)+.065*cos(6*a+j*.9):column?.96+.047*cos(a*12)+.02*sin(a*3+phase+j):1+.045*cos(a*4+phase);
      if(j===0||j===rings)r=.001;
      else if(j===1||j===rings-1)r*=cliff?.82:.94;
      const Y=cliff ? .5-.5*cos(PI*t):[0,.09,...Array.from({length:rings-3},(_,k)=>.19+.62*k/(rings-4)),.91,1][j];
      const wear=cliff ? (.055*h*sin(a+phase)+.1*cos(3*a+j))*sin(t*PI) : .015*sin(3*a+phase)*sin(t*PI);
      if(cliff)r*=Math.pow(sin(PI*t),.17);
      return [x+rx*r*sin(a)+(cliff?.25*t*sin(phase):0),y+Y*h+wear,z+rz*r*cos(a),s*(rx+rz)*1.3,Y*h*.34,.67+.27*Y+.07*sin(5*a+phase)];
    },cliff?m.rock:m.carved,style==='plinth',cliff);
  }
  return {surface,strata,random};
}

// Project each face onto its broadest plane. UV seams share positions and
// smooth normals, so upper ledges and vertical edges keep the same texel scale.
function projectRock(g){
  const {position,normal,color}=g.attributes;
  const attributes=[position,normal,color],out=[[],[],[]],uv=[],indices=[];
  const cache=new Int32Array(position.count*3).fill(-1);
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  const ids=g.index.array;
  for(let i=0;i<ids.length;i+=3){
    a.fromBufferAttribute(position,ids[i]);
    b.fromBufferAttribute(position,ids[i+1]).sub(a);
    c.fromBufferAttribute(position,ids[i+2]).sub(a);
    const n=b.cross(c);
    const x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z);
    const axis=y>=x&&y>=z?1:x>=z?0:2;
    for(let k=i;k<i+3;k++){
      const id=ids[k],slot=id*3+axis;
      if(cache[slot]===-1){
        cache[slot]=uv.length/2;
        for(let l=0;l<3;l++){
          const attr=attributes[l];
          out[l].push(attr.getX(id),attr.getY(id),attr.getZ(id));
        }
        uv.push((axis===0?position.getZ(id):position.getX(id))*.46,
                (axis===1?position.getZ(id):position.getY(id))*.46);
      }
      indices.push(cache[slot]);
    }
  }
  g.setIndex(indices);
  for(const [i,name] of ['position','normal','color'].entries()){
    g.setAttribute(name,new T.Float32BufferAttribute(out[i],3));
  }
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
}
