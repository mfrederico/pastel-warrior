// Fishing, as engine: a state the player is in at the far end of the Seaside's pier (no scene of its own: the world goes on, crabs
// and all). After Fishmonger's cast / bite / reel (.refs/fishmonger js/world.js), adapted: one button (use: E or the USE button,
// or fire: Space, J or the left mouse button) does each step, and the reel is a hold with a tension bar instead of a zone to chase.
//   meter: a power meter sweeps up and down; a press locks it and casts (how far the bobber lands, and so what bites: CFG.FISHING.catches)
//   cast:  the bobber flies out and lands      wait: it floats until something bites      bite: a short window; a press hooks it
//   reel:  hold to reel in (the line's tension rises a little); now and then the catch pulls hard (a surge): hold through it and the
//          tension climbs by the catch's pull, let go and it slips back a little. Full tension snaps the line; all the way in lands it.
// The engine runs the phases and rolls the catch; what each step sounds like and what a catch gives is in the pieces: the pier hears
// `cast`, `splash`, `bite`, `hook`, `snap` and `escape` (js/pieces/landmarks.js), the catch hears `caught` (js/pieces/group-catch.js,
// gold-pouch.js), and each catch's piece holds how hard it pulls (pull) and how long a surge lasts (surge).
Object.assign(World, {
  fishing: null, // the line while fishing: { phase, t (seconds in this phase), power, sweep, from, to (the bobber's landing spot), wait, key (what bit), line, tension, surgeT, lull, hold }

  /* the StartFishing function (the pier's use): at the pier, facing the sea, the meter starts sweeping */
  startFishing(o) { if (this.fishing) return; const a = this.areaAt(o.x, o.y), p = this.player; if (!a) return;
    p.target = null; p.useOn = null; p.face = a.dir > 0 ? 0 : Math.PI; this.fishing = { phase: 'meter', t: 0, power: 0, sweep: 1, area: a, pier: o, hold: false }; },
  stopFishing() { this.fishing = null; },
  fishPhase(F, ph) { F.phase = ph; F.t = 0; },

  /* each step while fishing (from updatePlayer, in place of walking and fighting): a move or a walk target reels the line in and ends it */
  stepFishing(dt) { const F = this.fishing, C = CFG.FISHING, p = this.player, a = Controls.axis(); if (!F) return false;
    if (a.x || a.y || p.target || p.hp <= 0) { this.stopFishing(); return false; }
    p.moving = false; F.t += dt;
    const act = Controls.once('use') || Controls.once('fire'), hold = Controls.down('use') || Controls.down('fire') || F.botHold; /* a left click is fire: a press, not a walk (updatePlayer reads no clicks while fishing) */
    if (F.phase === 'meter') { F.power += F.sweep * C.meter * dt; if (F.power >= 1) { F.power = 1; F.sweep = -1; } else if (F.power <= 0) { F.power = 0; F.sweep = 1; }
      if (act) this.cast(F); }
    else if (F.phase === 'cast') { if (F.t >= C.flight) { this.fishPhase(F, 'wait'); F.wait = U.rand(C.wait[0], C.wait[1]); Stage.burst(F.to.x, F.to.y, C.spray, C.splash); this.emit('splash', 'pier', {}, F.pier); } }
    else if (F.phase === 'wait') { if (F.t >= F.wait) { F.key = this.rollCatch(F.power); this.fishPhase(F, 'bite'); this.emit('bite', 'pier', {}, F.pier); } }
    else if (F.phase === 'bite') { if (act) { this.fishPhase(F, 'reel'); F.line = C.start; F.tension = 0; F.surgeT = 0; F.lull = U.rand(C.lull[0], C.lull[1]); this.emit('hook', 'pier', {}, F.pier); }
      else if (F.t >= C.bite) { this.stopFishing(); this.emit('escape', 'pier', { why: 'missed' }, F.pier); } }
    else if (F.phase === 'reel') this.reel(F, hold, dt);
    return true; },

  /* the meter locked: the bobber flies out from the pier's end, as far as the power says */
  cast(F) { const C = CFG.FISHING, a = F.area, q = a.pier, u = q.u1 + C.castMin + F.power * (C.castMax - C.castMin);
    F.from = { x: this.player.x, y: this.player.y }; F.to = { x: this.xAt(a, u), y: q.y + U.rand(-1, 1) * C.drift }; this.fishPhase(F, 'cast'); this.emit('cast', 'pier', { power: F.power }, F.pier); },
  /* what bites: a key from the row of CFG.FISHING.catches the cast's power reaches, by its odds */
  rollCatch(power) { const row = CFG.FISHING.catches.find(r => power <= r.upTo) || CFG.FISHING.catches[CFG.FISHING.catches.length - 1], keys = Object.keys(row.odds);
    let n = Math.random() * keys.reduce((s, k) => s + row.odds[k], 0); for (const k of keys) { n -= row.odds[k]; if (n < 0) return k; } return keys[0]; },
  /* the reel: held, the line comes in and the tension rises (by the catch's pull while it surges); let go, the tension eases and the line slips out */
  reel(F, hold, dt) { const C = CFG.FISHING, v = Events.values(F.key), pull = +v.pull || 0;
    F.hold = !!hold; if (F.surgeT > 0) F.surgeT -= dt; else if ((F.lull -= dt) <= 0) { F.surgeT = +v.surge || C.surge; F.lull = U.rand(C.lull[0], C.lull[1]); }
    const surging = F.surgeT > 0;
    if (hold) { F.line += C.gain * dt; F.tension += (C.strain + (surging ? pull : 0)) * dt; }
    else { F.tension = Math.max(0, F.tension - C.calm * dt); F.line -= (surging ? C.swim : C.slack) * dt; }
    if (F.tension >= 1) { this.stopFishing(); this.emit('snap', 'pier', { item: F.key }, F.pier); }
    else if (F.line >= 1) { this.stopFishing(); this.land(F); }
    else if (F.line <= 0) { this.stopFishing(); this.emit('escape', 'pier', { why: 'away' }, F.pier); } },
  /* reeled all the way in: the catch, a copy of its piece at the player's feet, hears `caught` (its piece gives it) */
  land(F) { const p = this.player, o = { key: F.key, x: p.x, y: p.y }; this.emit('spawn', F.key, {}, o); Stage.burst(p.x, p.y, CFG.FISHING.spray, CFG.FISHING.splash);
    this.emit('caught', F.key, { power: F.power }, o); },
  /* where the bobber is now (the line drawn from the rod to it): flying out, floating (dipping at a bite), or coming in as the line is reeled */
  bobber() { const F = this.fishing; if (!F || !F.to) return null; const p = this.player, C = CFG.FISHING;
    if (F.phase === 'cast') { const k = Math.min(1, F.t / C.flight); return { x: F.from.x + (F.to.x - F.from.x) * k, y: F.from.y + (F.to.y - F.from.y) * k, h: Math.sin(k * Math.PI) * C.arc }; }
    const k = F.phase === 'reel' ? 1 - F.line : 1, jig = F.phase === 'reel' && F.surgeT > 0 ? Math.sin(F.t * C.jigRate) * C.jig : 0;
    return { x: p.x + (F.to.x - p.x) * k, y: p.y + (F.to.y - p.y) * k + jig, h: F.phase === 'bite' ? -C.dip : Math.sin(F.t * C.bobRate) * C.bob }; },

  /* the Studio's jump (and ?at=fishing): at the pier's end with a sea bream on the line, half reeled in */
  toFishing() { this.toPier(); const a = this.areas.find(x => x.key === 'seaside'); this.startFishing(a.pier); const F = this.fishing, J = CFG.FISHING.jump;
    F.power = J.power; this.cast(F); F.key = J.key; this.fishPhase(F, 'reel'); F.line = J.line; F.tension = J.tension; F.surgeT = 0; F.lull = J.lull; },

  /* ---- the autopilot at the pier: fishCasts casts a visit, then on to the crabs ---- */
  /* walks out along the pier (to its root on the sand first: the sea is in the way otherwise), then E at its end (true: busy fishing) */
  botFishing(a) { const B = CFG.BOT, p = this.player, q = a.pier; if (!q || (this.botCasts || 0) >= B.fishCasts) return false;
    const end = { x: this.xAt(a, q.u1 - CFG.PIER_JUMP.back), y: q.y }, root = { x: this.xAt(a, q.u0 + B.near), y: q.y }; p.useOn = null;
    if (!this.onPier(a, p.x, p.y)) { p.target = root; return true; }
    if (Math.hypot(end.x - p.x, end.y - p.y) > B.near) { p.target = end; return true; }
    p.target = null; this.botCasts = (this.botCasts || 0) + 1; this.botPower = U.rand(B.castPower[0], B.castPower[1]); Input.tapKey('KeyE'); return true; },
  /* each step of a cast: lock the meter at the power it chose, hook a bite after a beat, hold the reel but for a surge or high tension */
  botFishStep() { const F = this.fishing, B = CFG.BOT; this.player.target = null; this.player.useOn = null; F.botHold = false;
    if (F.phase === 'meter' && F.sweep > 0 && F.power >= this.botPower) Input.tapKey('KeyE');
    else if (F.phase === 'bite' && F.t >= B.hookAt) Input.tapKey('KeyE');
    else if (F.phase === 'reel') F.botHold = !(F.surgeT > 0) && F.tension < B.reelSafe; },
});
