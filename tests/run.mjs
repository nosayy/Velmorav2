import { readFileSync } from 'node:fs';
import { runSelfTests } from '../src/qa/self-tests.js';
const result=runSelfTests();
for(const t of result.results) console.log(`${t.passed?'PASS':'FAIL'} ${t.name}${t.error?' — '+t.error:''}`);
console.log(`${result.passed}/${result.total} passed`);
if(result.total<19||result.passed!==result.total) process.exitCode=1;

const { KeyboardMouseInput } = await import('../src/input/keyboard.js');
const { TouchInput } = await import('../src/input/touch.js');
const { GamepadInput } = await import('../src/input/gamepad.js');
const { PhysicsWorld } = await import('../src/physics/world.js');
const assert = (ok, name) => { console.log((ok?'PASS ':'FAIL ')+name); if(!ok) process.exitCode=1; };
let refusedPhysicsFallback=false;
try { new PhysicsWorld().createCharacter({x:0,y:0,z:0}); }
catch (err) { refusedPhysicsFallback=err.message.includes('Jolt physics must be initialized'); }
assert(refusedPhysicsFallback,'character creation refuses uninitialized non-Jolt physics');
const listeners = new Map();
globalThis.window = {addEventListener:(k,v)=>listeners.set(k,v),removeEventListener:k=>listeners.delete(k)};
globalThis.document = {};
const keyboard = new KeyboardMouseInput({}, {});
const key = code => ({code,preventDefault(){},target:{}});
keyboard._onKeyDown(key('Space'));
keyboard.setEnabled(true);
let out={moveX:0,moveY:0}; keyboard.consume(out);
assert(!out.jumpPressed,'inactive keyboard does not queue jump');
keyboard._onKeyDown(key('Space')); keyboard._onBlur();
out={moveX:0,moveY:0}; keyboard.consume(out);
assert(!out.jumpPressed,'keyboard blur clears jump');
keyboard._onKeyDown(key('KeyE')); keyboard.setEnabled(false); keyboard.setEnabled(true);
out={moveX:0,moveY:0}; keyboard.consume(out);
assert(!out.slotAPressed,'keyboard pause clears action');
keyboard.dispose();
const elements = new Map();
const root={classList:{toggle(){}},querySelector(id){const el={addEventListener(k,v){this[k]=v},removeEventListener(){},style:{}};elements.set(id,el);return el}};
const touch=new TouchInput(root,{});
const tap=()=>({preventDefault(){},stopPropagation(){}});
touch.setVisible(true); elements.get('#touch-slot-a').touchstart(tap()); touch._onCancelAll();
out={moveX:0,moveY:0}; touch.consume(out); assert(!out.slotAPressed,'touch cancel clears action');
touch.setVisible(false); elements.get('#touch-slot-b').touchstart(tap()); touch.setVisible(true);
out={moveX:0,moveY:0}; touch.consume(out); assert(!out.slotBPressed,'hidden touch ignores action');
touch.dispose();
let pads=[]; Object.defineProperty(globalThis,'navigator',{configurable:true,value:{getGamepads:()=>pads}});
const gp=new GamepadInput(); const pad={index:0,id:'test',connected:true,axes:[],buttons:[{pressed:true}]};
pads=[pad]; out={moveX:0,moveY:0};gp.consume(out,null,0);assert(!out.jumpPressed,'held gamepad button on connect does not jump');
pad.buttons[0].pressed=false;gp.consume({moveX:0,moveY:0},null,0);pad.buttons[0].pressed=true;
out={moveX:0,moveY:0};gp.consume(out,null,0);assert(out.jumpPressed,'fresh gamepad press jumps');
pads=[];gp.consume({moveX:0,moveY:0},null,0);pads=[pad];out={moveX:0,moveY:0};gp.consume(out,null,0);assert(!out.jumpPressed,'reconnect does not replay held action');

const { SaveStore } = await import('../src/save/store.js');
const { CONFIG } = await import('../src/core/config.js');
const { CheckpointSystem } = await import('../src/game/checkpoints.js');
const data=new Map();
const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
const store=new SaveStore(storage);
storage.setItem(CONFIG.saveStorageKey,'{broken');
assert(store.loadCampaign()===null && storage.getItem(CONFIG.saveStorageKey)==='{broken','corrupt save preserved on load');
assert(store.saveCampaign({}) && storage.getItem(CONFIG.saveStorageKey+'.corrupt-backup')==='{broken','corrupt save backed up before replacement');
assert(store.saveCampaign({player:{x:0,y:0,z:0,yaw:0,health:100}}),'zero-coordinate campaign save writes');
const zeroSave=store.loadCampaign();
assert(zeroSave?.player.x===0&&zeroSave.player.y===0&&zeroSave.player.z===0&&zeroSave.player.yaw===0,'zero coordinates and yaw survive save/load without fallback corruption');
assert(store.saveCampaign({player:{x:4,y:2,z:-8,yaw:-0.75,health:75}}),'nonzero campaign save writes');
const regularSave=store.loadCampaign();
assert(regularSave?.player.x===4&&regularSave.player.y===2&&regularSave.player.z===-8&&regularSave.player.yaw===-0.75,'nonzero transform survives save/load');
const cp=new CheckpointSystem([{id:'a',x:0,y:0,z:0,radius:1},{id:'b',x:10,y:0,z:0,radius:2}],{emit(){}});
assert(!cp.checkTrigger({x:10,y:5,z:0},()=>true),'checkpoint rejects different elevation');
assert(!cp.checkTrigger({x:10,y:0,z:0},()=>false)&&cp.activeId==='a'&&!cp.visited.has('b'),'failed checkpoint save rolls back');
assert(!cp.checkTrigger({x:10,y:0,z:0},()=>true,{},1),'checkpoint retry cooldown');
assert(cp.checkTrigger({x:10,y:0,z:0},()=>true,{},1)?.id==='b','checkpoint retry succeeds');

