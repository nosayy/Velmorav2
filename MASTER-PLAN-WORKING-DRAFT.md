# VELMORA V2 — Master Game Plan (Working Draft)

> **Document state:** WORKING DRAFT — NOT FINAL, NOT YET OWNER-APPROVED IN FULL.  
> **Branch:** `docs/open-world-architecture`  
> **Purpose:** consolidate the current project direction and reliable repository facts into one reviewable specification. This draft is not yet the final handoff document for GPT-6.3.  
> **Status vocabulary:** APPROVED = owner-confirmed direction; PROPOSED = design candidate awaiting approval; EXISTING = found in repository; IMPLEMENTED = code/assets exist; VERIFIED = supported by a recorded test.

---

## 1. Product identity

### 1.1 Approved direction
- **Title:** VELMORA V2.
- **Genre:** story-driven third-person 3D open-world action RPG.
- **Primary target:** Android, landscape orientation.
- **Modes:** solo and online co-op for two players.
- **Playable protagonists:** Mara Voss and Adam Kováč.
- **Core pillars:** exploration, action combat, traversal, RPG progression, environmental puzzles, quests and a coherent story.
- The intended game is not an MMO and is not a puzzle-only catacomb game.
- The existing catacomb/temple experience is a preserved opening/prototype and reusable technical foundation, not the full intended game.

### 1.2 Design principles
1. The world must reward curiosity with meaningful discoveries, stories, resources, routes or encounters.
2. Combat, traversal, puzzles and quests should complement each other; no single activity should carry the whole game.
3. Both protagonists must remain viable. Character differences should create distinct play styles, not make one character unable to complete ordinary content.
4. Mobile controls, readability and performance are first-class requirements, not a late porting task.
5. CO-OP must not compromise solo play or corrupt either player's progression.
6. Existing working systems are preserved unless an audit and measured evidence justify change.
7. Do not expand world size faster than content quality, streaming, performance and save systems can support.

## 2. Current repository baseline

### 2.1 Existing technical foundation
The repository currently contains:
- Three.js 0.170.0 rendering and ES-module browser runtime.
- Jolt Physics 0.29 WASM integration.
- Active temple/catacomb scene and opening route: waterfall shore, ford, Eclipse Gate, water-wave hazards, Owl Eye and Hall of Rays.
- Mara and Adam character models, rigs, animation assets and Blender production tools.
- Player movement, jump, crouch, camera, physics and mobile touch input.
- Menu, five graphics profiles and existing local save/settings behaviour.
- Isolated combat rules, a separate Combat Lab, combat touch adapter and enemy prototype material.

### 2.2 Critical implementation boundaries
- The active temple runtime is not yet the target open-world runtime.
- Combat rules tests do not prove a rendered, integrated, playable combat system.
- Combat Lab is optional. It is not a mandatory development gate; features may be developed and integrated directly into the main game.
- The combat touch adapter is currently documented as isolated/not connected to the active temple runtime.
- Cryptbound Sentinel is a prototype specification/state machine, not a fully integrated enemy.
- Older network modules and co-op notes do not prove functional two-device co-op.
- Existing browser/CI checks do not prove production Android packaging, sustained performance or network reliability.
- Existing save keys and checkpoint behaviour must be migrated safely; do not replace them casually.

### 2.3 Preserve before refactoring
Keep the existing character rigs and assets, Jolt integration, movement, camera, touch input, temple puzzle sequence, save compatibility and Blender workflow unless a specific defect is demonstrated. Before moving or deleting code, inspect static and dynamic imports, tests, build scripts and runtime entry points.

## 3. Story and narrative

**Status: PROPOSED.** The following narrative direction is a working creative proposal, not a final approved canon.

### 3.1 Central mystery
An ancient civilisation called the **Aetheri** discovered an energy or phenomenon called the **Source** (working Slovak name: *Prameň*). At first it enabled healing, technology and a close connection between nature, architecture and ancient mechanisms. The Aetheri later discovered that the Source could perceive, learn and react to living minds. Their attempt to control it caused a catastrophe and the civilisation collapsed.

The last guardians sealed the Source using a network of temples and three stabilising nodes. In the present, expeditions and the Meridian Consortium seek to understand and exploit the ancient system. The player initially believes the temples are simply powerful ancient technology. The deeper truth—that the Source is an intelligence seeking to unite living consciousness into one—is revealed gradually.

The central dramatic question: can the world be saved by restoring the ancient network, or would doing so release the very intelligence the guardians imprisoned?

### 3.2 Human conflict
- **Meridian Consortium** — publicly funds archaeology and research; privately seeks control of ancient technology.
- **Cassian Vale** — working name for the Consortium director. Intelligent, composed and persuasive. He believes the Source can solve humanity's problems and is willing to sacrifice individuals for what he sees as a greater good. He is not intended as a one-dimensional villain.
- **Dr. Elena Ward** — expedition leader. She knew activation carried risks but continued, believing controlled study was possible. Morally complicated rather than simply evil.
- Mara and Adam are members of the same expedition. Their expertise and outlook complement one another.

### 3.3 Protagonists
**Mara Voss**
- Archaeologist specialising in symbols, ancient traces and interpretation.
- Observant, resourceful and cautious about irreversible damage.
- Primary proposed combat identity: bow, ranged precision and stealth.
- Existing model/rig and jade expedition outfit are to be preserved.
- A separate Blender bow and complete archery animation cycle are planned, not yet complete.

**Adam Kováč**
- Expedition engineer/technician with a practical understanding of mechanisms.
- Initially trusts instruments more than historical interpretation.
- Primary proposed combat identity: close-range weapon, defensive timing and physical interaction.
- Existing model/rig and expedition outfit are to be preserved.
- Exact weapon, statistics and abilities remain open.

Solo mode lets the player choose one protagonist. The other has a narrative role but need not be a constant AI companion. In co-op, the second player controls the other protagonist.

### 3.4 Three stabilising nodes
Proposed node concepts:
1. **Root** — Green Veil; stabilises the relationship between the Source and the living world. Damage affects flora, fauna and natural systems.
2. **Heart** — Crown of Mountains; regulates energy flow between temples. Damage disrupts mechanisms and causes energy surges.
3. **Veil** — Valley of the Forgotten; separates the Source from living consciousness. Damage causes memory visions, apparitions and reality distortions.

A key narrative reversal: the player may believe restoring each node is automatically good, but careless activation may help the Source reach the outside world.

### 3.5 Owl Eye
Existing temple artefact and proposed narrative device:
- reveals hidden layers of temple networks, energy links, symbols and mechanisms;
- helps distinguish false memory images created by the Source;
- activates selected ancient devices;
- gains new functions over time.
It must not become a universal key that trivialises every puzzle.

### 3.6 Proposed chapter arc
1. **Awakening** — cinematic expedition opening, choose protagonist, waterfall, catacombs, Eclipse Gate, Owl Eye, Hall of Rays and escape to the surface.
2. **Shadows over the Green Veil** — first settlement, local characters and quests, first clear evidence of Meridian, Root node.
3. **Crown of Secrets** — mountain region, mines, fortresses and Aetheri archives; Elena's role and Heart node.
4. **Valley of the Forgotten** — Aetheri history, Nareth, true nature of the Source, Cassian's plan and Veil node.
5. **The Last Light** — central temple, confrontation with Cassian and the Source, final dungeon/boss and a consequential attempt to stabilise or reseal the network.

Chapter names, order, length, narrative outcomes and boss encounters remain proposed. The ending should permit continued exploration and future expansion without making the main resolution meaningless.

## 4. World and exploration

**Status: PROPOSED.** Region names, level ranges and location lists are working ideas; they are not final map data.

### 4.1 World structure
Prefer a connected world made of authored regions, settlements, wilderness, ruins and dungeons rather than one enormous empty terrain. Each region should contain a strong visual identity, a central settlement, smaller points of interest, meaningful routes, side content and a distinct gameplay rhythm.

### 4.2 Candidate regions
**Green Veil** — proposed first region, recommended level range 1–15.
- Eldermoor — first major settlement/safe hub.
- Maple Settlement — smaller riverside village.
- Waterfall of the Forgotten — opening location.
- Whispering Forest, Aetheri ruins, Meridian camp and Shrine of the Root.

