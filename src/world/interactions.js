/**
 * Smart Controls Context Resolver (strictly max 2 gameplay action slots).
 * Ranks eligible world interactions by distance, facing angle and state,
 * returning Slot A (primary context or Interact/Mantle) and Slot B (Jump or Crouch/Stealth).
 */
export class InteractionResolver {
  constructor() {
    this.interactables = []; // { id, pos, radius, labelKey, icon, priority, isAvailable, onInteract, hintKey }
  }

  register(item) {
    this.interactables.push(item);
    return item;
  }

  resolve(playerPos, playerYaw, playerState, localization, partnerDownedInfo = null) {
    let best = null;
    let bestScore = -Infinity;

    const fx = Math.sin(playerYaw);
    const fz = Math.cos(playerYaw);

    // Co-op revive takes highest priority when next to downed partner
    if (partnerDownedInfo && partnerDownedInfo.dist < 2.6) {
      best = {
        id: 'revive_partner',
        label: localization.t('action.revive'),
        icon: 'revive',
        onInteract: partnerDownedInfo.onRevive,
        worldPos: partnerDownedInfo.pos
      };
    } else {
      for (const it of this.interactables) {
        if (it.isAvailable && !it.isAvailable()) continue;
        const dx = it.pos.x - playerPos.x;
        const dy = it.pos.y - playerPos.y;
        const dz = it.pos.z - playerPos.z;
        const dist = Math.hypot(dx, dy, dz);
        if (dist > (it.radius || 2.8)) continue;
        const hDist = Math.hypot(dx, dz) || 1;
        const dot = (dx / hDist) * fx + (dz / hDist) * fz;
        const score = (it.priority || 1) * 2 - dist * 0.9 + dot * 1.1;
        if (score > bestScore) {
          bestScore = score;
          best = {
            id: it.id,
            label: localization.t(it.labelKey),
            icon: it.icon || 'interact',
            onInteract: it.onInteract,
            worldPos: it.pos,
            once: !!it.once
          };
        }
      }
    }

    // Build EXACTLY two Smart Control slots for mobile touch & compact desktop prompt
    let slotA;
    let slotB;

    if (playerState.traversalMode === 'rope') {
      best=playerState.ropeRelease?{id:'rope_release',label:localization.t('slice.rope_release')}:null;
      slotA=playerState.ropeRelease?{kind:'rope_release',label:localization.t('slice.rope_release'),keyHint:'E'}:{kind:'rope_none',label:'',keyHint:''};
      slotB={kind:'rope_none',label:'',keyHint:''};
    } else if (playerState.traversalMode === 'ledge') {
      slotA = { kind: 'mantle', label: localization.t('action.climb'), keyHint: 'SPACE' };
      slotB = { kind: 'drop', label: localization.t('action.drop'), keyHint: 'C' };
    } else if (best) {
      slotA = { kind: 'interact', label: best.label, keyHint: 'E', target: best };
      slotB = { kind: 'jump', label: localization.t('action.jump'), keyHint: 'SPACE' };
    } else {
      slotA = { kind: 'jump', label: localization.t('action.jump'), keyHint: 'SPACE' };
      slotB = {
        kind: 'crouch',
        label: localization.t(playerState.crouching ? 'action.stand' : 'action.crouch'),
        keyHint: 'C'
      };
    }

    return { activePrompt: best, slotA, slotB };
  }
}
