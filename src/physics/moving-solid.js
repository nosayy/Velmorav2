// Fixed-step authored mechanisms retain a real movable Jolt collision shape.
// These are prescribed rail/hinge poses, not force-driven rigid-body motors.
export class MovingSolid {
  constructor(physics,mesh,entry){
    if(physics.backend!=='jolt'||!entry.bodyId)throw Error('Moving solids require Jolt');
    this.physics=physics;this.mesh=mesh;this.entry=entry;
    const J=physics.jolt;
    const half=new J.Vec3(entry.hx,entry.hy,entry.hz);
    this.shape=new J.BoxShape(half);this.shape.AddRef();J.destroy(half);
    this.filter=new J.IgnoreSingleBodyFilter(entry.bodyId);
    this.settings=new J.ShapeCastSettings();
    this.collector=new J.CastShapeClosestHitCollisionCollector();
    this.unit=new J.Vec3(1,1,1);this.delta=new J.Vec3(0,0,0);
    this.origin=new J.RVec3(0,0,0);this.base=new J.RVec3(0,0,0);
    this.axis=new J.Vec3(1,0,0);this.matrix=J.RMat44.prototype.sIdentity();
  }
  clearTranslation(next){
    const w=this.physics,J=w.jolt,b=this.entry;
    this.origin.Set(b.cx,b.cy,b.cz);this.matrix.SetTranslation(this.origin);
    this.delta.Set(next.x-b.cx,next.y-b.cy,next.z-b.cz);
    const cast=new J.RShapeCast(this.shape,this.unit,this.matrix,this.delta);
    try{
      this.collector.Reset();
      w.physicsSystem.GetNarrowPhaseQuery().CastShape(cast,this.settings,this.base,this.collector,w.rayBpFilter,w.rayObjFilter,this.filter,w.shapeFilter);
      return !this.collector.HadHit();
    }finally{J.destroy(cast);}
  }
  pose(x,y,z,angle=0){
    const b=this.entry,w=this.physics,J=w.jolt;
    this.origin.Set(x,y,z);
    const q=J.Quat.prototype.sRotation(this.axis,angle);
    w.bodyInterface.SetPositionAndRotation(b.bodyId,this.origin,q,J.EActivation_DontActivate);
    J.destroy(q);
    this.mesh.position.set(x,y,z);this.mesh.rotation.x=angle;
    const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle)),ey=b.hy*c+b.hz*s,ez=b.hy*s+b.hz*c;
    Object.assign(b,{cx:x,cy:y,cz:z,minX:x-b.hx,maxX:x+b.hx,minY:y-ey,maxY:y+ey,minZ:z-ez,maxZ:z+ez});
  }
}
