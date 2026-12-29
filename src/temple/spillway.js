import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {masonry} from './stone.js';
import {aqueduct} from './aqueduct.js';
import {grove} from './grove.js';

const floor=1.65,axis=[3,2.9,-57.55];
export const atWheel=p=>Math.hypot(p.x-axis[0],p.z-axis[2])<1.85;

// The sill, passage and parapet share their visible triangles with Jolt.
// Moving barriers use the same lift for their meshes and collision bodies.
export function spillway(hall,world,m,low,halo){
  const outside=new T.Group(),gate=new T.Group(),wheel=new T.Group();
  hall.add(outside,gate,wheel);
  outside.visible=false;
  wheel.position.set(...axis);
  const {strata}=masonry(world,m,low,4421,true);
  function block(x,y,z,w,h,d,material=m.carved,slope=0){
    const g=new T.BoxGeometry(w,h,d);
    if(slope){
      const pos=g.attributes.position;
      for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)+slope*pos.getZ(i));
      g.computeVertexNormals();
    }
    g.translate(x,y,z);
    if(material.vertexColors){
      const colors=new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(.84),3);
      g.setAttribute('color',colors);
    }
    const uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++){
      const n=g.attributes.normal;
      uv.setXY(i,uv.getX(i)*(n.getX(i)?d:w)*.4,uv.getY(i)*(n.getY(i)?d:h)*.4);
    }
    world.add(g,material);
  }
  for(const s of [-1,1]){
    block(s*3.65,4.95,-60.6,3.3,8.1,1.8);
    strata(s*3.2,.25,-60.25,1.3,8.4,1.3);
  }
  block(0,7.53,-60.6,4.1,3.66,1.8);
  strata(3,1.38,-58.1,.78,1.7,.56,'shaft');
  world.finish(hall,false);
  block(0,3.55,-60.55,4.2,4.5,.84,m.seal.obsidian);
  const lift=world.lift(gate);
  gate.add(halo);
  halo.position.z=-59.96;
  halo.position.y=3.63;

  // A bronze handwheel with a luminous hub and a single asymmetric grip.
  const part=(g,mat,x,y,z)=>{
    const mesh=new T.Mesh(g,mat);
    mesh.position.set(x,y,z);wheel.add(mesh);return mesh;
  };
  const rim=part(new T.TorusGeometry(.61,.065,8,36),m.seal.gold,0,0,0);
  const spoke=new T.CylinderGeometry(.036,.036,1.22,6);
  for(let i=0;i<3;i++)part(spoke,m.seal.gold,0,0,0).rotation.z=i*Math.PI/3;
  const hub=part(new T.OctahedronGeometry(.17),m.seal.jade,0,0,.065);
  part(new T.CylinderGeometry(.063,.063,.27,8),m.seal.gold,0,.61,.12).rotation.x=Math.PI/2;

  // A dry central walk flares out into a lookout over the old aqueduct.
  block(0,floor-.31,-70.6,4.2,.62,19,m.steps);
  block(0,6.12,-64.7,5.6,.84,7.2);
  for(const s of [-1,1]){
    block(s*2.52,3.38,-64.7,1.04,5.2,7.2);
    block(s*4.05,floor-.31,-74.1,3.9,.62,12,m.steps);
    block(s*4.3,3.86,-68,4.6,5.4,.84);
    if(s<0)block(-5.87,2.75,-74,.56,2.7,12);
    else{
      block(5.87,2.75,-70.5,.56,2.7,5);
      block(5.87,2.75,-78.5,.56,2.7,3);
    }
    for(let i=0;i<(s<0?5:1);i++){
      strata(s*(7+.6*Math.sin(i)),.12,-67-i*2.7,2.6,5+4*Math.cos(i*.9+s)+i%2,3.5);
    }
    for(const z of [-68.7,-78.9]){
      const x=s*4.16;
      strata(x,1.52,z,.94,.62,.94,'plinth');
      strata(x,2,z,.58,z===-68.7?5.8:2.4+s,.58,'shaft');
    }
  }
  for(const s of [-1,1]){
    block(s*4.05,1.79,-79.82,3.9,.54,.66);
    for(let i=0;i<=6;i++)block(s*(2.1+i*.6),2.68,-79.82,.17,1.48,.28);
    block(s*4.05,3.43,-79.82,3.9,.19,.68);
  }
  const route=aqueduct(outside,world,m,block,strata,floor);

  // Distant scenery is outside the parapet and needs no collision bodies.
  const batches=new Map();
  const scenery=masonry({add(g,mat){
    if(!batches.has(mat))batches.set(mat,[]);
    batches.get(mat).push(g);
  }},m,low,179);
  const {sin,cos}=Math;
  for(let layer=0;layer<3;layer++){
    scenery.surface(low?120:200,8,(i,j,s,t)=>{
      const x=(s-.5)*96,k=x+layer*17;
      const ridge=12+layer*4+4*sin(k*.21)+2.4*cos(k*.54)+sin(k*1.73)+.5*sin(k*4);
      const z=-105-10*layer+2.7*sin(k*.32)+sin(k*1.3+t*4)+.44*sin(k*3.1)+5*(1-t);
      return [x,t*ridge-3,z,x*.23,t*4,.43+.28*t];
    },m.rock);
  }
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      scenery.strata(s*((s>0?18:10)+i*2),-3,-82-i*3,4,10+4*cos(i*2+s),5);
    }
  }
  // The deep soffits and the lighter stone rims share the distant stone batch.
  const springLine=x=>1.55+4.2*Math.sqrt(Math.max(0,1-((x+24)%8/4-1)**2));
  for(let band=0;band<3;band++){
    scenery.surface(192,1,(i,j,s)=>{
      const x=(s-.5)*48,y=springLine(x);
      if(band===0)return [x,y,-95.2-1.6*j,x*.4,j,.44];
      if(band===1)return [x,y+.32*j,-95.2,x*.4,j*.15,1.22];
      return [x,j?6.6:y+.32,-95.2,x*.4,j,.87];
    },m.carved);
  }
  for(let i=-3;i<=3;i++)if(i!==0&&i!==1)scenery.strata(i*8,-5,-96,.84,11.9,1.36,'shaft');
  for(const [mat,parts] of batches){
    outside.add(new T.Mesh(mergeGeometries(parts),mat));
    for(const g of parts)g.dispose();
  }
  batches.clear();
  // Sample existing noise twice for ripples without a second reflection pass.
  const clock={value:0};
  const pool=new T.Mesh(new T.PlaneGeometry(72,40),new T.ShaderMaterial({
    uniforms:{clock,noise:{value:m.rock.normalMap}},
    vertexShader:`varying vec3 wp;
      void main(){
        wp=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }`,
    fragmentShader:`varying vec3 wp;uniform sampler2D noise;uniform float clock;
      void main(){
        vec2 uv=wp.xz*vec2(.09,.28);
        vec2 wave=texture2D(noise,uv+clock*vec2(.02,.04)).rg+
                  texture2D(noise,uv.yx*.68-clock*vec2(.03,.01)).gr-1.;
        vec3 viewDir=normalize(cameraPosition-wp);
        float glint=smoothstep(.15,.43,wave.y+.2*wave.x);
        float fresnel=pow(1.-abs(viewDir.y),3.);
        vec3 water=mix(vec3(.008,.066,.071),vec3(.11,.29,.26),fresnel);
        gl_FragColor=vec4(water+glint*vec3(.48,.52,.45),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  pool.rotation.x=-Math.PI/2;pool.position.set(0,.1,-98);outside.add(pool);

  const wind=grove(outside,m,low,({cluster,vine})=>{
    for(let i=0;i<12;i++){
      const z=-75-i*1.75;
      cluster(12.55,2.1+Math.sin(i),z,2.5,low?5:9);
      cluster(11.6,Math.max(.5,floor+.12*(z+77)),z,1.1,4);
    }
    for(let i=0;i<15;i++){
      const x=-5+i*1.35,y=6.56+.16*sin(i*3),drop=1.2+.67*cos(i*2);
      vine([[x,y,-95.2],[x+.24,y-.54,-95],[x-.16,y-drop,-95.1]],.038);
      cluster(x,y,-95,1.75,low?4:7,true);
      cluster(x-.16,y-drop,-95.1,.65,4,true);
    }
    for(const x of [0,8]){
      vine([[x-1,6.4,-94.6],[x-.4,5.3,-94.3],[x-.85,3.6,-94.6]],.05);
      cluster(x-.85,3.6,-94.6,1.25,6,true);
      cluster(x+1.1,.5,-94.1,1.38,6);
    }
    for(const s of [-1,1]){
      vine([[s*6,7.3,-74],[s*4,7.1,-74.7],[s*2.7,6.6,-75.1]],.19);
      for(let i=0;i<7;i++){
        const x=s*(2.5+.56*i),y=6.7+.36*cos(i*2);
        vine([[x,y,-75],[x+.23,y-1,-75.2],[x,y-1.6-.61*sin(i),-75.3]],.033);
        cluster(x,y,-75,2.7,7,true);
        cluster(x,y-1.56-.6*sin(i),-75.3,.77,4,true);
      }
      vine([[s*6,7,-68],[s*3,6.3,-68.5],[s*2.6,4.7,-68.8]],.065);
      for(let i=0;i<8;i++){
        cluster(s*(2.5+.45*i),5.6+.34*Math.cos(i),-68.6,2.1,5,true);
        if(s<0||i<2||i>5)cluster(s*(4.5+.45*Math.sin(i)),floor,-69-i*1.42,1.7,low?5:9);
        cluster(s*(2.75+i*.4),3.51,-79.9,1.3,5);
      }
    }
  });

  // Inlaid sun on the terrace repeats the motif on the door.
  const paving=new T.Group();outside.add(paving);
  paving.position.set(0,floor+.012,-75.5);paving.rotation.x=-Math.PI/2;
  for(const r of [1.45,1.68,1.8]){
    paving.add(new T.Mesh(new T.RingGeometry(r,r+.045,48),m.seal.gold));
  }
  const rays=new T.InstancedMesh(new T.CircleGeometry(1,3),m.seal.gold,16);
  const poseRay=new T.Object3D();
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    poseRay.rotation.z=a;poseRay.position.set(1.05*cos(a),1.05*sin(a),0);
    poseRay.scale.set(i%2?.28:.65,.14,1);poseRay.updateMatrix();rays.setMatrixAt(i,poseRay.matrix);
  }
  paving.add(rays);
  let progress=0;
  function pose(value){
    progress=value;
    wheel.rotation.z=-Math.PI*2.5*value;
    lift.set(4.6*T.MathUtils.smoothstep(value,.16,1));
  }
  return {
    route,
    restore(phase){pose(phase>=4?1:0);outside.visible=phase>=4;route.restore(phase===5);},
    update(dt,t,phase,z){
      const ready=phase===3;
      hub.material=ready?m.seal.ember:m.seal.jade;
      rim.material=ready?m.seal.moon:m.seal.gold;
      if(phase>=4&&progress<1)pose(Math.min(1,progress+dt*.54));
      outside.visible=phase>=4&&z< -39;
      if(outside.visible){clock.value=t;wind(t);route.update(dt);}
    },
    get open(){return progress===1;},
    dispose(){lift.dispose();route.dispose();}
  };
}
