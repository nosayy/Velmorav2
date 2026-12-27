import { CONFIG } from '../core/config.js';
import { ProtocolValidator } from './protocol.js';

function randomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export class PeerTransport {
  constructor(events) {
    this.events = events;
    this.validator = new ProtocolValidator();

    this.peer = null;
    this.conn = null;
    this.isHost = false;
    this.roomCode = '';
    this.connected = false;
    this.status = 'solo'; // solo | connecting | waiting | connected | disconnected | error
    this._stateSeq = 0;
  }

  _ensurePeerGlobal() {
    if (typeof window.Peer !== 'function') {
      throw new Error('PeerJS library is unavailable (offline or blocked CDN).');
    }
  }

  async hostRoom() {
    this.destroy();
    this._ensurePeerGlobal();
    this.isHost = true;
    this.roomCode = randomCode();
    this.status = 'waiting';
    this.events.emit('net:status', { status: this.status, roomCode: this.roomCode });

    return new Promise((resolve, reject) => {
      const peerId = CONFIG.net.roomPrefix + this.roomCode;
      const peer = new window.Peer(peerId);
      this.peer = peer;

      const timer = setTimeout(() => {
        if (this.status === 'waiting') resolve({ roomCode: this.roomCode });
      }, 2500);

      peer.on('open', () => {
        clearTimeout(timer);
        resolve({ roomCode: this.roomCode });
      });

      peer.on('connection', (conn) => {
        this._attachConnection(conn);
      });

      peer.on('error', (err) => {
        clearTimeout(timer);
        this.status = 'error';
        this.events.emit('net:status', { status: 'error', error: err?.message || 'Peer error' });
        reject(err);
      });
    });
  }

  async joinRoom(code) {
    const clean = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    if (clean.length !== 4) throw new Error('Enter a valid 4-character room code.');
    this.destroy();
    this._ensurePeerGlobal();

    this.isHost = false;
    this.roomCode = clean;
    this.status = 'connecting';
    this.events.emit('net:status', { status: this.status, roomCode: clean });

    return new Promise((resolve, reject) => {
      const peer = new window.Peer();
      this.peer = peer;

      const timer = setTimeout(() => {
        if (!this.connected) {
          this.status = 'error';
          this.events.emit('net:status', { status: 'error', error: 'Connection timed out (NAT/TURN restriction possible).' });
          reject(new Error('Connection timed out.'));
        }
      }, CONFIG.net.connectTimeoutMs);

      peer.on('open', () => {
        const conn = peer.connect(CONFIG.net.roomPrefix + clean, { reliable: true });
        this._attachConnection(conn, () => {
          clearTimeout(timer);
          resolve({ roomCode: clean });
        });
      });

      peer.on('error', (err) => {
        clearTimeout(timer);
        this.status = 'error';
        this.events.emit('net:status', { status: 'error', error: err?.message || 'Could not reach host.' });
        reject(err);
      });
    });
  }

  _attachConnection(conn, onOpenCb) {
    if (this.conn) {
      try { this.conn.close(); } catch {}
    }
    this.conn = conn;
    this.validator.reset();

    conn.on('open', () => {
      this.connected = true;
      this.status = 'connected';
      this.events.emit('net:status', { status: 'connected', roomCode: this.roomCode, isHost: this.isHost });
      this.events.emit('net:peer_connected', { isHost: this.isHost });
      onOpenCb?.();
    });

    conn.on('data', (raw) => {
      try {
        const valid = this.validator.validateIncoming(raw);
        if (!valid) return;
        this.events.emit(`net:${valid.type}`, valid.p);
      } catch (err) {
        console.warn('[Transport] Ignored malformed packet:', err?.message);
      }
    });

    conn.on('close', () => {
      this.connected = false;
      this.status = 'disconnected';
      this.events.emit('net:status', { status: 'disconnected', roomCode: this.roomCode });
      this.events.emit('net:peer_disconnected');
    });

    conn.on('error', (err) => {
      console.warn('[Transport] Connection error:', err?.message);
    });
  }

  sendState(state) {
    if (!this.connected || !this.conn) return;
    const msg = this.validator.encode('state', ++this._stateSeq, state);
    if (!msg) return;
    try { this.conn.send(msg); } catch {}
  }

  sendEvent(name, data = {}) {
    if (!this.connected || !this.conn) return;
    const msg = this.validator.encode('event', this.validator.nextSeq(), { name, data });
    if (!msg) return;
    try { this.conn.send(msg); } catch {}
  }

  sendSnapshot(snapshot) {
    if (!this.connected || !this.conn) return;
    const msg = this.validator.encode('snapshot', this.validator.nextSeq(), snapshot);
    if (!msg) return;
    try { this.conn.send(msg); } catch {}
  }

  destroy() {
    this.connected = false;
    this.status = 'solo';
    this.roomCode = '';
    if (this.conn) {
      try { this.conn.close(); } catch {}
      this.conn = null;
    }
    if (this.peer) {
      try { this.peer.destroy(); } catch {}
      this.peer = null;
    }
    this.validator.reset();
    this.events.emit('net:status', { status: 'solo' });
  }
}