**Crown of Mountains** — proposed second region, recommended level range 16–30.
- Veyrholm — mountain city.
- Iron Gate fortress, Deep Mines, Frost Pass, Old Archive and Heart of the Mountains.

**Valley of the Forgotten** — proposed third region, recommended level range 31–45.
- Nareth — last known Aetheri city.
- City Without Voices, Underground Sea, Hall of the Last and Central Temple/Veil.

Levels 46–50 and maximum level 50 are provisional. Do not hard-code level gates or map sizes until progression and encounter pacing are designed.

### 4.3 World content systems
Proposed systems:
- settlements, NPC schedules and contextual interactions;
- main, side, faction and repeatable quests;
- merchant, blacksmith, archer, alchemist, hunter, innkeeper and cartographer roles;
- wildlife with simple ecological behaviours;
- factions and reputation;
- authored events and rare dynamic encounters;
- story, side and challenge dungeons;
- discoverable landmarks, secrets and shortcuts.

Use simulation LOD: nearby important NPCs can run full behaviour; distant NPCs use simplified updates or sleep. Do not simulate every entity at full fidelity continuously.

### 4.4 Dungeon principles
A dungeon may combine discovery, traversal, puzzles, combat, secrets, environmental storytelling and a culminating challenge. Not every dungeon requires a boss. Each dungeon should have a clear identity and a reason to exist beyond extending playtime.

## 5. Player systems and progression

**Status: PROPOSED**, except where noted as existing prototype foundations.

### 5.1 Shared foundations
- Shared movement, camera, interaction, health and base progression infrastructure.
- Distinct character-specific animation sets, abilities and equipment where approved.
- XP from story, quests, exploration and combat.
- Skill points or another transparent unlock currency.
- Equipment with readable attributes and quality tiers.
- Crafting complements exploration and loot; it must not make all other rewards irrelevant.


### 5.3 Progression architecture — proposed

**Player-owned progression**
- Each authenticated player has a persistent player profile. The profile owns the player's two campaign slots and the progression of the protagonist they control.
- Mara and Adam have separate character progression records. XP, level, skill unlocks, equipment and inventory never merge merely because the characters share a co-op session.
- The player may develop either protagonist in solo play. In co-op, the two participants control different protagonists; the session does not allow both players to claim the same protagonist.
- A character's progression must remain valid when the player joins a different host campaign. Campaign/world unlocks and personal character progression are separate data domains.

**Level progression**
- XP is awarded for meaningful play: main and side quests, combat encounters, exploration discoveries, dungeon objectives and selected world events.
- Avoid rewarding repetitive low-risk actions at a rate that outperforms intended content.
- Level-ups should communicate a clear reward. A level may grant a skill point, a modest baseline stat increase, or a deliberately paced combination; exact cadence and numbers remain unapproved until tested.
- Do not use level scaling to erase all sense of growth. Region and encounter difficulty should communicate danger, while allowing player skill and equipment choices to matter.
- Max level 50 and the proposed regional level bands remain provisional. Build an XP pacing spreadsheet and a vertical-slice curve before locking numbers.

### 5.4 Character identity and skill trees — proposed

**Mara Voss**
- Core identity: precision, scouting, stealth, ranged control and environmental awareness.
- Candidate branches: **Pathfinder** (scouting, traversal and weak-point discovery), **Ranger** (bow handling, precision and ammunition efficiency), **Shadow** (stealth, silent takedowns and enemy awareness manipulation).
- Example meaningful unlocks: a new arrow/shot behaviour, a tactical mark that reveals a target weakness, a stealth approach option, or a traversal interaction. Avoid filling the tree with only tiny percentage bonuses.

**Adam Kováč**
- Core identity: close-range combat, defence, mechanical expertise and controlled aggression.
- Candidate branches: **Vanguard** (melee chains and pressure), **Guardian** (guard, counter and survivability), **Tinkerer** (ancient mechanisms, devices and combat utility).
- Example meaningful unlocks: a new attack follow-up, a timed counter opportunity, a defensive response, or a new way to interact with a mechanism. Do not assume a shield or a final weapon type before the combat design is approved.

**Tree rules**
- Each branch must change a recognisable player decision or capability. Small numerical perks may support a branch but should not be its only content.
- The first hours should introduce the tree gradually; avoid presenting a large opaque tree before the player understands the combat loop.
- Show prerequisites, exact effects, costs and whether an ability is passive, active, contextual or equipment-dependent.
- Skill points are earned by progression; do not sell power or require grinding to make the base character functional.
- Respec policy, point refund cost and whether respec is available anywhere or only at a hub remain open.
- Skills must be tested with touch controls and readable cooldown/resource feedback on a phone screen.

### 5.5 Attributes and derived statistics — proposed

Keep the initial attribute model small and understandable. Candidate core attributes:
- **Vitality:** maximum health and survivability.
- **Power:** effectiveness of Adam's physical attacks and selected physical interactions.
- **Precision:** Mara's ranged effectiveness and handling.
- **Resolve:** stamina/effort capacity and resistance to selected control effects.

These are design candidates, not approved final stats. Avoid making one attribute mandatory for both characters or creating many hidden derived values. Prefer character-specific scaling where it preserves identity. Exact names, formulas, caps and whether attributes are directly allocated or gained automatically require a prototype and balance test.

### 5.6 Equipment, loot and inventory — proposed

**Equipment identity**
- Mara's equipment should support bow play, ammunition utility, scouting and stealth.
- Adam's equipment should support melee style, defence and mechanical utility.
- Candidate equipment categories: primary weapon, outfit/armour and a small number of accessory/tool slots. Final slot count is open; keep the mobile UI compact.
- Equipment should offer readable trade-offs, not a single item score that always makes the newest drop an automatic upgrade.
- Weapon/outfit upgrades may unlock perks or modification slots, but avoid requiring a long upgrade grind before a new item becomes useful.

**Loot principles**
- Rewards should be authored and predictable for important story discoveries, key progression items and signature boss rewards.
- Ordinary enemies and containers may provide materials, currency and occasional equipment, with drop rates tuned through playtests.
- A reward must have a clear source and purpose. Avoid excessive low-value drops and inventory clutter.
- Rare rewards should be exciting without making ordinary progression depend on luck.
- Do not scale every reward blindly to player level; preserve the identity of regions, enemies and discoveries.

**Co-op distribution**
- Personal rewards (XP, character-specific unlocks and eligible personal quest rewards) are granted independently to each eligible player and recorded idempotently.
- Unique world keys and campaign-critical objects belong to the host campaign/world state, consistent with the owner-approved save policy.
- Shared resource nodes and one-off world containers are resolved once by the server. Their distribution policy (shared pickup, instanced personal reward or explicit choice) must be defined per reward category before implementation.
- Never allow two clients to claim the same one-off world item through a race condition.

**Inventory**
- Separate equipment from consumables, quest items and crafting materials in the UI and data model.
- Show capacity and category clearly. Prevent silent deletion when capacity is reached; explain whether an item is rejected, sent to storage or requires a choice.
- Quest-critical items must not be sellable or destructible by mistake.
- Capacity limits, storage, sorting, stack sizes, weight and overflow handling remain open pending mobile UX tests.

### 5.7 Crafting, upgrades and economy — proposed

- Crafting complements exploration and loot; it must not replace meaningful rewards from quests, bosses or hidden locations.
- Materials should have clear sources and a limited number of useful sinks. Avoid dozens of near-identical materials.
- The blacksmith should handle appropriate weapon/equipment upgrades; an alchemist or specialist vendor may handle consumables and selected utility items. Exact vendor roles are subject to world design.
- Recipes can be discovered through exploration, quests, vendors and selected enemy/region drops.
- Upgrades should create understandable choices: improve a known strength, reduce a weakness or unlock a new tactical option.
- Currency sources and sinks must be balanced together. Vendors should not make exploration irrelevant, and selling loot should not become the dominant XP/economy loop.
- No final currency names, material list, recipe counts, upgrade tiers, costs or drop rates are approved.

### 5.8 Progression validation and acceptance criteria — proposed

