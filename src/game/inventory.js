export class InventorySystem {
  constructor(events) {
    this.events = events;
    this.items = new Map();
    this.clues = new Map();
    this.resetDefaults();
  }

  resetDefaults() {
    this.items.clear();
    this.clues.clear();
    this.items.set('rope', { id: 'rope', category: 'equipment', nameKey: 'item.rope', qty: 1 });
    this.items.set('lantern', { id: 'lantern', category: 'equipment', nameKey: 'item.lantern', qty: 1 });
    this.items.set('bandage', { id: 'bandage', category: 'supplies', nameKey: 'item.bandage', qty: 2 });
  }

  addItem(id, category, nameKey, qty = 1) {
    const existing = this.items.get(id);
    if (existing) existing.qty += qty;
    else this.items.set(id, { id, category, nameKey, qty });
    this.events.emit('inventory:changed', this.serialize());
  }

  hasItem(id) {
    return (this.items.get(id)?.qty || 0) > 0;
  }

  consumeItem(id, qty = 1) {
    const existing = this.items.get(id);
    if (!existing || existing.qty < qty) return false;
    existing.qty -= qty;
    if (existing.qty <= 0) this.items.delete(id);
    this.events.emit('inventory:changed', this.serialize());
    return true;
  }

  addClue(id, titleKey, textKey) {
    if (this.clues.has(id)) return false;
    this.clues.set(id, { id, titleKey, textKey, foundAt: Date.now() });
    this.events.emit('clue:discovered', { id, titleKey, textKey });
    return true;
  }

  serialize() {
    return {
      items: [...this.items.values()],
      clues: [...this.clues.values()]
    };
  }

  restore(data) {
    if (!data || typeof data !== 'object') return;
    this.items.clear();
    this.clues.clear();
    if (Array.isArray(data.items)) {
      for (const it of data.items) {
        if (it?.id && typeof it.qty === 'number' && it.qty > 0) {
          this.items.set(it.id, { id: it.id, category: it.category || 'supplies', nameKey: it.nameKey || it.id, qty: Math.min(99, it.qty) });
        }
      }
    }
    if (Array.isArray(data.clues)) {
      for (const c of data.clues) {
        if (c?.id) this.clues.set(c.id, { id: c.id, titleKey: c.titleKey || c.id, textKey: c.textKey || '', foundAt: c.foundAt || Date.now() });
      }
    }
  }
}
