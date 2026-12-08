// The screens (title, play, paused, game over) and the boot. Each scene is a plain object the kit's Game runs: enter, update(dt),
// draw(ctx), and bot(dt) for soak tests. The boot at the bottom waits for three.js, builds the stage, wires the pieces' events
// (assets/events-vocab.json, js/pieces/) and starts the kit's Game. Every input is an action from CFG.CONTROLS (js/controls.js).
const Scenes = {
  title: {
    t: 0, enter() { this.t = 0; if (!World.player) World.reset(); },
    update(dt) { this.t += dt; World.t += dt;
      if (Controls.once('confirm') || Input.tapped(this.playRect())) Game.go('play');
      if (Controls.once('sound') || Input.tapped(this.soundRect())) Settings.toggleSound(); },
    playRect() { return { x: Game.W / 2 - 120, y: CFG.H / 2 + 60, w: 240, h: 60 }; },
    soundRect() { return { x: Game.W / 2 - 90, y: CFG.H / 2 + 140, w: 180, h: 40 }; },
    draw(c) {
      Render.stage(c); c.fillStyle = 'rgba(255,240,250,0.35)'; c.fillRect(0, 0, Game.W, CFG.H);
      Draw.text('PASTEL WARRIOR', Game.W / 2, CFG.H / 2 - 70, 72, '#ff9fc4', 'center');
      Draw.text('From beggar to hero of Puddlebrook', Game.W / 2, CFG.H / 2 - 10, 22, '#7d6b99', 'center');
      const r = this.playRect(); Draw.button(r.x + r.w / 2, r.y + r.h / 2, r.w, r.h, 'PLAY', '#c9b6ff', '#4a3a66');
      const s = this.soundRect(); Draw.button(s.x + s.w / 2, s.y + s.h / 2, s.w, s.h, Settings.data.sound ? 'SOUND ON' : 'SOUND OFF', 'rgba(255,255,255,0.7)', '#6b5a86', 15);
    },
    bot(dt) { if (this.t > 0.5) Input.tapKey('Space'); },
  },
  play: {
    enter() { Game.score = 0; Game.msgs = []; World.reset(); },
    update(dt) { if (Controls.once('pause')) { Game.go('paused'); return; } World.update(dt); },
    draw(c) { Render.world(c); Render.hud(c); },
    bot(dt) { World.bot(dt); },
  },
  paused: {
    update(dt) { if (Controls.once('pause') || Controls.once('confirm') || Input.taps.length) Game.go('play_resume'); },
    draw(c) { Render.world(c); c.fillStyle = 'rgba(80,60,110,0.45)'; c.fillRect(0, 0, Game.W, CFG.H); Draw.text('PAUSED', Game.W / 2, CFG.H / 2, 56, '#fff', 'center'); },
    bot(dt) { Input.tapKey('KeyP'); },
  },
  // the smith's shop: the stock (CFG.SHOP) as cards over the paused world; buying sends `buy` to the smith, whose piece takes the
  // gold and hands the sword over. Confirm (Space / Enter) or a tap on BUY buys; Esc, E or a tap on LEAVE goes back to play
  shop: {
    t: 0, smith: null, sel: 0,
    enter(a) { this.t = 0; this.sel = 0; this.smith = (a && a.smith) || (World.town.find(t => t.key === 'smith') || {}).obj; },
    item() { return CFG.SHOP.stock[this.sel]; },
    owned() { const w = World.player.weapon; return !!w && w.key === this.item(); },
    price() { return this.smith ? this.smith.sword_price : 0; },
    buyRect() { return { x: Game.W / 2 - 150, y: CFG.H / 2 + 90, w: 140, h: 54 }; },
    leaveRect() { return { x: Game.W / 2 + 10, y: CFG.H / 2 + 90, w: 140, h: 54 }; },
    update(dt) { this.t += dt; World.fadeSays(dt);
      if (Controls.once('pause') || Controls.once('use') || Input.tapped(this.leaveRect())) { Game.go('play_resume'); return; }
      if (Controls.once('confirm') || Input.tapped(this.buyRect())) this.buy(); },
    buy() { if (!this.smith) return; World.emit('buy', 'smith', { item: this.item(), price: this.price() }, this.smith); },
    draw(c) { Render.world(c); c.fillStyle = 'rgba(80,60,110,0.45)'; c.fillRect(0, 0, Game.W, CFG.H);
      const v = Events.values(this.item()), p = World.player, cx = Game.W / 2, cy = CFG.H / 2;
      Draw.roundRect(cx - 200, cy - 170, 400, 340, 22, 'rgba(255,248,252,0.96)', 'rgba(107,90,134,0.5)', 3);
      Draw.text("THE SMITH'S FORGE", cx, cy - 130, 30, '#ff9fc4', 'center');
      Draw.text(v.title || this.item(), cx, cy - 78, 26, '#6b5a86', 'center');
      Draw.text('damage ' + v.damage + ' · reach ' + v.reach + ' · swing ' + v.swing_time + ' s', cx, cy - 44, 17, '#7d6b99', 'center');
      Draw.circle(cx - 40, cy + 2, 11, CFG.PAL.coin, CFG.PAL.coinEdge, 3); Draw.text(String(this.price()), cx - 22, cy + 10, 26, '#c99a2e');
      Draw.text('You have ' + (p.gold || 0) + ' gold', cx, cy + 50, 17, '#7d6b99', 'center');
      const b = this.buyRect(), ok = !this.owned() && (p.gold || 0) >= this.price(), l = this.leaveRect();
      Draw.button(b.x + b.w / 2, b.y + b.h / 2, b.w, b.h, this.owned() ? 'OWNED' : 'BUY', ok ? '#c9b6ff' : '#e4dcef', ok ? '#4a3a66' : '#a497b8');
      Draw.button(l.x + l.w / 2, l.y + l.h / 2, l.w, l.h, 'LEAVE', 'rgba(255,255,255,0.9)', '#6b5a86'); },
    /* the autopilot buys what it can afford and does not have, then leaves */
    bot(dt) { if (this.t < 0.6) return; if (!this.owned() && (World.player.gold || 0) >= this.price() && this.t < 1.2) Input.tapKey('Space'); else if (this.t > 1.4) Input.tapKey('Escape'); },
  },
  // resuming must not call play.enter (which resets the run): a scene that is play without the reset
  play_resume: { enter() { Game.scene = Scenes.play; Game.state = 'play'; }, update() {}, draw() {} },
  gameover: {
    t: 0, enter() { this.t = 0; },
    update(dt) { this.t += dt; if (this.t > 0.8 && (Controls.once('confirm') || Input.taps.length)) Game.go('play'); },
    draw(c) { Render.world(c); c.fillStyle = 'rgba(80,60,110,0.55)'; c.fillRect(0, 0, Game.W, CFG.H); Draw.text('YOUR STORY ENDS HERE', Game.W / 2, CFG.H / 2, 56, '#ffb3c9', 'center'); },
    bot(dt) { if (this.t > 1) Input.tapKey('Space'); },
  },
};

