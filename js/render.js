// Drawing: the 3D stage (js/stage.js) copied onto the kit's canvas, then what sits on top of it: speech bubbles over people's
// heads, the clicked walk target, and the HUD. Everything here reads World and Game and draws; nothing here changes the game.
const Render = {
  bg(c) { c.fillStyle = CFG.STAGE.sky; c.fillRect(0, 0, Game.W, CFG.H); },
  /* the 3D stage, or a plain pastel backdrop without WebGL */
  stage(c) { Stage.sync(World); const pic = Stage.render(Game.time); if (pic) c.drawImage(pic, 0, 0, Game.W, CFG.H); else this.bg(c); },
  world(c) { this.stage(c); const p = World.player;
    /* where a click sent the player: a small ring on the ground */
    if (p && p.target) { const s = Stage.project(p.target.x, p.target.y); c.save(); c.globalAlpha = 0.7; c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.ellipse(s.x, s.y, 14, 7, 0, 0, TAU); c.stroke(); c.restore(); }
    /* the sword's swing: a pale trail along its arc, fading as the swing ends */
    if (p && p.gear && p.gear.weapon && p.swingT > 0) { const w = p.gear.weapon, k = p.swingT / (p.swingDur || w.swing_time), half = p.swingHalf, r = World.reachNow(w); c.save(); c.globalAlpha = k; c.strokeStyle = CFG.PAL.swoosh; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath();
      for (let i = 0; i <= 12; i++) { const a = p.swingFace - half + half * 2 * i / 12, s = Stage.project(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 22); if (i) c.lineTo(s.x, s.y); else c.moveTo(s.x, s.y); } c.stroke(); c.restore(); }
    /* each foe's warning and health: a crouching wolf's (or ghoul's) lunge line on the ground (where it is about to go), a skeleton's arrow line, a bar over a hurt foe */
    for (const f of World.foes) { const o = f.obj;
      if (o.crouchT > 0) { const L = o.lungeS * o.lungeLen, a = Stage.project(o.x, o.y), b = Stage.project(o.x + Math.cos(o.lungeA) * L, o.y + Math.sin(o.lungeA) * L);
        c.save(); c.globalAlpha = 0.5 + 0.3 * Math.sin(Game.time * 30); c.strokeStyle = '#ff7fa8'; c.lineWidth = 9; c.lineCap = 'round'; c.setLineDash([14, 12]); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.restore(); }
      if (o.slamT > 0) this.ring(c, o.slamX, o.slamY, o.slamR, 1 - o.slamT / o.slamWarn, o.ring_color, o.ring_edge); /* the slam's ring: where the club will land (in the foe's own colours, if it has them: the Frost Troll's ice) */
      if (o.aimT > 0) { const k = 1 - o.aimT / o.aimWarn, L = o.range || 400, a = Stage.project(o.x, o.y), b = Stage.project(o.x + Math.cos(o.aimA) * L, o.y + Math.sin(o.aimA) * L); /* a skeleton's drawn bow: a dotted line where the arrow will fly, brighter as it looses */
        c.save(); c.globalAlpha = 0.3 + 0.5 * k; c.strokeStyle = '#ff7fa8'; c.lineWidth = 5; c.lineCap = 'round'; c.setLineDash([3, 11]); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.restore(); }
      if (o.hp > 0 && o.hp < o.max_hp) { const s = Stage.project(o.x, o.y, (o.radius || 16) * 2.4 + 12), w = 36;
        Draw.roundRect(s.x - w / 2, s.y - 4, w, 7, 3, 'rgba(74,58,102,0.6)'); Draw.roundRect(s.x - w / 2 + 1, s.y - 3, (w - 2) * o.hp / o.max_hp, 5, 2, '#ff8fb1'); } }
    /* a spear guard's thrust winding up (js/city.js): the spear's line on the ground, solid and brighter as the jab comes */
    for (const t of World.guards) { const o = t.obj; if (!(o.thrustT > 0)) continue; const k = 1 - o.thrustT / o.thrustWarn, a = Stage.project(o.x, o.y), b = Stage.project(o.x + Math.cos(o.thrustA) * o.thrustL, o.y + Math.sin(o.thrustA) * o.thrustL);
      c.save(); c.globalAlpha = 0.35 + 0.5 * k; c.strokeStyle = '#ff7fa8'; c.lineWidth = o.thrustW * CFG.H / CFG.STAGE.cam.view * 0.6; c.lineCap = 'round'; c.setLineDash(k > 0.7 ? [] : [12, 10]); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.restore(); }
    /* the sword's hit numbers, rising and fading over the foe; a critical hit's bigger, in its own colour, with a ! */
    const PO = CFG.POP; for (const q of World.pops) { const k = q.t / PO.time, s = Stage.project(q.x, q.y, q.lift + PO.rise * (1 - k)); Draw.ctx.globalAlpha = Math.min(1, k * 2);
      Draw.text(q.text, s.x, s.y, q.crit ? PO.critSize : PO.size, q.crit ? PO.critColor : PO.color, 'center', 'bold'); Draw.ctx.globalAlpha = 1; }
    this.fishLine(c); /* fishing: the line from the rod to the bobber (js/fishing.js) */
    /* the boss door's glyphs glow one after another in the order the rune stones must be pressed, then a beat of rest, over and over */
    const d = World.door; if (d && !d.open && World.inCave()) { const step = Math.floor(Game.time / (d.glyph_time || 0.8)) % (World.runeOrder.length + 1), g = World.runeOrder[step];
      if (g !== undefined) { const off = (g - 1) * 30, x = d.x - Math.sin(d.a) * off - Math.cos(d.a) * 16, y = d.y + Math.cos(d.a) * off - Math.sin(d.a) * 16, s = Stage.project(x, y, 75);
        Draw.glow(s.x, s.y, 34, CFG.PAL.glyph[g], 0.9); Draw.circle(s.x, s.y, 7, '#ffffff'); } }
    /* what E would do to the nearest thing in reach: a small tag over it (the piece's prompt) */
    /* a "!" over a townsperson with a quest to give, a "?" over one whose quest's things are in the bag, bobbing */
    const Q = CFG.QUEST; for (const t of World.town) { const st = World.giftStage(t.obj) === 'ready' ? 'offer' : World.questStage(t.obj); if (st !== 'offer' && st !== 'ready') continue; /* a gift to give (the key to the city) shows a "!" too */
      const s = Stage.project(t.obj.x, t.obj.y, Q.markH + Math.sin(Game.time * 4) * Q.bob); Draw.text(st === 'offer' ? '!' : '?', s.x, s.y, Q.markSize, st === 'offer' ? Q.offer : Q.ready, 'center'); }
    const near = p && World.nearestUsable(p.x, p.y, CFG.WALK.use); if (near && near.obj.prompt && !World.says.some(s => s.obj === near.obj)) { const st = World.questStage(near.obj), what = World.giftStage(near.obj) === 'ready' ? near.obj.prompt_gift : st === 'offer' ? near.obj.prompt_quest : st === 'ready' ? near.obj.prompt_ready : st === 'done' && near.obj.prompt_done ? near.obj.prompt_done : near.obj.prompt;
      const s = Stage.project(near.obj.x, near.obj.y, 74), txt = (Input.touch ? 'USE · ' : 'E · ') + what;
      c.save(); c.font = 'bold 14px "Trebuchet MS", sans-serif'; const tw = c.measureText(txt).width + 16; Draw.roundRect(s.x - tw / 2, s.y - 22, tw, 22, 8, 'rgba(107,90,134,0.85)'); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, s.x, s.y - 10); c.restore(); }
    /* a thing on the ground: its name over it while the pointer is on it; the one E would pick up shows its name with the key too */
    const L = CFG.ITEM_TAG, aim = Controls.aim(), hover = aim && World.groundItemAt(aim.x, aim.y), inReach = near && World.items.includes(near) ? near : null;
    if (hover && hover !== inReach) this.tag(c, hover.obj, World.itemName(hover.obj), L.h, L.hover);
    if (inReach) this.tag(c, inReach.obj, (Input.touch ? 'USE · ' : 'E · ') + World.itemName(inReach.obj), L.h, L.reach);
    for (const s of World.says) this.bubble(c, s); },
  /* a small rounded name tag over a thing on the ground, h above it */
  tag(c, o, txt, h, fill) { const s = Stage.project(o.x, o.y, h); c.save(); c.font = CFG.ITEM_TAG.font; const tw = c.measureText(txt).width + CFG.ITEM_TAG.pad * 2;
    Draw.roundRect(s.x - tw / 2, s.y - CFG.ITEM_TAG.tall, tw, CFG.ITEM_TAG.tall, CFG.ITEM_TAG.round, fill); c.fillStyle = CFG.ITEM_TAG.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, s.x, s.y - CFG.ITEM_TAG.tall / 2 + 1); c.restore(); },
  /* fishing: the line from the player's raised hand to the bobber, the bobber (red over white), and a bobbing "!" over it at a bite */
  fishLine(c) { const F = World.fishing, b = World.bobber(), p = World.player; if (!F) return; const C = CFG.FISHING, H = C.hud, rod = Stage.project(p.x + Math.cos(p.face) * 22, p.y + Math.sin(p.face) * 22, 58);
    c.save(); c.strokeStyle = '#6b5a86'; c.lineWidth = 3; c.lineCap = 'round'; const hand = Stage.project(p.x + Math.cos(p.face) * 8, p.y + Math.sin(p.face) * 8, 32); c.beginPath(); c.moveTo(hand.x, hand.y); c.lineTo(rod.x, rod.y); c.stroke(); /* the rod */
    if (b) { const s = Stage.project(b.x, b.y, b.h), mid = { x: (rod.x + s.x) / 2, y: (rod.y + s.y) / 2 + (F.phase === 'reel' ? 0 : 24) }; /* the line sags while slack, taut while reeling */
      c.strokeStyle = F.phase === 'reel' && F.tension > 0.7 ? H.snap : 'rgba(255,255,255,0.9)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(rod.x, rod.y); c.quadraticCurveTo(mid.x, mid.y, s.x, s.y); c.stroke();
      Draw.circle(s.x, s.y + 2, 6, '#ffffff', '#6b5a86', 1.5); Draw.circle(s.x, s.y - 2, 5, '#ff6f91');
      if (F.phase === 'bite') Draw.text('!', s.x, s.y - 18 + Math.sin(Game.time * 20) * 4, 40, H.bite, 'center', 'bold'); }
    c.restore(); },
  /* fishing's bars at the foot of the screen: the power meter (its near / mid / far stretches marked), the wait, the bite's call, or
     the reel: how much of the line is in and its tension (red and shaking near the snap), with what to do */
  fishHud(c, k) { const F = World.fishing; if (!F) return; const C = CFG.FISHING, H = C.hud, w = H.w * k, h = H.h * k, x = Game.W / 2 - w / 2, y = CFG.H - H.y * k, key = Input.touch ? 'USE' : 'E';
    const bar = (yy, share, col, label) => { Draw.roundRect(x, yy, w, h, h / 2, H.back); if (share > 0) Draw.roundRect(x + 2, yy + 2, Math.max(h - 4, (w - 4) * Math.min(1, share)), h - 4, (h - 4) / 2, col); Draw.text(label, x - 10 * k, yy + h * 0.78, 15 * k, H.text, 'right', 'bold'); };
    if (F.phase === 'meter') { bar(y, F.power, H.power, 'POWER'); let lo = 0; for (const r of C.catches) { const mx = x + w * (lo + r.upTo) / 2; Draw.text(r.name, mx, y - 6 * k, 13 * k, H.text, 'center'); if (r.upTo < 1) Draw.roundRect(x + w * r.upTo - 1, y - 3 * k, 2 * k, h + 6 * k, 1, '#ffffff'); lo = r.upTo; }
      Draw.text(key + ' to cast: further out, bigger fish', Game.W / 2, y + h + 26 * k, 17 * k, H.text, 'center', 'bold'); return; }
    if (F.phase === 'cast' || F.phase === 'wait') { Draw.text('Waiting for a bite...', Game.W / 2, y + h, 20 * k, H.text, 'center', 'bold'); return; }
    if (F.phase === 'bite') { Draw.text(key + ' NOW! Something bites!', Game.W / 2, y + h, 26 * k, H.bite, 'center', 'bold'); return; }
    const shake = F.tension > 0.7 ? Math.sin(Game.time * 60) * 3 * k : 0, surge = F.surgeT > 0;
    bar(y - H.gap * k, F.line, H.line, 'LINE'); c.save(); c.translate(shake, 0); bar(y, F.tension, F.tension > 0.7 ? H.snap : H.tension, 'TENSION'); c.restore();
    Draw.text(surge ? "IT'S PULLING! Let go!" : 'Hold ' + key + ' to reel in', Game.W / 2, y + h + 26 * k, (surge ? 22 : 17) * k, surge ? H.snap : H.text, 'center', 'bold'); },
  /* the battle at the North Gate, top middle (js/army.js): a plate with the wave counter ("WAVE 2 OF 3", how many are left, the next
     wave's seconds), or the Warlord's name and his health as a long bar */
  armyHud(c, k) { const h = World.armyHud(); if (!h) return; const H = CFG.HUD, w = H.armyW * k, x = Game.W / 2 - w / 2, y = (Input.touch ? CFG.QUEST.touchY : 0) + H.armyY * k, tall = (h.boss ? H.armyBoss : H.armyH) * k;
    Draw.roundRect(x, y, w, tall, 12 * k, H.armyBack); Draw.text(h.title, Game.W / 2, y + 24 * k, 20 * k, H.armyTitle, 'center', 'bold'); Draw.text(h.text, Game.W / 2, y + 46 * k, 15 * k, H.armyText, 'center');
    if (h.boss) { const bw = w - 24 * k, by = y + 56 * k, share = U.clamp(h.boss.hp / h.boss.max_hp, 0, 1); Draw.roundRect(x + 12 * k, by, bw, 14 * k, 7 * k, H.hpBack);
      if (share > 0) Draw.roundRect(x + 14 * k, by + 2 * k, Math.max(10, (bw - 4 * k) * share), 10 * k, 5 * k, H.armyBar); } },
  /* a slam's warning on the ground: a ring of radius r round (x, y), its inside filling as the blow comes (k from 0 to 1) */
  ring(c, x, y, r, k, fill, edge) { c.save(); c.beginPath(); for (let i = 0; i <= 32; i++) { const a = i / 32 * TAU, s = Stage.project(x + Math.cos(a) * r, y + Math.sin(a) * r); if (i) c.lineTo(s.x, s.y); else c.moveTo(s.x, s.y); }
    c.globalAlpha = 0.18 + 0.32 * k; c.fillStyle = fill || '#ff7fa8'; c.fill(); c.globalAlpha = 0.6 + 0.3 * Math.sin(Game.time * 24); c.strokeStyle = edge || '#ff5f92'; c.lineWidth = 5; c.stroke(); c.restore(); },
  /* a rounded speech bubble over a thing's head, fading out at the end */
  bubble(c, s) { const at = Stage.project(s.obj.x, s.obj.y, 70), size = CFG.SAY.size; c.save(); c.font = `bold ${size}px "Trebuchet MS", sans-serif`;
    const w = c.measureText(s.text).width + 22, h = size + 14; c.globalAlpha = Math.min(1, s.t * 2);
    Draw.roundRect(at.x - w / 2, at.y - h, w, h, 10, 'rgba(255,255,255,0.94)'); c.fillStyle = 'rgba(255,255,255,0.94)'; c.beginPath(); c.moveTo(at.x - 7, at.y); c.lineTo(at.x + 7, at.y); c.lineTo(at.x, at.y + 9); c.fill();
    c.fillStyle = '#6b5a86'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s.text, at.x, at.y - h / 2 + 1); c.restore(); },
  /* what an item does, as short lines for the shop and the bag (from its piece's values) */
  about(v) { const out = [];
    if (v.damage) out.push('damage ' + v.damage + ' · reach ' + v.reach); if (v.swing_time) out.push('swing ' + v.swing_time + ' s');
    if (v.armour) out.push('takes ' + Math.round(v.armour * 100) + '% off each hit'); if (v.weight) out.push('weight ' + v.weight + ' (strength lifts it)'); if (v.speed_bonus) out.push(v.speed_bonus > 0 ? 'walk ' + v.speed_bonus + ' faster' : 'walk ' + -v.speed_bonus + ' slower');
    if (v.dash_speed) out.push('double-tap a direction to dash'); if (v.shot === 'bolt') out.push('the sling throws magic bolts');
    if (v.mend_every) out.push('heals ' + v.heal + ' every ' + v.mend_every + ' s'); for (const k of World.ATTRS) if (v[k]) out.push(k + ' +' + v[k]); /* a worn thing raising an attribute (the family ring) */ if (v.note) out.push(v.note); return out; },
  /* the string s cut into lines no wider than w at size px (bold, the kit's font); words stay whole, so one word wider than w
     is a line of its own that is still too wide (textW squeezes it) */
  wrap(s, w, size) { const c = Draw.ctx, out = []; let line = ''; c.font = `bold ${size}px ${Draw.FONT}`;
    for (const word of String(s).split(' ')) { const t = line ? line + ' ' + word : word; if (line && c.measureText(t).width > w) { out.push(line); line = word; } else line = t; }
    if (line) out.push(line); return out; },
  /* one line of panel text (Draw.ink: no outline, for the light panels of the bag and other screens) kept inside w: drawn as it is when it fits, else squeezed sideways about x until it does */
  textW(s, x, y, w, size, color, align) { const c = Draw.ctx; c.font = `bold ${size}px ${Draw.FONT}`; const tw = c.measureText(s).width;
    if (tw <= w) { Draw.ink(s, x, y, size, color, align); return; } c.save(); c.translate(x, y); c.scale(w / tw, 1); Draw.ink(s, 0, 0, size, color, align); c.restore(); },
  /* text kept inside a box (x, y the top left, or the top middle when align is 'center'; w wide, h tall): the paragraphs wrapped to
     w, shrinking a point at a time from size toward min until every line fits in w and all of them in h (a line is 1.25 × size tall).
     What still does not fit at min is cut and its last line ends in "…". Returns the height it used, so text below can follow it */
  textBox(paras, x, y, w, h, size, min, color, align) { const c = Draw.ctx; let z = size, L = [];
    for (;; z--) { L = [].concat(...paras.map(p => this.wrap(p, w, z))); c.font = `bold ${z}px ${Draw.FONT}`;
      if ((L.length * Math.round(z * 1.25) <= h && L.every(l => c.measureText(l).width <= w)) || z <= min) break; }
    const lh = Math.round(z * 1.25), n = Math.max(1, Math.min(L.length, Math.floor(h / lh))); if (n < L.length) { L = L.slice(0, n); L[n - 1] += '…'; }
    L.forEach((l, j) => this.textW(l, x, y + lh / 2 + j * lh, w, z, color, align)); return L.length * lh; },
  /* the HUD's scale: bigger on a touch screen, where the canvas is shown small (an upright phone) */
  /* an item's picture in a size x size box centred at (cx, cy): its still 3D snapshot (Stage.icon), or, without the stage or a look,
     the colour square it had before, a little smaller so it sits in the same room */
  itemIcon(o, cx, cy, size) { const pic = Stage.icon(o), c = Draw.ctx, I = CFG.ICON;
    if (pic) { c.save(); c.shadowColor = I.shade; c.shadowBlur = I.shadeBlur; c.shadowOffsetY = 1; c.drawImage(pic, cx - size / 2, cy - size / 2, size, size); c.restore(); return; } /* a soft plum shadow, so a pale blade still shows on a pale slot */
    const sw = size * 0.85; Draw.roundRect(cx - sw / 2, cy - sw / 2, sw, sw, 8, o.color || CFG.PAL.item); },
  hudK() { return Game.uiScale * (Input.touch ? CFG.HUD.touch : 1); },
  bagRect() { const k = this.hudK(); return { x: 20 * k, y: 118 * k, w: 120 * k, h: 40 * k }; },
  /* the QUESTS button, under the BAG button: opens the quest log by mouse or touch (Q on the keyboard) */
  questsRect() { const k = this.hudK(); return { x: 20 * k, y: 164 * k, w: 120 * k, h: 40 * k }; },
  /* the player's statuses as round icons in a row: poison a green drop with the seconds left, desiccation a sand-coloured cracked sun
     with the hit points it has taken off the most */
  statusIcons(k) { const H = CFG.HUD; World.statusList().forEach((s, i) => { const x = (H.statusX + i * H.statusGap) * k, y = H.statusY * k, r = H.statusR * k, poison = s.kind === 'poison', dark = poison ? H.poisonDark : H.dryDark;
      Draw.circle(x, y, r, poison ? H.poison : H.dry, '#ffffff', 2 * k);
      if (poison) { Draw.circle(x, y + r * 0.2, r * 0.38, dark); Draw.ctx.fillStyle = dark; Draw.ctx.beginPath(); Draw.ctx.moveTo(x, y - r * 0.6); Draw.ctx.lineTo(x - r * 0.34, y + r * 0.1); Draw.ctx.lineTo(x + r * 0.34, y + r * 0.1); Draw.ctx.fill(); }
      else { Draw.circle(x, y, r * 0.36, dark); Draw.ctx.strokeStyle = dark; Draw.ctx.lineWidth = 2 * k; for (let q = 0; q < 6; q++) { const a = q * Math.PI / 3; Draw.ctx.beginPath(); Draw.ctx.moveTo(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5); Draw.ctx.lineTo(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78); Draw.ctx.stroke(); } }
      Draw.text(s.text, x, y + r + H.statusText * k, H.statusText * k, dark, 'center', 'bold'); }); },
  hud(c) { const k = this.hudK(), p = World.player;
    if (p) { const H = CFG.HUD, share = U.clamp(p.hp / p.max_hp, 0, 1); /* the hit point bar: a groove, its fill (darker when low) and "hp n / max" on it */
      Draw.roundRect(H.hpX * k, H.hpY * k, H.hpW * k, H.hpH * k, H.hpH / 2 * k, H.hpBack);
      if (share > 0) Draw.roundRect((H.hpX + 2) * k, (H.hpY + 2) * k, Math.max(H.hpH - 4, (H.hpW - 4) * share) * k, (H.hpH - 4) * k, (H.hpH - 4) / 2 * k, share < H.hpLow ? H.hpLowColor : H.hpColor);
      Draw.text('hp ' + Math.ceil(p.hp) + ' / ' + p.max_hp, (H.hpX + H.hpW / 2) * k, (H.hpY + H.hpH * 0.72) * k, 15 * k, H.hpText, 'center');
      /* the experience bar under it: how far to the next level, with the level and the experience on it */
      const xs = World.xpShare(), L = CFG.XP.levels, next = L[(p.level || 1) - 1]; Draw.roundRect(H.hpX * k, H.xpY * k, H.hpW * k, H.xpH * k, H.xpH / 2 * k, H.xpBack);
      if (xs > 0) Draw.roundRect(H.hpX * k, H.xpY * k, Math.max(H.xpH, H.hpW * xs) * k, H.xpH * k, H.xpH / 2 * k, H.xpColor);
      Draw.text('lv ' + (p.level || 1) + ' · ' + (next ? (p.xp || 0) + ' / ' + next + ' xp' : 'max'), (H.hpX + H.hpW / 2) * k, (H.xpY + H.xpH * 0.8) * k, H.xpSize * k, H.xpText, 'center');
      /* gold, and what is in hand: the sling always, the sword once bought */
      Draw.circle(34 * k, 66 * k, 10 * k, CFG.PAL.coin, CFG.PAL.coinEdge, 3 * k); Draw.text(String(p.gold || 0), 52 * k, 74 * k, 22 * k, '#c99a2e');
      Draw.text('★ ' + (p.fame || 0), 112 * k, 74 * k, 22 * k, (p.fame || 0) < 0 ? CFG.PAL.fameLow : '#a48ad6'); /* fame: the score */
      Draw.text(p.gear.weapon ? 'Sling · ' + (p.gear.weapon.title || p.gear.weapon.key) : 'Sling · no sword', 24 * k, 104 * k, 15 * k, '#7d6b99');
      /* the BAG button: opens the inventory by mouse or touch (I on the keyboard); a click on it does not walk */
      const b = this.bagRect(), n = p.bag.filter(Boolean).length; Draw.button(b.x + b.w / 2, b.y + b.h / 2, b.w, b.h, 'BAG ' + n + '/' + p.bag.length, n >= p.bag.length ? '#ffc6d6' : 'rgba(255,255,255,0.85)', '#6b5a86', Math.round(16 * k)); const qr = this.questsRect(), ready = World.questList().some(q => q.have >= q.need);
      Draw.button(qr.x + qr.w / 2, qr.y + qr.h / 2, qr.w, qr.h, 'QUESTS', ready ? '#d4f3df' : 'rgba(255,255,255,0.85)', '#6b5a86', Math.round(16 * k)); Controls.hud = [b, qr]; /* green while a quest can be handed in */
      Minimap.draw(c, k); /* the round map beside the HUD (js/minimap.js) */
      this.statusIcons(k); /* poison and desiccation, right of the minimap (js/status.js) */
      /* the quests under way, top right: what each wants and how many the bag holds */
      World.questList().forEach((q, i) => { const y = (Input.touch ? CFG.QUEST.touchY : 0) + (34 + i * 24) * k; /* on a phone, below the kit's fullscreen and pause buttons */ Draw.text(q.title + '  ' + q.have + '/' + q.need, Game.W - 20 * k, y, 16 * k, q.have >= q.need ? CFG.QUEST.ready : '#7d6b99', 'right'); }); }
    this.fishHud(c, k); /* fishing's meter, or its reel and tension bars */
    this.armyHud(c, k); /* the battle at the North Gate: the wave counter, or the Warlord's health (js/army.js) */
    if (!Input.touch) Draw.text('WASD or click to walk · E beg / use · Space, J or hold click: sling · L or right click: sword', 20 * k, CFG.H - 24 * k, 15 * k, '#7d6b99');
    /* a level up's banner, high in the middle, fading as it ends */
    const bn = World.banner; if (bn) { Draw.ctx.globalAlpha = Math.min(1, bn.t); Draw.text(bn.text, Game.W / 2, CFG.H * 0.28, (bn.size || CFG.XP.bannerSize) * Game.uiScale, CFG.XP.color, 'center', 'bold'); Draw.ctx.globalAlpha = 1; }
    Game.drawMsgs(20 * k, CFG.H - 120 * k, 16 * k); },
};
