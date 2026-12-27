export class WorldStreaming {
  constructor() {
    this.sectors = []; // { id, group, minZ, maxZ, active }
  }

  registerSector(id, group, minZ, maxZ) {
    this.sectors.push({ id, group, minZ, maxZ, active: true });
  }

  update(playerZ) {
    const pad = 42;
    let activeSector = 'camp';
    for (const s of this.sectors) {
      const visible = playerZ >= s.minZ - pad && playerZ <= s.maxZ + pad;
      s.group.visible = visible;
      s.active = visible;
      if (playerZ >= s.minZ && playerZ <= s.maxZ) {
        activeSector = s.id;
      }
    }
    return activeSector;
  }
}
