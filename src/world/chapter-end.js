import * as THREE from 'three';
import {MovingSolid} from '../physics/moving-solid.js?v=049';
import {sampleChapterHeight} from './terrain.js?v=049';

const RECORDER={x:-8,z:-348};
const SHELTER={x:-35,z:-392};
const VALVES=[{x:4,y:3,z:-414},{x:16,y:3,z:-418}];
const near=(p,q,r=2.2)=>Math.hypot(p.x-q.x,p.z-q.z)<r&&Math.abs(p.y-(q.y??sampleChapterHeight(q.x,q.z)))<1.6;
export function buildChapterEnd(scene,physics){
  const group=new THREE.Group();group.name='ch01_end';scene.add(group);
  const materials=new Map();
  function box(id,x,y,z,w,h,d,color,solid=true){
    if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.86}));
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),materials.get(color));
    mesh.name=id;mesh.position.set(x,y,z);mesh.receiveShadow=true;group.add(mesh);
    return {mesh,entry:solid?physics.addStaticBox({id,cx:x,cy:y,cz:z,hx:w/2,hy:h/2,hz:d/2}):null};
  }
  // Protected alternative follows the west side of this rock barrier; the exposed east lane is shorter.
  box('rockfall_barrier',-39,9.65,-374,.8,3.3,18,0x59645f);
  box('rockfall_roof',-43,11.1,-376,7,.6,25,0x59645f);
  box('shelter_left',-39,9.65,-392,.6,3.3,8,0x59645f);
  box('shelter_right',-31,9.65,-392,.6,3.3,8,0x59645f);
  box('shelter_back',-35,9.65,-396,8,3.3,.6,0x59645f);
  box('shelter_roof',-35,11.35,-392,8.6,.6,8.5,0x59645f);
  const lamps=[[-38,-364],[-23,-368],[-23,-381]].map(([x,z],i)=>{
    box('rockfall_post_'+i,x,8.55,z,.15,1.1,.15,0x796f56,false);
    const m=box('rockfall_lamp_'+i,x,9.2,z,.36,.25,.36,0xd6ac50,false).mesh;
    m.material=m.material.clone();return m;
  });
  box('rockfall_recorder',RECORDER.x,sampleChapterHeight(RECORDER.x,RECORDER.z)+.5,RECORDER.z,.7,1,.6,0x9b8054);
  const rockMesh=new THREE.IcosahedronGeometry(.85,1),rockMat=new THREE.MeshStandardMaterial({color:0x6a6b60,roughness:1});
  const rocks=[];let warning=-1,spawned=false;
  const J=physics.jolt,bi=physics.bodyInterface;
  function release(){
    spawned=true;
    for(const [x,z,r] of [[-25,-371,.85],[-20,-377,.75],[-28,-384,.95]]){
      const shape=new J.SphereShape(r),pos=new J.RVec3(x,16,z),rot=J.Quat.prototype.sIdentity();
      const settings=new J.BodyCreationSettings(shape,pos,rot,J.EMotionType_Dynamic,1);
      settings.mMotionQuality=J.EMotionQuality_LinearCast;
      const created=bi.CreateAndAddBody(settings,J.EActivation_Activate);
      const id=new J.BodyID(created.GetIndexAndSequenceNumber());
      J.destroy(settings);J.destroy(pos);J.destroy(rot);
      const vel=new J.Vec3(-1.5,0,-1.7);bi.SetLinearVelocity(id,vel);J.destroy(vel);
      const mesh=new THREE.Mesh(rockMesh,rockMat);mesh.scale.setScalar(r/.85);mesh.position.set(x,16,z);group.add(mesh);
      rocks.push({id,mesh,r,hit:false});
    }
  }
  function clearRocks(){for(const r of rocks){bi.RemoveBody(r.id);bi.DestroyBody(r.id);J.destroy(r.id);group.remove(r.mesh);}rocks.length=0;warning=-1;spawned=false;}
  function tickRockfall(dt,pl,recorded,onWarning,done){
    const p=pl.pos;
    if(!done&&warning<0&&p.z<-360&&p.z>-399&&p.x>-57&&p.x<-4){
      warning=0;onWarning();
    }
    if(warning>=0&&!spawned){warning+=dt;if(warning>=(recorded?3.5:2))release();}
    for(const r of rocks){
      const q=bi.GetPosition(r.id),rot=bi.GetRotation(r.id),v=bi.GetLinearVelocity(r.id);
      r.mesh.position.set(q.GetX(),q.GetY(),q.GetZ());r.mesh.quaternion.set(rot.GetX(),rot.GetY(),rot.GetZ(),rot.GetW());
      const speed=Math.hypot(v.GetX(),v.GetY(),v.GetZ());
      const dy=q.GetY()-Math.max(p.y+.35,Math.min(p.y+1.4,q.GetY()));
      if(!done&&!r.hit&&!pl.downed&&speed>2.5&&Math.hypot(q.GetX()-p.x,dy,q.GetZ()-p.z)<r.r+.37){
        r.hit=true;pl.damage(24,'rockfall');
      }
    }
    for(const lamp of lamps)lamp.material.emissive.setHex(warning>=0&&!spawned&&Math.floor(warning*6)%2===0?0xff9a27:0x000000);
    return warning>=0&&pl.grounded&&!pl.downed&&near(p,SHELTER,2.4)&&p.z<-390;
  }
  // Roof and walls enclose the lower intake; its north entrance is a terrain ramp.
  box('intake_left',-2,4,-422,.7,4,30,0x526160);
  box('intake_right',22,4,-422,.7,4,30,0x526160);
  box('intake_back',10,4,-437,24,4,.7,0x526160);
  box('intake_roof',10,6.1,-422,24.7,.6,30,0x566664);
  const g=box('intake_gate',10,3.9,-426,23.3,3.9,.45,0x697b76);
  const gate=new MovingSolid(physics,g.mesh,g.entry);
  const valves=VALVES.map((p,i)=>{
    box('intake_valve_stand_'+i,p.x,2.55,p.z,.7,1.1,.7,0x56615d);
    const wheel=new THREE.Mesh(new THREE.TorusGeometry(.36,.075,8,20),new THREE.MeshStandardMaterial({color:0xc9974c,roughness:.55}));
    wheel.position.set(p.x,3.25,p.z+.38);group.add(wheel);return wheel;
  });
  // Side channels do not obstruct the walking lane. Their surfaces show diversion and drain state.
  const pool=box('intake_reservoir',2,2.25,-420,3,.4,5,0x386f79,false).mesh;
  const feed=box('intake_feed',1,2.12,-413,1.4,.15,12,0x48919b,false).mesh;
  const bypass=box('intake_bypass',19,2.12,-413,1.4,.15,12,0x48919b,false).mesh;
  const drain=box('intake_drain',19,2.12,-423,1.4,.15,5,0x48919b,false).mesh;
  box('intake_record_cabinet',12,2.55,-430,1.1,1.1,.7,0x80918b);
  box('intake_record_page',12,3.12,-430,.5,.035,.43,0xe5d6a5,false);
  const signal=box('intake_signal',10,5.55,-425.6,.45,.3,.2,0xd37642,false).mesh;signal.material=signal.material.clone();
  const flow={divert:false,drain:false,level:1,open:0,crossStage:0};
  function renderFlow(){
    pool.scale.y=Math.max(.02,flow.level);pool.visible=flow.level>.015;feed.visible=!flow.divert;bypass.visible=flow.divert;drain.visible=flow.drain&&flow.level>0;
    valves[0].rotation.z=flow.divert?1.6:0;valves[1].rotation.z=flow.drain?1.6:0;
    signal.material.color.setHex(flow.open===1?0x72c38b:0xd37642);
    gate.pose(10,3.9+flow.open*4.2,-426);
  }
  function reset(done){
    clearRocks();Object.assign(flow,{divert:done,drain:done,level:done?0:1,open:done?1:0,crossStage:done?3:0});renderFlow();
  }
  function tickIntake(dt,pl){
    const p=pl.pos,old=flow.level,oldOpen=flow.open;
    if(flow.divert&&flow.drain)flow.level=Math.max(0,flow.level-dt*.42);
    if(flow.level===0)flow.open=Math.min(1,flow.open+dt*.7);
    if(old!==flow.level||oldOpen!==flow.open)renderFlow();
    if(pl.grounded&&!pl.downed&&p.y>1.8&&p.y<2.6&&p.x>-.9&&p.x<20.9){
      if(p.z>-423&&p.z<-409)flow.crossStage=Math.max(1,flow.crossStage);
      if(flow.open===1&&flow.crossStage===1&&Math.abs(p.z+426)<.8)flow.crossStage=2;
      if(flow.crossStage===2&&p.z<-427&&p.z>-435)flow.crossStage=3;
    }
    return flow.crossStage===3&&p.z<-427&&p.z>-435&&p.x>-.9&&p.x<20.9&&p.y>1.8&&p.y<2.6;
  }
  function register(interactions,player,progress,record,changed){
    function action(id,point,available,act){
      const pos={...point,y:point.y??sampleChapterHeight(point.x,point.z)+1};
      const ready=()=>{const p=player();return available()&&p.grounded&&!p.downed&&near(p.pos,pos);};
      interactions.register({id,pos,radius:2.4,priority:3,labelKey:'slice.'+id,isAvailable:ready,onInteract(){if(ready()){act();changed();}}});
    }
    action('rockfall_recorder',RECORDER,()=>progress.graph.completed.has('bridge_crossing')&&!progress.graph.completed.has('shelter')&&!progress.recorder,record);
    action('intake_divert',VALVES[0],()=>progress.graph.completed.has('shelter')&&!flow.divert,()=>{flow.divert=true;renderFlow();});
    action('intake_drain',VALVES[1],()=>progress.graph.completed.has('shelter')&&!flow.drain,()=>{flow.drain=true;renderFlow();});
  }
  reset(false);return {group,flow,gate,rocks,register,reset,tickRockfall,tickIntake,get warning(){return warning;},get spawned(){return spawned;}};
}
