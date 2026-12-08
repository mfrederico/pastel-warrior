// The screens (title, play, paused, game over) and the boot. Each scene is a plain object the kit's Game runs: enter, update(dt),
// draw(ctx), and bot(dt) for soak tests. The boot at the bottom waits for three.js, builds the stage, wires the pieces' events
// (assets/events-vocab.json, js/pieces/) and starts the kit's Game. Every input is an action from CFG.CONTROLS (js/controls.js).
/* the phone's play buttons (FIRE, HIT, USE, MAP) show only in play: on a menu they would sit over its buttons and catch their taps */
const playButtons = on => { for (const b of TOUCH.buttons) if (['fire', 'attack', 'use', 'map'].includes(b.id)) b.hidden = !on; };
const Scenes = {
  // the title: PLAY; with a saved run, CONTINUE (confirm: Space / Enter, or a tap) and NEW RUN (N, or a tap) instead; the sound switch
  title: {
    t: 0, enter() { this.t = 0; playButtons(false); Save.load(); if (!World.player) World.reset(); Music.start('title'); },
    update(dt) { this.t += dt; World.t += dt; const saved = Save.has();
      const at = new URLSearchParams(location.search).get('at'); /* screenshots: ?at=ogre goes straight to the ogre, ?at=wolf beside a thornwolf, ?at=forge to the forge, ?at=<sword> with that sword in hand */
      if (at === 'ogre' || at === 'wolf') { Game.go('play'); return; } if (at === 'forge') { Game.go('play'); World.toForge(); Game.go('shop', { tab: 'forge' }); return; }
      if (at && World.recipe(at)) { Game.go('play'); World.toForge(at); return; }
      if (at === 'bakery') { Game.go('play'); World.toBakery(); Game.go('shop', { seller: 'baker' }); return; } /* ?at=bakery: the bakery open, its quest done, gold in hand */
      if (at === 'tree') { Game.go('play'); World.toTree(); return; } /* ?at=tree: a sword in hand beside a tree just shaken, berries falling */
      if (at === 'well') { Game.go('play'); World.toWell(); return; } /* ?at=well: hurt beside the well, gold in hand, fame below zero */
      if (at === 'cavemap') { Game.go('play'); World.toCave(false); World.fogStep(); Game.go('map'); return; } /* ?at=cavemap: the big map in the cave */
      if (at === 'map') { Game.go('play'); World.toMap(); Game.go('map'); return; } /* ?at=map: the big map, quests marked, the paths and the cave mouth seen */
      if (at === 'quests') { Game.go('play'); World.toQuests(); Game.go('quests'); return; } /* ?at=quests: the quest log with quests under way, one ready, one done */
      if (at === 'levelup') { Game.go('play'); World.toLevelUp(); Game.go('levelup'); return; } /* ?at=levelup: level 2 reached, its point to spend */
      if (at === 'items') { Game.go('play'); World.toItems(); return; } /* ?at=items: one of each item lying on the ground beside the player (T45) */
      if (at === 'names') { Game.go('play'); World.toNames(); Game.go('bag'); return; } /* ?at=names: the bag open on the longest names */
      if (at === 'food') { Game.go('play'); World.toFood(); Game.go('bag'); return; } /* ?at=food: the bag open on food, the player hurt */
      if (at === 'seaside') { Game.go('play'); World.toSeaside(); return; } /* ?at=seaside: on the Seaside's sand with a sword */
      if (at === 'seamap') { Game.go('play'); World.toSeaside(); Game.go('map'); return; } /* ?at=seamap: the big map at the Seaside */
      if (at === 'city') { Game.go('play'); World.toCity(); return; } /* ?at=city: on the road outside the City's south gate, its guards ahead, no key */
      if (at === 'scholar') { Game.go('play'); World.toScholar(); return; } /* ?at=scholar: before the scholar with the sealed scroll */
      if (at === 'scholarread') { Game.go('play'); World.toScholarRead(); return; } /* ?at=scholarread: the scroll just read */
      if (at === 'highcrest') { Game.go('play'); World.toHighcrest(); return; } /* ?at=highcrest: in the City's square with the key to the city */
      if (at === 'armoury' || at === 'citybakery') { const k = at === 'armoury' ? 'armourer' : 'city-baker'; Game.go('play'); World.toCityShop(k); Game.go('shop', { seller: k }); return; } /* ?at=armoury, ?at=citybakery: a City stall's shop open, gold in hand */
      if (at === 'citymap') { Game.go('play'); World.toHighcrest(); World.fogStep(); Game.go('map'); return; } /* ?at=citymap: the big map in the City */
      if (at === 'desert') { Game.go('play'); World.toDesert(); return; } /* ?at=desert: just arrived in the Desert */
      if (at === 'lakebed') { Game.go('play'); World.toLakebed(); return; } /* ?at=lakebed: on the old lakebed, beside the buried chest */
      if (at === 'scabbard') { Game.go('play'); World.toScabbard(); return; } /* ?at=scabbard: the scabbard shown to the armourer */
      if (at === 'scorpion') { Game.go('play'); World.toDesertFoe('scorpion'); return; } /* ?at=scorpion: near a scorpion */
      if (at === 'wraith') { Game.go('play'); World.toDesertFoe('dust-wraith'); return; } /* ?at=wraith: near a dust wraith */
      if (at === 'graveyard') { Game.go('play'); World.toGraveyard(); return; } /* ?at=graveyard: just arrived in the Graveyard */
      if (at === 'ghost' || at === 'ghoul' || at === 'skeleton') { Game.go('play'); World.toGraveFoe(at); return; } /* ?at=ghost, ?at=ghoul, ?at=skeleton: near one of the Graveyard's foes */
      if (at === 'catacomb') { Game.go('play'); World.toCatacomb(); return; } /* ?at=catacomb: before the catacomb's entrance */
      if (at === 'marsh') { Game.go('play'); World.toMarsh(); return; } /* ?at=marsh: just arrived in the Sunken Marsh */
      if (at === 'frog' || at === 'wisp') { Game.go('play'); World.toMarshFoe(at === 'frog' ? 'bog-frog' : 'will-o-wisp'); return; } /* ?at=frog, ?at=wisp: before the nearest one */
      if (at === 'shrine') { Game.go('play'); World.toShrine(); return; } /* ?at=shrine: before the drowned shrine's altar */
      if (at === 'sheathe') { Game.go('play'); World.toSheathe(); return; } /* ?at=sheathe: the blade just drawn, the scabbard in the bag */
      if (at === 'marshmap') { Game.go('play'); World.toMarsh(); World.fogStep(); Game.go('map'); return; } /* ?at=marshmap: the big map in the Marsh */
      if (at === 'boots') { Game.go('play'); World.toBoots(); return; } /* ?at=boots: walking north over the Pass's drifts in boots */
      if (at === 'pass') { Game.go('play'); World.toPass(); return; } /* ?at=pass: just arrived in the Frostpine Pass */
      if (at === 'icewolf') { Game.go('play'); World.toPassFoe('ice-wolf'); return; } /* ?at=icewolf: before the ice wolf nearest the way in */
      if (at === 'troll') { Game.go('play'); World.toTroll(); return; } /* ?at=troll: in the lair, before the Frost Troll */
      if (at === 'trolldrop') { Game.go('play'); World.toTrollDrop(); return; } /* ?at=trolldrop: the Frost Troll just slain, the War Banner lying there */
      if (at === 'ice') { Game.go('play'); World.toIce(); return; } /* ?at=ice: on the track before a sheet of ice */
      if (at === 'passmap') { Game.go('play'); World.toPass(); World.fogStep(); Game.go('map'); return; } /* ?at=passmap: the big map in the Pass */
      if (at === 'palaceshut') { Game.go('play'); World.toPalaceShut(); return; } /* ?at=palaceshut: before the Palace's guards with none of what they ask for */
      if (at === 'palace') { Game.go('play'); World.toPalace(); return; } /* ?at=palace: before the guards with the scroll read, the sheathed blade and the banner */
      if (at === 'palacein') { Game.go('play'); World.toPalaceIn(); return; } /* ?at=palacein: just come into the throne hall */
      if (at === 'emperor') { Game.go('play'); World.toEmperor(); return; } /* ?at=emperor: before the Emperor */
      if (at === 'emperortalk') { Game.go('play'); World.toEmperorTalk(); return; } /* ?at=emperortalk: the Emperor's challenge just given */
      if (at === 'army') { Game.go('play'); World.toArmy(); return; } /* ?at=army: the Emperor's challenge taken, just come out before the north gate (the army musters) */
      if (at === 'armywave') { Game.go('play'); World.toArmyWave(); return; } /* ?at=armywave: the first wave marching out of the camp */
      if (at === 'shield') { Game.go('play'); World.toShield(); return; } /* ?at=shield: a soldier before the player, his shield raised for a bash */
      if (at === 'warlord') { Game.go('play'); World.toWarlord(); return; } /* ?at=warlord: every wave beaten, the Warlord riding out */
      if (at === 'victory') { Game.go('play'); World.toVictory(); return; } /* ?at=victory: the Warlord struck down, the victory screen a moment later */
      if (at === 'armymap') { Game.go('play'); World.toArmy(); World.fogStep(); Game.go('map'); return; } /* ?at=armymap: the big map at the North Gate */
      if (at === 'palacemap') { Game.go('play'); World.toPalaceIn(); World.fogStep(); Game.go('map'); return; } /* ?at=palacemap: the big map in the throne hall */
      if (at === 'catacombs') { Game.go('play'); World.toCatacombs(); return; } /* ?at=catacombs: just come down into the catacomb */
      if (at === 'king') { Game.go('play'); World.toKing(); return; } /* ?at=king: in the King's hall, before the Skeleton King */
      if (at === 'kingdrop') { Game.go('play'); World.toKingDrop(); return; } /* ?at=kingdrop: the Skeleton King just slain, his ring and the scroll lying there */
      if (at === 'catamap') { Game.go('play'); World.toCatacombs(); World.fogStep(); Game.go('map'); return; } /* ?at=catamap: the big map in the catacomb */
      if (at === 'gravemap') { Game.go('play'); World.toGraveyard(); World.fogStep(); Game.go('map'); return; } /* ?at=gravemap: the big map in the Graveyard */
      if (at === 'status') { Game.go('play'); World.toStatus(); return; } /* ?at=status: poisoned and desiccated, the HUD's icons showing */
      if (at === 'citygates') { Game.go('play'); World.toCityGates(); return; } /* ?at=citygates: the City's east and north gates opened by the gravedigger's and the cartographer's quests */
      if (at === 'cairn') { Game.go('play'); World.toCairn(); return; } /* ?at=cairn: by the Seaside's far-end cairn, about to chart it */
      if (at === 'pier') { Game.go('play'); World.toPier(); return; } /* ?at=pier: at the end of the Seaside's pier */
      if (at === 'fishing') { Game.go('play'); World.toFishing(); return; } /* ?at=fishing: at the pier's end, a sea bream on the line, reeling */
      if (at === 'cave' || at === 'golem') { Game.go('play'); World.toCave(at === 'golem'); return; } /* ?at=cave: in the cave with a good sword; ?at=golem: at the boss */
      if (saved && (Controls.once('confirm') || Input.tapped(this.contRect()))) { Game.go('play', { save: Save.data }); return; }
      if ((saved ? Controls.once('newrun') : Controls.once('confirm')) || Input.tapped(this.playRect())) { Game.go('play'); return; }
      if (Controls.once('sound') || Input.tapped(this.soundRect())) Settings.toggleSound(); },
    contRect() { return { x: Game.W / 2 - 120, y: CFG.H / 2 + 60, w: 240, h: 60 }; },
    playRect() { return Save.has() ? { x: Game.W / 2 - 100, y: CFG.H / 2 + 134, w: 200, h: 44 } : { x: Game.W / 2 - 120, y: CFG.H / 2 + 60, w: 240, h: 60 }; },
    soundRect() { return { x: Game.W / 2 - 90, y: CFG.H / 2 + (Save.has() ? 196 : 140), w: 180, h: 40 }; },
    draw(c) {
      Render.stage(c); c.fillStyle = 'rgba(255,240,250,0.35)'; c.fillRect(0, 0, Game.W, CFG.H);
      Draw.text('PASTEL WARRIOR', Game.W / 2, CFG.H / 2 - 70, 72, '#ff9fc4', 'center');
      Draw.text('From beggar to hero of Puddlebrook', Game.W / 2, CFG.H / 2 - 10, 22, '#7d6b99', 'center');
      if (Game.best > 0) Draw.text('Best fame ' + Game.best, Game.W / 2, CFG.H / 2 + 30, 18, '#a48ad6', 'center');
      const r = this.playRect(), d = Save.data;
      if (d) { const cr = this.contRect(); Draw.button(cr.x + cr.w / 2, cr.y + cr.h / 2, cr.w, cr.h, 'CONTINUE', '#c9b6ff', '#4a3a66');
        Draw.text('★ ' + (d.fame || 0) + '  ·  ' + (d.gold || 0) + ' gold  ·  saved ' + Save.when(), Game.W / 2, cr.y + cr.h + 22, 15, '#7d6b99', 'center');
        Draw.button(r.x + r.w / 2, r.y + r.h / 2, r.w, r.h, 'NEW RUN', 'rgba(255,255,255,0.8)', '#6b5a86', 17); }
      else Draw.button(r.x + r.w / 2, r.y + r.h / 2, r.w, r.h, 'PLAY', '#c9b6ff', '#4a3a66');
      const s = this.soundRect(); Draw.button(s.x + s.w / 2, s.y + s.h / 2, s.w, s.h, Settings.data.sound ? 'SOUND ON' : 'SOUND OFF', 'rgba(255,255,255,0.7)', '#6b5a86', 15);
    },
    bot(dt) { if (this.t > 0.5) Input.tapKey('Space'); },
  },
  play: {
    /* a new run (its old save is gone), or the saved run continued: the same world from its seed, with its gold, bag, gear and quests */
    enter(a) { Game.score = 0; Game.msgs = []; playButtons(true); if (a && a.save) World.restore(a.save); else { Save.clear(); World.reset(); }
      const at = new URLSearchParams(location.search).get('at'); if (at === 'ogre') World.toLair(); if (at === 'wolf') World.toWolf(); }, /* ?at=ogre: straight to the Bridge Ogre, ?at=wolf: beside a thornwolf (screenshots) */
    update(dt) { if (Controls.once('pause')) { Game.go('paused'); return; } if (Controls.once('bag') || Input.tapped(Render.bagRect())) { Game.go('bag'); return; }
      if (Controls.once('quests') || Input.tapped(Render.questsRect())) { Game.go('quests'); return; }
      if (Controls.once('map')) { Game.go('map'); return; } World.update(dt);
      if (World.player.points > 0 && !World.banner && World.player.hp > 0 && Game.state === 'play') Game.go('levelup'); }, /* a point to spend: the level-up screen, once the banner has shown */
    draw(c) { Render.world(c); Render.hud(c); },
    bot(dt) { World.bot(dt); },
  },
  paused: {
    enter() { playButtons(false); World.save(); }, /* pausing saves the run too */
    update(dt) { if (Controls.once('pause') || Controls.once('confirm') || Input.taps.length) Game.go('play_resume'); },
    draw(c) { Render.world(c); c.fillStyle = 'rgba(80,60,110,0.45)'; c.fillRect(0, 0, Game.W, CFG.H); Draw.text('PAUSED', Game.W / 2, CFG.H / 2, 56, '#fff', 'center');
      if (Save.has()) Draw.text('Game saved ' + Save.when(), Game.W / 2, CFG.H / 2 + 44, 18, '#f1e8ff', 'center'); },
    bot(dt) { Input.tapKey('KeyP'); },
  },
  // a seller's shop over the paused world: the smith's (THE SMITH'S FORGE), the baker's (THE BAKERY) or a City stall's (THE ARMOURY,
  // THE HIGHCREST OVEN). The seller's piece names its
  // title (shop_title), its stock (stock: the CFG table whose stock it sells) and whether it forges. SHOP: the stock as cards, each
  // item's price its piece's; buying sends `buy` to the seller, whose piece takes the gold and gives the item. FORGE (the smith only):
  // the recipes (CFG.FORGE.recipes), each card a sword with the elements and gold it needs; forging sends `forge` to the smith, whose
  // piece forges it or says what is missing. Up / down (or a tap on a tab) switches tabs; left / right (or a tap on a card) chooses;
  // confirm (Space / Enter) or a tap on BUY / FORGE does it; Esc, E or a tap on LEAVE goes back to play
  shop: {
    t: 0, seller: 'smith', obj: null, sel: 0, ax: 0, ay: 0, tab: 'buy', bought: false,
    enter(a) { this.t = 0; this.bought = false; playButtons(false); this.seller = (a && a.seller) || 'smith';
      this.obj = (a && a.obj) || (World.town.find(t => t.key === this.seller) || {}).obj || Events.values(this.seller); this.setTab(this.forges() && a && a.tab || 'buy'); },
    forges() { return this.obj && this.obj.forges === 'yes'; },
    /* the cards of a tab: item keys (the seller's stock, or the recipes' swords) */
    list(tab) { return (tab || this.tab) === 'forge' ? CFG.FORGE.recipes.map(r => r.sword) : CFG[(this.obj && this.obj.stock) || 'SHOP'].stock; },
    /* gear is sold one of each (OWNED once you have it); food can be bought again and again */
    owned(k) { return !World.isFood(Events.values(k)) && World.owns(k); },
    setTab(tab) { this.tab = tab; const l = this.list(); this.sel = Math.max(0, l.findIndex(k => !this.owned(k))); },
    item() { return this.list()[this.sel]; },
    price(k) { k = k || this.item(); const r = this.tab === 'forge' && World.recipe(k); return r ? r.gold : Events.values(k).price || 0; },
    card(i) { const n = this.list().length, w = 190, g = 16; return { x: Game.W / 2 - (n * w + (n - 1) * g) / 2 + i * (w + g), y: CFG.H / 2 - 130, w, h: 224 }; },
    tabRect(j) { return { x: Game.W / 2 - 150 + j * 156, y: CFG.H / 2 - 198, w: 144, h: 44 }; },
    buyRect() { return { x: Game.W / 2 - 150, y: CFG.H / 2 + 134, w: 140, h: 54 }; },
    leaveRect() { return { x: Game.W / 2 + 10, y: CFG.H / 2 + 134, w: 140, h: 54 }; },
    update(dt) { this.t += dt; World.fadeSays(dt);
      if (Controls.once('pause') || Controls.once('use') || Input.tapped(this.leaveRect())) { Game.go('play_resume'); return; }
      const ay = Math.abs(Controls.axis().y) > 0.5 ? Math.sign(Controls.axis().y) : 0; if (this.forges() && ay && ay !== this.ay) this.setTab(this.tab === 'buy' ? 'forge' : 'buy'); this.ay = ay;
      if (this.forges()) ['buy', 'forge'].forEach((tab, j) => { if (Input.tapped(this.tabRect(j)) && tab !== this.tab) this.setTab(tab); });
      const n = this.list().length, ax = Math.abs(Controls.axis().x) > 0.5 ? Math.sign(Controls.axis().x) : 0; if (ax && ax !== this.ax) this.sel = (this.sel + ax + n) % n; this.ax = ax;
      for (let i = 0; i < n; i++) if (Input.tapped(this.card(i))) this.sel = i;
      if (Controls.once('confirm') || Input.tapped(this.buyRect())) this.buy(); },
    buy() { if (!this.obj || this.owned(this.item())) return;
      if (this.tab === 'forge') World.askForge(this.item(), this.obj); else World.emit('buy', this.seller, { item: this.item(), price: this.price(), room: World.fits(this.item()) ? 'yes' : 'no' }, this.obj); },
    /* can the chosen card be bought or forged now (the BUY / FORGE button lit) */
    ready() { const k = this.item(), r = this.tab === 'forge' && World.recipe(k); if (this.owned(k)) return false; return r ? !World.lacks(r) && World.forgeRoom(r) : (World.player.gold || 0) >= this.price(); },
    draw(c) { Render.world(c); c.fillStyle = 'rgba(80,60,110,0.45)'; c.fillRect(0, 0, Game.W, CFG.H);
      const p = World.player, cx = Game.W / 2, cy = CFG.H / 2, forge = this.tab === 'forge';
      Draw.roundRect(cx - 330, cy - 270, 660, 490, 22, 'rgba(255,248,252,0.96)', 'rgba(107,90,134,0.5)', 3);
      Draw.ink(this.obj.shop_title || 'THE SHOP', cx, cy - 222, 30, '#c2406f', 'center');
      if (this.forges()) ['SHOP', 'FORGE'].forEach((label, j) => { const r = this.tabRect(j), on = (j === 1) === forge; Draw.button(r.x + r.w / 2, r.y + r.h / 2, r.w, r.h, label, on ? '#ffc6dc' : 'rgba(255,255,255,0.8)', on ? '#4a3a66' : '#5e4f78', 17); });
      this.list().forEach((k, i) => { const r = this.card(i), v = Events.values(k), on = i === this.sel, own = this.owned(k), rc = forge && World.recipe(k);
        Draw.roundRect(r.x, r.y, r.w, r.h, 14, on ? '#f1e8ff' : '#ffffff', on ? '#b49ae6' : 'rgba(107,90,134,0.25)', on ? 4 : 2);
        Render.itemIcon(Object.assign({ key: k }, v), r.x + r.w / 2, r.y + 36, 52); /* the item's still 3D picture (its colour square without the stage) */
        Draw.ink(v.title || k, r.x + r.w / 2, r.y + 80, 18, '#33264d', 'center');
        Render.about(v).slice(0, 2).forEach((line, j) => Draw.ink(line, r.x + r.w / 2, r.y + 102 + j * 17, 13, '#463862', 'center'));
        /* a recipe: each element it needs, how many the bag holds of it (green when there are enough) */
        if (rc) Object.keys(rc.needs).forEach((e, j) => { const have = World.countItem(e), need = rc.needs[e];
          Draw.ink((Events.values(e).title || e) + ' ' + Math.min(have, need) + '/' + need, r.x + r.w / 2, r.y + 142 + j * 17, 14, have >= need ? '#2a6b44' : '#9a3c64', 'center'); });
        const py = r.y + r.h - 10;
        if (own) Draw.ink('OWNED', r.x + r.w / 2, py, 17, '#5e4f78', 'center');
        else { Draw.circle(r.x + r.w / 2 - 18, py - 7, 8, CFG.PAL.coin, CFG.PAL.coinEdge, 2); Draw.ink(String(this.price(k)), r.x + r.w / 2 - 4, py, 20, '#7f5a0c'); } });
      Draw.ink('You have ' + (p.gold || 0) + ' gold · bag ' + World.bagFree() + ' free', cx, cy + 120, 17, '#463862', 'center');
      const b = this.buyRect(), ok = this.ready(), l = this.leaveRect();
      Draw.button(b.x + b.w / 2, b.y + b.h / 2, b.w, b.h, forge ? 'FORGE' : 'BUY', ok ? '#c9b6ff' : '#e4dcef', ok ? '#4a3a66' : '#5e4f78');
      Draw.button(l.x + l.w / 2, l.y + l.h / 2, l.w, l.h, 'LEAVE', 'rgba(255,255,255,0.9)', '#33264d');
      if (!Input.touch) Draw.ink((this.forges() ? 'up / down: shop or forge · ' : '') + 'left / right choose · Space ' + (forge ? 'forge' : 'buy') + ' · E leave', cx, cy + 204, 13, '#5e4f78', 'center'); },
    /* the autopilot forges the first sword it can (on the FORGE tab), else buys the first thing it can afford and does not own; at the
       bakery it buys the dearest food it can afford, once; then it leaves */
    bot(dt) { if (this.t < 0.6) return; const fr = this.forges() && World.player.gear.weapon && World.canForge(), gold = World.player.gold || 0, stock = this.list('buy');
      if (fr && this.t < 1.2) { if (this.tab !== 'forge') { this.setTab('forge'); return; } this.sel = this.list().indexOf(fr.sword); Input.tapKey('Space'); return; }
      const can = stock.map((k, i) => i).filter(i => !this.owned(stock[i]) && gold >= (Events.values(stock[i]).price || 0)), food = can.length && World.isFood(Events.values(stock[can[0]]));
      const i = food ? (this.bought ? -1 : can[can.length - 1]) : can.length ? can[0] : -1;
      if (i >= 0 && this.t < 1.2) { if (this.tab !== 'buy') { this.setTab('buy'); return; } this.sel = i; if (food) this.bought = true; Input.tapKey('Space'); } else if (this.t > 1.4) Input.tapKey('Escape'); },
  },
  // the inventory: the 4 worn slots (weapon, armour, ring, boots) on the top row and the 8 bag slots below, over the paused world.
  // Arrows / WASD or a tap choose a slot; E or EQUIP wears it (or takes it off), and on food E, Enter or EAT eats it; X or DROP drops it;
  // V or SELL sells it (in town);
  // I, Esc or CLOSE goes back to play
  bag: {
    t: 0, sel: 4, ax: 0, ay: 0, did: false, eatT: 0,
    enter() { this.t = 0; this.did = false; this.eatT = 0; playButtons(false); const i = World.player.bag.findIndex(Boolean); this.sel = i >= 0 ? i + World.SLOTS.length : 0; },
    count() { return World.SLOTS.length + World.player.bag.length; },
    panel() { return { x: Game.W / 2 - 440, y: CFG.H / 2 - 250, w: 880, h: 500 }; },
    cell(i) { const P = this.panel(), C = 88, G = 12, row = Math.floor(i / 4); return { x: P.x + 36 + (i % 4) * (C + G), y: P.y + 86 + row * (C + G) + (row > 0 ? 34 : 0), w: C, h: C }; },
    btn(j) { const P = this.panel(); return { x: P.x + 480 + j * 128, y: P.y + P.h - 84, w: 116, h: 50 }; },
    closeRect() { const P = this.panel(); return { x: P.x + P.w - 140, y: P.y + 20, w: 116, h: 44 }; },
    /* the character strip under the bag slots: one chip for each attribute */
    chip(i) { const P = this.panel(), w = 97; return { x: P.x + 36 + i * (w + 4), y: P.y + 414, w, h: 46 }; },
    update(dt) { this.t += dt; World.fadeSays(dt);
      if (Controls.once('bag') || Controls.once('pause') || Input.tapped(this.closeRect())) { Game.go('play_resume'); return; }
      const a = Controls.axis(), ax = Math.abs(a.x) > 0.5 ? Math.sign(a.x) : 0, ay = Math.abs(a.y) > 0.5 ? Math.sign(a.y) : 0, n = this.count();
      if (ax && ax !== this.ax) this.sel = (this.sel + ax + n) % n; if (ay && ay !== this.ay) this.sel = U.clamp(this.sel + ay * 4, 0, n - 1); this.ax = ax; this.ay = ay;
      for (let i = 0; i < n; i++) if (Input.tapped(this.cell(i))) this.sel = i;
      const eat = World.isFood(World.itemAt(this.sel)), act = Controls.once('use') || Input.tapped(this.btn(0)) || (eat && Controls.once('confirm'));
      if (act) { if (eat) World.eatAt(this.sel); else World.equipAt(this.sel); }
      if (Controls.once('drop') || Input.tapped(this.btn(1))) World.dropAt(this.sel);
      if (Controls.once('sell') || Input.tapped(this.btn(2))) World.sellAt(this.sel); },
    draw(c) { Render.world(c); c.fillStyle = 'rgba(80,60,110,0.5)'; c.fillRect(0, 0, Game.W, CFG.H);
      const P = this.panel(), p = World.player, S = World.SLOTS, n = this.count();
      Draw.roundRect(P.x, P.y, P.w, P.h, 24, 'rgba(255,248,252,0.97)', 'rgba(107,90,134,0.5)', 3);
      Draw.ink('YOUR BAG', P.x + 36, P.y + 52, 30, '#c2406f');
      /* the character: level and experience by the heading, each attribute and its first effect in the strip under the bag */
      const nx = CFG.XP.levels[(p.level || 1) - 1]; Draw.ink('lv ' + (p.level || 1) + ' · ' + (p.xp || 0) + (nx ? ' / ' + nx : '') + ' xp', P.x + 230, P.y + 50, 18, '#5b36a8');
      World.ATTRS.forEach((k, i) => { const r = this.chip(i), n = World.attrNow(k); Draw.roundRect(r.x, r.y, r.w, r.h, 10, '#f4eefc', 'rgba(107,90,134,0.2)', 2);
        Draw.ink(k.slice(0, 3).toUpperCase() + ' ' + n, r.x + r.w / 2, r.y + 20, 16, '#33264d', 'center'); Render.textW(World.attrLines(k, n)[0], r.x + r.w / 2, r.y + 38, r.w - 8, 10, '#5e4f78', 'center'); });
      Draw.ink('WORN', P.x + 36, P.y + 80, 18, '#5e4f78'); Draw.ink('BAG · ' + World.bagFree() + ' free of ' + p.bag.length, P.x + 36, P.y + 214, 18, '#5e4f78');
      for (let i = 0; i < n; i++) { const r = this.cell(i), o = World.itemAt(i), on = i === this.sel;
        Draw.roundRect(r.x, r.y, r.w, r.h, 12, i < S.length ? '#f4eefc' : '#ffffff', on ? '#c2406f' : 'rgba(107,90,134,0.25)', on ? 5 : 2);
        /* the item's picture (its still 3D model, Render.itemIcon) and its name under it, inside the slot: a name that needs two lines
           ("Ring of the Dead King") gets a smaller picture and the room under it, wrapping and shrinking to fit (Render.textBox) */
        if (o) { const name = o.title || o.key, two = Render.wrap(name, r.w - 12, 13).length > 1, sw = two ? 38 : 48;
          Render.itemIcon(o, r.x + r.w / 2, r.y + (two ? 5 : 9) + sw / 2, sw);
          Render.textBox([name], r.x + r.w / 2, r.y + (two ? 44 : 66), r.w - 12, two ? 40 : 20, 13, 9, '#33264d', 'center');
          if (o.count > 1) Draw.ink('x' + o.count, r.x + r.w - 8, r.y + 24, 16, '#33264d', 'right'); } /* a stack (gel, elements): how many */
        else if (i < S.length) Draw.ink(S[i], r.x + r.w / 2, r.y + r.h / 2 + 6, 17, '#6f6290', 'center'); }
      /* the chosen item: its name, what it does, and what it would sell for */
      /* the details column runs from dx to the panel's right edge less its margin; the name (up to two lines) and what the item does
         (down to the hp line) wrap and shrink to stay in it */
      const o = World.itemAt(this.sel), dx = P.x + 480, dw = P.x + P.w - 36 - dx, smith = World.town.find(t => t.key === 'smith');
      /* its picture, larger, at the column's top right, the name wrapping beside it */
      if (o) { const big = 72; Render.itemIcon(o, dx + dw - big / 2, P.y + 74 + big / 2, big); const th = Render.textBox([o.title || o.key], dx, P.y + 100, dw - big - 8, 66, 26, 15, '#33264d');
        Render.textBox(Render.about(o), dx, P.y + 104 + th, dw, P.y + 288 - (P.y + 104 + th), 17, 12, '#463862');
        const worth = Math.floor((o.price || 0) * (smith ? smith.obj.sell_share : 0)); Draw.ink(World.canSell() ? 'Sells for ' + worth + ' gold' : 'Sell it in a town', dx, P.y + 330, 16, '#5e4f78'); }
      else Draw.ink('An empty slot', dx, P.y + 120, 22, '#6f6290');
      /* the newest line for the player (a food's "You're full"), while it lasts, and the health food would mend */
      const m = Game.msgs.filter(x => x.t > 0).pop(); if (m) { Draw.ctx.globalAlpha = Math.min(1, m.t); Render.textBox([m.text], dx, P.y + 346, dw, 56, 18, 12, CFG.PAL.tellInk); Draw.ctx.globalAlpha = 1; }
      Draw.ink('hp ' + p.hp + ' / ' + p.max_hp, dx, P.y + 300, 16, '#5e4f78');
      const worn = this.sel < S.length, can = !!o, sell = can && World.canSell(), food = World.isFood(o);
      [[food ? 'EAT' : worn ? 'TAKE OFF' : 'EQUIP', can && (food || worn || S.includes(o.slot))], ['DROP', can], ['SELL', sell]].forEach(([label, ok], j) => { const r = this.btn(j); Draw.button(r.x + r.w / 2, r.y + r.h / 2, r.w, r.h, label, ok ? '#c9b6ff' : '#e4dcef', ok ? '#4a3a66' : '#5e4f78', 17); });
      const cr = this.closeRect(); Draw.button(cr.x + cr.w / 2, cr.y + cr.h / 2, cr.w, cr.h, 'CLOSE', 'rgba(255,255,255,0.9)', '#33264d', 17);
      if (!Input.touch) Draw.ink((food ? 'arrows choose · E or Enter eat' : 'arrows choose · E equip') + ' · X drop · V sell · I close', P.x + 36, P.y + P.h - 26, 14, '#5e4f78'); },
    /* the autopilot eats when its health is low and it carries food (CFG.BOT.eatAt), else wears the first thing in the bag that can
       be worn, then closes the bag */
    bot(dt) { if (this.t < 0.5) return; const S = World.SLOTS, p = World.player, i = p.bag.findIndex(o => o && S.includes(o.slot)), f = World.botFood();
      if (f >= 0 && this.t > this.eatT) { this.eatT = this.t + CFG.BOT.eatGap; this.sel = f + S.length; Input.tapKey('KeyE'); return; }
      if (!this.did && i >= 0) { this.did = true; this.sel = i + S.length; Input.tapKey('KeyE'); } else if (this.t > 1.2 && f < 0) Input.tapKey('KeyI'); },
  },
  // the level-up screen, over the paused world, opened by play while a point is unspent: four cards (strength, dexterity,
  // intelligence, charisma), each with its value now and next and what it does. Left / right (or a tap on a card) choose; Space,
  // Enter or E (or a tap on the chosen card again, or on RAISE) spends the point; with none left it goes back to play.
  // For CFG.ATTR.wait seconds it ignores keys and taps, so a press meant for the fight does not spend it
  levelup: {
    t: 0, sel: 0, ax: 0,
    enter() { this.t = 0; this.ax = 0; playButtons(false); },
    panel() { return { x: Game.W / 2 - 440, y: CFG.H / 2 - 240, w: 880, h: 480 }; },
    card(i) { const P = this.panel(), w = 194, g = 14; return { x: P.x + 36 + i * (w + g), y: P.y + 120, w, h: 236 }; },
    raiseRect() { const P = this.panel(); return { x: P.x + P.w / 2 - 100, y: P.y + P.h - 92, w: 200, h: 56 }; },
    update(dt) { this.t += dt; World.fadeSays(dt); if (this.t < CFG.ATTR.wait) return; const A = World.ATTRS, n = A.length;
      const ax = Math.abs(Controls.axis().x) > 0.5 ? Math.sign(Controls.axis().x) : 0; if (ax && ax !== this.ax) this.sel = (this.sel + ax + n) % n; this.ax = ax;
      let take = Controls.once('confirm') || Controls.once('use') || Input.tapped(this.raiseRect());
      for (let i = 0; i < n; i++) if (Input.tapped(this.card(i))) { if (this.sel === i) take = true; this.sel = i; }
      if (!take) return; World.spendPoint(A[this.sel]); this.t = 0; if (!(World.player.points > 0)) Game.go('play_resume'); },
    draw(c) { Render.world(c); c.fillStyle = 'rgba(80,60,110,0.5)'; c.fillRect(0, 0, Game.W, CFG.H);
      const P = this.panel(), p = World.player, ready = this.t >= CFG.ATTR.wait;
      Draw.roundRect(P.x, P.y, P.w, P.h, 24, 'rgba(255,248,252,0.97)', 'rgba(107,90,134,0.5)', 3);
      Draw.ink('LEVEL ' + p.level + '!', P.x + P.w / 2, P.y + 58, 40, '#c2406f', 'center');
      Draw.ink('Choose what to raise · ' + p.points + (p.points > 1 ? ' points' : ' point') + ' to spend · max hp now ' + p.max_hp, P.x + P.w / 2, P.y + 92, 17, '#463862', 'center');
      World.ATTRS.forEach((k, i) => { const r = this.card(i), on = i === this.sel, n = World.attrNow(k), now = World.attrLines(k, n), next = World.attrLines(k, n + 1);
        Draw.roundRect(r.x, r.y, r.w, r.h, 14, on ? '#f1e8ff' : '#ffffff', on ? '#b49ae6' : 'rgba(107,90,134,0.25)', on ? 4 : 2);
        Draw.ink(k.toUpperCase(), r.x + r.w / 2, r.y + 36, 19, '#33264d', 'center');
        Draw.ink(n + '  →  ' + (n + 1), r.x + r.w / 2, r.y + 84, 34, on ? '#5b36a8' : '#5e4f78', 'center');
        now.forEach((line, j) => Draw.ink(line, r.x + r.w / 2, r.y + 120 + j * 20, 13, '#5e4f78', 'center'));
        Draw.ink('then', r.x + r.w / 2, r.y + 172, 12, '#6f6290', 'center');
        next.forEach((line, j) => Draw.ink(line, r.x + r.w / 2, r.y + 194 + j * 20, 14, '#2a6b44', 'center')); });
      const b = this.raiseRect(); Draw.button(b.x + b.w / 2, b.y + b.h / 2, b.w, b.h, 'RAISE ' + World.ATTRS[this.sel].toUpperCase(), ready ? '#c9b6ff' : '#e4dcef', ready ? '#4a3a66' : '#5e4f78', 17);
      if (!Input.touch) Draw.ink('left / right choose · Space, Enter or E raise', P.x + P.w / 2, P.y + P.h - 18, 14, '#5e4f78', 'center'); },
    /* the autopilot raises its lowest attribute (the first of equals, strength first), then goes back to play */
    bot(dt) { if (this.t < CFG.ATTR.wait + 0.2) return; const A = World.ATTRS; this.sel = A.reduce((b, k, i) => World.attr(k) < World.attr(A[b]) ? i : b, 0); Input.tapKey('Space'); },
  },
  // the quest log, in the bag's style over the paused world: the quests under way on the left (who gave each, what it wants, a bar of
  // how many the bag holds, what it pays; green once it can be handed in) and the quests done on the right. Up / down (or a tap on the
  // arrows) scroll when there are more than fit; Q, Esc or CLOSE goes back to play. The quests themselves live in the saved run
  quests: {
    t: 0, top: 0, ay: 0,
    enter() { this.t = 0; this.top = 0; this.ay = 0; playButtons(false); },
    panel() { return { x: Game.W / 2 - 440, y: CFG.H / 2 - 250, w: 880, h: 500 }; },
    closeRect() { const P = this.panel(); return { x: P.x + P.w - 140, y: P.y + 20, w: 116, h: 44 }; },
    /* a row of the left list (a quest under way) and of the right list (a quest done), the i-th shown */
    row(i) { const P = this.panel(); return { x: P.x + 36, y: P.y + 104 + i * 92, w: 468, h: 86 }; },
    doneRow(i) { const P = this.panel(); return { x: P.x + 532, y: P.y + 104 + i * 56, w: 312, h: 48 }; },
    fits() { return 4; }, doneFits() { return 6; },
    /* the first row of a list shown, scrolled by top but never past its last screenful */
    from(list, n) { return Math.min(this.top, Math.max(0, list.length - n)); },
    upRect() { const P = this.panel(); return { x: P.x + 36, y: P.y + P.h - 22 - 20, w: 44, h: 32 }; },
    downRect() { const P = this.panel(); return { x: P.x + 88, y: P.y + P.h - 22 - 20, w: 44, h: 32 }; },
    /* how far the lists can scroll: the longer list's rows past what fits */
    most() { const L = World.questLog(); return Math.max(0, L.active.length - this.fits(), L.done.length - this.doneFits()); },
    update(dt) { this.t += dt; World.fadeSays(dt);
      if (Controls.once('quests') || Controls.once('pause') || Input.tapped(this.closeRect())) { Game.go('play_resume'); return; }
      const a = Controls.axis(), ay = Math.abs(a.y) > 0.5 ? Math.sign(a.y) : 0, most = this.most();
      if (ay && ay !== this.ay) this.top += ay; this.ay = ay;
      if (Input.tapped(this.upRect())) this.top--; if (Input.tapped(this.downRect())) this.top++;
      this.top = U.clamp(this.top, 0, most); },
    draw(c) { Render.world(c); c.fillStyle = 'rgba(80,60,110,0.5)'; c.fillRect(0, 0, Game.W, CFG.H);
      const P = this.panel(), L = World.questLog(), top = this.top;
      Draw.roundRect(P.x, P.y, P.w, P.h, 24, 'rgba(255,248,252,0.97)', 'rgba(107,90,134,0.5)', 3);
      Draw.ink('QUEST LOG', P.x + 36, P.y + 52, 30, '#c2406f');
      Draw.ink('UNDER WAY · ' + L.active.length, P.x + 36, P.y + 90, 18, '#5e4f78'); Draw.ink('DONE · ' + L.done.length, P.x + 532, P.y + 90, 18, '#5e4f78');
      /* the quests under way: title, giver and want, the bar of how many the bag holds, the reward */
      L.active.slice(this.from(L.active, this.fits()), this.from(L.active, this.fits()) + this.fits()).forEach((q, i) => { const r = this.row(i), col = q.ready ? CFG.QUEST.ready : '#c9b6ff';
        Draw.roundRect(r.x, r.y, r.w, r.h, 12, '#ffffff', q.ready ? CFG.QUEST.ready : 'rgba(107,90,134,0.25)', q.ready ? 4 : 2);
        Draw.ink(q.title, r.x + 16, r.y + 28, 20, '#33264d');
        Draw.ink('for the ' + q.giver + ' · bring ' + q.need + ' ' + String(q.want).toLowerCase(), r.x + 16, r.y + 52, 15, '#463862');
        const bx = r.x + 16, by = r.y + 64, bw = r.w - 150; Draw.roundRect(bx, by, bw, 10, 5, '#efe8f8'); if (q.have > 0) Draw.roundRect(bx, by, Math.max(10, bw * q.have / q.need), 10, 5, col);
        Draw.ink(q.have + ' / ' + q.need, bx + bw + 12, by + 10, 15, q.ready ? '#2a6b44' : '#463862');
        Draw.ink((q.gold ? q.gold + ' gold · ' : '') + '★ ' + q.fame, r.x + r.w - 16, r.y + 28, 16, '#7f5a0c', 'right');
        if (q.ready) Draw.ink('Hand it in!', r.x + r.w - 16, r.y + 52, 15, '#2a6b44', 'right'); });
      if (!L.active.length) { Draw.ink('No quest under way.', P.x + 36, P.y + 134, 20, '#6f6290'); Draw.ink('Townsfolk with a ! over their head have one for you.', P.x + 36, P.y + 162, 16, '#5e4f78'); }
      /* the quests done: a tick, the title, the fame it brought */
      L.done.slice(this.from(L.done, this.doneFits()), this.from(L.done, this.doneFits()) + this.doneFits()).forEach((q, i) => { const r = this.doneRow(i);
        Draw.roundRect(r.x, r.y, r.w, r.h, 12, '#f4eefc', 'rgba(107,90,134,0.2)', 2);
        Draw.ink('✓ ' + q.title, r.x + 14, r.y + 31, 17, '#33264d'); Draw.ink('★ ' + q.fame, r.x + r.w - 14, r.y + 31, 15, '#5b36a8', 'right'); });
      if (!L.done.length) Draw.ink('None yet.', P.x + 532, P.y + 134, 20, '#6f6290');
      /* the key items carried (no bag slot: the key to the city), along the foot of the panel */
      if (L.keys.length) Draw.ink('KEYS · ' + L.keys.join(' · '), P.x + 150, P.y + P.h - 26, 17, '#7f5a0c');
      if (this.most() > 0) { const u = this.upRect(), d = this.downRect(); Draw.button(u.x + u.w / 2, u.y + u.h / 2, u.w, u.h, '▲', 'rgba(255,255,255,0.9)', '#33264d', 15); Draw.button(d.x + d.w / 2, d.y + d.h / 2, d.w, d.h, '▼', 'rgba(255,255,255,0.9)', '#33264d', 15); }
      const cr = this.closeRect(); Draw.button(cr.x + cr.w / 2, cr.y + cr.h / 2, cr.w, cr.h, 'CLOSE', 'rgba(255,255,255,0.9)', '#33264d', 17);
      if (!Input.touch) Draw.ink('up / down scroll · Q close', P.x + P.w - 36, P.y + P.h - 26, 14, '#5e4f78', 'right'); },
    /* the autopilot reads the log a moment (CFG.BOT.questLook), then closes it */
    bot(dt) { if (this.t > CFG.BOT.questLook) Input.tapKey('KeyQ'); },
  },
  // the big map (Tab, or the MAP button by touch): the whole area the player is in, over the paused world, with its known places marked
  // (js/minimap.js drawBig). Any key, click or tap closes it, once it has been open a moment (so the Tab that opened it does not)
  map: {
    t: 0, enter() { this.t = 0; playButtons(false); },
    top() { return Input.touch ? CFG.BIGMAP.touchTop : CFG.BIGMAP.top; }, /* on a phone, below the kit's pause and fullscreen buttons */
    rect() { const B = CFG.BIGMAP, top = this.top(); return { x: B.pad, y: top, w: Game.W - B.pad * 2, h: CFG.H - top - B.foot }; },
    update(dt) { this.t += dt; if (this.t < CFG.BIGMAP.wait) return;
      if (Object.keys(Input.pressed).length || Input.taps.length || Controls.btnOnce[0] || Controls.btnOnce[2]) Game.go('play_resume'); },
    draw(c) { Render.world(c); const B = CFG.BIGMAP; c.fillStyle = B.shade; c.fillRect(0, 0, Game.W, CFG.H);
      const ar = World.area(); Draw.text(ar ? ar.mapTitle : World.inCave() ? 'MAP · THE CAVE' : 'MAP · THE FOREST', B.pad, this.top() - 22, 30, '#ff9fc4');
      if (Input.touch) Draw.text('Tap to close', B.pad + 330, this.top() - 24, 18, '#f1e8ff'); else Draw.text('Any key or click closes', Game.W - B.pad, B.top - 24, 16, '#f1e8ff', 'right');
      Minimap.drawBig(c, this.rect());
      Draw.text(World.inCave() || ar ? 'You are the pink dot · the fog is what you have not seen' : 'You are the pink dot · ! a quest to take · ? ready to hand in · ✓ done · the fog is what you have not seen', Game.W / 2, CFG.H - B.foot / 2 + 6, 15, '#f1e8ff', 'center'); },
    /* the autopilot looks a moment (CFG.BOT.mapLook), then closes it */
    bot(dt) { if (this.t > CFG.BOT.mapLook) Input.tapKey('Tab'); },
  },
  // resuming must not call play.enter (which resets the run): a scene that is play without the reset
  play_resume: { enter() { playButtons(true); Game.scene = Scenes.play; Game.state = 'play'; }, update() {}, draw() {} },
  gameover: {
    t: 0, enter() { this.t = 0; playButtons(false); Music.stop(); Save.load(); },
    /* with a saved run: confirm (or a tap on CONTINUE) goes back to the last save, N (or a tap on NEW RUN) starts a new world;
       with none, confirm or any tap begins again */
    update(dt) { this.t += dt; if (this.t <= 0.8) return; const saved = Save.has();
      if (saved && (Controls.once('confirm') || Input.tapped(this.contRect()))) { Game.go('play', { save: Save.data }); return; }
      if (saved ? (Controls.once('newrun') || Input.tapped(this.newRect())) : (Controls.once('confirm') || Input.taps.length)) Game.go('play'); },
    contRect() { return { x: Game.W / 2 - 150, y: CFG.H / 2 + 80, w: 300, h: 50 }; },
    newRect() { return { x: Game.W / 2 - 90, y: CFG.H / 2 + 142, w: 180, h: 40 }; },
    draw(c) { Render.world(c); c.fillStyle = 'rgba(80,60,110,0.55)'; c.fillRect(0, 0, Game.W, CFG.H); Draw.text('YOUR STORY ENDS HERE', Game.W / 2, CFG.H / 2, 56, '#ffb3c9', 'center');
      Draw.text('Fame ' + Game.score + '  ·  Best ' + Game.best, Game.W / 2, CFG.H / 2 + 50, 24, '#fff', 'center');
      if (this.t <= 0.8) return;
      if (!Save.has()) { Draw.text(Input.touch ? 'Tap to begin again' : 'Space to begin again', Game.W / 2, CFG.H / 2 + 92, 18, '#f1e8ff', 'center'); return; }
      const r = this.contRect(), n = this.newRect(), d = Save.data;
      Draw.button(r.x + r.w / 2, r.y + r.h / 2, r.w, r.h, 'CONTINUE FROM SAVE', '#c9b6ff', '#4a3a66');
      Draw.text('★ ' + (d.fame || 0) + '  ·  ' + (d.gold || 0) + ' gold  ·  saved ' + Save.when(), Game.W / 2, r.y - 10, 14, '#f1e8ff', 'center');
      Draw.button(n.x + n.w / 2, n.y + n.h / 2, n.w, n.h, 'NEW RUN', 'rgba(255,255,255,0.8)', '#6b5a86', 17); },
    bot(dt) { if (this.t > 1) Input.tapKey('Space'); },
  },
};