Before fixing balance values, build a representative progression slice containing:
- both playable characters;
- one early, one mid-tier and one advanced enemy archetype;
- one quest, one exploration reward, one dungeon reward and one boss reward;
- at least one upgrade/crafting loop;
- one co-op session with independently saved character rewards.

Measure and review:
- time to first level-up and subsequent level-up cadence;
- whether each skill point creates a visible choice;
- whether Mara and Adam each have multiple viable playstyles;
- whether new equipment creates a meaningful decision rather than automatic replacement;
- whether rewards remain useful without flooding inventory;
- whether a guest keeps personal progression while host-only world flags remain isolated;
- whether retry/reconnect cannot duplicate XP, currency, materials or unique rewards.

Do not tune the economy or XP curve from spreadsheet assumptions alone. Use recorded playtest sessions and adjust one variable group at a time.

### 5.2 Open design decisions
Still to define:
- final attribute model and derived-stat formulas;
- XP curve, level-up cadence and level cap;
- final skill nodes, prerequisites, respec rules and unlock cadence;
- final inventory capacity, storage and overflow policy;
- equipment slots, item quality/rarity and modification rules;
- final weapon roster and damage/status types;
- crafting recipes, material taxonomy and upgrade costs;
- economy sources/sinks, vendor inventory and reward pacing;
- co-op shared-resource distribution by reward category;
- death, recovery and checkpoint penalties.

Do not invent numeric balance values before a combat and progression prototype can be measured.

## 6. Combat, enemies and traversal

### 6.1 Combat principles
- Readable enemy intent and fair reaction windows.
- Attacks have explicit startup, active and recovery windows.
- Damage and hit confirmation are determined by gameplay/physics logic, not by animation visuals alone.
- Combat remains responsive at low frame rates and on touchscreens.
- Both protagonists can survive and complete ordinary content.

### 6.2 Mara — bow
Planned loop:
1. equip/raise bow;
2. nock arrow;
3. draw string;
4. aim/hold;
5. release projectile;
6. follow-through;
7. return to idle or continue aiming.

The bow is a separate Blender asset. Required animation clips include equip, nock, draw, aim loop, release, follow-through, return-to-idle and cancel. One accepted release creates one projectile and consumes one arrow. Cancel consumes no ammunition. Collision and authoritative game logic determine impact.

### 6.3 Adam — melee
Proposed actions: light attack, heavy/charged attack, dodge, and possibly block/parry after touch testing. Weapon identity and detailed move set are not yet approved. Do not add a shield or specific weapon by assumption.

### 6.4 Enemies and AI
**Design principles:** enemies need readable intent, fair perception and attack commitments. Validate vision through physics queries; sound awareness may depend on movement, surface and posture. Revalidate range/line of sight at impact rather than trusting the initial wind-up.

The detailed state machine and first-enemy contract are maintained in `CRYPTBOUND-SENTINEL.md`; do not copy that state list or its tuning table into this master plan. The Sentinel remains an isolated prototype, not an integrated production enemy.

### 6.5 Traversal
Potential capabilities include walking, running, sprinting, jumping, crouching, ledge grab, hanging, shimmying, mantle, safe drop and context-sensitive wading/swimming. Every traversal action requires collision clearance across the full path, interrupt handling and tests for both rigs. Existing Blender poses do not prove those mechanics are playable.


### 6.6 Encounter composition — proposed

This section defines encounter-level design. It does not repeat the combat input layout in section 7, Mara's bow animation sequence in 6.2, or the detailed Sentinel state machine in `CRYPTBOUND-SENTINEL.md`.

- Every enemy type needs a readable combat role, silhouette, attack language, strengths, vulnerabilities and a reason to exist in the encounter.
- Build encounters from a small number of complementary roles rather than increasing difficulty only through larger health pools.
- Candidate roles: **Sentinel** (slow armoured space-holder), **Skirmisher** (fast flanker that pressures repositioning), **Ranged Harrier** (forces cover and movement), **Disruptor** (area denial or mechanism interference), and **Beast/Tracker** (closes distance and reacts to scent/noise). These are role templates, not approved enemy roster or final creature names.
- Introduce one new threat rule at a time. Teach it safely before combining it with other roles.
- Use terrain, cover, elevation, routes, environmental hazards and stealth opportunities to create tactical choices. Do not rely on enemy damage spikes as the only difficulty lever.
- Enemy awareness should be legible: investigate a sound or disturbance, signal suspicion, confirm detection, pursue, then search if line of sight is broken. Do not give enemies omniscient knowledge of the player's position.
- A hit must be justified by current range, facing/attack volume, line of sight where relevant, and the active attack window. Re-check at impact; do not apply damage solely because an enemy started a wind-up.
- In groups, control how many enemies can pressure the player simultaneously. Use spacing, approach lanes and a soft aggression budget so the player can read threats on a phone screen. This is a design constraint, not a commitment to copy God of War's exact aggression-token implementation.
- Stealth should remain a legitimate way to avoid or reshape selected encounters, not a universal bypass for every boss or story gate.

### 6.7 Boss encounter principles — proposed

- A boss should test abilities the player has already had a fair chance to learn. New mechanics may be introduced in a safe, clearly signalled phase before they become dangerous.
- Each boss needs a distinct silhouette, attack vocabulary, readable telegraphs, recovery opportunities and a clear relationship to its location/story.
- Boss phases should change decisions, spacing or threat patterns; do not create phases that only multiply health or damage.
- Weak points or breakable components are appropriate only when the boss design supports them and their visual language makes them discoverable.
- Mara and Adam must each have a viable contribution. A boss may reward different tactics, but must not require a second human player or make one protagonist mandatory in solo.
- Boss checkpoints and retries must preserve fair progress without allowing reward duplication. The reward is granted once per eligible player/event; world defeat state belongs to the host campaign under the approved co-op save policy.
- Proposed story boss names elsewhere in the draft remain concepts. No boss roster, phase count, damage values or mandatory character-specific mechanic is approved.

### 6.8 Co-op combat behaviour — proposed

- The server/backend owns authoritative enemy health, attack phase, target eligibility, damage resolution, death and reward events. Clients send action intent and render the accepted result.
- Both players should see consistent enemy intent and attack outcomes. Use event IDs/sequence numbers to prevent duplicate damage, death or reward events.
- Enemies may switch attention between both players using distance, visibility, recent damage, noise and encounter role. Do not let an enemy instantly turn or teleport its attack toward a player after a telegraph has begun.
- Avoid concentrating every enemy on one player. Encounter logic should distribute pressure while preserving readable, dodgeable attack commitments.
- If one player disconnects, apply the proposed disconnect rules in section 8.7; do not invent a separate combat-only save or authority policy.
- Personal XP/rewards follow the owner-approved progression rules in section 8.6. Shared enemy/world defeat state is committed once to the host campaign.

### 6.9 Combat validation gates — proposed

Use the existing specialist documents as detailed references instead of copying their full specifications into this master plan:
- `COMBAT-RULES-PROTOTYPE.md` — deterministic scene-independent combat rules and automated test command.
- `CRYPTBOUND-SENTINEL.md` — first enemy role, AI state contract, animation names and integration gates.
- `MOBILE-COMBAT-CONTROLS.md` — detailed landscape touch UX and accessibility proposal.
- `MOBILE-COMBAT-ADAPTER.md` — isolated touch adapter behaviour and test command.
- `MOBILE-COMBAT-PROTOTYPE-PLAN.md` — runtime audit and staged integration plan.
- `COMBAT.md` — current catacomb hazards (orange/blue waves); these are traversal hazards, not a completed enemy combat system.

Before calling combat playable, verify:
- animation timing and gameplay hit windows agree; visual contact alone never grants damage;
- player and enemy collision/hit volumes are validated in the live scene;
- dodge invulnerability, stamina costs, recovery and enemy attack release behave consistently at variable frame rates;
- touch controls permit simultaneous movement, camera and action without pointer conflicts;
- both protagonists can complete the encounter with distinct viable tactics;
- combat remains readable with multiple enemies on a phone-sized screen;
- enemy state, damage, death and loot remain consistent across two devices;
- Android performance and thermal behaviour are measured in a representative encounter.