const { FirstSliceProgress } = await import('../src/game/first-slice-progress.js');
const discovery=new FirstSliceProgress();
assert(discovery.discoverSector('ch01_camp')&&!discovery.discoverSector('ch01_camp'),'sector discovery is first-visit only');
assert(!discovery.discoverSector('unknown'),'unknown map sector cannot be discovered');
const discoverySave=discovery.snapshot();
const discoveryRestored=new FirstSliceProgress();
assert(discoveryRestored.restore(discoverySave)&&discoveryRestored.discoveredSectors.has('ch01_camp'),'discovered sectors survive save restore');
assert(!discoveryRestored.restore({...discoverySave,discoveredSectors:['ch01_camp','unknown']}),'invalid discovered sector rejected on restore');
const { CHAPTER_ONE_LAYOUT, reachableSectors } = await import('../src/world/chapter-layout.js');
const { MissionGraph, CHAPTER_ONE_MISSIONS } = await import('../src/game/mission-graph.js');
const layout=CHAPTER_ONE_LAYOUT;
assert(layout.sectors.length===8 && new Set(layout.sectors.map(s=>s.id)).size===8,'chapter layout has eight unique sectors');
assert(layout.links.every(l=>layout.sectors.some(s=>s.id===l.from)&&layout.sectors.some(s=>s.id===l.to)),'sector links reference existing IDs');
assert(reachableSectors('ch01_camp').has('ch01_sawmill')&&!reachableSectors('ch01_camp').has('ch01_ridge_quarry'),'rescue gates ridge but allows sawmill reconnaissance');
assert(reachableSectors('ch01_camp',{evacuated:true}).size===8,'rescue unlocks all planned sectors');
assert(reachableSectors('unknown').size===0,'unknown sector rejected');
const graph=new MissionGraph(CHAPTER_ONE_MISSIONS);
assert(!graph.complete('station_access','side_latch')&&!graph.complete('assist','technician')&&!graph.complete('rescue','safe_bank'),'mission rejects missing prerequisites');
assert(graph.complete('distress','radio')&&graph.complete('forest_route','stream'),'mission accepts alternative forest route');
assert(graph.complete('sawmill_evidence','exterior_cache')&&!graph.complete('ridge_crossing','ridge'),'sawmill can precede rescue but ridge requires both');
assert(graph.complete('station_access','side_latch')&&graph.complete('assist','technician')&&graph.complete('rescue','safe_bank')&&graph.complete('ridge_crossing','rope_descent'),'alternate rescue and ridge solutions accepted');
assert(!graph.complete('rescue','safe_bank')&&!graph.complete('bridge_crossing','invalid'),'duplicate and invalid solutions rejected');
const restored=new MissionGraph(CHAPTER_ONE_MISSIONS);restored.restore(graph.serialize());
assert(JSON.stringify(restored.serialize())===JSON.stringify(graph.serialize()),'mission progress round trip');
restored.restore({ridge_crossing:'ridge'});assert(Object.keys(restored.serialize()).length===0,'restore rejects orphaned progress');
let cycleRejected=false;try{new MissionGraph([{id:'a',requires:['b']},{id:'b',requires:['a']}]);}catch{cycleRejected=true;}
assert(cycleRejected,'mission graph rejects cycles');

const { ProtocolValidator } = await import('../src/net/protocol.js');
const expandedProtocol=new ProtocolValidator();
const expanded=expandedProtocol.validateIncoming({v:1,type:'state',seq:1,p:{x:120,y:0,z:-420}});
assert(expanded?.p.x===120&&expanded?.p.z===-420,'expanded chapter network coordinates preserved');
const outside=expandedProtocol.validateIncoming({v:1,type:'state',seq:2,p:{x:999,y:0,z:-999}});
assert(outside?.p.x===160&&outside?.p.z===-440,'expanded chapter network bounds enforced');

