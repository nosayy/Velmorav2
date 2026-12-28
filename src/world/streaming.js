export class WorldStreaming {
  constructor() {
    this.transitions = 0;
    this.detailTransitions = 0;
    this.sectors = []; // { id, group, minZ, maxZ, active }
    this.details = []; // { id, object, x, z, maxDist, hysteresis, visible }
    this.chunks = []; // { id, object, minZ, maxZ, pad, hysteresis, visible }
  }

  registerSector(id, group, minZ, maxZ) {
    this.sectors.push({ id, group, minZ, maxZ, active: true });
  }

  /**
   * Registers a decorative prop/fern/scree cluster for 2D distance culling with hysteresis
   * so small high-overdraw groups vanish smoothly outside player sight range without flickering.
   */
  registerDetail(id, object, x, z, maxDist = 55, hysteresis = 8) {
    if (!object) return;
    this.details.push({ id, object, x, z, maxDist, hysteresis, visible: true });
  }

  registerChunk(id, object, minZ, maxZ, pad = 72, hysteresis = 10) {
    if (!object) return;
    this.chunks.push({ id, object, minZ, maxZ, pad, hysteresis, visible: true });
  }

  getDiagnostics() {
    return {
      transitions: this.transitions,
      detailTransitions: this.detailTransitions,
      detailVisible: this.details.filter((d) => d.visible).length,
      detailTotal: this.details.length,
      chunksVisible: this.chunks.filter((c) => c.visible).length,
      chunksTotal: this.chunks.length,
      sectors: this.sectors.map((s) => ({
        id: s.id,
        visible: s.group.visible,
        minZ: s.minZ,
        maxZ: s.maxZ
      }))
    };
  }

  update(playerZ) {
    // Keep the existing activation range; retain sectors for an extra 8m on exit.
    const pad = 42;
    let activeSector = 'camp';
    for (const s of this.sectors) {
      const margin = pad + (s.active ? 8 : 0);
      const visible = playerZ >= s.minZ - margin && playerZ <= s.maxZ + margin;
      if (s.active !== visible) {
        s.group.visible = visible;
        s.active = visible;
        this.transitions++;
      }
      if (playerZ >= s.minZ && playerZ <= s.maxZ) {
        activeSector = s.id;
      }
    }
    return activeSector;
  }

  updateDetails(playerX, playerZ) {
    for (const d of this.details) {
      const dist = Math.hypot(playerX - d.x, playerZ - d.z);
      const threshold = d.visible ? d.maxDist + d.hysteresis : d.maxDist;
      const visible = dist <= threshold;
      if (d.visible !== visible) {
        d.object.visible = visible;
        d.visible = visible;
        this.detailTransitions++;
      }
    }
    for (const c of this.chunks) {
      const margin = c.pad + (c.visible ? c.hysteresis : 0);
      const visible = playerZ >= c.minZ - margin && playerZ <= c.maxZ + margin;
      if (c.visible !== visible) {
        c.object.visible = visible;
        c.visible = visible;
        this.detailTransitions++;
      }
    }
  }
}
