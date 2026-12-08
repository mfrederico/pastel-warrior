// The Palace of Highcrest, as engine. The building stands on the City's north-west block (made by genCity before its houses, which keep
// clear of it): a great hall of pale stone under a lilac roof, a gatehouse with gilded doors in the middle of its south face, a corner
// tower at each end. Two palace guards stand before the doors. They let the player in only with the scholar's reading done, the sheathed
// Oldguard Blade and the War Banner (World.admitStage, read by their piece as self.admit); once they have, the doors stand open for the
// rest of the run (World.palaceIn, kept in the saved run) and E at them goes in. Inside is the throne hall, an area of its own (js/areas.js)
// north of every other, dark beyond its walls: a marble floor, a rose carpet from its doors up to the dais, two rows of pillars, braziers,
// banners on the back wall and the throne, where the Emperor stands and gives the final challenge. Walking into the hall's doors brings the
// player back out before the Palace. The engine builds it, opens it and plays the autopilot there; what the guards, the doors, the hall's
// doors and the Emperor say and do is in their pieces (js/pieces/palace-guard.js, palace.js, palace-exit.js, emperor.js).
Object.assign(World, {
  HALLK: { none: 0, floor: 1, carpet: 2, dais: 3, wall: 4 }, // what each of the throne hall's blocks is: dark, marble, the carpet, the dais at its north end, the wall round it (solid)
  palaceIn: false, // the palace guards have let the player in (World.admit; kept in the saved run)
  hall: null, // the throne hall, once made

  /* the Palace on the City's north-west block: the building (solid), its doors (the palace piece: E there goes in, once the guards have let
     the player in) and its two guards (the palace-guard piece) either side of the doors, who join World.town (E talks to them), marked city */
  genPalace(a) { const P = CFG.PALACE, bx = a.cx + P.at[0], by = a.cy + P.at[1], front = by + P.d / 2 + P.porch;
    const o = a.palace = { x: bx, y: front, bx, by, face: Math.PI / 2, open: this.palaceIn }; this.emit('spawn', 'palace', {}, o);
    /* solid: its main block, and the gatehouse standing out in front of it (stones of solidR, solidGap apart, a little in from each face) */
    const fill = (x0, x1, y0, y1) => { const r = P.solidR * 0.75; for (let x = x0 + r; x <= x1 - r + 1; x += P.solidGap) for (let y = y0 + r; y <= y1 - r + 1; y += P.solidGap) this.solid(x, y, P.solidR, 'palace'); };
    fill(bx - P.w / 2, bx + P.w / 2, by - P.d / 2, by + P.d / 2); fill(bx - P.doorW / 2 - P.porch, bx + P.doorW / 2 + P.porch, by + P.d / 2 - P.solidR, front);
    for (const sd of [-1, 1]) { const g = { x: bx + sd * P.guardSide, y: front + P.guardOut, face: Math.PI / 2, home: Math.PI / 2, walk: 0, moving: false, city: true };
      this.town.push({ key: 'palace-guard', obj: g }); this.emit('spawn', 'palace-guard', {}, g); } },
  /* does a house of size r at (x, y) stand where the Palace, its yard or the way from it down to the street should be? */
  palaceKeep(a, x, y, r) { const P = CFG.PALACE, bx = a.cx + P.at[0], by = a.cy + P.at[1]; return Math.abs(x - bx) < P.w / 2 + P.keep + r && y > by - P.d / 2 - P.keep - r && y < a.cy; },

  /* ---- the throne hall, made after the other areas (north of all of them, its ground CFG.AREAS.apart from theirs) ---- */
  genPalaceHall() { const P = CFG.PALACE, A = CFG.AREAS, K = this.HALLK, city = this.areas.find(x => x.kind === 'city'); if (!city || !city.palace) return;
    const c = P.cell, top = Math.min(...this.areas.map(x => x.gy0)), cx = city.cx, cy = top - A.apart - P.pad - c - P.hh / 2;
    const a = this.hall = { key: 'palace', kind: 'palace', dark: true, sky: P.sky, name: P.name, music: P.music, mapTitle: P.mapTitle, wayLabel: 'Out to ' + CFG.CITY.name, cell: c, cx, cy, pillars: [], braziers: [], banners: [] };
    const f = a.floor = { x0: cx - P.hw / 2, x1: cx + P.hw / 2, y0: cy - P.hh / 2, y1: cy + P.hh / 2 };
    a.x0 = f.x0 - c; a.x1 = f.x1 + c; a.y0 = f.y0 - c; a.y1 = f.y1 + c; a.gx0 = a.x0 - P.pad; a.gx1 = a.x1 + P.pad; a.gy0 = a.y0 - P.pad; a.gy1 = a.y1 + P.pad; this.areas.push(a);
    /* its blocks: the dais across the north end, the carpet up the middle, marble; one ring of wall round the floor (solid) */
    const n = a.n = Math.ceil((a.gx1 - a.gx0) / c), m = a.m = Math.ceil((a.gy1 - a.gy0) / c), cells = a.cells = new Uint8Array(n * m);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = a.gx0 + (i + 0.5) * c, y = a.gy0 + (j + 0.5) * c;
      if (x > f.x0 && x < f.x1 && y > f.y0 && y < f.y1) cells[j * n + i] = y < f.y0 + P.dais ? K.dais : Math.abs(x - cx) < P.carpetW / 2 ? K.carpet : K.floor;
      else if (x > a.x0 && x < a.x1 && y > a.y0 && y < a.y1) { cells[j * n + i] = K.wall; this.solid(x, y, c * 0.72, 'palace-wall'); } }
    /* the hall's doors in the middle of its south wall: walking into them goes back out; the player comes in a little up the carpet from them, and
       goes out before the Palace's doors, which lead here (TakeWay) */
    const st = a.way = { x: cx, y: f.y1 - c * 0.5, to: city.key, leave: true, met: false, face: Math.PI / 2 }; this.emit('spawn', 'palace-exit', {}, st);
    a.arrive = { x: cx, y: f.y1 - P.out * 2 }; a.inFace = -Math.PI / 2; a.back = { x: city.palace.x, y: city.palace.y + P.out }; a.outFace = Math.PI / 2; city.palace.to = a.key;
    /* two rows of pillars, braziers between them and the carpet, banners on the back wall (drawn only); the throne on the dais */
    const y0 = f.y0 + P.dais + P.out * 2, y1 = f.y1 - P.out * 4;
    for (let k = 0; k < P.pillars; k++) for (const sd of [-1, 1]) { const q = { x: cx + sd * (P.hw / 2 - P.pillarIn), y: y0 + (y1 - y0) * k / Math.max(1, P.pillars - 1) }; a.pillars.push(q); this.solid(q.x, q.y, P.pillarR, 'palace-pillar'); }
    for (let k = 0; k < P.braziers; k++) for (const sd of [-1, 1]) { const q = { x: cx + sd * (P.carpetW / 2 + P.out * 0.6), y: y0 + (y1 - y0) * (k + 0.5) / P.braziers }; a.braziers.push(q); this.solid(q.x, q.y, P.pillarR * 0.5, 'brazier'); }
    for (let k = -2; k <= 2; k++) if (k) a.banners.push({ x: cx + k * P.hw / 6, y: f.y0 });
    a.throne = { x: cx, y: f.y0 + P.throneBack, face: Math.PI / 2 }; this.solid(a.throne.x, a.throne.y, P.pillarR * 1.5, 'palace-throne');
    /* the Emperor before his throne, facing the doors: one of World.town (E talks to him), marked city */
    const e = a.emperor = { x: cx, y: a.throne.y + P.emperorOut, face: Math.PI / 2, home: Math.PI / 2, walk: 0, moving: false, city: true }; this.town.push({ key: 'emperor', obj: e }); this.emit('spawn', 'emperor', {}, e); },

  /* ---- in and out ---- */
  /* the self.admit state of a palace guard: in (it let the player in already), yes (all its piece asks for is done and carried), or what is
     still missing, first first: reading (the scholar's quest, needs_reading), blade (needs_blade, worn or in the bag), banner (needs_banner) */
  admitStage(o) { const p = this.player; if (!o || !p) return 'no'; if (this.palaceIn) return 'in'; if (o.needs_reading && this.quests[o.needs_reading] !== 'done') return 'reading';
    if (o.needs_blade && !this.owns(o.needs_blade)) return 'blade'; if (o.needs_banner && !this.owns(o.needs_banner)) return 'banner'; return 'yes'; },
  /* the Admit function: the Palace's doors open for the rest of the run (saved); the doors hear `open` */
  admit() { const a = this.areas.find(x => x.kind === 'city'), o = a && a.palace; if (!o || this.palaceIn) return; this.palaceIn = true; o.open = true; this.emit('open', 'palace', {}, o); this.save(); },
  inHall() { const a = this.area(); return !!a && a.kind === 'palace'; },
  /* each step: walking into the hall's doors (heard once each time they are met); their piece takes the player out (TakeWay) */
  watchPalace() { const a = this.hall, p = this.player; if (!a || !p) return; const o = a.way, on = U.hit(p.x, p.y, p.radius, o.x, o.y, o.radius || CFG.AREAS.way);
    if (on && !o.met) this.emit('touch', 'palace-exit', { by: 'player' }, o); o.met = on; },

  /* ---- the autopilot ---- */
  /* in the City, once a run, with all the guards ask for: talk to a guard (it lets the player in), then E at the doors */
  botPalace(a) { const p = this.player, o = a.palace, gd = this.town.find(t => t.key === 'palace-guard'); if (!o || !gd || this.botPalaceDone || !['yes', 'in'].includes(this.admitStage(gd.obj))) return false;
    if (!this.palaceIn) { if (!p.useOn) { p.target = { x: gd.obj.x, y: gd.obj.y }; p.useOn = gd; } return true; }
    p.useOn = null; const at = { x: o.x, y: o.y + CFG.WALK.use * 0.5 }; if (Math.hypot(p.x - at.x, p.y - at.y) > CFG.WALK.use * 0.4) { p.target = at; return true; }
    p.target = null; if (this.botUse <= 0) { this.botUse = CFG.BOT.useEvery; Input.tapKey('KeyE'); } return true; },
  /* in the hall: up the carpet to the Emperor for his challenge (once), then back out through the hall's doors */
  botInPalace(dt, a) { const p = this.player, e = this.town.find(t => t.key === 'emperor'); this.botPalaceDone = true;
    if (e && this.questStage(e.obj) === 'offer') { if (!p.useOn) { p.target = { x: e.obj.x, y: e.obj.y }; p.useOn = e; } return; }
    if (p.useOn) return; p.target = { x: a.way.x, y: a.way.y }; },

  /* ---- the Studio's jumps ---- */
  /* ?at=palaceshut: on Highcrest's square side of the Palace, before its guards, with none of what they ask for */
  toPalaceShut() { this.toHighcrest(); const o = this.areas.find(x => x.kind === 'city').palace; this.placePlayer(o.x, o.y + CFG.PALACE.guardOut + CFG.PALACE_JUMP.stand, -Math.PI / 2); },
  /* ?at=palace: as ?at=palaceshut, but the scroll read, the sheathed Oldguard Blade in hand and the War Banner in the bag */
  toPalace() { this.toPalaceShut(); const p = this.player; this.quests.scholar = 'done'; p.gear.weapon = this.makeItem('sheathed-oldguard-blade'); if (!this.owns('war-banner')) this.giveItem('war-banner'); },
  /* ?at=palacein: as ?at=palace, let in, just come into the throne hall */
  toPalaceIn() { this.toPalace(); this.admit(); this.enterArea('palace'); },
  /* ?at=emperor: in the hall, before the Emperor on his west side (so the camera sees him past the player), facing him; ?at=emperortalk: and his challenge just given */
  toEmperor() { this.toPalaceIn(); const e = this.hall.emperor, d = CFG.PALACE_JUMP.stand * 0.7; this.placePlayer(e.x - d, e.y + d, -Math.PI / 4); },
  toEmperorTalk() { this.toEmperor(); const t = this.town.find(x => x.key === 'emperor'); if (t) this.use(t); },
});
