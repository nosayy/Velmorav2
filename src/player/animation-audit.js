/**
 * Honest animation clip inventory and runtime coverage audit for VELMORA Chapter 1.
 * Maps every required adventure state against the loaded Rocketbox clip names without
 * claiming procedural blends or missing mocap actions are finished native clips.
 */
export const ANIMATION_STATE_MATRIX = Object.freeze([
  // Locomotion & stance
  { state: 'idle', category: 'locomotion', clips: ['idle'], fallback: ['idle_breathe'], note: 'Rocketbox native idle loop' },
  { state: 'idle_look_around', category: 'locomotion', clips: ['idle_look_around'], fallback: ['idle'], note: 'Idle variation' },
  { state: 'stroll', category: 'locomotion', clips: ['stroll'], fallback: ['walk'], note: 'Slow walk / cautious move' },
  { state: 'walk', category: 'locomotion', clips: ['walk'], fallback: [], note: 'Primary 1:1 speed-matched locomotion' },
  { state: 'sprint', category: 'locomotion', clips: [], fallback: ['walk'], note: 'Accelerated walk + spine lean; no native sprint clip' },
  { state: 'brake_turn', category: 'locomotion', clips: [], fallback: ['walk', 'idle'], note: 'Handled via turnBank tilt & blend rate; no native stop/pivot clip' },
  { state: 'strafe_back', category: 'locomotion', clips: [], fallback: ['walk', 'stroll'], note: 'No dedicated strafe/backpedal mocap clip' },
  { state: 'crouch_idle', category: 'stance', clips: ['crouch_idle'], fallback: ['idle_breathe'], note: 'Native Rocketbox crouch-idle mocap' },
  { state: 'crouch_walk', category: 'stance', clips: [], fallback: ['crouch_idle', 'stroll'], note: 'Distance-driven two-bone IK over crouch idle, no native crouch walk' },
  { state: 'crawl', category: 'stance', clips: [], fallback: [], note: 'Missing dedicated prone/crawl mocap clip' },

  // Air & traversal
  { state: 'jump_air', category: 'traversal', clips: [], fallback: ['crouch_idle', 'walk', 'idle'], note: 'Blended airborne pose; no native jump/fall clip' },
  { state: 'land_hard', category: 'traversal', clips: [], fallback: [], note: 'Missing dedicated landing/roll mocap clip' },
  { state: 'ledge_hang', category: 'traversal', clips: [], fallback: ['work_table', 'crouch_idle'], note: 'Blended reach pose; no native ledge-hang clip' },
  { state: 'mantle', category: 'traversal', clips: [], fallback: ['crouch_idle', 'work_table'], note: 'Blended pull-up pose; no native mantle clip' },
  { state: 'ladder', category: 'traversal', clips: [], fallback: [], note: 'Deck deployed horizontally; no vertical ladder climb clip' },
  { state: 'rope', category: 'traversal', clips: [], fallback: ['work_table', 'crouch_idle'], note: 'Blended cliff-brace rope pose; no native rope mocap clip' },
  { state: 'swim', category: 'traversal', clips: [], fallback: [], note: 'Not implemented in Chapter 1' },

  // Interactions & combat
  { state: 'interact', category: 'action', clips: ['work_table'], fallback: ['idle'], note: 'Rocketbox work_table clip' },
  { state: 'bow_aim', category: 'combat', clips: [], fallback: ['work_table', 'stroll', 'idle'], note: 'Blended upper-body draw stance; no native bow mocap' },
  { state: 'bow_release', category: 'combat', clips: [], fallback: [], note: 'Missing dedicated bow release mocap clip' },
  { state: 'melee_strike', category: 'combat', clips: [], fallback: [], note: 'Missing dedicated melee strike mocap clip' },
  { state: 'deflect_block', category: 'combat', clips: [], fallback: [], note: 'Missing dedicated parry/deflect mocap clip' },
  { state: 'dodge', category: 'combat', clips: [], fallback: ['walk'], note: 'Uses sprint locomotion; no dedicated dodge roll clip' },
  { state: 'hit_react', category: 'combat', clips: [], fallback: [], note: 'Missing dedicated hit stagger mocap clip' },
  { state: 'downed', category: 'combat', clips: [], fallback: ['crouch_idle', 'idle_breathe'], note: 'Blended crouch slump; no native downed/death clip' },

  // NPCs (still silhouette rigs, not skeletal GLBs)
  { state: 'npc_technician', category: 'npc', clips: [], fallback: [], note: 'Multi-part silhouette rig; final skeletal GLB pending' },
  { state: 'npc_guard', category: 'npc', clips: [], fallback: [], note: 'Multi-part silhouette rig; final skeletal GLB pending' }
].map((entry) => Object.freeze({
  ...entry,
  clips: Object.freeze(entry.clips),
  fallback: Object.freeze(entry.fallback)
})));

/**
 * Classifies each required animation state against actually loaded clip names:
 *  - 'native': dedicated clip present
 *  - 'blended': fallback blend available from loaded clips
 *  - 'missing': no native or fallback clip present
 */
export function auditAnimationCoverage(availableClips = []) {
  const available = new Set(availableClips.map((n) => String(n).toLowerCase()));
  const entries = ANIMATION_STATE_MATRIX.map((item) => {
    const hasNative = item.clips.length > 0 && item.clips.every((c) => available.has(c));
    const hasFallback = item.fallback.length > 0 && item.fallback.every((c) => available.has(c));
    const status = hasNative ? 'native' : hasFallback ? 'blended' : 'missing';
    return {
      state: item.state,
      category: item.category,
      status,
      note: item.note
    };
  });

  const summary = {
    total: entries.length,
    native: entries.filter((e) => e.status === 'native').length,
    blended: entries.filter((e) => e.status === 'blended').length,
    missing: entries.filter((e) => e.status === 'missing').length,
    missingStates: entries.filter((e) => e.status === 'missing').map((e) => e.state),
    blendedStates: entries.filter((e) => e.status === 'blended').map((e) => e.state),
    loadedClips: [...available].sort()
  };

  return { summary, entries };
}