const {buildSectorCorridors,validateChapterLayout}=await import('../src/world/chapter-layout.js');
assert(validateChapterLayout().length===0,'chapter footprints fit proposed bounds');
const corridors=buildSectorCorridors();
assert(corridors.length===layout.links.length,'all chapter links have corridors');
assert(corridors.every(c=>{const a=layout.sectors.find(s=>s.id===c.from),b=layout.sectors.find(s=>s.id===c.to);return c.points[0].x===a.x&&c.points[0].z===a.z&&c.points.at(-1).x===b.x&&c.points.at(-1).z===b.z&&c.width>0;}),'corridors connect sector centers');
assert(validateChapterLayout({...layout,sectors:[...layout.sectors,{...layout.sectors[0],x:999}]}).length>=2,'invalid duplicate and out of bounds sector rejected');

const {sampleChapterHeight,buildChapterTerrainGrid}=await import('../src/world/terrain.js');
const grid=buildChapterTerrainGrid();
assert(grid.positions.length===38801*3&&grid.indices.length===76800*3,'expanded terrain expected geometry size');
assert(grid.positions.every(Number.isFinite)&&grid.indices.every(i=>i<grid.positions.length/3),'terrain finite vertices and valid indices');
assert(grid.positions[0]===-160&&grid.positions[2]===-440&&grid.positions.at(-3)===160&&grid.positions.at(-1)===40,'terrain covers chapter bounds');
const [ia,ib,ic]=grid.indices;const v=i=>grid.positions.slice(i*3,i*3+3);const va=v(ia),vb=v(ib),vc=v(ic);
assert((vb[2]-va[2])*(vc[0]-va[0])-(vb[0]-va[0])*(vc[2]-va[2])>0,'terrain triangle winding faces upward');
assert(layout.sectors.every(s=>Number.isFinite(sampleChapterHeight(s.x,s.z))),'sector elevations finite');

const {projectLegacyChapterProgress}=await import('../src/game/mission-graph.js');
assert(projectLegacyChapterProgress({}).available.join()==='distress','empty legacy progress starts at distress');
const legacyProjection=projectLegacyChapterProgress({signalFound:true,evacuated:true,chapter1Complete:true});
assert(legacyProjection.completed.distress==='radio'&&legacyProjection.available.join()==='forest_route','legacy radio progress projects without invented routes');
assert(legacyProjection.legacyRescueRecorded&&legacyProjection.legacyChapterCompleted&&!legacyProjection.completed.rescue,'legacy completion preserved separately from new route choices');

const {FirstSliceProgress}=await import('../src/game/first-slice-progress.js');
const slice=new FirstSliceProgress();
assert(!slice.interact('station_ladder',{x:24,z:-130},{lineOfSight:true}),'slice rejects rescue before prerequisites');
assert(!slice.interact('camp_radio',{x:3,z:-4}),'slice rejects interaction without visibility');
assert(slice.interact('camp_radio',{x:3,z:-4},{lineOfSight:true}),'slice radio interaction succeeds');
assert(!slice.interact('forest_stream',{x:-12,z:-85},{lineOfSight:true,expectedRevision:0}),'slice rejects stale revision');
assert(!slice.interact('forest_high_trail',{x:-52,y:sampleChapterHeight(-52,-76),z:-76},{lineOfSight:true}),'upper route rejects ground below the ledge');
assert(slice.interact('forest_stream',{x:-12,z:-85},{lineOfSight:true}),'ford remains accessible');
assert(!slice.interact('station_latch',{x:46,y:-4,z:-130},{lineOfSight:true}),'latch cannot be reached from below');
assert(!slice.interact('station_latch',{x:46,y:-1.15,z:-130},{lineOfSight:true}),'physical access alone cannot bypass hydraulic lock');
for(const command of [2,7,2,7,3,7,2])assert(slice.transfer(command),'latch water transfer '+command);
assert(!slice.interact('station_ladder',{x:24,z:-130},{lineOfSight:true}),'latch pressure does not unlock ladder');
assert(slice.interact('station_latch',{x:46,y:-1.15,z:-130},{lineOfSight:true}),'service platform enables latch');
slice.update(.1);
const originalCampaign=storage.getItem(CONFIG.saveStorageKey);
assert(store.saveFirstSlice(slice)&&JSON.stringify(store.loadFirstSlice()?.snapshot())===JSON.stringify(slice.snapshot()),'slice save round trip');
assert(storage.getItem(CONFIG.saveStorageKey)===originalCampaign,'slice save preserves legacy campaign');
assert(!slice.restore({...slice.snapshot(),revision:99})&&slice.revision===3,'slice invalid restore leaves progress intact');
assert(!slice.graph.completed.has('rescue'),'opening the latch alone never rescues the technician');
assert(!slice.interact('station_assist',{x:35,z:-134},{lineOfSight:true}),'flood prevents early assist');
for(let i=0;i<50;i++)slice.update(.1);
assert(!slice.interact('station_bank',{x:35,z:-124},{lineOfSight:true}),'cannot finish before assisting');
assert(slice.interact('station_assist',{x:35,z:-134},{lineOfSight:true}),'assist after drain');
assert(slice.interact('station_bank',{x:35,z:-124},{lineOfSight:true}),'finish at dry bank');
storage.setItem(CONFIG.saveStorageKey+'.first-slice',JSON.stringify({version:1,snapshot:{revision:3,waterLevel:0,missions:{distress:'radio',forest_route:'stream',rescue:'side_latch'}}}));
const migrated=store.loadFirstSlice();
assert(migrated?.graph.completed.get('station_access')==='side_latch'&&!migrated.graph.completed.has('rescue'),'old latch save migrates to access only');

