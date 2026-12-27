import {CONFIG} from '../core/config.js';

// Synchronous narrow-phase queries. Keep scratch objects outside the render loop.
export function createSweeps(world){
  const J=world.jolt;
  const {radius,standingHeight}=CONFIG.player;
  const capsule=new J.CapsuleShape(standingHeight/2-radius,radius);
  const sphere=new J.SphereShape(CONFIG.camera.collisionRadius);
  capsule.AddRef();
  sphere.AddRef();
  const settings=new J.ShapeCastSettings();
  const collector=new J.CastShapeClosestHitCollisionCollector();
  const unit=new J.Vec3(1,1,1),delta=new J.Vec3(0,0,0);
  const origin=new J.RVec3(0,0,0),base=new J.RVec3(0,0,0);
  const matrix=J.RMat44.prototype.sIdentity();
  function cast(shape,p,offset,dx,dy,dz){
    origin.Set(p.x,p.y+offset,p.z);
    matrix.SetTranslation(origin);
    delta.Set(dx,dy,dz);
    const query=new J.RShapeCast(shape,unit,matrix,delta);
    try{
      collector.Reset();
      world.physicsSystem.GetNarrowPhaseQuery().CastShape(query,settings,base,collector,
        world.rayBpFilter,world.rayObjFilter,world.bodyFilter,world.shapeFilter);
      return collector.HadHit()?collector.mHit.mFraction:1;
    }finally{J.destroy(query);}
  }
  return {
    clear(a,b){
      return cast(capsule,a,standingHeight/2,b.x-a.x,b.y-a.y,b.z-a.z)===1;
    },
    camera(p,x,y,z,length){
      const f=cast(sphere,p,0,x*length,y*length,z*length);
      return f===1?length:Math.max(0,length*f-.015);
    },
    dispose(){
      for(const obj of [matrix,base,origin,delta,unit,collector,settings])J.destroy(obj);
      capsule.Release();
      sphere.Release();
    }
  };
}
