// Quests, the Bridge Ogre and the saved run, as engine. Where each giver's quest stands (its item and count are the giver's piece
// values: quest_item, quest_count, needs_sword), taking the quest's things out of the bag, the quests under way for the HUD; the Bridge
// Ogre placed in the river beside the bridge, and its slam (a ring on the ground for slam_warn seconds, then the blow, sent as `slam`);
// the run saved each time the player walks into town (and on pause), and restored by Continue on the title. What a giver says and pays
// and what the ogre does are in their pieces (js/pieces/group-quest.js, baker.js, miller.js, ogre.js).
Object.assign(World, {
  quests: {}, slain: [], taken: [], wasAt: 'town', questBase: {}, charted: [], // questBase: a foe quest's kill count when it was taken; charted: the areas whose far end the player reached

  /* ---- quests ---- */
  /* where a giver's quest stands: none (no quest), locked (not yet: the miller wants the player armed, the elder the miller's quest
     done first: needs_quest), offer (a "!" over them),
     active, ready (its things are in the bag: a "?"), done */
  questStage(o) { if (!this.hasQuest(o) || !this.player) return 'none'; const k = this.giverKey(o), q = this.quests[k];
    if (q === 'done') return 'done'; if (q === 'active') return this.questHave(o, k) >= o.quest_count ? 'ready' : 'active';
    if (o.needs_quest && this.quests[o.needs_quest] !== 'done') return 'locked'; return o.needs_sword && !this.player.gear.weapon ? 'locked' : 'offer'; },
  /* a giver's quest is one of three kinds, by its piece's values: things to bring (quest_item), foes to kill once it is taken (quest_foe:
     the gravedigger's ghosts), or places to reach (quest_places, area keys: the cartographer's far ends, charted in World.charted) */
  hasQuest(o) { return !!(o && (o.quest_item || o.quest_foe || o.quest_places)); },
  /* how far a quest has come: the things in the bag, the kills of its foe since it was taken (World.questBase keeps the count then), or
     how many of its places have been charted */
  questHave(o, k) { if (o.quest_foe) return Math.max(0, (this.player.kills[o.quest_foe] || 0) - (this.questBase[k] || 0));
    if (o.quest_places) return String(o.quest_places).split(' ').filter(a => this.charted.includes(a)).length; return this.countItem(o.quest_item); },
  /* what a quest wants, for the quest log: its piece's quest_want words, else the name of its item */
  questWant(o) { return o.quest_want || (Events.values(o.quest_item) || {}).title || o.quest_item; },
  giverKey(o) { const t = this.town.find(t => t.obj === o); return t ? t.key : null; },
  /* how many of an item the bag holds, stacks counted */
  countItem(key) { let n = 0; for (const x of this.player.bag) if (x && x.key === key) n += x.count || 1; return n; },
  /* the TakeItems function: n of an item leave the bag (from its stacks, first slot first) */
  takeItems(key, n) { const bag = this.player.bag; for (let i = 0; i < bag.length && n > 0; i++) { const x = bag[i]; if (!x || x.key !== key) continue;
      const k = Math.min(n, x.count || 1); x.count = (x.count || 1) - k; n -= k; if (x.count <= 0) bag[i] = null; } },
  /* the StartQuest and FinishQuest functions: the giver's quest is under way / done (done sends `quest-done` to the giver for its reward) */
  startQuest(o) { const k = this.giverKey(o); if (!k || this.quests[k]) return; this.quests[k] = 'active'; if (o.quest_foe) this.questBase[k] = this.player.kills[o.quest_foe] || 0;
    this.emit('quest-start', k, { quest: k }, o); this.save(); }, /* the giver hears `quest-start` (a City giver opens the gate its quest leads through) */
  finishQuest(o) { const k = this.giverKey(o); if (!k || this.quests[k] === 'done') return; this.quests[k] = 'done'; this.emit('quest-done', k, { quest: k }, o); this.save(); },
  /* the DropForQuest function: one of the item drops from the thing, but only while a quest under way wants more of it than the bag and
     the ground already hold (the merchant's ledger from a goblin; later the captain's stingers) */
  dropForQuest(key, from) { if (!key || !from || !this.player) return; let want = 0;
    for (const t of this.town) { const o = t.obj; if (o.quest_item === key && this.quests[t.key] === 'active') want += o.quest_count; }
    const have = this.countItem(key) + this.items.filter(it => it.key === key).length; if (want > have) this.drop(key, 1, from); },
  /* the quests under way, for the HUD: its title, how many of its things the bag holds and how many it wants */
  /* the quest log's lists: every quest under way (who gave it, what it wants, how many the bag holds, what it pays, ready when it can be
     handed in) and every quest done, in the order of the townsfolk */
  questLog() { const active = [], done = [], name = k => (Events.values(k) || {}).title || k;
    for (const t of this.town) { const o = t.obj, q = this.quests[t.key]; if (!this.hasQuest(o) || !q) continue;
      const e = { key: t.key, title: o.quest_title || t.key, giver: t.key, want: this.questWant(o), need: o.quest_count, have: Math.min(o.quest_count, this.questHave(o, t.key)), gold: o.reward_gold || 0, fame: o.reward_fame || 0 };
      e.ready = e.have >= e.need; (q === 'done' ? done : active).push(e); }
    return { active, done, keys: this.player.keys.map(name) }; }, /* keys: the names of the key items carried (the key to the city) */
  questList() { const out = []; for (const t of this.town) if (this.quests[t.key] === 'active') { const o = t.obj; out.push({ title: o.quest_title || t.key, have: Math.min(o.quest_count, this.questHave(o, t.key)), need: o.quest_count }); } return out; },

  /* ---- gifts: a giver's piece may hand the player a key item (its gift_item) once a foe is slain (its gift_after): the baker's key to the
     city once the ogre is dead. A key item (its piece's slot 'key') takes no bag slot: it is kept in player.keys, listed in the quest log
     and saved with the run. What the giver says, and what the key does on being got, are in their pieces (group-quest.js, city-key.js) ---- */
  /* where a giver's gift stands: none (no gift), waiting (its foe still lives), ready (a "!" over them), given */
  giftStage(o) { if (!o || !o.gift_item || !this.player) return 'none'; if (this.player.keys.includes(o.gift_item)) return 'given'; return this.slain.includes(o.gift_after) ? 'ready' : 'waiting'; },
  /* the GiveKey function: the key item is the player's (once), its piece hears `got`, and the run is saved */
  giveKey(key) { const p = this.player; if (!key || !p || p.keys.includes(key)) return; p.keys.push(key); this.emit('got', key, { by: 'player' }, this.makeItem(key)); this.save(); },

  /* ---- the Bridge Ogre: wades in the river just below the bridge, on the town's half of the water ---- */
  genLair() { if (this.slain.includes('ogre')) return; const L = CFG.LAIR, b = this.bridge, y = b.y + b.w / 2 + L.below, x = this.riverX(y) - this.river.side * CFG.WORLD.riverW * L.toBank;
    this.spawnFoe('ogre', x, y, { x, y }); },
  /* its guard dead, the bridge is open (World.sealed reads the slain): the miller hears `bridge-open` (js/pieces/miller.js) */
  openBridge() { const m = this.town.find(t => t.key === 'miller'); if (m) this.emit('bridge-open', m.key, {}, m.obj); },
  /* the Studio's jump (and ?at=ogre): the player, with a sword, on the bank beside the ogre's lair */
  toLair() { const o = this.foes.find(f => f.key === 'ogre'), p = this.player; if (!o) return; if (!p.gear.weapon) this.giveItem('twig-sword');
    p.x = o.obj.home.x - this.river.side * (CFG.WORLD.riverW * 0.5 + CFG.LAIR.stand); p.y = o.obj.home.y; p.face = Math.atan2(o.obj.y - p.y, o.obj.x - p.x); Stage.focus.x = p.x; Stage.focus.y = p.y; },
  /* the Slam function: the foe stops, a ring of `radius` shows on the ground `ahead` of it for `warn` seconds, then the blow lands */
  slam(o, radius, warn, ahead) { if (o.slamT > 0 || o.knockT > 0) return false; o.slamT = warn; o.slamWarn = warn; o.slamR = radius; o.slamX = o.x + Math.cos(o.face) * ahead; o.slamY = o.y + Math.sin(o.face) * ahead; return true; },
  /* a step of a slam winding up: when the warning runs out the foe hears `slam`, with hit yes when the player is inside the ring */
  stepSlam(f, dt) { const o = f.obj, p = this.player; o.slamT -= dt; o.face = Math.atan2(o.slamY - o.y, o.slamX - o.x) || o.face;
    if (o.slamT > 0) return; o.slamT = 0; o.slamAfter = CFG.FOE.slamAfter; const hit = Math.hypot(p.x - o.slamX, p.y - o.slamY) < o.slamR + p.radius;
    Stage.burst(o.slamX, o.slamY, CFG.PAL.path[0], CFG.FOE.slamDust); this.emit('slam', f.key, { hit: hit ? 'yes' : 'no' }, o); },

  /* ---- experience: a kill's xp, less for each one of that kind killed before (never under CFG.XP.floor of it, never under 1);
     passing a threshold in CFG.XP.levels tells the player piece 'levelup' (js/pieces/player.js) ---- */
  giveXp(key, amount) { const p = this.player, X = CFG.XP; if (!p || amount <= 0) return; const n = p.kills[key] || 0; p.kills[key] = n + 1; for (const o of this.worn()) this.emit('slay', o.key, { foe: key }, o); /* each worn thing hears of the kill (the Ring of the Dead King drinks from it) */
    const got = Math.max(1, Math.round(amount * Math.max(X.floor, Math.pow(X.falloff, n)))); p.xp += got; Game.msg('+' + got + ' xp', X.color);
    while (p.level <= X.levels.length && p.xp >= X.levels[p.level - 1]) { p.level++; this.emit('levelup', 'player', { level: p.level }, p); } },
  /* how much a level up adds to the most hit points: CFG.XP.hp, plus CFG.XP.strHp for each point of strength (1 until attributes come) */
  levelHp() { const X = CFG.XP; return X.hp + Math.round(X.strHp * (this.player.strength || 1)); },
  /* the experience bar's share: how far from this level's threshold to the next (full at the last level) */
  xpShare() { const p = this.player, L = CFG.XP.levels, lo = L[p.level - 2] || 0, hi = L[p.level - 1]; return hi ? U.clamp((p.xp - lo) / (hi - lo), 0, 1) : 1; },

  /* ---- the saved run: walking into town saves it; Continue on the title brings it back ---- */
  /* each step: the moment the player walks into town the run is saved */
  /* the safe places a run is saved on arriving: the town, the City (Highcrest, any gate) and the Palace's throne hall; null elsewhere */
  safePlace() { if (this.inTown()) return 'town'; const a = this.area(); return a && (a.kind === 'city' || a.kind === 'palace') ? a.kind : null; },
  watchTown() { const at = this.safePlace(); if (at && at !== this.wasAt && this.save()) Game.msg('Run saved', CFG.QUEST.saved); this.wasAt = at; },
  save() { const p = this.player; if (!p || p.hp <= 0 || typeof Save === 'undefined') return false; const it = o => o ? { key: o.key, count: o.count || 1 } : null;
    return Save.write({ seed: this.seed, gold: p.gold || 0, fame: p.fame || 0, hp: p.hp, max_hp: p.max_hp, xp: p.xp || 0, level: p.level || 1, kills: Object.assign({}, p.kills), points: p.points || 0, dry: p.dry || 0, attrs: Object.fromEntries(this.ATTRS.map(k => [k, this.attr(k)])), gear: Object.fromEntries(this.SLOTS.map(s => [s, it(p.gear[s])])), bag: p.bag.map(it),
      keys: p.keys.slice(), passed: this.passed.slice(), gates: this.gatesOpen.slice(), quests: Object.assign({}, this.quests), base: Object.assign({}, this.questBase), charted: this.charted.slice(), unearthed: this.unearthed.slice(), slain: this.slain.slice(), taken: this.taken.slice(), opened: this.opened.slice(), door: this.doorOpen, palace: this.palaceIn, at: this.safePlace() || 'town', fog: this.fogSave() }); }, /* at: the safe place it was saved in, where Continue puts the player back; base, charted: the foe quests' kill counts when taken and the far ends reached; unearthed: the buried chests dug up; opened: the cave's chests opened; door: the boss door open; passed, gates: the City's gates the guards let the player through, and the outer gates opened; fog: what has been seen (js/fog.js) */
  /* the saved run's player: gold, fame, experience, level and kills of each kind, attributes and unspent points, hit points (and the most it had), the bag and the worn gear (each item a fresh copy of its piece) */
  applySave(d) { const p = this.player, make = s => { if (!s || !s.key) return null; const o = this.makeItem(s.key); o.count = s.count || 1; return o; };
    p.gold = d.gold || 0; p.fame = d.fame || 0; p.xp = d.xp || 0; p.level = d.level || 1; p.kills = Object.assign({}, d.kills); p.points = d.points || 0; p.keys = (d.keys || []).slice(); /* the key items carried */ p.dry = d.dry || 0; /* desiccation still on (max_hp is saved lowered) */ for (const k of this.ATTRS) p[k] = (d.attrs && d.attrs[k]) || 1; if (d.max_hp) p.max_hp = d.max_hp; /* levels raised it */ p.hp = d.max_hp ? U.clamp(Math.round(d.hp) || p.max_hp, 1, p.max_hp) : p.max_hp; /* a save from before hit points (hearts, no max_hp) comes back at full health */ Game.score = p.fame;
    for (const s of this.SLOTS) p.gear[s] = make(d.gear && d.gear[s]); (d.bag || []).slice(0, p.bag.length).forEach((s, i) => { p.bag[i] = make(s); }); },
  /* the Studio's jump (and ?at=tree): a Twig Sword in hand, just south of a forest tree that has just been shaken, berries at its foot */
  toTree() { const p = this.player, J = CFG.TREE_JUMP, t = this.trees.find(t => Math.hypot(t.x, t.y) > J.away && !this.trees.some(o => o !== t && Math.hypot(o.x - t.x, o.y - t.y) < J.clear)) || this.trees.find(t => Math.hypot(t.x, t.y) > J.away); if (!t) return; p.gear.weapon = p.gear.weapon || this.makeItem('twig-sword');
    p.x = t.x; p.y = t.y + J.stand; p.face = -Math.PI / 2; Stage.focus.x = p.x; Stage.focus.y = p.y; this.hitThing({ key: 'tree', obj: t }, 1, 'sword'); this.drop('berry', J.berries, t); },
  /* the Studio's jump (and ?at=well): the player hurt, with gold for a drink and fame below zero, just south of the well */
  toWell() { const p = this.player, J = CFG.WELL_JUMP; p.hp = J.hp; p.gold = J.gold; p.fame = J.fame; Game.score = p.fame; p.x = this.well.x; p.y = this.well.y + J.stand; p.face = -Math.PI / 2; Stage.focus.x = p.x; Stage.focus.y = p.y; },
  /* the Studio's jump (and ?at=bakery): the baker's quest done (the bakery open), gold in hand, the player in front of the baker */
  toBakery() { const t = this.town.find(t => t.key === 'baker'), p = this.player, J = CFG.BAKERY_JUMP; if (!t) return; this.quests.baker = 'done'; p.gold = J.gold;
    p.x = t.obj.x + Math.cos(t.obj.face) * J.stand; p.y = t.obj.y + Math.sin(t.obj.face) * J.stand; p.face = t.obj.face + Math.PI; Stage.focus.x = p.x; Stage.focus.y = p.y; },
  /* the Studio's jump (and ?at=quests): the baker's quest done, the miller's ready to hand in (the tusk in the bag), the elder's under way */
  toQuests() { if (!this.player.gear.weapon) this.giveItem('twig-sword'); Object.assign(this.quests, { baker: 'done', miller: 'active', elder: 'active' }); if (!this.countItem('ogre-tusk')) this.giveItem('ogre-tusk'); },
  /* Continue: the same world from the saved seed, with the saved quests, the bosses slain and the lost gear already found */
  restore(d) { this.reset(d.seed, d); this.resumeAt(d.at); },
  /* Continue from a run saved in the City (on its square, south of the fountain) or the Palace (inside its doors, if the guards let the player in); else the town, where reset puts them */
  resumeAt(at) { const a = this.areas.find(x => x.kind === at); if (!a || (at !== 'city' && at !== 'palace') || (at === 'palace' && !this.palaceIn)) return;
    if (at === 'city') this.placePlayer(a.cx, a.cy + CFG.CITY.resume, -Math.PI / 2); else this.enterArea('palace'); this.wasAt = at; },
});
