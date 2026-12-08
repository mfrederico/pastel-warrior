// The Frostpine Pass, as engine: an area of its own (js/areas.js), reached by a signpost where the road out of Highcrest's north gate forks
// north-east (so only once that gate is open: the cartographer's or the herbalist's quest opens it; the signpost turns a player away while
// it is shut). It lies east of the Desert, level with it, its ground apart from the Desert's. Deep snow drifting in soft swells, a track of
// packed snow winding from the way in (its south end) up to the troll's lair (its north end), sheets of ice that a player slides on (some
// across the track), snowy pines framing it and standing about (solid), snowy rocks (solid), snow falling under a white haze, a cairn at
// its far (north) end for the cartographer, packs of ice wolves, and in the lair, before the ruined watchtower of the northern watch, the
// Frost Troll, who keeps the watch's lost War Banner. Its way back brings the player in through the north gate. The engine generates it,
// slides the player on its ice and plays the autopilot there; what a wolf, the troll, its thrown block or the banner does is in its piece
// (js/pieces/ice-wolf.js, frost-troll.js, ice-block.js, war-banner.js).
Object.assign(World, {
  PASSK: { snow: 0, track: 1, ice: 2 }, // what each of the Pass's ground cells is: deep snow, the packed track (and the lair's floor), ice (slides)

  genPass() { const P = CFG.PASS, A = CFG.AREAS, W = CFG.WORLD, C = CFG.CITY, K = this.PASSK, city = this.areas.find(x => x.kind === 'city'), desert = this.areas.find(x => x.kind === 'desert'); if (!city || !desert) return;
    /* east of the Desert, level with it, its ground apart from the Desert's by A.apart */
    const cx = desert.gx1 + A.apart + P.pad + P.w / 2, cy = desert.cy;
    const a = { key: 'frostpine', kind: 'pass', name: P.name, music: P.music, mapTitle: P.mapTitle, wayLabel: 'To ' + C.name, cx, cy, w: P.w, h: P.h, cell: P.cell, track: [], ices: [], pines: [], rocks: [] };
    a.x0 = cx - P.w / 2; a.x1 = cx + P.w / 2; a.y0 = cy - P.h / 2; a.y1 = cy + P.h / 2; a.gx0 = a.x0 - P.pad; a.gx1 = a.x1 + P.pad; a.gy0 = a.y0 - P.pad; a.gy1 = a.y1 + P.pad; this.areas.push(a);
    /* the signposts: the City's where the road out of its north gate forks north-east, the Pass's at its south edge; coming back brings the player in through the north gate */
    const g = city.gates.find(q => q.side === 'north');
    a.from = this.addWay(g.x + C.ring * P.signSide, g.y - C.wall / 2 - C.ring * P.signOut, 'frostpine', -Math.PI * 0.25); a.from.gate = g; a.back = { x: g.x, y: g.y + C.wall + A.arrive * 0.5 }; a.outFace = Math.PI / 2;
    a.way = this.addWay(cx, a.y1 - A.way, 'city', Math.PI / 2); a.way.leave = true; a.arrive = { x: cx, y: a.y1 - A.way - A.arrive }; a.inFace = -Math.PI / 2;
    /* the troll's lair toward the north end: a clearing, the ruined watchtower at its back (solid; the camera sees its south face) */
    const edge = P.border * W.treeGap + W.cell, lx = cx + Rng.rand(-0.12, 0.12) * P.w, ly = a.y0 + P.h * P.lair, lair = a.lair = { x: lx, y: ly, r: P.lairR };
    a.tower = { x: lx, y: ly - P.lairR * 0.55 }; this.solid(a.tower.x, a.tower.y, P.towerR, 'watchtower');
    /* its far end: a cairn near its north edge, on the side away from the lair */
    this.addFar(a, lx > cx ? a.x0 + edge + W.cell * 2 : a.x1 - edge - W.cell * 2, a.y0 + edge + W.cell * 2);
    /* the track: from the way in up to the lair, bending from side to side */
    const ty = a.arrive.y + A.arrive; let last = { x: cx, y: ty };
    for (let k = 1; k <= P.bends + 1; k++) { const y = ty + (ly - ty) * k / (P.bends + 1), x = k > P.bends ? lx : cx + Rng.rand(-1, 1) * P.w * P.wander; a.track.push([last.x, last.y, x, y]); last = { x, y }; }
    /* sheets of ice: a few across the track (between the way in and the lair), the rest about, clear of the way in, the lair and the cairn */
    for (let k = 0; k < P.iceTrack; k++) { const s = a.track[1 + k % (a.track.length - 2)], f = Rng.rand(0.3, 0.7), r = Rng.rand(P.iceR[0], P.iceR[1]);
      a.ices.push({ x: s[0] + (s[2] - s[0]) * f, y: s[1] + (s[3] - s[1]) * f, rx: r * 1.3, ry: r * 0.8, ph: Rng.rand(0, TAU) }); }
    for (let k = 0; k < P.ice; k++) for (let t = 0; t < W.tries; t++) { const r = Rng.rand(P.iceR[0], P.iceR[1]), x = Rng.rand(a.x0 + edge, a.x1 - edge), y = Rng.rand(a.y0 + edge, a.y1 - edge);
      if (Math.hypot(x - a.way.x, y - a.way.y) < A.arrive + r + W.cell || Math.hypot(x - lx, y - ly) < P.lairR + r || Math.hypot(x - a.far.x, y - a.far.y) < A.farR * 2 + r) continue;
      a.ices.push({ x, y, rx: r * Rng.rand(0.9, 1.4), ry: r * Rng.rand(0.6, 0.9), ph: Rng.rand(0, TAU) }); break; }
    /* the ground: ice, the track and the lair's packed floor, deep snow */
    const c = P.cell, n = a.n = Math.ceil((a.gx1 - a.gx0) / c), m = a.m = Math.ceil((a.gy1 - a.gy0) / c), cells = a.cells = new Uint8Array(n * m);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = a.gx0 + (i + 0.5) * c, y = a.gy0 + (j + 0.5) * c;
      cells[j * n + i] = a.ices.some(q => this.inIce(q, x, y) < 1) ? K.ice : Math.hypot(x - lx, y - ly) < P.lairR * 0.6 || a.track.some(s => this.segDist(x, y, s) < P.trackW / 2) ? K.track : K.snow; }
    /* pines frame its edges (but for the way in) and stand about on the snow; snowy rocks among them */
    for (let row = 0; row < P.border; row++) { const e = row * W.treeGap + W.cell * 0.5;
      for (let x = a.x0; x <= a.x1; x += W.treeGap) for (const y of [a.y0 + e, a.y1 - e]) if (y < cy || Math.abs(x - a.way.x) > W.pathW * 2) this.pine(a, x + Rng.rand(-W.cell, W.cell) * 0.4, y);
      for (let y = a.y0 + W.treeGap; y < a.y1; y += W.treeGap) for (const x of [a.x0 + e, a.x1 - e]) this.pine(a, x, y + Rng.rand(-W.cell, W.cell) * 0.4); }
    for (let k = 0; k < P.pines; k++) for (let t = 0; t < W.tries; t++) { const p = this.passSpot(a, W.treeGap); if (!p) continue; this.pine(a, p.x, p.y); break; }
    for (let k = 0; k < P.rocks; k++) for (let t = 0; t < W.tries; t++) { const p = this.passSpot(a, W.treeGap * 1.5); if (!p) continue; const r = Rng.rand(P.rockR[0], P.rockR[1]);
      a.rocks.push({ x: p.x, y: p.y, r, look: Rng.next() }); this.solid(p.x, p.y, r, 'snow-rock'); break; }
    /* its foes: packs of ice wolves well away from the way in and the lair; the Frost Troll in the lair, unless slain in this saved run */
    const [packs, lo, hi] = P.wolves; for (let k = 0; k < packs; k++) for (let t = 0; t < W.tries; t++) { const p = this.passSpot(a, CFG.CAMPS.gap * 0.5, true); if (!p) continue;
      const camp = { x: p.x, y: p.y, area: a.key }, nn = Rng.randi(lo, hi); for (let i = 0; i < nn; i++) { const q = Rng.rand(0, TAU), r = Rng.rand(0, CFG.CAMPS.spread) * 0.5; this.spawnFoe('ice-wolf', p.x + Math.cos(q) * r, p.y + Math.sin(q) * r, camp); } break; }
    if (!this.slain.includes('frost-troll')) this.spawnFoe('frost-troll', lx, ly, { x: lx, y: ly, area: a.key }); },
  /* how far (x, y) lies from a sheet of ice's middle, a share of its size (its edge wobbles a little): under 1 is on it */
  inIce(q, x, y) { const t = Math.atan2(y - q.y, x - q.x), dx = (x - q.x) / q.rx, dy = (y - q.y) / q.ry; return Math.hypot(dx, dy) / (1 + 0.1 * Math.sin(t * 4 + q.ph)); },
  /* a snowy pine of the Pass at (x, y) (solid), unless the spot is too near another solid */
  pine(a, x, y) { if (this.near(x, y, CFG.WORLD.treeGap * 0.4)) return; a.pines.push({ x, y, h: Rng.rand(0.8, 1.25), look: Rng.next() }); this.solid(x, y, CFG.PASS.pineR, 'pine'); },
  /* a free spot inside the Pass's frame of pines, off the track and its ice, away from the way in (far: well away, for a pack), its cairn,
     the lair and other solids (gap) */
  passSpot(a, gap, far) { const P = CFG.PASS, W = CFG.WORLD, A = CFG.AREAS, m = P.border * W.treeGap + W.cell, x = Rng.rand(a.x0 + m, a.x1 - m), y = Rng.rand(a.y0 + m, a.y1 - m);
    if (Math.hypot(x - a.way.x, y - a.way.y) < (far ? A.clear : A.arrive + W.cell) || Math.hypot(x - a.far.x, y - a.far.y) < A.farR * 2 || Math.hypot(x - a.lair.x, y - a.lair.y) < P.lairR * (far ? 1.6 : 1)) return null;
    if (!far && (a.track.some(s => this.segDist(x, y, s) < P.trackW / 2 + W.cell) || a.ices.some(q => this.inIce(q, x, y) < 1.15))) return null;
    if (gap && (this.near(x, y, gap) || (far && this.foes.some(f => Math.hypot(f.obj.x - x, f.obj.y - y) < gap)))) return null; return { x, y }; },
  /* the Pass's ground cell at (x, y), or -1 outside it */
  passCell(x, y) { const a = this.areaAt(x, y); if (!a || a.kind !== 'pass') return -1; const i = Math.floor((x - a.gx0) / a.cell), j = Math.floor((y - a.gy0) / a.cell);
    return i < 0 || j < 0 || i >= a.n || j >= a.m ? -1 : a.cells[j * a.n + i]; },
  /* is (x, y) on the Pass's ice (a player there slides: World.slide) */
  onIce(x, y) { return this.passCell(x, y) === this.PASSK.ice; },
  /* a step of the player on ice: what they walk toward (dx, dy at the walk speed sp) only bends their slide, CFG.PASS.grip each second;
     a wall or a trunk stops it */
  slide(p, dx, dy, sp, dt) { const P = CFG.PASS, k = 1 - Math.exp(-P.grip * dt), x0 = p.x, y0 = p.y;
    p.vx = (p.vx || 0) + (dx * sp * P.slip - (p.vx || 0)) * k; p.vy = (p.vy || 0) + (dy * sp * P.slip - (p.vy || 0)) * k;
    this.move(p, p.vx * dt, p.vy * dt, p.radius); p.vx = (p.x - x0) / dt; p.vy = (p.y - y0) / dt;
    const v = Math.hypot(p.vx, p.vy); p.moving = v > 4; if (dx || dy) p.face = Math.atan2(dy, dx); p.walk += dt * v / p.radius; },
  /* the troll's lair, the troll still about (the boss music) */
  inLair() { const a = this.area(), p = this.player; return !!a && a.kind === 'pass' && Math.hypot(p.x - a.lair.x, p.y - a.lair.y) < a.lair.r && this.foes.some(f => f.key === 'frost-troll'); },

  /* ---- the Studio's jumps ---- */
  /* ?at=pass: a good sword and armour, the north gate open, just arrived in the Pass */
  toPass() { const p = this.player; if (!p.gear.weapon || p.gear.weapon.key === 'twig-sword') p.gear.weapon = this.makeItem('ember-edge'); if (!p.gear.armour) p.gear.armour = this.makeItem('shell-mail'); this.openGate('north'); this.enterArea('frostpine'); },
  /* the Studio's jump (and ?at=boots): in the Pass with boots on, walking north (away from the camera) over the snow drifts, to see the feet stay on top of the ground */
  toBoots() { const p = this.player; this.toPass(); p.gear.boots = this.makeItem(CFG.BOOTS_JUMP.boots); p.target = { x: p.x, y: p.y - CFG.BOOTS_JUMP.walk }; p.useOn = null; },
  passArea() { return this.areas.find(x => x.kind === 'pass'); },
  /* ?at=icewolf: in the Pass, CFG.PASS_JUMP.stand from the ice wolf nearest the way in, facing it */
  toPassFoe(key) { this.toPass(); const a = this.passArea(), f = this.nearest(this.foes.filter(t => t.key === key), a.arrive, Infinity); if (!f) return;
    const o = f.obj, d = CFG.PASS_JUMP.stand, q = Math.atan2(a.arrive.y - o.y, a.arrive.x - o.x); this.placePlayer(o.x + Math.cos(q) * d, o.y + Math.sin(q) * d, q + Math.PI); },
  /* ?at=troll: in the lair, south of the Frost Troll (between him and the way in), facing him */
  toTroll() { this.toPass(); const a = this.passArea(), f = this.foes.find(t => t.key === 'frost-troll'), o = f ? f.obj : a.lair; this.placePlayer(o.x, o.y + CFG.PASS_JUMP.stand, -Math.PI / 2); },
  /* ?at=trolldrop: the Frost Troll just slain, the War Banner lying before the player */
  toTrollDrop() { this.toTroll(); const f = this.foes.find(t => t.key === 'frost-troll'); if (!f) return; const o = f.obj, p = this.player; o.x = p.x; o.y = p.y - CFG.PASS_JUMP.stand * 0.5;
    this.emit('hit', 'frost-troll', { amount: o.hp, source: 'sword' }, o); },
  /* ?at=ice: on the track just south of its first sheet of ice, facing north across it */
  toIce() { this.toPass(); const q = this.passArea().ices[0]; if (q) this.placePlayer(q.x, q.y + q.ry + CFG.PASS_JUMP.ice, -Math.PI / 2); },

  /* ---- the autopilot: from the City's square, once a run with the north gate open, out to the Pass's signpost (js/city.js); there it
     fights what it meets (js/areas.js botInArea) and, while the troll lives, goes up to the lair for him (trollStay seconds at most) ---- */
  botPassStay(a) { return a.kind === 'pass' && this.foes.some(f => f.key === 'frost-troll') ? CFG.BOT.trollStay : CFG.BOT.seaStay; },
});
