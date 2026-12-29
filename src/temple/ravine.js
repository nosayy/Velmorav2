import * as T from 'three';
import {masonry} from './stone.js';
import {bed} from './sanctuary.js';
import {grove} from './grove.js';
import {rosettes} from './rosettes.js';
import {rng} from './surfaces.js';

const {sin,cos,PI}=Math;

// The older basin ends at z=22. Share every vertex on that seam.
export function ravine(scene,world,m,low){
  const cave=new T.Group(),forest=new T.Group();
  scene.add(cave,forest);
  const {surface,strata,random}=masonry(world,m,low,9531);
  surface(54,56,(i,j,s,t)=>{
    const x=(s-.5)*36,z=50-28*t;
    const y=bed(x,z);
    return [x,y,z,x*.3,z*.3,.8+.2*sin(x+z)+.47*T.MathUtils.smoothstep(y,-.15,.42)];
  },m.soil);

  // The vault folds over its own mouth. The inner winding faces down and
  // the outer one supports the mossy crown above the river.
  const profile=[[4.1,16.9],[3.6,17.4],[3.22,18.3],[3.4,19],[3.53,20.6],
    [3.28,21.8],[3.39,22.9],[3.18,24.5],[3.42,25.4],[3.64,25.8],
    [4.15,26.25],[4.9,26.38],[5.3,26.11],[6.1,25.85],[6.64,25.4],
    [7.25,24.32],[7.5,23.2],[7.53,21],[6.75,18.7],[5.4,17.15],[4.1,16.9]];
  surface(profile.length-1,64,(i,j,s,t)=>{
    const [r,z]=profile[i],a=t*PI;
    const worn=.14*sin(9*a+z)+.113*cos(15*a-.35*z)+.043*sin(26*a-z*1.7);
    const radius=r+worn+.28*sin(3*a+1);
    const x=radius*cos(a)+.21*sin(z),y=-1.24+radius*1.72*sin(a);
    const depth=z+.25*sin(8*a)+.14*sin(19*a+.6*z)+.09*cos(23*a+2*z);
    return [x,y,depth,s*7.1,t*5.2,.51+.35*Math.abs(cos(a))+.16*cos(z*.76)];
  },m.rock);
  for(const side of [-1,1]){
    for(let i=0;i<6;i++)strata(side*(5.2+random()),-2,17+i*1.7,2.1,5.2+random()*5,2.3);
    for(let i=0;i<10;i++)strata(side*(3.25+random()*.55),-.95,17+i,.54+random()*.52,1.2+random(),.88);
  }
  world.finish(cave,false);
  // Overhanging rock shelves around a spring. The water leaves the lip at z=32.
  for(const side of [-1,1]){
    for(let i=0;i<12;i++){
      const z=26.3+i*1.95,x=side*(8.2+random()*2);
      strata(x,-2,z,2.2+random()*1.28,10+random()*11,2.4+random());
      if(side<0&&z>29&&z<36)continue;
      strata(side*(5.5+random()*.74),-1.42,z,1.85+random()*.45,2+random()*2.2,1.9);
    }
    for(let i=0;i<20;i++){
      const z=26+random()*20;
      if(side<0&&z>30&&z<35)continue;
      strata(side*(3.66+random()*1.28),-.58,z,.34+random()*.65,.75+random(),1.08);
    }
  }
  strata(-7.3,-1.7,32.2,2.24,10.36,3.8);
  strata(-6.43,6.65,32.2,1.81,1.81,3.2);
  strata(-5.96,6.72,30.85,1.76,1.92,1.45);
  for(let i=0;i<7;i++){
    const angle=i*PI/6;
    strata(-4.18+.85*sin(angle),-.64,32.1+2.52*cos(angle),.61,.78+random()*.36,.58);
  }
  // Exposed strata guide the eye from the turning bank to the tunnel entrance.
  for(let i=0;i<13;i++){
    const z=44.5-1.44*i,x=2.62+.54*cos(i*.72);
    strata(x,-.75,z,1.44,.95+random()*.35,1.48);
  }
  // Continuous inward-facing fold behind the boulders. It is rooted below
  // the river bed and turns down both banks, with no gaps at water level.
  const bank=new T.CatmullRomCurve3([
    [6.9,0,24],[6.36,0,35],[6.4,0,44],[4.3,0,47.6],
    [-.4,0,48.1],[-4.7,0,47.3],[-6.3,0,44],[-6.7,0,34],[-6.6,0,24]
  ].map(p=>new T.Vector3(...p)));
  const cols=low?74:112;
  const spine=bank.getSpacedPoints(cols),length=bank.getLength();
  surface(cols,low?10:16,(i,j,s,t)=>{
    const {x,z}=spine[i],u=s*length;
    const nx=spine[Math.min(i+1,cols)].z-spine[Math.max(0,i-1)].z;
    const nz=spine[Math.max(0,i-1)].x-spine[Math.min(i+1,cols)].x;
    const h=12+1.6*sin(.76*u)+1.2*sin(1.43*u)+.56*cos(4.8*u);
    const y=-2+t*h+.18*sin(u*1.8+t*4);
    const ledge=.36*sin(1.41*u+.45*y)+.19*cos(2.6*y+.52*u)+.09*sin(6.7*y+u);
    const k=ledge/Math.hypot(nx,nz);
    return [x+k*nx,y,z+k*nz,u*.38,y*.38,.7+.18*sin(u*2+y*.54)];
  },m.rock);
  // A natural rock escarpment closes the far end of the playable river basin.
  // Keep the upper rim irregular so the horizon cannot expose an endless water plane.
  for(let i=0;i<13;i++){
    const x=-9.2+i*1.53;
    const h=8.5+1.4*sin(i*1.71)+random()*1.1;
    strata(x,-1.7,48.6+random()*.55,1.35+random()*.48,h+4,1.45+random()*.65);
    if(i%2===0)strata(x+.35,6.4,48.2+random()*.7,.9,1.2,1.1);
  }
  world.finish(forest,false);

  const rand=rng(731);
  const vines=grove(cave,m,low,({cluster,vine})=>{
    for(const side of [-1,1]){
      for(let i=0;i<14;i++){
        const z=17+rand()*9.4;
        cluster(side*(2.88+rand()*.28),.41+rand()*.34,z,.96,5);
      }
      for(let i=0;i<11;i++){
        const x=side*(1.55+rand()*2.5),z=25.8+rand()*.61;
        const y=4.8-.18*Math.abs(x),l=.77+rand()*2.1;
        vine([[x+.35,8.4,25.2],[x,6.8,z],[x+.25,y,z],[x,y-l,z-.17]],.023+rand()*.04);
        cluster(x,6.8,z,1.97,6,true);
        cluster(x+.25,y,z,.95,4,true);
      }
    }
    for(let i=0;i<16;i++){
      const x=-2.56+i*.34,y=4.37-x*x*.21,z=18.45+rand()*.68;
      const length=(.41+rand()*.95)*(.52+.3*Math.abs(x));
      vine([[x-.16,y+.82,z],[x+.08,y-.04,z+.12],[x,y-length,z]],.014+rand()*.019);
      cluster(x,y-.22,z,.62,3,true);
    }
    for(let i=0;i<17;i++)cluster((i-8)*.49,8.5+rand(),25.77,2.25,low?4:8,true);
  });

  // Tapered trunks and large roots participate in the same Jolt mesh as the bank.
  function limb(nodes,radius,tip){
    const curve=new T.CatmullRomCurve3(nodes.map(v=>new T.Vector3(...v)));
    const g=new T.TubeGeometry(curve,low?5:9,1,low?5:9,false);
    const {position,uv}=g.attributes,center=new T.Vector3(),v=new T.Vector3();
    for(let i=0;i<position.count;i++){
      const t=uv.getX(i),s=uv.getY(i);
      curve.getPointAt(t,center);
      const r=T.MathUtils.lerp(radius,tip,t)*(1+.11*cos(6*PI*s+t*4)+.04*sin(8*PI*s));
      v.fromBufferAttribute(position,i).sub(center).multiplyScalar(r).add(center);
      position.setXYZ(i,v.x,v.y,v.z);uv.setXY(i,s,t*3);
    }
    g.computeVertexNormals();
    world.add(g,m.bark);
  }
  const trees=grove(forest,m,low,({cluster,vine})=>{
    for(const sign of [-1,1]){
      for(let i=0;i<6;i++){
        const z=27+i*3.65,x=sign*(4.4+.84*rand());
        if(sign<0&&(i===1||i===2))continue;
        const h=10+rand()*4.4;
        limb([[x,-1,z],[x+.24,1.5,z],[x-.42,5,z-.8],[x+sign*.4,h,z],[x,h+7,z+1]],.93,.18);
        for(let k=0;k<4;k++){
          const dz=(k-1.5)*1.14;
          limb([[x,3,z-.37],[x-sign*.54,1.34,z+dz*.6],[x-sign*1.19,.47,z+dz],[x-sign*2,-.68,z+dz*1.34]],.46,.06);
        }
        for(let j=0;j<3;j++){
          const bx=x-sign*(1.5+rand()*3.32),by=h-3+rand()*2.5,bz=z+rand()*3-1.5;
          limb([[x,by-2,z],[x-sign,by-.67,z+.3],[bx,by,bz]],.35,.055);
          cluster(bx,by,bz,3.25,low?6:10,true);
          vine([[bx,by,bz],[bx+.11,by-1.3,bz+.27],[bx-.29,by-2.7,bz-.04],[bx,by-3.7,bz]],.026);
          cluster(bx-.29,by-2.7,bz-.04,.82,4,true);
        }
        cluster(x+.08,2.75,z-.27,1.77,8);
      }
      for(let i=0;i<46;i++){
        const z=26+rand()*21;
        if(sign<0&&z>29.7&&z<35)continue;
        cluster(sign*(3.53+rand()),.34+rand()*.86,z,1+rand()*1.12,low?3:6);
      }
    }
    for(let i=0;i<9;i++){
      const side=i%2?1:-1,z=39+.82*i;
      const x=side<0?-1.35:2.17;
      cluster(x,bed(x,z)-.1,z,.64+.34*rand(),low?4:7);
    }
    for(let i=0;i<11;i++){
      const x=-5+i,z=46.95-.083*x*x,y=6.5+1.45*sin(i*1.9);
      cluster(x,y,z,1.8,low?4:7,true);
      vine([[x,y+.6,z+.5],[x+.25,y-.3,z],[x+.16,y-1.6-rand()*2,z-.38]],.04);
      cluster(x,y-.8,z-.2,.86,4,true);
    }
    for(let i=0;i<8;i++){
      const dz=i*.63;
      cluster(-5.42,8.24,29.3+dz,1.37,5,true);
      vine([[-6.41,9.17,29+dz],[-5.7,8.45,29.15+dz],[-5.29,7.29,29.22+dz]],.051);
    }
    for(let i=0;i<15;i++)cluster(-5.96,8.22,29.3+rand()*5.9,1.86,5,true);
  });
  world.finish(forest,false);
  const petals=rosettes(forest,low);
  return {forest,cave,update(t,z){
    cave.visible=z>16.45;forest.visible=z>26;
    vines(t);trees(t);petals(t);
  }};
}
