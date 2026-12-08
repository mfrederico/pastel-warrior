// The simulation on a flat plane (x east, y south, world units, the town at 0,0): the world generated from a seed, the player,
// the passers-by and the bushes, movement and collision. No drawing here (stage.js, render.js) and no screens (main.js).
// Each thing's own numbers and reactions are in its piece (js/pieces/<key>.js): the engine makes the copy, emits `spawn` for it,
// then reads copy.speed and the rest, and emits what happens (`use`, `touch`) for the piece to answer.
// World.reset(seed) starts a run; World.update(dt) steps it; World.bot(dt) plays it for soak tests.
const World = {
  t: 0, seed: 0, player: null, folk: [], bushes: [], trees: [], houses: [], solids: [], buckets: new Map(), says: [],
  river: null, bridge: null, cave: null, well: null, paths: [], cells: null, n: 0, botT: 0, botUse: 0,
  KIND: Object.fromEntries(['grass', 'path', 'plaza', 'water'].map((k, i) => [k, i])), // what each ground cell is (cells holds one number per cell)

  /* ---- a run: a new seed builds a new world around the same central town ---- */
  reset(seed) {
    const W = CFG.WORLD; this.t = 0; this.seed = seed != null ? seed : Math.floor(Math.random() * W.seeds); Rng.seed(this.seed);
    this.folk = []; this.bushes = []; this.trees = []; this.houses = []; this.solids = []; this.buckets = new Map(); this.says = [];
    if (typeof Events !== 'undefined') Events.reset('game');
    this.genRiver(); this.genTown(); this.genCave(); this.genPaths(); this.genCells(); this.genTrees(); this.genBushes();
    this.player = { x: 0, y: W.plazaR * 0.5, face: Math.PI / 2, walk: 0, moving: false, target: null, useOn: null, touching: null };
    this.emit('spawn', 'player', {}, this.player);
    for (let i = 0; i < W.folk; i++) { const a = Rng.rand(0, TAU), f = { x: Math.cos(a) * W.folkRoam * 0.5, y: Math.sin(a) * W.folkRoam * 0.5, face: a, walk: 0, moving: false, goal: null, wait: Rng.rand(0, W.folkWait), look: i % CFG.PAL.folk.length };
      this.folk.push(f); this.emit('spawn', 'passerby', {}, f); }
    if (typeof Stage !== 'undefined' && Stage.ok) Stage.build(this);
  },
  emit(ev, key, facts, obj) { if (typeof Events !== 'undefined') Events.emit(ev, key, facts, obj); },

  /* the river: a band running north to south east or west of town, bending as it goes; the bridge crosses it */
  genRiver() { const W = CFG.WORLD, side = Rng.next() < 0.5 ? -1 : 1;
    this.river = { x: side * Rng.rand(W.riverMin, W.riverMax), amp: W.riverAmp * Rng.rand(0.5, 1), ph: Rng.rand(0, TAU), side };
    const by = Rng.rand(-W.bridgeSpan, W.bridgeSpan); this.bridge = { x: this.riverX(by), y: by, len: W.riverW + W.bridgeOver * 2, w: W.bridgeW }; },
  riverX(y) { return this.river.x + Math.sin(y * CFG.WORLD.riverFreq + this.river.ph) * this.river.amp; },
  inRiver(x, y, pad) { return Math.abs(x - this.riverX(y)) < CFG.WORLD.riverW / 2 + (pad || 0); },
  onBridge(x, y) { const b = this.bridge; return Math.abs(y - b.y) < b.w / 2 && Math.abs(x - b.x) < b.len / 2; },
  wet(x, y) { return this.inRiver(x, y) && !this.onBridge(x, y); },

  /* the town: houses in a ring round the square, a gap left where the path to the bridge leaves, the well in the middle */
  genTown() { const W = CFG.WORLD, out = this.river.side > 0 ? 0 : Math.PI, step = TAU / W.houses;
    for (let i = 0; i < W.houses; i++) { let a = out + step * (i + 0.5) + Rng.rand(-W.houseGap, W.houseGap) * 0.5;
      const h = { x: Math.cos(a) * W.houseRing, y: Math.sin(a) * W.houseRing, a, look: i };
      this.houses.push(h); this.solid(h.x, h.y, Math.max(W.houseW, W.houseD) * 0.5, 'house'); }
    this.well = { x: 0, y: 0 }; this.solid(0, 0, W.wellR, 'well'); },

  /* the cave mouth: out in the forest, not in the river, at a random bearing from town */
  genCave() { const W = CFG.WORLD; let x = 0, y = 0;
    for (let i = 0; i < W.tries; i++) { const a = Rng.rand(0, TAU); x = Math.cos(a) * W.caveDist; y = Math.sin(a) * W.caveDist; if (!this.inRiver(x, y, W.caveClear)) break; }
    this.cave = { x, y, face: Math.atan2(-y, -x) }; this.solid(x, y, W.caveR, 'cave'); },

  /* the dirt paths: town to the bridge and on past it, and town to the cave (crossing the bridge when the cave is over the river) */
  genPaths() { const W = CFG.WORLD, b = this.bridge, s = this.river.side, far = b.x + s * (b.len / 2 + W.townR);
    this.paths = [[0, 0, b.x - s * b.len / 2, b.y], [b.x - s * b.len / 2, b.y, b.x + s * b.len / 2, b.y], [b.x + s * b.len / 2, b.y, far, b.y + Rng.rand(-W.townR, W.townR)]];
    const across = Math.sign(this.cave.x - this.riverX(this.cave.y)) === s;
    this.paths.push(across ? [b.x + s * b.len / 2, b.y, this.cave.x, this.cave.y] : [0, 0, this.cave.x, this.cave.y]); },
  nearPath(x, y, pad) { const r = CFG.WORLD.pathW / 2 + (pad || 0); for (const p of this.paths) if (this.segDist(x, y, p) < r) return true; return false; },
  segDist(x, y, p) { const [ax, ay, bx, by] = p, dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? U.clamp(((x - ax) * dx + (y - ay) * dy) / l, 0, 1) : 0; return Math.hypot(x - ax - dx * t, y - ay - dy * t); }, /* a path is [x1, y1, x2, y2] */

  /* the ground's voxel cells: grass, path, the town square, water */
  genCells() { const W = CFG.WORLD, K = this.KIND, n = this.n = Math.round(W.size / W.cell); this.cells = new Uint8Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const p = this.cellAt(i, j);
      this.cells[j * n + i] = this.inRiver(p.x, p.y) ? K.water : Math.hypot(p.x, p.y) < W.plazaR ? K.plaza : this.nearPath(p.x, p.y) ? K.path : K.grass; } },
  cellAt(i, j) { const W = CFG.WORLD; return { x: (i + 0.5) * W.cell - W.size / 2, y: (j + 0.5) * W.cell - W.size / 2 }; },

  /* a spot where a tree or a bush may grow: not in town, the river, a path, at the cave, or off the map */
  free(x, y, gap, nearTown) { const W = CFG.WORLD, h = W.size / 2 - W.cell;
    if (Math.abs(x) > h || Math.abs(y) > h) return false; if (Math.hypot(x, y) < W.townR + (nearTown || 0)) return false;
    if (this.inRiver(x, y, W.cell) || this.nearPath(x, y, W.cell * 0.5)) return false; if (Math.hypot(x - this.cave.x, y - this.cave.y) < W.caveClear) return false;
    return !this.near(x, y, gap); },
  addTree(x, y) { const W = CFG.WORLD, s = Rng.rand(W.treeSize[0], W.treeSize[1]); this.trees.push({ x, y, s, look: Rng.next() }); this.solid(x, y, W.treeR * s, 'tree'); },
  genTrees() { const W = CFG.WORLD, h = W.size / 2 - W.cell;
    for (let g = 0; g < W.groves; g++) { const cx = Rng.rand(-h, h), cy = Rng.rand(-h, h);
      for (let k = 0; k < W.grovePer; k++) { const a = Rng.rand(0, TAU), r = Rng.rand(0, W.groveR), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (this.free(x, y, W.treeGap)) this.addTree(x, y); } }
    for (let k = 0; k < W.scatter; k++) { const x = Rng.rand(-h, h), y = Rng.rand(-h, h); if (this.free(x, y, W.treeGap)) this.addTree(x, y); }
    /* rows of trees along the map's edge frame the world and keep the player in it */
    for (let row = 0; row < W.border; row++) { const e = h - row * W.treeGap; for (let d = -e; d <= e; d += W.treeGap) for (const [x, y] of [[d, -e], [d, e], [-e, d], [e, d]]) {
      const jx = x + Rng.rand(-W.cell, W.cell) * 0.5, jy = y + Rng.rand(-W.cell, W.cell) * 0.5; if (!this.inRiver(jx, jy, W.cell) && !this.near(jx, jy, W.treeGap * 0.5)) this.addTree(jx, jy); } } },
  genBushes() { const W = CFG.WORLD, h = W.size / 2 - W.cell * W.border;
    for (let k = 0; k < W.bushes; k++) for (let t = 0; t < W.tries; t++) { const x = Rng.rand(-h, h), y = Rng.rand(-h, h) * (t < W.tries / 2 ? 0.5 : 1);
      if (!this.free(x, y, W.bushGap, W.bushNearTown) || this.bushes.some(b => U.dist2(b.x, b.y, x, y) < W.bushGap * W.bushGap)) continue;
      const b = { x, y, wob: 0, look: Rng.next() }; this.bushes.push(b); this.emit('spawn', 'bush', {}, b); break; } },

  /* ---- solid things (trees, houses, the well, the cave), bucketed so a test looks only at the few nearby ---- */
  solid(x, y, r, kind) { const s = { x, y, r, kind }; this.solids.push(s); const k = this.bucketKey(x, y); if (!this.buckets.has(k)) this.buckets.set(k, []); this.buckets.get(k).push(s); return s; },
  bucketKey(x, y) { const c = CFG.WORLD.solidCell; return Math.floor(x / c) + ',' + Math.floor(y / c); },
  eachNear(x, y, fn) { const c = CFG.WORLD.solidCell, bx = Math.floor(x / c), by = Math.floor(y / c);
    for (let j = by - 1; j <= by + 1; j++) for (let i = bx - 1; i <= bx + 1; i++) { const L = this.buckets.get(i + ',' + j); if (L) for (const s of L) if (fn(s) === false) return; } },
  near(x, y, gap) { let hit = false; this.eachNear(x, y, s => { if (Math.hypot(s.x - x, s.y - y) < gap + (s.kind === 'tree' ? 0 : s.r)) { hit = true; return false; } }); return hit; },
  /* a mover of radius r goes by (dx, dy): blocked by water, pushed out of solids, kept on the map */
  move(o, dx, dy, r) { const h = CFG.WORLD.size / 2 - r;
    if (!this.wet(o.x + dx, o.y)) o.x += dx; if (!this.wet(o.x, o.y + dy)) o.y += dy;
    this.eachNear(o.x, o.y, s => { const ddx = o.x - s.x, ddy = o.y - s.y, d = Math.hypot(ddx, ddy), m = s.r + r; if (d < m && d > 0) { const nx = o.x + ddx / d * (m - d), ny = o.y + ddy / d * (m - d); if (!this.wet(nx, ny)) { o.x = nx; o.y = ny; } } });
    o.x = U.clamp(o.x, -h, h); o.y = U.clamp(o.y, -h, h); },

  /* ---- a step of play ---- */
  update(dt) { this.t += dt; if (typeof Events !== 'undefined') Events.update();
    this.updatePlayer(dt); for (const f of this.folk) this.updateFolk(f, dt);
    for (const b of this.bushes) if (b.wob > 0) b.wob = Math.max(0, b.wob - dt);
    for (let i = this.says.length - 1; i >= 0; i--) if ((this.says[i].t -= dt) <= 0) this.says.splice(i, 1);
    const p = this.player, k = U.damp(CFG.STAGE.cam.follow, dt); Stage.focus.x += (p.x - Stage.focus.x) * k; Stage.focus.y += (p.y - Stage.focus.y) * k; },

  updatePlayer(dt) { const p = this.player, a = Controls.axis();
    for (const c of Controls.clicks()) this.click(c);
    let dx = 0, dy = 0;
    if (a.x || a.y) { const d = Stage.dir(a.x, a.y); dx = d.x; dy = d.y; p.target = null; p.useOn = null; }
    else if (p.target) { const tx = p.target.x - p.x, ty = p.target.y - p.y, d = Math.hypot(tx, ty), stop = p.useOn ? CFG.WALK.use * 0.5 : CFG.WALK.arrive;
      if (d <= stop) { if (p.useOn) this.use(p.useOn); p.target = null; p.useOn = null; } else { dx = tx / d; dy = ty / d; } }
    p.moving = !!(dx || dy);
    if (p.moving) { const was = { x: p.x, y: p.y }; this.move(p, dx * p.speed * dt, dy * p.speed * dt, p.radius); p.face = Math.atan2(dy, dx); p.walk += dt * p.speed / p.radius;
      if (p.target && Math.hypot(p.x - was.x, p.y - was.y) < p.speed * dt * CFG.WALK.stuck) { p.target = null; p.useOn = null; } }
    if (Controls.once('use')) { const t = this.nearestUsable(p.x, p.y, CFG.WALK.use); if (t) this.use(t); }
    /* walking into a bush: it hears `touch` once each time the player enters it */
    let inside = null; for (const b of this.bushes) if (U.hit(p.x, p.y, p.radius, b.x, b.y, b.radius)) { inside = b; break; }
    if (inside && inside !== p.touching) this.emit('touch', 'bush', { by: 'player' }, inside); p.touching = inside; },

  updateFolk(f, dt) { const W = CFG.WORLD;
    if (!f.goal) { f.moving = false; if ((f.wait -= dt) > 0) return; const a = U.rand(0, TAU), r = U.rand(0, W.folkRoam); f.goal = { x: Math.cos(a) * r, y: Math.sin(a) * r }; return; }
    const tx = f.goal.x - f.x, ty = f.goal.y - f.y, d = Math.hypot(tx, ty);
    if (d < CFG.WALK.arrive) { f.goal = null; f.wait = f.rest * U.rand(0.5, 1 + 0.5); f.moving = false; return; }
    const was = { x: f.x, y: f.y }; this.move(f, tx / d * f.speed * dt, ty / d * f.speed * dt, f.radius); f.face = Math.atan2(ty, tx); f.moving = true; f.walk += dt * f.speed / f.radius;
    if (Math.hypot(f.x - was.x, f.y - was.y) < f.speed * dt * CFG.WALK.stuck) { f.goal = null; f.wait = f.rest; } },

  /* a click or tap on the screen: on a thing, walk to it and use it; on the ground, walk there */
  click(c) { const g = Stage.ground(c.x, c.y); if (!g) return; const p = this.player, t = this.thingAt(g.x, g.y);
    p.target = { x: t ? t.obj.x : g.x, y: t ? t.obj.y : g.y }; p.useOn = t; },
  things() { const out = [{ key: 'player', obj: this.player }]; for (const f of this.folk) out.push({ key: 'passerby', obj: f }); for (const b of this.bushes) out.push({ key: 'bush', obj: b }); return out; },
  usable() { return this.things().filter(t => t.key !== 'player'); },
  thingAt(x, y) { let best = null, bd = Infinity; for (const t of this.usable()) { const d = Math.hypot(t.obj.x - x, t.obj.y - y); if (d < t.obj.radius * CFG.WALK.pick && d < bd) { bd = d; best = t; } } return best; },
  nearestUsable(x, y, r) { let best = null, bd = r; for (const t of this.usable()) { const d = Math.hypot(t.obj.x - x, t.obj.y - y) - t.obj.radius; if (d < bd) { bd = d; best = t; } } return best; },
  use(t) { const p = this.player; p.face = Math.atan2(t.obj.y - p.y, t.obj.x - p.x); this.emit('use', t.key, { by: 'player' }, t.obj); },

  /* a speech bubble over a thing's head (the Say function) */
  say(obj, text) { const old = this.says.find(s => s.obj === obj); if (old) { old.text = text; old.t = CFG.SAY.time; } else this.says.push({ obj, text, t: CFG.SAY.time }); },

  /* ---- the autopilot: walks (by clicking, as a player would) between the town, the bridge, the cave and the bushes, using things on the way ---- */
  bot(dt) { const p = this.player; this.botT -= dt; this.botUse -= dt;
    if (this.botT <= 0 || !p.target) { this.botT = CFG.BOT.leg; const spots = [this.bridge, this.cave, this.folk[0] || this.well, Rng.pick(this.bushes) || this.well, { x: U.rand(-CFG.WORLD.townR, CFG.WORLD.townR), y: U.rand(-CFG.WORLD.townR, CFG.WORLD.townR) }];
      const s = U.pick(spots); p.target = { x: s.x, y: s.y }; p.useOn = null; }
    if (this.botUse <= 0) { this.botUse = CFG.BOT.useEvery; Input.tapKey('KeyE'); } },

  /* ---- what the pieces can do and ask (assets/events-vocab.json) ---- */
  wire() {
    Events.clock = () => this.t;
    Events.action('Say', (ctx, a) => this.say(ctx.target, String(a.text)));
    Events.action('Rustle', (ctx, a) => { ctx.target.wob = +a.time; });
    Events.action('EndRun', () => { Game.score = Math.max(Game.score, 0); Game.setBest(); Game.go('gameover'); });
    Events.state('player.hp', () => this.player ? this.player.hp : 0);
    Events.target('player', () => this.player ? [{ key: 'player', obj: this.player }] : []);
    Events.target('nearby', (ctx, a) => this.things().filter(t => t.obj !== ctx.target && Math.hypot(t.obj.x - ctx.x, t.obj.y - ctx.y) < a.radius));
  },
};
