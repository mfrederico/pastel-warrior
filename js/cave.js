// The cave, as engine: its own small area generated from the run's seed, far south of the forest on the same plane, so moving,
// colliding, foes and drops work there as anywhere. A chain of chambers joined by passages: the entrance (with the way out), a few
// chambers with bats and chests, the rune chamber (three rune stones, and the boss door in the passage beyond), and the boss chamber
// with the Geode Golem. The engine walks the player in and out, keeps the rune order and the door, opens chests and spawns foes when a
// piece asks, and emits what happens (`touch` at the mouth and the way out, `pressed` on a rune, `open` on the door); what each thing
// does about it is in its piece (cave-mouth.js, cave-exit.js, chest.js, rune.js, cavedoor.js, bat.js, golem.js, crystal-shard.js).
Object.assign(World, {
  rooms: [], passages: [], cv: null, chests: [], runes: [], door: null, exit: null, runeOrder: [], runeStep: 0, opened: [], doorOpen: false, winT: 0, atMouth: false, atExit: false,

  /* everything south of this line is the cave area */
  caveLine() { return CFG.WORLD.size / 2 + CFG.CAVE.gap / 2; },
  isCave(y) { return y > this.caveLine(); },
  inCave() { return !!this.player && this.isCave(this.player.y); },
  /* the boss chamber: the player inside it (the boss music) */
  inBoss() { const b = this.rooms[this.rooms.length - 1], p = this.player; return !!b && this.inCave() && Math.hypot(p.x - b.x, p.y - b.y) < b.r; },

  /* ---- the cave, generated from the seed (after the forest, so the forest is the same as before the cave was made) ---- */
  genCaveArea(keep) { const C = CFG.CAVE, W = CFG.WORLD, rr = () => Rng.rand(C.roomR[0], C.roomR[1]);
    this.rooms = []; this.passages = []; this.chests = []; this.runes = []; this.runeStep = 0; this.winT = 0; this.atMouth = false; this.atExit = false;
    this.opened = (keep && keep.opened || []).slice(); this.doorOpen = !!(keep && keep.door);
    this.rooms.push({ x: 0, y: W.size / 2 + C.gap, r: rr(), kind: 'entry' });
    const add = (r, kind, turn, gap) => { const l = this.rooms[this.rooms.length - 1], a = Math.PI / 2 + Rng.rand(-turn, turn), d = l.r + r + gap;
      const o = { x: l.x + Math.cos(a) * d, y: l.y + Math.sin(a) * d, r, kind }; this.passages.push([l.x, l.y, o.x, o.y]); this.rooms.push(o); return o; };
    for (let k = 0; k < C.rooms; k++) add(rr(), 'room', C.wander, Rng.rand(C.step[0], C.step[1]));
    const rune = add(C.runeR, 'rune', C.wander, Rng.rand(C.step[0], C.step[1])), boss = add(C.bossR, 'boss', C.wander * 0.5, C.bossGap);
    this.genCaveCells();
    /* the way out: a shaft of daylight behind the entrance's centre */
    const e = this.rooms[0]; this.exit = { x: e.x, y: e.y - e.r * C.exitBack }; this.emit('spawn', 'cave-exit', {}, this.exit);
    /* chests in the chambers between (or the rune chamber, when there are none); one opened in a saved run stays open */
    const mid = this.rooms.filter(r => r.kind === 'room'), holds = mid.length ? mid : [rune];
    for (let k = 0; k < C.chests; k++) { const r = holds[k % holds.length], a = Rng.rand(0, TAU), o = { x: r.x + Math.cos(a) * r.r * 0.5, y: r.y + Math.sin(a) * r.r * 0.5, id: k, open: this.opened.includes(k), lid: 0 };
      this.chests.push(o); this.emit('spawn', 'chest', {}, o); }
    /* the rune stones round the rune chamber's centre, and the order the door's glyphs glow in (new each run) */
    const a0 = Rng.rand(0, TAU); for (let i = 0; i < 3; i++) { const a = a0 + i * TAU / 3, o = { x: rune.x + Math.cos(a) * C.runeAt, y: rune.y + Math.sin(a) * C.runeAt, glyph: i, lit: this.doorOpen };
      this.runes.push(o); this.emit('spawn', 'rune', {}, o); }
    this.runeOrder = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Rng.randi(0, i); [this.runeOrder[i], this.runeOrder[j]] = [this.runeOrder[j], this.runeOrder[i]]; }
    /* the boss door, across the passage from the rune chamber to the boss chamber; solid until the runes open it */
    const pa = Math.atan2(boss.y - rune.y, boss.x - rune.x), dd = rune.r + C.bossGap * C.doorAt;
    this.door = { x: rune.x + Math.cos(pa) * dd, y: rune.y + Math.sin(pa) * dd, a: pa, open: this.doorOpen, sink: this.doorOpen ? 1 : 0, solid: null }; this.emit('spawn', 'cavedoor', {}, this.door);
    if (!this.door.open) this.door.solid = this.solid(this.door.x, this.door.y, C.doorR, 'door');
    /* bats in the chambers between and the rune chamber; the Geode Golem in the boss chamber (unless slain in this saved run) */
    for (const r of mid.concat([rune])) { const n = Rng.randi(C.bats[0], C.bats[1]); for (let i = 0; i < n; i++) { const a = Rng.rand(0, TAU); this.spawnFoe('bat', r.x + Math.cos(a) * r.r * 0.4, r.y + Math.sin(a) * r.r * 0.4, r); } }
    if (!this.slain.includes('golem')) this.spawnFoe('golem', boss.x, boss.y, boss); },
  /* the cave's blocks: floor inside a chamber or a passage; round the floor, rows of rock (the first row solid, so nothing walks out) */
  genCaveCells() { const C = CFG.CAVE, c = C.cell, pad = (C.wall + 1) * c; let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const r of this.rooms) { x0 = Math.min(x0, r.x - r.r); y0 = Math.min(y0, r.y - r.r); x1 = Math.max(x1, r.x + r.r); y1 = Math.max(y1, r.y + r.r); }
    x0 -= pad; y0 -= pad; const n = Math.ceil((x1 + pad - x0) / c), m = Math.ceil((y1 + pad - y0) / c), cells = new Uint8Array(n * m), cv = this.cv = { x0, y0, n, m, cells };
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = this.caveCell(i, j);
      if (this.rooms.some(r => Math.hypot(p.x - r.x, p.y - r.y) < r.r) || this.passages.some(s => this.segDist(p.x, p.y, s) < C.tunnel / 2)) cells[j * n + i] = 1; }
    /* ring after ring of rock round the floor: ring 1 (kind 2) is solid, the others (kind 3) only show */
    for (let ring = 1; ring <= C.wall; ring++) { const mark = [];
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { if (cells[j * n + i]) continue; let by = false;
        for (let dj = -1; dj <= 1 && !by; dj++) for (let di = -1; di <= 1; di++) { const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < n && b < m && cells[b * n + a] && (ring === 1 ? cells[b * n + a] === 1 : cells[b * n + a] >= 2)) { by = true; break; } }
        if (by) mark.push(j * n + i); }
      for (const k of mark) { cells[k] = ring === 1 ? 2 : 3; if (ring === 1) { const p = this.caveCell(k % n, Math.floor(k / n)); this.solid(p.x, p.y, c * 0.72, 'rock'); } } }
    return cv; },
  caveCell(i, j) { const cv = this.cv, c = CFG.CAVE.cell; return { x: cv.x0 + (i + 0.5) * c, y: cv.y0 + (j + 0.5) * c }; },
  /* a solid taken away (the boss door opening) */
  unsolid(s) { this.solids = this.solids.filter(x => x !== s); const L = this.buckets.get(this.bucketKey(s.x, s.y)); if (L) L.splice(L.indexOf(s), 1); },

  /* ---- in and out ---- */
  /* the EnterCave function: the player stands in the entrance chamber */
  enterCave() { const e = this.rooms[0], p = this.player; if (!e) return; p.x = e.x; p.y = e.y; p.target = null; p.useOn = null; p.face = Math.PI / 2; p.dashT = 0; this.atExit = false; Stage.focus.x = p.x; Stage.focus.y = p.y; },
  /* the LeaveCave function: the player stands in the forest, just in front of the cave mouth */
  leaveCave() { const c = this.cave, p = this.player, d = CFG.WORLD.caveR + CFG.CAVE.enter + CFG.CAVE.out; p.x = c.x + Math.cos(c.face) * d; p.y = c.y + Math.sin(c.face) * d; p.target = null; p.useOn = null; p.face = c.face; p.dashT = 0; this.atMouth = true; Stage.focus.x = p.x; Stage.focus.y = p.y; },
  /* each step: walking up to the mouth's rocks or into the daylight of the way out (each heard once a time); the victory's wait; the music */
  watchCave(dt) { const p = this.player, C = CFG.CAVE, c = this.cave;
    const mouth = !this.inCave() && Math.hypot(p.x - c.x, p.y - c.y) < CFG.WORLD.caveR + p.radius + C.enter; if (mouth && !this.atMouth) this.emit('touch', 'cave-mouth', { by: 'player' }, c); this.atMouth = mouth;
    const out = this.exit && this.inCave() && U.hit(p.x, p.y, p.radius, this.exit.x, this.exit.y, this.exit.radius); if (out && !this.atExit) this.emit('touch', 'cave-exit', { by: 'player' }, this.exit); this.atExit = out;
    if (this.winT > 0 && (this.winT -= dt) <= 0) Game.go('win');
    this.music(); },
  /* the music of where the player is: town, forest, cave, an area (the Seaside: sea), the boss chamber (a song not yet written plays nothing) */
  music() { if (typeof Music === 'undefined') return; if ((this.inBoss() && this.foes.some(f => f.key === 'golem')) || this.inKingHall() || this.inLair() || this.inBattle()) Music.start('boss'); /* the golem's chamber, the Skeleton King's hall (js/catacomb.js) the Frost Troll's lair (js/pass.js) or the battle at the North Gate (js/army.js) */ else if (this.inCave()) Music.start('cave'); else if (this.inArea()) Music.start(this.area().music); /* an area's own theme (js/areas.js) */ else if (this.inTown()) Music.start('town'); else Music.start('forest'); },

  /* ---- the cave's things ---- */
  /* the OpenChest function: the chest is open (and stays open in the saved run); false when it already was */
  openChest(o) { if (o.open) return false; o.open = true; if (!this.opened.includes(o.id)) this.opened.push(o.id); return true; },
  /* the DropLoot function: one thing from a list of item keys pops out of it, what the player does not own yet first */
  dropLoot(list, from) { const keys = String(list || '').split(/[\s,]+/).filter(k => k && typeof Events !== 'undefined' && Events.values(k).slot), fresh = keys.filter(k => !this.owns(k)), pool = fresh.length ? fresh : keys;
    if (pool.length) this.drop(U.pick(pool), 1, from); },
  /* the PressRune function: the right rune (the next in the door's order) lights; the wrong one puts them all out. The rune hears
     `pressed`, and when the third lights the door hears `open` */
  pressRune(o) { if (this.doorOpen || o.lit) return; if (o.glyph === this.runeOrder[this.runeStep]) { o.lit = true; this.runeStep++; const done = this.runeStep >= this.runes.length;
      this.emit('pressed', 'rune', { right: 'yes', done: done ? 'yes' : 'no' }, o); if (done) this.emit('open', 'cavedoor', { by: 'runes' }, this.door); return; }
    for (const r of this.runes) r.lit = false; this.runeStep = 0; this.emit('pressed', 'rune', { right: 'no', done: 'no' }, o); },
  /* the OpenDoor function: the door sinks into the floor and the way to the boss is open */
  openDoor(o) { if (!o || o.open) return; o.open = true; this.doorOpen = true; if (o.solid) this.unsolid(o.solid); o.solid = null; },
  /* the SpawnFoe function: count foes appear round the thing that asks (a bat woken by a wrong rune; the golem's orbiting shards, which
     circle it as their owner) */
  spawnNear(key, count, from) { for (let k = 0; k < count; k++) { const a = k * TAU / count, r = (from.radius || 20) * 2, f = this.spawnFoe(key, from.x + Math.cos(a) * r, from.y + Math.sin(a) * r, { x: from.x, y: from.y });
      f.obj.owner = from; f.obj.orbitA = a; f.obj.state = 'chase'; if (Stage.ok && Stage.root) f.mesh = Stage.foe(Stage.root, f); } },
  /* a step of a foe that circles its owner (a crystal shard round the golem); with its owner gone it crumbles */
  orbit(o, dt) { const w = o.owner; if (!w || w.gone || w.hp <= 0) { o.gone = true; return; } o.orbitA += o.orbit_speed * dt; o.x = w.x + Math.cos(o.orbitA) * o.orbit_r; o.y = w.y + Math.sin(o.orbitA) * o.orbit_r; o.face = o.orbitA + Math.PI / 2; },
  /* the Win function: the victory screen comes after a moment (time to read the elder's thanks) */
  win() { this.winT = CFG.CAVE.winWait; },

  /* the Studio's jumps (and ?at=cave, ?at=golem): the player in the cave with a strong sword and the elder's quest taken; at the golem,
     the runes solved and the player in the boss chamber */
  toCave(golem) { const p = this.player; if (!p.gear.weapon || p.gear.weapon.key === 'twig-sword') p.gear.weapon = this.makeItem('ember-edge'); if (!p.gear.armour) p.gear.armour = this.makeItem('shell-mail');
    this.quests.miller = 'done'; this.quests.elder = this.quests.elder || 'active'; this.enterCave();
    if (!golem) return; for (const g of this.runeOrder) this.pressRune(this.runes[g]); const b = this.rooms[this.rooms.length - 1]; p.x = b.x; p.y = b.y - b.r * 0.7; p.face = Math.PI / 2; Stage.focus.x = p.x; Stage.focus.y = p.y; },

  /* ---- the autopilot and the cave ---- */
  /* outside: armed, with the elder's quest taken and no golem heart yet, it walks to the cave mouth (over the bridge when the cave is
     across the river); walking up to the mouth takes it in */
  botToCave() { const p = this.player; if (!p.gear.weapon || this.quests.elder !== 'active' || this.countItem('golem-heart') || !this.foes.some(f => f.key === 'golem')) return false;
    const c = this.cave; p.useOn = null; if (this.botCross(c)) return true;
    p.target = { x: c.x + Math.cos(c.face) * CFG.WORLD.caveR, y: c.y + Math.sin(c.face) * CFG.WORLD.caveR }; return true; },
  /* when o is across the river from the player: walk to this end of the bridge, then over it (true: the walk is set) */
  botCross(o) { const p = this.player, side = q => this.riverSide(q), b = this.bridge, mine = side(p);
    if (mine === side(o) || this.onBridge(p.x, p.y)) return false;
    const near = { x: b.x + mine * (b.len / 2), y: b.y }; p.target = Math.hypot(p.x - near.x, p.y - near.y) > CFG.BOT.near ? near : { x: b.x - mine * b.len / 2, y: b.y }; return true; },
  /* inside: with the heart (or nothing left to do) it walks out; else the nearest foe it can reach, the closed chests, the runes in the
     door's order, then the golem. Between chambers it walks centre to centre along the passages */
  botInCave(dt) { const p = this.player, B = CFG.BOT, golem = this.foes.find(f => f.key === 'golem'), boss = this.rooms.length - 1;
    this.botRune = (this.botRune || 0) - dt;
    const reach = f => this.doorOpen || this.roomAt(f.obj.x, f.obj.y) !== boss, foe = this.nearest(this.foes.filter(reach), p, B.caveSeek);
    const chest = this.chests.find(c => !c.open), rune = !this.doorOpen && this.runes[this.runeOrder[this.runeStep]];
    if (this.countItem('golem-heart') || (!golem && !chest)) return this.botGo(this.exit, null);
    if (foe && p.gear.weapon) { const d = Math.hypot(foe.obj.x - p.x, foe.obj.y - p.y); this.botAim = { x: foe.obj.x, y: foe.obj.y };
      if (d < p.gear.weapon.reach + (foe.obj.radius || 0) * 0.5) { p.target = null; p.useOn = null; if (p.swingT <= 0) Input.tapKey('KeyL'); return; }
      if (d < B.slingAt && this.botUse <= 0) { this.botUse = B.useEvery; Input.tapKey('KeyJ'); } return this.botGo(foe.obj, null); }
    if (chest) return this.botGo(chest, { key: 'chest', obj: chest });
    if (rune) { if (this.botRune > 0) return; if (Math.hypot(rune.x - p.x, rune.y - p.y) < CFG.WALK.use * 0.5) { this.botRune = B.runeWait; Input.tapKey('KeyE'); return; } return this.botGo(rune, null); }
    if (golem) return this.botGo(golem.obj, null); return this.botGo(this.exit, null); },
  /* walk toward a thing in the cave (and use it on arrival when `use` is given), by way of the chambers' centres */
  botGo(o, use) { const p = this.player, w = this.caveRoute(o.x, o.y); if (!w) { p.target = { x: o.x, y: o.y }; p.useOn = use; } else { p.target = w; p.useOn = null; } },
  /* the next spot to walk to toward (x, y): null in the same chamber (walk straight to it); else the next chamber's centre along the chain, or
     first back to this chamber's centre when off the line of the passage */
  caveRoute(x, y) { const p = this.player, ri = this.roomAt(p.x, p.y), ti = this.roomAt(x, y); if (ri === ti) return null;
    const step = ti > ri ? 1 : -1, s = this.passages[step > 0 ? ri : ri - 1], next = this.rooms[ri + step];
    if (this.segDist(p.x, p.y, s) > CFG.CAVE.tunnel * CFG.BOT.caveLine) return { x: this.rooms[ri].x, y: this.rooms[ri].y }; return { x: next.x, y: next.y }; },
  /* which chamber a spot is in (or nearest to) */
  roomAt(x, y) { let best = 0, bd = Infinity; this.rooms.forEach((r, i) => { const d = Math.hypot(x - r.x, y - r.y) - r.r; if (d < bd) { bd = d; best = i; } }); return best; },
});
