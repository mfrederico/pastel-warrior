// The player's attributes, as engine: strength, dexterity, intelligence and charisma, each 1 when a run starts (js/pieces/player.js).
// A level up gives a point (GivePoint); the level-up screen (js/main.js) spends it by sending `train` to the player, whose piece
// raises the attribute (RaiseAttribute). What each point above 1 does is CFG.ATTR, read here by the rules that use it: the sword's
// damage, swing time and reach (World.attack), critical hits, a beg's chance (player.beg_bonus, read by js/pieces/group-folk.js),
// how lenient guards are (player.guard_leniency, for the City's guards) and how much worn heavy armour slows (World.speedNow).
// The sword's hits on foes show as numbers that rise and fade over them; a critical hit's is bigger.
Object.assign(World, {
  ATTRS: ['strength', 'dexterity', 'intelligence', 'charisma'],
  /* an attribute now (1 when not set yet), and its points above the start */
  attr(k) { const p = this.player; return (p && p[k]) || 1; },
  /* an attribute as it works now: the player's own and what worn things add (an item's piece giving a value named after it: the
     scholar's family ring's intelligence); the rules read this one, the save and the level-up's raise the player's own */
  attrNow(k) { return this.attr(k) + (this.player ? this.gearSum(k) : 0); },
  extra(k) { return this.attrNow(k) - 1; },
  /* the sword's numbers with the player's attributes: damage (strength), swing time and reach (dexterity) */
  swordDamage(w) { return w.damage + CFG.ATTR.strDamage * this.extra('strength'); },
  swingTime(w) { return w.swing_time * Math.max(CFG.ATTR.swingMin, 1 - CFG.ATTR.dexSwing * this.extra('dexterity')); },
  reachNow(w) { return w.reach + CFG.ATTR.dexReach * this.extra('dexterity'); },
  /* critical hits (intelligence): the chance of one and what it multiplies the damage by */
  critChance() { const A = CFG.ATTR; return Math.min(A.critMax, A.crit + A.intCrit * this.extra('intelligence')); },
  critMul() { const A = CFG.ATTR; return A.critMul + A.intCritMul * this.extra('intelligence'); },
  /* charisma: what it adds to a beg's chance (enough points make every beg land), and to a guard's leniency (0 to 1) */
  begBonus() { return CFG.ATTR.beg * this.extra('charisma'); },
  leniency() { return Math.min(1, CFG.ATTR.guard * this.extra('charisma')); },
  /* how much of a worn item's slow is left (heavy armour, its piece's weight): each point of strength lifts one point of weight */
  slowShare(o) { return o.weight ? U.clamp(1 - this.extra('strength') / o.weight, 0, 1) : 1; },
  /* the level-up screen spends a point: the player's piece hears `train` and raises the attribute */
  spendPoint(k) { const p = this.player; if (!p || !(p.points > 0) || !this.ATTRS.includes(k)) return false; this.emit('train', 'player', { attribute: k }, p); return true; },
  /* what an attribute does at a value, in short lines for the level-up screen and the bag's character strip */
  attrLines(k, n) { const A = CFG.ATTR, x = n - 1;
    if (k === 'strength') return ['sword damage +' + A.strDamage * x, x ? 'lifts ' + x + ' armour weight' : 'heavy armour slows you'];
    if (k === 'dexterity') return ['swings ' + Math.round((1 - Math.max(A.swingMin, 1 - A.dexSwing * x)) * 100) + '% faster', 'reach +' + A.dexReach * x];
    if (k === 'intelligence') return [Math.round(Math.min(A.critMax, A.crit + A.intCrit * x) * 100) + '% critical hits', 'crits do x' + (A.critMul + A.intCritMul * x).toFixed(2)];
    return ['begs +' + Math.round(A.beg * x * 100) + '% likelier', 'guards ' + Math.round(Math.min(1, A.guard * x) * 100) + '% lenient']; },
  /* the hit numbers: one rises over a foe for CFG.POP.time seconds */
  pop(o, amount, crit) { this.pops.push({ x: o.x, y: o.y, lift: (o.radius || 16) * 2 + CFG.POP.lift, text: String(amount) + (crit ? '!' : ''), crit, t: CFG.POP.time }); },
  updatePops(dt) { for (const q of this.pops) q.t -= dt; this.pops = this.pops.filter(q => q.t > 0); },
  /* the Studio's jump "Level up" (and ?at=levelup): enough experience for level 2, its point not spent yet */
  toLevelUp() { const p = this.player; this.giveXp('slime', CFG.XP.levels[0]); p.gear.weapon = p.gear.weapon || this.makeItem('twig-sword'); },
});
