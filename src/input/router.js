import { KeyboardMouseInput } from './keyboard.js';
import { TouchInput } from './touch.js';
import { GamepadInput } from './gamepad.js';

export class InputRouter {
  constructor(canvas, touchRootEl, callbacks) {
    this.callbacks = callbacks;
    this.keyboard = new KeyboardMouseInput(canvas, callbacks);
    this.touch = new TouchInput(touchRootEl, { onLook: callbacks.onLook });
    this.gamepad = new GamepadInput();

    this.isTouchDevice = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
    this._active = false;
  }

  setGameplayActive(active) {
    if (this._active !== !!active) this.gamepad.reset();
    this._active = !!active;
    this.keyboard.setEnabled(active);
    this.touch.setVisible(active && this.isTouchDevice);
  }

  sample(dt) {
    const intent = {
      moveX: 0,
      moveY: 0,
      sprint: false,
      aim: false,
      jumpPressed: false,
      crouchPressed: false,
      slotAPressed: false,
      slotBPressed: false
    };
    if (!this._active) return intent;

    this.keyboard.consume(intent);
    this.touch.consume(intent);
    this.gamepad.consume(intent, this.callbacks.onLook, dt);

    const len = Math.hypot(intent.moveX, intent.moveY);
    if (len > 1) {
      intent.moveX /= len;
      intent.moveY /= len;
    }
    return intent;
  }

  dispose() {
    this.keyboard.dispose();
    this.touch.dispose();
  }
}