// the victory: the Warlord of the North beaten at the north gate (js/pieces/warlord.js). The fame earned is the score (kept as the best when it beats it), the saved run is
// done with, and the next run is a new world. Confirm (Space / Enter) or a tap begins again
Scenes.win = {
  t: 0, enter() { this.t = 0; playButtons(false); Save.clear(); Game.score = Math.max(0, (World.player && World.player.fame) || 0); Game.setBest(); Music.start('win'); },
  update(dt) { this.t += dt; World.t += dt; if (this.t > 1.2 && (Controls.once('confirm') || Input.taps.length)) Game.go('play'); },
  draw(c) { Render.world(c); c.fillStyle = 'rgba(255,236,246,0.55)'; c.fillRect(0, 0, Game.W, CFG.H);
    Draw.text('HERO OF HIGHCREST', Game.W / 2, CFG.H / 2 - 40, 64, '#ff9fc4', 'center');
    Draw.text('From beggar to legend: the Army of the North is broken.', Game.W / 2, CFG.H / 2 + 8, 22, '#7d6b99', 'center');
    Draw.text('Fame ' + Game.score + '  ·  Best ' + Game.best, Game.W / 2, CFG.H / 2 + 56, 26, '#a48ad6', 'center');
    if (this.t > 1.2) Draw.text(Input.touch ? 'Tap for a new world' : 'Space for a new world', Game.W / 2, CFG.H / 2 + 100, 18, '#7d6b99', 'center'); },
  bot(dt) { if (this.t > 1.5) Input.tapKey('Space'); },
};

