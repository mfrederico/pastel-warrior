// The simulation on a flat plane (x east, y south, world units, the town at 0,0): the world generated from a seed, the player,
// the townsfolk (baker, miller, elder, smith, passers-by), the bushes, coins on the ground, pebbles in flight, the sword's swing,
// movement and collision. No drawing here (stage.js, render.js) and no screens (main.js).
// Each thing's own numbers and reactions are in its piece (js/pieces/<key>.js): the engine makes the copy, emits `spawn` for it,
// then reads copy.speed and the rest, and emits what happens (`use`, `touch`) for the piece to answer.
// World.reset(seed) starts a run; World.update(dt) steps it; World.bot(dt) plays it for soak tests.
const World = {
  t: 0, seed: 0, player: null, folk: [], town: [], items: [], shots: [], bushes: [], trees: [], shaken: [], houses: [], solids: [], buckets: new Map(), says: [],
  river: null, bridge: null, cave: null, well: null, paths: [], cells: null, n: 0, botT: 0, botUse: 0, botBeg: new Map(), botAim: null, botBag: 0, botQuest: 0, botMap: 0,
  TOWNSFOLK: ['smith', 'baker', 'miller', 'elder'], // who stands at the door of each of the first houses round the square
  KIND: Object.fromEntries(['grass', 'path', 'plaza', 'water'].map((k, i) => [k, i])), // what each ground cell is (cells holds one number per cell)

  /* ---- a run: a new seed builds a new world around the same central town ---- */
  reset(seed, keep) { /* keep: a saved run being continued (js/quests.js): its quests, bosses slain, lost gear found and player */
    const W = CFG.WORLD; this.quests = Object.assign({}, keep && keep.quests); this.slain = (keep && keep.slain || []).slice(); this.taken = (keep && keep.taken || []).slice(); this.passed = (keep && keep.passed || []).slice(); this.gatesOpen = (keep && keep.gates || []).slice(); this.questBase = Object.assign({}, keep && keep.base); this.charted = (keep && keep.charted || []).slice(); this.unearthed = (keep && keep.unearthed || []).slice(); /* the buried chests dug up (js/desert.js) */ this.palaceIn = !!(keep && keep.palace); /* the palace guards let the player in (js/palace.js) */ /* the foe quests' kill counts when taken, the far ends reached (js/quests.js) */ /* the City's gates the guards let the player through, and the outer gates opened (js/city.js) */ this.wasAt = 'town'; this.t = 0; this.seed = seed != null ? seed : Math.floor(Math.random() * W.seeds); Rng.seed(this.seed);
    this.folk = []; this.town = []; this.items = []; this.shots = []; this.botBeg = new Map(); this.botAim = null; this.botBag = CFG.BOT.bagEvery; this.botQuest = CFG.BOT.questFirst; this.botMap = CFG.BOT.mapFirst; this.bushes = []; this.trees = []; this.shaken = []; this.houses = []; this.solids = []; this.buckets = new Map(); this.says = [];
    if (typeof Events !== 'undefined') Events.reset('game');
    this.genRiver(); this.genTown(); this.genCave(); this.genPaths(); this.genCells(); this.genTrees(); this.genBushes();
    this.player = { x: 0, y: W.plazaR * 0.5, face: Math.PI / 2, walk: 0, moving: false, target: null, useOn: null, touching: null, reload: 0, dashT: 0, swingT: 0, swingFace: 0, swingHalf: 0, dry: 0, poisonT: 0, poisonDmg: 0, poisonTick: 0 }; /* dry, poison: its status (js/status.js) */
    this.player.kills = {}; /* kills of each kind, for experience's falloff (js/quests.js giveXp) */ this.banner = null; this.pops = []; this.emit('spawn', 'player', {}, this.player); this.newBag(); if (keep) this.applySave(keep);
    /* the townsfolk with a trade: each stands in front of their own house's door, facing the square */
    this.TOWNSFOLK.forEach((key, i) => { const h = this.houses[i % this.houses.length], r = W.houseRing - W.houseW / 2 - W.folkStand;
      const o = { x: Math.cos(h.a) * r, y: Math.sin(h.a) * r, face: h.a + Math.PI, home: h.a + Math.PI, walk: 0, moving: false }; this.town.push({ key, obj: o }); this.emit('spawn', key, {}, o); });
    for (let i = 0; i < W.folk; i++) { const a = Rng.rand(0, TAU), f = { x: Math.cos(a) * W.folkRoam * 0.5, y: Math.sin(a) * W.folkRoam * 0.5, face: a, walk: 0, moving: false, goal: null, wait: Rng.rand(0, W.folkWait), look: i % CFG.PAL.folk.length };
      this.folk.push(f); this.emit('spawn', 'passerby', {}, f); }
    this.genLoot(); this.genCamps(); this.genLair(); this.genCaveArea(keep); this.genAreas(); /* the Seaside, the City and the Desert (js/areas.js) */ this.genFog(keep); /* fog of war (js/fog.js) */ this.botSeen = { x: this.player.x, y: this.player.y, t: CFG.BOT.stuck };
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
  wet(x, y) { const a = this.areaAt(x, y); if (a) return a.kind === 'sea' && this.seaAt(a, x, y); /* in an area (js/areas.js): the Seaside's sea (the City has none) */ return this.inRiver(x, y) && !this.onBridge(x, y); },
  /* the sealed bridge (CFG.SEAL): shut while its guard lives; beyond it is the bridge's far part (from the gate on) and the far side of the river */
  sealed() { return !this.slain.includes(CFG.SEAL.guard); },
  pastGate(x, y) { const b = this.bridge; if (!this.inForest(x, y)) return false; /* the cave and the areas are off the river's map */ return this.onBridge(x, y) ? (x - b.x) * this.river.side > b.len / 2 * CFG.SEAL.gate : Math.sign(x - this.riverX(y)) === this.river.side; },
  /* may o step to (x, y)? Not into water, nor into the City's walls and the gates shut or barred to it (js/city.js), nor (while sealed) from
     this side of the gate past it; a wader goes anywhere. The player stopped at the gate makes the guard hear `guard` (at most every sayEvery seconds) */
  barred(o, x, y) { if (o.wades) return false; if (this.wet(x, y) || this.walled(o, x, y)) return true; if (!this.sealed() || this.pastGate(o.x, o.y) || !this.pastGate(x, y)) return false;
    if (o === this.player && this.t - (this.guardT || -Infinity) > CFG.SEAL.sayEvery) { const g = this.foes.find(f => f.key === CFG.SEAL.guard); if (g) { this.guardT = this.t; this.emit('guard', g.key, { by: 'player' }, g.obj); } }
    return true; },

  /* the town: houses in a ring round the square, a gap left where the path to the bridge leaves, the well in the middle */
  genTown() { const W = CFG.WORLD, out = this.river.side > 0 ? 0 : Math.PI, step = TAU / W.houses;
    for (let i = 0; i < W.houses; i++) { let a = out + step * (i + 0.5) + Rng.rand(-W.houseGap, W.houseGap) * 0.5;
      const h = { x: Math.cos(a) * W.houseRing, y: Math.sin(a) * W.houseRing, a, look: i };
      this.houses.push(h); this.solid(h.x, h.y, Math.max(W.houseW, W.houseD) * 0.5, 'house'); }
    this.well = { x: 0, y: 0, radius: W.wellR }; this.solid(0, 0, W.wellR, 'well'); this.emit('spawn', 'well', {}, this.well); },

  /* the cave mouth: out in the forest, not in the river, at a random bearing from town */
  genCave() { const W = CFG.WORLD; let x = 0, y = 0;
    const sp = this.seaPath(); /* not on the path to the Seaside either (js/areas.js) */
    for (let i = 0; i < W.tries; i++) { const a = Rng.rand(0, TAU); x = Math.cos(a) * W.caveDist; y = Math.sin(a) * W.caveDist; if (!this.inRiver(x, y, W.caveClear) && this.segDist(x, y, sp) > W.caveClear + W.pathW) break; }
    this.cave = { x, y, face: Math.atan2(-y, -x) }; this.solid(x, y, W.caveR, 'cave'); },

  /* the dirt paths: town to the bridge and on past it (to the City's signpost), town to the cave (crossing the bridge when the cave is over the river), and town to the Seaside */
  genPaths() { const W = CFG.WORLD, b = this.bridge, s = this.river.side, far = b.x + s * (b.len / 2 + W.townR);
    this.paths = [[0, 0, b.x - s * b.len / 2, b.y], [b.x - s * b.len / 2, b.y, b.x + s * b.len / 2, b.y], [b.x + s * b.len / 2, b.y, far, b.y + Rng.rand(-W.townR, W.townR)]];
    const across = Math.sign(this.cave.x - this.riverX(this.cave.y)) === s;
    this.paths.push(across ? [b.x + s * b.len / 2, b.y, this.cave.x, this.cave.y] : [0, 0, this.cave.x, this.cave.y]);
    const sp = this.seaPath(); this.paths.push([0, 0, sp[0], sp[1]], sp); /* and out of town the other way, to the Seaside's signpost at the map's edge */
    this.paths.push(this.cityPath()); /* and on from the end of the path past the bridge to the City's signpost at the map's edge across the river (js/city.js) */ },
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
  /* a tree: its trunk is a solid that remembers the tree, so a pebble or the sword that meets it shakes it (the tree piece) */
  addTree(x, y) { const W = CFG.WORLD, s = Rng.rand(W.treeSize[0], W.treeSize[1]), t = { x, y, s, look: Rng.next(), radius: W.treeR * s, wob: 0 }; t.i = this.trees.length; this.trees.push(t); this.solid(x, y, t.radius, 'tree', t); },
  genTrees() { const W = CFG.WORLD, h = W.size / 2 - W.cell;
    for (let g = 0; g < W.groves; g++) { const cx = Rng.rand(-h, h), cy = Rng.rand(-h, h);
      for (let k = 0; k < W.grovePer; k++) { const a = Rng.rand(0, TAU), r = Rng.rand(0, W.groveR), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (this.free(x, y, W.treeGap)) this.addTree(x, y); } }
    for (let k = 0; k < W.scatter; k++) { const x = Rng.rand(-h, h), y = Rng.rand(-h, h); if (this.free(x, y, W.treeGap)) this.addTree(x, y); }
    /* rows of trees along the map's edge frame the world and keep the player in it, but for the paths to the Seaside and the City */
    const sp = this.seaPath(), cp = this.cityPath(); for (let row = 0; row < W.border; row++) { const e = h - row * W.treeGap; for (let d = -e; d <= e; d += W.treeGap) for (const [x, y] of [[d, -e], [d, e], [-e, d], [e, d]]) {
      const jx = x + Rng.rand(-W.cell, W.cell) * 0.5, jy = y + Rng.rand(-W.cell, W.cell) * 0.5; if (!this.inRiver(jx, jy, W.cell) && this.segDist(jx, jy, sp) > W.pathW && this.segDist(jx, jy, cp) > W.pathW && !this.near(jx, jy, W.treeGap * 0.5)) this.addTree(jx, jy); } } },
  genBushes() { const W = CFG.WORLD, h = W.size / 2 - W.cell * W.border;
    for (let k = 0; k < W.bushes; k++) for (let t = 0; t < W.tries; t++) { const x = Rng.rand(-h, h), y = Rng.rand(-h, h) * (t < W.tries / 2 ? 0.5 : 1);
      if (!this.free(x, y, W.bushGap, W.bushNearTown) || this.bushes.some(b => U.dist2(b.x, b.y, x, y) < W.bushGap * W.bushGap)) continue;
      const b = { x, y, wob: 0, look: Rng.next() }; this.bushes.push(b); this.emit('spawn', 'bush', {}, b); break; } },

  /* ---- solid things (trees, houses, the well, the cave), bucketed so a test looks only at the few nearby ---- */
  solid(x, y, r, kind, obj) { const s = { x, y, r, kind, obj }; this.solids.push(s); const k = this.bucketKey(x, y); if (!this.buckets.has(k)) this.buckets.set(k, []); this.buckets.get(k).push(s); return s; },
  bucketKey(x, y) { const c = CFG.WORLD.solidCell; return Math.floor(x / c) + ',' + Math.floor(y / c); },
  eachNear(x, y, fn) { const c = CFG.WORLD.solidCell, bx = Math.floor(x / c), by = Math.floor(y / c);
    for (let j = by - 1; j <= by + 1; j++) for (let i = bx - 1; i <= bx + 1; i++) { const L = this.buckets.get(i + ',' + j); if (L) for (const s of L) if (fn(s) === false) return; } },
  near(x, y, gap) { let hit = false; this.eachNear(x, y, s => { if (Math.hypot(s.x - x, s.y - y) < gap + (s.kind === 'tree' ? 0 : s.r)) { hit = true; return false; } }); return hit; },
  /* a mover of radius r goes by (dx, dy): blocked by water, pushed out of solids, kept on the map */
  move(o, dx, dy, r) { const h = CFG.WORLD.size / 2 - r; /* a wader (the Bridge Ogre: its piece's wades) walks in the river too */
    if (!this.barred(o, o.x + dx, o.y)) o.x += dx; if (!this.barred(o, o.x, o.y + dy)) o.y += dy; /* water, and the sealed bridge's gate */
    this.eachNear(o.x, o.y, s => { const ddx = o.x - s.x, ddy = o.y - s.y, d = Math.hypot(ddx, ddy), m = s.r + r; if (d < m && d > 0) { const nx = o.x + ddx / d * (m - d), ny = o.y + ddy / d * (m - d); if (!this.barred(o, nx, ny)) { o.x = nx; o.y = ny; } } });
    const ar = this.areaAt(o.x, o.y); if (ar) { o.x = U.clamp(o.x, ar.x0 + r, ar.x1 - r); o.y = U.clamp(o.y, ar.y0 + r, ar.y1 - r); return; } /* in an area (js/areas.js): kept inside its edges */
    if (this.cv && this.isCave(o.y)) { const cv = this.cv, c = CFG.CAVE.cell; o.x = U.clamp(o.x, cv.x0 + r, cv.x0 + cv.n * c - r); o.y = U.clamp(o.y, cv.y0 + r, cv.y0 + cv.m * c - r); return; } /* in the cave (js/cave.js): kept inside its blocks */
    o.x = U.clamp(o.x, -h, h); o.y = U.clamp(o.y, -h, h); },

  /* ---- a step of play ---- */
  update(dt) { this.t += dt; if (typeof Events !== 'undefined') Events.update();
    this.updatePlayer(dt); this.updateStatus(dt); /* poison's bites (js/status.js) */ this.updateFoes(dt); this.stepArmy(dt); /* the battle's clock at the North Gate (js/army.js) */ this.updateGuards(dt); /* the City's spear guards (js/city.js) */ for (const f of this.folk) this.updateFolk(f, dt);
    for (const t of this.town) this.updateStander(t.obj, dt);
    if (this.banner && (this.banner.t -= dt) <= 0) this.banner = null; this.updatePops(dt); this.updateItems(dt); this.updateShots(dt); this.updateGear(dt); this.watchTown(); this.watchCave(dt); this.watchAreas(); this.watchCatacomb(); this.watchPalace(); /* the throne hall's doors out (js/palace.js) */ this.fogStep();
    for (const b of this.bushes) if (b.wob > 0) b.wob = Math.max(0, b.wob - dt);
    for (let i = this.shaken.length - 1; i >= 0; i--) { const t = this.shaken[i]; t.wob = Math.max(0, t.wob - dt); if (t.wob <= 0) { this.shaken.splice(i, 1); Stage.shakeTree(t); } } /* the trees still shaking (Rustle) */
    this.fadeSays(dt);
    const p = this.player, k = U.damp(CFG.STAGE.cam.follow, dt); Stage.focus.x += (p.x - Stage.focus.x) * k; Stage.focus.y += (p.y - Stage.focus.y) * k; },

  updatePlayer(dt) { const p = this.player, a = Controls.axis();
    if (this.stepFishing(dt)) return; /* at the pier, fishing (js/fishing.js): its presses and holds, in place of walking and fighting */
    for (const c of Controls.clicks()) this.click(c);
    let dx = 0, dy = 0;
    if (a.x || a.y) { const d = Stage.dir(a.x, a.y); dx = d.x; dy = d.y; p.target = null; p.useOn = null; }
    else if (p.target) { if (p.useOn) { p.target.x = p.useOn.obj.x; p.target.y = p.useOn.obj.y; } /* walking to someone follows them as they stroll */
      const foe = p.useOn && this.isFoe(p.useOn.key), tx = p.target.x - p.x, ty = p.target.y - p.y, d = Math.hypot(tx, ty), stop = foe ? p.gear.weapon.reach * CFG.WALK.reachIn : p.useOn ? CFG.WALK.use * 0.5 : CFG.WALK.arrive;
      if (foe && p.useOn.obj.gone) { p.target = null; p.useOn = null; } /* the foe it walked to is gone */
      else if (d <= stop) { if (foe) this.attack(p.useOn.obj); else if (p.useOn) this.use(p.useOn); p.target = null; p.useOn = null; } else { dx = tx / d; dy = ty / d; } }
    p.moving = !!(dx || dy); const sp = this.speedNow(); /* the walk speed with the worn gear's speed_bonus (boots) */
    if (p.dashT > 0) { p.dashT -= dt; this.move(p, Math.cos(p.dashA) * p.dashS * dt, Math.sin(p.dashA) * p.dashS * dt, p.radius); p.moving = true; p.walk += dt * p.dashS / p.radius; p.vx = Math.cos(p.dashA) * p.dashS; p.vy = Math.sin(p.dashA) * p.dashS; }
    else if (this.onIce(p.x, p.y)) this.slide(p, dx, dy, sp, dt); /* on the Frostpine Pass's ice: a slide (js/pass.js) */
    else if (p.moving) { const was = { x: p.x, y: p.y }; this.move(p, dx * sp * dt, dy * sp * dt, p.radius); p.face = Math.atan2(dy, dx); p.walk += dt * sp / p.radius; p.vx = dx * sp; p.vy = dy * sp; /* (the speed it carries onto ice) */
      if (p.target && Math.hypot(p.x - was.x, p.y - was.y) < sp * dt * CFG.WALK.stuck) { p.target = null; p.useOn = null; } }
    else { p.vx = 0; p.vy = 0; }
    if (Controls.once('use')) { const t = this.nearestUsable(p.x, p.y, CFG.WALK.use); if (t) this.use(t); }
    /* the sling: fire held (Space / J, the FIRE button, or the left mouse button held down) throws pebbles toward the pointer */
    p.reload -= dt; p.swingT = Math.max(0, p.swingT - dt);
    if (Controls.down('fire', CFG.WALK.holdFire) && p.reload <= 0) { const at = this.aimPoint(); p.target = null; p.useOn = null; this.shoot(at.x, at.y); }
    /* the sword: attack (L, right click, the ATTACK button) swings it toward the pointer; with no sword the player says so */
    if (Controls.once('attack')) this.attack(this.aimPoint());
    /* walking into a bush: it hears `touch` once each time the player enters it */
    let inside = null; for (const b of this.bushes) if (U.hit(p.x, p.y, p.radius, b.x, b.y, b.radius)) { inside = b; break; }
    if (inside && inside !== p.touching) this.emit('touch', 'bush', { by: 'player' }, inside); p.touching = inside; },

  updateFolk(f, dt) { const W = CFG.WORLD;
    if (!f.goal) { f.moving = false; if ((f.wait -= dt) > 0) return; const a = U.rand(0, TAU), r = U.rand(0, W.folkRoam); f.goal = { x: Math.cos(a) * r, y: Math.sin(a) * r }; return; }
    const tx = f.goal.x - f.x, ty = f.goal.y - f.y, d = Math.hypot(tx, ty);
    if (d < CFG.WALK.arrive) { f.goal = null; f.wait = f.rest * U.rand(0.5, 1 + 0.5); f.moving = false; return; }
    const was = { x: f.x, y: f.y }; this.move(f, tx / d * f.speed * dt, ty / d * f.speed * dt, f.radius); f.face = Math.atan2(ty, tx); f.moving = true; f.walk += dt * f.speed / f.radius;
    if (Math.hypot(f.x - was.x, f.y - was.y) < f.speed * dt * CFG.WALK.stuck) { f.goal = null; f.wait = f.rest; } },

  /* a townsperson with a trade stands at their door and turns to face whoever comes near, then back to the square */
  updateStander(o, dt) { const p = this.player, d = Math.hypot(p.x - o.x, p.y - o.y), want = d < CFG.WALK.use * 2 ? Math.atan2(p.y - o.y, p.x - o.x) : o.home;
    let da = want - o.face; da = Math.atan2(Math.sin(da), Math.cos(da)); o.face += da * U.damp(CFG.WALK.turn, dt); },

  /* ---- the sling and the sword ---- */
  /* where the player aims: the pointer on the ground (mouse aim), the bot's aim, or straight ahead (keyboard, touch) */
  aimPoint() { const p = this.player, a = this.botAim || Controls.aim(); if (a) return a; return { x: p.x + Math.cos(p.face) * CFG.WALK.use, y: p.y + Math.sin(p.face) * CFG.WALK.use }; },
  /* a pebble leaves the player's hand toward (x, y); its speed, damage and life are the pebble piece's */
  shoot(x, y) { const p = this.player, a = Math.atan2(y - p.y, x - p.x), o = { x: p.x + Math.cos(a) * p.radius, y: p.y + Math.sin(a) * p.radius, dir: a, age: 0, hitSet: [] }, key = this.shotKey();
    this.emit('spawn', key, { by: 'player' }, o); o.vx = Math.cos(a) * o.speed; o.vy = Math.sin(a) * o.speed;
    const s = { key, obj: o }; this.shots.push(s); p.face = a; p.reload = p.sling_reload; Stage.add(s); },
  updateShots(dt) { for (let i = this.shots.length - 1; i >= 0; i--) { const s = this.shots[i], o = s.obj; o.age += dt; o.x += o.vx * dt; o.y += o.vy * dt;
      if (!o.gone && o.foe) { const p = this.player; if (U.hit(o.x, o.y, o.radius, p.x, p.y, p.radius)) { o.struck = { key: 'player', obj: p }; this.emit('strike', s.key, { what: 'player' }, o); } }
      else if (!o.gone) for (const t of this.targets()) if (!o.hitSet.includes(t.obj) && U.hit(o.x, o.y, o.radius, t.obj.x, t.obj.y, t.obj.radius)) { o.hitSet.push(t.obj); o.struck = t; this.emit('strike', s.key, { what: t.key }, o); if (o.gone) break; }
      if (!o.gone) this.eachNear(o.x, o.y, so => { if (Math.hypot(so.x - o.x, so.y - o.y) < so.r + o.radius) { o.struck = so.obj ? { key: so.kind, obj: so.obj } : null; this.emit('strike', s.key, { what: so.kind }, o); return false; } });
      if (o.gone || o.age > o.life) { Stage.remove(s); this.shots.splice(i, 1); } } },
  /* the sword's swing: every target within its reach and arc toward (x, y) is hit with its damage. Strength adds damage, dexterity
     shortens the swing and lengthens the reach, intelligence gives a chance of a critical hit (js/attrs.js); a foe's hit shows its number */
  attack(at) { const p = this.player, w = p.gear.weapon; if (p.swingT > 0) return;
    if (!w) { this.emit('unarmed', 'player', {}, p); return; }
    const a = Math.atan2(at.y - p.y, at.x - p.x), half = w.arc * CFG.DEG / 2, reach = this.reachNow(w), dmg = this.swordDamage(w); p.face = a; p.swingFace = a; p.swingHalf = half; p.swingDur = this.swingTime(w); p.swingT = p.swingDur; p.target = null; p.useOn = null;
    this.emit('swing', w.key, { by: 'player' }, w);
    for (const t of this.targets()) { const dx = t.obj.x - p.x, dy = t.obj.y - p.y, d = Math.hypot(dx, dy); if (d > reach + t.obj.radius) continue;
      let da = Math.atan2(dy, dx) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (!(Math.abs(da) <= half || d < t.obj.radius)) continue;
      const foe = t.obj.max_hp !== undefined, crit = foe && Math.random() < this.critChance(), n = crit ? Math.round(dmg * this.critMul()) : dmg, was = t.obj.hp;
      this.hitThing(t, n, 'sword'); if (foe && t.obj.hp < was) { this.pop(t.obj, n, crit); if (crit) this.emit('crit', 'player', { amount: n }, p); } }
    /* the trees in the swing's reach and arc are shaken (their trunks are solids, found near the player) */
    const trees = []; this.eachNear(p.x, p.y, so => { if (so.kind === 'tree' && so.obj) trees.push(so.obj); });
    for (const o of trees) { const dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy); if (d > reach + o.radius) continue;
      let da = Math.atan2(dy, dx) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) <= half || d < o.radius) this.hitThing({ key: 'tree', obj: o }, dmg, 'sword'); } },

  /* ---- things on the ground: they pop out with a hop. Coins (auto in their piece: gold takes no bag room) then roll to the player once they are near (the coin's magnet) and are taken by walking over them; everything else waits to be picked up by hand (a click on it, or E in reach: usable) ---- */
  drop(key, n, from) { const D = CFG.DROP, p = this.player;
    for (let k = 0; k < n; k++) { const a = Math.atan2(p.y - from.y, p.x - from.x) + U.rand(-D.fan, D.fan), r = U.rand(D.near, D.far);
      const o = { key, x: from.x, y: from.y, z: D.height * 0.5, vz: D.height / D.hop * 2, hop: D.hop, gx: (Math.cos(a) * r) / D.hop, gy: (Math.sin(a) * r) / D.hop, spin: U.rand(0, TAU), met: false };
      this.emit('spawn', key, {}, o); const it = { key, obj: o }; this.items.push(it); Stage.add(it); } },
  updateItems(dt) { const p = this.player, G = CFG.DROP.gravity;
    for (let i = this.items.length - 1; i >= 0; i--) { const it = this.items[i], o = it.obj; o.spin += dt * CFG.DROP.spin;
      if (o.hop > 0) { o.hop -= dt; this.move(o, o.gx * dt, o.gy * dt, o.radius); o.vz -= G * dt; o.z = Math.max(0, o.z + o.vz * dt); if (o.hop <= 0) o.z = 0; }
      else if (o.auto) { const dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy); if (d < o.magnet && d > 1) { const k = Math.min(d, CFG.DROP.roll * dt); o.x += dx / d * k; o.y += dy / d * k; }
        const on = U.hit(p.x, p.y, p.radius, o.x, o.y, o.radius); if (on && !o.met) this.emit('pickup', it.key, { by: 'player' }, o); o.met = on; }
      if (o.gone) { Stage.remove(it); this.items.splice(i, 1); } } },

  /* a click or tap on the screen: on a thing, walk to it and use it; on the ground, walk there */
  /* a click on an enemy with a sword in hand walks into reach and swings ("attack: click an enemy"); a click on any other target
     (a bush, or an enemy with no sword yet) fires the sling at it ("fire: click a target") */
  click(c) { const g = Stage.ground(c.x, c.y); if (!g) return; const p = this.player, t = this.thingAt(g.x, g.y);
    if (t && this.isFoe(t.key) && p.gear.weapon) { p.target = { x: t.obj.x, y: t.obj.y }; p.useOn = t; return; }
    if (t && this.isTarget(t.key)) { if (p.reload <= 0) this.shoot(t.obj.x, t.obj.y); return; }
    p.target = { x: t ? t.obj.x : g.x, y: t ? t.obj.y : g.y }; p.useOn = t; },
  things() { const out = [{ key: 'player', obj: this.player }]; for (const t of this.town) out.push(t); for (const f of this.folk) out.push({ key: 'passerby', obj: f }); for (const b of this.bushes) out.push({ key: 'bush', obj: b });
    for (const f of this.foes) out.push(f); for (const i of this.items) out.push(i); for (const s of this.shots) out.push(s);
    for (const c of this.chests) out.push({ key: 'chest', obj: c }); for (const r of this.runes) out.push({ key: 'rune', obj: r }); /* the cave's things (js/cave.js) */
    if (this.door) out.push({ key: 'cavedoor', obj: this.door }); if (this.cave) out.push({ key: 'cave-mouth', obj: this.cave }); if (this.exit) out.push({ key: 'cave-exit', obj: this.exit });
    for (const w of this.ways) out.push({ key: 'signpost', obj: w }); /* the signposts to the areas and back (js/areas.js) */
    for (const a of this.areas) if (a.dig) out.push({ key: 'buried-chest', obj: a.dig }); /* the Desert's buried chest (js/desert.js) */
    for (const a of this.areas) if (a.shrine) out.push({ key: 'drowned-shrine', obj: a.shrine }); /* the Marsh's drowned shrine (js/marsh.js) */
    for (const a of this.areas) { if (a.palace) out.push({ key: 'palace', obj: a.palace }); if (a.kind === 'palace') out.push({ key: 'palace-exit', obj: a.way }); } /* the Palace's doors and the throne hall's (js/palace.js) */
    for (const g of this.guards) out.push(g); for (const a of this.areas) for (const g of a.gates || []) out.push({ key: 'city-gate', obj: g }); return out; }, /* the City's spear guards and gates (js/city.js) */
  /* what E or a click can use: the townsfolk, the well, the bushes, in the cave the closed chests and the rune stones, the pier's end, and the things
     lying on the ground (once landed) that are picked up by hand: using one picks it up */
  usable() { const out = this.town.slice(); for (const it of this.items) if (this.byHand(it)) out.push(it); if (this.well) out.push({ key: 'well', obj: this.well }); for (const f of this.folk) out.push({ key: 'passerby', obj: f }); for (const b of this.bushes) out.push({ key: 'bush', obj: b });
    for (const c of this.chests) if (!c.open) out.push({ key: 'chest', obj: c }); for (const r of this.runes) if (!r.lit) out.push({ key: 'rune', obj: r });
    for (const a of this.areas) if (a.pier && !this.fishing) out.push({ key: 'pier', obj: a.pier }); /* the pier's far end: E there fishes (js/fishing.js) */
    for (const g of this.guards) out.push(g); /* the City's spear guards: a talk (js/city.js) */
    for (const a of this.areas) if (a.fountain) out.push({ key: 'fountain', obj: a.fountain }); /* the City's fountain: a drink (js/status.js) */
    for (const a of this.areas) if (a.dig && !a.dig.open) out.push({ key: 'buried-chest', obj: a.dig }); /* the Desert's buried chest, until dug up: a spadeful (js/desert.js) */
    for (const a of this.areas) if (a.shrine && !a.shrine.open) out.push({ key: 'drowned-shrine', obj: a.shrine }); /* the Marsh's drowned shrine, while its blade is on the altar (js/marsh.js) */
    for (const a of this.areas) if (a.crypt) out.push({ key: 'catacomb', obj: a.crypt }); /* the Graveyard's catacomb entrance: its grate (js/graveyard.js) */
    for (const a of this.areas) if (a.palace) out.push({ key: 'palace', obj: a.palace }); /* the Palace's doors (js/palace.js) */ return out; },
  /* what a pebble or the sword can hit: the bushes and the foes */
  isTarget(key) { return key === 'bush' || this.isFoe(key); },
  targets() { return this.bushes.map(b => ({ key: 'bush', obj: b })).concat(this.foes); },
  /* what a click lands on: a foe first (the thing a click on it is most likely for), else anything usable */
  thingAt(x, y) { let best = null, bd = Infinity; for (const t of this.foes.concat(this.usable())) { const d = Math.hypot(t.obj.x - x, t.obj.y - y); if (d < t.obj.radius * CFG.WALK.pick && d < bd) { bd = d; best = t; } } return best; },
  nearestUsable(x, y, r) { let best = null, bd = r; for (const t of this.usable()) { const d = Math.hypot(t.obj.x - x, t.obj.y - y) - t.obj.radius; if (d < bd) { bd = d; best = t; } } return best; },
  use(t) { const p = this.player; if (this.items.includes(t)) { if (this.byHand(t)) this.emit('pickup', t.key, { by: 'player' }, t.obj); return; } /* a thing on the ground: picked up (its piece takes it, or says full) */
    p.face = Math.atan2(t.obj.y - p.y, t.obj.x - p.x); this.emit('use', t.key, { by: 'player' }, t.obj); },
  /* a thing on the ground the player picks up by hand: landed, still there, and not one that is taken by walking over it (a coin) */
  byHand(it) { const o = it.obj; return !o.auto && !o.gone && !(o.hop > 0); },
  /* the thing on the ground the pointer is over (for its name tag and a click), or null */
  groundItemAt(x, y) { let best = null, bd = Infinity; for (const it of this.items) { if (!this.byHand(it)) continue; const d = Math.hypot(it.obj.x - x, it.obj.y - y); if (d < it.obj.radius * CFG.WALK.pick && d < bd) { bd = d; best = it; } } return best; },
  /* what a thing on the ground is called: its piece's title, else its key in words */
  itemName(o) { return o.title || o.key.replace(/-/g, ' ').replace(/^./, ch => ch.toUpperCase()); },

  fadeSays(dt) { for (let i = this.says.length - 1; i >= 0; i--) if ((this.says[i].t -= dt) <= 0) this.says.splice(i, 1); },
  /* a speech bubble over a thing's head (the Say function) */
  say(obj, text) { const old = this.says.find(s => s.obj === obj); if (old) { old.text = text; old.t = CFG.SAY.time; } else this.says.push({ obj, text, t: CFG.SAY.time }); },

  /* ---- the autopilot: a beggar's day. With no sword it picks up coins, begs from whoever it has not asked lately and, with
     enough gold, walks to the smith and buys the Twig Sword (the shop's own bot buys). With a sword it walks out to the bushes,
     goes for the nearest foe (stepping out of a crouching wolf's line), swings at it and slings pebbles; with no foe near, the bushes. It walks by setting a walk target and uses things on arrival, as a click would ---- */
  /* the autopilot picks up each thing on the ground as it comes within reach (once each time it comes near, as walking over it used to: a full bag says so once) */
  botGrab() { const p = this.player; for (const it of this.items.slice()) { if (!this.byHand(it)) continue; const o = it.obj, near = Math.hypot(o.x - p.x, o.y - p.y) - o.radius < CFG.WALK.use * 0.5; if (near && !o.botNear) this.use(it); o.botNear = near; } },
  bot(dt) { this.botThink(dt); const t = this.player.target; this.botWanted = t ? { x: t.x, y: t.y } : null; }, /* botWanted: where it meant to walk (the stuck check reads it next step) */
  botThink(dt) { const p = this.player, B = CFG.BOT; this.botT -= dt; this.botUse -= dt; this.botBag -= dt; this.botQuest -= dt; this.botMap -= dt; this.botAim = null; this.botGrab();
    /* wedged between trees on any walk (outside the cave, whose passages it follows): a short detour to one side */
    if (!this.inCave() && !this.inCatacomb()) { if (this.botDetouring(dt)) return; this.botStuck(dt); } /* (nor in the catacomb, whose passages it follows too) */
    /* a look in the bag now and then (the bag screen's own bot wears what it finds there, then closes it) */
    /* a look at the quest log and the big map now and then (their own bots reads it, then closes it); not in a soak's last stand, whose
       seconds go to reaching game over */
    const lastStand = typeof Test !== 'undefined' && Test.soak && Test.t >= Test.soak * B.lastStand;
    if (this.botQuest <= 0 && !lastStand) { this.botQuest = B.questEvery; Input.tapKey('KeyQ'); return; }
    if (this.botMap <= 0 && !lastStand) { this.botMap = B.mapEvery; Input.tapKey('Tab'); return; } /* and at the big map */
    if (this.botBag <= 0 || this.botFood() >= 0) { this.botBag = B.bagEvery; Input.tapKey('KeyI'); return; } /* hurt and carrying food: open the bag to eat */
    /* a soak's last stand: armed and past its share of the soak, the bot stops dodging and charges the hardest foe, so a short soak
       still plays the run's end (game over) and the new run after it */
    if (this.botLastStand(dt)) return;
    if (this.fishing) { this.botFishStep(); return; } /* a line out at the pier: lock, hook and reel (js/fishing.js) */
    /* inside a slam's ring on the ground: walk straight out of it, away from its centre */
    const ring = this.foes.find(f => f.obj.slamT > 0 && Math.hypot(p.x - f.obj.slamX, p.y - f.obj.slamY) < f.obj.slamR + p.radius * B.ringPad);
    if (ring) { const o = ring.obj, a = Math.atan2(p.y - o.slamY, p.x - o.slamX) || 0, r = o.slamR + p.radius * B.ringOut; p.target = { x: o.slamX + Math.cos(a) * r, y: o.slamY + Math.sin(a) * r }; p.useOn = null; return; }
    const room = this.bagFree() > 0, coin = this.nearest(this.items.filter(it => it.key === 'coin' || room), p, B.coinSeek); if (coin) { p.target = { x: coin.obj.x, y: coin.obj.y }; p.useOn = null; return; }
    if (this.inCave()) { this.botInCave(dt); return; } /* in the cave: bats, chests, the runes, the golem, then out (js/cave.js) */
    if (this.inArea()) { this.botInArea(dt); return; } /* at the Seaside: crabs for a while, then back (js/areas.js) */
    /* the smith: for the sword first, then for whatever in the stock the bot can afford and has not got, or a sword it can forge */
    const smith = this.town.find(t => t.key === 'smith'), want = CFG.SHOP.stock.find(k => !this.owns(k) && p.gold >= Events.values(k).price), forge = p.gear.weapon && this.canForge();
    if (smith && (want && (!p.gear.weapon || room) || forge)) { if (p.useOn !== smith) { p.target = { x: smith.obj.x, y: smith.obj.y }; p.useOn = smith; } return; }
    /* the bakery (its quest done): armed, with no food in the bag, room for some and gold for the cheapest, walk to the baker and buy */
    const baker = this.town.find(t => t.key === 'baker' && this.questStage(t.obj) === 'done'), cheap = Math.min(...CFG.BAKERY.stock.map(k => Events.values(k).price || 0));
    if (baker && p.gear.weapon && room && p.gold >= cheap && !p.bag.some(o => this.isFood(o))) { if (p.useOn !== baker) { p.target = { x: baker.obj.x, y: baker.obj.y }; p.useOn = baker; } return; }
    /* a giver with a quest or a gift to give ("!") or one whose things are in the bag ("?"): walk to them and talk (handing in walks back to town) */
    const giver = this.town.find(t => { if (t.obj.city) return false; const s = this.questStage(t.obj); /* the City's givers: only once there (js/city.js) */ return s === 'offer' || s === 'ready' || this.giftStage(t.obj) === 'ready'; });
    if (giver) { if (p.useOn !== giver) { p.target = { x: giver.obj.x, y: giver.obj.y }; p.useOn = giver; } return; }
    if (this.botToSea()) return; /* once a run, armed: a visit to the Seaside (js/areas.js) */
    if (this.botToCity()) return; /* once a run, armed, the bridge open: a visit to the City (js/city.js) */
    if (this.botToCave()) return; /* armed, with the elder's quest: off to the cave */
    if (!p.gear.weapon && this.botSlingForFame()) return; /* fame too low to beg: sling at slimes until it is back up */
    if (!p.gear.weapon) { if (p.useOn) return; /* on the way to someone: let the walk finish and the use happen */
      const folk = this.town.filter(t => t.key !== 'smith' && !t.obj.city).concat(this.folk.map(f => ({ key: 'passerby', obj: f }))), ready = folk.filter(t => this.t >= (this.botBeg.get(t.obj) || 0));
      /* nobody ready: wait. Asking again too soon only gets a shoo, and a shoo starts that one's patience (beg_cooldown) over */
      const who = this.nearest(ready, p, Infinity); if (who) { this.botBeg.set(who.obj, this.t + (who.obj.beg_cooldown || 0) + B.begPad); p.target = { x: who.obj.x, y: who.obj.y }; p.useOn = who; } return; }
    /* armed: out to the nearest foe on this side of the river, swinging when it is in reach and slinging pebbles on the way; a wolf
       crouching nearby first makes it step aside, out of the lunge's line. With no foe left, the bushes: swing at them for coins */
    const wolf = this.foes.find(f => f.obj.crouchT > 0 && Math.hypot(f.obj.x - p.x, f.obj.y - p.y) < B.dodge);
    if (wolf) { const a = wolf.obj.lungeA + Math.PI / 2 * wolf.obj.spin; p.target = { x: p.x + Math.cos(a) * B.dodge * 0.5, y: p.y + Math.sin(a) * B.dodge * 0.5 }; p.useOn = null; return; }
    const side = o => this.riverSide(o), mine = side(p), foe = this.nearest(this.foes.filter(f => side(f.obj) === mine), p, B.fightSeek);
    const goal = foe || this.nearest(this.targets().filter(t => !this.isFoe(t.key)), p, Infinity); if (!goal) return; this.botGoal = goal.obj; this.botAim = { x: goal.obj.x, y: goal.obj.y };
    const d = Math.hypot(goal.obj.x - p.x, goal.obj.y - p.y), reach = p.gear.weapon.reach + (goal.obj.radius || 0) * 0.5;
    /* a bush only gives so many coins: after bushTime in reach of one the bot moves on to the next */
    if (d < reach) { p.target = null; if (p.swingT <= 0) Input.tapKey('KeyL'); if (!foe) { if (this.botBush !== goal.obj) { this.botBush = goal.obj; this.botT = B.bushTime; } else if (this.botT <= 0) goal.obj.botDone = true; } }
    else { p.target = { x: goal.obj.x, y: goal.obj.y }; p.useOn = null; if (d < B.slingAt && this.botUse <= 0) { this.botUse = B.useEvery; Input.tapKey('KeyJ'); } } },
  /* a failed beg costs fame (js/pieces/group-folk.js): at or under CFG.BOT.fameFloor the unarmed bot leaves begging for a while and
     walks out to the nearest foe on its side of the river, slinging pebbles at it from slingAt; each kill earns fame back */
  botSlingForFame() { const p = this.player, B = CFG.BOT; if ((p.fame || 0) > B.fameFloor) return false;
    const side = o => this.riverSide(o), foe = this.nearest(this.foes.filter(f => side(f.obj) === side(p) && !(f.obj.botSkip > this.t)), p, B.fightSeek); if (!foe) return false;
    const o = foe.obj, d = Math.hypot(o.x - p.x, o.y - p.y); p.useOn = null; this.botGoal = o; this.botAim = { x: o.x, y: o.y };
    p.target = d > B.slingAt * B.slingNear ? { x: o.x, y: o.y } : null; if (d < B.slingAt && this.botUse <= 0) { this.botUse = B.useEvery; Input.tapKey('KeyJ'); } return true; },
  /* the last stand (only under a soak, Test.soak): from lastStand of the soak's seconds on, with a sword, walk at the nearest of the
     brave foes (the Bridge Ogre or a wolf, who come at it, unlike a goblin, who keeps away; any foe when none of those is left), swing at any foe in reach on the way (until guardDown of the soak, when it stops swinging so the foes end the run),
     never step out of a ring or a lunge's line, and pick nothing up. It walks round the cave mouth (and out, if it stumbled in) */
  botLastStand(dt) { const p = this.player, B = CFG.BOT, soak = typeof Test !== 'undefined' && Test.soak;
    if (!soak || !p.gear.weapon || Test.t < soak * B.lastStand) return false; const cave = this.inCave();
    if (cave) { p.useOn = null; this.botGo(this.exit, null); return true; } /* stumbled into the cave: out again (its bats do not end a run) */
    const ar = this.area(); if (ar) { p.useOn = null; p.target = this.areaExit(ar); return true; } /* at the Seaside or the City: back to the forest (crabs are too mild to end a run, the City is safe) */
    const side = q => this.riverSide(q), open = this.foes.filter(f => this.placeOf(f.obj.x, f.obj.y) === 'forest' && (f.obj.wades || !this.sealed() || side(f.obj) === side(p))); /* a foe over the sealed river is out of reach */
    const brave = open.filter(f => B.brave.includes(f.key)), foe = this.nearest(brave.length ? brave : open, p, Infinity); if (!foe) return false;
    const o = foe.obj, d = Math.hypot(o.x - p.x, o.y - p.y); this.botAim = { x: o.x, y: o.y }; p.useOn = null; this.botGoal = o;
    if (!o.wades && this.botCross(o)) return true; /* across the river: by the bridge (the wading ogre is met where it stands) */
    const reach = f => p.gear.weapon.reach + (f.obj.radius || 0) * 0.5, close = this.foes.some(f => Math.hypot(f.obj.x - p.x, f.obj.y - p.y) < reach(f));
    const guard = Test.t < soak * B.guardDown; p.target = guard && d < reach(foe) ? null : { x: o.x, y: o.y };
    /* near the cave mouth and heading into it: walk round it instead, on the side nearer the foe */
    const c = this.cave, cx = p.x - c.x, cy = p.y - c.y, dc = Math.hypot(cx, cy);
    if (p.target && dc < B.caveAvoid && (p.target.x - p.x) * cx + (p.target.y - p.y) * cy < 0) { const sd = Math.sign((o.x - p.x) * -cy + (o.y - p.y) * cx) || 1; p.target = { x: p.x - cy / dc * sd * B.detour + cx / dc * B.near, y: p.y + cx / dc * sd * B.detour + cy / dc * B.near }; } /* sword lowered, it walks right into the foe (a foe that will not fight is left by the stuck check) */
    if (close && guard && p.swingT <= 0) Input.tapKey('KeyL'); /* on the way it swings at whatever is in reach (the slimes); from guardDown on it lowers its sword and only walks in */
    return true; },
  /* every stuck seconds: when the walk has gone less than stuckMove (a tree, the bank), leave that goal alone for skip seconds */
  /* (botWanted: the bot meant to walk last step; the walk itself drops its target when wedged between trees, so the target cannot tell.)
     A wedged fight also leaves that foe alone for skip seconds; any wedged walk takes a detour: a short walk to one side for detourTime seconds (botDetour, which the callers follow first) */
  botStuck(dt) { const p = this.player, B = CFG.BOT; this.botSeen.t -= dt; if (this.botSeen.t > 0) return;
    const g = this.botWanted; if (g && Math.hypot(p.x - this.botSeen.x, p.y - this.botSeen.y) < B.stuckMove) { if (this.botGoal && Math.hypot(this.botGoal.x - g.x, this.botGoal.y - g.y) < B.near) this.botGoal.botSkip = this.t + B.skip;
      const a = Math.atan2(g.y - p.y, g.x - p.x) + (Math.random() < 0.5 ? 1 : -1) * Math.PI / 2; this.botDetour = { x: p.x + Math.cos(a) * B.detour, y: p.y + Math.sin(a) * B.detour, t: B.detourTime }; }
    this.botSeen = { x: p.x, y: p.y, t: B.stuck }; },
  /* follow a detour while it lasts (true: the walk is set) */
  botDetouring(dt) { const d = this.botDetour; if (!d || (d.t -= dt) <= 0) { this.botDetour = null; return false; } this.player.target = { x: d.x, y: d.y }; this.player.useOn = null; return true; },
  nearest(list, p, max) { let best = null, bd = max; for (const t of list) { if (t.obj.botDone || t.obj.botSkip > this.t) continue; const d = Math.hypot(t.obj.x - p.x, t.obj.y - p.y); if (d < bd) { bd = d; best = t; } } return best; },

  /* ---- what the pieces can do and ask (assets/events-vocab.json) ---- */
  wire() {
    Events.clock = () => this.t;
    Events.action('Say', (ctx, a) => this.say(ctx.target, String(a.text)));
    Events.action('Tell', (ctx, a) => Game.msg(String(a.text), CFG.PAL.tell)); /* a line for the player: the message log, and the bag screen shows the newest */
    Events.action('Rustle', (ctx, a) => { const o = ctx.target; o.wob = +a.time; if (o.i !== undefined && this.trees[o.i] === o && !this.shaken.includes(o)) this.shaken.push(o); });
    /* coins (or any pickup) pop out of the thing toward the player */
    Events.action('Drop', (ctx, a) => this.drop(String(a.item || 'coin'), Math.max(0, Math.round(+a.count || 1)), ctx.target));
    Events.action('DropForQuest', (ctx, a) => this.dropForQuest(String(a.item), ctx.target)); /* a quest item, only while a quest under way still wants it (js/quests.js) */
    Events.action('GiveGold', (ctx, a) => { this.player.gold = Math.max(0, (this.player.gold || 0) + Math.round(+a.amount || 0)); });
    Events.action('Pay', (ctx, a) => { this.player.gold = Math.max(0, (this.player.gold || 0) - Math.round(+a.amount || 0)); });
    Events.action('GiveItem', (ctx, a) => this.giveItem(String(a.item)));
    Events.action('TakeUp', (ctx) => this.takeUp(ctx.target));
    Events.action('TakeItem', (ctx, a) => this.takeAt(Math.round(+a.slot)));
    Events.action('Heal', (ctx, a) => { const p = this.player; p.hp = Math.min(p.max_hp, p.hp + Math.max(1, Math.round(+a.amount || 1))); }); /* hit points are whole numbers */
    Events.action('GiveXp', (ctx, a) => this.giveXp(ctx.key, +a.amount || 0));
    Events.action('GivePoint', () => { const p = this.player; p.points = (p.points || 0) + 1; });
    Events.action('RaiseAttribute', (ctx, a) => { const p = this.player, k = String(a.attribute); if (!this.ATTRS.includes(k) || !(p.points > 0)) return; p[k] = this.attr(k) + 1; p.points--; });
    Events.action('GrowHp', () => { const p = this.player; p.max_hp += this.levelHp(); });
    Events.action('Banner', (ctx, a) => { this.banner = { text: String(a.text || ''), t: CFG.XP.banner, size: +a.size || CFG.XP.bannerSize }; }); /* size: its letters (a long line, smaller) */
    Events.action('Dash', (ctx, a) => this.dash(+a.speed, +a.time));
    Events.action('OpenShop', (ctx) => Game.go('shop', { seller: ctx.key, obj: ctx.target })); /* the shop of whoever opens it (the smith, the baker) */
    Events.action('Vanish', (ctx) => { ctx.target.gone = true; });
    /* a pebble (or any thing that struck something) deals a hit to what it struck */
    Events.action('Damage', (ctx, a) => { const t = ctx.target.struck; if (!t) return; if (t.key === 'player') this.harm(+a.amount || 1, ctx.key || 'arrow'); else this.hitThing(t, +a.amount || 1, ctx.key || 'pebble'); });
    /* the run ends: the fame earned is the score, kept as the best when it beats it */
    Events.action('EndRun', () => { /* the last save is kept: game over offers to continue from it (Scenes.gameover) */ Game.score = Math.max(0, (this.player && this.player.fame) || 0); Game.setBest(); Game.go('gameover'); });
    /* the foes' functions (js/foes.js): hurt the player, be knocked back, lunge, shoot */
    Events.action('Harm', (ctx, a) => this.harm(+a.amount || 1, ctx.key || 'harm'));
    Events.action('Knock', (ctx, a) => this.knock(ctx.target, +a.force || 0));
    Events.action('Lunge', (ctx, a) => this.lunge(ctx.target, +a.crouch, +a.speed, +a.time));
    Events.action('ShootAt', (ctx, a) => this.foeShoot(ctx.target, String(a.item || 'arrow')));
    Events.action('Aim', (ctx, a) => this.aim(ctx.target, +a.time || 0)); /* a skeleton or goblin draws its bow (js/foes.js) */
    Events.action('FadeIn', (ctx, a) => this.fadeIn(ctx.target, +a.time || 0, +a.stay || 0)); /* a ghost fades in to rush (js/foes.js) */
    Events.state('self.seen', (t) => t && (t.fadeT > 0 || t.stayT > 0) ? 'yes' : 'no'); /* a ghost fading in or rushing: yes */
    Events.action('GiveFame', (ctx, a) => { const p = this.player, n = Math.round(+a.amount || 0); if (!p || !n) return; p.fame = (p.fame || 0) + n; Game.score = p.fame; Game.msg((n > 0 ? '+' : '') + n + ' fame', n > 0 ? '#c9a2ff' : CFG.PAL.fameLow); });
    Events.action('Shield', (ctx, a) => { if (this.player) this.player.safeT = +a.time || 0; });
    Events.action('Shake', (ctx, a) => { Game.shake = Math.max(Game.shake, +a.amount || 0); });
    Events.action('Burst', (ctx, a) => Stage.burst(ctx.target.x, ctx.target.y, String(a.color || ctx.target.color || '#ffffff'), Math.max(1, Math.round(+a.count || 1))));
    Events.state('player.hp', () => this.player ? this.player.hp : 0);
    Events.state('player.beg_bonus', () => this.player ? this.begBonus() : 0);
    Events.state('player.guard_leniency', () => this.player ? this.leniency() : 0);
    for (const k of this.ATTRS) Events.state('player.' + k, () => this.attrNow(k));
    Events.state('player.level', () => this.player ? this.player.level || 1 : 1);
    Events.state('player.xp', () => this.player ? this.player.xp || 0 : 0);
    Events.state('player.max_hp', () => this.player ? this.player.max_hp : 0);
    Events.state('player.gold', () => this.player ? this.player.gold || 0 : 0);
    Events.state('player.armed', () => this.player && this.player.gear && this.player.gear.weapon ? 'yes' : 'no');
    Events.state('player.room', () => this.player && this.player.bag && this.bagFree() > 0 ? 'yes' : 'no');
    Events.state('player.armour', () => this.player && this.player.gear ? this.armourNow() : 0);
    Events.state('player.fame', () => this.player ? this.player.fame || 0 : 0);
    Events.state('game.time', () => this.t);
    /* quests and the ogre's slam (js/quests.js) */
    Events.action('StartQuest', (ctx) => this.startQuest(ctx.target));
    Events.action('FinishQuest', (ctx) => this.finishQuest(ctx.target));
    Events.action('TakeItems', (ctx, a) => this.takeItems(String(a.item), Math.max(1, Math.round(+a.count || 1))));
    Events.action('Slam', (ctx, a) => this.slam(ctx.target, +a.radius, +a.warn, +a.ahead || 0));
    /* the smith's forge (js/forge.js): the recipe's elements and gold go, the sword is put in hand */
    Events.action('Forge', (ctx, a) => this.forge(String(a.sword)));
    /* the cave (js/cave.js): in and out, chests and their loot, the runes and the boss door, foes appearing, the victory */
    Events.action('EnterCave', () => this.enterCave());
    Events.action('LeaveCave', () => this.leaveCave());
    Events.action('OpenChest', (ctx) => this.openChest(ctx.target));
    Events.action('DropLoot', (ctx, a) => this.dropLoot(a.list, ctx.target));
    Events.action('PressRune', (ctx) => this.pressRune(ctx.target));
    Events.action('OpenDoor', (ctx) => this.openDoor(ctx.target));
    Events.action('SpawnFoe', (ctx, a) => this.spawnNear(String(a.foe || 'bat'), Math.max(1, Math.round(+a.count || 1)), ctx.target));
    Events.action('Win', () => this.win());
    /* the areas (js/areas.js): a signpost takes the player to its place */
    Events.action('TakeWay', (ctx) => this.takeWay(ctx.target));
    /* fishing (js/fishing.js): at the pier's end, the power meter starts */
    Events.action('StartFishing', (ctx) => this.startFishing(ctx.target));
    /* the City (js/city.js): a spear guard's thrust and its push, and a guard letting the player through */
    Events.action('Thrust', (ctx, a) => this.thrust(ctx.target, +a.reach || 0, +a.width || 0, +a.warn || 0));
    Events.action('Shove', (ctx, a) => this.shove(ctx.target, +a.speed || 0, +a.time || 0));
    Events.action('LetPass', (ctx) => this.letPass(ctx.target));
    Events.action('OpenGate', (ctx, a) => this.openGate(String(a.side)));
    Events.state('self.way', (t) => this.wayStage(t));
    Events.state('self.gate', (t) => t && t.gate && t.gate.side || 'none'); /* the City gate a signpost lies beyond (js/desert.js, js/graveyard.js) */
    /* the player's status (js/status.js): poison, desiccation, a drink's cure */
    Events.action('Poison', (ctx, a) => this.poison(+a.amount || 0, +a.time || 0));
    Events.action('Desiccate', (ctx, a) => this.desiccate(+a.amount || 0));
    Events.action('Cure', (ctx, a) => this.cure(String(a.status || 'all')));
    Events.state('player.dry', () => this.player ? this.player.dry || 0 : 0);
    Events.state('player.poisoned', () => this.player && this.player.poisonT > 0 ? 'yes' : 'no');
    /* the Desert's old lakebed (js/desert.js): a spadeful off the buried chest, the chest up and open; and what a person has to say about a thing carried */
    Events.action('Dig', (ctx) => this.dig(ctx.target));
    Events.action('Unearth', (ctx) => this.unearth(ctx.target));
    Events.action('Combine', (ctx, a) => this.combine(ctx.target, String(a.with || ''), String(a.into || ''))); /* the Oldguard Blade and its scabbard (js/bag.js) */
    Events.action('Lash', (ctx, a) => this.lash(ctx.target, +a.reach || 0, +a.width || 0)); /* a bog frog's tongue (js/foes.js) */
    Events.state('self.depth', (t) => this.digDepth(t));
    Events.state('self.ask', (t) => this.askStage(t));
    Events.state('self.pass', (t) => this.passStage(t));
    Events.state('self.admit', (t) => this.admitStage(t)); /* a palace guard: in, yes, or what is missing (js/palace.js) */
    Events.state('self.open', (t) => t && t.open ? 'yes' : 'no'); /* the Palace's doors: open (js/palace.js) */
    Events.action('Admit', () => this.admit()); /* the palace guards let the player in (js/palace.js) */
    Events.state('self.braced', (t) => this.bracedStage(t)); /* a northern soldier (or the Warlord) with its shield raised before a bash: yes (js/army.js) */
    Events.state('self.quest', (t) => this.questStage(t));
    Events.state('self.gift', (t) => this.giftStage(t));
    /* the gifts (js/quests.js): a key item, kept without a bag slot */
    Events.action('GiveKey', (ctx, a) => this.giveKey(String(a.item)));
    Events.target('player', () => this.player ? [{ key: 'player', obj: this.player }] : []);
    Events.target('nearby', (ctx, a) => this.things().filter(t => t.obj !== ctx.target && Math.hypot(t.obj.x - ctx.x, t.obj.y - ctx.y) < a.radius));
  },
};
