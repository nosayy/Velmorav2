import * as THREE from 'three';

export function solveBoneChain(root, effector, chain, target, iterations=6, maxStep=.28) {
  const effectorPos=new THREE.Vector3(),jointPos=new THREE.Vector3();
  const toEffector=new THREE.Vector3(),toTarget=new THREE.Vector3();
  const deltaQ=new THREE.Quaternion(),worldQ=new THREE.Quaternion();
  const parentQ=new THREE.Quaternion(),identityQ=new THREE.Quaternion();
  for(let iteration=0;iteration<iterations;iteration++){
    for(const bone of chain){
      root.updateMatrixWorld(true);
      effector.getWorldPosition(effectorPos);
      bone.getWorldPosition(jointPos);
      toEffector.copy(effectorPos).sub(jointPos);
      toTarget.copy(target).sub(jointPos);
      if(toEffector.lengthSq()<1e-8||toTarget.lengthSq()<1e-8)continue;
      toEffector.normalize();toTarget.normalize();
      deltaQ.setFromUnitVectors(toEffector,toTarget);
      const angle=2*Math.acos(THREE.MathUtils.clamp(Math.abs(deltaQ.w),-1,1));
      if(angle>maxStep)deltaQ.slerp(identityQ,1-maxStep/angle);
      bone.getWorldQuaternion(worldQ);
      worldQ.premultiply(deltaQ);
      if(bone.parent)bone.parent.getWorldQuaternion(parentQ).invert();
      else parentQ.identity();
      bone.quaternion.copy(parentQ.multiply(worldQ)).normalize();
    }
  }
  root.updateMatrixWorld(true);
  effector.getWorldPosition(effectorPos);
  return effectorPos.distanceTo(target);
}
