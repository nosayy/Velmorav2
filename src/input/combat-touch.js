/**
 * Isolated combat touch adapter.
 *
 * This is intentionally not wired into the temple runtime. It translates
 * Pointer Events into semantic combat intents for a future combat scene.
 * Movement remains owned by the existing TouchInput / InputRouter.
 */
export class CombatTouchInput {
  constructor(rootEl, { onLook, onAction } = {}) {
    this.rootEl = rootEl;
    this.onLook = onLook;
    this.onAction = onAction;
    this.enabled = false;
    this.lookZone = rootEl.querySelector('#combat-look-zone');
    this.lookPointer = null;
    this.lookLast = { x: 0, y: 0 };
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
      this.actionPointers.set(e.pointerId, { action, held });
      if (held) this.onAction?.({ action, phase: 'start', pointerId: e.pointerId });
      return;
    }
    if (e.target !== this.lookZone || this.lookPointer !== null) return;
    e.preventDefault();
    this.lookPointer = e.pointerId;
    this.lookLast = { x: e.clientX, y: e.clientY };
  }

  _pointerMove(e) {
    if (!this.enabled || e.pointerId !== this.lookPointer) return;
    e.preventDefault();
    const dx = e.clientX - this.lookLast.x;
    const dy = e.clientY - this.lookLast.y;
    this.lookLast = { x: e.clientX, y: e.clientY };
    if (dx || dy) this.onLook?.(dx, dy);
  }

  _pointerEnd(e, cancelled) {
    if (e.pointerId === this.lookPointer) this.lookPointer = null;
    const active = this.actionPointers.get(e.pointerId);
    if (!active) return;
    this.actionPointers.delete(e.pointerId);
    if (active.held) {
      this.onAction?.({
        action: active.action,
        phase: cancelled ? 'cancel' : 'end',
        pointerId: e.pointerId
      });
    } else if (!cancelled) {
      this.onAction?.({ action: active.action, phase: 'pressed', pointerId: e.pointerId });
    }
  }

  reset() {
    this.lookPointer = null;
    for (const [pointerId, active] of this.actionPointers) {
      if (active.held) {
        this.onAction?.({ action: active.action, phase: 'cancel', pointerId });
      }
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
