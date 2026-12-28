import {CONFIG} from '../core/config.js';

// Independent Jolt CharacterVirtual instances with engine-managed inner bodies.
// Player controller and its capsule remain untouched.
export class NpcWorld {
  constructor(physics){
    if(physics.backend!=='jolt'||!physics.character)throw Error('NPCs require initialized Jolt and player');
    this.physics=physics;this.J=physics.jolt;this.actors=new Map();
    const J=this.J;
    this.velocity=new J.Vec3(0,0,0);
    this.gravity=new J.Vec3(0,CONFIG.sim.gravity,0);
    this.position=new J.RVec3(0,0,0);
  }
  spawn(id,point){
    if(this.actors.has(id))throw Error('Duplicate NPC '+id);
    const J=this.J,w=this.physics;
    const cfg=new J.CharacterVirtualSettings();
    cfg.mShape=w._charCapsuleStanding;
    cfg.mInnerBodyShape=w._charCapsuleStanding;
    cfg.mInnerBodyLayer=1; // same moving layer used by the player query
    cfg.mMaxSlopeAngle=CONFIG.player.maxSlopeDeg*Math.PI/180;
    cfg.mSupportingVolume=new J.Plane(new J.Vec3(0,1,0),-CONFIG.player.radius);
    this.position.Set(point.x,point.y,point.z);
    const body=new J.CharacterVirtual(cfg,this.position,J.Quat.prototype.sIdentity(),w.physicsSystem);
    J.destroy(cfg);
    const actor={id,body,pos:{...point},vy:0,grounded:false,yaw:0,speed:0};
    this.actors.set(id,actor);
    return actor;
  }
  reset(actor,point){
    this.position.Set(point.x,point.y,point.z);
    this.velocity.Set(0,0,0);
    actor.body.SetPosition(this.position);
    actor.body.SetLinearVelocity(this.velocity);
    actor.body.RefreshContacts(this.physics.bpFilter,this.physics.objFilter,this.physics.bodyFilter,this.physics.shapeFilter,this.physics.tempAllocator);
    Object.assign(actor.pos,point);actor.vy=0;actor.speed=0;
    actor.grounded=actor.body.GetGroundState()===this.J.EGroundState_OnGround;
  }
  step(actor,dt,target=null,speed=1.5){
    const w=this.physics,J=this.J,b=actor.body,p=actor.pos;
    const dx=target?target.x-p.x:0,dz=target?target.z-p.z:0;
    const d=Math.hypot(dx,dz),v=d>.015?Math.min(speed,d/dt)/d:0;
    actor.vy=actor.grounded?0:Math.max(-18,actor.vy+CONFIG.sim.gravity*dt);
    this.velocity.Set(dx*v,actor.vy,dz*v);
    b.UpdateGroundVelocity();
    b.SetLinearVelocity(this.velocity);
    b.ExtendedUpdate(dt,this.gravity,w.extendedUpdateSettings,w.bpFilter,w.objFilter,w.bodyFilter,w.shapeFilter,w.tempAllocator);
    const q=b.GetPosition(),vx=q.GetX()-p.x,vz=q.GetZ()-p.z;
    actor.speed=Math.hypot(vx,vz)/dt;
    if(actor.speed>.08)actor.yaw=Math.atan2(vx,vz);
    p.x=q.GetX();p.y=q.GetY();p.z=q.GetZ();
    actor.grounded=b.GetGroundState()===J.EGroundState_OnGround;
    actor.vy=actor.grounded?0:b.GetLinearVelocity().GetY();
    return actor;
  }
  despawn(actor){
    if(this.actors.get(actor.id)!==actor)return;
    this.actors.delete(actor.id);
    this.J.destroy(actor.body);
    actor.body=null;
  }
  dispose(){
    for(const a of this.actors.values())this.J.destroy(a.body);
    this.actors.clear();
    for(const v of [this.velocity,this.gravity,this.position])this.J.destroy(v);
  }
}
