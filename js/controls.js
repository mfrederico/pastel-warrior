// Actions, not keys: the game asks Controls for an action (move, fire, attack, use, bag, pause) and Controls reads the bindings
// in CFG.CONTROLS (keys, mouse buttons, clicks and taps). Another device later is new bindings there, not new code.
//   Controls.down('attack') / Controls.once('use')   the action is held / was pressed this frame (keys and mouse buttons)
//   Controls.down('fire', 0.25)                     held, where a mouse button counts only once held that long (a quick click walks)
//   Controls.axis()                                 the move vector in screen directions (WASD, arrows, the touch joystick, a gamepad)
//   Controls.clicks()                               left clicks and taps on the play area this frame, in canvas units (click to move)
//   Controls.aim()                                  the plane point under the pointer (mouse aim), or null
const Controls = {
  btn: {}, btnOnce: {}, btnAt: {}, hud: [], /* hud: rects of on-screen buttons (the BAG button): a click on one is not a walk */
  /* the kit's Input tracks one mouse "down": the buttons (left, right) are told apart here, and cleared with the kit's frame */
  init(canvas) {
    canvas.addEventListener('mousedown', e => { this.btn[e.button] = true; this.btnOnce[e.button] = true; this.btnAt[e.button] = performance.now(); });
    window.addEventListener('mouseup', e => { this.btn[e.button] = false; });
    /* Tab (the big map) would move the browser's focus off the game: the keys bound to an action are the game's */
    window.addEventListener('keydown', e => { if ((this.bind('map').keys || []).includes(e.code)) e.preventDefault(); });
    const end = Input.endFrame.bind(Input); Input.endFrame = () => { end(); this.btnOnce = {}; };
  },
  bind(a) { const b = CFG.CONTROLS[a]; if (!b) console.error('Controls: no binding for the action "' + a + '" in CFG.CONTROLS'); return b || {}; },
  down(a, hold) { const b = this.bind(a), now = performance.now(); return (b.keys || []).some(k => Input.down(k)) || (Array.isArray(b.mouse) && b.mouse.some(m => this.btn[m] && (!hold || now - this.btnAt[m] >= hold * 1000))); },
  once(a) { const b = this.bind(a); return (b.keys || []).some(k => Input.once(k)) || (Array.isArray(b.mouse) && b.mouse.some(m => this.btnOnce[m])); },
  axis() { return Input.axis(); },
  onHud(t) { return this.hud.some(r => t.x >= r.x && t.x <= r.x + r.w && t.y >= r.y && t.y <= r.y + r.h); },
  clicks() { const out = [];
    if (this.btnOnce[0]) out.push({ x: Input.mouse.x, y: Input.mouse.y });
    else if (Input.touch) for (const t of Input.taps) if (t.x > Game.W * TOUCH.joyZone) out.push(t); /* the left of a phone's screen is the joystick */
    return out.filter(t => !this.onHud(t)); },
  aim() { return Input.mouse.inside ? Stage.ground(Input.mouse.x, Input.mouse.y) : null; },
};
