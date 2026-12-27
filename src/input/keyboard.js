export class KeyboardMouseInput {
  constructor(canvas, { onLook, onPause, onJournal, onLantern, onHeal, onSkipCinematic }) {
    this.canvas = canvas;
    this.keys = new Set();
    this._jumpQueued = false;
    this._crouchQueued = false;
    this._slotAQueued = false;
    this._slotBQueued = false;
    this._rmbDown = false;
    this._enabled = false;

    this._onKeyDown = (e) => {
      const editable = e.target?.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.target?.tagName || '');
      if (editable) return;
      if (!this._enabled) {
        if (!e.repeat && e.code === 'Escape') onPause?.();
        else if (!e.repeat && e.code === 'KeyQ') onJournal?.();
        return;
      }
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      if (!e.repeat) {
        if (e.code === 'Escape') {
          onPause?.();
          return;
        }
        if (e.code === 'KeyQ' || e.code === 'Tab') {
          e.preventDefault();
          onJournal?.();
          return;
        }
        if (e.code === 'KeyL') {
          onLantern?.();
          return;
        }
        if (e.code === 'KeyH') {
          onHeal?.();
          return;
        }
        if (e.code === 'Space') {
          if (onSkipCinematic?.()) return;
          this._jumpQueued = true;
        }
        if (e.code === 'KeyC' || e.code === 'ControlLeft') {
          this._crouchQueued = true;
        }
        if (e.code === 'KeyE') {
          this._slotAQueued = true;
        }
        if (e.code === 'KeyF') {
          this._slotBQueued = true;
        }
      }
      this.keys.add(e.code);
    };

    this._onKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    this._onMouseDown = (e) => {
      if (!this._enabled) return;
      if (e.button === 2) {
        this._rmbDown = true;
      } else if (e.button === 0 && e.target === this.canvas) {
        if (document.pointerLockElement !== this.canvas && this.canvas.requestPointerLock) {
          try {
            this.canvas.requestPointerLock();
          } catch {}
        }
      }
    };

    this._onMouseUp = (e) => {
      if (e.button === 2) this._rmbDown = false;
    };

    this._onMouseMove = (e) => {
      if (!this._enabled) return;
      if (document.pointerLockElement === this.canvas || this._rmbDown) {
        onLook?.(e.movementX || 0, e.movementY || 0);
      }
    };

    this._onContextMenu = (e) => {
      if (e.target === this.canvas) e.preventDefault();
    };

    this._onBlur = () => {
      this._resetIntent();
    };

    window.addEventListener('keydown', this._onKeyDown, { passive: false });
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('mousedown', this._onMouseDown);
    window.addEventListener('mouseup', this._onMouseUp);
    window.addEventListener('mousemove', this._onMouseMove);
    window.addEventListener('contextmenu', this._onContextMenu);
    window.addEventListener('blur', this._onBlur);
  }

  setEnabled(enabled) {
    this._enabled = !!enabled;
    if (!enabled) {
      this._resetIntent();
      if (document.pointerLockElement === this.canvas) {
        document.exitPointerLock?.();
      }
    }
  }

  _resetIntent() {
    this.keys.clear();
    this._rmbDown = false;
    this._jumpQueued = this._crouchQueued = this._slotAQueued = this._slotBQueued = false;
  }

  consume(out) {
    if (!this._enabled) return;
    let mx = 0;
    let my = 0;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) mx += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) mx -= 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) my += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) my -= 1;

    out.moveX += mx;
    out.moveY += my;
    out.sprint = out.sprint || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    out.aim = out.aim || this._rmbDown;
    out.jumpPressed = out.jumpPressed || this._jumpQueued;
    out.crouchPressed = out.crouchPressed || this._crouchQueued;
    out.slotAPressed = out.slotAPressed || this._slotAQueued;
    out.slotBPressed = out.slotBPressed || this._slotBQueued;

    this._jumpQueued = false;
    this._crouchQueued = false;
    this._slotAQueued = false;
    this._slotBQueued = false;
  }

  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('mousedown', this._onMouseDown);
    window.removeEventListener('mouseup', this._onMouseUp);
    window.removeEventListener('mousemove', this._onMouseMove);
    window.removeEventListener('contextmenu', this._onContextMenu);
    window.removeEventListener('blur', this._onBlur);
  }
}