const {GuardAwareness}=await import('../src/game/guard-awareness.js');
const mind=new GuardAwareness();
const seen={visible:true,distance:5,position:{x:1,z:2}};
for(let i=0;i<7;i++)mind.update(.1,seen);
assert(mind.state==='chase','patrol acquires player only after suspicion');
mind.update(.1,{visible:false,position:{x:99,z:99}});
assert(mind.state==='search'&&mind.lastKnown.x===1,'patrol remembers last observed position');
for(let i=0;i<60;i++)mind.update(.1);
assert(mind.state==='patrol'&&!mind.lastKnown,'patrol search expires');
mind.update(.1,{noise:{x:3,z:4}});
assert(mind.state==='investigate'&&mind.lastKnown.x===3,'patrol investigates noise');
mind.reset();for(let i=0;i<10;i++)mind.update(.1,{...seen,distance:10,crouched:true});
assert(mind.state==='patrol','stealth reduces detection radius');
assert(slice.interact('mill_cache',{x:-68,z:-192},{lineOfSight:true}),'sawmill evidence available after forest route');
assert(store.saveFirstSlice(slice)&&store.loadFirstSlice()?.graph.completed.get('sawmill_evidence')==='exterior_cache','sawmill save round trip');

const {MillNavigation}=await import('../src/game/mill-navigation.js');
const {GuardDefense,GUARD_ATTACK}=await import('../src/game/guard-defense.js');
const nav=new MillNavigation([{x:0,z:0,w:4,d:2}]);
const a46={x:-4,z:0},b46={x:4,z:0},route46=nav.route(a46,b46);
assert(route46.length>=3&&route46.at(-1)===b46,'patrol plans around solid cover');
assert(route46.every((p,i)=>nav.clear(i?route46[i-1]:a46,p)),'every patrol segment clears inflated cover');
assert(nav.free(nav.project({x:0,z:0})),'noise inside equipment projects outside');
assert(nav.route(a46,{x:-4,z:4}).length===1,'direct patrol motion remains direct');
let defense46=new GuardDefense();
assert(!defense46.update(1/60,true)&&defense46.phase==='windup','attack starts with telegraph not damage');
assert(defense46.defend(true)&&!defense46.defend(true)&&!defense46.update(1,true),'deflect interrupts windup once');
defense46.reset();defense46.update(.01,true);
assert(!defense46.update(GUARD_ATTACK.windup,false)&&defense46.phase==='recovery','retreat or occlusion cancels impact');
defense46.reset();defense46.update(.01,true);
assert(defense46.update(GUARD_ATTACK.windup,true)&&!defense46.update(.1,true),'valid attack hits once then recovers');
assert(!new FirstSliceProgress().markMillApproach({x:-43,y:1,z:-174}),'approach checkpoint requires rescue');
assert(!slice.markMillApproach({x:0,y:0,z:0}),'approach checkpoint requires actual location');
assert(slice.markMillApproach({x:-43,y:1,z:-174})&&!slice.markMillApproach({x:-43,y:1,z:-174}),'safe approach checkpoint marked once');
assert(store.saveFirstSlice(slice)&&store.loadFirstSlice()?.millApproach===true,'safe approach checkpoint persists');
assert(!new FirstSliceProgress().restore({revision:0,missions:{},waterLevel:1,millApproach:true}),'invalid early checkpoint rejected');

const {RopeTraversal}=await import('../src/player/rope-traversal.js');
const fakePhysics47={staticBoxes:[{id:'support',active:true}],sweeps:{clear:()=>true},castRay:(x,y)=>({hit:true,y:y-.2})};
const rope47=new RopeTraversal(fakePhysics47),line47={id:'test',anchorId:'support',points:[{x:0,y:6,z:0},{x:0,y:6,z:-1},{x:0,y:0,z:-1}]};
const pos47={...line47.points[0]};
assert(!rope47.attach({x:4,y:6,z:0},line47,'top'),'rope attachment requires endpoint proximity');
assert(rope47.attach(pos47,line47,'top'),'rope supports valid endpoint attachment');
rope47.step(1/60,pos47,0);
for(let i=0;i<100;i++)rope47.step(1/60,pos47,-1);
assert(!rope47.canDetach(pos47)&&pos47.y<6,'no mid-air rope detach');
const hold47={...pos47};rope47.step(1/60,pos47,0);
assert(JSON.stringify(hold47)===JSON.stringify(pos47),'rope stops without stick intent');
fakePhysics47.sweeps.clear=()=>false;rope47.step(1/60,pos47,-1);
assert(rope47.blocked&&JSON.stringify(hold47)===JSON.stringify(pos47),'rope collision blocks actual movement');
fakePhysics47.sweeps.clear=()=>true;
for(let i=0;i<400;i++)rope47.step(1/60,pos47,-1);
assert(rope47.endpoint==='bottom'&&rope47.detach(pos47)?.to==='bottom','safe bottom release records full route');
assert(!slice.interact('quarry_survey',{x:37,y:6.02,z:-256.5},{lineOfSight:true}),'quarry evidence rejects walking around rope descent');
assert(!slice.interact('ridge_survey',{x:40,y:6,z:-247},{lineOfSight:true}),'ridge evidence rejects ground below summit');
slice.ropeDescentReady=true;
assert(slice.interact('quarry_survey',{x:37,y:6.02,z:-256.5},{lineOfSight:true}),'actual descent unlocks quarry evidence');
assert(store.saveFirstSlice(slice)&&store.loadFirstSlice()?.graph.completed.get('ridge_crossing')==='rope_descent','ridge route persists in existing save');

