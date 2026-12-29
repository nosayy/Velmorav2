import {createSweeps} from './sweeps.js';
import { CONFIG } from '../core/config.js';

const LAYER_NON_MOVING = 0;
const LAYER_MOVING = 1;
const NUM_OBJECT_LAYERS = 2;
const BP_LAYER_NON_MOVING = 0;
const BP_LAYER_MOVING = 1;
const NUM_BP_LAYERS = 2;

export class PhysicsWorld {
  constructor() {
    this.backend = 'uninitialized'; // 'jolt' | 'failed'
    this.jolt = null;
    this.joltInterface = null;
    this.physicsSystem = null;
    this.bodyInterface = null;
    this.tempAllocator = null;
    this.bpFilter = null;
    this.objFilter = null;
    this.bodyFilter = null;
    this.shapeFilter = null;
    this.rayCastSettings = null;
    this.rayCollector = null;
    this.rayBpFilter = null;
    this.rayObjFilter = null;

    // Registry of static box colliders & terrain height sampler (single source of truth)
    this.staticBoxes = []; // { id, minX, minY, minZ, maxX, maxY, maxZ, active, tag, bodyId? }
    this.heightSampler = null;
    this.dynamicBodies = []; // { id, mesh, bodyId, radius, pos, vel, active }

    this.character = null;
    this.characterSettings = null;
    this.extendedUpdateSettings = null;
    this._charCapsuleStanding = null;
    this._charCapsuleCrouching = null;
  }

  async init() {
    try {
      const mod = await import('jolt-physics');
      const initJolt = mod.default || mod;
      const Jolt = await initJolt();
      this.jolt = Jolt;

      const settings = new Jolt.JoltSettings();
      settings.mMaxBodies = 1024;
      settings.mNumBodyMutexes = 0;
      settings.mMaxBodyPairs = 1024;
      settings.mMaxContactConstraints = 1024;

      const objectFilter = new Jolt.ObjectLayerPairFilterTable(NUM_OBJECT_LAYERS);
      objectFilter.EnableCollision(LAYER_NON_MOVING, LAYER_MOVING);
      objectFilter.EnableCollision(LAYER_MOVING, LAYER_MOVING);

      const bpInterface = new Jolt.BroadPhaseLayerInterfaceTable(NUM_OBJECT_LAYERS, NUM_BP_LAYERS);
      bpInterface.MapObjectToBroadPhaseLayer(LAYER_NON_MOVING, new Jolt.BroadPhaseLayer(BP_LAYER_NON_MOVING));
      bpInterface.MapObjectToBroadPhaseLayer(LAYER_MOVING, new Jolt.BroadPhaseLayer(BP_LAYER_MOVING));

      settings.mObjectLayerPairFilter = objectFilter;
      settings.mBroadPhaseLayerInterface = bpInterface;
      settings.mObjectVsBroadPhaseLayerFilter = new Jolt.ObjectVsBroadPhaseLayerFilterTable(
        bpInterface,
        NUM_BP_LAYERS,
        objectFilter,
        NUM_OBJECT_LAYERS
      );

      this.joltInterface = new Jolt.JoltInterface(settings);
      Jolt.destroy(settings);

      this.physicsSystem = this.joltInterface.GetPhysicsSystem();
      this.bodyInterface = this.physicsSystem.GetBodyInterface();
      this.tempAllocator = this.joltInterface.GetTempAllocator();

      this.physicsSystem.SetGravity(new Jolt.Vec3(0, CONFIG.sim.gravity, 0));

      this.bpFilter = new Jolt.DefaultBroadPhaseLayerFilter(
        this.joltInterface.GetObjectVsBroadPhaseLayerFilter(),
        LAYER_MOVING
      );
      this.objFilter = new Jolt.DefaultObjectLayerFilter(
        this.joltInterface.GetObjectLayerPairFilter(),
        LAYER_MOVING
      );
      this.bodyFilter = new Jolt.BodyFilter();
      this.shapeFilter = new Jolt.ShapeFilter();

      // Reusable raycast objects for NarrowPhaseQuery.CastRay (7-arg Emscripten overload)
      this.rayCastSettings = new Jolt.RayCastSettings();
      this.rayCollector = new Jolt.CastRayClosestHitCollisionCollector();
      this.rayBpFilter = new Jolt.BroadPhaseLayerFilter();
      this.rayObjFilter = new Jolt.SpecifiedObjectLayerFilter(LAYER_NON_MOVING);

      this.sweeps=createSweeps(this);
      this.backend = 'jolt';
      console.info('[Physics] Jolt WASM 0.29.0 initialized as single authoritative physics engine.');
      return this.backend;
    } catch (err) {
      this.backend = 'failed';
      console.error('[Physics] Jolt WASM initialization failed:', err);
      throw new Error('Jolt WASM initialization failed. Reload the page to retry. / Inicializácia fyziky zlyhala. Obnov stránku.', { cause: err });
    }
  }

