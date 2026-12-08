// The minimap: a flat, round map in the HUD beside the hearts, gold and BAG button. In the forest it shows the ground around the
// player (grass, the river and bridge, the town square and its houses, the paths, the trees as dots, the cave mouth); in the cave it
// shows the cave's chambers, passages, the way out and the boss door. It turns with the camera, so up on the map is up on the screen.
// Drawing only, no rules: it reads the generated world (World.cells, World.trees, World.rooms...) and CFG.MAP.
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

  draw(c, k) { const p = World.player; if (!p || !World.cells) return; const M = CFG.MAP, C = CFG.STAGE.cam, o = this.rect(k), cave = World.inCave();
    if (!cave && this.baseKey !== World.seed + ':' + World.n) this.build();
    const yaw = C.yaw * Math.PI / 180, turn = -Math.PI / 2 - Math.atan2(-Math.cos(yaw), -Math.sin(yaw)); /* the world's screen-up direction (Stage.dir) points up on the map */
    const s = o.r * 2 / M.span; /* canvas units per world unit */
    c.save(); c.beginPath(); c.arc(o.x, o.y, o.r, 0, TAU); c.fillStyle = cave ? M.rock : M.edge; c.fill(); c.clip();
    c.translate(o.x, o.y); c.rotate(turn); c.scale(s, s); c.translate(-p.x, -p.y);
    if (cave) this.drawCave(c, s); else this.drawForest(c, s);
    if (World.fog) this.drawFog(c, cave ? 'cave' : 'forest', cave ? M.caveFog : M.fog);
    /* the player: a dot with a tick the way they face */
    const d = M.dot / s; c.strokeStyle = M.player; c.lineWidth = M.tick / s; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y);
    c.lineTo(p.x + Math.cos(p.face) * d * M.tickLen, p.y + Math.sin(p.face) * d * M.tickLen); c.stroke();
    c.beginPath(); c.arc(p.x, p.y, d, 0, TAU); c.fillStyle = M.player; c.fill(); c.lineWidth = M.ring / s; c.strokeStyle = M.playerEdge; c.stroke();
    c.restore();
    c.beginPath(); c.arc(o.x, o.y, o.r, 0, TAU); c.lineWidth = M.border * k; c.strokeStyle = M.frame; c.stroke(); },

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