**Prototype-value discrepancy to resolve before integration:** `src/combat/combat-state.js` currently initialises its generic enemy target at 60 health, while `CRYPTBOUND-SENTINEL.md` lists 100 health for the Sentinel prototype. These are not approved balance values and may represent different test targets. Do not silently overwrite either; the encounter integration must use an explicit enemy definition and record the selected test configuration.

## 7. Mobile controls and accessibility

### 7.1 Approved platform constraint
Landscape Android is the primary target. Mobile interaction must be designed as the primary control scheme, not a scaled-down PC layout.

### 7.2 Proposed control layout
- left virtual joystick for movement;
- right-side drag zone for camera and aiming;
- small contextual action cluster, generally no more than three primary combat actions visible at once;
- interaction remains contextual and distinct from combat where needed;
- aim assistance is optional and adjustable;
- controls must support simultaneous movement, camera and action input.

Existing temple runtime currently has a joystick, camera-look zone and two contextual actions. Combat input adapter work is separate and not yet integrated.

### 7.3 Accessibility
Candidate settings: camera sensitivity, vertical inversion, button size/opacity, left-handed layout, aim assistance, vibration, hold/toggle aim and control remapping where feasible. Essential sound cues need visual equivalents.

## 8. Online co-op for two players

### 8.1 Owner-confirmed join flow
1. Founder/host creates a game session.
2. Host receives a one-time or time-limited invitation code.
3. Second player enters the code.
4. Server validates the invitation and assigns the only remaining playable protagonist.
5. Both players enter the shared session.

This is the intended product flow. The precise backend and security implementation remain open.

### 8.2 Gameplay rules
- Shared world and shared world/story state.
- Each player retains individual XP, abilities, inventory and equipment.
- One session supports exactly two playable characters.
- Solo mode remains fully functional without a network connection unless a future platform requirement explicitly changes this.
- Disconnect must not corrupt the other player's confirmed progress.

### 8.3 Existing network prototype — verified by source inspection
The repository's `src/net/transport.js`, `protocol.js` and `replication.js` are an early PeerJS client-to-client prototype, not a production server-authoritative backend:
- room IDs are derived from a four-character code generated in the client using `Math.random()`; the code is used as a PeerJS peer ID;
- the inspected flow does not call an invitation-validation service, persist an expiring one-time invite, or authenticate a player identity;
- each client can send its own state; the inspected validator does not enforce host-only authority for state, snapshots or gameplay events;
- snapshot payloads are passed through with only shallow envelope validation;
- movement validation clamps coordinates to chapter-layout bounds, so it is not yet a region-independent open-world protocol;
- a newly attached connection replaces the previous connection; reconnect/session recovery is not implemented in this transport;
- PeerJS/WebRTC connectivity may require configured STUN/TURN traversal. WebRTC requires ICE server configuration; TURN relays traffic when direct NAT traversal fails.

This prototype is useful for local experiments and must not be described as secure invitations, server-authoritative co-op, persistent sessions or verified mobile-network multiplayer.

### 8.4 Target co-op architecture — recommendation, not yet approved
Preferred candidate for a first production-oriented prototype:
- Use a dedicated backend room/session service rather than making one player's phone the authority for the shared world.
- Prototype **Colyseus** first because the current client is JavaScript/Three.js and Colyseus offers Node.js rooms, schema-based server-owned state and client SDKs. Only server room logic mutates authoritative room state; clients send requests and receive state changes.
- Keep **Nakama** as a serious alternative if integrated account identity, persistent storage, social/friend features and a broader game backend are required early. Its authoritative match mode runs custom server-side match logic on a fixed tick; its relayed mode is not authoritative.
- Do not select either product permanently until a two-device vertical-slice comparison tests latency, reconnect, deployment complexity, persistence, operating cost and Android WebView compatibility.

Suggested authority split:
1. Backend owns invite creation/expiry/consumption, room membership, player-to-protagonist assignment, world quest flags, mechanism state, loot claims, rewards, inventory mutations and confirmed save checkpoints.
2. Clients own rendering, local input, camera and responsive local prediction. Clients send timestamped input/action intent, not trusted final outcomes.
3. The server validates movement envelopes, action cooldowns, resource costs, interaction eligibility and combat/loot results. A full server-side simulation of the entire open world is not assumed for the first prototype.
4. Remote movement is interpolated; critical actions/events are acknowledged and idempotent.
5. The host is a session creator, not a trusted gameplay authority. Host migration is not required for the first vertical slice; on host-player disconnect the server retains the session/world state for a defined reconnect window, then applies a documented timeout policy.

Invitation flow target:
- Host requests an invite from backend; backend creates a cryptographically random, short-lived, single-use token with a server-side record.
- Display a human-friendly code derived from that token; rate-limit attempts and avoid exposing internal room IDs.
- Guest submits code after authentication/guest-session creation; backend validates expiry, use count, session capacity and eligibility atomically.
- Backend assigns the remaining protagonist and returns a short-lived session credential. Never put backend secrets in the client.

### 8.5 CO-OP acceptance gates
- two physical Android devices, different networks and a controlled same-network baseline;
- invite expiry, reuse, brute-force/rate-limit and full-room tests;
- simultaneous joins and duplicate event/reward prevention;
- disconnect/reconnect for each player, host-player disconnect and app background/resume;
- latency, jitter, packet loss and TURN/relay fallback where applicable;
- server restart and save recovery;
- verify that a modified client cannot award itself damage, loot, XP or world progression.


### 8.6 Save ownership and co-op progression — OWNER-APPROVED

**Campaign/world ownership**
- The host selects one of their campaign save slots and owns that campaign's persistent world state.
- Shared quest flags, opened routes, world mechanisms, defeated world bosses and depleted world resources are written to the host's world save.
- The guest joins the host's world as a visitor. Guest participation does not silently write world unlocks into the guest's own campaign.
- The guest can later resume their own campaign independently. They do not inherit the host's world state.

**Individual character ownership**
- Each player retains their own character profile: XP, level, skill unlocks, equipment, inventory and eligible personal rewards.
- The guest keeps earned personal progression after leaving the host's session.
- The host's and guest's characters remain distinct; one player's inventory or XP must never overwrite the other's.
- A reward/quest claim ledger keyed by player ID and reward/event ID prevents duplicate claims when reconnecting or retrying requests.
- Shared world loot and persistent resource nodes are resolved once by the backend. Personal reward grants are committed independently and idempotently.

**Quest handling**
- The host world records shared quest completion and world consequences.
- Each participant can receive their own XP and personal rewards if they were eligible and present for the relevant completion.
- The guest may record a personal participation/completion history, but the host's world quest flag does not automatically complete the same quest in the guest's campaign.
- If a quest grants a unique key/story item required for the host world, it belongs to that world state; do not duplicate it as a transferable guest inventory item unless the quest design explicitly says so.

**Save slots**
- Owner-approved rule: each player has two campaign save slots; a host chooses one slot to host.
- The guest's character progression is saved to their own player profile/character data, not into the host's campaign slot.
- Preserve the existing prototype's two local positions and per-hero key structure until a migration is implemented and tested.

**Checkpoint and persistence**
- Persist critical changes after accepted quest completion, boss defeat, major mechanism activation, inventory transaction and safe checkpoint.
- Use periodic server snapshots as a recovery layer, not as the only save mechanism.
- Save writes carry schema version, campaign ID, player ID, monotonic revision and idempotency/event ID.
- On conflict, the backend resolves authoritative revision order; clients never overwrite a newer server save with stale local state.
- Keep a recoverable previous snapshot or transaction log for critical progression writes.

### 8.7 Disconnect and reconnect — proposed behaviour

**Guest disconnects unexpectedly**
1. Backend marks the guest disconnected and reserves their seat for a configurable grace period.
2. Their character becomes non-interactive and cannot take damage, deal damage, collect loot or block enemies while absent.
3. The host may continue playing; the encounter AI ignores the disconnected character.
4. If the guest reconnects within the grace period, the backend restores the same player identity and sends the current authoritative state.
5. If the grace period expires, the character is safely removed from the active encounter. Personal rewards already committed remain saved; uncommitted actions are discarded.

