// Drawing: the 3D stage (js/stage.js) copied onto the kit's canvas, then what sits on top of it: speech bubbles over people's
// heads, the clicked walk target, and the HUD. Everything here reads World and Game and draws; nothing here changes the game.
const Render = {
  bg(c) { c.fillStyle = CFG.STAGE.sky; c.fillRect(0, 0, Game.W, CFG.H); },
  /* the 3D stage, or a plain pastel backdrop without WebGL */
  stage(c) { Stage.sync(World); const pic = Stage.render(Game.time); if (pic) c.drawImage(pic, 0, 0, Game.W, CFG.H); else this.bg(c); },
  world(c) { this.stage(c); const p = World.player;
    /* where a click sent the player: a small ring on the ground */
    if (p && p.target) { const s = Stage.project(p.target.x, p.target.y); c.save(); c.globalAlpha = 0.7; c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.ellipse(s.x, s.y, 14, 7, 0, 0, TAU); c.stroke(); c.restore(); }
    for (const s of World.says) this.bubble(c, s); },
  /* a rounded speech bubble over a thing's head, fading out at the end */
  bubble(c, s) { const at = Stage.project(s.obj.x, s.obj.y, 70), size = CFG.SAY.size; c.save(); c.font = `bold ${size}px "Trebuchet MS", sans-serif`;
    const w = c.measureText(s.text).width + 22, h = size + 14; c.globalAlpha = Math.min(1, s.t * 2);
    Draw.roundRect(at.x - w / 2, at.y - h, w, h, 10, 'rgba(255,255,255,0.94)'); c.fillStyle = 'rgba(255,255,255,0.94)'; c.beginPath(); c.moveTo(at.x - 7, at.y); c.lineTo(at.x + 7, at.y); c.lineTo(at.x, at.y + 9); c.fill();
    c.fillStyle = '#6b5a86'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s.text, at.x, at.y - h / 2 + 1); c.restore(); },
  hud(c) { const k = Game.uiScale, p = World.player;
    if (p) { for (let i = 0; i < p.max_hp; i++) Draw.text(i < p.hp ? '♥' : '♡', (24 + i * 24) * k, 34 * k, 24 * k, '#ff8fb1'); }
    Draw.text('WASD or click to walk · E to use', 20 * k, CFG.H - 24 * k, 15 * k, '#7d6b99');
    Game.drawMsgs(20 * k, CFG.H - 120 * k, 16 * k); },
};
