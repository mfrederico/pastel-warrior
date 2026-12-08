// The bag and the gear: the player's 8 bag slots (CFG.BAG.slots) and 4 gear slots (weapon, armour, ring, boots), and what
// moves things between them, the ground and the smith, and eats food. An item is a copy of its piece (js/pieces/<key>.js): its values say its
// slot (weapon, armour, ring, boots), its price and its stats (damage, armour, speed_bonus, shot...). The engine here only keeps
// the slots and emits what happened (`equip`, `unequip`, `stowed`, `dropped`, `full`, `sell`, `timer`, `dash`, `eat`); what an item does
// about it is in its piece. A screen's index is 0..3 for the gear slots (in SLOTS order), then 4.. for the bag.
Object.assign(World, {
  SLOTS: ['weapon', 'armour', 'ring', 'boots'],
  gearT: 0, gearN: 0, tapT: -1, tapDir: null, axisOn: false,

  /* a new run: an empty bag and nothing worn */
  newBag() { const p = this.player; p.bag = new Array(CFG.BAG.slots).fill(null); p.gear = { weapon: null, armour: null, ring: null, boots: null }; p.keys = []; /* key items (the key to the city): no bag slot, js/quests.js */ this.gearT = 0; this.gearN = 0; this.tapT = -1; },
  /* a fresh copy of an item piece (it hears `spawn` and gets its values) */
  makeItem(key) { const o = { key }; this.emit('spawn', key, { by: 'player' }, o); return o; },
  isItem(key) { return typeof Events !== 'undefined' && !!Events.values(key).slot; },
  bagFree() { return this.player.bag.filter(x => !x).length; },
  /* has the player this item anywhere (worn or in the bag)? the shop sells one of each */
  owns(key) { const p = this.player; return this.SLOTS.some(s => p.gear[s] && p.gear[s].key === key) || p.bag.some(x => x && x.key === key); },
  itemAt(i) { const p = this.player; return i < this.SLOTS.length ? p.gear[this.SLOTS[i]] : p.bag[i - this.SLOTS.length]; },
  setAt(i, o) { const p = this.player; if (i < this.SLOTS.length) p.gear[this.SLOTS[i]] = o; else p.bag[i - this.SLOTS.length] = o; },
  /* put an item away: worn at once when its gear slot is empty; a thing that stacks (gel, elements: its piece's stack) joins a bag
     slot of its own kind with room for it; else the first free bag slot. 'gear', 'bag', or null (no room) */
  stow(o) { const p = this.player, s = o.slot; o.count = o.count || 1;
    if (this.SLOTS.includes(s) && !p.gear[s]) { p.gear[s] = o; this.emit('equip', o.key, { by: 'player' }, o); return 'gear'; }
    const pile = o.stack > 1 && p.bag.find(x => x && x.key === o.key && x.count + o.count <= o.stack); if (pile) { pile.count += o.count; return 'bag'; }
    const i = p.bag.indexOf(null); if (i < 0) return null; p.bag[i] = o; return 'bag'; },
  /* would one of this item go in: a free bag slot, an empty gear slot of its own, or a stack of its kind with room (a shop's `buy` says) */
  fits(key) { const v = Events.values(key), p = this.player; return (this.SLOTS.includes(v.slot) && !p.gear[v.slot]) || this.bagFree() > 0 || (v.stack > 1 && p.bag.some(x => x && x.key === key && x.count < v.stack)); },
  /* a new item for the player (bought, a reward); with no room the player hears `full` */
  giveItem(key) { const o = this.makeItem(key), where = this.stow(o); if (!where) this.emit('full', 'player', { item: key }, this.player); return where; },
  /* a thing on the ground goes into the bag; with no room it stays where it lies and the player hears `full` */
  takeUp(o) { const where = this.stow(o); if (!where) { this.emit('full', 'player', { item: o.key }, this.player); return; } o.gone = true; if (o.loot !== undefined && !this.taken.includes(o.loot)) this.taken.push(o.loot); this.emit('stowed', o.key, { where }, o); },

  /* ---- what the inventory screen does to slot i ---- */
  /* a bag item is worn (what was worn in its slot goes to the bag in its place); a worn item goes back to the bag */
  equipAt(i) { const o = this.itemAt(i), p = this.player; if (!o) return;
    if (i < this.SLOTS.length) { const j = p.bag.indexOf(null); if (j < 0) { this.emit('full', 'player', { item: o.key }, p); return; } this.setAt(i, null); p.bag[j] = o; this.emit('unequip', o.key, { by: 'player' }, o); return; }
    if (!this.SLOTS.includes(o.slot)) return; const old = p.gear[o.slot]; p.gear[o.slot] = o; this.setAt(i, old);
    if (old) this.emit('unequip', old.key, { by: 'player' }, old); this.emit('equip', o.key, { by: 'player' }, o); },
  /* the item leaves its slot and lies on the ground at the player's feet (stepping off and on again picks it up) */
  dropAt(i) { const o = this.itemAt(i), p = this.player; if (!o) return; this.setAt(i, null); if (i < this.SLOTS.length) this.emit('unequip', o.key, { by: 'player' }, o);
    Object.assign(o, { x: p.x, y: p.y, z: 0, vz: 0, hop: 0, gx: 0, gy: 0, spin: 0, met: true, gone: false }); const it = { key: o.key, obj: o }; this.items.push(it); Stage.add(it);
    this.emit('dropped', o.key, { by: 'player' }, o); },
  /* selling happens in a town: the starting town, the City (Highcrest), or beside a smith or an armourer anywhere; the smith hears
     `sell` and pays at its prices (its piece). Anywhere else the smith hears it too, with away 'yes', and the player is told to go to town */
  canSell() { const p = this.player, a = this.area(); if (this.inTown() || (a && a.kind === 'city')) return true;
    return this.town.some(t => (t.key === 'smith' || t.key === 'armourer') && Math.hypot(t.obj.x - p.x, t.obj.y - p.y) < CFG.SELL.near); },
  inTown() { const p = this.player; return Math.hypot(p.x, p.y) < CFG.WORLD.townR; },
  sellAt(i) { const o = this.itemAt(i), smith = this.town.find(t => t.key === 'smith'); if (!o || !smith) return; this.emit('sell', 'smith', { item: o.key, price: o.price || 0, slot: i, away: this.canSell() ? 'no' : 'yes' }, smith.obj); },
  /* food (a bag item with a heal: bread, honey bun, berry pie) is eaten from the bag screen: it hears `eat` with its slot and whether
     the player is already at full health; its piece heals and uses one up (js/pieces/group-food.js) */
  isFood(o) { return !!o && o.slot === 'bag' && +o.heal > 0; },
  eatAt(i) { const o = this.itemAt(i), p = this.player; if (!this.isFood(o)) return false; this.emit('eat', o.key, { slot: i, full: p.hp >= p.max_hp }, o); return true; },
  /* the Studio's jump (and ?at=names): the things with the longest names in the bag, to see the bag screen fit them */
  /* ?at=items: one of each look lying still on the Seaside's open sand in rows east of the player (CFG.ITEMS_JUMP), for a shot of their models */
  toItems() { this.toSeaside(); const J = CFG.ITEMS_JUMP, p = this.player; J.items.forEach((key, i) => { const o = { key, x: p.x + J.ahead + (i % J.cols) * J.gap, y: p.y + Math.floor(i / J.cols) * J.gap - J.gap,
    z: 0, vz: 0, hop: 0, gx: 0, gy: 0, spin: 0, met: true }; this.emit('spawn', key, {}, o); const it = { key, obj: o }; this.items.push(it); Stage.add(it); }); },
  toNames() { CFG.NAMES_JUMP.items.forEach(k => this.giveItem(k)); },
  /* the Studio's jump (and ?at=food): food in the bag and the player hurt, so eating shows at once */
  toFood() { const J = CFG.FOOD_JUMP; J.foods.forEach(k => this.giveItem(k)); this.player.hp = J.hp; },
  /* the bag slot of the food the autopilot would eat now (its health at CFG.BOT.eatAt of the most or less), or -1 */
  botFood() { const p = this.player; return p.hp <= p.max_hp * CFG.BOT.eatAt ? p.bag.findIndex(o => this.isFood(o)) : -1; },
  /* the TakeItem function: the item in slot i is gone from the player (sold, handed in); of a stack, one goes */
  takeAt(i) { const o = this.itemAt(i); if (!o) return; if (o.count > 1) { o.count--; return; } this.setAt(i, null); if (i < this.SLOTS.length) this.emit('unequip', o.key, { by: 'player' }, o); },

  /* ---- what the worn gear adds up to ---- */
  worn() { const p = this.player; return this.SLOTS.map(s => p.gear[s]).filter(Boolean); },
  gearSum(name) { let n = 0; for (const o of this.worn()) n += +o[name] || 0; return n; },
  /* the walk speed with the worn gear's speed_bonus; a slow from heavy gear (its weight) shrinks with strength (js/attrs.js slowShare) */
  speedNow() { const p = this.player; let n = p.speed; for (const o of this.worn()) { const b = +o.speed_bonus || 0; n += b < 0 ? b * this.slowShare(o) : b; }
    return this.inBog && this.inBog(p.x, p.y) ? n * CFG.MARSH.slow : n; }, /* wading in the Marsh's bog water (js/marsh.js) slows */
  /* the Combine function: an item (o, worn or in the bag) and one `withKey` the player has (worn or in the bag) become one `into`, which
     hears `made` (the Oldguard Blade and the odd scabbard: the sheathed blade); false when the player has no `withKey` */
  combine(o, withKey, intoKey) { const p = this.player, S = this.SLOTS, other = S.map(s => p.gear[s]).concat(p.bag).find(x => x && x !== o && x.key === withKey); if (!o || !other || !intoKey) return false;
    const off = x => { for (const s of S) if (p.gear[s] === x) { p.gear[s] = null; return; } const i = p.bag.indexOf(x); if (i < 0) return; if ((x.count || 1) > 1) x.count--; else p.bag[i] = null; };
    off(o); off(other); const n = this.makeItem(intoKey); if (!this.stow(n)) this.drop(intoKey, 1, p); this.emit('made', intoKey, { by: 'player' }, n); this.save(); return true; },
  armourNow() { return Math.min(CFG.BAG.armourCap, this.gearSum('armour')); },
  /* what the sling throws: a ring may change it (the Ring of Sparks throws bolts) */
  shotKey() { const r = this.player.gear.ring; return (r && r.shot) || 'pebble'; },
  /* each tick of CFG.BAG.tick seconds every worn item hears `timer` (the Ring of Mending heals on it) */
  updateGear(dt) { const p = this.player; this.gearT += dt; if (this.gearT >= CFG.BAG.tick) { this.gearT -= CFG.BAG.tick; this.gearN++; for (const o of this.worn()) this.emit('timer', o.key, { n: this.gearN }, o); }
    /* a move direction tapped twice quickly: the boots hear `dash` (the Dash Boots dash on it) */
    const a = Controls.axis(), on = Math.hypot(a.x, a.y) > CFG.WALK.tapMin;
    if (on && !this.axisOn) { const d = Math.atan2(a.y, a.x); if (this.tapT >= 0 && this.t - this.tapT < CFG.WALK.doubleTap && Math.cos(d - this.tapDir) > CFG.WALK.tapSame && p.gear.boots) this.emit('dash', p.gear.boots.key, { by: 'player' }, p.gear.boots); this.tapT = this.t; this.tapDir = d; }
    this.axisOn = on; },
  /* the Dash function: a short burst along the way the player faces */
  dash(speed, time) { const p = this.player; p.dashT = time; p.dashS = speed; p.dashA = p.face; },

  /* lost gear in the forest: a few items from CFG.LOOT.lost lie in the grass, away from town (more come from enemies and chests later) */
  genLoot() { const W = CFG.WORLD, L = CFG.LOOT, h = W.size / 2 - W.cell * W.border;
    for (let k = 0; k < L.count; k++) for (let t = 0; t < W.tries; t++) { const x = Rng.rand(-h, h), y = Rng.rand(-h, h);
      if (Math.hypot(x, y) < L.minDist || !this.free(x, y, W.treeGap)) continue;
      const o = this.makeItem(Rng.pick(L.lost)); Object.assign(o, { x, y, z: 0, vz: 0, hop: 0, gx: 0, gy: 0, spin: Rng.rand(0, TAU), met: false, loot: k });
      if (!this.taken.includes(k)) this.items.push({ key: o.key, obj: o }); break; } }, /* lost gear already found in a saved run stays found (its place is still drawn, so the world is the same) */
});