  setHeightSampler(fn) {
    this.heightSampler = fn;
  }

  addTerrainMesh(geometry, tag = 'terrain') {
    if (this.backend !== 'jolt') return null;
    const Jolt = this.jolt;
    const posAttr = geometry.getAttribute('position');
    const index = geometry.getIndex();
    const triList = new Jolt.TriangleList();

    // TriangleList copies its entries. Reuse vertex wrappers across the grid.
    const vertices=Array.from({length:3},()=>new Jolt.Vec3(0,0,0));
    const setVertex=(v,i)=>v.Set(posAttr.getX(i),posAttr.getY(i),posAttr.getZ(i));
    const addTri = (a,b,c) => {
      setVertex(vertices[0],a);
      setVertex(vertices[1],b);
      setVertex(vertices[2],c);
      const triangle=new Jolt.Triangle(...vertices);
      triList.push_back(triangle);
      Jolt.destroy(triangle);
    };

    if (index) {
      for (let i = 0; i < index.count; i += 3) {
        addTri(index.getX(i), index.getX(i + 1), index.getX(i + 2));
      }
    } else {
      for (let i = 0; i < posAttr.count; i += 3) {
        addTri(i, i + 1, i + 2);
      }
    }

    for(const vertex of vertices)Jolt.destroy(vertex);
    const shapeSettings = new Jolt.MeshShapeSettings(triList);
    const result = shapeSettings.Create();
    if (result.HasError()) {
      console.error(`[Physics] Failed to build terrain MeshShape (${tag}):`, result.GetError().c_str());
      Jolt.destroy(shapeSettings);
      Jolt.destroy(triList);
      return null;
    }

    const shape = result.Get();
    const bcs = new Jolt.BodyCreationSettings(
      shape,
      new Jolt.RVec3(0, 0, 0),
      Jolt.Quat.prototype.sIdentity(),
      Jolt.EMotionType_Static,
      LAYER_NON_MOVING
    );
    const created = this.bodyInterface.CreateAndAddBody(bcs, Jolt.EActivation_DontActivate);
    const bodyId = new Jolt.BodyID(created.GetIndexAndSequenceNumber());
    Jolt.destroy(bcs);
    Jolt.destroy(shapeSettings);
    Jolt.destroy(triList);
    return bodyId;
  }

  // Moving layer: the player's CharacterVirtual collides with this body, but
  // static-only ground and sight rays cannot accidentally hit the actor itself.
  actorCapsule(radius,height) {
    const J=this.jolt,bi=this.bodyInterface;
    const pos=new J.RVec3(0,-100,0),q=J.Quat.prototype.sIdentity();
    const settings=new J.CapsuleShapeSettings(height*.5-radius,radius);
    const shape=settings.Create().Get();
    const body=new J.BodyCreationSettings(shape,pos,q,J.EMotionType_Kinematic,LAYER_MOVING);
    const id=new J.BodyID(bi.CreateAndAddBody(body,J.EActivation_DontActivate).GetIndexAndSequenceNumber());
    J.destroy(body);J.destroy(settings);J.destroy(q);
    return {
      move(x,y,z){pos.Set(x,y+height*.5,z);bi.SetPosition(id,pos,J.EActivation_DontActivate);},
      dispose(){bi.RemoveBody(id);bi.DestroyBody(id);J.destroy(id);J.destroy(pos);}
    };
  }

  addStaticBox({ id, cx, cy, cz, hx, hy, hz, active = true, tag = 'solid', isLedge = false }) {
    const entry = {
      id: id || `box_${this.staticBoxes.length}`,
      minX: cx - hx,
      minY: cy - hy,
      minZ: cz - hz,
      maxX: cx + hx,
      maxY: cy + hy,
      maxZ: cz + hz,
      cx, cy, cz, hx, hy, hz,
      active,
      tag,
      isLedge,
      bodyId: null
    };

    if (this.backend === 'jolt' && active) {
      entry.bodyId = this._createJoltStaticBox(cx, cy, cz, hx, hy, hz);
    }

    this.staticBoxes.push(entry);
    return entry;
  }