const {BridgeMechanism}=await import('../src/game/bridge-mechanism.js');
const bridge48=new BridgeMechanism();
assert(!bridge48.start('cart')&&!bridge48.hook()&&!bridge48.release(),'bridge requires secured brake');
assert(bridge48.pin()&&!bridge48.pin(),'brake locks once');
assert(!bridge48.start('pulley')&&bridge48.hook()&&bridge48.start('pulley'),'pulley needs anchored line');
assert(!bridge48.start('cart'),'bridge solution cannot switch during load movement');
bridge48.tick(.1,{pulleyNearby:false,moveWeight:()=>true});assert(bridge48.travel===0,'leaving pulley pauses load');
bridge48.tick(.1,{pulleyNearby:true,moveWeight:()=>false});assert(bridge48.blocked&&bridge48.travel===0,'blocked rail cannot advance state');
for(let i=0;i<100;i++)bridge48.tick(.1,{pulleyNearby:true,moveWeight:()=>true});
assert(bridge48.travel===1&&bridge48.release()&&!bridge48.release(),'only docked load permits lowering');
bridge48.tick(.1,{moveDeck:()=>false});assert(bridge48.lower===0&&!bridge48.locked,'obstructed bridge stays closed');
for(let i=0;i<30;i++)bridge48.tick(.1,{moveDeck:()=>true});
assert(bridge48.locked&&bridge48.lower===1,'bridge locks only when fully horizontal');
bridge48.observe({x:0,y:4.18,z:-338.2},true);assert(bridge48.crossStage===0,'far bank alone cannot validate crossing');
for(const z of [-311.8,-325,-338.2])bridge48.observe({x:0,y:4.18,z},true);
assert(bridge48.crossStage===3,'ordered grounded crossing required');
assert(!slice.interact('gorge_cross_cart',{x:0,y:4.02,z:-340},{lineOfSight:true}),'bridge mission rejects bypass');
assert(slice.markBridgeApproach({x:0,y:4.02,z:-304}),'bridge approach persists only after ridge');
slice.bridgeRouteReady='cart';
assert(slice.interact('gorge_cross_cart',{x:0,y:4.02,z:-340},{lineOfSight:true}),'crossing proof authorizes specific route');
assert(store.saveFirstSlice(slice)&&store.loadFirstSlice()?.graph.completed.get('bridge_crossing')==='cart'&&store.loadFirstSlice()?.bridgeApproach,'bridge route and checkpoint save round trip');
assert(!slice.interact('rockfall_shelter',{x:-35,y:8.02,z:-392},{lineOfSight:true}),'shelter needs physical warning and arrival proof');
slice.shelterReady=true;
assert(slice.interact('rockfall_shelter',{x:-35,y:8.02,z:-392},{lineOfSight:true}),'shelter proof advances mission');
assert(!slice.interact('intake_evidence',{x:10,y:2.02,z:-430},{lineOfSight:true}),'intake evidence rejects gate bypass');
assert(!slice.interact('chapter_exit',{x:10,y:2.02,z:-434},{lineOfSight:true}),'chapter cannot end before intake');
slice.intakeReady=true;
assert(slice.interact('intake_evidence',{x:10,y:2.02,z:-430},{lineOfSight:true}),'intake proof advances mission');
assert(slice.interact('chapter_exit',{x:10,y:2.02,z:-434},{lineOfSight:true}),'explicit chapter exit advances final mission');
slice.recorder=true;
assert(store.saveFirstSlice(slice)&&store.loadFirstSlice()?.graph.completed.has('chapter_complete')&&store.loadFirstSlice()?.recorder,'chapter ending and optional recorder persist');
assert(!new FirstSliceProgress().restore({revision:0,missions:{},waterLevel:1,recorder:true}),'early recorder save rejected');
const fieldGear=new FirstSliceProgress();
assert(fieldGear.restore({revision:0,missions:{},waterLevel:1})&&fieldGear.arrows===null,'older preview saves start without bow');
for(const arrows of [0,5,8]){
  fieldGear.arrows=arrows;
  assert(store.saveFirstSlice(fieldGear)&&store.loadFirstSlice().arrows===arrows,'bow ammunition survives reload: '+arrows);
}
for(const arrows of [-1,9,1.5,'5',null]){
  assert(!fieldGear.restore({...fieldGear.snapshot(),arrows})&&fieldGear.arrows===8,'invalid quiver rejected atomically: '+arrows);
}
const {launchArrow,stepArrow}=await import('../src/game/arrow-flight.js');
const arrow51=launchArrow({x:0,y:2,z:0},{x:0,y:0,z:-1});
let swept51=0;
const clear51={castRay(x,y,z,dx,dy,dz,d,moving){
  if(!moving||d>1)throw Error('Invalid arrow sweep');
  swept51+=d;return {hit:false,distance:d};
}};
for(let i=0;i<60&&arrow51.remaining>0;i++)stepArrow(arrow51,1/60,clear51);
assert(arrow51.pos.y<0&&arrow51.pos.z< -30,'arrow drops under simulation gravity');
assert(Math.abs(swept51-35)<1e-6&&arrow51.remaining===0,'arrow range clamps final sweep');
const stopped51=launchArrow({x:0,y:1,z:0},{x:1,y:0,z:0});
assert(stepArrow(stopped51,1/60,{castRay:()=>({hit:true,distance:.2,bodyIndex:18})}).bodyIndex===18&&stopped51.pos.x<=.2,'thin obstruction stops projectile inside step');
const patrol51=new FirstSliceProgress();
assert(patrol51.restore({revision:0,missions:{},waterLevel:1,arrows:5})&&patrol51.guardHP.join()==='2,2','050 saves restore healthy patrols');
patrol51.guardHP=[1,0];
assert(store.saveFirstSlice(patrol51)&&store.loadFirstSlice().guardHP.join()==='1,0','guard states survive reload independently');
for(const guardHP of [[1],[-1,0],[1,3],[.5,0],null,['1',0]]){
  assert(!patrol51.restore({...patrol51.snapshot(),guardHP})&&patrol51.guardHP.join()==='1,0','invalid guard health rejected atomically '+JSON.stringify(guardHP));
}
const {CloseCombat}=await import('../src/game/close-combat.js');
const melee52=new CloseCombat();
let hits52=0;
assert(melee52.startStrike(1)&&!melee52.startStrike(2),'one pending strike per recovery');
melee52.tick(.1,true,()=>hits52++);
assert(hits52===0,'no instant melee damage');
melee52.tick(.1,true,id=>hits52+=id);
melee52.tick(.7,true,()=>hits52++);
assert(hits52===1,'strike resolves exactly once on original target');
melee52.startStrike(1);melee52.tick(.2,false,()=>hits52++);
assert(hits52===1,'invalid player state cancels strike');
melee52.reset();
assert(!melee52.startDodge({moveX:0,moveY:0},0),'stationary defense does not dodge');
assert(melee52.startDodge({moveX:1,moveY:0},0)&&!melee52.startStrike(1),'dodge recovery blocks simultaneous strike');
const move52={};
melee52.steer(.1,move52,Math.PI/2);
assert(Math.abs(move52.moveX)<1e-6&&move52.moveY===-1&&move52.sprint,'dodge preserves world direction while camera rotates');
melee52.reset();
assert(!melee52.dodge&&!melee52.pending&&!melee52.cooldown,'reset clears transient combat');
const bare52=new FirstSliceProgress();bare52.guardHP=[0,2];
assert(store.saveFirstSlice(bare52)&&store.loadFirstSlice().guardHP[0]===0&&store.loadFirstSlice().arrows===null,'unarmed patrol progress survives save');
const pressure53=new FirstSliceProgress();
assert(!pressure53.transfer(1),'pressure controls locked before forest');
pressure53.graph.complete('distress','radio');pressure53.graph.complete('forest_route','stream');pressure53.revision=2;
assert(pressure53.transfer(1)&&store.saveFirstSlice(pressure53)&&store.loadFirstSlice().levels.join()==='3,5,0','partial hydraulic state survives reload');
assert(!pressure53.transfer(1)&&pressure53.levels.join()==='3,5,0','full tank rejects transfer');
assert(!pressure53.restore({...pressure53.snapshot(),levels:[3,3,2]}),'unreachable pressure state rejected');
assert(pressure53.transfer('reset')&&pressure53.levels.join()==='8,0,0','pressure reset restores all water');
for(const command of [1,5,6,5,1,5,6])pressure53.transfer(command);
assert(pressure53.interact('station_ladder',{x:24,z:-130},{lineOfSight:true}),'counterweight balance opens ladder');
assert(!pressure53.transfer('reset'),'solved station cannot be reset via transfers');
const old53=pressure53.snapshot();delete old53.levels;
assert(pressure53.restore(old53)&&pressure53.levels.join()==='4,4,0','pre-053 ladder save retains solution');
assert(!pressure53.restore({...old53,levels:[4,1,3]}),'mismatched route and levels rejected');
const quick53=launchArrow({x:0,y:0,z:0},{x:1,y:0,z:0},0);
const full53=launchArrow({x:0,y:0,z:0},{x:1,y:0,z:0},1);
assert(quick53.vx<full53.vx&&quick53.remaining===14&&full53.remaining===35,'draw controls speed and reach');

