// The minimap: a flat, round map in the HUD beside the hit point bar, gold and BAG button. In the forest it shows the ground around the
// player (grass, the river and bridge, the town square and its houses, the paths, the trees as dots, the cave mouth); in the cave it
// shows the cave's chambers, passages, the way out and the boss door; in an area (the Seaside) its grass, sand, sea, pier, rocks and signpost. It turns with the camera, so up on the map is up on the screen.
// The big map (Tab) paints the same layers larger, the whole area at once (paint, bounds). Drawing only, no rules: it reads the generated world (World.cells, World.trees, World.rooms...) and CFG.MAP.
const Minimap = {
  fogs: {}, // the forest's and the cave's fog picture (one pixel a cell, fog where unseen), redrawn when its grid's rev changes
  base: null, baseKey: null, // the forest drawn once per world (a canvas, CFG.MAP.px pixels per ground cell), rebuilt when the seed changes

  /* the forest's ground, trees, houses and bridge as one small picture: drawn again only for a new world */
  build() { const W = CFG.WORLD, M = CFG.MAP, K = World.KIND, n = World.n, px = M.px, cv = document.createElement('canvas'); cv.width = cv.height = n * px;
    const g = cv.getContext('2d'), col = [M.grass, M.path, M.plaza, M.water], u = px / W.cell, at = v => (v + W.size / 2) * u; /* world units to picture pixels */
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { g.fillStyle = col[World.cells[j * n + i]] || M.grass; g.fillRect(i * px, j * px, px, px); }
    const b = World.bridge; g.fillStyle = M.bridge; g.fillRect(at(b.x - b.len / 2), at(b.y - b.w / 2), b.len * u, b.w * u);
    g.fillStyle = M.tree; for (const t of World.trees) { const r = Math.max(1, W.treeR * t.s * M.treeDot * u); g.fillRect(at(t.x) - r, at(t.y) - r, r * 2, r * 2); }
    g.fillStyle = M.house; for (const h of World.houses) g.fillRect(at(h.x) - W.houseW * u / 2, at(h.y) - W.houseD * u / 2, W.houseW * u, W.houseD * u);
    this.base = cv; this.baseKey = World.seed + ':' + n; },

  /* where it sits: a circle of radius r (canvas units), its centre (x, y), scaled with the HUD */
  rect(k) { const M = CFG.MAP; return { x: (M.x + M.r) * k, y: (M.y + M.r) * k, r: M.r * k }; },

  /* the turn that puts the world's screen-up direction (Stage.dir) up on the map */
  turn() { const yaw = CFG.STAGE.cam.yaw * Math.PI / 180; return -Math.PI / 2 - Math.atan2(-Math.cos(yaw), -Math.sin(yaw)); },
  draw(c, k) { const p = World.player; if (!p || !World.cells) return; const M = CFG.MAP, o = this.rect(k), cave = World.inCave();
    c.save(); c.beginPath(); c.arc(o.x, o.y, o.r, 0, TAU); c.fillStyle = cave || (World.inArea() && World.area().dark) ? M.rock : World.inArea() && World.area().kind === 'sea' ? M.sea : M.edge; c.fill(); c.clip();
    this.paint(c, o.x, o.y, o.r * 2 / M.span, p.x, p.y, 1); c.restore();
    c.beginPath(); c.arc(o.x, o.y, o.r, 0, TAU); c.lineWidth = M.border * k; c.strokeStyle = M.frame; c.stroke(); },
  /* the place the player is in (the forest, the cave or an area), turned like the screen, with the world point (fx, fy) at the canvas point (cx, cy),
     s canvas units per world unit: its layers, its fog and the player's dot (dot: how much bigger than the minimap's). The caller clips */
  paint(c, cx, cy, s, fx, fy, dot) { const p = World.player, M = CFG.MAP, cave = World.inCave(), area = World.area(), where = World.placeOf(p.x, p.y);
    if (!cave && !area && this.baseKey !== World.seed + ':' + World.n) this.build();
    c.save(); c.translate(cx, cy); c.rotate(this.turn()); c.scale(s, s); c.translate(-fx, -fy);
    if (cave) this.drawCave(c, s); else if (area) this.drawArea(c, s, area); else this.drawForest(c, s);
    if (World.fog && World.fog[where]) this.drawFog(c, where, cave || (area && area.dark) ? M.caveFog : M.fog); /* the cave's and the catacomb's fog is the rock's dark */
    /* the player: a dot with a tick the way they face */
    const d = M.dot * dot / s; c.strokeStyle = M.player; c.lineWidth = M.tick * dot / s; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y);
    c.lineTo(p.x + Math.cos(p.face) * d * M.tickLen, p.y + Math.sin(p.face) * d * M.tickLen); c.stroke();
    c.beginPath(); c.arc(p.x, p.y, d, 0, TAU); c.fillStyle = M.player; c.fill(); c.lineWidth = M.ring * dot / s; c.strokeStyle = M.playerEdge; c.stroke();
    c.restore(); },
  /* a world point where paint(c, cx, cy, s, fx, fy) put it on the canvas (for the big map's labels, drawn upright) */
  at(x, y, cx, cy, s, fx, fy) { const a = this.turn(), dx = (x - fx) * s, dy = (y - fy) * s; return { x: cx + dx * Math.cos(a) - dy * Math.sin(a), y: cy + dx * Math.sin(a) + dy * Math.cos(a) }; },
  /* the place's extent in world units ({ x0, y0, x1, y1 }): the whole forest, the cave's chambers and their walls, or an area's ground */
  bounds() { const a = World.area(); if (a) return { x0: a.x0, y0: a.y0, x1: a.x1, y1: a.y1 }; if (!World.inCave()) { const h = CFG.WORLD.size / 2; return { x0: -h, y0: -h, x1: h, y1: h }; } const g = World.fog.cave; return { x0: g.x0, y0: g.y0, x1: g.x0 + g.w * CFG.FOG.cell, y1: g.y0 + g.h * CFG.FOG.cell }; },

  /* the big map: the whole area the player is in, as large as the screen allows, with its places marked where they have been seen:
     in the forest Puddlebrook, the bridge, the cave mouth and each quest giver (a "!" with a quest to give, a "?" ready to hand in,
     a dot while it is under way, pale once done); in the cave the way out and the boss's chamber. Returns nothing; the scene draws the words round it */
  drawBig(c, R) { const p = World.player; if (!p || !World.cells) return; const M = CFG.MAP, B = CFG.BIGMAP, Q = CFG.QUEST, b = this.bounds(), cave = World.inCave();
    const fx = (b.x0 + b.x1) / 2, fy = (b.y0 + b.y1) / 2, a = this.turn(), w = b.x1 - b.x0, h = b.y1 - b.y0;
    const ew = Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a)), eh = Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a)); /* the area's extent once turned */
    const s = Math.min(R.w / ew, R.h / eh), cx = R.x + R.w / 2, cy = R.y + R.h / 2;
    c.save(); Draw.roundRect(R.x, R.y, R.w, R.h, B.round, cave || (World.area() && World.area().dark) ? M.rock : M.edge); c.clip(); /* the rounded panel's path is the clip */
    this.paint(c, cx, cy, s, fx, fy, B.dot); c.restore();
    Draw.roundRect(R.x, R.y, R.w, R.h, B.round, null, M.frame, B.frame);
    const pt = (x, y) => this.at(x, y, cx, cy, s, fx, fy), label = (text, x, y, col, up) => { if (!World.seen(x, y)) return; const q = pt(x, y); Draw.text(text, q.x, q.y - (up || 0), B.label, col || B.place, 'center'); };
    /* a quest giver's marker: a little flag on a stem above where they stand, so the town and the player stay visible under it */
    const pin = (x, y, fill, mark) => { const q = pt(x, y), top = q.y - B.stem; Draw.ctx.strokeStyle = '#ffffff'; Draw.ctx.lineWidth = 2; Draw.ctx.beginPath(); Draw.ctx.moveTo(q.x, q.y); Draw.ctx.lineTo(q.x, top); Draw.ctx.stroke();
      Draw.circle(q.x, top, B.pin, fill, '#ffffff', 2); if (mark) Draw.text(mark, q.x, top + B.pin * 0.45, B.pin * 1.3, '#ffffff', 'center'); };
    if (cave) { const e = World.exit, r = World.rooms[World.rooms.length - 1]; if (e) label('Way out', e.x, e.y, B.caveLabel, B.pin * 1.5); if (r) label('The boss', r.x, r.y, M.boss); return; }
    const ar = World.area(); if (ar) { label(ar.wayLabel || 'To the forest', ar.way.x, ar.way.y, B.place, B.pin * 1.5); for (const w of World.ways) if (w !== ar.way && World.areaAt(w.x, w.y) === ar) { const to = World.areas.find(x => x.key === w.to); if (to) label('To ' + to.name.replace(/^The /, 'the '), w.x, w.y, B.place, B.pin * 1.5); } /* other signposts in it (the City's to the Desert) */ if (ar.pier) label('Pier', ar.pier.x, ar.pier.y, B.town, B.pin * 1.5); if (ar.far) label(World.charted.includes(ar.key) ? 'Far end (charted)' : 'Far end', ar.far.x, ar.far.y, B.place, B.pin * 1.5); /* an area: its way back, its pier and its far end's cairn */
      if (ar.king) { if (World.foes.some(f => f.key === 'skeleton-king')) label("The King's hall", ar.king.x, ar.king.y, M.boss); else label("The King's hall (empty)", ar.king.x, ar.king.y); } /* the catacomb's last hall */
      if (ar.lair) { if (World.foes.some(f => f.key === 'frost-troll')) label("The troll's lair", ar.lair.x, ar.lair.y, M.boss); else label('The old watchtower', ar.tower.x, ar.tower.y); } /* the Frostpine Pass's lair (js/pass.js) */
      if (ar.kind === 'army') { label(World.army.state === 'boss' ? "The Warlord's camp" : "The army's camp", ar.camp.x, ar.camp.y, World.inBattle() ? M.boss : B.place, B.pin * 1.5); label('North gate (barred)', ar.gate.x, ar.gate.y + CFG.CITY.wall, B.place); } /* the North Gate (js/army.js) */
      if (ar.throne) label('The Emperor', ar.throne.x, ar.throne.y, B.place, B.pin * 1.5); /* the throne hall's throne (js/palace.js) */
      if (ar.crypt) label('Catacomb', ar.crypt.bx, ar.crypt.by, B.place, CFG.GRAVEYARD.cryptR * s + B.pin); /* the Graveyard's catacomb entrance */
      if (ar.kind === 'city') { label(ar.name, ar.cx, ar.cy, B.town, CFG.CITY.fountain * s + B.pin); for (const g of ar.gates) label(g.side[0].toUpperCase() + g.side.slice(1) + ' gate' + (g.open ? '' : ' (shut)'), g.x, g.y, B.place, B.pin * 1.5); if (ar.palace) label('Palace', ar.palace.bx, ar.palace.by, B.place, B.pin * 1.5); } /* the City: its name on the square, its gates */
      return; }
    for (const a of World.areas) if (a.from) label(a.name, a.from.x, a.from.y, B.place, B.pin * 1.5); /* the signposts to the areas, at the map's edge */
    label('Puddlebrook', 0, 0, B.town, -(CFG.WORLD.townR * s + B.label)); /* under the town: the givers' flags stand above it */
    if (World.bridge) label('Bridge', World.bridge.x, World.bridge.y, B.place, B.pin * 1.5);
    if (World.cave) label('Cave', World.cave.x, World.cave.y, B.place, CFG.WORLD.caveR * s + B.pin);
    for (const t of World.town) { const st = World.giftStage(t.obj) === 'ready' ? 'offer' : World.questStage(t.obj); if (st === 'none') continue; /* a gift to give is a "!" too */
      if (st === 'offer') pin(t.obj.x, t.obj.y, Q.offer, '!'); else if (st === 'ready') pin(t.obj.x, t.obj.y, Q.ready, '?'); else pin(t.obj.x, t.obj.y, st === 'active' ? B.active : B.done, st === 'done' ? '✓' : ''); }
    /* the player again on top of the markers, ringed so the eye finds it */
    const me = pt(p.x, p.y); Draw.circle(me.x, me.y, M.dot * B.dot * 1.8, null, M.player, 2); },
  /* the fog: unseen cells as a soft pastel cover (the small picture drawn smoothed up, so its edges blur) */
  drawFog(c, key, col) { const g = World.fog[key]; let f = this.fogs[key]; if (!f || f.grid !== g) { f = { grid: g, rev: -1, cv: document.createElement('canvas') }; f.cv.width = g.w; f.cv.height = g.h; this.fogs[key] = f; }
    if (f.rev !== g.rev) { const x = f.cv.getContext('2d'); x.clearRect(0, 0, g.w, g.h); x.fillStyle = col;
      for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) if (!g.cells[j * g.w + i]) x.fillRect(i, j, 1, 1); f.rev = g.rev; }
    const k = CFG.FOG.cell; c.imageSmoothingEnabled = true; c.drawImage(f.cv, g.x0, g.y0, g.w * k, g.h * k); },
  /* the forest: the picture of the ground, the well, the cave mouth as a dark arch, the signposts to the areas */
  drawForest(c, s) { const W = CFG.WORLD, M = CFG.MAP, h = W.size / 2;
    c.imageSmoothingEnabled = false; c.drawImage(this.base, -h, -h, W.size, W.size); c.imageSmoothingEnabled = true;
    c.fillStyle = M.well; c.beginPath(); c.arc(World.well.x, World.well.y, W.wellR * M.wellDot, 0, TAU); c.fill();
    const v = World.cave; c.beginPath(); c.arc(v.x, v.y, W.caveR, 0, TAU); c.fillStyle = M.caveMouth; c.fill(); c.lineWidth = M.ring / s; c.strokeStyle = M.caveEdge; c.stroke();
    for (const a of World.areas) if (a.from) this.drawSign(c, s, a.from); }, /* the signposts to the areas */

  /* an area: its ground drawn once per world into a small picture (the Seaside's grass, sand, wet sand and sea; the City's meadow, roads,
     streets, square and gardens; the Graveyard's moss, lane and plots), then the Seaside's pier and rocks, the City's walls, gates, houses and fountain or the
     Graveyard's dead trees, headstones and crypt, its trees and its signpost */
  drawArea(c, s, a) { const M = CFG.MAP, K = World.SEA, CK = World.CITYK, key = World.seed + ':' + a.key;
    if (!a.pic || a.picKey !== key) { const px = M.px, cv = document.createElement('canvas'), g = cv.getContext('2d'), GK = World.GRAVEK, CA = World.CATAK, MK = World.MARSHK, PK = World.PASSK, HK = World.HALLK, FK = World.FIELDK, col = a.kind === 'army' ? { [FK.grass]: M.field, [FK.road]: M.fieldRoad, [FK.mud]: M.mud } : a.kind === 'palace' ? { [HK.none]: M.hallWall, [HK.floor]: M.marble, [HK.carpet]: M.carpet, [HK.dais]: M.carpet, [HK.wall]: M.hallWall } : a.kind === 'pass' ? { [PK.snow]: M.snow, [PK.track]: M.track, [PK.ice]: M.ice } : a.kind === 'marsh' ? { [MK.peat]: M.peat, [MK.moss]: M.peat, [MK.bog]: M.bog, [MK.stone]: M.shrine } : a.kind === 'catacomb' ? { [CA.none]: M.cataWall, [CA.floor]: M.cataFloor, [CA.wall]: M.cataWall, [CA.deep]: M.cataWall } : a.kind === 'graveyard' ? { [GK.moss]: M.moss, [GK.lane]: M.lane, [GK.plot]: M.plot } : a.kind === 'desert' ? { [World.DESK.sand]: M.sand, [World.DESK.dune]: M.dune, [World.DESK.flat]: M.flat, [World.DESK.lake]: M.lakebed, [World.DESK.salt]: M.salt } : a.kind === 'city' ? { [CK.meadow]: M.grass, [CK.road]: M.path, [CK.street]: M.street, [CK.square]: M.plaza, [CK.yard]: M.grass } : { [K.grass]: M.grass, [K.sand]: M.sand, [K.wet]: M.wetSand, [K.sea]: M.sea };
      cv.width = a.n * px; cv.height = a.m * px; for (let j = 0; j < a.m; j++) for (let i = 0; i < a.n; i++) { g.fillStyle = col[a.cells[j * a.n + i]]; g.fillRect(i * px, j * px, px, px); }
      a.pic = cv; a.picKey = key; }
    const k = CFG.MAP.px / a.cell; /* only the area itself (its ground past the edges is only there to be seen in 3D) */
    c.save(); c.beginPath(); c.rect(a.x0, a.y0, a.x1 - a.x0, a.y1 - a.y0); c.clip();
    c.imageSmoothingEnabled = false; c.drawImage(a.pic, (a.x0 - a.gx0) * k, (a.y0 - a.gy0) * k, (a.x1 - a.x0) * k, (a.y1 - a.y0) * k, a.x0, a.y0, a.x1 - a.x0, a.y1 - a.y0); c.imageSmoothingEnabled = true;
    const q = a.pier; if (q) { c.fillStyle = M.pier; c.fillRect(q.x0, q.y0, q.x1 - q.x0, q.y1 - q.y0); }
    if (a.kind === 'city') this.drawCity(c, s, a);
    c.fillStyle = M.tree; for (const t of World.trees) if (World.areaAt(t.x, t.y) === a) { const r = CFG.WORLD.treeR * t.s * M.treeDot; c.fillRect(t.x - r, t.y - r, r * 2, r * 2); }
    c.fillStyle = M.cactus; for (const q of a.cacti || []) c.fillRect(q.x - CFG.DESERT.cactusR, q.y - CFG.DESERT.cactusR, CFG.DESERT.cactusR * 2, CFG.DESERT.cactusR * 2); /* the Desert's cacti */
    c.fillStyle = a.kind === 'desert' ? M.desertRock : a.kind === 'pass' ? M.snowRock : M.seaRock; for (const r of a.rocks || []) { c.beginPath(); c.arc(r.x, r.y, r.r, 0, TAU); c.fill(); }
    c.fillStyle = M.deadTree; for (const t of a.dead || []) c.fillRect(t.x - CFG.GRAVEYARD.deadR, t.y - CFG.GRAVEYARD.deadR, CFG.GRAVEYARD.deadR * 2, CFG.GRAVEYARD.deadR * 2); /* the Graveyard's dead trees, */
    c.fillStyle = M.grave; for (const q of a.stones || []) c.fillRect(q.x - CFG.GRAVEYARD.stoneR, q.y - CFG.GRAVEYARD.stoneR * 0.6, CFG.GRAVEYARD.stoneR * 2, CFG.GRAVEYARD.stoneR * 1.2); /* its headstones */
    c.fillStyle = M.sarc; for (const q of a.sarcs || []) { const L = CFG.CATACOMB.sarcR * 1.3, w = CFG.CATACOMB.sarcR * 0.65; c.fillRect(q.x - (q.turn ? w : L), q.y - (q.turn ? L : w), (q.turn ? w : L) * 2, (q.turn ? L : w) * 2); } /* the catacomb's sarcophagi */
    c.fillStyle = M.willow; for (const t of a.willows || []) c.fillRect(t.x - CFG.MARSH.willowR * 1.6, t.y - CFG.MARSH.willowR * 1.6, CFG.MARSH.willowR * 3.2, CFG.MARSH.willowR * 3.2); /* the Marsh's willows, */
    c.fillStyle = M.pine; for (const t of a.pines || []) c.fillRect(t.x - CFG.PASS.pineR * 1.5, t.y - CFG.PASS.pineR * 1.5, CFG.PASS.pineR * 3, CFG.PASS.pineR * 3); /* the Pass's pines (js/pass.js), */
    c.fillStyle = M.column; for (const q of a.pillars || []) c.fillRect(q.x - CFG.PALACE.pillarR, q.y - CFG.PALACE.pillarR, CFG.PALACE.pillarR * 2, CFG.PALACE.pillarR * 2); /* the throne hall's pillars (js/palace.js), */
    if (a.kind === 'army') this.drawField(c, a); /* the North Gate's wall, barricades and camp (js/army.js) */
    if (a.tower) { const R = CFG.PASS.towerR; c.fillStyle = M.tower; c.fillRect(a.tower.x - R, a.tower.y - R, R * 2, R * 2); } /* its watchtower */
    c.fillStyle = M.crypt; for (const q of a.pillars || []) c.fillRect(q.x - CFG.MARSH.pillarR, q.y - CFG.MARSH.pillarR, CFG.MARSH.pillarR * 2, CFG.MARSH.pillarR * 2); /* the drowned shrine's pillars */
    if (a.shrine && !a.shrine.open) { c.fillStyle = M.dig; c.beginPath(); c.arc(a.shrine.x, a.shrine.y, CFG.MAP.dot * 4, 0, TAU); c.fill(); } /* and its altar, while the blade is in it */
    if (a.crypt) { const R = CFG.GRAVEYARD.cryptR; c.fillStyle = M.crypt; c.fillRect(a.crypt.bx - R * 0.85, a.crypt.by - R, R * 1.7, R * 2); } /* and the catacomb's crypt */
    if (a.dig && !a.dig.open) { c.fillStyle = M.dig; c.beginPath(); c.arc(a.dig.x, a.dig.y, CFG.MAP.dot * 4, 0, TAU); c.fill(); } /* the old lakebed's buried chest, until dug up */
    this.drawSign(c, s, a.way); c.restore(); },
  /* the North Gate's field (js/army.js): the City's wall along its south edge and its towers, the barricades, the army's tents and standard */
  drawField(c, a) { const M = CFG.MAP, F = CFG.FIELD, C = CFG.CITY; c.fillStyle = M.cityWall; c.fillRect(a.x0, a.wallY - C.wall / 2, a.x1 - a.x0, C.wall); for (const t of a.towers) c.fillRect(t.x - C.tower / 2, t.y - C.tower / 2, C.tower, C.tower);
    c.fillStyle = M.stake; for (const b of a.barricades) c.fillRect(b.x - b.len / 2, b.y - F.stakeR, b.len, F.stakeR * 2);
    c.fillStyle = M.tent; for (const q of a.tents) c.fillRect(q.x - q.r, q.y - q.r, q.r * 2, q.r * 2); c.fillStyle = M.boss; c.beginPath(); c.arc(a.camp.x, a.camp.y - F.standR, F.standR, 0, TAU); c.fill(); },
  /* the City's stone: the wall round the square, its towers, the gates (a shut one in wood), the houses and the fountain */
  drawCity(c, s, a) { const M = CFG.MAP, C = CFG.CITY, W = CFG.WORLD, h = a.half; c.strokeStyle = M.cityWall; c.lineWidth = C.wall; c.strokeRect(a.cx - h, a.cy - h, h * 2, h * 2);
    c.fillStyle = M.cityWall; for (const t of a.towers) c.fillRect(t.x - C.tower / 2, t.y - C.tower / 2, C.tower, C.tower);
    for (const g of a.gates) { const w = g.nx ? C.wall + 4 : C.gateW, d = g.nx ? C.gateW : C.wall + 4; c.fillStyle = g.open ? M.street : M.gateShut; c.fillRect(g.x - w / 2, g.y - d / 2, w, d); }
    c.fillStyle = M.house; for (const q of a.houses) c.fillRect(q.x - W.houseW / 2, q.y - W.houseD / 2, W.houseW, W.houseD);
    const pl = a.palace; if (pl) { const P = CFG.PALACE; c.fillStyle = M.palace; c.fillRect(pl.bx - P.w / 2, pl.by - P.d / 2, P.w, P.d); c.fillRect(pl.bx - P.doorW / 2 - P.porch, pl.by, P.doorW + P.porch * 2, pl.y - pl.by); } /* the Palace and its gatehouse (js/palace.js) */
    c.fillStyle = M.fountain; c.beginPath(); c.arc(a.fountain.x, a.fountain.y, C.fountain, 0, TAU); c.fill(); },
  /* a signpost: a pink dot ringed in white */
  drawSign(c, s, o) { const M = CFG.MAP; c.beginPath(); c.arc(o.x, o.y, (o.radius || CFG.AREAS.way) * M.wellDot, 0, TAU); c.fillStyle = M.sign; c.fill(); c.lineWidth = M.ring / s; c.strokeStyle = M.caveEdge; c.stroke(); },

  /* the cave: the chambers as discs joined by passages, the shaft of daylight (the way out), the boss door shut or open */
  drawCave(c, s) { const M = CFG.MAP, C = CFG.CAVE;
    c.strokeStyle = M.floor; c.lineWidth = C.tunnel; c.lineCap = 'round'; for (const q of World.passages) { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); }
    c.fillStyle = M.floor; for (const r of World.rooms) { c.beginPath(); c.arc(r.x, r.y, r.r, 0, TAU); c.fill(); }
    const b = World.rooms[World.rooms.length - 1]; if (b) { c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.lineWidth = M.ring * 2 / s; c.strokeStyle = M.boss; c.stroke(); }
    const e = World.exit; if (e) { c.beginPath(); c.arc(e.x, e.y, C.out, 0, TAU); c.fillStyle = M.exit; c.fill(); }
    const dr = World.door; if (dr) { c.beginPath(); c.arc(dr.x, dr.y, C.doorR * M.doorDot, 0, TAU); c.fillStyle = dr.open ? M.floor : M.door; c.fill(); } },
};
