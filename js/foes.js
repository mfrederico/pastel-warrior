// The forest's enemies, as engine: the camps the generator places (harder further from town, CFG.CAMPS), each foe's movement by its
// brain (hop: a slime's bursts; lunge: a wolf circling, crouching and lunging; archer: a goblin keeping its distance; swoop: a bat's
// dashes; orbit: a shard circling its owner; scuttle: a crab's zigzag; haunt: a ghost drifting faintly, then fading in and rushing; any foe may
// crouch and lunge when its piece runs Lunge (leaping, with leap), or stand and draw a bow when it runs Aim), its timer while
// it hunts, touching the player, being hit (a flash), knock-backs, the shots foes throw (arrows) and the player's hurt. No rules here:
// what a foe does on its timer, when touched, hit or killed is in its piece (js/pieces/slime.js, thornwolf.js, goblin.js) and the
// enemies' group (js/pieces/group-enemy.js). A foe is { key, obj }; obj has the piece's values (speed, sight, max_hp...) and hp.
Object.assign(World, {
  foes: [], camps: [],

  /* ---- the camps: a few foes round a spot in the forest; which foes depends on how far the spot is from town ---- */
  genCamps() { const C = CFG.CAMPS, W = CFG.WORLD, h = W.size / 2 - W.cell * W.border; this.foes = []; this.camps = [];
    for (let k = 0; k < C.count; k++) for (let t = 0; t < W.tries; t++) { const x = Rng.rand(-h, h), y = Rng.rand(-h, h), d = Math.hypot(x, y);
      if (d < C.minDist || !this.free(x, y, W.treeGap) || this.camps.some(c => U.dist2(c.x, c.y, x, y) < C.gap * C.gap)) continue;
      const tier = C.tiers.filter(T => d >= T.dist).pop() || C.tiers[0], camp = { x, y, tier: C.tiers.indexOf(tier) }; this.camps.push(camp);
      for (const [key, lo, hi] of tier.foes) { const n = Rng.randi(lo, hi); for (let i = 0; i < n; i++) { const a = Rng.rand(0, TAU), r = Rng.rand(0, C.spread);
        let fx = x + Math.cos(a) * r, fy = y + Math.sin(a) * r; if (this.wet(fx, fy)) { fx = x; fy = y; } this.spawnFoe(key, fx, fy, camp); } }
      break; } },
  /* a foe comes to be: its piece gives its values and hp on `spawn` */
  spawnFoe(key, x, y, camp) { const o = { x, y, face: Rng.rand(0, TAU), home: { x: camp.x, y: camp.y }, walk: 0, moving: false, z: 0, state: 'idle', thinkT: Rng.rand(0, 1), n: 0,
      hopT: Rng.rand(0, 1), slamT: 0, slamAfter: 0, hopLeft: 0, hopA: 0, crouchT: 0, lungeT: 0, lungeA: 0, knockT: 0, kx: 0, ky: 0, flashT: 0, goal: null, wait: Rng.rand(0, CFG.FOE.rest), spin: Rng.next() < 0.5 ? 1 : -1, touching: false };
    this.emit('spawn', key, {}, o); const f = { key, obj: o }; this.foes.push(f); return f; },
  isFoe(key) { return this.foes.some(f => f.key === key); },
  /* a hit on something the player can strike: a foe flashes and turns on the player; its piece decides what the hit does */
  hitThing(t, amount, source) { if (t.obj.flashT !== undefined && t.obj.brain) { t.obj.flashT = CFG.FOE.flash; t.obj.state = 'chase'; } this.emit('hit', t.key, { amount, source }, t.obj); },
  /* the player is hurt (a foe's touch, an arrow): not while still blinking from the last hurt, and only in play */
  harm(amount, source) { const p = this.player; if (!p || p.safeT > 0 || p.hp <= 0 || Game.state !== 'play') return; this.emit('hit', 'player', { amount, source }, p); },

  /* ---- a step of every foe ---- */
  /* how near a foe must be to notice the player: its own sight, capped at CFG.FOE.aggro of the ground from the player to the nearest
     screen edge (the camera shows cam.view units top to bottom; up the screen the ground is foreshortened by the camera's pitch) */
  aggroR() { const C = CFG.STAGE.cam, h = C.view / 2; return CFG.FOE.aggro * Math.min(h * Game.W / CFG.H, h / Math.sin(C.pitch * Math.PI / 180)); },
  updateFoes(dt) { const p = this.player; p.safeT = Math.max(0, (p.safeT || 0) - dt);
    for (let i = this.foes.length - 1; i >= 0; i--) { const f = this.foes[i]; if (!f.obj.gone) this.updateFoe(f, dt); if (f.obj.gone) { if (f.obj.unique && f.obj.hp <= 0) { this.slain.push(f.key); if (f.key === CFG.SEAL.guard) this.openBridge(); } /* a one-off foe (the ogre) stays slain in the saved run; the bridge's guard dead opens the bridge */ Stage.remove(f); this.foes.splice(i, 1); } } },
  updateFoe(f, dt) { const o = f.obj, p = this.player, F = CFG.FOE, W = CFG.WORLD; o.flashT = Math.max(0, o.flashT - dt); if (o.lashT > 0) o.lashT -= dt; /* a frog's tongue going back in */
    const sight = Math.min(o.sight, this.aggroR()), dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy) || 1, far = Math.hypot(o.x - o.home.x, o.y - o.home.y), inTown = Math.hypot(p.x, p.y) < W.townR, busy = o.crouchT > 0 || o.lungeT > 0 || o.slamT > 0 || o.aimT > 0 || o.fadeT > 0 || o.stayT > 0;
    /* who it is after: it notices the player within its sight, gives up when the player gets away, hides in town or it strays too far, then goes home */
    if (o.state === 'idle' && d < sight && !inTown) o.state = 'chase';
    else if (o.state === 'chase' && !busy && (d > sight * F.lose || far > (o.leash || CFG.CAMPS.leash) || inTown)) o.state = 'home';
    else if (o.state === 'home' && far < F.homeNear) o.state = 'idle';
    let vx = 0, vy = 0; const lunging = o.lungeT > 0; /* (a lunge that starts this step has not moved yet) */ const toward = (x, y, sp) => { const ax = x - o.x, ay = y - o.y, l = Math.hypot(ax, ay) || 1; vx = ax / l * sp; vy = ay / l * sp; };
    if (o.brain === 'haunt') this.stepFade(o, dt); /* a ghost: faint, fading in, or seen for its rush */
    if (o.brain === 'orbit') this.orbit(o, dt); /* a crystal shard circles the golem (js/cave.js) */
    else if (o.knockT > 0) { o.knockT -= dt; vx = o.kx; vy = o.ky; }
    else if (o.slamT > 0) this.stepSlam(f, dt); /* winding up a slam (js/quests.js): it stands still, the ring shows */
    else if (o.slamAfter > 0) o.slamAfter -= dt; /* the club down after the blow: a moment to hit back */
    else if (o.aimT > 0) { o.aimT -= dt; o.face = o.aimA; if (o.aimT <= 0) { o.loosing = true; this.emit('loose', f.key, {}, o); o.loosing = false; } } /* drawing its bow (Aim): it stands still, aimed, then looses */
    else if (o.fadeT > 0) o.face = Math.atan2(dy, dx); /* a ghost fading in: it hangs still, facing the player (the warning) */
    else if (o.brain === 'hop') { /* bursts: a hop every hop_time, toward the player when hunting */
      o.hopT -= dt; if (o.hopT <= 0) { o.hopT = o.hop_time; o.hopLeft = o.hop_len;
        o.hopA = o.state === 'chase' ? Math.atan2(dy, dx) + U.rand(-0.3, 0.3) : o.state === 'home' ? Math.atan2(o.home.y - o.y, o.home.x - o.x) : U.rand(0, TAU); }
      if (o.hopLeft > 0) { o.hopLeft -= dt; const sp = o.state === 'idle' ? o.hop_speed * F.stroll : o.hop_speed; vx = Math.cos(o.hopA) * sp; vy = Math.sin(o.hopA) * sp; o.face = o.hopA;
        o.z = Math.sin(Math.PI * (1 - Math.max(0, o.hopLeft) / o.hop_len)) * F.hopH; } else o.z = 0; }
    else if (o.lungeT > 0) { /* a lunge under way (a wolf's, a crab's pinch) */ o.lungeT -= dt; vx = Math.cos(o.lungeA) * o.lungeS; vy = Math.sin(o.lungeA) * o.lungeS; o.face = o.lungeA; }
    else if (o.crouchT > 0) { o.crouchT -= dt; o.face = o.lungeA; if (o.crouchT <= 0) o.lungeT = o.lungeLen; } /* the crouch: still, low, aimed (the telegraph) */
    else if (o.state === 'chase' && o.brain === 'lunge') { /* circles at circle_at, swinging round the player */
      const rad = U.clamp((d - o.circle_at) / o.circle_at, -1, 1), tx = -dy / d * o.spin, ty = dx / d * o.spin, mx = dx / d * rad + tx, my = dy / d * rad + ty, l = Math.hypot(mx, my) || 1;
      vx = mx / l * o.speed; vy = my / l * o.speed; o.face = Math.atan2(dy, dx); }
    else if (o.state === 'chase' && o.brain === 'scuttle') { /* a crab: sidles at the player in a zigzag, off its straight line by up to zig (radians), facing it */
      const a = Math.atan2(dy, dx) + Math.sin(this.t * o.zig_rate + o.spin * 2) * o.zig; vx = Math.cos(a) * o.speed; vy = Math.sin(a) * o.speed; o.face = Math.atan2(dy, dx); }
    else if (o.state === 'chase' && o.brain === 'swoop') { /* a bat: swoops in a straight dash for swoop_time, then picks a new one toward the player, off by up to swoop_spread */
      o.swoopT = (o.swoopT || 0) - dt; if (o.swoopT <= 0) { o.swoopT = o.swoop_time * U.rand(0.6, 1.2); o.swoopA = Math.atan2(dy, dx) + U.rand(-o.swoop_spread, o.swoop_spread); }
      vx = Math.cos(o.swoopA) * o.speed; vy = Math.sin(o.swoopA) * o.speed; o.face = o.swoopA; }
    else if (o.state === 'chase' && o.brain === 'archer') { /* keeps its distance: runs when the player closes in, comes nearer when far, sidesteps between */
      if (d < o.flee_at) toward(o.x - dx, o.y - dy, o.speed * F.flee); else if (d > o.keep_at) toward(p.x, p.y, o.speed); else { vx = -dy / d * o.spin * o.speed * F.strafe; vy = dx / d * o.spin * o.speed * F.strafe; }
      o.face = Math.atan2(dy, dx); }
    else if (o.state === 'chase' && o.brain === 'haunt') { toward(p.x, p.y, o.stayT > 0 ? o.speed : o.speed * o.drift); o.face = Math.atan2(dy, dx); } /* a ghost: a slow drift while faint, a rush once seen */
    else if (o.state === 'chase') toward(p.x, p.y, o.speed);
    else if (o.state === 'home') toward(o.home.x, o.home.y, o.speed);
    else { /* idle: ambles round its camp, standing about between strolls */
      if (!o.goal) { if ((o.wait -= dt) <= 0) { const a = U.rand(0, TAU), r = U.rand(0, CFG.CAMPS.spread); o.goal = { x: o.home.x + Math.cos(a) * r, y: o.home.y + Math.sin(a) * r }; } }
      else if (Math.hypot(o.goal.x - o.x, o.goal.y - o.y) < CFG.WALK.arrive) { o.goal = null; o.wait = U.rand(0.5, 1) * F.rest; }
      else toward(o.goal.x, o.goal.y, o.speed * F.stroll); }
    if (o.state !== 'chase' && o.brain !== 'hop' && (vx || vy) && o.knockT <= 0 && o.lungeT <= 0) o.face = Math.atan2(vy, vx); /* strolling or going home: it looks where it walks */
    const was = { x: o.x, y: o.y }; if (vx || vy) this.move(o, vx * dt, vy * dt, o.radius);
    const td = Math.hypot(o.x, o.y), keep = W.townR + F.townPad; if (td < keep) { o.x = o.x / (td || 1) * keep; o.y = o.y / (td || 1) * keep; } /* no foe enters town */
    if (o.wades) o.z = this.wet(o.x, o.y) ? -CFG.WORLD.waterDrop : 0; /* a wader stands down in the water */
    if (o.leap) o.z = o.lungeT > 0 ? Math.sin(Math.PI * (1 - o.lungeT / o.lungeLen)) * o.leap : 0; /* a leaper (a ghoul) arcs up through its lunge */
    if (o.fly) o.z = o.fly * (1 + Math.sin(this.t * CFG.FOE.flap + o.spin * 3) * CFG.FOE.flyBob); /* a flier (a bat) bobs in the air */
    const moved = Math.hypot(o.x - was.x, o.y - was.y); o.moving = moved > 0.01; o.walk += moved / (o.radius || 10);
    if (lunging && o.lungeT > 0 && moved < o.lungeS * dt * CFG.WALK.stuck) o.lungeT = 0; /* a lunge into a tree stops there */
    if (o.goal && moved < o.speed * F.stroll * dt * CFG.WALK.stuck) { o.goal = null; o.wait = F.rest; }
    /* its timer, while it hunts: the piece decides (the wolf crouches to lunge, the goblin shoots) */
    if (o.state === 'chase' && Game.state === 'play') { o.thinkT -= dt; if (o.thinkT <= 0) { o.thinkT = o.think; o.n++; this.emit('timer', f.key, { n: o.n, dist: Math.round(d) }, o); } }
    /* touching the player: once each time they meet (a slime bumps, a wolf's lunge lands); a ghost touches only once it has faded in */
    const on = U.hit(p.x, p.y, p.radius, o.x, o.y, o.radius) && !(o.brain === 'haunt' && o.fade < 1); if (on && !o.touching && !o.gone) this.emit('touch', f.key, { by: 'player' }, o); o.touching = on; },

  /* ---- what a foe's piece can do ---- */
  /* pushed back away from the player (a hit, a bump); a lunge or a crouch is cut short */
  knock(o, force) { const p = this.player, a = Math.atan2(o.y - p.y, o.x - p.x); o.kx = Math.cos(a) * force; o.ky = Math.sin(a) * force; o.knockT = CFG.FOE.knock; o.lungeT = 0; o.crouchT = 0; o.aimT = 0; }, /* a hit spoils a bow's draw too */
  /* the wolf's lunge: a crouch of `crouch` seconds aimed where the player is now, then a straight dash at `speed` for `time` seconds */
  /* the Studio's jump (and ?at=wolf): the player, with a sword, near the thornwolf nearest town, so its crouch and lunge show at once */
  toWolf() { const p = this.player, ws = this.foes.filter(f => f.key === 'thornwolf'); if (!ws.length) return; if (!p.gear.weapon) this.giveItem('twig-sword');
    const o = ws.reduce((a, b) => Math.hypot(a.obj.x, a.obj.y) < Math.hypot(b.obj.x, b.obj.y) ? a : b).obj, d = CFG.WOLF_JUMP.stand, a = Math.atan2(-o.y, -o.x);
    p.x = o.x + Math.cos(a) * d; p.y = o.y + Math.sin(a) * d; p.face = a + Math.PI; Stage.focus.x = p.x; Stage.focus.y = p.y; },
  lunge(o, crouch, speed, time) { if (o.crouchT > 0 || o.lungeT > 0 || o.knockT > 0) return false; const p = this.player; o.lungeA = Math.atan2(p.y - o.y, p.x - o.x); o.crouchT = crouch; o.lungeS = speed; o.lungeLen = time; o.face = o.lungeA; return true; },
  /* the Aim function: the foe stands and draws its bow for time seconds, aimed where the player stands now (its line shows on the ground,
     js/render.js), then hears `loose` (its piece shoots then); false when it is already aiming or knocked back */
  aim(o, time) { if (o.aimT > 0 || o.knockT > 0) return false; const p = this.player; o.aimA = Math.atan2(p.y - o.y, p.x - o.x); o.aimT = time; o.aimWarn = time; o.face = o.aimA; return true; },
  /* the Lash function: a bog frog's tongue shoots out along the line it aimed (Aim), reach long; the foe hears `lash`, hit yes when the
     player stood within width of that line (its piece hurts them); the tongue shows out for CFG.FOE.lash seconds */
  lash(o, reach, width) { const p = this.player, a = o.aimA !== undefined ? o.aimA : Math.atan2(p.y - o.y, p.x - o.x), s = [o.x, o.y, o.x + Math.cos(a) * reach, o.y + Math.sin(a) * reach];
    o.lashT = CFG.FOE.lash; o.lashA = a; o.lashLen = reach; o.face = a; const hit = this.segDist(p.x, p.y, s) < width + p.radius; const f = this.foes.find(t => t.obj === o); if (f) this.emit('lash', f.key, { hit: hit ? 'yes' : 'no' }, o); return hit; },
  /* the FadeIn function: a ghost fades in over time seconds (hanging still: its warning), then is seen for stay seconds, rushing at the
     player (it touches only now), then fades back out; false when it is already fading in or seen */
  fadeIn(o, time, stay) { if (o.fadeT > 0 || o.stayT > 0) return false; o.fadeT = time; o.fadeWarn = time; o.fadeStay = stay; return true; },
  /* each step of a ghost: o.fade is how seen it is (its faint up to 1) */
  stepFade(o, dt) { if (o.fade === undefined) o.fade = o.faint;
    if (o.fadeT > 0) { o.fadeT -= dt; o.fade = o.faint + (1 - o.faint) * Math.min(1, 1 - o.fadeT / o.fadeWarn); if (o.fadeT <= 0) { o.fade = 1; o.stayT = o.fadeStay; } }
    else if (o.stayT > 0) { o.stayT -= dt; o.fade = 1; } else o.fade = Math.max(o.faint, o.fade - dt * CFG.FOE.fadeOut); },
  /* a foe throws a shot (an arrow) at the player; its speed, damage and life are the shot's piece's */
  foeShoot(from, key) { const p = this.player, a = from.loosing ? from.aimA : Math.atan2(p.y - from.y, p.x - from.x), /* a drawn bow looses where it was aimed */ o = { x: from.x + Math.cos(a) * from.radius, y: from.y + Math.sin(a) * from.radius, dir: a, age: 0, hitSet: [], foe: true };
    this.emit('spawn', key, { by: 'foe' }, o); o.vx = Math.cos(a) * o.speed; o.vy = Math.sin(a) * o.speed; from.face = a; const s = { key, obj: o }; this.shots.push(s); Stage.add(s); },
});