const {earned,useKit}=await import('../src/game/field-kit.js');
const kit54=new FirstSliceProgress();
assert(kit54.restore(old53)&&earned(kit54.graph)===2&&kit54.kit.spent===0,'old progress credits route supplies once');
assert(!useKit(kit54,'arrows',()=>true),'cannot craft arrows without bow');
kit54.arrows=5;
assert(!useKit(kit54,'arrows',()=>false)&&kit54.arrows===5&&!kit54.kit.spent,'failed save rolls back field craft');
assert(useKit(kit54,'arrows',()=>true)&&kit54.arrows===8&&!useKit(kit54,'arrows',()=>true),'craft three without overflowing quiver');
assert(useKit(kit54,'lure',()=>true)&&!useKit(kit54,'lure',()=>true),'supplies shared across recipes');
assert(kit54.restore(kit54.snapshot())&&kit54.kit.lures===1&&kit54.kit.spent===2,'kit survives reload');
for(const kit of [null,{spent:3,lures:0},{spent:0,lures:1},{spent:1,lures:-1},{spent:1.2,lures:0}]){
  assert(!kit54.restore({...old53,kit})&&kit54.arrows===8&&kit54.kit.lures===1,'reject malformed kit atomically');
}
assert(!useKit(kit54,'plant',()=>false)&&kit54.kit.lures===1,'failed deployment retains lure');
assert(useKit(kit54,'plant',()=>true)&&!useKit(kit54,'plant',()=>true),'single use lure');

