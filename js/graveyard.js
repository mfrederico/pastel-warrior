// The Graveyard, as engine: an area of its own (js/areas.js), reached by a signpost on the road out of Highcrest's east gate (so only once
// the gate is open: the gravedigger's quest opens it; the signpost turns a player away while it is shut). It lies beyond the City on the
// side away from the Seaside, its ground apart from the City's. Mossy grass, a gravel lane winding from the way in across to the catacomb's
// entrance (a stone crypt at its far end, its old iron grate rusted half open; E there goes down into the catacomb, js/catacomb.js), plots of headstones in rows (solid), dead trees
// (solid, bare: they drop no berries), patches of mist drifting over it all (drawn only, js/stage.js) and a dusky sky while the player is
// there, a cairn at its far (east) end for the cartographer, ghosts drifting alone, camps of ghouls and skeletons, and goblins and wolves.
// Its way back brings the player in through the east gate. The engine generates it and keeps its things; what a ghost, a ghoul, a
// skeleton or the catacomb does is in its piece (js/pieces/ghost.js, ghoul.js, skeleton.js, catacomb.js).
Object.assign(World, {
  GRAVEK: { moss: 0, lane: 1, plot: 2 }, // what each of the Graveyard's ground cells is

  genGraveyard() { const G = CFG.GRAVEYARD, A = CFG.AREAS, W = CFG.WORLD, C = CFG.CITY, K = this.GRAVEK, city = this.areas.find(x => x.kind === 'city'); if (!city) return;
    /* beyond the City on the side away from the Seaside (the City lies on the river's side of it), its ground apart from the City's by A.apart */
    const dir = this.river.side || 1, cx = dir > 0 ? city.gx1 + A.apart + G.pad + G.w / 2 : city.gx0 - A.apart - G.pad - G.w / 2, cy = city.cy;
    const a = { key: 'graveyard', kind: 'graveyard', name: G.name, music: G.music, mapTitle: G.mapTitle, wayLabel: 'To ' + C.name, cx, cy, w: G.w, h: G.h, cell: G.cell, bend: Rng.rand(0, TAU), stones: [], dead: [], plots: [], mist: [] };
    a.x0 = cx - G.w / 2; a.x1 = cx + G.w / 2; a.y0 = cy - G.h / 2; a.y1 = cy + G.h / 2; a.gx0 = a.x0 - G.pad; a.gx1 = a.x1 + G.pad; a.gy0 = a.y0 - G.pad; a.gy1 = a.y1 + G.pad; this.areas.push(a);
    /* the catacomb's entrance at the lane's east end, its doorway facing south (toward the camera, so its pillars and grate show) with the
       crypt behind it to the north, solid; bx, by is the crypt's middle */
    const xc = a.x1 - G.w * G.crypt, yc = this.laneY(a, xc), crypt = a.crypt = { x: xc, y: yc, face: Math.PI / 2, bx: xc, by: yc - G.cryptR }; this.solid(crypt.bx, crypt.by, G.cryptR, 'crypt'); this.emit('spawn', 'catacomb', {}, crypt);
    /* the signposts: the City's on the road out of its east gate, the Graveyard's at the west end of the lane; coming back brings the player in through the east gate */
    const g = city.gates.find(q => q.side === 'east');
    a.from = this.addWay(g.x + C.wall / 2 + C.ring * G.signOut, g.y, 'graveyard', 0); a.from.gate = g; a.back = { x: g.x - C.wall - A.arrive * 0.5, y: g.y }; a.outFace = Math.PI;
    const wx = a.x0 + A.way; a.way = this.addWay(wx, this.laneY(a, wx), 'city', Math.PI); a.way.leave = true; a.arrive = { x: wx + A.arrive, y: this.laneY(a, wx + A.arrive) }; a.inFace = 0;
    /* its far end: a cairn near its east edge, on the side of the lane away from the crypt's middle */
    const edge = G.border * W.treeGap + W.cell, fx = a.x1 - edge - W.cell * 2; this.addFar(a, fx, cy + (this.laneY(a, fx) > cy ? -1 : 1) * G.h * 0.32);
    /* dead trees frame its edges (but for the way in) */
    for (let row = 0; row < G.border; row++) { const e = row * W.treeGap + W.cell * 0.5;
      for (let x = a.x0; x <= a.x1; x += W.treeGap) for (const y of [a.y0 + e, a.y1 - e]) this.deadTree(a, x + Rng.rand(-W.cell, W.cell) * 0.4, y);
      for (let y = a.y0 + W.treeGap; y < a.y1; y += W.treeGap) for (const x of [a.x0 + e, a.x1 - e]) if (x > cx || Math.abs(y - a.way.y) > W.pathW * 2) this.deadTree(a, x, y + Rng.rand(-W.cell, W.cell) * 0.4); }
    /* plots of graves: rows of headstones (some rows with a gap where a stone fell), clear of the lane, the crypt and each other */
    const pw = G.plotCols * G.graveGap, ph = G.plotRows * G.graveGap;
    for (let k = 0; k < G.plots; k++) for (let t = 0; t < W.tries; t++) { const p = this.graveSpot(a, Math.max(pw, ph) * 0.5); if (!p) continue;
      if (Math.abs(p.y - this.laneY(a, p.x)) < G.pathW / 2 + ph / 2 + W.cell || a.plots.some(q => Math.abs(q.x - p.x) < pw + W.cell * 2 && Math.abs(q.y - p.y) < ph + W.cell * 2)) continue;
      a.plots.push({ x: p.x, y: p.y, w: pw, h: ph });
      for (let r = 0; r < G.plotRows; r++) for (let c = 0; c < G.plotCols; c++) { if (Rng.next() < 0.15) continue;
        const x = p.x + (c - (G.plotCols - 1) / 2) * G.graveGap + Rng.rand(-4, 4), y = p.y + (r - (G.plotRows - 1) / 2) * G.graveGap - G.graveGap * 0.2;
        a.stones.push({ x, y, kind: Rng.randi(0, 2), tilt: Rng.rand(-0.18, 0.18), look: Rng.next() }); this.solid(x, y, G.stoneR, 'headstone'); }
      break; }
    /* dead trees about it */
    for (let k = 0; k < G.deadTrees; k++) for (let t = 0; t < W.tries; t++) { const p = this.graveSpot(a, W.treeGap); if (!p || Math.abs(p.y - this.laneY(a, p.x)) < G.pathW) continue; this.deadTree(a, p.x, p.y); break; }
    /* the ground: the lane, the plots' bare earth, mossy grass round them */
    const c = G.cell, n = a.n = Math.ceil((a.gx1 - a.gx0) / c), m = a.m = Math.ceil((a.gy1 - a.gy0) / c), cells = a.cells = new Uint8Array(n * m);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = a.gx0 + (i + 0.5) * c, y = a.gy0 + (j + 0.5) * c;
      const lane = x > a.x0 && x < xc + c && Math.abs(y - this.laneY(a, x)) < G.pathW / 2, plot = a.plots.some(q => Math.abs(x - q.x) < q.w / 2 && Math.abs(y - q.y) < q.h / 2);
      cells[j * n + i] = lane ? K.lane : plot ? K.plot : K.moss; }
    /* the mist: patches drifting over it and past its edges (drawn only) */
    for (let k = 0; k < G.mist; k++) a.mist.push({ x: Rng.rand(a.x0 - G.pad * 0.5, a.x1 + G.pad * 0.5), y: Rng.rand(a.y0 - G.pad * 0.5, a.y1 + G.pad * 0.5), r: Rng.rand(G.mistR[0], G.mistR[1]), ph: Rng.rand(0, TAU) });
    /* its foes: ghosts drifting alone, camps of ghouls, skeletons, goblins and wolves, well away from the way in */
    for (let k = 0; k < G.ghosts; k++) for (let t = 0; t < W.tries; t++) { const p = this.graveSpot(a, CFG.CAMPS.gap * 0.5, true); if (!p) continue; this.spawnFoe('ghost', p.x, p.y, { x: p.x, y: p.y, area: a.key }); break; }
    for (const [key, list] of [['ghoul', G.ghouls], ['skeleton', G.skeletons], ['goblin', G.goblins], ['thornwolf', G.wolves]]) { const [camps, lo, hi] = list;
      for (let k = 0; k < camps; k++) for (let t = 0; t < W.tries; t++) { const p = this.graveSpot(a, CFG.CAMPS.gap * 0.5, true); if (!p) continue;
        const camp = { x: p.x, y: p.y, area: a.key }, nn = Rng.randi(lo, hi); for (let i = 0; i < nn; i++) { const q = Rng.rand(0, TAU), r = Rng.rand(0, CFG.CAMPS.spread) * 0.5; this.spawnFoe(key, p.x + Math.cos(q) * r, p.y + Math.sin(q) * r, camp); } break; } } },
  /* where the gravel lane runs across the Graveyard at x: it winds gently from the way in to the catacomb */
  laneY(a, x) { return a.cy + Math.sin((x - a.x0) / a.w * Math.PI * 1.5 + a.bend) * CFG.GRAVEYARD.pathBend; },
  /* a dead tree of the Graveyard at (x, y) (solid), unless the spot is too near another solid */
  deadTree(a, x, y) { const G = CFG.GRAVEYARD; if (this.near(x, y, CFG.WORLD.treeGap * 0.4)) return; a.dead.push({ x, y, h: Rng.rand(0.8, 1.25), a: Rng.rand(0, TAU), look: Rng.next() }); this.solid(x, y, G.deadR, 'deadtree'); },
  /* a free spot inside the Graveyard's frame of dead trees, away from the way in, its cairn, the catacomb and other solids (gap; far: a camp's,
     well away from the way in and gap from other foes, but only a tree's gap from the headstones and trees, which stand thick here) */
  graveSpot(a, gap, far) { const G = CFG.GRAVEYARD, W = CFG.WORLD, A = CFG.AREAS, m = G.border * W.treeGap + W.cell, x = Rng.rand(a.x0 + m, a.x1 - m), y = Rng.rand(a.y0 + m, a.y1 - m);
    if (Math.hypot(x - a.way.x, y - a.way.y) < (far ? A.clear : A.arrive + W.cell) || Math.hypot(x - a.far.x, y - a.far.y) < A.farR * 2 || Math.hypot(x - a.crypt.bx, y - a.crypt.by) < G.cryptR * 2.5) return null;
    if (gap && (this.near(x, y, far ? Math.min(gap, W.treeGap) : gap) || (far && this.foes.some(f => Math.hypot(f.obj.x - x, f.obj.y - y) < gap)))) return null; return { x, y }; },

  /* ---- the Studio's jumps ---- */
  /* ?at=graveyard: a sword in hand, the east gate open, just arrived in the Graveyard */
  toGraveyard() { const p = this.player; if (!p.gear.weapon) p.gear.weapon = this.makeItem('twig-sword'); this.openGate('east'); this.enterArea('graveyard'); },
  /* ?at=ghost, ?at=ghoul, ?at=skeleton: in the Graveyard, CFG.GRAVE_JUMP.stand from the nearest of that foe to the way in, facing it */
  toGraveFoe(key) { this.toGraveyard(); const a = this.areas.find(x => x.kind === 'graveyard'), f = this.nearest(this.foes.filter(t => t.key === key), a.arrive, Infinity); if (!f) return;
    const o = f.obj, d = CFG.GRAVE_JUMP.stand, q = Math.atan2(a.arrive.y - o.y, a.arrive.x - o.x); this.placePlayer(o.x + Math.cos(q) * d, o.y + Math.sin(q) * d, q + Math.PI); },
  /* ?at=catacomb: in the Graveyard, before the catacomb's doorway (south of it), facing it */
  toCatacomb() { this.toGraveyard(); const o = this.areas.find(x => x.kind === 'graveyard').crypt; this.placePlayer(o.x, o.y + CFG.GRAVE_JUMP.crypt, -Math.PI / 2); },
});