  setStaticBoxActive(id, active) {
    const box = this.staticBoxes.find((b) => b.id === id);
    if (!box || box.active === active) return;
    box.active = active;

    if (this.backend === 'jolt') {
      if (active && !box.bodyId) {
        box.bodyId = this._createJoltStaticBox(box.cx, box.cy, box.cz, box.hx, box.hy, box.hz);
      } else if (!active && box.bodyId) {
        this.bodyInterface.RemoveBody(box.bodyId);
        this.bodyInterface.DestroyBody(box.bodyId);
        this.jolt.destroy(box.bodyId);
        box.bodyId = null;
      }
    }
  }

  _createJoltStaticBox(cx, cy, cz, hx, hy, hz) {
    const Jolt = this.jolt;
    const shape = new Jolt.BoxShape(new Jolt.Vec3(hx, hy, hz));
    const bcs = new Jolt.BodyCreationSettings(
      shape,
      new Jolt.RVec3(cx, cy, cz),
      Jolt.Quat.prototype.sIdentity(),
      Jolt.EMotionType_Static,
      LAYER_NON_MOVING
    );
    // Jolt WASM reuses the return wrapper. Keep an owned ID for each removable solid.
    const result = this.bodyInterface.CreateAndAddBody(bcs, Jolt.EActivation_DontActivate);
    const bodyId = new Jolt.BodyID(result.GetIndexAndSequenceNumber());
    Jolt.destroy(bcs);
    return bodyId;
  }

  createCharacter(startPos) {
    if (this.backend !== 'jolt') {
      throw new Error('Jolt physics must be initialized before creating a character.');
    }
    const Jolt = this.jolt;
    const r = CONFIG.player.radius;
    const standHalf = (CONFIG.player.standingHeight - 2 * r) * 0.5;
    const crouchHalf = (CONFIG.player.crouchHeight - 2 * r) * 0.5;

    // Wrap capsules in RotatedTranslatedShape so feet are strictly at y=0 for atomic SetShape swaps
    const makeCharShape = (half) => {
      const cap = new Jolt.CapsuleShapeSettings(half, r);
      const rts = new Jolt.RotatedTranslatedShapeSettings(
        new Jolt.Vec3(0, half + r, 0),
        Jolt.Quat.prototype.sIdentity(),
        cap
      );
      const created = rts.Create();
      if (created.HasError()) {
        throw new Error(`Failed to create character capsule: ${created.GetError().c_str()}`);
      }
      const shape = created.Get();
      shape.AddRef();
      return shape;
    };
    this._charCapsuleStanding = makeCharShape(standHalf);
    this._charCapsuleCrouching = makeCharShape(crouchHalf);

    const settings = new Jolt.CharacterVirtualSettings();
    settings.mMaxSlopeAngle = (CONFIG.player.maxSlopeDeg * Math.PI) / 180;
    settings.mMaxStrength = 100.0;
    settings.mShape = this._charCapsuleStanding;
    settings.mSupportingVolume = new Jolt.Plane(new Jolt.Vec3(0, 1, 0), -r);
    settings.mPredictiveContactDistance = 0.08;
    settings.mPenetrationRecoverySpeed = 1.5;

    this.character = new Jolt.CharacterVirtual(
      settings,
      new Jolt.RVec3(startPos.x, startPos.y, startPos.z),
      Jolt.Quat.prototype.sIdentity(),
      this.physicsSystem
    );
    this.extendedUpdateSettings = new Jolt.ExtendedUpdateSettings();
    this.extendedUpdateSettings.mStickToFloorStepDown = new Jolt.Vec3(0, -0.45, 0);
    this.extendedUpdateSettings.mWalkStairsStepUp = new Jolt.Vec3(0, CONFIG.player.stepHeight, 0);
    Jolt.destroy(settings);
    return this.character;
  }

  setCharacterCrouch(crouching) {
    if (this.backend !== 'jolt' || !this.character) return true;
    const targetShape = crouching ? this._charCapsuleCrouching : this._charCapsuleStanding;
    return this.character.SetShape(
      targetShape,
      1.5 * 0.02,
      this.bpFilter,
      this.objFilter,
      this.bodyFilter,
      this.shapeFilter,
      this.tempAllocator
    );
  }

