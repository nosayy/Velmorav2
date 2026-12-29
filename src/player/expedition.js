import * as T from 'three';

export async function expeditionAssets(assets,id){
  const base='./public/assets/models/characters/'+id;
  return Promise.all([
    assets.loadGLTF(base+'-expedition.glb?v=063tankfit1',{license:'Velmora + MIT Rocketbox derivative',role:'expedition'}),
    fetch(base+'-motion.json').then(r=>{
      if(!r.ok)throw Error('Missing motion library '+id);
      return r.json();
    })
  ]);
}

// Reuse the face, hair and original cloth normal map. Tailoring coordinates are
// bind-space metres, so the weave and seams stay attached through deformation.
function tailor(m,female){
  m.vertexColors=false;
  m.customProgramCacheKey=()=>female?'wayfinder':'surveyor';
  m.onBeforeCompile=s=>{
    const chestFit=female?`
      // Small bind-space contour refinement for Mara's fitted field jacket.
      // Keep it on the skinned mesh: it follows the existing rig and adds no bones.
      float chestFit = exp(-pow((abs(position.x)-0.073)/0.082,2.0)
                         -pow((position.y-1.272)/0.098,2.0))
                       *clamp((position.z-0.008)/0.055,0.0,1.0);
      transformed += objectNormal * (0.034 * chestFit);
    `:'';
  s.vertexShader='varying vec3 cut;\n'+s.vertexShader
    .replace('#include <begin_vertex>','#include <begin_vertex>\n cut=position;')
    .replace('#include <skinning_vertex>', '#include <skinning_vertex>\n'+chestFit);
    s.fragmentShader='varying vec3 cut;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float x=abs(cut.x),h=cut.y,z=cut.z;
      float weave=clamp(dot(diffuseColor.rgb,vec3(.3,.58,.12))*${female?'18.':'4.5'},.38,1.8);
      vec3 leather=vec3(.062,.029,.017);
      vec3 brass=vec3(.56,.27,.078);
      vec3 coat=${female?'vec3(.018,.19,.16)':'vec3(.31,.094,.029)'};
      vec3 trousers=vec3(.052,.062,.054);
      vec3 panel=h<.35?leather:h<${female?'.975':'.865'}?trousers:coat;
      if(h>.965&&h<1.035&&x<.24&&${female?'true':'false'})panel=abs(h-1.)<.003?brass:leather;
      if(h>1.035&&x<.219){
        float strap=abs(x-(.105+(h-1.04)*.108));
        if(strap<.019)panel=strap>.015?vec3(.3,.17,.07):leather;
        if(strap<.022&&abs(h-1.176)<.018)panel=brass;
      }
      if(x>.255&&abs(x-.302)<.033)panel=abs(x-.302)>.027?brass:vec3(.037,.053,.054);
      if(x>.394)panel=leather;
      float opening=h-${female?'1.225':'1.38'}-x*2.15;
      if(z>.004&&h>1.16&&x<.128){
        if(abs(opening)<.012)panel=brass;
        if(opening>.012)panel=${female?'vec3(.53,.277,.163)*(.81+.19*smoothstep(.0,.13,opening))/weave':'trousers'};
      }
      // Mara's sleeveless field top: expose the shoulder/upper-arm area
      // while retaining narrow jade shoulder straps and the existing harness.
      if(h>1.19&&h<1.465&&x>.168&&x<.292)
        panel=vec3(.53,.277,.163)*(.81+.19*smoothstep(.0,.13,h-1.19))/weave;
      if(h<1.466 || x>.112)diffuseColor.rgb=panel*weave;
    `);
  };
}

export function fitExpedition(model,bones,id,[gltf,library]){
  let source,body,gear;
  model.traverse(o=>{if(o.isSkinnedMesh&&o.material.name.endsWith('_body'))source=o;});
  model.updateMatrixWorld(true);
  source.removeFromParent();
  tailor(source.material,id==='mara');
  let skeleton;
  gltf.scene.traverse(o=>{
    if(!o.isSkinnedMesh)return;
    const cloth=o.geometry.hasAttribute('uv');
    const material=cloth?source.material:new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:.04,side:T.DoubleSide});
    if(!cloth)material.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 canvasP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n canvasP=position;');
      s.fragmentShader='varying vec3 canvasP;\n'+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        float grain=sin(canvasP.y*496.)*cos(canvasP.x*527.);
        float wear=sin(74.*canvasP.x+2.*sin(canvasP.y*114.));
        diffuseColor.rgb*=.94+.14*grain+.073*wear;
      `);
    };
    const mesh=new T.SkinnedMesh(o.geometry,material);
    // GLTFLoader attaches target names to the imported mesh, not its geometry.
    if(o.morphTargetDictionary)mesh.morphTargetDictionary={...o.morphTargetDictionary};
    mesh.name=o.name;
    mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;
    skeleton??=new T.Skeleton(o.skeleton.bones.map(b=>{
      const joint=bones[b.name];
      if(!joint)throw Error('Unknown expedition joint '+b.name);
      return joint;
    }));
    mesh.bind(skeleton,new T.Matrix4());
    model.add(mesh);
    if(cloth)body=mesh;else gear=mesh;
  });
  const lamp=new T.Mesh(new T.CylinderGeometry(.021,.022,.056,12),new T.MeshStandardMaterial({
    color:0xffe6a1,emissive:0xff922d,emissiveIntensity:1.55,roughness:.28
  }));
  lamp.position.set(.137,1.164,-.268);
  model.add(lamp);bones.Bip01_Spine2.attach(lamp);
  const identity=new T.Quaternion(),tmp=new T.Quaternion();
  const joints=new Map();
  for(const [key,[duration,loop,tracks]] of Object.entries(library)){
    for(const [part,values] of Object.entries(tracks)){
      const bone=bones['Bip01_'+part];
      if(!joints.has(bone))joints.set(bone,{bone,base:bone.quaternion.clone(),offset:identity.clone(),clips:{}});
      const bind=bone.getWorldQuaternion(new T.Quaternion()),inv=bind.clone().invert();
      joints.get(bone).clips[key]=values.map(q=>new T.Quaternion().fromArray(q).premultiply(inv).multiply(bind).normalize());
    }
  }
  const morphs=body.morphTargetDictionary||{};
  const supportUpIndex=morphs.SupportUp??-1,supportDownIndex=morphs.SupportDown??-1;
  const breathInIndex=morphs.BreathIn??-1,breathOutIndex=morphs.BreathOut??-1;
  let action='',elapsed=0,air=0,minVelocity=0,land=0,hard=false,draw=false,release=0;
  let previousY,velocity=0,shift=0,rate=0,breathClock=0;
  const spine=new T.Vector3();
  const _breathAxis=new T.Vector3(1,0,0);
  function update(dt,state,gait){
    if(!(dt>0))return;
    const speed=state.horizontalSpeed||0,mode=state.mode||'normal';
    if(!state.grounded){air+=dt;minVelocity=Math.min(minVelocity,state.verticalSpeed||0);land=0;}
    else{
      if(air>.12&&minVelocity< -2){hard=minVelocity< -9;land=hard?.48:.24;}
      air=0;minVelocity=0;
    }
    if(draw&&!state.bowDraw)release=.33;
    draw=state.bowDraw>0;
    const next=state.action||({ledge:'hang',mantle:'mantle',interact:'dial',rope:'rope',downed:'downed'})[mode]||
      (release>0?'release':draw?'draw':state.aiming?'aim':air>.04?'jump':land>0?(hard?'hardLand':'land'):
        speed<.15?'rest':state.crouching?'stealth':state.wading?'wade':speed>2.65?'sprint':speed>1.65?'jog':'walk');
    if(next!==action){action=next;elapsed=0;}
    elapsed+=dt;land-=dt;release-=dt;
    const [duration,loop]=library[action];
    const cycle=loop&&gait&&['walk','jog','sprint','wade'].includes(action);
    const seconds=action==='strike'?.29:action==='roll'?.5:duration;
    const phase=cycle?gait.time/gait.getClip().duration:action==='draw'?Math.min(1,state.bowDraw):
      loop?(elapsed/duration)%1:Math.min(1,elapsed/seconds);
    for(const j of joints.values()){
      j.base.copy(j.bone.quaternion);
      const frames=j.clips[action];
      if(frames){
        const t=phase*(frames.length-1),i=Math.min(Math.floor(t),frames.length-2);
        tmp.slerpQuaternions(frames[i],frames[i+1],t-i);
      }
      j.offset.slerp(frames?tmp:identity,1-Math.exp(-dt*(land>0?32:17)));
      j.bone.quaternion.multiply(j.offset);
    }
    if(id!=='mara'||!dt)return;
    // Calm, continuous breathing across the full rib cage. This is independent
    // of locomotion clips, so Mara remains visibly alive while standing or aiming.
    breathClock+=dt;
    const breathPhase=breathClock*(2*Math.PI/3.35);
    const inhale=(Math.sin(breathPhase)+1)*.5;
    const breathWave=Math.sin(breathPhase);
    const breathSpine1=bones.Bip01_Spine1;
    const breathSpine2=bones.Bip01_Spine2;
    if(breathSpine1)breathSpine1.quaternion.multiply(tmp.setFromAxisAngle(_breathAxis,breathWave*.010));
    if(breathSpine2)breathSpine2.quaternion.multiply(tmp.setFromAxisAngle(_breathAxis,breathWave*.018));
    if(breathInIndex>=0&&breathOutIndex>=0){
      body.morphTargetInfluences[breathInIndex]=inhale;
      body.morphTargetInfluences[breathOutIndex]=1-inhale;
    }
    // Visible secondary motion: combine the live rib-cage acceleration with a
    // gait-synchronous spring drive. The previous 16 mm / acceleration-only
    // response was too subtle during level-ground locomotion.
    const y=bones.Bip01_Spine2.getWorldPosition(spine).y;
    const travel=y-(previousY??y);previousY=y;
    if(Math.abs(travel)>.56){shift=rate=velocity=0;}
    else{
      const v=T.MathUtils.clamp(travel/dt,-11,11);
      const accel=T.MathUtils.clamp((v-velocity)/dt,-65,65);
      velocity=v;
      const clip=gait?.getClip?.();
      const phase=clip&&clip.duration>0?(gait.time/clip.duration)*Math.PI*2:elapsed*5;
      const gaitAmplitude=action==='sprint'?.027:action==='jog'?.020:
        action==='walk'?.013:action==='wade'?.011:action==='stealth'?.008:0;
      const gaitDrive=Math.sin(phase*2)*gaitAmplitude;
      const airDrive=!state.grounded?T.MathUtils.clamp(-(state.verticalSpeed||0)*.0018,-.012,.012):0;
      const landingDrive=land>0?-(hard?.024:.014)*T.MathUtils.clamp(land/(hard?.48:.24),0,1):0;
      const target=T.MathUtils.clamp(gaitDrive+airDrive+landingDrive,-.032,.032);
      // Critically damped response; bounded integration prevents mobile-frame spikes.
      const omega=23,n=Math.ceil(dt*180),step=dt/n;
      for(let i=0;i<n;i++){
        rate+=((target-shift)*omega*omega-2*omega*rate-.00022*accel)*step;
        shift+=rate*step;
        if(Math.abs(shift)>.032){shift=Math.sign(shift)*.032;rate=0;}
      }
    }
    if(supportUpIndex>=0)body.morphTargetInfluences[supportUpIndex]=Math.max(0,shift/.032);
    if(supportDownIndex>=0)body.morphTargetInfluences[supportDownIndex]=Math.max(0,-shift/.032);
  }
  return {
    lamp,update,restore(){for(const j of joints.values())j.bone.quaternion.copy(j.base);},
    info:()=>({action,offsetMm:shift*1000,actions:Object.keys(library).length,outfit:gear.name,gearVisible:!!gear.visible,gearVertices:gear.geometry.attributes.position?.count||0,
      breathing:{phase:+(breathClock%(Math.PI*2/(2*Math.PI/3.35))).toFixed(3),inhale:+((Math.sin(breathClock*(2*Math.PI/3.35))+1)*.5).toFixed(3),morphTargets:breathInIndex>=0&&breathOutIndex>=0}}),
    dispose(){lamp.geometry.dispose();skeleton.dispose();}
  };
}
