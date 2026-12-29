import * as T from 'three';
import {gallery} from './gallery.js';
import {bed} from './sanctuary.js';
import {masonry} from './stone.js';
import {relief} from './relief.js';
import {fire as gas} from './flame.js';
import {rng} from './surfaces.js';

const {PI,cos,sin}=Math;
export async function crypt(world,m,low){
  const room=new T.Group();
  const {surface,strata,random}=masonry(world,m,low,6391,true);
  // Continue the submerged sill, with exactly the same samples on z = -16.
  surface(54,24,(i,j,s,t)=>{
    const x=(s-.5)*36,z=-16-26*t;
    return [x,bed(x,z),z,x*.3,z*.3,.66];
  },m.soil);
  // Eroded limestone barrel vault. The curved inner face looks into the room.
  surface(38,low?34:58,(i,j,s,t)=>{
    const z=-41+39*s,a=PI*t,wide=T.MathUtils.smoothstep(-z,3,14);
    const r=4.52+wide*6.92+.28*cos(7*a+.42*z)+.46*sin(13*a+.72*z)+.13*sin(21*a+z);
    const y=-1.52+(r+4.96-1.6*wide)*sin(a);
    return [r*cos(a),y,z,s*9.1,t*8.15,.42+.32*cos(a*5+z*.74)];
  },m.rock);
  for(let i=0;i<9;i++){
    const x=i*2.7-10.8;
    strata(x,Math.abs(x)<4?6.14:-1.7,-37.4+random(),3.4,17+random()*5,3.8);
  }
  for(const d of [-1,1]){
    for(let i=0;i<11;i++){
      const z=-11-i*2.26;
      strata(d*(8.9+random()*2),-1.55,z,2.1+random(),9+random()*8,2.45);
      strata(d*(6.5+random()*1.7),-1.05,z,1.58,1.42+random()*2.48,1.67);
    }
    for(let k=0;k<4;k++){
      const z=-14-k*5.25,x=d*(5.6+.32*sin(k*9));
      const h=k===1&&d===-1?4.7:11.5;
      strata(x,-1.1,z,1.58,2.38,1.59,'plinth');
      strata(x,.82,z,.83,h,.83,'shaft');
      for(const y of [1.12,1.46,1.72,h-.47,h+.29])strata(x,y,z,1.12,.34,1.12,'collar');
      for(const y of [1.83,h+.09])band(x,y,z,1.139,.092);
      if(h>6)arch(x,z,h);
    }
    for(let i=0;i<12;i++){
      const x=d*(3.46+random()*1.64);
      strata(x,-.95,-15.1-i*1.41,.63+random()*.83,1.05+random()*.46,.84+random());
    }
    // Wet stairway ascending towards the threshold.
    for(let i=0;i<13;i++)strata(d*2.64,-.91,-2.16-i*.66,1.48,3.54-i*.217,1.15,'plinth');
  }
  for(let i=0;i<14;i++){
    const z=-1.95-i*.57;
    strata(0,-.96,z,2.42,3.6-i*.2,.87,'plinth');
  }
  function band(x,y,z,r,h){
    surface(low?16:24,4,(i,j,s,t)=>{
      const radius=r*(.94+.06*sin(t*PI));
      return [x+radius*sin(s*2*PI),y+h*t,z+radius*cos(s*2*PI),s*2,t*.14];
    },m.seal.gold);
  }
  function arch(x,z,h){
    const d=Math.sign(x);
    surface(16,12,(i,j,s,t)=>{
      const a=s*2*PI,b=t*PI*.5;
      const radius=Math.abs(x)+.68*cos(a)+.045*sin(j*4);
      return [d*radius*cos(b),h-.82+3.18*sin(b)+.48*cos(a),z+d*.75*sin(a),s,t*2,.76];
    },m.carved);
  }
  // The ledges of the central dais emerge as distinct, worn stone rings.
  for(let i=0;i<6;i++)strata(0,-1,-31,6.12-i*.48,1.22+i*.24,4.6-i*.43,'plinth');
  for(const side of [-1,1]){
    for(const z of [-18.6,-26.4]){
      const x=side*(z===-18.6?3.18:4.08);
      strata(x,-1,z,1.04,1.25,1.04,'plinth');
      strata(x,.16,z,.57,1.19,.57,'shaft');
      band(x,1.22,z,.64,.17);
      surface(24,6,(i,j,s)=>{
        const r=[.39,.51,.73,.77,.71,.64,.002][j];
        return [x+r*sin(2*PI*s),[1.23,1.47,1.58,1.83,1.86,1.78,1.66][j],z+r*cos(2*PI*s),s*2,j*.13];
      },m.seal.obsidian);
      band(x,1.79,z,.784,.061);
    }
  }
  // Narrow hanging speleothems, with scalloped flanks and broken tips.
  for(let k=0;k<(low?42:78);k++){
    const x=(random()-.5)*15,z=-12-random()*22;
    const y=13.12-.04*x*x,length=1.2+random()*4.18,width=.14+random()*.68;
    surface(8,5,(i,j,s,t)=>{
      const a=PI*2*s,r=(.018+width*t*t)*(.93+.14*cos(a*3+z)+.065*sin(t*22));
      return [x+r*sin(a)+.21*t,y-(1-t)*length,z+r*cos(a),s*.64,t*1.3,.55];
    },m.rock);
  }
  world.finish(room,false);
  await relief(world,m.seal,'owl',5.96,-32.3);
  // A solid sill closes the space between the carved owl and the landing.
  const shutter=new T.Group();room.add(shutter);room.userData.shutter=shutter;
  strata(0,.94,-32.84,3.32,4.52,.83,'plinth');
  room.userData.gallery=gallery(room,world,m,low,world.lift(shutter));
  return room;
}