/* the Studio's inspect: what is under a point of the canvas, nearest first (each ring at least 22 px as the Studio shows it).
   On a screen (the shop, the bag, the level-up screen, the quest log, the big map, the title, the victory) it is the part of the screen under the point: an item's card or slot is that item, a button
   or the panel is the screen itself. In play it is the things of the world, and the town's landmarks: a house, the well, the bridge. */
window.forgePick = (x, y) => { if (!World.player || !Stage.ok) return [];
  const part = (key, r, title, kind, about) => ({ key, title, kind, about: about || '', rect: { x: r.x, y: r.y, w: r.w, h: r.h }, x: r.x + r.w / 2, y: r.y + r.h / 2, r: Math.max(r.w, r.h) / 2, rank: 0 });
  const inside = r => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h, name = k => Events.values(k).title || k, sc = Game.scene;
  if (sc === Scenes.shop) { const out = [], forge = sc.tab === 'forge';
    sc.list().forEach((k, i) => { const r = sc.card(i); if (inside(r)) out.push(part(k, r, name(k), forge ? 'a sword to forge' : 'an item for sale', forge ? 'Its card on the smith\'s forge: what it needs and what it costs.' : 'Its card in the shop: what it is and its price.')); });
    if (sc.forges()) ['buy', 'forge'].forEach((t, j) => { const r = sc.tabRect(j); if (inside(r)) out.push(part('screen:shop', r, t === 'buy' ? 'The SHOP tab' : 'The FORGE tab', 'a tab')); });
    if (inside(sc.buyRect())) out.push(part('screen:shop', sc.buyRect(), forge ? 'The FORGE button' : 'The BUY button', 'a button'));
    if (inside(sc.leaveRect())) out.push(part('screen:shop', sc.leaveRect(), 'The LEAVE button', 'a button'));
    const P = { x: Game.W / 2 - 330, y: CFG.H / 2 - 270, w: 660, h: 490 }; if (inside(P)) out.push(part('screen:shop', P, sc.seller === 'baker' ? 'The bakery' : 'The smith\'s shop', 'a screen')); return out; }
  if (sc === Scenes.bag) { const out = [];
    for (let i = 0; i < sc.count(); i++) { const r = sc.cell(i), o = World.itemAt(i); if (inside(r) && o) out.push(part(o.key, r, name(o.key), i < World.SLOTS.length ? 'worn: ' + World.SLOTS[i] : 'in the bag')); }
    World.ATTRS.forEach((k, i) => { const r = sc.chip(i); if (inside(r)) out.push(part('screen:bag', r, 'Your ' + k, 'an attribute', 'The character strip: the attribute and what it does now.')); });
    if (inside(sc.closeRect())) out.push(part('screen:bag', sc.closeRect(), 'The close button', 'a button'));
    if (inside(sc.panel())) out.push(part('screen:bag', sc.panel(), 'The bag', 'a screen')); return out; }
  if (sc === Scenes.quests) { const out = [];
    if (inside(sc.closeRect())) out.push(part('screen:quests', sc.closeRect(), 'The close button', 'a button'));
    if (inside(sc.panel())) out.push(part('screen:quests', sc.panel(), 'The quest log', 'a screen')); return out; }
  if (sc === Scenes.levelup) { const out = [];
    World.ATTRS.forEach((k, i) => { const r = sc.card(i); if (inside(r)) out.push(part('screen:levelup', r, 'The ' + k + ' card', 'an attribute', 'Its value now and next, and what it does.')); });
    if (inside(sc.raiseRect())) out.push(part('screen:levelup', sc.raiseRect(), 'The RAISE button', 'a button'));
    if (inside(sc.panel())) out.push(part('screen:levelup', sc.panel(), 'The level-up screen', 'a screen')); return out; }
  if (sc === Scenes.map) return [part('screen:map', sc.rect(), 'The big map', 'a screen')];
  if (sc === Scenes.title) return [part('screen:title', { x: 0, y: 0, w: Game.W, h: CFG.H }, 'The title screen', 'a screen')];
  if (sc === Scenes.win) return [part('screen:win', { x: 0, y: 0, w: Game.W, h: CFG.H }, 'The victory screen', 'a screen')];
  let shown = Game.canvas.getBoundingClientRect().width / Game.canvas.width; try { if (window.frameElement) shown *= window.frameElement.getBoundingClientRect().width / innerWidth; } catch (e) {}
  const px = CFG.H / CFG.STAGE.cam.view, out = [], W = CFG.WORLD;
  const ring = (key, wx, wy, rad, lift, far, extra) => { const s = Stage.project(wx, wy, lift), r = Math.max(22 / shown, rad * px * 1.6), d = Math.hypot(s.x - x, s.y - y); if (d < r) out.push(Object.assign({ key, x: s.x, y: s.y, r, rank: d / r + far }, extra)); };
  for (const t of World.things()) { const o = t.obj; ring(t.key, o.x, o.y, o.radius || 20, (o.radius || 20) * 1.2, 0, { hp: o.hp, maxhp: o.max_hp }); }
  /* the landmarks rank after a thing that stands in front of them (the smith at the door of the smith's house) */
  World.houses.forEach((h, i) => { const who = World.TOWNSFOLK[i]; ring('house', h.x, h.y, Math.max(W.houseW, W.houseD) * 0.5, W.houseH * 0.5, 1, who ? { title: 'The ' + who + '\'s house' } : {}); });
  if (World.well) ring('well', World.well.x, World.well.y, W.wellR, W.wellR, 1);
  for (const a of World.areas) if (a.kind === 'city') { /* the City (js/city.js): its houses, its towers (the wall's), the fountain */
    a.houses.forEach(h => ring('house', h.x, h.y, Math.max(W.houseW, W.houseD) * 0.5, W.houseH * 0.5, 1, { title: 'A house of ' + a.name }));
    a.towers.forEach(t => ring('city-wall', t.x, t.y, CFG.CITY.tower * 0.5, CFG.CITY.wallH * 0.5, 1)); ring('fountain', a.fountain.x, a.fountain.y, CFG.CITY.fountain, 20, 1); }
  for (const a of World.areas) if (a.lake) { const l = a.lake; ring('lakebed', l.x, l.y, l.rx * 0.8, 0, 2); } /* the Desert's old lakebed (js/desert.js), behind what lies on it */
  for (const a of World.areas) if (a.palace) ring('palace', a.palace.bx, a.palace.by, CFG.PALACE.w * 0.5, CFG.PALACE.h * 0.5, 1); /* the Palace (js/palace.js) */
  for (const a of World.areas) if (a.kind === 'army') { const F = CFG.FIELD; /* the North Gate's field (js/army.js): the camp (its standard), its tents, the barricades, the wall */
    ring('war-camp', a.camp.x, a.camp.y - F.standR, F.standR, 100, 1); a.tents.forEach(q => ring('war-tent', q.x, q.y, q.r, 30, 1)); a.barricades.forEach(b => ring('barricade', b.x, b.y, b.len * 0.4, 20, 1));
    a.towers.forEach(t => ring('north-wall', t.x, t.y, CFG.CITY.tower * 0.5, CFG.CITY.wallH * 0.5, 1)); ring('north-wall', a.gate.x, a.wallY, CFG.CITY.gateW * 0.5, CFG.CITY.wallH * 0.4, 2); }
  for (const a of World.areas) if (a.tower) ring('watchtower', a.tower.x, a.tower.y, CFG.PASS.towerR, 90, 1); /* the Frostpine Pass's ruined watchtower (js/pass.js) */
  for (const a of World.areas) if (a.pier) { const q = a.pier; ring('pier', (q.x0 + q.x1) / 2, q.y, Math.max(q.x1 - q.x0, q.y1 - q.y0) * 0.4, 0, 1); } /* the Seaside's pier (js/areas.js) */
  if (World.bridge) ring('bridge', World.bridge.x, World.bridge.y, World.bridge.len * 0.4, 0, 1);
  return out.sort((a, b) => a.rank - b.rank); };

