// The City, as engine: Highcrest, an area of its own (js/areas.js) beside the Seaside, reached by a path from the bridge's far end on
// to a signpost at the forest's edge across the river (so only once the Bridge Ogre is dead). A walled square: stone walls with a tower
// at each corner and either side of each gate; four gates (south, back toward the forest; west, east and north to the outer areas, shut
// until their quests open them: World.gatesOpen, kept in the saved run); cobbled streets from the gates to the city square, a fountain
// in the square, houses between the streets, and a meadow round the walls where the player arrives, south of the south gate.
// Two spear guards stand outside the south gate. Without the key to the city (their piece's `needs`) they bar it: a player pushing in
// is told to halt (`block`), one standing in the gate's mouth sees a guard draw the spear back and lower it, its line shown on the ground,
// then the jab (`timer`, then `thrust`); a talk (`use`) may talk them round (charisma), and the gate stays open to the player for the run
// (World.passed). A shut gate tells the player so (`shut`). The engine builds the City, keeps its walls and barred gates, steps the
// guards' thrusts and plays the autopilot there; what a guard or a gate says and does is in its piece (js/pieces/spear-guard.js, city-gate.js).
Object.assign(World, {
  guards: [], passed: [], gatesOpen: [], // guards: the spear guards { key, obj }; passed: the gates whose guards let the player through; gatesOpen: the outer gates opened
  CITYK: { meadow: 0, road: 1, street: 2, square: 3, yard: 4 }, // what each of the City's ground cells is

  /* the path from the end of the path past the bridge on to the City's signpost at the forest's edge across the river: [from, to] */
  cityPath() { const p = this.paths[2], s = this.river.side; return [p[2], p[3], s * (CFG.WORLD.size / 2 - CFG.AREAS.way), p[3]]; },

  /* ---- the City, generated from the seed after the Seaside ---- */
  genCity() { const C = CFG.CITY, A = CFG.AREAS, S = CFG.SEASIDE, W = CFG.WORLD, K = this.CITYK, s = this.river.side, half = C.side / 2, span = half + C.ring;
    /* beside the Seaside on the river's side, its ground apart from the Seaside's by A.apart, its south edge as far north of the forest as the Seaside's */
    const cx = s * (S.w / 2 + S.pad + A.apart + C.pad + span), cy = -(W.size / 2 + A.gap + span);
    const a = { key: 'city', kind: 'city', name: C.name, music: C.music, mapTitle: C.mapTitle, cx, cy, half, cell: C.cell, houses: [], gates: [], towers: [] };
    a.x0 = cx - span; a.x1 = cx + span; a.y0 = cy - span; a.y1 = cy + span; a.gx0 = a.x0 - C.pad; a.gx1 = a.x1 + C.pad; a.gy0 = a.y0 - C.pad; a.gy1 = a.y1 + C.pad; this.areas.push(a);
    /* the gates, in the middle of each wall: nx, ny the way out through it; the south gate stands open (its guards keep it) */
    for (const [side, nx, ny] of [['south', 0, 1], ['west', -1, 0], ['east', 1, 0], ['north', 0, -1]]) {
      const g = { side, nx, ny, x: cx + nx * half, y: cy + ny * half, open: side === 'south' || this.gatesOpen.includes(side), sink: 0 }; a.gates.push(g); this.emit('spawn', 'city-gate', {}, g); }
    /* the ground: the square, the streets from the gates to it and the yards between them inside the walls; roads on from the gates and the meadow outside */
    const c = C.cell, n = a.n = Math.ceil((a.gx1 - a.gx0) / c), m = a.m = Math.ceil((a.gy1 - a.gy0) / c), cells = a.cells = new Uint8Array(n * m);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const ax = Math.abs(a.gx0 + (i + 0.5) * c - cx), ay = Math.abs(a.gy0 + (j + 0.5) * c - cy), lane = ax < C.streetW / 2 || ay < C.streetW / 2;
      cells[j * n + i] = ax < half && ay < half ? (ax < C.square && ay < C.square ? K.square : lane ? K.street : K.yard) : lane ? K.road : K.meadow; }
    /* towers: one at each corner and one either side of each gate (solid: they stand a little out of the wall) */
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) a.towers.push({ x: cx + sx * half, y: cy + sy * half });
    for (const g of a.gates) for (const sd of [-1, 1]) a.towers.push({ x: g.x - g.ny * sd * (C.gateW / 2 + C.tower / 2), y: g.y + g.nx * sd * (C.gateW / 2 + C.tower / 2) });
    for (const t of a.towers) this.solid(t.x, t.y, C.tower / 2, 'tower');
    /* the fountain in the middle of the square */
    a.fountain = { x: cx, y: cy }; this.solid(cx, cy, C.fountain, 'fountain'); this.emit('spawn', 'fountain', {}, a.fountain);
    this.genCitySellers(a); this.genPalace(a); /* the Palace on the north-west block, its guards before its doors (js/palace.js) */
    /* houses between the streets, clear of the square, the walls and each other; each door faces the nearer street */
    const hr = Math.max(W.houseW, W.houseD) * 0.5, lim = half - C.wall - hr;
    for (let k = 0; k < C.houses; k++) for (let t = 0; t < W.tries; t++) { const dx = Rng.rand(-lim, lim), dy = Rng.rand(-lim, lim), x = cx + dx, y = cy + dy;
      if (Math.abs(dx) < C.streetW / 2 + hr || Math.abs(dy) < C.streetW / 2 + hr || (Math.abs(dx) < C.square + hr && Math.abs(dy) < C.square + hr)) continue;
      if (a.houses.some(h => Math.hypot(h.x - x, h.y - y) < hr * 2 + C.houseGap) || this.palaceKeep(a, x, y, hr)) continue; /* nor on the Palace's ground (js/palace.js) */
      const door = Math.abs(dx) < Math.abs(dy) ? (dx > 0 ? Math.PI : 0) : (dy > 0 ? -Math.PI / 2 : Math.PI / 2); /* the house's a points from its door outward (as the town's) */
      a.houses.push({ x, y, a: door + Math.PI, look: k }); this.solid(x, y, hr, 'house'); break; }
    /* the signposts: the forest's at the end of the path from the bridge, the City's on the road south of the south gate */
    const cp = this.cityPath(), sg = a.gates[0]; a.from = this.addWay(cp[2], cp[3], 'city', s > 0 ? 0 : Math.PI); a.back = { x: cp[2] - s * A.arrive, y: cp[3] };
    a.way = this.addWay(cx, a.y1 - A.way, 'forest', Math.PI / 2); a.arrive = { x: cx, y: a.y1 - A.way - A.arrive }; a.inFace = -Math.PI / 2; a.outFace = s > 0 ? Math.PI : 0;
    /* the spear guards: one either side of the south gate, just outside the wall, looking down the road */
    for (const sd of [-1, 1]) { const o = { x: sg.x + sd * (C.gateW / 2 + C.guardOff), y: sg.y + C.wall / 2 + C.guardOut, face: Math.PI / 2, home: Math.PI / 2, walk: 0, moving: false, gate: sg, thrustT: 0, jabT: 0, thinkT: 0, n: 0 };
      this.guards.push({ key: 'spear-guard', obj: o }); this.emit('spawn', 'spear-guard', {}, o); }
    /* rows of trees frame the meadow (but for the roads), and a few stand about in it, clear of the walls and the roads */
    for (let row = 0; row < C.border; row++) { const e = span - row * W.treeGap - W.cell * 0.5;
      for (let d = -e; d <= e; d += W.treeGap) for (const [x, y] of [[d, -e], [d, e], [-e, d], [e, d]]) this.cityTree(a, x + Rng.rand(-W.cell, W.cell) * 0.4, y + Rng.rand(-W.cell, W.cell) * 0.4); }
    for (let k = 0; k < C.trees; k++) for (let t = 0; t < W.tries; t++) { const x = Rng.rand(-span, span), y = Rng.rand(-span, span), r = Math.max(Math.abs(x), Math.abs(y));
      if (r > half + C.tower && this.cityTree(a, x, y)) break; } },
  /* the City's folk: its quest givers (the guard captain, the herbalist, the merchant) about the square, and its sellers (CFG.CITY_FOLK.sellers: the armourer, the city baker) on it, either side of the fountain and toward its north
     side, facing south, each before a stall (solid); they join World.town, so E talks to them and they turn to face the player, but they
     are marked city: not begged from. What each sells and says is in its piece */
  genCitySellers(a) { const F = CFG.CITY_FOLK;
    /* the quest givers (CFG.CITY_FOLK.givers: each a key and where it stands from the City's middle), facing south like the sellers */
    for (const [key, dx, dy] of F.givers) { const face = Math.PI / 2, o = { x: a.cx + dx, y: a.cy + dy, face, home: face, walk: 0, moving: false, city: true };
      this.town.push({ key, obj: o }); this.emit('spawn', key, {}, o); }
    F.sellers.forEach((key, i) => { const sd = i % 2 ? 1 : -1, face = Math.PI / 2, o = { x: a.cx + sd * F.spread, y: a.cy - F.back, face, home: face, walk: 0, moving: false, city: true };
      this.solid(o.x, o.y - F.stallBack, F.stallR, 'stall'); this.town.push({ key, obj: o }); this.emit('spawn', key, {}, o); }); },
  /* a tree of the City's meadow at (dx, dy) from its middle: not on a road, by a wall or near another solid */
  cityTree(a, dx, dy) { const C = CFG.CITY, W = CFG.WORLD; if (Math.abs(dx) < C.streetW || Math.abs(dy) < C.streetW || Math.max(Math.abs(dx), Math.abs(dy)) < a.half + C.tower) return false;
    const x = a.cx + dx, y = a.cy + dy; if (Math.hypot(x - a.way.x, y - a.way.y) < CFG.AREAS.arrive || this.near(x, y, W.treeGap * 0.5)) return false; this.addTree(x, y); return true; },

  /* ---- the walls and the gates ---- */
  /* inside the walls (x, y from the middle less than the wall's inner face)? */
  insideWalls(a, x, y) { const h = a.half - CFG.CITY.wall / 2; return Math.abs(x - a.cx) < h && Math.abs(y - a.cy) < h; },
  /* what of the wall is at (x, y): null (none), 'stone', or the gate whose gap it is in */
  wallAt(a, x, y) { const C = CFG.CITY, dx = x - a.cx, dy = y - a.cy, ax = Math.abs(dx), ay = Math.abs(dy), t = C.wall / 2, h = a.half;
    const onX = Math.abs(ax - h) < t && ay < h + t, onY = Math.abs(ay - h) < t && ax < h + t; if (!onX && !onY) return null;
    if (onY && ax < C.gateW / 2) return a.gates.find(g => g.ny === Math.sign(dy)); if (onX && ay < C.gateW / 2) return a.gates.find(g => g.nx === Math.sign(dx)); return 'stone'; },
  /* may the player go through this gate: it has no guards, they let them through, or the player carries the key they ask for */
  mayPass(g) { const gs = this.guards.filter(t => t.obj.gate === g); return !gs.length || this.passed.includes(g.side) || gs.some(t => this.player.keys.includes(t.obj.needs)); },
  /* is the step to (x, y) into the City's stone, a shut gate, or (from outside, for the player) a gate its guards bar? A player stopped at a
     shut gate makes it hear `shut`, at a barred one the nearer guard hears `block` (each at most every CFG.CITY.sayEvery seconds) */
  walled(o, x, y) { const a = this.areaAt(x, y); if (!a || a.kind !== 'city') return false; const w = this.wallAt(a, x, y); if (!w) return false; if (w === 'stone') return true;
    if (!w.open) { if (o === this.player) this.nudge(w, 'shut', 'city-gate', w, { side: w.side }); return true; }
    if (o !== this.player || this.mayPass(w) || this.insideWalls(a, o.x, o.y) || this.wallAt(a, o.x, o.y) === w) return false; /* the way out (from inside, or from the gap itself) is never shut */
    const g = this.nearest(this.guards.filter(t => t.obj.gate === w), o, Infinity); if (g) this.nudge(w, 'block', g.key, g.obj, { by: 'player' }); return true; },
  nudge(g, ev, key, obj, facts) { if (this.t - (g.saidT === undefined ? -Infinity : g.saidT) < CFG.CITY.sayEvery) return; g.saidT = this.t; this.emit(ev, key, facts, obj); },
  /* the self.pass state of a guard: key (the player carries the key it asks for), let (it let the player through), no */
  passStage(o) { if (!o || !o.gate || !this.player) return 'no'; return this.player.keys.includes(o.needs) ? 'key' : this.passed.includes(o.gate.side) ? 'let' : 'no'; },
  /* the LetPass function: the guard's gate is open to the player for the rest of the run (saved) */
  letPass(o) { const s = o && o.gate && o.gate.side; if (!s || this.passed.includes(s)) return; this.passed.push(s); this.save(); },

  /* the OpenGate function: the City's west, east or north gate opens for the rest of the run (saved): its doors and bars sink away
     (js/stage.js) and its piece hears `open`; a City giver runs it when its quest, which leads out through that gate, is taken */
  openGate(side) { const a = this.areas.find(x => x.kind === 'city'), g = a && a.gates.find(q => q.side === side); if (!g || g.open) return;
    g.open = true; if (!this.gatesOpen.includes(side)) this.gatesOpen.push(side); this.emit('open', 'city-gate', { side }, g); this.save(); },

  /* ---- the spear guards ---- */
  /* each step: a guard winding up a thrust stands still with the spear drawn back, then jabs; otherwise it turns to face the player
     when near; while the player is within its watch, every think seconds it hears `timer` with how far the player is, whether its gate
     is barred to them and whether they stand in the gate's mouth (in_gate: the gap's width, from just inside the gap to mouth outside it) */
  updateGuards(dt) { const p = this.player, C = CFG.CITY;
    for (const t of this.guards) { const o = t.obj, d = Math.hypot(p.x - o.x, p.y - o.y); o.jabT = Math.max(0, o.jabT - dt);
      if (o.thrustT > 0) { o.thrustT -= dt; o.face = o.thrustA; if (o.thrustT <= 0) this.jab(t); continue; }
      if (o.jabT <= 0) this.updateStander(o, dt);
      if (d > o.watch || Game.state !== 'play') continue; o.thinkT -= dt; if (o.thinkT > 0) continue; o.thinkT = o.think; o.n++;
      const g = o.gate, along = (p.x - g.x) * -g.ny + (p.y - g.y) * g.nx, out = (p.x - g.x) * g.nx + (p.y - g.y) * g.ny - C.wall / 2;
      const inGate = Math.abs(along) < C.gateW / 2 && out > -C.wall && out < C.mouth;
      this.emit('timer', t.key, { n: o.n, dist: Math.round(d), barred: this.mayPass(g) ? 'no' : 'yes', in_gate: inGate ? 'yes' : 'no' }, o); } },
  /* the Thrust function: the guard aims where the player stands now, draws the spear back and lowers it for warn seconds (its line on the
     ground shows where it will strike: reach long, width wide), then jabs */
  thrust(o, reach, width, warn) { if (!o || o.thrustT > 0 || o.jabT > 0) return; const p = this.player; o.thrustA = Math.atan2(p.y - o.y, p.x - o.x); o.thrustT = warn; o.thrustWarn = warn; o.thrustL = reach; o.thrustW = width; o.face = o.thrustA; },
  /* the jab: the spear out for a moment; the guard hears `thrust`, with hit yes when the player is still in its line */
  jab(t) { const o = t.obj, p = this.player; o.thrustT = 0; o.jabT = CFG.CITY.jab;
    const hit = this.segDist(p.x, p.y, [o.x, o.y, o.x + Math.cos(o.thrustA) * o.thrustL, o.y + Math.sin(o.thrustA) * o.thrustL]) < o.thrustW / 2 + p.radius; this.emit('thrust', t.key, { hit: hit ? 'yes' : 'no' }, o); },
  /* the Shove function: the player is pushed straight away from the thing for time seconds at speed (as a dash, so walls still stop it) */
  shove(from, speed, time) { const p = this.player; if (!p || !from) return; p.dashA = Math.atan2(p.y - from.y, p.x - from.x); p.dashS = speed; p.dashT = time; p.target = null; p.useOn = null; },

  /* ---- the Studio's jumps ---- */
  /* ?at=city: a sword in hand, on the road just arrived, the south gate and its guards ahead (no key: they bar it) */
  toCity() { const p = this.player; if (!p.gear.weapon) p.gear.weapon = this.makeItem('twig-sword'); this.enterArea('city'); },
  /* ?at=highcrest: with the key to the city, in the square beside the fountain */
  /* ?at=armoury, ?at=citybakery: in the square with the key, gold in hand (CFG.CITY_SHOP_JUMP), in front of that seller (its shop then opens) */
  toCityShop(key) { this.toHighcrest(); const t = this.town.find(x => x.key === key), J = CFG.CITY_SHOP_JUMP; if (!t) return; this.player.gold = J.gold;
    this.placePlayer(t.obj.x + Math.cos(t.obj.face) * J.stand, t.obj.y + Math.sin(t.obj.face) * J.stand, t.obj.face + Math.PI); },
  /* ?at=scholar: in the square with the key and the sealed scroll in the bag, the scholar's quest taken (her "?" up), before her */
  toScholar() { this.toHighcrest(); const t = this.town.find(x => x.key === 'scholar'); if (!t) return; if (!this.questHave(t.obj, 'scholar')) this.giveItem('sealed-scroll');
    if (!this.quests.scholar) this.startQuest(t.obj); const o = t.obj, d = CFG.SCHOLAR_JUMP.stand; this.placePlayer(o.x + Math.cos(o.face) * d, o.y + Math.sin(o.face) * d, o.face + Math.PI); },
  /* ?at=scholarread: as ?at=scholar, the scroll just handed in and read */
  toScholarRead() { this.toScholar(); const t = this.town.find(x => x.key === 'scholar'); if (t) this.emit('use', 'scholar', { by: 'player' }, t.obj); },
  /* ?at=citygates: in the square with the key, the gravedigger's and the cartographer's quests taken (so the east and north gates open), facing the east gate */
  toCityGates() { this.toHighcrest(); for (const k of ['gravedigger', 'cartographer']) { const t = this.town.find(x => x.key === k); if (t && !this.quests[k]) this.startQuest(t.obj); }
    const a = this.areas.find(x => x.kind === 'city'); this.placePlayer(a.cx + a.half - CFG.CITY.square, a.cy + CFG.CITY.streetW * 0.25, 0); }, /* on the east street, a street's square-width in from the east gate */
  toHighcrest() { this.toCity(); const a = this.areas.find(x => x.kind === 'city'); if (!this.player.keys.includes('city-key')) this.player.keys.push('city-key'); this.placePlayer(a.cx, a.cy + CFG.CITY.fountain * 3, -Math.PI / 2); },

  /* ---- the autopilot and the City ---- */
  /* once a run, armed, with the bridge open: off to the City, by the bridge and the path past it */
  botToCity() { const p = this.player, a = this.areas.find(x => x.kind === 'city'); if (!a || !p.gear.weapon || this.botCityDone || this.sealed()) return false;
    p.useOn = null; if (!this.botCross(a.from)) p.target = { x: a.from.x, y: a.from.y }; return true; },
  /* the next step out of the City: inside, round the fountain to its south side, to the middle of the south street, then out through the
     gate; outside, to the signpost */
  cityExit(a) { const p = this.player, C = CFG.CITY, g = a.gates[0], f = a.fountain, clear = C.fountain * 3; if (!this.insideWalls(a, p.x, p.y)) return { x: a.way.x, y: a.way.y };
    if (p.y < f.y + clear && Math.abs(p.x - f.x) < clear) return { x: f.x + Math.sign(p.x - f.x || 1) * clear, y: f.y + clear }; /* north of or beside the fountain: round it first */
    return Math.abs(p.x - g.x) > C.streetW / 4 ? { x: g.x, y: Math.max(p.y, f.y + clear) } : { x: g.x, y: g.y + C.wall + C.mouth }; },
  /* in the City: out of a spear's line first; without leave to pass, talk to a guard (CFG.BOT.cityTalks times, waiting out its patience);
     let in, through the gate to the square and about it for cityStay seconds, then back out */
  botInCity(dt, a) { const p = this.player, B = CFG.BOT, C = CFG.CITY, g = a.gates[0]; this.botCityDone = true; this.botCityT += dt;
    if (this.guards.some(t => t.obj.thrustT > 0)) { p.useOn = null; p.target = { x: p.x, y: Math.max(p.y, g.y) + C.mouth * 2 }; return; } /* a spear lowered: back off down the road */
    const pass = this.mayPass(g), out = this.areas.find(x => x.from && x.from.gate && x.from.gate.open && (x.kind === 'desert' ? !this.botDesertDone : x.kind === 'graveyard' ? !this.botGraveDone : x.kind === 'marsh' ? !this.botMarshDone : x.kind === 'pass' ? !this.botPassDone : x.kind === 'army' && this.botArmyGo()));
    /* its stay up, once a run each with its gate open: out through the west gate to the Desert (js/desert.js), the east gate to the Graveyard (js/graveyard.js), the north gate to the Marsh (js/marsh.js) and the Pass (js/pass.js), and with the Emperor's challenge taken up the north road to the battle (js/army.js) */
    if (this.botCityT > B.cityStay && out && pass) { p.useOn = null; p.target = this.cityOut(a, out); return; }
    if (this.botCityT > B.cityStay || (!pass && this.botTalks >= B.cityTalks && !p.useOn)) { p.useOn = null; p.target = this.cityExit(a); return; }
    if (!pass) { if (p.useOn) return; const gd = this.nearest(this.guards, p, Infinity); if (!gd) return;
      if (this.t < this.botTalkAt) { p.target = { x: gd.obj.x, y: gd.obj.y + C.mouth }; return; } /* its patience: wait a little down the road */
      this.botTalks++; this.botTalkAt = this.t + gd.obj.talk_wait + B.begPad; p.target = { x: gd.obj.x, y: gd.obj.y }; p.useOn = gd; return; }
    if (p.useOn && p.useOn.obj.city) return; /* on the way to a giver or a stall: let the walk finish and the talk or the shop happen */
    p.useOn = null; if (!this.insideWalls(a, p.x, p.y)) { p.target = Math.abs(p.x - g.x) > C.gateW / 4 && p.y > g.y ? { x: g.x, y: g.y + C.mouth } : { x: g.x, y: a.cy + C.square * 0.6 }; return; }
    if (this.botPalace(a)) return; /* with all the palace guards ask for: in to the Emperor, once a run (js/palace.js) */
    const giver = this.town.find(t => t.obj.city && this.areaAt(t.obj.x, t.obj.y) === a && ['offer', 'ready'].includes(this.questStage(t.obj))); /* a City quest to take or hand in, here: talk to its giver */
    if (giver) { p.target = { x: giver.obj.x, y: giver.obj.y }; p.useOn = giver; return; }
    const stall = !this.botCityShop && this.town.find(t => t.obj.city && t.obj.stock && CFG[t.obj.stock].stock.some(k => !(this.owns(k) && !this.isFood(Events.values(k))) && p.gold >= (Events.values(k).price || 0)));
    if (stall) { this.botCityShop = true; p.target = { x: stall.obj.x, y: stall.obj.y }; p.useOn = stall; return; } /* once a visit: to a stall with something it can afford (the shop's own bot buys) */
    if (!p.target) { const r = C.square * 0.8; p.target = { x: a.cx + U.rand(-r, r), y: a.cy + U.rand(-r, r) }; } },
});