  getCharacterPosition(out) {
    if (this.backend === 'jolt' && this.character) {
      const p = this.character.GetPosition();
      out.x = p.GetX();
      out.y = p.GetY();
      out.z = p.GetZ();
    }
    return out;
  }

  optimizeBroadPhase() {
    if (this.backend === 'jolt' && this.physicsSystem) {
      this.physicsSystem.OptimizeBroadPhase();
    }
  }

  setCharacterPosition(x, y, z) {
    if (this.backend === 'jolt' && this.character) {
      const p = new this.jolt.RVec3(x, y, z);
      const zVel = new this.jolt.Vec3(0, 0, 0);
      this.character.SetPosition(p);
      this.character.SetLinearVelocity(zVel);
      this.jolt.destroy(zVel);
      this.jolt.destroy(p);
    }
  }

  stepCharacter(dt, velocity, { idle = false } = {}) {
    if (this.backend !== 'jolt' || !this.character) return null;
    const Jolt = this.jolt;
    const prevGs = this.character.GetGroundState();
    const prevGrounded = prevGs === Jolt.EGroundState_OnGround;
    const prevSteep = prevGs === Jolt.EGroundState_OnSteepGround;

    // Follow official Jolt CharacterVirtual guidance: never feed residual downward velocity
    // into ExtendedUpdate while firmly supported on a walkable slope, or it deflects sideways
    // down the triangle normal forever even when standing still.
    this.character.UpdateGroundVelocity();
    let vx = velocity.x;
    let vy = velocity.y;
    let vz = velocity.z;
    if (prevGrounded && !prevSteep && vy <= 0) {
      if (vy < 0) vy = 0;
      if (idle) {
        vx = 0;
        vy = 0;
        vz = 0;
      }
    }

    const vel = new Jolt.Vec3(vx, vy, vz);
    const grav = new Jolt.Vec3(0, CONFIG.sim.gravity, 0);
    this.character.SetLinearVelocity(vel);
    this.character.ExtendedUpdate(
      dt,
      grav,
      this.extendedUpdateSettings,
      this.bpFilter,
      this.objFilter,
      this.bodyFilter,
      this.shapeFilter,
      this.tempAllocator
    );
    Jolt.destroy(grav);
    Jolt.destroy(vel);

    const p = this.character.GetPosition();
    const v = this.character.GetLinearVelocity();
    const gs = this.character.GetGroundState();
    const n = this.character.GetGroundNormal();
    const grounded = gs === Jolt.EGroundState_OnGround;
    const onSteep = gs === Jolt.EGroundState_OnSteepGround;

    let outVx = v.GetX();
    let outVy = v.GetY();
    let outVz = v.GetZ();
    if (grounded && !onSteep) {
      if (outVy < 0) outVy = 0;
      if (idle) {
        outVx = 0;
        outVz = 0;
      }
    }

    const qa=this.qaCharacter||(this.qaCharacter={steps:0,requested:{},actual:{},normal:{}});
    qa.steps++;
    if(prevGrounded!==grounded){
      qa.contactTransitions=(qa.contactTransitions||0)+1;
      const recent=qa.recentContacts||(qa.recentContacts=[]);
      recent.push({step:qa.steps,from:prevGrounded,to:grounded,x:p.GetX(),y:p.GetY(),z:p.GetZ(),requestedY:vy,actualY:outVy,normalY:n.GetY()});
      if(recent.length>32)recent.shift();
    }
    qa.groundState=grounded?'grounded':onSteep?'steep':String(gs);
    qa.requested.x=vx;qa.requested.y=vy;qa.requested.z=vz;
    qa.actual.x=outVx;qa.actual.y=outVy;qa.actual.z=outVz;
    qa.normal.x=n.GetX();qa.normal.y=n.GetY();qa.normal.z=n.GetZ();
    qa.slopeDegrees=Math.acos(Math.max(-1,Math.min(1,qa.normal.y)))*180/Math.PI;
    qa.idle=idle;
    qa.dt=dt;qa.normalY=qa.normal.y;
    return {
      x: p.GetX(),
      y: p.GetY(),
      z: p.GetZ(),
      vx: outVx,
      vy: outVy,
      vz: outVz,
      grounded,
      onSteep,
      normalY: n.GetY()
    };
  }

  step(dt) {
    if (this.backend === 'jolt' && this.joltInterface) {
      this.joltInterface.Step(dt, 1);
    }
  }