export function subterraneanLight(room,scene,glow,low){
  const fire=[],rand=rng(182);
  function halo(x,y,z,scale,color,strength){
    const s=new T.Sprite(new T.SpriteMaterial({map:glow,color,transparent:true,opacity:strength,
      depthWrite:false,blending:T.AdditiveBlending}));
    s.position.set(x,y,z);s.scale.setScalar(scale);room.add(s);
    return s;
  }
  for(const side of [-1,1]){
    room.userData.shutter.add(halo(side*1.35,6.54,-30.7,2.76,0x56ffe6,.58));
    for(const z of [-18.6,-26.4]){
      const x=side*(z===-18.6?3.18:4.08);
      const light=new T.PointLight(0xff8a30,0,9,1.67);
      light.position.set(x,2.42,z);scene.add(light);
      const flame=halo(x,2.17,z,1.67,0xffcb65,1);
      halo(x,2.28,z,4.37,0xff6524,.91);
      fire.push({light,flame,update:gas(room,x,1.84,z,1.47,1.68,x)});
    }
  }
  room.userData.shutter.add(halo(0,8.77,-30.91,2.17,0x73fff4,.68));
  const moon=new T.PointLight(0x5de4ff,0,21,1.5);
  moon.position.set(-1.6,9.3,-26);scene.add(moon);
  const shaft=new T.PlaneGeometry(1,1);
  const wash=new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`varying vec2 v;void main(){v=uv;vec3 p=position;p.x*=1.53-uv.y;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec2 v;void main(){
      float a=pow(max(0.,sin(v.x*3.14159)),1.54)*smoothstep(0.,.78,v.y);
      gl_FragColor=vec4(.49,.89,1.,.15*a);}`
  });
  for(let i=0;i<6;i++){
    const mesh=new T.Mesh(shaft,wash);
    mesh.position.set(-2.8+rand()*2.62,8,-25.1+rand()*3);
    mesh.scale.set(.36+rand()*2.5,19,1);mesh.rotation.z=-.42;room.add(mesh);
  }
  const geo=new T.BufferGeometry(),pts=[];
  for(let i=0;i<(low?175:495);i++)pts.push(rand()*14-7,(.3+rand()*10),-13-rand()*19);
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  const flecks=new T.Points(geo,new T.PointsMaterial({map:glow,color:0x9bfff2,size:.102,transparent:true,opacity:.91,depthWrite:false,blending:T.AdditiveBlending}));
  room.add(flecks);
  return (time,amount)=>{
    flecks.position.set(.35*sin(time*.7),.26*sin(time*.47),0);
    moon.visible=amount>0;moon.intensity=amount*139;
    fire.forEach(({light,flame,update},i)=>{
      update(time);
      const f=.28*sin(time*12.7+i)+.21*cos(time*17.2+4*i);
      light.visible=amount>0;light.intensity=amount*(32+f*10);
      flame.scale.set(.86+f*.23,1.21+f*.91,1);
      flame.position.x=light.position.x+.092*sin(time*9.3+i);
    });
  };
}