/* the boot waits for three.js (index.html's module script), builds the stage, reads the events and the pieces, then starts */
Stage.ready(async () => {
  Stage.init(); World.wire();
  try { await Events.load(); } catch (e) { console.error('Events.load failed: the pieces have no values or reactions', e); }
  TOUCH.buttons.push({ id: 'use', code: 'KeyE', rx: 220, y: 650, r: 40, label: 'USE' }, { id: 'attack', code: 'KeyL', rx: 150, y: 545, r: 40, label: 'HIT' }, { id: 'map', code: 'Tab', rx: 66, y: 440, r: 32, label: 'MAP' });
  Game.boot({ id: 'pastel-warrior', title: 'pastel warrior', W: CFG.W, H: CFG.H, WMIN: CFG.W_MIN, WMAX: CFG.W_MAX, scenes: Scenes, start: 'title' });
  Controls.init(Game.canvas);
  /* the Studio's jumps: the screens, and the Bridge Ogre's lair with a sword in hand */
  window.forgeScenes = [{ id: 'title', label: 'Title', go: () => Game.go('title') }, { id: 'play', label: 'New run', go: () => Game.go('play') },
    { id: 'ogre', label: 'The Bridge Ogre', go: () => { Game.go('play'); World.toLair(); } }, { id: 'wolf', label: 'A thornwolf', go: () => { Game.go('play'); World.toWolf(); } },
    { id: 'shop', label: "The smith's shop", go: () => { Game.go('play'); Game.go('shop'); } },
    { id: 'bakery', label: 'The bakery', go: () => { Game.go('play'); World.toBakery(); Game.go('shop', { seller: 'baker' }); } },
    { id: 'forge', label: "The smith's forge", go: () => { Game.go('play'); World.toForge(); Game.go('shop', { tab: 'forge' }); } },
    { id: 'cave', label: 'The cave', go: () => { Game.go('play'); World.toCave(false); } }, { id: 'golem', label: 'The Geode Golem', go: () => { Game.go('play'); World.toCave(true); } },
    { id: 'seaside', label: 'The Seaside', go: () => { Game.go('play'); World.toSeaside(); } }, { id: 'pier', label: 'The pier', go: () => { Game.go('play'); World.toPier(); } }, { id: 'fishing', label: 'Fishing', go: () => { Game.go('play'); World.toFishing(); } },
    { id: 'city', label: 'The City gate', go: () => { Game.go('play'); World.toCity(); } }, { id: 'highcrest', label: 'Highcrest square', go: () => { Game.go('play'); World.toHighcrest(); } },
    { id: 'scholar', label: 'The scholar', go: () => { Game.go('play'); World.toScholar(); } }, { id: 'scholarread', label: 'The scroll read', go: () => { Game.go('play'); World.toScholarRead(); } },
    { id: 'desert', label: 'The Desert', go: () => { Game.go('play'); World.toDesert(); } }, { id: 'scorpion', label: 'A scorpion', go: () => { Game.go('play'); World.toDesertFoe('scorpion'); } },
    { id: 'wraith', label: 'A dust wraith', go: () => { Game.go('play'); World.toDesertFoe('dust-wraith'); } }, { id: 'status', label: 'Poisoned and dry', go: () => { Game.go('play'); World.toStatus(); } },
    { id: 'graveyard', label: 'The Graveyard', go: () => { Game.go('play'); World.toGraveyard(); } }, { id: 'ghost', label: 'A ghost', go: () => { Game.go('play'); World.toGraveFoe('ghost'); } },
    { id: 'ghoul', label: 'A ghoul', go: () => { Game.go('play'); World.toGraveFoe('ghoul'); } }, { id: 'skeleton', label: 'A skeleton archer', go: () => { Game.go('play'); World.toGraveFoe('skeleton'); } },
    { id: 'catacomb', label: 'The catacomb entrance', go: () => { Game.go('play'); World.toCatacomb(); } },
    { id: 'marsh', label: 'The Sunken Marsh', go: () => { Game.go('play'); World.toMarsh(); } }, { id: 'frog', label: 'A bog frog', go: () => { Game.go('play'); World.toMarshFoe('bog-frog'); } },
    { id: 'wisp', label: "A will-o'-wisp", go: () => { Game.go('play'); World.toMarshFoe('will-o-wisp'); } }, { id: 'shrine', label: 'The drowned shrine', go: () => { Game.go('play'); World.toShrine(); } },
    { id: 'sheathe', label: 'The Oldguard Blade', go: () => { Game.go('play'); World.toSheathe(); } },
    { id: 'pass', label: 'The Frostpine Pass', go: () => { Game.go('play'); World.toPass(); } }, { id: 'boots', label: 'Boots in the snow', go: () => { Game.go('play'); World.toBoots(); } }, { id: 'icewolf', label: 'An ice wolf', go: () => { Game.go('play'); World.toPassFoe('ice-wolf'); } },
    { id: 'troll', label: 'The Frost Troll', go: () => { Game.go('play'); World.toTroll(); } }, { id: 'trolldrop', label: 'The War Banner', go: () => { Game.go('play'); World.toTrollDrop(); } },
    { id: 'ice', label: 'Ice on the Pass', go: () => { Game.go('play'); World.toIce(); } },
    { id: 'palaceshut', label: 'The Palace, barred', go: () => { Game.go('play'); World.toPalaceShut(); } }, { id: 'palace', label: 'The Palace guards', go: () => { Game.go('play'); World.toPalace(); } },
    { id: 'palacein', label: 'The throne hall', go: () => { Game.go('play'); World.toPalaceIn(); } }, { id: 'emperor', label: 'The Emperor', go: () => { Game.go('play'); World.toEmperor(); } },
    { id: 'emperortalk', label: "The Emperor's challenge", go: () => { Game.go('play'); World.toEmperorTalk(); } },
    { id: 'catacombs', label: 'Down in the catacomb', go: () => { Game.go('play'); World.toCatacombs(); } }, { id: 'king', label: 'The Skeleton King', go: () => { Game.go('play'); World.toKing(); } },
    { id: 'items', label: 'Items on the ground', go: () => { Game.go('play'); World.toItems(); } },
    { id: 'kingdrop', label: "The Skeleton King's drops", go: () => { Game.go('play'); World.toKingDrop(); } },
    { id: 'lakebed', label: 'The old lakebed', go: () => { Game.go('play'); World.toLakebed(); } }, { id: 'scabbard', label: 'The scabbard and the armourer', go: () => { Game.go('play'); World.toScabbard(); } },
    { id: 'citygates', label: 'The opened gates', go: () => { Game.go('play'); World.toCityGates(); } }, { id: 'cairn', label: 'The Seaside cairn', go: () => { Game.go('play'); World.toCairn(); } },
    { id: 'armoury', label: 'The armoury', go: () => { Game.go('play'); World.toCityShop('armourer'); Game.go('shop', { seller: 'armourer' }); } },
    { id: 'citybakery', label: 'The Highcrest oven', go: () => { Game.go('play'); World.toCityShop('city-baker'); Game.go('shop', { seller: 'city-baker' }); } },
    { id: 'army', label: 'The North Gate', go: () => { Game.go('play'); World.toArmy(); } }, { id: 'armywave', label: 'A wave of the North', go: () => { Game.go('play'); World.toArmyWave(); } },
    { id: 'shield', label: 'A shield raised', go: () => { Game.go('play'); World.toShield(); } }, { id: 'warlord', label: 'The Warlord of the North', go: () => { Game.go('play'); World.toWarlord(); } },
    { id: 'win', label: 'Victory', go: () => { Game.go('play'); Game.go('win'); } },
    { id: 'bag', label: 'The bag', go: () => { Game.go('play'); Game.go('bag'); } }, { id: 'tree', label: 'A shaken tree', go: () => { Game.go('play'); World.toTree(); } }, { id: 'well', label: 'The well', go: () => { Game.go('play'); World.toWell(); } }, { id: 'levelup', label: 'Level up', go: () => { Game.go('play'); World.toLevelUp(); Game.go('levelup'); } }, { id: 'food', label: 'Food in the bag', go: () => { Game.go('play'); World.toFood(); Game.go('bag'); } }, { id: 'names', label: 'Long names in the bag', go: () => { Game.go('play'); World.toNames(); Game.go('bag'); } }, { id: 'quests', label: 'The quest log', go: () => { Game.go('play'); World.toQuests(); Game.go('quests'); } }, { id: 'map', label: 'The big map', go: () => { Game.go('play'); World.toMap(); Game.go('map'); } }, { id: 'gameover', label: 'Game over', go: () => { Game.go('play'); Game.go('gameover'); } }];
  /* the Studio's play: continue the saved run when there is one, else start a new one */
  window.forgePlay = () => { if (Game.state !== 'title') return null; if (Save.load()) { Game.go('play', { save: Save.data }); return 'Continued the saved run.'; } Game.go('play'); return 'Started a new run.'; };
});