/* the Studio's inspect: what is under a point of the canvas, nearest first (each ring at least 22 px as the Studio shows it) */
window.forgePick = (x, y) => { if (!World.player || !Stage.ok) return [];
  let shown = Game.canvas.getBoundingClientRect().width / Game.canvas.width; try { if (window.frameElement) shown *= window.frameElement.getBoundingClientRect().width / innerWidth; } catch (e) {}
  const px = CFG.H / CFG.STAGE.cam.view, out = [];
  for (const t of World.things()) { const o = t.obj, s = Stage.project(o.x, o.y, (o.radius || 20) * 1.2), r = Math.max(22 / shown, (o.radius || 20) * px * 1.6), d = Math.hypot(s.x - x, s.y - y);
    if (d < r) out.push({ key: t.key, x: s.x, y: s.y, r, hp: o.hp, maxhp: o.max_hp, rank: d / r }); }
  return out.sort((a, b) => a.rank - b.rank); };

/* the boot waits for three.js (index.html's module script), builds the stage, reads the events and the pieces, then starts */
Stage.ready(async () => {
  Stage.init(); World.wire();
  try { await Events.load(); } catch (e) { console.error('Events.load failed: the pieces have no values or reactions', e); }
  TOUCH.buttons.push({ id: 'use', code: 'KeyE', rx: 220, y: 650, r: 40, label: 'USE' }, { id: 'attack', code: 'KeyL', rx: 150, y: 545, r: 40, label: 'SWORD' });
  Game.boot({ id: 'pastel-warrior', title: 'pastel warrior', W: CFG.W, H: CFG.H, WMIN: CFG.W_MIN, WMAX: CFG.W_MAX, scenes: Scenes, start: 'title' });
  Controls.init(Game.canvas);
});