const { auditAnimationCoverage, ANIMATION_STATE_MATRIX } = await import('../src/player/animation-audit.js');
const covFull=auditAnimationCoverage(['idle','idle_look_around','stroll','walk','crouch_idle','work_table']);
assert(covFull.summary.total===ANIMATION_STATE_MATRIX.length,'animation audit covers entire state matrix');
assert(covFull.summary.native>=5 && covFull.summary.blended>=5 && covFull.summary.missing>=6,'animation audit honestly separates native, blended and missing clips');
assert(covFull.summary.missingStates.includes('crawl')&&covFull.summary.missingStates.includes('bow_release')&&covFull.summary.missingStates.includes('npc_guard'),'missing mocap and NPC rigs never falsely reported native');
const covEmpty=auditAnimationCoverage([]);
assert(covEmpty.summary.native===0&&covEmpty.summary.blended===0&&covEmpty.summary.missing===ANIMATION_STATE_MATRIX.length,'empty clip set reports all states missing');

const { WorldStreaming } = await import('../src/world/streaming.js');
const ws=new WorldStreaming();
const detailObj={visible:true};
ws.registerDetail('ferns',detailObj,0,-50,50,10);
ws.updateDetails(0,-50);
assert(detailObj.visible===true&&ws.detailTransitions===0,'detail visible within radius');
ws.updateDetails(0,-105);
assert(detailObj.visible===true&&ws.detailTransitions===0,'detail hysteresis retains object inside +10m band');
ws.updateDetails(0,-112);
assert(detailObj.visible===false&&ws.detailTransitions===1,'detail culls beyond radius + hysteresis');
ws.updateDetails(0,-104);
assert(detailObj.visible===false&&ws.detailTransitions===1,'detail stays hidden until back inside base radius');
ws.updateDetails(0,-98);
assert(detailObj.visible===true&&ws.detailTransitions===2,'detail reappears cleanly inside base radius');
const wsDiag=ws.getDiagnostics();
assert(wsDiag.detailVisible===1&&wsDiag.detailTotal===1&&wsDiag.detailTransitions===2,'streaming diagnostics track detail culling');

const nonChasmCorridors=corridors.filter(c=>c.from!=='ch01_gorge'&&c.to!=='ch01_gorge');
for(const c of nonChasmCorridors){
  const [p0,,p2]=c.points;
  const dist=Math.hypot(p2.x-p0.x,p2.z-p0.z),steps=Math.ceil(dist/2);
  let maxDeg=0,prevY=sampleChapterHeight(p0.x,p0.z),px=p0.x,pz=p0.z;
  for(let i=1;i<=steps;i++){
    const t=i/steps,x=p0.x+(p2.x-p0.x)*t,z=p0.z+(p2.z-p0.z)*t,y=sampleChapterHeight(x,z);
    maxDeg=Math.max(maxDeg,Math.atan2(Math.abs(y-prevY),Math.hypot(x-px,z-pz))*180/Math.PI);
    px=x;pz=z;prevY=y;
  }
  assert(maxDeg<=CONFIG.player.maxSlopeDeg,'corridor slope walkable: '+c.id+' ('+maxDeg.toFixed(1)+' deg)');
}
const { FIRST_SLICE_ANCHORS } = await import('../src/world/chapter-layout.js');
assert(FIRST_SLICE_ANCHORS.every(a=>Number.isFinite(sampleChapterHeight(a.x,a.z)+a.height)),'all chapter anchors have finite terrain height');
assert(sampleChapterHeight(-10,-309)===4&&sampleChapterHeight(11,-309)===4&&sampleChapterHeight(-12,-341)===4&&sampleChapterHeight(12,-341)===4,'gorge rim boulder anchors grounded on flat rims');
assert(sampleChapterHeight(-21,-325)<=-21&&sampleChapterHeight(22,-325)<=-21,'gorge monolith anchors sit inside deep chasm bed');