  castRay(ox, oy, oz, dx, dy, dz, maxDist = 20, includeMoving = false) {
    this.qaRayCount=(this.qaRayCount||0)+1;
    if (this.backend === 'jolt' && this.physicsSystem) {
      const Jolt = this.jolt;
      const len = Math.hypot(dx, dy, dz) || 1;
      const ndx = (dx / len) * maxDist;
      const ndy = (dy / len) * maxDist;
      const ndz = (dz / len) * maxDist;

      const origin = new Jolt.RVec3(ox, oy, oz);
      const dir = new Jolt.Vec3(ndx, ndy, ndz);
      const ray = new Jolt.RRayCast(origin, dir);
      this.rayCollector.Reset();
      this.physicsSystem.GetNarrowPhaseQuery().CastRay(
        ray,
        this.rayCastSettings,
        this.rayCollector,
        this.rayBpFilter,
        includeMoving ? this.objFilter : this.rayObjFilter,
        this.bodyFilter,
        this.shapeFilter
      );
      const hadHit = this.rayCollector.HadHit();
      const frac = hadHit ? this.rayCollector.mHit.mFraction : 1;
      if(this.qaCaptureRays){const rows=this.qaRays||(this.qaRays=[]);rows.push({from:[ox,oy,oz],to:[ox+ndx*frac,oy+ndy*frac,oz+ndz*frac],hit:hadHit,at:performance.now()});if(rows.length>96)rows.shift();}
      Jolt.destroy(ray);
      Jolt.destroy(dir);
      Jolt.destroy(origin);

      if (hadHit) {
        return {
          hit: true,
          ...(includeMoving?{bodyIndex:this.rayCollector.mHit.mBodyID.GetIndexAndSequenceNumber()}:{}),
          fraction: frac,
          distance: frac * maxDist,
          x: ox + ndx * frac,
          y: oy + ndy * frac,
          z: oz + ndz * frac
        };
      }
      return { hit: false, fraction: 1, distance: maxDist };
    }

    // Fallback analytic ray vs static boxes & terrain heightfield
    const len = Math.hypot(dx, dy, dz) || 1;
    const ux = dx / len, uy = dy / len, uz = dz / len;
    let bestT = maxDist;
    let hit = false;

    for (const b of this.staticBoxes) {
      if (!b.active) continue;
      const t = intersectRayAABB(ox, oy, oz, ux, uy, uz, b, bestT);
      if (t !== null && t < bestT) {
        bestT = t;
        hit = true;
      }
    }

    if (this.heightSampler) {
      const step = 0.35;
      for (let t = step; t < bestT; t += step) {
        const px = ox + ux * t;
        const py = oy + uy * t;
        const pz = oz + uz * t;
        const gh = this.heightSampler(px, pz);
        if (py <= gh + 0.05) {
          bestT = t;
          hit = true;
          break;
        }
      }
    }

    return {
      hit,
      fraction: bestT / maxDist,
      distance: bestT,
      x: ox + ux * bestT,
      y: oy + uy * bestT,
      z: oz + uz * bestT
    };
  }

