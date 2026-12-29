/**
 * Mobile combat controls: left virtual stick, right camera drag, action buttons.
 */
export class CombatTouchInput {
  constructor(rootEl, { onLook, onMove, onAction } = {}) {
    this.rootEl = rootEl;
    this.onLook = onLook;
    this.onMove = onMove;
    this.onAction = onAction;
    this.enabled = false;
    this.lookZone = rootEl.querySelector('#combat-look-zone');
    this.moveZone = rootEl.querySelector('#combat-move-zone');
    this.lookPointer = null;
    this.movePointer = null;
    this.lookLast = { x: 0, y: 0 };
    this.moveCenter = { x: 0, y: 0 };
    this.actionPointers = new Map();

    this._onPointerDown = e => this._pointerDown(e);
    this._onPointerMove = e => this._pointerMove(e);
    this._onPointerUp = e => this._pointerEnd(e, false);
    this._onPointerCancel = e => this._pointerEnd(e, true);
    this._onReset = () => this.reset();

    rootEl.addEventListener('pointerdown', this._onPointerDown, { passive: false });
    window.addEventListener('pointermove', this._onPointerMove, { passive: false });
    window.addEventListener('pointerup', this._onPointerUp, { passive: false });
    window.addEventListener('pointercancel', this._onPointerCancel, { passive: false });
    window.addEventListener('blur', this._onReset);
    window.addEventListener('orientationchange', this._onReset);
    this._onVisibility = () => {
      if (document.visibilityState === 'hidden') this.reset();
    };
    document.addEventListener('visibilitychange', this._onVisibility);
  }

  setEnabled(enabled) {
    this.enabled = !!enabled;
    if (!this.enabled) this.reset();
  }

  _pointerDown(e) {
    if (!this.enabled || e.button !== 0) return;
    const action = e.target?.dataset?.combatAction;
    if (action) {
      e.preventDefault();
      e.stopPropagation?.();
      if (this.actionPointers.has(e.pointerId)) return;
      const held = action === 'aim' || action === 'heavy';
      this.actionPointers.set(e.pointerId, { action, held, lastX: e.clientX, lastY: e.clientY });
      if (held) this.onAction?.({ action, phase: 'start', pointerId: e.pointerId });
      return;
    }
    if (this.moveZone && (e.target === this.moveZone || this.moveZone.contains(e.target)) &&
        this.movePointer === null) {
      e.preventDefault();
      this.movePointer = e.pointerId;
      const r = this.moveZone.getBoundingClientRect();
      this.moveCenter = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      this._updateMove(e.clientX, e.clientY);
      return;
    }
    if ((e.target === this.lookZone || this.lookZone?.contains(e.target)) &&
        this.lookPointer === null) {
      e.preventDefault();
      this.lookPointer = e.pointerId;
      this.lookLast = { x: e.clientX, y: e.clientY };
    }
  }

  _updateMove(x, y) {
    const radius = Math.max(30, this.moveZone.getBoundingClientRect().width * .34);
    let dx = (x - this.moveCenter.x) / radius;
    let dy = (y - this.moveCenter.y) / radius;
    const length = Math.hypot(dx, dy);
    if (length > 1) { dx /= length; dy /= length; }
    this.onMove?.({ x: dx, y: dy });
    const knob = this.moveZone.querySelector('.stick-knob');
    if (knob) knob.style.transform = `translate(${dx * radius * .55}px,${dy * radius * .55}px)`;
  }

  _pointerMove(e) {
    if (!this.enabled) return;
    if (e.pointerId === this.movePointer) {
      e.preventDefault();
      this._updateMove(e.clientX, e.clientY);
      return;
    }
    const active = this.actionPointers.get(e.pointerId);
    if (active?.action === 'aim') {
      e.preventDefault();
      const dx = e.clientX - active.lastX;
      const dy = e.clientY - active.lastY;
      active.lastX = e.clientX; active.lastY = e.clientY;
      if (dx || dy) this.onLook?.(dx, dy);
      return;
    }
    if (e.pointerId !== this.lookPointer) return;
    e.preventDefault();
    const dx = e.clientX - this.lookLast.x;
    const dy = e.clientY - this.lookLast.y;
    this.lookLast = { x: e.clientX, y: e.clientY };
    if (dx || dy) this.onLook?.(dx, dy);
  }

  _pointerEnd(e, cancelled) {
    if (e.pointerId === this.lookPointer) this.lookPointer = null;
    if (e.pointerId === this.movePointer) {
      this.movePointer = null;
      this.onMove?.({ x: 0, y: 0 });
      const knob = this.moveZone?.querySelector('.stick-knob');
      if (knob) knob.style.transform = 'translate(0,0)';
    }
    const active = this.actionPointers.get(e.pointerId);
    if (!active) return;
    this.actionPointers.delete(e.pointerId);
    if (active.held) {
      this.onAction?.({ action: active.action, phase: cancelled ? 'cancel' : 'end', pointerId: e.pointerId });
    } else if (!cancelled) {
      this.onAction?.({ action: active.action, phase: 'pressed', pointerId: e.pointerId });
    }
  }

  reset() {
    this.lookPointer = null;
    this.movePointer = null;
    this.onMove?.({ x: 0, y: 0 });
    const knob = this.moveZone?.querySelector('.stick-knob');
    if (knob) knob.style.transform = 'translate(0,0)';
    for (const [pointerId, active] of this.actionPointers) {
      if (active.held) this.onAction?.({ action: active.action, phase: 'cancel', pointerId });
    }
    this.actionPointers.clear();
  }

  dispose() {
    this.reset();
    this.rootEl.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerCancel);
    window.removeEventListener('blur', this._onReset);
    window.removeEventListener('orientationchange', this._onReset);
    document.removeEventListener('visibilitychange', this._onVisibility);
  }
}