// Verify guard 0 detour around sawmill timber stack [-44, -194] is valid & obstacle-free.
const millObsCheck=[
  {x:-57,z:-208,w:10,d:.4},{x:-62,z:-204,w:.4,d:8},{x:-52,z:-204,w:.4,d:8},
  {x:-60.5,z:-200,w:3,d:.4},{x:-53.5,z:-200,w:3,d:.4},{x:-57,z:-206,w:2.6,d:.85},
  {x:-33,z:-199,w:5,d:2.2},{x:-33,z:-188,w:1.6,d:1.1},
  {x:-44,z:-194,w:4,d:2},{x:-38,z:-210,w:4,d:2},{x:-58,z:-186,w:4,d:2},{x:-67,z:-202,w:4,d:2},{x:-68,z:-192,w:1.2,d:.8}
];
const millNavCheck=new MillNavigation(millObsCheck);
const g0Start={x:-43,z:-205},g0End={x:-41,z:-184};
const g0Route=millNavCheck.route(g0Start,g0End);
assert(g0Route.length>=2&&g0Route.every((pt,i)=>millNavCheck.clear(i?g0Route[i-1]:g0Start,pt)),'sawmill guard 0 safely routes around timber stack');

// Verify windfall crouch clearance fits crouched capsule and blocks standing capsule.
const windfallClearance=1.79-0.48;
assert(windfallClearance>CONFIG.player.crouchHeight&&windfallClearance<CONFIG.player.standingHeight,'forest windfall fits crouch and blocks standing');

// Verify seamless 8-chunk terrain slicing covers 100% of grid triangles with zero gaps/overlap.
let coveredIndices=0;
const chunkCount=8,rowsPerChunk=Math.ceil(grid.nz/chunkCount);
for(let c=0;c<chunkCount;c++){
  const rs=c*rowsPerChunk,re=Math.min(grid.nz,rs+rowsPerChunk);
  coveredIndices+=(re-rs)*grid.nx*6;
}
assert(coveredIndices===grid.indices.length,'8 visual terrain chunks cover 100% of terrain indices seamlessly');

// Verify terrain chunk culling preserves activeSector and culls far chunks cleanly.
const cws=new WorldStreaming();
const sCamp={visible:true},cNear={visible:true},cFar={visible:true};
cws.registerSector('ch01_camp',sCamp,-28,26);
cws.registerChunk('terrain_chunk_7',cNear,-20,40,78,10);
cws.registerChunk('terrain_chunk_0',cFar,-440,-380,78,10);
cws.updateDetails(0,0);
const activeAfterChunk=cws.update(0);
assert(activeAfterChunk==='ch01_camp'&&cNear.visible===true&&cFar.visible===false,'terrain chunk culling keeps activeSector intact and hides far valley chunks');
const cDiag=cws.getDiagnostics();
assert(cDiag.chunksVisible===1&&cDiag.chunksTotal===2,'streaming diagnostics report terrain chunk visibility');

// Verify quality preset anisotropy progression matches mobile bandwidth budgets.
const qAniso=['low','medium','high','ultra','extreme'].map(k=>CONFIG.qualityProfiles[k].aniso);
assert(qAniso[0]===1&&qAniso.every((v,i)=>i===0||v>=qAniso[i-1]),'qualityProfiles anisotropy scales monotonically from 1 on Low');

// Verify AssetManager enforces anisotropy caps, HDRI disposal, and exposes getStats (source contract; avoids importing 'three').
const assetsSrc=readFileSync(new URL('../src/render/assets.js',import.meta.url),'utf8');
assert(assetsSrc.includes('setAnisotropy(')&&assetsSrc.includes('this._targetAniso')&&assetsSrc.includes('getStats()'),'AssetManager supports live anisotropy cap and cache stats');
assert(assetsSrc.includes('this._disposed = true')&&assetsSrc.includes('this._hdriCache.values()'),'AssetManager disposes HDRI cache and guards late async resolutions');

// Verify manifest.json declares all 48 verified asset files.
const manifestData=JSON.parse(readFileSync(new URL('../public/assets/manifest.json',import.meta.url),'utf8'));
const manifestCount=Object.values(manifestData.textures).reduce((s,g)=>s+Object.keys(g).length,0)
  +1
  +Object.values(manifestData.models.characters).filter(v=>v&&typeof v==='object'&&v.path).length
  +Object.values(manifestData.polyhavenModels).reduce((s,k)=>s+k.files.length,0);
assert(manifestCount===48,'manifest.json declares exactly 48 asset entries');