**Host disconnects unexpectedly**
1. The backend marks the host disconnected and pauses the shared world session for both players. This avoids continuing to mutate a campaign whose owner is unavailable.
2. Both players receive a reconnecting/session-paused state; neither client becomes the authority.
3. The host may resume within the configured grace period. The server restores the latest committed world snapshot and both player states.
4. If the grace period expires, the session closes without host migration in the first release. The host resumes their campaign from the latest committed checkpoint. The guest returns to their own game with already committed personal progression.
5. The backend releases the session only after committed writes and a clean close.

**Intentional leave**
- Guest may leave at any time through a safe leave action; committed personal rewards remain with them.
- Host ending the session warns the guest and closes the shared session after a safe checkpoint or a controlled short shutdown.
- No client may force-save unvalidated world state during a disconnect.

**Reconnection security**
- Use a server-issued, short-lived, revocable reconnection credential bound to the authenticated player and session.
- Refresh the credential after successful reconnect; do not use the human invitation code as a reconnection token.
- A reconnecting player must re-authenticate/validate session ownership; an expired or revoked seat cannot be reclaimed.
- Reconnection timeout is configurable and should be tuned by real mobile-network testing. Do not hard-code a timeout solely from framework defaults.

Colyseus documents both automatic reconnection and manual reconnect after app reload using a server-held seat and a reconnection token. Its documentation examples use a configurable timeout (including 30 seconds), but VELMORA's grace period must be selected through testing rather than copied blindly. See https://docs.colyseus.io/room/reconnection and https://docs.colyseus.io/sdk/connection.

### 8.8 CO-OP acceptance gates
- Verify host and guest world-save isolation.
- Verify individual XP, inventory and equipment persist to the correct player.
- Verify shared quest flags update only the host campaign.
- Verify unique reward claims cannot be duplicated by retries or reconnects.
- Test guest disconnect/reconnect during exploration, combat, loot pickup and quest completion.
- Test host disconnect/reconnect and grace-period expiry.
- Test intentional leave, app force-close, network switch and app background/resume.
- Verify stale client snapshots cannot overwrite newer backend state.
- Verify session close leaves both player profiles and the host campaign internally consistent.

## 9. Save and progression data

### 9.1 Existing implementation facts
The current temple prototype documents two local positions and keys shaped like `velmora.eclipse.<slot>.<hero>`. Existing checkpoint flags include states such as `open`, `owl`, `gallery` and `lit`. Existing position and mirror-angle data must be preserved through any migration.

### 9.2 Proposed target model
Separate:
- World Save: region unlocks, quests, bosses, mechanisms, world objects and discoveries.
- Character Save: XP, level, abilities, inventory, equipment and character state.
- Player Profile: graphics, input and accessibility settings.
- Session State: temporary multiplayer connection and transient actions.

Use schema versions, stable IDs, validation, backup-before-overwrite and tested migration. Restore only safe checkpoints, not transient physics or animation states.

**Owner-approved target:** each player has two campaign save slots. The host chooses one of their own slots for a co-op session; the guest's personal character progression remains in the guest's player profile. Preserve the existing local prototype keys until a tested migration replaces them.

## 10. Art, assets and Blender pipeline

### 10.1 Existing character pipeline
- Existing Mara and Adam models, rigs and export workflow are important project assets.
- Current character documentation records Blender 4.3.2 workflows and Three.js 0.170.0 runtime use.
- Mara has a separate skinned mesh named `Wayfinder • Jade Tank Top` and morph targets `SupportUp`, `SupportDown`, `BreathIn`, `BreathOut`.
- The current Mara bow asset and complete Blender-authored archery cycle are planned work, not complete.
- Adam's rig and materials must not be changed as a side effect of Mara work.

### 10.2 Asset standards
- Blender source files are editable sources; the game loads optimised glTF/GLB exports.
- Preserve scale, orientation, stable names, rig compatibility and repeatable export.
- Separate visual geometry from collision geometry and gameplay hit volumes.
- Record source, author, licence, attribution, modifications and validation state for every third-party asset.
- Keep a manifest aligned with shipped files.
- Do not silently relabel third-party assets as original work. The asset audit records unresolved attribution/licence and conversion-provenance checks.

### 10.3 LOD and five graphics profiles
The current temple settings expose Low, Medium, High, Ultra and Extreme. The target world should use measured LOD, culling, texture and effect budgets per profile. No universal triangle/draw-call thresholds are approved yet. Determine them using representative scenes on actual Android devices.

## 11. Android performance and packaging

### 11.1 Current facts
The current project is a browser-based Three.js/Jolt runtime. The repository evidence reviewed so far does not establish a production Android package or a sustained device benchmark. The owner has reported that the current build runs smoothly on their Android device with occasional minor stutters; this is a qualitative observation, not measured FPS or thermal validation.

### 11.2 Performance requirements
- World streaming with background loading, prefetch and deterministic unload/disposal.
- LOD, frustum culling, occlusion culling and instancing where appropriate.
- Compressed GPU-friendly textures after device compatibility tests.
- Budgets for draw calls, geometry, textures, materials, lights, shadows, particles, animation and physics.
- NPC/AI simulation LOD and sleep for distant entities.
- Avoid synchronous GPU readback and uncontrolled resource retention.
- Adaptive quality should consider actual frame time and thermal state, not only device RAM.

### 11.3 Benchmark gate
Build a representative vertical slice containing environment, vegetation, water, both protagonists, enemies and combat. Measure:
- frame-time distribution, average FPS and 1% lows;
- CPU and GPU time where measurable;
- memory/texture allocation;
- draw calls and visible geometry;
- loading stutter and streaming behaviour;
- thermal state and battery over 30–60 minute sessions;
- touch responsiveness and physics stability.

Suggested performance targets are provisional: 30 FPS sustainable on lower supported devices, 45 FPS on mid-tier and 60 FPS on higher-tier devices. These are targets, not verified guarantees.

### 11.4 Android packaging recommendation — test Capacitor first
The current app is a static ES-module web runtime. **Capacitor is the lowest-disruption candidate to package the existing Three.js game as an Android app**, because it supplies a native Android project and Java/Kotlin bridge while retaining the web runtime. It does not convert Three.js into a native renderer: the game still runs in Android WebView, so GPU/WebGL capability, memory behaviour and frame pacing must be measured on target devices.

Compare:
- **Capacitor wrapper:** best first candidate for reusing the current code, native lifecycle/orientation/immersive-mode integration and eventual native plugins. It adds a native Android project and WebView dependency.
- **PWA/TWA:** useful for web distribution and a browser-backed install route, but less suitable as the main game shell if deeper native lifecycle, storage, billing, input or platform integration is needed.
- **Custom native Android shell:** provides greater control over Activity/WebView configuration and native integrations, but increases maintenance and should only be chosen if Capacitor cannot meet a demonstrated requirement.
- **Engine/native renderer migration:** highest cost and risk; only consider if a representative benchmark proves the existing WebGL path cannot meet supported-device targets.

Recommended next experiment: create a disposable Capacitor Android wrapper on a dedicated prototype branch or worktree; do not alter the production game entry point. Load the current opening scene and Jolt WASM locally, then test landscape lock, immersive full-screen, app pause/resume, asset loading, offline startup, WebGL2 context creation, touch input, memory and 30–60 minute thermal behaviour on at least a lower- and mid-tier physical device.

Capacitor's current Android guide documents API 26+ and Android System WebView support requirements. This is a framework support floor, not a guarantee that every supported device can render VELMORA at acceptable performance.

### 11.5 Renderer decision — keep WebGL2 for the first vertical slice
Three.js `WebGLRenderer` uses WebGL 2 (WebGL 1 is no longer supported since r163). Keep the existing WebGL path as the baseline while packaging and profiling. Do not jump to WebGPU solely because it is newer.

Three.js `WebGPURenderer` can fall back to WebGL2, but the current Three.js documentation describes an evolving renderer and documents migration limitations: custom `ShaderMaterial`, `RawShaderMaterial`, `onBeforeCompile` modifications and EffectComposer passes need porting to the node-material/TSL path. VELMORA already relies on custom rendering/shader work, so a renderer switch could create a large regression surface. Revisit only after an isolated compatibility/performance benchmark and a shader migration inventory.

