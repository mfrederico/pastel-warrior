// The player's status, as engine: what a foe's sting or touch leaves on them besides the hurt. Poison (a scorpion's) bites every
// CFG.STATUS.tick seconds for a while: each bite the player piece hears `poison` with how much (js/pieces/player.js takes it off).
// Desiccation (a dust wraith's) dries them out: the most hit points drop (never under CFG.STATUS.dryFloor) until a drink, at the
// City's fountain or the town's well, gives them back (the Cure function, run by those pieces). The HUD shows each as an icon
// (js/render.js). Desiccation goes into the saved run (the lowered most hit points with it); poison passes and is not kept.
Object.assign(World, {
  /* the Poison function: amount a bite for time seconds (a longer or stronger poison wins over a weaker one still running) */
  poison(amount, time) { const p = this.player; if (!p || p.hp <= 0 || !(amount > 0) || !(time > 0)) return; p.poisonT = Math.max(p.poisonT || 0, time); p.poisonDmg = Math.max(p.poisonDmg || 0, amount); if (!(p.poisonTick > 0)) p.poisonTick = CFG.STATUS.tick; },
  /* the Desiccate function: the most hit points drop by amount (kept in p.dry to give back), never under dryFloor; hit points over it go */
  desiccate(amount) { const p = this.player; if (!p || p.hp <= 0) return; const take = Math.max(0, Math.min(Math.round(amount) || 0, p.max_hp - CFG.STATUS.dryFloor)); if (!take) return;
    p.max_hp -= take; p.dry = (p.dry || 0) + take; p.hp = Math.min(p.hp, p.max_hp); },
  /* the Cure function: poison, dry (the most hit points come back; hit points stay as they are) or all */
  cure(what) { const p = this.player; if (!p) return; if (what === 'poison' || what === 'all') { p.poisonT = 0; p.poisonDmg = 0; p.poisonTick = 0; }
    if ((what === 'dry' || what === 'all') && p.dry > 0) { p.max_hp += p.dry; p.dry = 0; } },
  /* each step: poison bites every tick while it lasts (the player piece hears `poison`), then wears off */
  updateStatus(dt) { const p = this.player; if (!p || !(p.poisonT > 0) || p.hp <= 0) return; p.poisonT -= dt; p.poisonTick -= dt;
    if (p.poisonTick <= 0) { p.poisonTick += CFG.STATUS.tick; this.emit('poison', 'player', { amount: p.poisonDmg, left: Math.max(0, Math.ceil(p.poisonT)) }, p); }
    if (p.poisonT <= 0) this.cure('poison'); },
  /* the statuses on the player now, for the HUD: each { kind, text } */
  statusList() { const p = this.player, out = []; if (!p) return out; if (p.poisonT > 0) out.push({ kind: 'poison', text: Math.ceil(p.poisonT) + 's' }); if (p.dry > 0) out.push({ kind: 'dry', text: '-' + p.dry }); return out; },
});
