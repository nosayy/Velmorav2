import { FirstSliceProgress } from '../game/first-slice-progress.js?v=051';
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
  constructor(storage=null){this.storage=storage;}
  get backend(){return this.storage||globalThis.localStorage;}
  qa={writes:0,writeFailures:0,lastWrite:null};
  inspectCampaign(){
    try{
      const raw=this.backend.getItem(CONFIG.saveStorageKey);
      if(!raw)return {status:'missing',...this.qa};
      const parsed=safeJsonParse(raw),d=parsed.value;
      if(!parsed.ok||!d||typeof d!=='object')return {status:'corrupt',...this.qa};
      const checks={schema:Number.isInteger(d.schemaVersion)&&d.schemaVersion>0&&d.schemaVersion<=CONFIG.saveSchemaVersion,position:['x','y','z','yaw'].every(k=>Number.isFinite(d.player?.[k])),health:Number.isFinite(d.player?.health)&&d.player.health>=0&&d.player.health<=CONFIG.player.maxHealth,checkpoint:typeof d.checkpointId==='string',inventory:Array.isArray(d.inventory?.items)&&Array.isArray(d.inventory?.clues),questFlags:!!d.questFlags&&typeof d.questFlags==='object'&&!Array.isArray(d.questFlags),worldState:!!d.worldState&&typeof d.worldState==='object'&&!Array.isArray(d.worldState)};
      return {status:Object.values(checks).every(Boolean)?'valid':'invalid',checks,schemaVersion:d.schemaVersion,savedAt:d.savedAt,checkpointId:d.checkpointId,bytes:new Blob([raw]).size,...this.qa};
    }catch(e){return {status:'storage_error',error:e?.name||'Error',...this.qa};}
  }
  loadSettings() {
    try {
      const raw = this.backend.getItem(CONFIG.settingsStorageKey);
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
      this.backend.setItem(CONFIG.settingsStorageKey, JSON.stringify(settings));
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
      const raw=JSON.stringify(doc);
      const previous=this.backend.getItem(CONFIG.saveStorageKey);
      if(previous && !safeJsonParse(previous).ok) {
        this.backend.setItem(CONFIG.saveStorageKey+'.corrupt-backup',previous);
      }
      this.backend.setItem(CONFIG.saveStorageKey,raw);
      this.qa.writes++;this.qa.lastWrite={ok:true,at:Date.now(),readbackMatches:this.backend.getItem(CONFIG.saveStorageKey)===raw};
      return true;
    } catch (err) {
      this.qa.writeFailures++;this.qa.lastWrite={ok:false,at:Date.now(),error:err?.name||'Error'};
      console.warn('[SaveStore] Failed to persist campaign:', err?.message);
      return false;
    }
  }

  loadCampaign() {
    try {
      const raw = this.backend.getItem(CONFIG.saveStorageKey);
      if (!raw) return null;
      const parsed = safeJsonParse(raw);
      if (!parsed.ok || !parsed.value || typeof parsed.value !== 'object') {
        console.warn('[SaveStore] Corrupt campaign save detected — recovering safely.');
        // Preserve the original until a replacement is explicitly saved.
        return null;
      }
      const d = parsed.value;
      if (!Number.isInteger(d.schemaVersion) || d.schemaVersion < 1 || d.schemaVersion > CONFIG.saveSchemaVersion) {
        return null;
      }
      // Migration hook for future schema versions
      if (!d.player || !Number.isFinite(d.player.x) || !Number.isFinite(d.player.y) || !Number.isFinite(d.player.z) || !Number.isFinite(d.player.yaw)) {
        return null;
      }
      const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
      if(!record(d.questFlags)||!record(d.worldState)||!Array.isArray(d.inventory?.items)||!Array.isArray(d.inventory?.clues))return null;
      if(!Number.isFinite(d.player.health)||d.player.health<1||d.player.health>CONFIG.player.maxHealth||!Number.isFinite(d.playSeconds)||d.playSeconds<0)return null;
      return d;
    } catch {
      return null;
    }
  }

  // Separate preview slot protects the existing campaign from unfinished content.
  saveFirstSlice(progress){
    try{
      const snapshot=progress.snapshot();
      if(!new FirstSliceProgress().restore(snapshot))return false;
      this.backend.setItem(CONFIG.saveStorageKey+'.first-slice',JSON.stringify({version:2,snapshot}));
      return true;
    }catch{return false;}
  }

  loadFirstSlice(){
    try{
      const doc=JSON.parse(this.backend.getItem(CONFIG.saveStorageKey+'.first-slice')||'null');
      if(![1,2].includes(doc?.version))return null;
      // The old prototype stored a switch activation as a completed rescue.
      if(doc.version===1){
        const m=doc.snapshot.missions;
        if(Object.keys(m).some(k=>!['distress','forest_route','rescue'].includes(k)))return null;
        if(Object.hasOwn(m,'rescue')){m.station_access=m.rescue;delete m.rescue;}
      }
      const progress=new FirstSliceProgress();
      return progress.restore(doc.snapshot)?progress:null;
    }catch{return null;}
  }

  clearCampaign() {
    try {
      this.backend.removeItem(CONFIG.saveStorageKey);
    } catch {}
  }
}