### 11.6 Android acceptance gates
- verify actual WebGL2 and Jolt WASM startup in the packaged app;
- verify offline launch and local asset loading;
- test orientation, safe areas, immersive mode, pause/resume, audio focus and Android back behaviour;
- compare the same deterministic scene in Chrome and packaged WebView;
- measure frame-time percentiles, memory, thermal state, battery and loading on physical devices;
- repeat on the oldest supported Android/WebView combination before setting minimum requirements.

### 11.7 Research sources checked 2026-12-29
- Capacitor Android runtime, WebView support floor and Android Studio workflow: https://capacitorjs.com/docs/android
- Three.js WebGLRenderer/WebGL2 requirements: https://threejs.org/docs/pages/WebGLRenderer
- Three.js WebGPURenderer fallback and migration notes: https://threejs.org/manual/pages/webgpurenderer
- Android ADPF and thermal-aware optimisation: https://developer.android.com/games/optimize/adpf
- Colyseus server-owned state synchronisation: https://docs.colyseus.io/state
- Colyseus rooms/session model: https://docs.colyseus.io/room
- Nakama authoritative and relayed multiplayer comparison: https://heroiclabs.com/docs/nakama/concepts/multiplayer/authoritative/
- WebRTC ICE/STUN/TURN connectivity requirements: https://webrtc.org/getting-started/peer-connections and https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Protocols

Research note: sources describe framework capabilities, not a benchmark of VELMORA. All product selections remain provisional until a project-specific vertical slice is tested.

## 12. AAA research standard

Before major mechanic/architecture decisions:
1. Research relevant professional/AAA approaches.
2. Prefer GDC, SIGGRAPH, Unreal Fest, official developer blogs, engine documentation, technical talks and credible postmortems.
3. Compare at least two approaches when useful evidence exists.
4. Separate verified facts from interpretation.
5. Select what fits VELMORA's scope and Android constraints; do not copy content/assets.
6. Record sources, access/verification date and the reason for the chosen approach.
7. Reuse valid research; do not repeat it without a change in requirements, technology or a concrete new issue.

Potential reference games include Horizon Forbidden West, God of War Ragnarök, Tomb Raider, The Witcher 3, Elden Ring, LifeAfter, Neverness to Everness and Rainbow Six Mobile. These are research references, not promises of equivalent production scope or visual fidelity.

## 13. Development workflow and context efficiency

### 13.1 Required task loop
1. Read `PROJECT_STATUS.md`.
2. Read only relevant approved decisions and dependencies.
3. Inspect only the files needed for the current task.
4. Reuse existing verified research and test results.
5. State a short plan and risks.
6. Implement in small, reviewable steps.
7. Run the exact relevant tests and report their actual results.
8. Update only affected documentation.
9. Record changed files, commits, tests, unresolved issues and the exact next task.
10. Never describe a planned feature as implemented or a code change as verified without evidence.

### 13.2 Status labels
- **APPROVED** — owner-confirmed design decision; do not reopen without a concrete reason.
- **PROPOSED** — candidate awaiting owner approval.
- **PLANNED** — defined work not yet implemented.
- **IN PROGRESS** — implementation has started.
- **IMPLEMENTED** — code/assets exist; tests may still be missing.
- **VERIFIED** — specific test evidence exists.
- **BLOCKED** — a dependency or issue prevents progress.

### 13.3 Work ownership
GPT-6.3 is expected to lead technical architecture, implementation, research, optimisation, testing and bug fixing in small verifiable stages. The project owner and collaborating assistant review results, make important creative/scope decisions, test on real devices and approve significant changes. A stronger model does not remove the need for incremental testing and evidence.

## 14. Proposed production milestones

| Milestone | Outcome | Exit evidence |
|---|---|---|
| M0 — Repository truth | current architecture, dependencies, assets, saves and tests audited | current source map and reproducible baseline |
| M1 — Opening vertical slice | polished opening from existing temple into the first outdoor area | solo play, save/restore, mobile controls and measured performance |
| M2 — Core traversal/combat | both protagonists, bow, melee, first enemy and responsive mobile combat | physics, animation and combat tests on devices |
| M3 — RPG foundation | inventory, equipment, XP, abilities, quests and rewards | persistent progression and migration tests |
| M4 — Co-op vertical slice | invitation code, two characters, shared encounter and reconnect | two physical devices and real network tests |
| M5 — First complete region | settlement, NPCs, quests, wilderness, dungeons and faction activity | complete region playthrough solo and co-op |
| M6 — Further regions/story | additional regions, nodes, chapters and finale | performance, save and regression acceptance for each region |
| M7 — Release readiness | packaging, store compliance, accessibility, analytics/privacy and QA | signed release candidate and device matrix |

These milestones are a planning proposal. Before M3–M5 scope is fixed, create the integrated vertical slice described in `PRODUCTION-QA-RELEASE-PLAN.md`. Validate quest, map/navigation, HUD, one puzzle, one enemy, recovery, audio cues, save/load and two-device CO-OP in a deliberately small area. Order may change if dependency analysis or benchmark evidence justifies it.

## 15. Open decisions register

Must be resolved before the master plan is final:
1. Final story canon, character biographies, names and ending.
2. World map topology, region boundaries, traversal links and content scope.
3. Full-open-world versus large connected region streaming model.
4. Level cap, attributes, XP curve, skills, equipment and economy.
5. Adam's weapon identity and exact combat actions.
6. Mara's bow design, ammunition types and skill progression.
7. Factions, reputation and quest branching.
8. Day/night and weather gameplay impact.
9. Host-owned campaign/world state and individually owned player progression; two save slots per player (owner-approved).
10. Select and validate a backend: Colyseus prototype versus Nakama or another service; hosting cost and operational ownership.
11. Final save-slot semantics and cloud/local backup policy.
12. Android packaging: Capacitor prototype acceptance versus custom native shell/PWA.
13. WebGL2 baseline and whether WebGPU is worth a later isolated migration.
14. Minimum Android/WebView device requirements and measured performance budgets for all five graphics profiles.
15. MVP/release content, post-launch scope and asset provenance/licence reconciliation.
16. Quest system state model, branching depth, dialogue/cinematic/VO scope and co-op skip/late-join semantics.
17. World map/compass UX, reveal rules, fast travel, traversal times and regional activity density.
18. Full UI screen flows, visual design system, accessibility baseline and audio middleware/VO/music scope.
19. Damage/status vocabulary, healing, downed/revive, death/checkpoint penalties and difficulty/assist presets.
20. Co-op collaboration features: pings, partner markers, shared puzzle rules, party distance, late join and quick communication.
21. Puzzle grammar, hint ladder, codex scope, day/night/weather tier and post-story loop.
22. Vertical-slice content budget, MVP must/should/could scope, QA telemetry/privacy policy and release model.

## 16. Source documents and retained specialist references

The future final master plan should supersede conflicting design snapshots while linking specialist references that still contain useful implementation detail:
- `DOCUMENTATION-MIGRATION-MAP.md` — disposition and archive policy for the 46 existing Markdown files.
- `QUEST-NARRATIVE-PIPELINE.md` — quest data/state model, dialogue, cinematics, VO/localisation, onboarding and co-op quest semantics.
- `WORLD-EXPLORATION-PLAN.md` — map/navigation, region layout, exploration pacing, fast travel decision, NPC/world reactivity, time/weather, codex and post-story options.
- `ENVIRONMENTAL-PUZZLE-FRAMEWORK.md` — reusable puzzle grammar, hint ladder, solo/co-op rules, persistence and softlock QA.
- `UI-AUDIO-ACCESSIBILITY-PLAN.md` — whole-game information architecture, HUD/menus, audio direction, captions and accessibility.
- `PLAYER-RECOVERY-AND-COOP-EXPERIENCE.md` — damage/healing/death/difficulty and two-player collaboration design.
- `PRODUCTION-QA-RELEASE-PLAN.md` — vertical slice, MVP tiers, content templates, QA, telemetry, backend operations and release readiness.
- `CHARACTERS.md` and `CHARACTER-ASSET-PRODUCTION-PLAN.md` — current character assets, rig facts and planned Mara bow production.
- `BLENDER-ASSET-PIPELINE.md` — detailed asset standards.
- `MOBILE-COMBAT-CONTROLS.md`, `MOBILE-COMBAT-ADAPTER.md`, `MOBILE-COMBAT-PROTOTYPE-PLAN.md` — mobile combat UX and implementation boundary.
- `COMBAT-RULES-PROTOTYPE.md`, `CRYPTBOUND-SENTINEL.md` — isolated combat/enemy prototypes.
- `PROGRESSION.md` — current temple save keys and checkpoint compatibility.
- `ARCHITECTURE.md` and `TESTING.md` — active runtime map and concrete test procedures.
- `PERFORMANCE-RESEARCH.md`, `ASSET-AUDIT.md`, `AUDIT-2026-12-27.md`, `AUDIT-INTEGRATION.md`, `BASELINE-VERIFICATION.md` — dated historical evidence; not current target design authority.

