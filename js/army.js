// The Army of the North, as engine: the final battle. Its field is an area of its own (js/areas.js), "The North Gate": the ground outside
// Highcrest's north wall, reached by a signpost straight up the road out of the north gate (between the Marsh's fork and the Pass's). The
// signpost turns the player back until the Emperor has set his challenge (his quest, js/pieces/emperor.js). The field: trampled grass, a
// muddy road from the barred gate north to the army's camp, patches of mud, rows of wooden barricades before the gate (solid: cover from
// the archers), the City's wall along its south edge with the gate shut behind the player, and at its north end the camp: tents, campfires
// and the Warlord's standard. Trees frame its sides. Standing in the field with the challenge taken starts the battle: after a moment,
// waves of northern soldiers (shields: raised before each bash, blocking every blow while up) and archers march from the camp on the gate
// (CFG.ARMY.waves); a wave beaten, a short rest, then the next; after the last, the Warlord of the North rides out with his guard. Leaving
// through the gate calls the battle off (the army falls back to its camp and comes again from the first wave). The engine generates the
// field, keeps the battle's clock (World.army) and plays the autopilot there; what the camp says at each moment, and what a soldier, an
// archer or the Warlord does, is in its piece (js/pieces/war-camp.js, north-soldier.js, north-archer.js, warlord.js). Beating the Warlord
// wins the run (his piece runs Win).
Object.assign(World, {
  FIELDK: { grass: 0, road: 1, mud: 2 }, // what each of the field's ground cells is: trampled grass, the muddy road, a patch of mud
  field: null, // the North Gate's field, once made
  army: { state: 'idle', wave: 0, t: 0 }, // the battle: state idle (not begun), muster (the first wave coming), march (a wave in the field), rest (between waves), boss (the Warlord), won; wave: the wave now (1..); t: seconds left of the muster or the rest

  /* ---- the field, made after the other areas (east of all of them, level with the City, its ground CFG.AREAS.apart from theirs) ---- */
  genField() { const F = CFG.FIELD, A = CFG.AREAS, C = CFG.CITY, W = CFG.WORLD, K = this.FIELDK, city = this.areas.find(x => x.kind === 'city'); if (!city) return;
    this.army = { state: 'idle', wave: 0, t: 0 }; const right = Math.max(...this.areas.map(x => x.gx1)), cx = right + A.apart + F.pad + F.w / 2, cy = city.cy;
    const a = this.field = { key: 'northfield', kind: 'army', name: F.name, music: F.music, mapTitle: F.mapTitle, wayLabel: 'To ' + C.name, cx, cy, w: F.w, h: F.h, cell: F.cell, muds: [], barricades: [], tents: [], fires: [] };
    a.x0 = cx - F.w / 2; a.x1 = cx + F.w / 2; a.y0 = cy - F.h / 2; a.y1 = cy + F.h / 2; a.gx0 = a.x0 - F.pad; a.gx1 = a.x1 + F.pad; a.gy0 = a.y0 - F.pad; a.gy1 = a.y1 + F.pad; this.areas.push(a);
    /* the City's north wall across its south edge (solid), the gate barred in its middle; the way back is a signpost just before the gate */
    const wy = a.wallY = a.y1 - F.wallIn; for (let x = a.x0; x <= a.x1; x += F.wallStep) this.solid(x, wy, C.wall * 0.7, 'north-wall');
    a.gate = { x: cx, y: wy }; for (const sd of [-1, 1]) a.towers = (a.towers || []).concat([{ x: cx + sd * (C.gateW / 2 + C.tower / 2), y: wy }]); for (const t of a.towers) this.solid(t.x, t.y, C.tower / 2, 'tower');
    /* the City's signpost straight up the road out of its north gate; the field's before its barred gate; coming back brings the player in through the north gate */
    const g = city.gates.find(q => q.side === 'north'); a.from = this.addWay(g.x, g.y - C.wall / 2 - C.ring * F.signOut, 'northfield', -Math.PI / 2); a.from.gate = g; a.back = { x: g.x, y: g.y + C.wall + A.arrive * 0.5 }; a.outFace = Math.PI / 2;
    a.way = this.addWay(cx + F.waySide, wy - C.wall / 2 - A.way, 'city', Math.PI / 2); a.way.leave = true; a.arrive = { x: cx, y: wy - C.wall / 2 - A.arrive }; a.inFace = -Math.PI / 2;
    /* where the army marches to (the gate, held) and where its waves come from (the camp's front) */
    a.hold = { x: cx, y: wy - F.hold }; a.camp = { x: cx, y: a.y0 + F.campIn, radius: F.standR }; this.solid(a.camp.x, a.camp.y - F.standR, F.standR, 'war-camp'); this.emit('spawn', 'war-camp', {}, a.camp);
    a.spawnY = a.camp.y + F.spawnOut;
    /* the camp's tents in a row across its north end, either side of the standard, and campfires before them (drawn only) */
    for (let k = 0; k < F.tents; k++) { const u = (k + 0.5) / F.tents - 0.5, x = cx + u * (F.w - F.edge * 2); if (Math.abs(x - cx) < F.standR * 2.5) continue;
      const t = { x, y: a.camp.y - F.standR + Rng.rand(-1, 1) * F.tentR * 0.5, r: F.tentR, look: Rng.next() }; a.tents.push(t); this.solid(t.x, t.y, F.tentR, 'war-tent'); }
    for (let k = 0; k < F.fires; k++) a.fires.push({ x: cx + ((k + 0.5) / F.fires - 0.5) * (F.w - F.edge * 2), y: a.camp.y + F.tentR * 1.6 });
    /* the barricades: rows of crossed stakes across the field before the gate, with gaps to go through (solid along their length) */
    for (let r = 0; r < F.barricades.length; r++) { const [dy, n] = F.barricades[r], y = wy - dy;
      for (let k = 0; k < n; k++) { const x = cx + ((k + 0.5) / n - 0.5) * (F.w - F.edge * 2) + (r % 2 ? F.barLen * 0.6 : 0); if (Math.abs(x - cx) < F.roadW) continue; const b = { x, y, len: F.barLen }; a.barricades.push(b);
        for (let s = -b.len / 2; s <= b.len / 2; s += F.stakeGap) this.solid(x + s, y, F.stakeR, 'barricade'); } }
    /* the ground: the road from the gate up to the camp, mud patches, trampled grass */
    for (let k = 0; k < F.muds; k++) a.muds.push({ x: Rng.rand(a.x0 + F.edge, a.x1 - F.edge), y: Rng.rand(a.camp.y + F.tentR * 3, wy - F.hold), r: Rng.rand(F.mudR[0], F.mudR[1]) });
    const c = F.cell, n = a.n = Math.ceil((a.gx1 - a.gx0) / c), m = a.m = Math.ceil((a.gy1 - a.gy0) / c), cells = a.cells = new Uint8Array(n * m);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = a.gx0 + (i + 0.5) * c, y = a.gy0 + (j + 0.5) * c, wob = Math.sin(y * 0.01) * F.roadW * 0.15;
      cells[j * n + i] = Math.abs(x - cx - wob) < F.roadW / 2 && y > a.camp.y - F.tentR && y < wy ? K.road : a.muds.some(q => Math.hypot(x - q.x, y - q.y) < q.r) ? K.mud : K.grass; }
    /* trees frame its sides and its north edge behind the camp */
    for (let row = 0; row < F.border; row++) { const e = row * W.treeGap + W.cell * 0.5;
      for (let y = a.y0; y < wy - W.treeGap; y += W.treeGap) for (const x of [a.x0 + e, a.x1 - e]) if (!this.near(x, y, W.treeGap * 0.5)) this.addTree(x, y + Rng.rand(-W.cell, W.cell) * 0.4);
      for (let x = a.x0 + W.treeGap; x < a.x1 - W.treeGap; x += W.treeGap) if (!this.near(x, a.y0 + e, W.treeGap * 0.5)) this.addTree(x + Rng.rand(-W.cell, W.cell) * 0.4, a.y0 + e); } },

  /* ---- the battle ---- */
  /* the foes in the field now (a wave, the Warlord and his guard) */
  armyFoes() { const a = this.field; return a ? this.foes.filter(f => this.areaAt(f.obj.x, f.obj.y) === a) : []; },
  inField() { return !!this.field && this.area() === this.field; },
  /* is the battle under way (the player in the field, the army coming or fighting)? Its music is the boss's */
  inBattle() { return this.inField() && ['muster', 'march', 'rest', 'boss'].includes(this.army.state); },
  /* each step: the battle's clock. In the field with the Emperor's challenge taken, the army musters, then its waves come one after another
     (each once the last is beaten and a rest is over), then the Warlord; out of the field while it is under way, it is called off */
  stepArmy(dt) { const a = this.field, B = this.army, A = CFG.ARMY; if (!a || !this.player) return;
    if (this.slain.includes('warlord')) { B.state = 'won'; return; }
    if (!this.inField()) { if (B.state !== 'idle') this.armyRetreat(); return; }
    if (B.state === 'idle') { if (this.quests.emperor !== 'active') return; B.state = 'muster'; B.wave = 0; B.t = A.muster; this.emit('muster', 'war-camp', { of: A.waves.length }, a.camp); return; }
    if (B.state === 'muster' || B.state === 'rest') { if ((B.t -= dt) > 0) return; B.wave++; if (B.wave > A.waves.length) this.armyWarlord(); else this.armyWave(B.wave); return; }
    if (B.state === 'march' && !this.armyFoes().length) { B.state = 'rest'; B.t = A.rest; this.emit('beaten', 'war-camp', { n: B.wave, of: A.waves.length }, a.camp); } },
  /* a foe of the army comes out of the camp at (x, y) and marches on the gate (its home: it stops there to hold it, and turns on the player once it sees them) */
  armySpawn(key, x, y) { const a = this.field, f = this.spawnFoe(key, x, y, { x: a.hold.x, y: a.hold.y, area: a.key }); f.obj.state = 'home'; f.obj.face = Math.PI / 2;
    if (Stage.ok && Stage.root) f.mesh = Stage.foe(Stage.root, f); return f; },
  /* wave n: its soldiers in a line across the camp's front, its archers behind them; the camp hears `wave` */
  armyWave(n) { const a = this.field, A = CFG.ARMY, [men, bows] = A.waves[n - 1], span = CFG.FIELD.w - CFG.FIELD.edge * 3;
    for (let k = 0; k < men; k++) this.armySpawn('north-soldier', a.cx + ((k + 0.5) / men - 0.5) * span, a.spawnY + Rng.rand(0, A.ranks));
    for (let k = 0; k < bows; k++) this.armySpawn('north-archer', a.cx + ((k + 0.5) / bows - 0.5) * span * 0.8, a.spawnY - A.ranks);
    this.army.state = 'march'; this.emit('wave', 'war-camp', { n, of: A.waves.length }, a.camp); },
  /* the last: the Warlord out of the camp's middle, his guard either side; the camp hears `warlord` */
  armyWarlord() { const a = this.field, A = CFG.ARMY; this.armySpawn('warlord', a.cx, a.spawnY);
    for (let k = 0; k < A.guard; k++) this.armySpawn('north-soldier', a.cx + (k % 2 ? 1 : -1) * A.guardSide * (1 + Math.floor(k / 2)), a.spawnY + A.ranks);
    this.army.state = 'boss'; this.emit('warlord', 'war-camp', {}, a.camp); },
  /* the battle called off (the player left the field): the army falls back to its camp, out of sight, to come again from the first wave; the camp hears `retreat` */
  armyRetreat() { const a = this.field, was = this.army.wave; for (const f of this.armyFoes()) f.obj.gone = true; this.army = { state: 'idle', wave: 0, t: 0 }; this.emit('retreat', 'war-camp', { wave: was }, a.camp); },
  /* the self.braced state of a foe: yes while it stands with its shield raised before a bash (a Lunge's wind-up; js/pieces/group-enemy.js blocks blows then) */
  bracedStage(o) { return o && o.shield && o.crouchT > 0 ? 'yes' : 'no'; },
  /* the HUD's line for the battle: the wave counter, what comes next, or the Warlord (Render.armyHud) */
  armyHud() { const B = this.army, N = CFG.ARMY.waves.length; if (!this.inBattle()) return null; const left = this.armyFoes().length;
    if (B.state === 'muster') return { title: 'THE ARMY OF THE NORTH', text: 'Wave 1 of ' + N + ' in ' + Math.ceil(B.t) + 's' };
    if (B.state === 'rest') return { title: 'WAVE ' + B.wave + ' OF ' + N + ' BEATEN', text: (B.wave < N ? 'Wave ' + (B.wave + 1) : 'The Warlord') + ' in ' + Math.ceil(B.t) + 's' };
    if (B.state === 'boss') { const w = this.foes.find(f => f.key === 'warlord'); return { title: 'THE WARLORD OF THE NORTH', text: left - (w ? 1 : 0) ? left - (w ? 1 : 0) + ' of his guard left' : 'He stands alone', boss: w ? w.obj : null }; }
    return { title: 'WAVE ' + B.wave + ' OF ' + N, text: left + ' left' }; },

  /* ---- the Studio's jumps ---- */
  /* ?at=army: the sheathed Oldguard Blade and Knight Plate, hardy (CFG.ARMY_JUMP), the Emperor's challenge taken, just arrived before the north gate */
  toArmy() { const p = this.player, J = CFG.ARMY_JUMP; this.toHighcrest(); p.gear.weapon = this.makeItem('sheathed-oldguard-blade'); p.gear.armour = this.makeItem('knight-plate'); p.max_hp = J.hp; p.hp = J.hp;
    this.quests.scholar = 'done'; this.palaceIn = true; const e = this.town.find(t => t.key === 'emperor'); if (e && !this.quests.emperor) this.startQuest(e.obj); this.openGate('north'); this.enterArea('northfield'); },
  /* ?at=armywave: as ?at=army, the first wave out of the camp and marching */
  toArmyWave() { this.toArmy(); this.army.state = 'muster'; this.army.t = 0; this.stepArmy(0); },
  /* ?at=warlord: as ?at=army, every wave beaten, the Warlord just ridden out; the player a little way up the road toward him */
  toWarlord() { this.toArmy(); const a = this.field; this.army.state = 'rest'; this.army.wave = CFG.ARMY.waves.length; this.army.t = 0; this.stepArmy(0); this.placePlayer(a.cx - CFG.ARMY_JUMP.side, a.hold.y - CFG.ARMY_JUMP.up, -Math.PI / 2); },
  /* ?at=victory: as ?at=warlord, the Warlord struck down at once (his own fall: the line, the tune, Win), so the victory screen follows */
  toVictory() { this.toWarlord(); const w = this.foes.find(f => f.key === 'warlord'); if (!w) return; w.obj.crouchT = 0; w.obj.lungeT = 0; this.emit('hit', 'warlord', { amount: w.obj.hp }, w.obj); },
  /* ?at=shield: as ?at=armywave, a soldier just before the player, its shield raised for a bash */
  toShield() { this.toArmyWave(); const f = this.foes.find(t => t.key === 'north-soldier'), p = this.player; if (!f) return; const o = f.obj; this.placePlayer(o.x - CFG.ARMY_JUMP.side * 0.6, o.y + CFG.ARMY_JUMP.stand, -Math.PI / 2 + 0.4);
    o.state = 'chase'; this.lunge(o, f.obj.raise_time * 4, f.obj.bash_speed, f.obj.bash_time); },

  /* ---- the autopilot ---- */
  /* from the City's square, once the Emperor's challenge is taken and until the Warlord falls, out of the north gate to this signpost (js/city.js) */
  botArmyGo() { return this.quests.emperor === 'active' && !this.slain.includes('warlord'); },
  /* in the field: fight the nearest of the army (sword in reach, sling on the way); between waves, wait before the gate; once the Warlord
     is down, back out (the victory comes first) */
  botInField(dt, a) { const p = this.player, B = CFG.BOT; if (!this.botArmyGo()) { p.useOn = null; p.target = { x: a.way.x, y: a.way.y }; return; }
    const foe = this.nearest(this.armyFoes(), p, Infinity); p.useOn = null;
    if (!foe || !p.gear.weapon) { if (Math.hypot(p.x - a.hold.x, p.y - a.hold.y) > B.near) p.target = { x: a.hold.x, y: a.hold.y }; else p.target = null; return; }
    const o = foe.obj, d = Math.hypot(o.x - p.x, o.y - p.y); this.botGoal = o; this.botAim = { x: o.x, y: o.y };
    if (d < p.gear.weapon.reach + (o.radius || 0) * 0.5) { p.target = null; if (p.swingT <= 0) Input.tapKey('KeyL'); return; }
    p.target = { x: o.x, y: o.y }; if (d < B.slingAt && this.botUse <= 0) { this.botUse = B.useEvery; Input.tapKey('KeyJ'); } },
});
