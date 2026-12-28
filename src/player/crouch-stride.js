import * as THREE from 'three';

// Solve each thigh/shin in world space after sampling the existing crouch pose.
// Bone lengths and foot orientation come from the avatar, never from a scaled pose.
export function createCrouchStride(root,bones){
  const legs=['L','R'].map(side=>['Thigh','Calf','Foot','Toe0'].map(name=>bones['Bip01_'+side+'_'+name]));
  if(legs.flat().some(b=>!b))return ()=>{};
  const vec=()=>new THREE.Vector3();
  const hip=vec(),knee=vec(),ankle=vec(),toe=vec(),target=vec(),axis=vec(),pole=vec(),joint=vec();
  const from=vec(),to=vec(),forward=vec(),right=vec(),last=vec();
  const footQ=new THREE.Quaternion(),parentInv=new THREE.Quaternion(),delta=new THREE.Quaternion();
  let phase=0,weight=0;
  function point(bone,start,end,goal){
    from.subVectors(end,start).normalize();
    to.subVectors(goal,start).normalize();
    delta.setFromUnitVectors(from,to);
    bone.parent.getWorldQuaternion(parentInv).invert();
    bone.getWorldQuaternion(footScratch);
    bone.quaternion.copy(parentInv).multiply(delta).multiply(footScratch);
  }
  const footScratch=new THREE.Quaternion();
  return function update(dt,enabled,speed){
    const dx=root.position.x-last.x,dz=root.position.z-last.z;
    last.copy(root.position);
    if(!enabled){weight=0;phase=0;return;}
    const distance=Math.hypot(dx,dz);
    const moving=speed>.035&&distance>1e-6&&distance<.35;
    weight=THREE.MathUtils.damp(weight,moving?1:0,18,dt);
    if(weight<.001)return;
    if(moving)phase=(phase+distance/.76)%1;
    forward.set(0,0,1).applyQuaternion(root.quaternion);
    right.set(1,0,0).applyQuaternion(root.quaternion);
    for(let i=0;i<2;i++){
      const [thigh,calf,foot,tip]=legs[i];
      tip.getWorldPosition(toe);
      hip.setFromMatrixPosition(thigh.matrixWorld);
      knee.setFromMatrixPosition(calf.matrixWorld);
      ankle.setFromMatrixPosition(foot.matrixWorld);
      foot.getWorldQuaternion(footQ);
      // Half a cycle planted, then a short lifted return to the next foothold.
      const t=(phase+i*.5)%1,u=2*t-1;
      const travel=t<.5?.19-.76*t:-.19+.38*u*u*(3-2*u);
      const lift=t<.5?0:.075*Math.sin(Math.PI*u)**2;
      target.copy(root.position).addScaledVector(right,i?-.115:.115).addScaledVector(forward,travel+.045);
      target.y+=Math.max(.085,ankle.y-toe.y+.01)+lift;
      target.lerp(ankle,1-weight);
      const a=hip.distanceTo(knee),b=knee.distanceTo(ankle);
      axis.subVectors(target,hip);
      const d=THREE.MathUtils.clamp(axis.length(),Math.abs(a-b)+.0001,a+b-.0001);
      axis.normalize();
      pole.copy(forward).addScaledVector(right,i?-.24:.24);
      pole.addScaledVector(axis,-pole.dot(axis)).normalize();
      const along=(a*a-b*b+d*d)/(2*d);
      joint.copy(hip).addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)));
      point(thigh,hip,knee,joint);
      foot.getWorldPosition(ankle);
      knee.setFromMatrixPosition(calf.matrixWorld);
      point(calf,knee,ankle,target);
      calf.getWorldQuaternion(parentInv).invert();
      foot.quaternion.copy(parentInv).multiply(footQ);
    }
  };
}
