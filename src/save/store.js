import { CONFIG } from '../core/config.js';

const DEFAULT_SETTINGS = Object.freeze({
  locale: CONFIG.defaultLocale,
  quality: 'high',
  subtitleSize: 'md', // sm | md | lg
  sensitivity: 1.0,
  cameraShake: true,
  volMusic: 0.55,
  volSfx: 0.78,
  volDialogue: 0.85,
  protagonist: 'mara'
});

function finiteOr(value, fallback) {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function safeJsonParse(raw) {
  try {
    return { ok: true, value: JSON.parse(raw) };
  } catch {
    return { ok: false, value: null };
  }
}

export class SaveStore {
  loadSettings() {
    try {
      const raw = localStorage.getItem(CONFIG.settingsStorageKey);
      if (!raw) return { ...DEFAULT_SETTINGS };
      const parsed = safeJsonParse(raw);
      if (!parsed.ok || typeof parsed.value !== 'object' || !parsed.value) {
        return { ...DEFAULT_SETTINGS };
      }
      return {
        ...DEFAULT_SETTINGS,
        ...parsed.value,
        sensitivity: Math.max(0.4, Math.min(2.2, Number(parsed.value.sensitivity) || 1.0)),
        volMusic: Math.max(0, Math.min(1, Number(parsed.value.volMusic ?? DEFAULT_SETTINGS.volMusic))),
        volSfx: Math.max(0, Math.min(1, Number(parsed.value.volSfx ?? DEFAULT_SETTINGS.volSfx))),
        volDialogue: Math.max(0, Math.min(1, Number(parsed.value.volDialogue ?? DEFAULT_SETTINGS.volDialogue)))
      };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  saveSettings(settings) {
    try {
      localStorage.setItem(CONFIG.settingsStorageKey, JSON.stringify(settings));
    } catch (err) {
      console.warn('[SaveStore] Could not save settings:', err?.message);
    }
  }

  hasCampaignSave() {
    return this.loadCampaign() !== null;
  }

  saveCampaign(payload) {
    const doc = {
      schemaVersion: CONFIG.saveSchemaVersion,
      savedAt: Date.now(),
      chapter: 1,
      protagonist: payload.protagonist === 'adam' ? 'adam' : 'mara',
      checkpointId: String(payload.checkpointId || 'cp_camp'),
      player: {
        x: finiteOr(payload.player?.x, 0),
        y: finiteOr(payload.player?.y, 0),
        z: finiteOr(payload.player?.z, 6.2),
        yaw: finiteOr(payload.player?.yaw, Math.PI),
        health: Math.max(10, Math.min(CONFIG.player.maxHealth, finiteOr(payload.player?.health, CONFIG.player.maxHealth)))
      },
      questFlags: payload.questFlags || {},
      worldState: payload.worldState || {},
      inventory: payload.inventory || { items: [], clues: [] },
      playSeconds: Math.max(0, finiteOr(payload.playSeconds, 0))
    };

    try {
      localStorage.setItem(CONFIG.saveStorageKey, JSON.stringify(doc));
      return true;
    } catch (err) {
      console.warn('[SaveStore] Failed to persist campaign:', err?.message);
      return false;
    }
  }

  loadCampaign() {
    try {
      const raw = localStorage.getItem(CONFIG.saveStorageKey);
      if (!raw) return null;
      const parsed = safeJsonParse(raw);
      if (!parsed.ok || !parsed.value || typeof parsed.value !== 'object') {
        console.warn('[SaveStore] Corrupt campaign save detected — recovering safely.');
        localStorage.removeItem(CONFIG.saveStorageKey);
        return null;
      }
      const d = parsed.value;
      if (typeof d.schemaVersion !== 'number' || d.schemaVersion > CONFIG.saveSchemaVersion) {
        return null;
      }
      // Migration hook for future schema versions
      if (!d.player || !Number.isFinite(d.player.x) || !Number.isFinite(d.player.y) || !Number.isFinite(d.player.z) || !Number.isFinite(d.player.yaw)) {
        return null;
      }
      return d;
    } catch {
      return null;
    }
  }

  clearCampaign() {
    try {
      localStorage.removeItem(CONFIG.saveStorageKey);
    } catch {}
  }
}
