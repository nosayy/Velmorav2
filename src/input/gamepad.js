export class GamepadInput {
  constructor() {
    this._prevButtons = [];
  }

  consume(out, onLook, dt) {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const gp = pads.find((p) => p && p.connected);
    if (!gp) return;

    const dead = 0.16;
    const ax0 = Math.abs(gp.axes[0] || 0) > dead ? gp.axes[0] : 0;
    const ax1 = Math.abs(gp.axes[1] || 0) > dead ? gp.axes[1] : 0;
    const ax2 = Math.abs(gp.axes[2] || 0) > dead ? gp.axes[2] : 0;
    const ax3 = Math.abs(gp.axes[3] || 0) > dead ? gp.axes[3] : 0;

    out.moveX += ax0;
    out.moveY += -ax1;

    if (ax2 !== 0 || ax3 !== 0) {
      onLook?.(ax2 * 520 * dt, ax3 * 360 * dt);
    }

    const pressed = (idx) => !!gp.buttons[idx]?.pressed;
    const edge = (idx) => pressed(idx) && !this._prevButtons[idx];

    if (pressed(10) || pressed(7)) out.sprint = true; // L3 / R2
    if (pressed(6)) out.aim = true;                   // L2
    if (edge(0)) out.jumpPressed = true;              // A / Cross
    if (edge(1)) out.crouchPressed = true;            // B / Circle
    if (edge(2)) out.slotAPressed = true;             // X / Square
    if (edge(3)) out.slotBPressed = true;             // Y / Triangle

    this._prevButtons = gp.buttons.map((b) => !!b.pressed);
  }
}
