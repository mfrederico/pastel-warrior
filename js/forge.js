// The smith's forge, as engine: the recipes are CFG.FORGE.recipes (a sword, the elements it needs from the bag, the gold). This file
// reads what a recipe still lacks, whether the forged sword has somewhere to go, and does the forging when the smith's piece asks for
// it (the Forge function). The shop's FORGE tab (js/main.js) sends `forge` to the smith; what the smith says, and whether it forges,
// is in js/pieces/smith.js; each sword's damage, reach, swing time and what it does once forged are in its own piece.
Object.assign(World, {
  recipe(sword) { return CFG.FORGE.recipes.find(r => r.sword === sword) || null; },
  /* what a recipe still lacks, in words ("1 leafsteel, 4 gold"); '' when the player has it all */
  lacks(r) { const out = [];
    for (const k in r.needs) { const n = r.needs[k] - this.countItem(k); if (n > 0) out.push(n + ' ' + String(Events.values(k).title || k).toLowerCase()); }
    const g = r.gold - (this.player.gold || 0); if (g > 0) out.push(g + ' gold'); return out.join(', '); },
  /* the forged sword goes in hand and the one held goes to the bag: with a sword in hand that needs a free bag slot, counting the
     slots the recipe's elements will empty (taken from the first stacks first, as TakeItems takes them) */
  forgeRoom(r) { const p = this.player; if (!p.gear.weapon) return true; const left = p.bag.map(x => x ? { key: x.key, n: x.count || 1 } : null);
    for (const k in r.needs) { let n = r.needs[k]; for (const x of left) { if (!x || x.key !== k || n <= 0) continue; const t = Math.min(n, x.n); x.n -= t; n -= t; } }
    return left.some(x => !x || x.n <= 0); },
  /* the first recipe the player could forge right now (and does not own yet): the autopilot's errand to the smith */
  canForge() { return CFG.FORGE.recipes.find(r => !this.owns(r.sword) && !this.lacks(r) && this.forgeRoom(r)) || null; },
  /* the FORGE button: the smith hears `forge` with the sword, its gold, what it lacks and whether there is room for it */
  askForge(sword, smith) { const r = this.recipe(sword); if (!r || !smith || this.owns(sword)) return;
    this.emit('forge', 'smith', { sword, title: Events.values(sword).title || sword, gold: r.gold, missing: this.lacks(r), room: this.forgeRoom(r) ? 'yes' : 'no' }, smith); },
  /* the Forge function: the recipe's elements and gold leave the player, the sword is put in hand (the old one into the bag) and the
     new sword hears `forged`; the run is saved */
  forge(sword) { const r = this.recipe(sword), p = this.player; if (!r || this.lacks(r) || !this.forgeRoom(r)) return false;
    for (const k in r.needs) this.takeItems(k, r.needs[k]); p.gold = Math.max(0, (p.gold || 0) - r.gold);
    const o = this.makeItem(sword), old = p.gear.weapon; o.count = 1;
    if (old) { p.bag[p.bag.indexOf(null)] = old; this.emit('unequip', old.key, { by: 'player' }, old); }
    p.gear.weapon = o; this.emit('equip', o.key, { by: 'player' }, o); this.emit('forged', o.key, { by: 'smith' }, o); this.save(); return true; },
  /* the Studio's jump to the forge (and ?at=forge): the player at the smith with the Twig Sword, the Bramble Blade's and the Ember
     Edge's elements and their gold; with a sword's key (?at=ember-edge), that sword is in hand instead (to see it drawn) */
  toForge(sword) { const p = this.player, t = this.town.find(t => t.key === 'smith'); if (!p.gear.weapon) this.giveItem('twig-sword');
    if (sword) { p.gear.weapon = this.makeItem(sword); return; }
    for (const r of CFG.FORGE.recipes.slice(0, 2)) { for (const k in r.needs) for (let i = 0; i < r.needs[k]; i++) this.giveItem(k); p.gold = (p.gold || 0) + r.gold; }
    if (t) { p.x = t.obj.x; p.y = t.obj.y + CFG.WALK.use * 0.5; } Stage.focus.x = p.x; Stage.focus.y = p.y; },
});
