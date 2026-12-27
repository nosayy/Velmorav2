/**
 * Grounded Encounter & Hazard System (COMBAT.md)
 * Supports environmental hazards (rockslide, falls), healing supplies,
 * and future scavenger stealth/cover alert states without arcade wave spam.
 */
export class CombatHazardSystem {
  constructor(events) {
    this.events = events;
    this.alertState = 'calm'; // calm | investigating | combat
    this.recoverTimer = 0;
  }

  applyHazardDamage(player, amount, source = 'rockslide') {
    player.damage(amount, source);
    this.recoverTimer = 1.2;
  }

  useBandage(player, inventory) {
    if (player.downed || player.health >= 100) return false;
    if (!inventory.consumeItem('bandage', 1)) return false;
    player.heal(45);
    this.events.emit('player:used_bandage');
    return true;
  }

  update(dt, player) {
    if (this.recoverTimer > 0) this.recoverTimer = Math.max(0, this.recoverTimer - dt);
    // Subtle slow recovery once out of immediate danger
    if (!player.downed && this.recoverTimer <= 0 && player.health > 0 && player.health < 40) {
      player.health = Math.min(40, player.health + dt * 2.2);
    }
  }
}
