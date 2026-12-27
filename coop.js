(function () {
  window.SOLARIS = window.SOLARIS || {};

  var ID_PREFIX = 'solaris-vault-';
  var CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var SEND_INTERVAL_MS = 55; // ~18 Hz compact JSON updates

  function randomCode() {
    var out = '';
    for (var i = 0; i < 4; i++) {
      out += CHARS.charAt(Math.floor(Math.random() * CHARS.length));
    }
    return out;
  }

  function sanitizeCode(raw) {
    return String(raw || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 4);
  }

  function shortestAngleLerp(current, target, alpha) {
    var diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return current + diff * alpha;
  }

  var state = {
    mode: 'solo',          // 'solo' | 'host' | 'join'
    peer: null,
    conn: null,
    roomCode: '',
    connected: false,
    statusText: 'Solo',
    lastSendTime: 0,
    partner: {
      present: false,
      x: 1.5,
      y: 0.1,
      z: 4.5,
      rotY: Math.PI,
      anim: 'idle',
      hp: 3,
      seals: 0,
      relics: 0,
      downed: false,
      grapple: false,
      gx: 0,
      gy: 0,
      gz: 0,
      targetX: 1.5,
      targetY: 0.1,
      targetZ: 4.5,
      targetRotY: Math.PI,
      lastPacketAt: 0
    },
    onStatusChange: null,
    onEvent: null
  };

  function setStatus(text) {
    state.statusText = text;
    if (typeof state.onStatusChange === 'function') {
      try {
        state.onStatusChange(text, state.connected, state.roomCode);
      } catch (e) {}
    }
  }

  function safeSend(payload) {
    if (!state.conn || !state.connected) return;
    try {
      state.conn.send(payload);
    } catch (e) {}
  }

  function attachConnection(conn) {
    if (state.conn && state.conn !== conn) {
      try { state.conn.close(); } catch (e) {}
    }
    state.conn = conn;

    conn.on('open', function () {
      state.connected = true;
      state.partner.present = true;
      state.partner.lastPacketAt = performance.now();
      setStatus('Partner Connected');
      // Tell partner we are connected
      if (typeof state.onEvent === 'function') {
        try { state.onEvent({ k: 'partner_joined' }); } catch (e) {}
      }
    });

    conn.on('data', function (data) {
      try {
        if (!data || typeof data !== 'object') return;
        if (data.t === 's') {
          var p = state.partner;
          p.present = true;
          p.lastPacketAt = performance.now();
          if (typeof data.x === 'number') p.targetX = data.x;
          if (typeof data.y === 'number') p.targetY = data.y;
          if (typeof data.z === 'number') p.targetZ = data.z;
          if (typeof data.r === 'number') p.targetRotY = data.r;
          if (typeof data.a === 'string') p.anim = data.a;
          if (typeof data.hp === 'number') p.hp = data.hp;
          if (typeof data.se === 'number') p.seals = data.se;
          if (typeof data.re === 'number') p.relics = data.re;
          p.downed = Boolean(data.d);
          p.grapple = Boolean(data.g);
          if (p.grapple) {
            p.gx = Number(data.gx) || 0;
            p.gy = Number(data.gy) || 0;
            p.gz = Number(data.gz) || 0;
          }
        } else if (data.t === 'e' && typeof state.onEvent === 'function') {
          state.onEvent(data);
        }
      } catch (e) {
        // Ignore malformed packets to keep co-op resilient
      }
    });

    conn.on('close', function () {
      state.connected = false;
      state.partner.present = false;
      setStatus(state.mode === 'host' ? 'Partner Left · Waiting…' : 'Disconnected');
      if (typeof state.onEvent === 'function') {
        try { state.onEvent({ k: 'partner_left' }); } catch (e) {}
      }
    });

    conn.on('error', function () {
      state.connected = false;
      setStatus('Connection Issue');
    });
  }

  function destroyPeer() {
    if (state.conn) {
      try { state.conn.close(); } catch (e) {}
      state.conn = null;
    }
    if (state.peer) {
      try { state.peer.destroy(); } catch (e) {}
      state.peer = null;
    }
    state.connected = false;
    state.partner.present = false;
  }

  function hostRoom(callbacks) {
    destroyPeer();
    state.mode = 'host';
    if (callbacks) {
      state.onStatusChange = callbacks.onStatusChange || state.onStatusChange;
      state.onEvent = callbacks.onEvent || state.onEvent;
    }

    if (typeof window.Peer !== 'function') {
      setStatus('PeerJS unavailable (offline?)');
      return '';
    }

    state.roomCode = randomCode();
    var peerId = ID_PREFIX + state.roomCode;
    setStatus('Creating room ' + state.roomCode + '…');

    try {
      var peer = new window.Peer(peerId, { debug: 0 });
      state.peer = peer;

      peer.on('open', function () {
        setStatus('Waiting for partner…');
      });

      peer.on('connection', function (incoming) {
        attachConnection(incoming);
      });

      peer.on('error', function (err) {
        if (err && err.type === 'unavailable-id') {
          // Retry with a new code
          hostRoom(callbacks);
        } else {
          setStatus('Room error — retry or play Solo');
        }
      });

      peer.on('disconnected', function () {
        setStatus('Signaling disconnected');
      });
    } catch (e) {
      setStatus('Could not start co-op');
    }
    return state.roomCode;
  }

  function joinRoom(rawCode, callbacks) {
    var code = sanitizeCode(rawCode);
    if (code.length !== 4) {
      setStatus('Enter a 4-character code');
      return false;
    }
    destroyPeer();
    state.mode = 'join';
    state.roomCode = code;
    if (callbacks) {
      state.onStatusChange = callbacks.onStatusChange || state.onStatusChange;
      state.onEvent = callbacks.onEvent || state.onEvent;
    }

    if (typeof window.Peer !== 'function') {
      setStatus('PeerJS unavailable (offline?)');
      return false;
    }

    setStatus('Connecting to ' + code + '…');

    try {
      var peer = new window.Peer({ debug: 0 });
      state.peer = peer;

      var connectTimeout = setTimeout(function () {
        if (!state.connected) {
          setStatus('Room not found or timed out');
        }
      }, 10000);

      peer.on('open', function () {
        try {
          var conn = peer.connect(ID_PREFIX + code, { reliable: true });
          conn.on('open', function () {
            clearTimeout(connectTimeout);
          });
          attachConnection(conn);
        } catch (e) {
          clearTimeout(connectTimeout);
          setStatus('Could not reach host');
        }
      });

      peer.on('error', function () {
        clearTimeout(connectTimeout);
        setStatus('Room not found or unavailable');
      });
    } catch (e) {
      setStatus('Connection failed');
      return false;
    }
    return true;
  }

  function setSolo() {
    destroyPeer();
    state.mode = 'solo';
    state.roomCode = '';
    setStatus('Solo');
  }

  function sendPlayerState(local) {
    if (!state.connected) return;
    var now = performance.now();
    if (now - state.lastSendTime < SEND_INTERVAL_MS) return;
    state.lastSendTime = now;

    safeSend({
      t: 's',
      x: Math.round(local.x * 100) / 100,
      y: Math.round(local.y * 100) / 100,
      z: Math.round(local.z * 100) / 100,
      r: Math.round(local.rotY * 100) / 100,
      a: local.anim,
      hp: local.hp,
      se: local.seals,
      re: local.relics,
      d: local.downed ? 1 : 0,
      g: local.grapple ? 1 : 0,
      gx: local.gx ? Math.round(local.gx * 10) / 10 : 0,
      gy: local.gy ? Math.round(local.gy * 10) / 10 : 0,
      gz: local.gz ? Math.round(local.gz * 10) / 10 : 0
    });
  }

  function sendEvent(kind, data) {
    if (!state.connected) return;
    var payload = { t: 'e', k: kind };
    if (data) {
      var keys = Object.keys(data);
      for (var i = 0; i < keys.length; i++) {
        payload[keys[i]] = data[keys[i]];
      }
    }
    safeSend(payload);
  }

  function updatePartnerInterpolation(dt) {
    var p = state.partner;
    if (!p.present) return;
    var alpha = 1 - Math.exp(-12 * Math.min(dt, 0.05));
    p.x += (p.targetX - p.x) * alpha;
    p.y += (p.targetY - p.y) * alpha;
    p.z += (p.targetZ - p.z) * alpha;
    p.rotY = shortestAngleLerp(p.rotY, p.targetRotY, alpha);
  }

  window.SOLARIS.coop = {
    state: state,
    hostRoom: hostRoom,
    joinRoom: joinRoom,
    setSolo: setSolo,
    destroyPeer: destroyPeer,
    sendPlayerState: sendPlayerState,
    sendEvent: sendEvent,
    updatePartnerInterpolation: updatePartnerInterpolation,
    isCoop: function () {
      return state.mode === 'host' || state.mode === 'join';
    },
    isConnected: function () {
      return state.connected;
    },
    isHost: function () {
      return state.mode === 'host';
    },
    getPartner: function () {
      return state.partner;
    },
    setCallbacks: function (cb) {
      if (cb.onStatusChange) state.onStatusChange = cb.onStatusChange;
      if (cb.onEvent) state.onEvent = cb.onEvent;
    },
    copyRoomCode: function () {
      if (!state.roomCode) return Promise.resolve(false);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(state.roomCode).then(
          function () { return true; },
          function () { return false; }
        );
      }
      return Promise.resolve(false);
    }
  };
})();