---


## AAA comparison and planning gap register — 2026-12-29

**Purpose:** compare the current VELMORA V2 plan with documented design/production practices from selected AAA games. This is a gap audit, not a promise to reproduce their scope, fidelity, content volume or feature count.

**Comparison set and what it teaches**
- **Horizon Forbidden West (Guerrilla):** enemy readability and player choice in combat; settlements whose people, objects and culture belong to their environment; close collaboration between Living World, Narrative, Quest and Environment teams; character motivation and performance/cinematics. Sources: https://blog.playstation.com/2021/12/06/horizon-forbidden-west-outsmart-your-enemies/ ; https://blog.playstation.com/2021/11/22/horizon-forbidden-west-an-authentic-world/ ; https://blog.playstation.com/2023/10/04/horizon-forbidden-west-complete-edition-arrives-oct-6-on-ps5-bringing-the-characters-to-life/ ; https://www.guerrilla-games.com/read/guerrilla-spotlight-Idris-Grey-MacChruiteir
- **God of War Ragnarök (Santa Monica Studio):** accessibility must be designed across combat, camera, navigation, puzzle timing, captions, text/icon scale and motion settings—not just button remapping. Sources: https://www.playstation.com/en-sk/games/god-of-war-ragnarok/accessibility/ ; https://www.gdcvault.com/play/1028726/Breaking-Barriers-Combat-Accessibility-in
- **The Witcher 3 (CD Projekt RED):** economy, loot and character progression must make non-main-quest play rewarding; open-world production also includes dynamic environment/weather, PBR art pipeline, water/terrain rendering, memory and optimisation. Sources: https://gdcvault.com/play/1023867/The-Living-World-of-The ; https://history.siggraph.org/wp-content/uploads/2022/10/2015-Talks-Krzyscin_Building-the-World-of-The-Witcher-3-Wild-Hunt.pdf
- **Elden Ring (FromSoftware):** openness creates design challenges around exploration, boss placement, progression order and pacing; region and boss design should be conceived together, not as separate content lists. Source: https://blog.playstation.com/?p=359935
- **Red Dead Redemption 2 (Rockstar):** NPC interaction can react to contextual world/player state, showing how social interaction can make a world feel responsive. Source: https://www.rockstargames.com/newswire/article/9k1248838o7545/Red-Dead-Redemption-2-VG247-Interview
- **Cyberpunk 2077 (CD Projekt RED):** adaptive music/mixing needs an authoring system that can react to world regions, quests, scenes and dynamic encounters. Source: https://www.gdcvault.com/play/1034382/Mixing-Music-and-Mods-Cyberpunk

### High-priority gaps — define before production scope is locked

1. **Quest and narrative production system — MAJOR GAP.** The plan names main/side/faction quests but does not yet define a reusable quest structure: objective/state model, prerequisites, failure/abandon/retry, branching choices, consequences, rewards, quest journal/tracking, world-state dependencies, co-op eligibility and save ownership. Also missing is the narrative delivery pipeline: dialogue format, conversation states, cinematic/camera direction, facial/lip-sync expectations, voice-over, subtitles, localisation and skip/replay rules. Horizon's quest designers describe owning quests end-to-end while collaborating with narrative, environment, combat, cinematics and technical teams; VELMORA needs a smaller but explicit version of that pipeline.

2. **World navigation, density and pacing — MAJOR GAP.** Regions and landmarks are named, but the plan lacks a map/compass/navigation UX, landmark and route readability rules, discovery/reveal logic, fast-travel policy, traversal time targets, region gating, encounter/activity density targets and a method to pace exploration against story/boss progression. Elden Ring's own director identifies exploration freedom, boss placement and progression tempo as linked design challenges. Do not decide map size or add fast travel until the first region is greyboxed and playtested.

3. **Player onboarding, tutorials and feedback — MAJOR GAP.** There is no complete first-session/onboarding plan: teach movement, camera, interaction, stealth, bow/melee, puzzles, inventory, quests, co-op invite and save behaviour; teach one concept at a time in safe spaces; provide optional reminders and contextual prompts; define failure recovery and player feedback. The opening chapter exists as a story outline, but that is not yet a tutorial design.

4. **Full UI/UX product specification — MAJOR GAP.** Touch combat controls are documented, but the full game UX is not: title/menu flow, HUD states, map, quest journal, inventory/equipment, skill trees, crafting/vendor screens, dialogue, codex, co-op lobby/invite/party status, reconnect errors, pause/settings, confirmation and destructive-action flows. Define navigation hierarchy, screen states, safe areas, minimum touch targets, text scaling and feedback. Do not duplicate the existing touch-control document; create a product-wide UI/UX spec that links to it.

5. **Audio direction and implementation pipeline — MAJOR GAP.** No dedicated plan for music identity, adaptive music states, regional ambience, combat/boss transitions, spatial sound, weapon/creature Foley, voice-over, dialogue mixing, audio budgets/compression and accessibility captions/directional cues. Cyberpunk's GDC audio pipeline is a useful reference for authoring music and mix transitions tied to quests, scenes and dynamic encounters. Scope a mobile-friendly version, not a large proprietary audio engine.

6. **World reactivity and NPC interaction rules — PARTIAL GAP.** NPC schedules, wildlife, factions and events are mentioned, but their actual rules and consequences are not. Define what NPCs remember/react to (quest state, faction standing, time/weather, player actions), which reactions are authored versus systemic, how settlement routines work, and how the player can read those changes. RDR2 and Horizon show the value of context-sensitive behaviour and settlement identity. Use a small set of high-value reactions rather than simulating every resident deeply.

7. **Core survival/recovery and difficulty rules — MAJOR GAP.** Health exists in prototype combat rules, but the target design does not define healing/consumables, damage types/status effects, stagger/interrupt, downed/death, revive in co-op, checkpoint recovery, boss retry, difficulty options, encounter scaling or accessibility assists. Define these as one coherent damage/recovery/difficulty model before tuning XP and loot.

8. **CO-OP player experience — PARTIAL GAP.** Session creation, invites, player ownership and persistence are covered, but gameplay collaboration is not: shared puzzle roles, synchronized interactions, partner markers, pings/emotes/quick communication, revive/help rules, distance/leash policy, late join restrictions, quest eligibility when a player arrives mid-objective, and how the solo version handles the absent protagonist. Voice chat is optional and should not be assumed for the first release. Add only collaboration features that support two-player play on mobile.

9. **Production/content pipeline and scope — MAJOR GAP.** Milestones exist, but there is no release-sized content budget or repeatable content template for a region, quest, dungeon, enemy, boss, NPC, cinematic and reward. Missing: target counts/ranges, asset reuse rules, ownership/review responsibilities, definition of done, dependency graph, localisation/audio/art lead times, build cadence and a realistic MVP boundary. AAA talks show how cross-discipline teams and production pipelines shape content; VELMORA needs a solo/small-team scale version.

10. **QA, telemetry and live operations — MAJOR GAP.** Existing test notes cover selected browser/Android and co-op checks, but there is no complete QA strategy: test pyramid, regression suite, content validation, save corruption/migration tests, crash/performance telemetry, device compatibility matrix, playtest feedback capture, release candidate gates, rollback/hotfix plan and backend monitoring/backup/incident response. For an online Android game, include privacy/security, data retention and service-cost assumptions. Do not add a live-service cadence unless the product direction requires it.