  // Fallback capsule ground/wall resolution used ONLY when Jolt WASM fails to boot
  resolveFallbackCapsule(pos, vel, dt, height) {
    const r = CONFIG.player.radius;

    // Horizontal move
    let nx = pos.x + vel.x * dt;
    let nz = pos.z + vel.z * dt;
    let ny = pos.y + vel.y * dt;

    // World bounds (valley canyon walls)
    nx = Math.max(-46, Math.min(46, nx));
    nz = Math.max(-132, Math.min(24, nz));

    // Resolve static boxes horizontally (skip thin steps below stepHeight)
    for (const b of this.staticBoxes) {
      if (!b.active) continue;
      if (pos.y + height <= b.minY + 0.05 || pos.y >= b.maxY - CONFIG.player.stepHeight) continue;
      const closestX = Math.max(b.minX, Math.min(nx, b.maxX));
      const closestZ = Math.max(b.minZ, Math.min(nz, b.maxZ));
      const dx = nx - closestX;
      const dz = nz - closestZ;
      const dSq = dx * dx + dz * dz;
      if (dSq < r * r) {
        const d = Math.sqrt(dSq);
        if (d > 0.0001) {
          const push = r - d;
          nx += (dx / d) * push;
          nz += (dz / d) * push;
        } else {
          // Inside box edge fallback: push out smallest axis
          const dl = Math.abs(nx - b.minX);
          const dr = Math.abs(b.maxX - nx);
          const db = Math.abs(nz - b.minZ);
          const df = Math.abs(b.maxZ - nz);
          const m = Math.min(dl, dr, db, df);
          if (m === dl) nx = b.minX - r;
          else if (m === dr) nx = b.maxX + r;
          else if (m === db) nz = b.minZ - r;
          else nz = b.maxZ + r;
        }
      }
    }

    // Ground height check: terrain + active static boxes
    let groundY = this.heightSampler ? this.heightSampler(nx, nz) : 0;
    for (const b of this.staticBoxes) {
      if (!b.active) continue;
      if (nx + r * 0.72 > b.minX && nx - r * 0.72 < b.maxX && nz + r * 0.72 > b.minZ && nz - r * 0.72 < b.maxZ) {
        if (pos.y >= b.maxY - CONFIG.player.stepHeight - 0.15 && b.maxY > groundY) {
          groundY = b.maxY;
        }
      }
    }

    // Ceiling check
    for (const b of this.staticBoxes) {
      if (!b.active) continue;
      if (nx + r * 0.6 > b.minX && nx - r * 0.6 < b.maxX && nz + r * 0.6 > b.minZ && nz - r * 0.6 < b.maxZ) {
        if (pos.y + height <= b.minY + 0.18 && ny + height > b.minY) {
          ny = b.minY - height;
          if (vel.y > 0) vel.y = 0;
        }
      }
    }

    let grounded = false;
    if (ny <= groundY + 0.04 && vel.y <= 0.15) {
      ny = groundY;
      vel.y = 0;
      grounded = true;
    }

    return {
      x: nx,
      y: ny,
      z: nz,
      vx: vel.x,
      vy: vel.y,
      vz: vel.z,
      grounded,
      onSteep: false,
      normalY: 1
    };
  }

  dispose() {
    if (this.backend === 'jolt' && this.jolt) {
      try {
        this.npcWorld?.dispose();
        this.sweeps?.dispose();
        if (this.character) this.jolt.destroy(this.character);
        if (this._charCapsuleStanding) this._charCapsuleStanding.Release();
        if (this._charCapsuleCrouching) this._charCapsuleCrouching.Release();
        if (this.extendedUpdateSettings) this.jolt.destroy(this.extendedUpdateSettings);
        if (this.bpFilter) this.jolt.destroy(this.bpFilter);
        if (this.objFilter) this.jolt.destroy(this.objFilter);
        if (this.bodyFilter) this.jolt.destroy(this.bodyFilter);
        if (this.shapeFilter) this.jolt.destroy(this.shapeFilter);
        if (this.rayCastSettings) this.jolt.destroy(this.rayCastSettings);
        if (this.rayCollector) this.jolt.destroy(this.rayCollector);
        if (this.rayBpFilter) this.jolt.destroy(this.rayBpFilter);
        if (this.rayObjFilter) this.jolt.destroy(this.rayObjFilter);
        for(const box of this.staticBoxes)if(box.bodyId)this.jolt.destroy(box.bodyId);
        if (this.joltInterface) this.jolt.destroy(this.joltInterface);
      } catch (e) {
        console.warn('[Physics] Dispose warning:', e);
      }
    }
    this.backend = 'disposed';
  }
}

function intersectRayAABB(ox, oy, oz, ux, uy, uz, b, maxT) {
  let tmin = -Infinity;
  let tmax = maxT;

  const invX = Math.abs(ux) > 1e-6 ? 1 / ux : 1e9;
  const tx1 = (b.minX - ox) * invX;
  const tx2 = (b.maxX - ox) * invX;
  tmin = Math.max(tmin, Math.min(tx1, tx2));
  tmax = Math.min(tmax, Math.max(tx1, tx2));

  const invY = Math.abs(uy) > 1e-6 ? 1 / uy : 1e9;
  const ty1 = (b.minY - oy) * invY;
  const ty2 = (b.maxY - oy) * invY;
  tmin = Math.max(tmin, Math.min(ty1, ty2));
  tmax = Math.min(tmax, Math.max(ty1, ty2));

  const invZ = Math.abs(uz) > 1e-6 ? 1 / uz : 1e9;
  const tz1 = (b.minZ - oz) * invZ;
  const tz2 = (b.maxZ - oz) * invZ;
  tmin = Math.max(tmin, Math.min(tz1, tz2));
  tmax = Math.min(tmax, Math.max(tz1, tz2));

  if (tmax >= Math.max(0.05, tmin)) return Math.max(0.05, tmin);
  return null;
}
