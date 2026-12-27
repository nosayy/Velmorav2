import { CONFIG } from '../core/config.js';
import { CHAPTER_ONE_LAYOUT } from '../world/chapter-layout.js';

// Keep legacy coordinates valid while supporting the proposed chapter blockout.
const bounds = CHAPTER_ONE_LAYOUT.bounds;

const ALLOWED_TYPES = new Set(['state', 'event', 'snapshot', 'ping', 'pong']);

export function clampNum(val, min, max, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export class ProtocolValidator {
  constructor() {
    this._seenEventSeq = new Set();
    this._lastStateSeq = -1;
    this._eventCounter = 0;
  }

  nextSeq() {
    this._eventCounter += 1;
    return this._eventCounter;
  }

  reset() {
    this._seenEventSeq.clear();
    this._lastStateSeq = -1;
    this._eventCounter = 0;
  }

  encode(type, seq, payload) {
    if (!ALLOWED_TYPES.has(type)) return null;
    const msg = { v: 1, type, seq, t: Date.now(), p: payload };
    const json = JSON.stringify(msg);
    if (json.length > CONFIG.net.maxPacketBytes) return null;
    return msg;
  }

  validateIncoming(raw) {
    if (!raw || typeof raw !== 'object') return null;
    if (raw.v !== 1 || !ALLOWED_TYPES.has(raw.type)) return null;
    const seq = Number(raw.seq);
    if (!Number.isInteger(seq) || seq < 0) return null;

    if (raw.type === 'state') {
      if (seq <= this._lastStateSeq) return null;
      const p = raw.p;
      if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
      this._lastStateSeq = seq;
      return {
        type: 'state',
        seq,
        p: {
          x: clampNum(p.x, bounds.minX, bounds.maxX, 0),
          y: clampNum(p.y, -40, 60, 0),
          z: clampNum(p.z, bounds.minZ, Math.max(50,bounds.maxZ), 0),
          yaw: clampNum(p.yaw, -Math.PI * 4, Math.PI * 4, 0),
          speed: clampNum(p.speed, 0, 12, 0),
          crouch: !!p.crouch,
          grounded: !!p.grounded,
          downed: !!p.downed,
          protagonist: p.protagonist === 'adam' ? 'adam' : 'mara',
          hp: clampNum(p.hp, 0, 100, 100)
        }
      };
    }

    if (raw.type === 'event') {
      if (this._seenEventSeq.has(seq)) return null; // duplicate rejection
      this._seenEventSeq.add(seq);
      if (this._seenEventSeq.size > 400) {
        const first = this._seenEventSeq.values().next().value;
        this._seenEventSeq.delete(first);
      }
      if (!raw.p || typeof raw.p.name !== 'string') return null;
      return { type: 'event', seq, p: { name: raw.p.name, data: raw.p.data || {} } };
    }

    if (raw.type === 'snapshot') {
      return { type: 'snapshot', seq, p: raw.p || {} };
    }

    return { type: raw.type, seq, p: raw.p || {} };
  }
}
