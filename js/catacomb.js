// The catacomb, as engine: an area of its own (js/areas.js) under the Graveyard, down the steps of its crypt (the catacomb piece: E at its
// doorway takes the player down). Like the cave it is a chain of chambers joined by passages, walled in stone: the entrance hall with the
// stair back up, a few burial halls with sarcophagi, candles, piles of bones and their skeletons and ghouls, and at the end the King's hall
// with its bone throne and the Skeleton King. It lies on the plane beyond the Graveyard, its ground apart from the Graveyard's, dark beyond
// its walls. The engine generates it, walks the player down and up, and plays the autopilot there; what the stair, the King, his bones,
// his ring and the sealed scroll do is in their pieces (js/pieces/catacomb-stair.js, skeleton-king.js, bone.js, ring-of-the-dead-king.js,
// sealed-scroll.js).
Object.assign(World, {
  CATAK: { none: 0, floor: 1, wall: 2, deep: 3 }, // what each of the catacomb's blocks is: dark, floor, the stone wall next to the floor (solid), the stone behind it (shown only)

  genCatacomb() { const K = CFG.CATACOMB, A = CFG.AREAS, T = this.CATAK, gy = this.areas.find(x => x.kind === 'graveyard'); if (!gy || !gy.crypt) return;
    /* the chain of chambers, first about (0, 0): the entrance, the halls, the King's hall; it runs away from the Graveyard */
    const dir = this.river.side || 1, a0 = dir > 0 ? 0 : Math.PI, rr = () => Rng.rand(K.roomR[0], K.roomR[1]), rooms = [{ x: 0, y: 0, r: rr(), kind: 'entry' }], passages = [];
    const add = (r, kind, turn, gap) => { const l = rooms[rooms.length - 1], q = a0 + Rng.rand(-turn, turn), d = l.r + r + gap, o = { x: l.x + Math.cos(q) * d, y: l.y + Math.sin(q) * d, r, kind };
      passages.push([l.x, l.y, o.x, o.y]); rooms.push(o); return o; };
    for (let k = 0; k < K.rooms; k++) add(rr(), 'room', K.wander, Rng.rand(K.step[0], K.step[1]));
    add(K.kingR, 'king', K.wander * 0.5, K.kingGap);
    /* moved beyond the Graveyard, its ground (walls and dark past them) A.apart from the Graveyard's, level with the Graveyard's middle */
    const c = K.cell, wpad = (K.wall + 1) * c; let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const r of rooms) { x0 = Math.min(x0, r.x - r.r); y0 = Math.min(y0, r.y - r.r); x1 = Math.max(x1, r.x + r.r); y1 = Math.max(y1, r.y + r.r); }
    const dx = dir > 0 ? gy.gx1 + A.apart + K.pad + wpad - x0 : gy.gx0 - A.apart - K.pad - wpad - x1, dy = gy.cy;
    for (const r of rooms) { r.x += dx; r.y += dy; } for (const s of passages) { s[0] += dx; s[1] += dy; s[2] += dx; s[3] += dy; }
    const a = this.cata = { key: 'catacomb', kind: 'catacomb', dark: true, name: K.name, music: K.music, mapTitle: K.mapTitle, wayLabel: 'Stair up', cell: c, rooms, passages, sarcs: [], candles: [], bones: [], dir: a0 };
    a.x0 = x0 + dx - wpad; a.x1 = x1 + dx + wpad; a.y0 = y0 + dy - wpad; a.y1 = y1 + dy + wpad; a.gx0 = a.x0 - K.pad; a.gx1 = a.x1 + K.pad; a.gy0 = a.y0 - K.pad; a.gy1 = a.y1 + K.pad; this.areas.push(a);
    /* its blocks: floor in a chamber or a passage; ring after ring of stone round the floor, the first solid */
    const n = a.n = Math.ceil((a.gx1 - a.gx0) / c), m = a.m = Math.ceil((a.gy1 - a.gy0) / c), cells = a.cells = new Uint8Array(n * m), at = (i, j) => ({ x: a.gx0 + (i + 0.5) * c, y: a.gy0 + (j + 0.5) * c });
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = at(i, j);
      if (rooms.some(r => Math.hypot(p.x - r.x, p.y - r.y) < r.r) || passages.some(s => this.segDist(p.x, p.y, s) < K.tunnel / 2)) cells[j * n + i] = T.floor; }
    for (let ring = 1; ring <= K.wall; ring++) { const mark = [], want = ring === 1 ? (v => v === T.floor) : (v => v >= T.wall);
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { if (cells[j * n + i]) continue; let by = false;
        for (let dj = -1; dj <= 1 && !by; dj++) for (let di = -1; di <= 1; di++) { const u = i + di, v = j + dj; if (u >= 0 && v >= 0 && u < n && v < m && want(cells[v * n + u])) { by = true; break; } }
        if (by) mark.push(j * n + i); }
      for (const k of mark) { cells[k] = ring === 1 ? T.wall : T.deep; if (ring === 1) { const p = at(k % n, Math.floor(k / n)); this.solid(p.x, p.y, c * 0.72, 'wall'); } } }
    /* the stair up at the back of the entrance hall; the player arrives a little in from it, facing the halls; coming up, they stand before the crypt's doorway */
    const e = rooms[0], st = a.stair = a.way = { x: e.x - Math.cos(a0) * e.r * K.stairBack, y: e.y, to: gy.key, leave: true, met: false, face: a0 }; this.emit('spawn', 'catacomb-stair', {}, st);
    a.arrive = { x: e.x, y: e.y }; a.inFace = a0; a.back = { x: gy.crypt.x, y: gy.crypt.y + K.out }; a.outFace = Math.PI / 2; gy.crypt.to = a.key; /* the crypt's doorway leads here (TakeWay) */
    /* the burial halls: sarcophagi (solid, either side of the walk through the hall), candles round the walls, piles of bones, and their dead */
    for (const r of rooms) { const hall = r.kind !== 'entry';
      for (let k = 0; k < K.candles; k++) { const q = k * TAU / K.candles + Rng.rand(-0.2, 0.2); a.candles.push({ x: r.x + Math.cos(q) * r.r * 0.86, y: r.y + Math.sin(q) * r.r * 0.86, h: Rng.rand(0.7, 1.3) }); }
      if (!hall) continue;
      for (let k = 0; k < K.bones; k++) { const q = Rng.rand(0, TAU), d = Rng.rand(0.2, 0.75) * r.r; a.bones.push({ x: r.x + Math.cos(q) * d, y: r.y + Math.sin(q) * d, a: Rng.rand(0, TAU), look: Rng.next() }); }
      if (r.kind === 'king') continue;
      const ns = Rng.randi(K.sarcs[0], K.sarcs[1]); for (let k = 0; k < ns; k++) for (let t = 0; t < CFG.WORLD.tries; t++) { const q = Rng.rand(0, TAU), d = Rng.rand(0.3, 0.6) * r.r, x = r.x + Math.cos(q) * d, y = r.y + Math.sin(q) * d;
        if (this.near(x, y, K.sarcR * 3) || passages.some(s => this.segDist(x, y, s) < K.tunnel / 2 + K.sarcR * 1.5)) continue; /* clear of the walk down the hall, centre to centre */ a.sarcs.push({ x, y, turn: Rng.next() < 0.5 }); this.solid(x, y, K.sarcR, 'sarcophagus'); break; }
      for (const [key, [lo, hi]] of [['skeleton', K.skeletons], ['ghoul', K.ghouls]]) { const nn = Rng.randi(lo, hi); for (let i = 0; i < nn; i++) { const q = Rng.rand(0, TAU), d = Rng.rand(0.2, 0.6) * r.r;
        this.spawnFoe(key, r.x + Math.cos(q) * d, r.y + Math.sin(q) * d, { x: r.x, y: r.y, area: a.key }); } } }
    /* the King's hall: his bone throne at its back (solid), and the King before it, unless slain in this saved run */
    const kh = a.king = rooms[rooms.length - 1]; a.throne = { x: kh.x + Math.cos(a0) * kh.r * K.throneBack, y: kh.y, face: a0 + Math.PI }; this.solid(a.throne.x, a.throne.y, K.sarcR * 1.6, 'throne');
    if (!this.slain.includes('skeleton-king')) this.spawnFoe('skeleton-king', kh.x, kh.y, { x: kh.x, y: kh.y, area: a.key }); },

  /* ---- where the player is ---- */
  inCatacomb() { const a = this.area(); return !!a && a.kind === 'catacomb'; },
  /* the King's hall, the King still in it (the boss music) */
  inKingHall() { const a = this.cata, p = this.player; return !!a && this.inCatacomb() && Math.hypot(p.x - a.king.x, p.y - a.king.y) < a.king.r && this.foes.some(f => f.key === 'skeleton-king'); },
  /* each step: walking into the stair up (heard once each time it is met); its piece takes the player up (TakeWay) */
  watchCatacomb() { const a = this.cata, p = this.player; if (!a || !p) return; const o = a.stair, on = U.hit(p.x, p.y, p.radius, o.x, o.y, o.radius || CFG.AREAS.way);
    if (on && !o.met) this.emit('touch', 'catacomb-stair', { by: 'player' }, o); o.met = on; },
  /* which of the catacomb's chambers a spot is in (or nearest to) */
  cataRoom(x, y) { let best = 0, bd = Infinity; this.cata.rooms.forEach((r, i) => { const d = Math.hypot(x - r.x, y - r.y) - r.r; if (d < bd) { bd = d; best = i; } }); return best; },
  /* the next spot to walk to toward (x, y) in the catacomb: null in the same chamber; else along the chain, chamber centre to chamber centre */
  cataRoute(x, y) { const a = this.cata, p = this.player, ri = this.cataRoom(p.x, p.y), ti = this.cataRoom(x, y); if (ri === ti) return null;
    const step = ti > ri ? 1 : -1, s = a.passages[step > 0 ? ri : ri - 1], next = a.rooms[ri + step];
    if (this.segDist(p.x, p.y, s) > CFG.CATACOMB.tunnel * CFG.BOT.caveLine) return { x: a.rooms[ri].x, y: a.rooms[ri].y }; return { x: next.x, y: next.y }; },

  /* ---- the autopilot ---- */
  /* in the Graveyard with its stay up: once a run, while the King lives, down the crypt's steps (E at its doorway) */
  botToCatacomb(a) { const p = this.player, o = a.crypt; if (!o || this.botCataDone || !this.foes.some(f => f.key === 'skeleton-king')) return false;
    p.useOn = null; const at = { x: o.x, y: o.y + CFG.WALK.use * 0.4 };
    if (Math.hypot(p.x - at.x, p.y - at.y) > CFG.WALK.use * 0.3) { p.target = at; return true; }
    p.target = null; if (this.botUse <= 0) { this.botUse = CFG.BOT.useEvery; Input.tapKey('KeyE'); } return true; },
  /* below: the nearest foe along the chain (swinging in reach, slinging on the way), the King last; the drops are picked up by the bot's
     coin seeking; with the King dead (or kingStay up) back to the stair */
  botInCatacomb(dt, a) { const p = this.player, B = CFG.BOT, K = CFG.CATACOMB; if (!this.botCataDone) { this.botCataDone = true; this.botCataT = 0; } this.botCataT += dt;
    const go = (o, use) => { const w = this.cataRoute(o.x, o.y); p.useOn = w ? null : use; p.target = w || { x: o.x, y: o.y }; };
    const foes = this.foes.filter(f => this.areaAt(f.obj.x, f.obj.y) === a), king = foes.find(f => f.key === 'skeleton-king');
    if (!king || this.botCataT > K.kingStay || !p.gear.weapon) return go(a.stair, null);
    const foe = this.nearest(foes, p, Infinity), o = foe.obj, d = Math.hypot(o.x - p.x, o.y - p.y); this.botAim = { x: o.x, y: o.y };
    if (d < p.gear.weapon.reach + (o.radius || 0) * 0.5) { p.target = null; p.useOn = null; if (p.swingT <= 0) Input.tapKey('KeyL'); return; }
    if (d < B.slingAt && this.botUse <= 0) { this.botUse = B.useEvery; Input.tapKey('KeyJ'); } go(o, null); },

  /* ---- the Studio's jumps ---- */
  /* ?at=catacombs: a strong sword and armour, just come down the crypt's steps */
  toCatacombs() { const p = this.player; if (!p.gear.weapon || p.gear.weapon.key === 'twig-sword') p.gear.weapon = this.makeItem('ember-edge'); if (!p.gear.armour) p.gear.armour = this.makeItem('shell-mail'); this.openGate('east'); this.enterArea('catacomb'); },
  /* ?at=king: in the King's hall, KING_JUMP.stand from the Skeleton King, between him and the way in, facing him */
  toKing() { this.toCatacombs(); const a = this.cata, f = this.foes.find(t => t.key === 'skeleton-king'), o = f ? f.obj : a.king, d = CFG.KING_JUMP.stand;
    this.placePlayer(o.x - Math.cos(a.dir) * d, o.y, a.dir); },
  /* ?at=kingdrop: the Skeleton King just slain, his ring and the sealed scroll lying before the player */
  toKingDrop() { this.toKing(); const f = this.foes.find(t => t.key === 'skeleton-king'); if (!f) return; const o = f.obj, p = this.player; o.x = p.x + Math.cos(this.cata.dir) * CFG.KING_JUMP.stand * 0.5; o.y = p.y;
    this.emit('hit', 'skeleton-king', { amount: o.hp, source: 'sword' }, o); },
});
