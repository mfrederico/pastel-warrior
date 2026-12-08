// Drawing: the 3D stage (js/stage.js) copied onto the kit's canvas, then what sits on top of it: speech bubbles over people's
// heads, the clicked walk target, and the HUD. Everything here reads World and Game and draws; nothing here changes the game.
const Render = {
  bg(c) { c.fillStyle = CFG.STAGE.sky; c.fillRect(0, 0, Game.W, CFG.H); },
  /* the 3D stage, or a plain pastel backdrop without WebGL */
  stage(c) { Stage.sync(World); const pic = Stage.render(Game.time); if (pic) c.drawImage(pic, 0, 0, Game.W, CFG.H); else this.bg(c); },
  world(c) { this.stage(c); const p = World.player;
    /* where a click sent the player: a small ring on the ground */
    if (p && p.target) { const s = Stage.project(p.target.x, p.target.y); c.save(); c.globalAlpha = 0.7; c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.ellipse(s.x, s.y, 14, 7, 0, 0, TAU); c.stroke(); c.restore(); }
    /* the sword's swing: a pale trail along its arc, fading as the swing ends */
    if (p && p.gear && p.gear.weapon && p.swingT > 0) { const w = p.gear.weapon, k = p.swingT / w.swing_time, half = p.swingHalf, r = w.reach; c.save(); c.globalAlpha = k; c.strokeStyle = CFG.PAL.swoosh; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath();
      for (let i = 0; i <= 12; i++) { const a = p.swingFace - half + half * 2 * i / 12, s = Stage.project(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 22); if (i) c.lineTo(s.x, s.y); else c.moveTo(s.x, s.y); } c.stroke(); c.restore(); }
    /* each foe's warning and health: a crouching wolf's lunge line on the ground (where it is about to go), a bar over a hurt foe */
    for (const f of World.foes) { const o = f.obj;
      if (o.crouchT > 0) { const L = o.lungeS * o.lungeLen, a = Stage.project(o.x, o.y), b = Stage.project(o.x + Math.cos(o.lungeA) * L, o.y + Math.sin(o.lungeA) * L);
        c.save(); c.globalAlpha = 0.5 + 0.3 * Math.sin(Game.time * 30); c.strokeStyle = '#ff7fa8'; c.lineWidth = 9; c.lineCap = 'round'; c.setLineDash([14, 12]); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.restore(); }
      if (o.hp > 0 && o.hp < o.max_hp) { const s = Stage.project(o.x, o.y, (o.radius || 16) * 2.4 + 12), w = 36;
        Draw.roundRect(s.x - w / 2, s.y - 4, w, 7, 3, 'rgba(74,58,102,0.6)'); Draw.roundRect(s.x - w / 2 + 1, s.y - 3, (w - 2) * o.hp / o.max_hp, 5, 2, '#ff8fb1'); } }
    /* what E would do to the nearest thing in reach: a small tag over it (the piece's prompt) */
    const near = p && World.nearestUsable(p.x, p.y, CFG.WALK.use); if (near && near.obj.prompt && !World.says.some(s => s.obj === near.obj)) { const s = Stage.project(near.obj.x, near.obj.y, 74), txt = (Input.touch ? 'USE · ' : 'E · ') + near.obj.prompt;
      c.save(); c.font = 'bold 14px "Trebuchet MS", sans-serif'; const tw = c.measureText(txt).width + 16; Draw.roundRect(s.x - tw / 2, s.y - 22, tw, 22, 8, 'rgba(107,90,134,0.85)'); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, s.x, s.y - 10); c.restore(); }
    for (const s of World.says) this.bubble(c, s); },
  /* a rounded speech bubble over a thing's head, fading out at the end */
  bubble(c, s) { const at = Stage.project(s.obj.x, s.obj.y, 70), size = CFG.SAY.size; c.save(); c.font = `bold ${size}px "Trebuchet MS", sans-serif`;
    const w = c.measureText(s.text).width + 22, h = size + 14; c.globalAlpha = Math.min(1, s.t * 2);
    Draw.roundRect(at.x - w / 2, at.y - h, w, h, 10, 'rgba(255,255,255,0.94)'); c.fillStyle = 'rgba(255,255,255,0.94)'; c.beginPath(); c.moveTo(at.x - 7, at.y); c.lineTo(at.x + 7, at.y); c.lineTo(at.x, at.y + 9); c.fill();
    c.fillStyle = '#6b5a86'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s.text, at.x, at.y - h / 2 + 1); c.restore(); },
  /* what an item does, as short lines for the shop and the bag (from its piece's values) */
  about(v) { const out = [];
    if (v.damage) out.push('damage ' + v.damage + ' · reach ' + v.reach); if (v.swing_time) out.push('swing ' + v.swing_time + ' s');
    if (v.armour) out.push('takes ' + Math.round(v.armour * 100) + '% off each hit'); if (v.speed_bonus) out.push(v.speed_bonus > 0 ? 'walk ' + v.speed_bonus + ' faster' : 'walk ' + -v.speed_bonus + ' slower');
    if (v.dash_speed) out.push('double-tap a direction to dash'); if (v.shot === 'bolt') out.push('the sling throws magic bolts');
    if (v.mend_every) out.push('heals ' + v.heal + ' every ' + v.mend_every + ' s'); if (v.note) out.push(v.note); return out; },
  /* the HUD's scale: bigger on a touch screen, where the canvas is shown small (an upright phone) */
  hudK() { return Game.uiScale * (Input.touch ? CFG.HUD.touch : 1); },
  bagRect() { const k = this.hudK(); return { x: 20 * k, y: 118 * k, w: 120 * k, h: 40 * k }; },
  hud(c) { const k = this.hudK(), p = World.player;
    if (p) { for (let i = 0; i < p.max_hp; i++) { const f = p.hp - i; Draw.text(f > 0.25 ? '♥' : '♡', (24 + i * 24) * k, 34 * k, 24 * k, f > 0.75 || f <= 0.25 ? '#ff8fb1' : '#ffc6d6'); } /* a pale heart is half gone (armour makes hits smaller) */
      /* gold, and what is in hand: the sling always, the sword once bought */
      Draw.circle(34 * k, 66 * k, 10 * k, CFG.PAL.coin, CFG.PAL.coinEdge, 3 * k); Draw.text(String(p.gold || 0), 52 * k, 74 * k, 22 * k, '#c99a2e');
      Draw.text('★ ' + (p.fame || 0), 112 * k, 74 * k, 22 * k, '#a48ad6'); /* fame: the score */
      Draw.text(p.gear.weapon ? 'Sling · ' + (p.gear.weapon.title || p.gear.weapon.key) : 'Sling · no sword', 24 * k, 104 * k, 15 * k, '#7d6b99');
      /* the BAG button: opens the inventory by mouse or touch (I on the keyboard); a click on it does not walk */
      const b = this.bagRect(), n = p.bag.filter(Boolean).length; Draw.button(b.x + b.w / 2, b.y + b.h / 2, b.w, b.h, 'BAG ' + n + '/' + p.bag.length, n >= p.bag.length ? '#ffc6d6' : 'rgba(255,255,255,0.85)', '#6b5a86', Math.round(16 * k)); Controls.hud = [b]; }
    if (!Input.touch) Draw.text('WASD or click to walk · E beg / use · Space, J or hold click: sling · L or right click: sword', 20 * k, CFG.H - 24 * k, 15 * k, '#7d6b99');
    Game.drawMsgs(20 * k, CFG.H - 120 * k, 16 * k); },
};
