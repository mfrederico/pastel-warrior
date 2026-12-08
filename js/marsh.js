// The Sunken Marsh, as engine: an area of its own (js/areas.js), reached by a signpost where the road out of Highcrest's north gate forks
// north-west (so only once that gate is open: the cartographer's or the herbalist's quest opens it; the signpost turns a player away while
// it is shut). It lies west of the Desert, level with it, its ground apart from the Desert's. Soft green peat and moss, pools of murky bog
// water that slow whoever wades in them, reeds along their edges, lily pads and the marsh lilies the herbalist wants, willows framing it and
// standing about (solid), drifting mist under a green haze, a cairn at its far (west) end for the cartographer, camps of bog frogs and
// will-o'-wisps drifting alone. Toward its west end, in a round pool of its own, the drowned shrine: a flagstone platform half under the
// bog, ringed by broken pillars, an altar in its middle where the Oldguard Blade stands (E takes it; it stays taken). Its way back brings
// the player in through the north gate. The engine generates it and keeps its things; what a frog, a wisp, the shrine, the blade or the
// scabbard does is in its piece (js/pieces/bog-frog.js, will-o-wisp.js, drowned-shrine.js, oldguard-blade.js, odd-scabbard.js).
Object.assign(World, {
  MARSHK: { peat: 0, moss: 1, bog: 2, stone: 3 }, // what each of the Marsh's ground cells is: peat, a mossier patch, bog water (slows), the shrine's flagstones

  genMarsh() { const M = CFG.MARSH, A = CFG.AREAS, W = CFG.WORLD, C = CFG.CITY, K = this.MARSHK, city = this.areas.find(x => x.kind === 'city'), desert = this.areas.find(x => x.kind === 'desert'); if (!city || !desert) return;
    /* west of the Desert, level with it, its ground apart from the Desert's by A.apart */
    const cx = desert.gx0 - A.apart - M.pad - M.w / 2, cy = desert.cy;
    const a = { key: 'marsh', kind: 'marsh', name: M.name, music: M.music, mapTitle: M.mapTitle, wayLabel: 'To ' + C.name, cx, cy, w: M.w, h: M.h, cell: M.cell, pools: [], reeds: [], pads: [], willows: [], pillars: [], mist: [] };
    a.x0 = cx - M.w / 2; a.x1 = cx + M.w / 2; a.y0 = cy - M.h / 2; a.y1 = cy + M.h / 2; a.gx0 = a.x0 - M.pad; a.gx1 = a.x1 + M.pad; a.gy0 = a.y0 - M.pad; a.gy1 = a.y1 + M.pad; this.areas.push(a);
    /* the signposts: the City's where the road out of its north gate forks north-west, the Marsh's at its east edge; coming back brings the player in through the north gate */
    const g = city.gates.find(q => q.side === 'north');
    a.from = this.addWay(g.x - C.ring * M.signSide, g.y - C.wall / 2 - C.ring * M.signOut, 'marsh', -Math.PI * 0.75); a.from.gate = g; a.back = { x: g.x, y: g.y + C.wall + A.arrive * 0.5 }; a.outFace = Math.PI / 2;
    a.way = this.addWay(a.x1 - A.way, cy, 'city', 0); a.way.leave = true; a.arrive = { x: a.x1 - A.way - A.arrive, y: cy }; a.inFace = Math.PI;
    /* its far end: a cairn near its west edge */
    const edge = M.border * W.treeGap + W.cell; this.addFar(a, a.x0 + edge + W.cell * 2, cy + Rng.rand(-0.3, 0.3) * M.h);
    /* the drowned shrine toward the west, in its own round pool: its altar in the middle (solid, the piece's spot), broken pillars round its platform (solid) */
    const sx = cx - M.w * M.shrine, sy = cy + Rng.rand(-0.15, 0.15) * M.h, sh = a.shrine = { x: sx, y: sy, id: 'shrine', open: this.unearthed.includes('shrine') };
    this.solid(sx, sy, M.altarR, 'altar'); this.emit('spawn', 'drowned-shrine', {}, sh);
    for (let k = 0; k < M.pillars; k++) { const q = k * TAU / M.pillars + Math.PI / M.pillars, x = sx + Math.cos(q) * M.shrineR * 0.86, y = sy + Math.sin(q) * M.shrineR * 0.86;
      if (Math.sin(q) > 0.6) continue; /* the south side open: the way onto the platform, and its altar seen */ a.pillars.push({ x, y, h: Rng.rand(0.35, 1), tilt: Rng.rand(-0.2, 0.2) }); this.solid(x, y, M.pillarR, 'pillar'); }
    /* pools of bog water, clear of the way in and the cairn */
    for (let k = 0; k < M.pools; k++) for (let t = 0; t < W.tries; t++) { const r = Rng.rand(M.poolR[0], M.poolR[1]), x = Rng.rand(a.x0 + edge, a.x1 - edge), y = Rng.rand(a.y0 + edge, a.y1 - edge);
      if (Math.hypot(x - a.way.x, y - a.way.y) < A.arrive + r + W.cell || Math.hypot(x - a.far.x, y - a.far.y) < A.farR * 2 + r) continue; a.pools.push({ x, y, r, ph: Rng.rand(0, TAU) }); break; }
    /* the ground: the shrine's flagstones, its pool and the other pools' bog water, mossy patches in the peat */
    const c = M.cell, n = a.n = Math.ceil((a.gx1 - a.gx0) / c), m = a.m = Math.ceil((a.gy1 - a.gy0) / c), cells = a.cells = new Uint8Array(n * m);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = a.gx0 + (i + 0.5) * c, y = a.gy0 + (j + 0.5) * c, ds = Math.hypot(x - sx, y - sy);
      cells[j * n + i] = ds < M.shrineR ? K.stone : ds < M.shrinePool || a.pools.some(q => this.inPool(q, x, y) < 1) ? K.bog : (Math.sin(x * 0.011) + Math.cos(y * 0.013 + x * 0.004)) > 1.1 ? K.moss : K.peat; }
    /* willows frame its edges (but for the way in) and stand about on the peat */
    for (let row = 0; row < M.border; row++) { const e = row * W.treeGap + W.cell * 0.5;
      for (let x = a.x0; x <= a.x1; x += W.treeGap) for (const y of [a.y0 + e, a.y1 - e]) this.willow(a, x + Rng.rand(-W.cell, W.cell) * 0.4, y);
      for (let y = a.y0 + W.treeGap; y < a.y1; y += W.treeGap) for (const x of [a.x0 + e, a.x1 - e]) if (x < cx || Math.abs(y - a.way.y) > W.pathW * 2) this.willow(a, x, y + Rng.rand(-W.cell, W.cell) * 0.4); }
    for (let k = 0; k < M.willows; k++) for (let t = 0; t < W.tries; t++) { const p = this.marshSpot(a, W.treeGap); if (!p || this.inBog(p.x, p.y)) continue; this.willow(a, p.x, p.y); break; }
    /* reeds along the pools' edges, lily pads on their water, and the marsh lilies (one taken in a saved run stays taken) */
    const pools = a.pools.concat([{ x: sx, y: sy, r: M.shrinePool }]);
    for (let k = 0; k < M.reeds; k++) { const q = Rng.pick(pools), t = Rng.rand(0, TAU), r = q.r * Rng.rand(0.86, 1.08), x = q.x + Math.cos(t) * r, y = q.y + Math.sin(t) * r;
      if (Math.hypot(x - a.way.x, y - a.way.y) < A.arrive || Math.hypot(x - sx, y - sy) < M.shrineR + W.cell) continue; a.reeds.push({ x, y, h: Rng.rand(0.7, 1.3), look: Rng.next() }); }
    for (const q of a.pools) for (let k = 0; k < 3; k++) { const t = Rng.rand(0, TAU), r = q.r * Rng.rand(0.2, 0.7); a.pads.push({ x: q.x + Math.cos(t) * r, y: q.y + Math.sin(t) * r, r: Rng.rand(9, 16), a: Rng.rand(0, TAU) }); }
    for (let k = 0; k < M.lilies && a.pools.length; k++) { const q = a.pools[k % a.pools.length], t = Rng.rand(0, TAU), r = q.r * Rng.rand(0.25, 0.6), id = 'marsh:' + k;
      const o = this.makeItem('marsh-lily'); Object.assign(o, { x: q.x + Math.cos(t) * r, y: q.y + Math.sin(t) * r, z: 0, vz: 0, hop: 0, gx: 0, gy: 0, spin: Rng.rand(0, TAU), met: false, loot: id });
      if (!this.taken.includes(id)) this.items.push({ key: o.key, obj: o }); }
    /* the mist: patches drifting over it and past its edges (drawn only) */
    for (let k = 0; k < M.mist; k++) a.mist.push({ x: Rng.rand(a.x0 - M.pad * 0.5, a.x1 + M.pad * 0.5), y: Rng.rand(a.y0 - M.pad * 0.5, a.y1 + M.pad * 0.5), r: Rng.rand(M.mistR[0], M.mistR[1]), ph: Rng.rand(0, TAU) });
    /* its foes: camps of bog frogs (by a pool when one is near), will-o'-wisps drifting alone, well away from the way in */
    const [camps, lo, hi] = M.frogs; for (let k = 0; k < camps; k++) for (let t = 0; t < W.tries; t++) { const p = this.marshSpot(a, CFG.CAMPS.gap * 0.5, true); if (!p) continue;
      const camp = { x: p.x, y: p.y, area: a.key }, nn = Rng.randi(lo, hi); for (let i = 0; i < nn; i++) { const q = Rng.rand(0, TAU), r = Rng.rand(0, CFG.CAMPS.spread) * 0.5; this.spawnFoe('bog-frog', p.x + Math.cos(q) * r, p.y + Math.sin(q) * r, camp); } break; }
    for (let k = 0; k < M.wisps; k++) for (let t = 0; t < W.tries; t++) { const p = this.marshSpot(a, CFG.CAMPS.gap * 0.5, true); if (!p) continue; this.spawnFoe('will-o-wisp', p.x, p.y, { x: p.x, y: p.y, area: a.key }); break; } },
  /* how far (x, y) lies from a pool's middle, a share of its size (its edge wobbles a little): under 1 is in it */
  inPool(q, x, y) { const t = Math.atan2(y - q.y, x - q.x); return Math.hypot(x - q.x, y - q.y) / (q.r * (1 + 0.12 * Math.sin(t * 3 + q.ph))); },
  /* a willow of the Marsh at (x, y) (solid), unless the spot is too near another solid */
  willow(a, x, y) { const M = CFG.MARSH; if (this.near(x, y, CFG.WORLD.treeGap * 0.4)) return; a.willows.push({ x, y, h: Rng.rand(0.85, 1.2), look: Rng.next() }); this.solid(x, y, M.willowR, 'willow'); },
  /* a free spot inside the Marsh's frame of willows, away from the way in (far: well away, for a camp), its cairn, the shrine and other solids (gap) */
  marshSpot(a, gap, far) { const M = CFG.MARSH, W = CFG.WORLD, A = CFG.AREAS, m = M.border * W.treeGap + W.cell, x = Rng.rand(a.x0 + m, a.x1 - m), y = Rng.rand(a.y0 + m, a.y1 - m);
    if (Math.hypot(x - a.way.x, y - a.way.y) < (far ? A.clear : A.arrive + W.cell) || Math.hypot(x - a.far.x, y - a.far.y) < A.farR * 2 || Math.hypot(x - a.shrine.x, y - a.shrine.y) < M.shrinePool) return null;
    if (gap && (this.near(x, y, gap) || (far && this.foes.some(f => Math.hypot(f.obj.x - x, f.obj.y - y) < gap)))) return null; return { x, y }; },
  /* the Marsh's ground cell at (x, y), or -1 outside it */
  marshCell(x, y) { const a = this.areaAt(x, y); if (!a || a.kind !== 'marsh') return -1; const i = Math.floor((x - a.gx0) / a.cell), j = Math.floor((y - a.gy0) / a.cell);
    return i < 0 || j < 0 || i >= a.n || j >= a.m ? -1 : a.cells[j * a.n + i]; },
  /* is (x, y) in the Marsh's bog water (it slows a wader: World.speedNow) */
  inBog(x, y) { return this.marshCell(x, y) === this.MARSHK.bog; },

  /* ---- the Studio's jumps ---- */
  /* ?at=marsh: a sword in hand, the north gate open, just arrived in the Marsh */
  toMarsh() { const p = this.player; if (!p.gear.weapon) p.gear.weapon = this.makeItem('twig-sword'); this.openGate('north'); this.enterArea('marsh'); },
  /* ?at=frog, ?at=wisp: in the Marsh, CFG.MARSH_JUMP.stand from the nearest of that foe to the way in, facing it */
  toMarshFoe(key) { this.toMarsh(); const a = this.areas.find(x => x.kind === 'marsh'), f = this.nearest(this.foes.filter(t => t.key === key), a.arrive, Infinity); if (!f) return;
    const o = f.obj, d = CFG.MARSH_JUMP.stand, q = Math.atan2(a.arrive.y - o.y, a.arrive.x - o.x); this.placePlayer(o.x + Math.cos(q) * d, o.y + Math.sin(q) * d, q + Math.PI); },
  /* ?at=shrine: in the Marsh, on the drowned shrine's platform south-west of its altar, facing it (beside it as the camera sees it, not before it) */
  toShrine() { this.toMarsh(); const o = this.areas.find(x => x.kind === 'marsh').shrine, d = CFG.MARSH_JUMP.shrine * Math.SQRT1_2; this.placePlayer(o.x - d, o.y + d, -Math.PI / 4); },
  /* ?at=sheathe: as ?at=shrine with the odd scabbard in the bag, the blade just taken from the altar (it lies at the player's feet) */
  toSheathe() { if (!this.owns('odd-scabbard')) this.giveItem('odd-scabbard'); this.toShrine(); const o = this.areas.find(x => x.kind === 'marsh').shrine; this.use({ key: 'drowned-shrine', obj: o }); },

  /* ---- the autopilot: from the City's square, once a run with the north gate open, out to the Marsh's signpost ---- */
  /* in the Marsh while the shrine still holds its blade: walk onto its platform, E at the altar once beside it; false when it is taken */
  botShrine(a) { const o = a.shrine, p = this.player; if (!o || o.open) return false; p.useOn = null;
    if (Math.hypot(o.x - p.x, o.y - p.y) > CFG.WALK.use) { p.target = { x: o.x, y: o.y + CFG.MARSH_JUMP.shrine * 0.5 }; return true; }
    p.target = null; if (this.botUse <= 0) { this.botUse = CFG.BOT.useEvery; this.use({ key: 'drowned-shrine', obj: o }); } return true; },
});
