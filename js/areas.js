// The areas, as engine: places of their own beyond the forest (the Seaside; the City, js/city.js; the outer areas later). Each is a
// rectangle of the plane far north of the forest, out of sight of it (as the cave lies far south), with its own generated ground, its
// own fog grid (js/fog.js), minimap picture (js/minimap.js), music theme and things. A signpost at the end of a path takes the player
// there (in the forest it stands at the map's edge) and another at the area's land edge takes them back. The engine generates the
// areas, walks the player between them, keeps the sea out and plays the autopilot there; what a signpost, a crab or the pier does is
// in its piece (js/pieces/signpost.js, crab.js, landmarks.js).
// The Seaside lies on the town's side away from the bridge: grass by its land edge, then sand, wet sand, the sea with its waves, a
// wooden pier running out over the water (where T23's fishing will be), rocks, palms and camps of crabs on the sand.
Object.assign(World, {
  areas: [], ways: [], // ways: the signposts, each { x, y, to: an area's key or 'forest', face: the way it points }
  SEA: { grass: 0, sand: 1, wet: 2, sea: 3 }, // what each of the Seaside's ground cells is

  /* ---- where a point is ---- */
  /* the area whose ground (its edges' padding included) holds (x, y), or null (the forest, the cave) */
  areaAt(x, y) { for (const a of this.areas) if (x >= a.gx0 && x <= a.gx1 && y >= a.gy0 && y <= a.gy1) return a; return null; },
  area() { const p = this.player; return p ? this.areaAt(p.x, p.y) : null; },
  inArea() { return !!this.area(); },
  /* the place a point is in: an area's key, 'cave' or 'forest' (the fog grid and the minimap of that place) */
  placeOf(x, y) { const a = this.areaAt(x, y); return a ? a.key : this.isCave(y) ? 'cave' : 'forest'; },
  inForest(x, y) { const h = CFG.WORLD.size / 2; return Math.abs(x) <= h && Math.abs(y) <= h; },
  /* which side of the river a thing is on (-1 or 1); 0 off the forest's map (the cave, an area), where the river does not run */
  riverSide(q) { return this.inForest(q.x, q.y) ? Math.sign(q.x - this.riverX(q.y)) : 0; },

  /* ---- the Seaside's shape: u runs from its land edge (0) out to sea (w), v across it (0 in the middle) ---- */
  xAt(a, u) { return a.cx + (u - a.w / 2) * a.dir; },
  uAt(a, x) { return (x - a.cx) * a.dir + a.w / 2; },
  shoreU(a, v) { const S = CFG.SEASIDE; return a.w * S.shore + Math.sin(v * S.shoreFreq + a.ph) * S.shoreAmp; },
  onPier(a, x, y) { const q = a.pier; return !!q && x >= q.x0 && x <= q.x1 && y >= q.y0 && y <= q.y1; },
  /* the sea: past the shore and not on the pier (World.wet asks this inside an area, the river outside) */
  seaAt(a, x, y) { return this.uAt(a, x) >= this.shoreU(a, y - a.cy) && !this.onPier(a, x, y); },
  /* the path out of town to the Seaside: from the square between two houses (CFG.SEASIDE.leave from the bridge's bearing) to its
     signpost at the map's edge on the side away from the bridge: [the town's edge, the edge of the map] */
  seaPath() { const W = CFG.WORLD, a = (this.river.side > 0 ? 0 : Math.PI) + CFG.SEASIDE.leave, tx = Math.cos(a) * W.townR, ty = Math.sin(a) * W.townR;
    return [tx, ty, -this.river.side * (W.size / 2 - CFG.AREAS.way), ty]; },

  /* ---- the areas, generated from the seed after the forest and the cave (so they stay as they were) ---- */
  genAreas() { this.areas = []; this.ways = []; this.guards = []; this.botSeaDone = false; this.botSeaT = 0; this.botCasts = 0; this.fishing = null; this.botCityDone = false; this.botCityT = 0; this.botTalks = 0; this.botCityShop = false; this.botTalkAt = 0; this.botDesertDone = false; this.botGraveDone = false; this.botCataDone = false; this.botCataT = 0; this.cata = null; this.botMarshDone = false; this.botPassDone = false; this.botPalaceDone = false; this.hall = null; this.field = null; this.botAreaKey = null; this.genSeaside(); this.genCity(); /* the City (js/city.js) */ this.genDesert(); /* the Desert, beyond its west gate (js/desert.js) */ this.genGraveyard(); /* the Graveyard, beyond its east gate (js/graveyard.js) */ this.genCatacomb(); /* the catacomb under it (js/catacomb.js) */ this.genMarsh(); /* the Sunken Marsh, out of its north gate (js/marsh.js) */ this.genPass(); /* the Frostpine Pass, out of its north gate too (js/pass.js) */ this.genPalaceHall(); /* the Palace's throne hall, north of them all (js/palace.js) */ this.genField(); /* the North Gate's field, where the Army of the North comes, east of them all (js/army.js) */ },
  /* a signpost: walking into it takes the player `to` there; it points `face` */
  addWay(x, y, to, face) { const o = { x, y, to, face, met: false }; this.ways.push(o); this.emit('spawn', 'signpost', {}, o); return o; },
  genSeaside() { const S = CFG.SEASIDE, A = CFG.AREAS, W = CFG.WORLD, K = this.SEA, dir = -this.river.side, cy = -(W.size / 2 + A.gap + S.h / 2);
    const a = { key: 'seaside', kind: 'sea', name: S.name, music: S.music, mapTitle: S.mapTitle, dir, cx: 0, cy, w: S.w, h: S.h, cell: S.cell, ph: Rng.rand(0, TAU), rocks: [] };
    a.x0 = -S.w / 2; a.x1 = S.w / 2; a.y0 = cy - S.h / 2; a.y1 = cy + S.h / 2; a.gx0 = a.x0 - S.pad; a.gx1 = a.x1 + S.pad; a.gy0 = a.y0 - S.pad; a.gy1 = a.y1 + S.pad; this.areas.push(a);
    /* the pier: from a little up the sand straight out over the water, somewhere along the shore */
    const pv = Rng.rand(-1, 1) * S.h * S.pierSpan, su = this.shoreU(a, pv), xa = this.xAt(a, su - S.pierIn), xb = this.xAt(a, su + S.pierLen);
    a.pier = { x0: Math.min(xa, xb), x1: Math.max(xa, xb), y0: cy + pv - S.pierW / 2, y1: cy + pv + S.pierW / 2, u0: su - S.pierIn, u1: su + S.pierLen, x: this.xAt(a, su + S.pierLen - S.pierW / 2), y: cy + pv };
    this.emit('spawn', 'pier', {}, a.pier);
    /* the ground: grass by the land edge, sand, a band of wet sand, then the sea (on past the edges too, only to be seen) */
    const c = S.cell, n = a.n = Math.ceil((a.gx1 - a.gx0) / c), m = a.m = Math.ceil((a.gy1 - a.gy0) / c), cells = a.cells = new Uint8Array(n * m);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = a.gx0 + (i + 0.5) * c, y = a.gy0 + (j + 0.5) * c, u = this.uAt(a, x), s = this.shoreU(a, y - cy);
      cells[j * n + i] = u >= s ? K.sea : u >= s - S.wet ? K.wet : u < S.w * S.grass ? K.grass : K.sand; }
    /* the signposts: the forest's at the end of the path from town, the Seaside's at its land edge; each brings the player in a little way */
    const sp = this.seaPath(), toward = dir > 0 ? 0 : Math.PI;
    a.from = this.addWay(sp[2], sp[3], 'seaside', toward); a.back = { x: sp[2] - dir * A.arrive, y: sp[3] };
    a.way = this.addWay(this.xAt(a, A.way), cy, 'forest', toward + Math.PI); a.arrive = { x: this.xAt(a, A.way + A.arrive), y: cy }; a.inFace = toward; a.outFace = toward + Math.PI; /* facing in on arriving, and back out to the forest */
    /* its far end: a cairn on the sand at the end of the beach away from the pier, before the shore (the cartographer's quest charts it) */
    const fe = S.border * W.treeGap + W.cell, fv = (pv > 0 ? -1 : 1) * (S.h / 2 - fe - W.cell * 2); this.addFar(a, this.xAt(a, this.shoreU(a, fv) - S.wet - W.cell * 3), cy + fv);
    /* rows of trees frame its land: along the land edge (but for the way in) and down both long edges as far as the wet sand */
    for (let row = 0; row < S.border; row++) { const e = row * W.treeGap + W.cell * 0.5;
      for (let v = -S.h / 2; v <= S.h / 2; v += W.treeGap) if (Math.abs(v) > W.pathW) this.seaTree(a, e + Rng.rand(-W.cell, W.cell) * 0.4, v);
      for (const sd of [-1, 1]) for (let u = 0; u < S.w; u += W.treeGap) { const v = sd * (S.h / 2 - e); if (u < this.shoreU(a, v) - S.wet * 2) this.seaTree(a, u, v + Rng.rand(-W.cell, W.cell) * 0.4); } }
    /* palms and rocks scattered over the grass and the sand, clear of the way in and the pier */
    for (let k = 0; k < S.palms; k++) for (let t = 0; t < W.tries; t++) { const p = this.seaSpot(a, W.treeGap); if (p) { this.seaTree(a, p.u, p.v); break; } }
    for (let k = 0; k < S.rocks; k++) for (let t = 0; t < W.tries; t++) { const p = this.seaSpot(a, W.treeGap); if (!p) continue; const r = Rng.rand(S.rockR[0], S.rockR[1]), x = this.xAt(a, p.u), y = cy + p.v;
      const o = { x, y, r, look: Rng.next() }; a.rocks.push(o); this.solid(x, y, r, 'rock'); break; }
    /* camps of crabs on the sand */
    const [camps, lo, hi] = S.crabs; for (let k = 0; k < camps; k++) for (let t = 0; t < W.tries; t++) { const p = this.seaSpot(a, CFG.CAMPS.gap * 0.5, true); if (!p) continue;
      const camp = { x: this.xAt(a, p.u), y: cy + p.v, area: a.key }, nn = Rng.randi(lo, hi); for (let i = 0; i < nn; i++) { const g = Rng.rand(0, TAU), r = Rng.rand(0, CFG.CAMPS.spread);
        this.spawnFoe('crab', camp.x + Math.cos(g) * r * 0.5, camp.y + Math.sin(g) * r * 0.5, camp); }
      a.camps = (a.camps || []).concat([camp]); break; } },
  /* an area's far end: a cairn (solid) the player reaches to chart the area (World.charted, saved; its piece hears `reach`) */
  addFar(a, x, y) { const o = a.far = { x, y, area: a.key }; this.solid(x, y, CFG.AREAS.cairnR, 'cairn'); this.emit('spawn', 'cairn', {}, o); },
  /* a tree of the Seaside at (u, v), unless the spot is too near another solid */
  seaTree(a, u, v) { const x = this.xAt(a, u), y = a.cy + v; if (this.seaAt(a, x, y) || this.near(x, y, CFG.WORLD.treeGap * 0.5)) return; this.addTree(x, y); },
  /* a free spot (u, v) on the Seaside's land, away from the way in, the pier and the frame of trees; sand: on the sand, for a crab camp (further from the way in) */
  seaSpot(a, gap, sand) { const S = CFG.SEASIDE, W = CFG.WORLD, edge = S.border * W.treeGap + W.cell, v = Rng.rand(-S.h / 2 + edge, S.h / 2 - edge), top = this.shoreU(a, v) - S.wet - W.cell;
    const u = Rng.rand(sand ? S.w * S.grass + W.cell : edge, top), x = this.xAt(a, u), y = a.cy + v, q = a.pier;
    if (u >= top || Math.hypot(x - a.way.x, y - a.way.y) < (sand ? CFG.AREAS.clear : CFG.AREAS.arrive + W.cell)) return null; /* crabs camp well away from the way in */
    if (x > q.x0 - gap && x < q.x1 + gap && y > q.y0 - gap && y < q.y1 + gap) return null;
    if (this.near(x, y, gap) || (sand && this.foes.some(f => Math.hypot(f.obj.x - x, f.obj.y - y) < gap))) return null; return { u, v }; },

  /* ---- in and out ---- */
  /* each step: walking into a signpost (heard once each time it is met) */
  watchAreas() { const p = this.player; for (const o of this.ways) { const on = U.hit(p.x, p.y, p.radius, o.x, o.y, o.radius || CFG.AREAS.way); if (on && !o.met) this.emit('touch', 'signpost', { by: 'player' }, o); o.met = on; }
    /* walking up to an area's far end charts it, once a run: the cairn hears `reach` with the area's name and how many are charted */
    for (const a of this.areas) { const q = a.far; if (q && !this.charted.includes(a.key) && Math.hypot(p.x - q.x, p.y - q.y) < CFG.AREAS.farR) {
      this.charted.push(a.key); this.emit('reach', 'cairn', { place: a.name, charted: this.charted.length }, q); this.save(); } } },
  /* the TakeWay function: the signpost's place: into its area, or back out of the area it stands in (to the forest, or the Desert's and the Graveyard's to the City) */
  takeWay(o) { if (o.to === 'forest' || o.leave) { /* leave: the Desert's (or the Graveyard's) way back, in through the City's west (east) gate (its area's back) */ const a = this.areaAt(o.x, o.y); if (a) this.leaveArea(a); } else this.enterArea(o.to); },
  enterArea(key) { const a = this.areas.find(x => x.key === key); if (!a) return; this.placePlayer(a.arrive.x, a.arrive.y, a.inFace); },
  leaveArea(a) { this.placePlayer(a.back.x, a.back.y, a.outFace); },
  /* the autopilot's next step out of an area: the City's way out through its south gate (js/city.js), else straight to the signpost */
  areaExit(a) { return a.kind === 'city' ? this.cityExit(a) : { x: a.way.x, y: a.way.y }; },
  placePlayer(x, y, face) { const p = this.player; p.x = x; p.y = y; p.face = face; p.target = null; p.useOn = null; p.dashT = 0; this.atMouth = false; this.atExit = false; this.botDetour = null;
    for (const o of this.ways) o.met = U.hit(x, y, p.radius, o.x, o.y, o.radius || CFG.AREAS.way); Stage.focus.x = x; Stage.focus.y = y; this.fogStep(); },

  /* the Studio's jump (and ?at=seaside): a Twig Sword in hand (if none), on the Seaside's sand just in from its signpost */
  toSeaside() { const p = this.player; if (!p.gear.weapon) p.gear.weapon = this.makeItem('twig-sword'); this.enterArea('seaside'); },
  /* the Studio's jump (and ?at=pier): at the far end of the Seaside's pier, facing the sea (where the fishing will be) */
  /* the Studio's jump (and ?at=cairn): on the Seaside's sand just short of its far end's cairn, facing it */
  toCairn() { this.toSeaside(); const a = this.areas.find(x => x.key === 'seaside'), q = a.far, d = CFG.AREAS.farR + CFG.AREAS.cairnR; this.placePlayer(q.x - a.dir * d, q.y, a.dir > 0 ? 0 : Math.PI); },
  toPier() { this.toSeaside(); const a = this.areas.find(x => x.key === 'seaside'), q = a.pier; this.placePlayer(this.xAt(a, q.u1 - CFG.PIER_JUMP.back), q.y, a.dir > 0 ? 0 : Math.PI); },

  /* ---- the autopilot and the areas ---- */
  /* once a run, armed and with nothing else to do first: off to the Seaside, by the path from town (over the bridge first when it is across), swinging at a foe that catches up */
  botToSea() { const p = this.player, a = this.areas.find(x => x.key === 'seaside'); if (!a || !p.gear.weapon || this.botSeaDone) return false;
    p.useOn = null; if (!this.botCross(a.from)) p.target = { x: a.from.x, y: a.from.y };
    const f = this.foes.find(f => Math.hypot(f.obj.x - p.x, f.obj.y - p.y) < p.gear.weapon.reach + (f.obj.radius || 0) * 0.5); /* a foe that caught up with it: a swing on the way */
    if (f && p.swingT <= 0) { this.botAim = { x: f.obj.x, y: f.obj.y }; Input.tapKey('KeyL'); } return true; },
  /* in an area: a few casts off the pier, then fight the nearest crab within seaSeek for seaStay seconds (swinging in reach, slinging on the way), then a walk to its far end's cairn (when not yet charted) and back out */
  botInArea(dt) { const p = this.player, B = CFG.BOT, a = this.area(); if (a.kind === 'city') { this.botInCity(dt, a); return; } /* the City has its own (js/city.js) */ if (a.kind === 'catacomb') { this.botInCatacomb(dt, a); return; } if (a.kind === 'palace') { this.botInPalace(dt, a); return; } /* and the Palace's throne hall (js/palace.js) */ if (a.kind === 'army') { this.botInField(dt, a); return; } /* and the battle at the North Gate (js/army.js) */ /* and the catacomb (js/catacomb.js) */ if (a.kind === 'desert') this.botDesertDone = true; else if (a.kind === 'graveyard') this.botGraveDone = true; else if (a.kind === 'marsh') this.botMarshDone = true; else if (a.kind === 'pass') this.botPassDone = true; else this.botSeaDone = true;
    if (this.botAreaKey !== a.key) { this.botAreaKey = a.key; this.botSeaT = 0; } /* each area's stay counts from its own start */
    const crab = this.nearest(this.foes.filter(f => this.areaAt(f.obj.x, f.obj.y) === a), p, B.fishGuard); if (!crab && this.botSeaT <= CFG.BOT.seaStay && this.botFishing(a)) return; /* first a few casts off the pier (js/fishing.js), unless a crab is on it; none once its stay is up (a crab that keeps coming near would else keep it between the pier and the crab) */
    this.botSeaT += dt;
    if (!crab && this.botDig(a)) return; /* the Desert's buried chest, dug up first while no foe is near (js/desert.js) */
    if (!crab && this.botShrine(a)) return; /* the Marsh's drowned shrine: its blade taken first while no foe is near (js/marsh.js) */
    const stay = this.botPassStay(a), foe = this.nearest(this.foes.filter(f => this.areaAt(f.obj.x, f.obj.y) === a), p, stay > B.seaStay ? Infinity : B.seaSeek); /* the Pass, its troll alive: a longer stay, and on to the lair for him (js/pass.js) */
    if (!foe || !p.gear.weapon || this.botSeaT > stay) { const chart = a.far && !this.charted.includes(a.key) && this.botSeaT < stay + B.chartStay; /* first to its far end's cairn to chart it (the cartographer's quest), for chartStay seconds at most */
      if (!chart && a.kind === 'graveyard' && this.botToCatacomb(a)) return; /* the Graveyard: down into the catacomb before heading back (js/catacomb.js) */
      p.useOn = null; p.target = chart ? { x: a.far.x, y: a.far.y } : { x: a.way.x, y: a.way.y }; return; }
    const o = foe.obj, d = Math.hypot(o.x - p.x, o.y - p.y); this.botGoal = o; this.botAim = { x: o.x, y: o.y }; p.useOn = null;
    if (d < p.gear.weapon.reach + (o.radius || 0) * 0.5) { p.target = null; if (p.swingT <= 0) Input.tapKey('KeyL'); return; }
    p.target = { x: o.x, y: o.y }; if (d < B.slingAt && this.botUse <= 0) { this.botUse = B.useEvery; Input.tapKey('KeyJ'); } },
});
