// The Desert, as engine: an area of its own (js/areas.js), reached by a signpost on the road out of Highcrest's west gate (so only once
// the gate is open: the guard captain's quest opens it; the signpost turns a player away while it is shut). It lies north of the City,
// its ground apart from the City's. Golden sand rolling into dunes (drawn higher; walking stays flat), patches of baked, cracked flats,
// cacti (solid), bleached bones lying about, rocks framing its edges, a cairn at its far (north) end for the cartographer, camps of
// scorpions and dust wraiths drifting alone, and an old lakebed (cracked clay sunk below the sand, a white salt crust where its shore was,
// dead reeds, fish bones and a stranded rowboat) with a chest buried in it that E digs up. Its way back brings the player in through the
// west gate. The engine generates it and keeps its things; what a scorpion, a wraith, a cairn or the buried chest does is in its piece
// (js/pieces/scorpion.js, dust-wraith.js, cairn.js, buried-chest.js).
Object.assign(World, {
  DESK: { sand: 0, dune: 1, flat: 2, lake: 3, salt: 4 }, // what each of the Desert's ground cells is

  genDesert() { const D = CFG.DESERT, A = CFG.AREAS, W = CFG.WORLD, C = CFG.CITY, K = this.DESK, city = this.areas.find(x => x.kind === 'city'); if (!city) return;
    /* north of the City, its ground apart from the City's by A.apart */
    const cx = city.cx, cy = city.gy0 - A.apart - D.pad - D.h / 2;
    const a = { key: 'desert', kind: 'desert', name: D.name, music: D.music, mapTitle: D.mapTitle, wayLabel: 'To ' + C.name, cx, cy, w: D.w, h: D.h, cell: D.cell, rocks: [], cacti: [], bones: [], dunes: [], flats: [], reeds: [], fish: [] };
    a.x0 = cx - D.w / 2; a.x1 = cx + D.w / 2; a.y0 = cy - D.h / 2; a.y1 = cy + D.h / 2; a.gx0 = a.x0 - D.pad; a.gx1 = a.x1 + D.pad; a.gy0 = a.y0 - D.pad; a.gy1 = a.y1 + D.pad; this.areas.push(a);
    /* dunes (round swells of sand, over the edges too, to be seen) and the baked flats between them */
    for (let k = 0; k < D.dunes; k++) a.dunes.push({ x: Rng.rand(a.gx0, a.gx1), y: Rng.rand(a.gy0, a.gy1), r: Rng.rand(D.duneR[0], D.duneR[1]) });
    for (let k = 0; k < D.flats; k++) a.flats.push({ x: Rng.rand(a.x0, a.x1), y: Rng.rand(a.y0, a.y1), r: Rng.rand(D.flatR[0], D.flatR[1]) });
    /* the old lakebed: east or west of the middle, its oval kept free of dunes and flats */
    const L = CFG.LAKEBED, lake = a.lake = { x: cx + (Rng.next() < 0.5 ? -1 : 1) * D.w * L.off, y: cy + Rng.rand(-0.08, 0.08) * D.h, rx: L.rx, ry: L.ry };
    /* the ground: each cell's kind and how high its sand rises (only drawn) */
    const c = D.cell, n = a.n = Math.ceil((a.gx1 - a.gx0) / c), m = a.m = Math.ceil((a.gy1 - a.gy0) / c), cells = a.cells = new Uint8Array(n * m), rise = a.rise = new Uint8Array(n * m);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = a.gx0 + (i + 0.5) * c, y = a.gy0 + (j + 0.5) * c; let h = 0;
      for (const d of a.dunes) { const q = 1 - Math.hypot(x - d.x, y - d.y) / d.r; if (q > 0) h += q * q * D.duneH; }
      const flat = a.flats.some(f => Math.hypot(x - f.x, y - f.y) < f.r); h = flat ? 0 : Math.min(D.duneH, Math.round(h));
      const q = this.inLake(lake, x, y); if (q < 1) { rise[j * n + i] = 0; cells[j * n + i] = q > L.salt ? K.salt : K.lake; continue; } /* the lakebed: its clay, the salt crust of its old shore round it */
      rise[j * n + i] = h; cells[j * n + i] = flat ? K.flat : h > D.duneH * 0.35 ? K.dune : K.sand; }
    /* on the lakebed: dead reeds along its old shore, fish skeletons on its floor, a rowboat stranded where the water left it, and the buried chest */
    for (let k = 0; k < L.reeds; k++) { const t = Rng.rand(0, TAU), r = Rng.rand(L.salt, 1); a.reeds.push({ x: lake.x + Math.cos(t) * lake.rx * r, y: lake.y + Math.sin(t) * lake.ry * r, look: Rng.next() }); }
    for (let k = 0; k < L.fish; k++) { const t = Rng.rand(0, TAU), r = Rng.rand(0.2, L.salt - 0.1); a.fish.push({ x: lake.x + Math.cos(t) * lake.rx * r, y: lake.y + Math.sin(t) * lake.ry * r, a: Rng.rand(0, TAU) }); }
    lake.boat = { x: lake.x + L.boat[0] * lake.rx, y: lake.y + L.boat[1] * lake.ry, a: Rng.rand(-0.5, 0.5) }; this.solid(lake.boat.x, lake.boat.y, L.boatLen * 0.3, 'boat');
    const dig = a.dig = { x: lake.x + L.chest[0] * lake.rx, y: lake.y + L.chest[1] * lake.ry, id: 'lakebed', depth: 0, lid: 0, open: this.unearthed.includes('lakebed') }; this.emit('spawn', 'buried-chest', {}, dig);
    /* the signposts: the City's on the road out of its west gate, the Desert's at its south edge; coming back brings the player in through the west gate */
    const g = city.gates.find(q => q.side === 'west');
    a.from = this.addWay(g.x - C.wall / 2 - C.ring * D.signOut, g.y, 'desert', Math.PI); a.from.gate = g; a.back = { x: g.x + C.wall + A.arrive * 0.5, y: g.y }; a.outFace = 0;
    a.way = this.addWay(cx, a.y1 - A.way, 'city', Math.PI / 2); a.way.leave = true; a.arrive = { x: cx, y: a.y1 - A.way - A.arrive }; a.inFace = -Math.PI / 2;
    /* its far end: a cairn near its north edge */
    const edge = D.border * W.treeGap + W.cell; this.addFar(a, cx + Rng.rand(-0.3, 0.3) * D.w, a.y0 + edge + W.cell * 2);
    /* rocks frame its edges (but for the way in) */
    for (let row = 0; row < D.border; row++) { const e = row * W.treeGap + W.cell * 0.5;
      for (let x = a.x0; x <= a.x1; x += W.treeGap) for (const y of [a.y0 + e, a.y1 - e]) if (y < cy || Math.abs(x - cx) > W.pathW * 2) this.desertRock(a, x + Rng.rand(-W.cell, W.cell) * 0.4, y);
      for (let y = a.y0 + W.treeGap; y < a.y1; y += W.treeGap) for (const x of [a.x0 + e, a.x1 - e]) this.desertRock(a, x, y + Rng.rand(-W.cell, W.cell) * 0.4); }
    /* cacti, rocks and bones about it */
    for (let k = 0; k < D.cacti; k++) for (let t = 0; t < W.tries; t++) { const p = this.desertSpot(a, W.treeGap * 0.6); if (!p) continue;
      a.cacti.push({ x: p.x, y: p.y, h: Rng.rand(0.7, 1.3), arms: Rng.randi(0, 2), look: Rng.next() }); this.solid(p.x, p.y, D.cactusR, 'cactus'); break; }
    for (let k = 0; k < D.rocks; k++) for (let t = 0; t < W.tries; t++) { const p = this.desertSpot(a, W.treeGap * 0.6); if (p) { this.desertRock(a, p.x, p.y); break; } }
    for (let k = 0; k < D.bones; k++) { const p = this.desertSpot(a, 0); if (p) a.bones.push({ x: p.x, y: p.y, a: Rng.rand(0, TAU), look: Rng.next() }); }
    /* camps of scorpions, well away from the way in, and dust wraiths drifting alone */
    const [lo, hi] = D.stings; for (let k = 0; k < D.camps; k++) for (let t = 0; t < W.tries; t++) { const p = this.desertSpot(a, CFG.CAMPS.gap * 0.5, true); if (!p) continue;
      const camp = { x: p.x, y: p.y, area: a.key }, nn = Rng.randi(lo, hi); for (let i = 0; i < nn; i++) { const q = Rng.rand(0, TAU), r = Rng.rand(0, CFG.CAMPS.spread) * 0.5; this.spawnFoe('scorpion', p.x + Math.cos(q) * r, p.y + Math.sin(q) * r, camp); } break; }
    for (let k = 0; k < D.wraiths; k++) for (let t = 0; t < W.tries; t++) { const p = this.desertSpot(a, CFG.CAMPS.gap * 0.5, true); if (!p) continue; this.spawnFoe('dust-wraith', p.x, p.y, { x: p.x, y: p.y, area: a.key }); break; } },
  /* a rock of the Desert at (x, y) (solid), unless the spot is too near another solid */
  desertRock(a, x, y) { const D = CFG.DESERT; if (this.near(x, y, CFG.WORLD.treeGap * 0.4)) return; const r = Rng.rand(D.rockR[0], D.rockR[1]); a.rocks.push({ x, y, r, look: Rng.next() }); this.solid(x, y, r, 'rock'); },
  /* a free spot inside the Desert's frame of rocks, away from the way in (far: well away, for a camp), its cairn and other solids (gap) */
  desertSpot(a, gap, far) { const D = CFG.DESERT, W = CFG.WORLD, A = CFG.AREAS, m = D.border * W.treeGap + W.cell, x = Rng.rand(a.x0 + m, a.x1 - m), y = Rng.rand(a.y0 + m, a.y1 - m);
    if (Math.hypot(x - a.way.x, y - a.way.y) < (far ? A.clear : A.arrive + W.cell) || Math.hypot(x - a.far.x, y - a.far.y) < A.farR * 2) return null;
    if (a.lake && this.inLake(a.lake, x, y) < CFG.LAKEBED.clear) return null; /* off the lakebed and its shore */
    if (gap && (this.near(x, y, gap) || (far && this.foes.some(f => Math.hypot(f.obj.x - x, f.obj.y - y) < gap)))) return null; return { x, y }; },
  /* how far (x, y) lies from the lakebed's middle, a share of its oval: under 1 is on it */
  inLake(l, x, y) { return Math.hypot((x - l.x) / l.rx, (y - l.y) / l.ry); },
  /* the Dig function: one spadeful off the buried chest (its depth, the spadefuls dug), sand flying */
  dig(o) { if (o.open) return; o.depth = (o.depth || 0) + 1; Stage.burst(o.x, o.y, CFG.PAL.mound, CFG.LAKEBED.dust); },
  /* the Unearth function: the buried chest is up and open (and stays so in the saved run, by its id); false when it already was */
  unearth(o) { if (o.open) return false; o.open = true; if (!this.unearthed.includes(o.id)) this.unearthed.push(o.id); return true; },
  /* the self.depth state: the spadefuls dug off a buried chest */
  digDepth(o) { return o && o.depth || 0; },
  /* the self.ask state: yes while the player carries the thing this one has something to say about (its piece's ask_item) */
  askStage(o) { return o && o.ask_item && this.countItem(o.ask_item) > 0 ? 'yes' : 'no'; },
  /* the self.way state of a signpost: shut (the gate it lies beyond is shut: the Desert's, behind the west gate) or open */
  wayStage(o) { return o && o.gate && !o.gate.open ? 'shut' : o && o.to === 'northfield' && !this.quests.emperor ? 'held' : 'open'; }, /* held: the road to the North Gate's field, until the Emperor sets his challenge (js/army.js) */

  /* ---- the Studio's jumps ---- */
  /* ?at=desert: a sword in hand, the west gate open, just arrived in the Desert */
  toDesert() { const p = this.player; if (!p.gear.weapon) p.gear.weapon = this.makeItem('twig-sword'); this.openGate('west'); this.enterArea('desert'); },
  /* ?at=scorpion, ?at=wraith: in the Desert, CFG.DESERT_JUMP.stand from the nearest of that foe to the way in, facing it */
  toDesertFoe(key) { this.toDesert(); const a = this.areas.find(x => x.kind === 'desert'), f = this.nearest(this.foes.filter(t => t.key === key), a.arrive, Infinity); if (!f) return;
    const o = f.obj, d = CFG.DESERT_JUMP.stand, q = Math.atan2(a.arrive.y - o.y, a.arrive.x - o.x); this.placePlayer(o.x + Math.cos(q) * d, o.y + Math.sin(q) * d, q + Math.PI); },
  /* ?at=lakebed: in the Desert, standing just south of the buried chest on the old lakebed, facing it */
  toLakebed() { this.toDesert(); const a = this.areas.find(x => x.kind === 'desert'), o = a.dig; this.placePlayer(o.x, o.y + CFG.DESERT_JUMP.dig, -Math.PI / 2); },
  /* ?at=scabbard: the scabbard in the bag, in front of the armourer, who has just said where its sword lies */
  toScabbard() { if (!this.countItem('odd-scabbard')) this.giveItem('odd-scabbard'); this.toCityShop('armourer'); const t = this.town.find(t => t.key === 'armourer'); if (t) this.use(t); },
  /* ?at=status: in the Desert, poisoned and desiccated (the HUD's icons show) */
  toStatus() { const J = CFG.DESERT_JUMP; this.toDesert(); this.poison(J.poison, J.poisonTime); this.desiccate(J.dry); },

  /* ---- the autopilot: from the City's square, once a run with the west gate open, out through it to the Desert's signpost ---- */
  /* in an area with a buried chest not yet dug up: walk to it, a spadeful each useEvery seconds once beside it; false when there is none */
  botDig(a) { const o = a.dig, p = this.player, B = CFG.BOT; if (!o || o.open) return false; p.useOn = null;
    if (Math.hypot(o.x - p.x, o.y - p.y) > CFG.WALK.use) { p.target = { x: o.x, y: o.y }; return true; }
    p.target = null; if (this.botUse <= 0) { this.botUse = B.useEvery; this.use({ key: 'buried-chest', obj: o }); } return true; },
  /* the next step from inside the City to an outer area's signpost (the Desert's beyond the west gate, the Graveyard's beyond the east, the
     Marsh's beyond the north): round the fountain to that side of the square, along the street out of the gate (d: the area; its
     signpost's gate is the way out). Worked in the gate's own frame: along (n) out of the gate, and across (its side) */
  cityOut(a, d) { const p = this.player, C = CFG.CITY, f = a.fountain, clear = C.fountain * 3, g = d.from.gate, nx = g.nx, ny = g.ny, sx = -ny, sy = nx;
    if (!this.insideWalls(a, p.x, p.y)) return { x: d.from.x, y: d.from.y };
    const al = (p.x - f.x) * nx + (p.y - f.y) * ny, si = (p.x - f.x) * sx + (p.y - f.y) * sy, at = (u, v) => ({ x: f.x + nx * u + sx * v, y: f.y + ny * u + sy * v });
    if (al < clear) return Math.abs(si) < clear * 0.8 ? at(al, Math.sign(si || 1) * clear) : at(clear * 1.1, si); /* not yet past the fountain on the gate's side: out to clear of it, then past it */
    const gs = (g.x - f.x) * sx + (g.y - f.y) * sy; return Math.abs(si - gs) > C.streetW / 4 ? at(al, gs) : { x: g.x + nx * (C.wall + C.mouth), y: g.y + ny * (C.wall + C.mouth) }; },
});