### Medium-priority gaps — plan after the core loop is proven

11. **World time, weather and environmental simulation.** Day/night and weather are not specified. Decide whether they affect visibility, stealth, NPC schedules, wildlife, traversal and quest availability or are purely visual. If gameplay-relevant, specify performance and readability constraints. The Witcher 3 production talk is a useful reference for dynamic environments/weather, but VELMORA should only implement a limited system if it adds meaningful play.

12. **Environmental puzzle framework.** The Owl Eye, temples and puzzles exist as concepts, but no reusable puzzle grammar is defined: clue language, hint ladder, reset/undo, accessibility options, co-op simultaneity, persistence, softlock prevention and QA validation. Guerrilla's GDC Relic Ruins talk is a strong reference for setup, attraction, radial design and surprise. Source: https://www.guerrilla-games.com/tags/publication (GDC 2024 slides: https://media.gdcvault.com/gdc2024/Slides/GDC%2Bslide%2Bpresentations/Wewerinke_Daniel_CreatingEnvironmentalPuzzles.pdf).

13. **World codex, lore and discovery tracking.** The story has ancient civilisation/lore, but there is no player-facing codex/field journal, clue collection, map annotation or readable record of discovered history. Decide whether this is useful to the narrative and mobile UX before adding it.

14. **Post-story and replay loop.** The ending may permit continued exploration, but post-game state, remaining quests, boss rematches, challenge content, difficulty replay, new game plus or chapter replay are undefined. These are optional; first decide whether VELMORA is a finite premium campaign or needs longer-tail progression.

15. **Commercial and platform release model.** The plan does not state whether the Android release is premium, free-to-play, demo/early access or another model. This affects store compliance, save/account expectations, purchase restoration, privacy policy, age rating, support and patching. Do not design monetisation mechanics until the owner selects a model; avoid pay-to-win assumptions.

### Deliberately not required for VELMORA V2 now

Do not copy AAA scale for its own sake. A huge seamless map, hundreds of deeply simulated NPCs, mounts, procedural quest generation, romance, branching endings, photo mode, New Game Plus, voice chat, live-service seasons and large faction simulation are not automatic requirements. Each needs a clear player benefit, production cost and Android/network budget. The project should choose a polished, cohesive two-player campaign over a broad but shallow feature checklist.

### Audit conclusion

Current coverage is strongest in product identity, high-level world/story, combat principles, character progression proposals, co-op ownership, asset pipeline and Android performance risks. The largest planning holes are quest/narrative production, full UI/UX, onboarding, audio, world navigation/pacing, player recovery/difficulty, co-op collaboration, content production scope and end-to-end QA/release operations.

This register is a **PROPOSED planning backlog**, not owner-approved feature scope. Resolve it by priority and by a representative vertical slice. Keep one specialist document per deep system; the master plan should contain the decisions, scope and links, not duplicate every implementation detail.

## Review status

This draft consolidates current direction and repository facts, but it is not ready to be declared final. Major design decisions, technical choices, source citations for AAA research, repository link checks and the migration of conflicting legacy documents remain open. No old files should be deleted until their links and unique content are safely handled.


## AAA progression research notes — 2026-12-29

Research is used as design evidence, not as a requirement to copy another game's structure.

- BioWare's official Dragon Age: Dreadwolf design update describes cross-discipline skill-tree design and the principle that spending a skill point should create a clear, tangible player effect. Applied here: favour meaningful abilities/perks over trees made mostly of invisible percentage increments. https://blog.bioware.com/2023/02/23/bioware-community-update-all-by-design/
- Guerrilla's official Horizon Forbidden West developer discussion describes player choice across melee, weapons, outfits and skills, plus workbench upgrades that unlock perks/mod slots and synergies between skill-tree and equipment bonuses. Applied here: keep character identity clear and make equipment/skills interact without making one mandatory build. https://blog.playstation.com/2021/10/25/horizon-forbidden-west-master-aloys-new-abilities/
- CD Projekt Red's GDC 2016 talk on The Witcher 3 living world covers economy, loot and character progression as part of rewarding play beyond the main quest. Applied here: exploration, side content, loot and economy must reinforce each other rather than operate as disconnected reward tracks. https://www.gamedeveloper.com/design/video-the-living-world-of-i-the-witcher-3-the-wild-hunt-i-

Research limitation: these sources support high-level design principles, not VELMORA's exact XP curve, item drop rates, inventory capacity or mobile UI. Those values require a project-specific prototype and playtesting.


## AAA combat and enemy-design research notes — 2026-12-29

- Guerrilla Games' official Horizon Forbidden West developer discussion describes enemy roles communicated through silhouette, posture, motion and vocalisation; deliberate attack-intent windows; varied ranges, directions and timings; and investigation/search behaviours after disturbances or lost line of sight. Applied here: readable enemy intent, fair response windows, stealth-aware perception and varied encounter roles. https://blog.playstation.com/2021/12/06/horizon-forbidden-west-outsmart-your-enemies/
- Guerrilla's official machine-design discussion describes readable weak points/components and multiple tactical approaches to enemies, including using their behaviour and environment. Applied here: only add weak points when they are visually communicated and tactically meaningful. https://blog.playstation.com/2021/11/08/rebuilding-the-awe-inspiring-machines-of-horizon-forbidden-west/
- GDC's F.E.A.R. AI talk explains how a compact state machine can be combined with real-time action planning for squad behaviours such as suppression, flanking and coordinated search. Applied here: begin with the existing simple deterministic Sentinel state machine; add planning or squad coordination only when encounter complexity justifies the cost. https://www.gdcvault.com/play/1013282/Three-States-and-a
- GDC's God of War combat talk is a relevant reference for the relationship between camera perspective, enemy tracking and combat readability. Applied here: test enemy count and threat presentation against the actual mobile camera and screen, rather than importing a console-scale encounter density. https://www.youtube.com/watch?v=hE5tWF-Ou2k

These references support design principles, not a mandate to reproduce AAA systems. VELMORA should use the smallest reliable implementation that meets its two-player Android scope.



## GPT-6.3 implementation handoff and document routing

**Primary execution guide:** `GPT-6.3-IMPLEMENTATION-HANDOFF.md`. It contains the copy-ready prompt, source-of-truth hierarchy, autonomy boundaries, task-to-document routing and low-token workflow. Read it before beginning implementation.

The owner delegated the detailed first playable slice and ordinary technical/design decisions to GPT-6.3. The implementation agent must choose the slice and proceed; do not wait for the owner to design it or approve routine reversible decisions. Ask only for genuinely product-defining, irreversible, legal/privacy, commercial or conflicting decisions.

Specialist plan routing:
- Quest, dialogue, cinematics and onboarding → `QUEST-NARRATIVE-PIPELINE.md`.
- World geography, map, traversal, exploration and simulation → `WORLD-EXPLORATION-PLAN.md`.
- Environmental puzzles and Owl Eye → `ENVIRONMENTAL-PUZZLE-FRAMEWORK.md`.
- Menus, HUD, audio and accessibility → `UI-AUDIO-ACCESSIBILITY-PLAN.md`; combat touch detail remains in `MOBILE-COMBAT-CONTROLS.md`.
- Health, recovery, difficulty and co-op collaboration → `PLAYER-RECOVERY-AND-COOP-EXPERIENCE.md` plus relevant combat specs.
- Production, scope, QA, telemetry and release → `PRODUCTION-QA-RELEASE-PLAN.md`.
- Blender assets → `BLENDER-ASSET-PIPELINE.md` and `CHARACTER-ASSET-PRODUCTION-PLAN.md`.
- Existing runtime/performance → `ARCHITECTURE.md`, `PERFORMANCE-RESEARCH.md` and actual source/tests.

These plans are not a feature shopping list. GPT-6.3 selects what is necessary for a coherent, polished Android-first two-player RPG and defers unjustified complexity. Do not create another broad planning-only stage. All proposed systems remain PROPOSED until selected, implemented and tested.
