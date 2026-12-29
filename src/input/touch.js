/**
 * Smart Controls Touch Layer (Android landscape first):
 * - ONE left movement joystick
 * - Right-side camera drag
 * - MAXIMUM TWO contextual gameplay action slots (Slot A / Slot B)
 * Handles multi-touch tracking, touchcancel, blur, and orientation resize cleanly.
 */
export class TouchInput {
  constructor(rootEl, { onLook }) {
    this.rootEl = rootEl;
    this.onLook = onLook;

    this.joyEl = rootEl.querySelector('#touch-joystick');
    this.knobEl = rootEl.querySelector('#touch-knob');
    this.lookZoneEl = rootEl.querySelector('#touch-look-zone');
    this.slotAEl = rootEl.querySelector('#touch-slot-a');
    this.slotBEl = rootEl.querySelector('#touch-slot-b');

    this._moveId = null;
    this._moveOrigin = { x: 0, y: 0 };
    this._moveVec = { x: 0, y: 0 };
    this._moveMag = 0;

    this._lookId = null;
    this._lookLast = { x: 0, y: 0 };

    this._slotAQueued = false;
    this._slotBQueued = false;
    this._visible = false;

    this._bind();
  }

  _bind() {
    const onJoyStart = (e) => {
      if (!this._visible || this._moveId !== null) return;
      const t = e.changedTouches[0];
      if (!t) return;
      e.preventDefault();
      this._moveId = t.identifier;
      const rect = this.joyEl.getBoundingClientRect();
      this._moveOrigin = { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.5 };
      this._updateJoy(t.clientX, t.clientY);
    };

    const onJoyMove = (e) => {
      if (this._moveId === null) return;
      for (const t of e.changedTouches) {
        if (t.identifier === this._moveId) {
          e.preventDefault();
          this._updateJoy(t.clientX, t.clientY);
          break;
        }
      }
    };

    const onJoyEnd = (e) => {
      if (this._moveId === null) return;
      for (const t of e.changedTouches) {
        if (t.identifier === this._moveId) {
          this._resetJoy();
          break;
        }
      }
    };

    const onLookStart = (e) => {
      if (!this._visible || this._lookId !== null) return;
      const t = e.changedTouches[0];
      if (!t) return;
      e.preventDefault();
      this._lookId = t.identifier;
      this._lookLast = { x: t.clientX, y: t.clientY };
    };

    const onLookMove = (e) => {
      if (this._lookId === null) return;
      for (const t of e.changedTouches) {
        if (t.identifier === this._lookId) {
          e.preventDefault();
          const dx = t.clientX - this._lookLast.x;
          const dy = t.clientY - this._lookLast.y;
          this._lookLast = { x: t.clientX, y: t.clientY };
          this.onLook?.(dx * 1.45, dy * 1.45);
          break;
        }
      }
    };

    const onLookEnd = (e) => {
      if (this._lookId === null) return;
      for (const t of e.changedTouches) {
        if (t.identifier === this._lookId) {
          this._lookId = null;
          break;
        }
      }
    };

    const onSlotA = (e) => {
      if(this.slotAEl.dataset?.combatAction)return;
      e.preventDefault();
      e.stopPropagation();
      if (!this._visible) return;
      this._slotAQueued = true;
    };

    const onSlotB = (e) => {
      if(this.slotBEl.dataset?.combatAction)return;
      e.preventDefault();
      e.stopPropagation();
      if (!this._visible) return;
      this._slotBQueued = true;
    };

    this._onCancelAll = () => {
      this._resetJoy();
      this._lookId = null;
      this._slotAQueued = this._slotBQueued = false;
    };

    this.joyEl?.addEventListener('touchstart', onJoyStart, { passive: false });
    window.addEventListener('touchmove', onJoyMove, { passive: false });
    window.addEventListener('touchend', onJoyEnd, { passive: false });
    window.addEventListener('touchcancel', this._onCancelAll);

    this.lookZoneEl?.addEventListener('touchstart', onLookStart, { passive: false });
    this.lookZoneEl?.addEventListener('touchmove', onLookMove, { passive: false });
    this.lookZoneEl?.addEventListener('touchend', onLookEnd, { passive: false });
    this.lookZoneEl?.addEventListener('touchcancel', this._onCancelAll);

    this.slotAEl?.addEventListener('touchstart', onSlotA, { passive: false });
    this.slotBEl?.addEventListener('touchstart', onSlotB, { passive: false });

    window.addEventListener('blur', this._onCancelAll);
    window.addEventListener('orientationchange', this._onCancelAll);

    this._cleanup = () => {
      this.joyEl?.removeEventListener('touchstart', onJoyStart);
      window.removeEventListener('touchmove', onJoyMove);
      window.removeEventListener('touchend', onJoyEnd);
      window.removeEventListener('touchcancel', this._onCancelAll);
      this.lookZoneEl?.removeEventListener('touchstart', onLookStart);
      this.lookZoneEl?.removeEventListener('touchmove', onLookMove);
      this.lookZoneEl?.removeEventListener('touchend', onLookEnd);
      this.lookZoneEl?.removeEventListener('touchcancel', this._onCancelAll);
      this.slotAEl?.removeEventListener('touchstart', onSlotA);
      this.slotBEl?.removeEventListener('touchstart', onSlotB);
      window.removeEventListener('blur', this._onCancelAll);
      window.removeEventListener('orientationchange', this._onCancelAll);
    };
  }

  _updateJoy(cx, cy) {
    const maxR = 46;
    const dx = cx - this._moveOrigin.x;
    const dy = cy - this._moveOrigin.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const nx = dist > 0.001 ? dx / dist : 0;
    const ny = dist > 0.001 ? dy / dist : 0;
    const normMag = clamped / maxR;

    this._moveVec.x = nx * normMag;
    this._moveVec.y = -ny * normMag;
    this._moveMag = normMag;

    if (this.knobEl) {
      this.knobEl.style.transform = `translate(${nx * clamped}px, ${ny * clamped}px)`;
    }
  }

  _resetJoy() {
    this._moveId = null;
    this._moveVec.x = 0;
    this._moveVec.y = 0;
    this._moveMag = 0;
    if (this.knobEl) {
      this.knobEl.style.transform = 'translate(0px, 0px)';
    }
  }

  setVisible(visible) {
    this._visible = !!visible;
    this.rootEl.classList.toggle('hidden', !visible);
    if (!visible) this._onCancelAll();
  }

  consume(out) {
    if (!this._visible) return;
    out.moveX += this._moveVec.x;
    out.moveY += this._moveVec.y;
    // Full outer push on single joystick transitions smoothly to sprint
    if (this._moveMag > 0.92) out.sprint = true;
    out.slotAPressed = out.slotAPressed || this._slotAQueued;
    out.slotBPressed = out.slotBPressed || this._slotBQueued;
    this._slotAQueued = false;
    this._slotBQueued = false;
  }

  dispose() {
    this._cleanup?.();
  }
}
