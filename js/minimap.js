// The minimap: a flat, round map in the HUD beside the hit point bar, gold and BAG button. In the forest it shows the ground around the
// player (grass, the river and bridge, the town square and its houses, the paths, the trees as dots, the cave mouth); in the cave it
// shows the cave's chambers, passages, the way out and the boss door. It turns with the camera, so up on the map is up on the screen.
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
    c.save(); c.beginPath(); c.arc(o.x, o.y, o.r, 0, TAU); c.fillStyle = cave ? M.rock : M.edge; c.fill(); c.clip();
    this.paint(c, o.x, o.y, o.r * 2 / M.span, p.x, p.y, 1); c.restore();
    c.beginPath(); c.arc(o.x, o.y, o.r, 0, TAU); c.lineWidth = M.border * k; c.strokeStyle = M.frame; c.stroke(); },
  /* the area the player is in (the forest or the cave), turned like the screen, with the world point (fx, fy) at the canvas point (cx, cy),
     s canvas units per world unit: its layers, its fog and the player's dot (dot: how much bigger than the minimap's). The caller clips */
  paint(c, cx, cy, s, fx, fy, dot) { const p = World.player, M = CFG.MAP, cave = World.inCave();
    if (!cave && this.baseKey !== World.seed + ':' + World.n) this.build();
    c.save(); c.translate(cx, cy); c.rotate(this.turn()); c.scale(s, s); c.translate(-fx, -fy);
    if (cave) this.drawCave(c, s); else this.drawForest(c, s);
    if (World.fog) this.drawFog(c, cave ? 'cave' : 'forest', cave ? M.caveFog : M.fog);
    /* the player: a dot with a tick the way they face */
    const d = M.dot * dot / s; c.strokeStyle = M.player; c.lineWidth = M.tick * dot / s; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y);
    c.lineTo(p.x + Math.cos(p.face) * d * M.tickLen, p.y + Math.sin(p.face) * d * M.tickLen); c.stroke();
    c.beginPath(); c.arc(p.x, p.y, d, 0, TAU); c.fillStyle = M.player; c.fill(); c.lineWidth = M.ring * dot / s; c.strokeStyle = M.playerEdge; c.stroke();
    c.restore(); },
  /* a world point where paint(c, cx, cy, s, fx, fy) put it on the canvas (for the big map's labels, drawn upright) */
  at(x, y, cx, cy, s, fx, fy) { const a = this.turn(), dx = (x - fx) * s, dy = (y - fy) * s; return { x: cx + dx * Math.cos(a) - dy * Math.sin(a), y: cy + dx * Math.sin(a) + dy * Math.cos(a) }; },
  /* the area's extent in world units ({ x0, y0, x1, y1 }): the whole forest, or the cave's chambers and their walls */
  bounds() { if (!World.inCave()) { const h = CFG.WORLD.size / 2; return { x0: -h, y0: -h, x1: h, y1: h }; } const g = World.fog.cave; return { x0: g.x0, y0: g.y0, x1: g.x0 + g.w * CFG.FOG.cell, y1: g.y0 + g.h * CFG.FOG.cell }; },

  /* the big map: the whole area the player is in, as large as the screen allows, with its places marked where they have been seen:
     in the forest Puddlebrook, the bridge, the cave mouth and each quest giver (a "!" with a quest to give, a "?" ready to hand in,
     a dot while it is under way, pale once done); in the cave the way out and the boss's chamber. Returns nothing; the scene draws the words round it */
  drawBig(c, R) { const p = World.player; if (!p || !World.cells) return; const M = CFG.MAP, B = CFG.BIGMAP, Q = CFG.QUEST, b = this.bounds(), cave = World.inCave();
    const fx = (b.x0 + b.x1) / 2, fy = (b.y0 + b.y1) / 2, a = this.turn(), w = b.x1 - b.x0, h = b.y1 - b.y0;
    const ew = Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a)), eh = Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a)); /* the area's extent once turned */
    const s = Math.min(R.w / ew, R.h / eh), cx = R.x + R.w / 2, cy = R.y + R.h / 2;
    c.save(); Draw.roundRect(R.x, R.y, R.w, R.h, B.round, cave ? M.rock : M.edge); c.clip(); /* the rounded panel's path is the clip */
    this.paint(c, cx, cy, s, fx, fy, B.dot); c.restore();
    Draw.roundRect(R.x, R.y, R.w, R.h, B.round, null, M.frame, B.frame);
    const pt = (x, y) => this.at(x, y, cx, cy, s, fx, fy), label = (text, x, y, col, up) => { if (!World.seen(x, y)) return; const q = pt(x, y); Draw.text(text, q.x, q.y - (up || 0), B.label, col || B.place, 'center'); };
    /* a quest giver's marker: a little flag on a stem above where they stand, so the town and the player stay visible under it */
    const pin = (x, y, fill, mark) => { const q = pt(x, y), top = q.y - B.stem; Draw.ctx.strokeStyle = '#ffffff'; Draw.ctx.lineWidth = 2; Draw.ctx.beginPath(); Draw.ctx.moveTo(q.x, q.y); Draw.ctx.lineTo(q.x, top); Draw.ctx.stroke();
      Draw.circle(q.x, top, B.pin, fill, '#ffffff', 2); if (mark) Draw.text(mark, q.x, top + B.pin * 0.45, B.pin * 1.3, '#ffffff', 'center'); };
    if (cave) { const e = World.exit, r = World.rooms[World.rooms.length - 1]; if (e) label('Way out', e.x, e.y, B.caveLabel, B.pin * 1.5); if (r) label('The boss', r.x, r.y, M.boss); return; }
    label('Puddlebrook', 0, 0, B.town, -(CFG.WORLD.townR * s + B.label)); /* under the town: the givers' flags stand above it */
    if (World.bridge) label('Bridge', World.bridge.x, World.bridge.y, B.place, B.pin * 1.5);
    if (World.cave) label('Cave', World.cave.x, World.cave.y, B.place, CFG.WORLD.caveR * s + B.pin);
    for (const t of World.town) { const st = World.questStage(t.obj); if (st === 'none') continue;
      if (st === 'offer') pin(t.obj.x, t.obj.y, Q.offer, '!'); else if (st === 'ready') pin(t.obj.x, t.obj.y, Q.ready, '?'); else pin(t.obj.x, t.obj.y, st === 'active' ? B.active : B.done, st === 'done' ? '✓' : ''); }
    /* the player again on top of the markers, ringed so the eye finds it */
    const me = pt(p.x, p.y); Draw.circle(me.x, me.y, M.dot * B.dot * 1.8, null, M.player, 2); },
  /* the fog: unseen cells as a soft pastel cover (the small picture drawn smoothed up, so its edges blur) */
  drawFog(c, key, col) { const g = World.fog[key]; let f = this.fogs[key]; if (!f || f.grid !== g) { f = { grid: g, rev: -1, cv: document.createElement('canvas') }; f.cv.width = g.w; f.cv.height = g.h; this.fogs[key] = f; }
    if (f.rev !== g.rev) { const x = f.cv.getContext('2d'); x.clearRect(0, 0, g.w, g.h); x.fillStyle = col;
      for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) if (!g.cells[j * g.w + i]) x.fillRect(i, j, 1, 1); f.rev = g.rev; }
    const k = CFG.FOG.cell; c.imageSmoothingEnabled = true; c.drawImage(f.cv, g.x0, g.y0, g.w * k, g.h * k); },
  /* the forest: the picture of the ground, the well, the cave mouth as a dark arch */
  drawForest(c, s) { const W = CFG.WORLD, M = CFG.MAP, h = W.size / 2;
    c.imageSmoothingEnabled = false; c.drawImage(this.base, -h, -h, W.size, W.size); c.imageSmoothingEnabled = true;
    c.fillStyle = M.well; c.beginPath(); c.arc(World.well.x, World.well.y, W.wellR * M.wellDot, 0, TAU); c.fill();
    const v = World.cave; c.beginPath(); c.arc(v.x, v.y, W.caveR, 0, TAU); c.fillStyle = M.caveMouth; c.fill(); c.lineWidth = M.ring / s; c.strokeStyle = M.caveEdge; c.stroke(); },

  /* the cave: the chambers as discs joined by passages, the shaft of daylight (the way out), the boss door shut or open */
  drawCave(c, s) { const M = CFG.MAP, C = CFG.CAVE;
    c.strokeStyle = M.floor; c.lineWidth = C.tunnel; c.lineCap = 'round'; for (const q of World.passages) { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); }
    c.fillStyle = M.floor; for (const r of World.rooms) { c.beginPath(); c.arc(r.x, r.y, r.r, 0, TAU); c.fill(); }
    const b = World.rooms[World.rooms.length - 1]; if (b) { c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.lineWidth = M.ring * 2 / s; c.strokeStyle = M.boss; c.stroke(); }
    const e = World.exit; if (e) { c.beginPath(); c.arc(e.x, e.y, C.out, 0, TAU); c.fillStyle = M.exit; c.fill(); }
    const dr = World.door; if (dr) { c.beginPath(); c.arc(dr.x, dr.y, C.doorR * M.doorDot, 0, TAU); c.fillStyle = dr.open ? M.floor : M.door; c.fill(); } },
};
