export class WorldStreaming {
  constructor() {
    this.transitions = 0;
    this.sectors = []; // { id, group, minZ, maxZ, active }
  }

  registerSector(id, group, minZ, maxZ) {
    this.sectors.push({ id, group, minZ, maxZ, active: true });
  }

  getDiagnostics() {
    return {transitions:this.transitions,sectors:this.sectors.map(s=>({id:s.id,visible:s.group.visible,minZ:s.minZ,maxZ:s.maxZ}))};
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
}
