// The 2.5D stage (three.js, vendored in js/vendor): the game is played on a flat plane (world.js: x east, y south), drawn in
// 3D as pastel voxels from a fixed isometric camera (orthographic, CFG.STAGE.cam: pitch and yaw). A renderer draws into its own
// canvas, which Render copies onto the kit's canvas each frame, so the HUD and the screens draw on top as in any kit game.
// Stage.build(World) turns a generated world into blocks (instanced where there are many: ground cells, trees); Stage.sync
// moves the living things each frame; Stage.add / Stage.remove put a thing made during play (a coin, a pebble) in and out. Stage.at(x, y) is a plane point in 3D; Stage.project and Stage.ground go between the
// plane and the screen; Stage.dir turns a screen-direction (up is away from the camera) into a plane direction.
const Stage = {
  ok: false, focus: { x: 0, y: 0 }, mats: {}, root: null,
  ready(fn) { if (window.THREE) fn(); else window.addEventListener('three-ready', fn, { once: true }); },
  /* the renderer, the isometric camera, a soft sky light and a sun. Without WebGL, ok stays false and Render draws a plain backdrop */
  init() {
    const T = THREE; this.T = T;
    try { this.canvas = document.createElement('canvas'); this.R = new T.WebGLRenderer({ canvas: this.canvas, antialias: true }); }
    catch (e) { console.error('Stage: no WebGL in this browser, so the 3D stage is off:', e); return false; }
    this.R.setPixelRatio(1);
    const sc = this.scene = new T.Scene(); sc.background = new T.Color(CFG.STAGE.sky); sc.fog = new T.Fog(CFG.STAGE.sky, CFG.STAGE.fogNear, CFG.STAGE.fogFar);
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 8000); // sized in resize(): CFG.STAGE.cam.view world units from top to bottom
    sc.add(this.hemi = new T.HemisphereLight('#fff6fb', '#cbb8e6', 1.9)); this.hemiBase = this.hemi.intensity; // pastel: a pink-white sky over lilac shade, so shadows stay soft and coloured
    const sun = new T.DirectionalLight('#fff3e0', 1.5); sun.position.set(400, 700, 150); sc.add(sun);
    this.unit = new T.BoxGeometry(1, 1, 1); this.ray = new T.Raycaster(); this.plane = new T.Plane(new T.Vector3(0, 1, 0), 0); this.v = new T.Vector3();
    this.resize(Game.W, CFG.H); this.ok = true; return true;
  },
  resize(w, h) { if (!this.R) return; this.R.setSize(w, h, false); const v = CFG.STAGE.cam.view / 2, a = w / h;
    Object.assign(this.cam, { left: -v * a, right: v * a, top: v, bottom: -v }); this.cam.updateProjectionMatrix(); },
  /* a point of the plane (world.js x, y) as a 3D position: x east, y south (three's +z), at height h */
  at(x, y, h = 0) { return new this.T.Vector3(x, h, y); },
  /* screen directions to the plane: up on the screen is away from the camera, right is the camera's right */
  dir(ax, ay) { const y = CFG.STAGE.cam.yaw * Math.PI / 180, fx = -Math.sin(y), fy = -Math.cos(y), rx = Math.cos(y), ry = -Math.sin(y);
    const x = rx * ax - fx * ay, z = ry * ax - fy * ay, m = Math.hypot(x, z) || 1, k = Math.min(1, Math.hypot(ax, ay)); return { x: x / m * k, y: z / m * k }; },
  /* a plane point (at height h) to canvas units, and a canvas point back to the plane (null when the stage is off) */
  project(x, y, h = 0) { if (!this.ok) return { x: Game.W / 2, y: CFG.H / 2 }; this.v.set(x, h, y).project(this.cam); return { x: (this.v.x + 1) / 2 * Game.W, y: (1 - this.v.y) / 2 * CFG.H }; },
  ground(sx, sy) { if (!this.ok) return null; this.ray.setFromCamera(new this.T.Vector2(sx / Game.W * 2 - 1, 1 - sy / CFG.H * 2), this.cam);
    const p = new this.T.Vector3(); return this.ray.ray.intersectPlane(this.plane, p) ? { x: p.x, y: p.z } : null; },

  /* ---- blocks ---- */
  mat(color) { return this.mats[color] || (this.mats[color] = new this.T.MeshLambertMaterial({ color })); },
  /* one box standing on y (its bottom), centred on x, z */
  /* a material that shines in its own colour (a glowing blade): glow 0 to 1 is how much */
  glowMat(color, glow) { const k = color + '*' + glow; return this.mats[k] || (this.mats[k] = new this.T.MeshLambertMaterial({ color, emissive: new this.T.Color(color).multiplyScalar(glow) })); },
  box(parent, w, h, d, color, x, y, z, mat) { const m = new this.T.Mesh(this.unit, mat || this.mat(color)); m.scale.set(w, h, d); m.position.set(x, y + h / 2, z); parent.add(m); return m; },
  /* many boxes in one draw: list of [x, y, z, w, h, d, color] (y the bottom) */
  many(parent, list) { if (!list.length) return null; const T = this.T, im = new T.InstancedMesh(this.unit, new T.MeshLambertMaterial({ color: '#ffffff' }), list.length), o = new T.Object3D(), c = new T.Color();
    list.forEach((b, i) => { o.position.set(b[0], b[1] + b[4] / 2, b[2]); o.scale.set(b[3], b[4], b[5]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.set(b[6])); });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; parent.add(im); return im; },
  /* a shaken tree (World.shaken, its wob the seconds left): its two canopy blocks lean and sway back and forth, dying away; at wob 0
     they stand as built. CFG.STAGE.treeShake: freq how fast it sways, lean how far it tips (radians), sway how far it shifts sideways */
  shakeTree(t) { if (!this.ok || !this.treeIm || !this.treeIm[0]) return; const S = CFG.STAGE.treeShake, w = t.wob > 0 ? Math.sin(t.wob * S.freq) * Math.min(1, t.wob) : 0, o = this.tmp || (this.tmp = new this.T.Object3D());
    this.treeIm.forEach((im, k) => { const b = this.treeBox[k][t.i]; if (!b) return; o.position.set(b[0] + w * S.sway * (k + 1), b[1] + b[4] / 2, b[2] - w * S.sway * (k + 1) * 0.5); o.rotation.set(w * S.lean, 0, w * S.lean * 1.3); o.scale.set(b[3], b[4], b[5]); o.updateMatrix(); im.setMatrixAt(t.i, o.matrix); im.instanceMatrix.needsUpdate = true; }); },
  /* a steady pick from a list by a number, so the same world is painted the same way */
  pick(list, n) { return list[Math.abs(Math.floor(n)) % list.length]; },

  /* ---- the world as voxels ---- */
  build(Wd) {
    if (this.root) this.scene.remove(this.root); const g = this.root = new this.T.Group(); this.scene.add(g); this.tops = []; /* the raised ground, for groundAt */
    const W = CFG.WORLD, P = CFG.PAL, K = Wd.KIND, c = W.cell, n = Wd.n, cells = [];
    /* the ground: one block per cell, the river's blocks sunk below the grass */
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = Wd.cells[j * n + i], p = Wd.cellAt(i, j), h = (i * 7 + j * 13 + ((i * j) % 5));
      if (k === K.water) cells.push([p.x, -W.depth, p.y, c, W.depth - W.waterDrop, c, this.pick(P.water, h)]);
      else cells.push([p.x, -W.depth, p.y, c, W.depth, c, this.pick(k === K.plaza ? P.plaza : k === K.path ? P.path : P.grass, h)]); }
    this.many(g, cells);
    /* beyond the map's edge the meadow goes on (the border trees keep the player in), so the sky never shows through the ground; it lies
       below the areas' base slabs (their tops at -W.depth - 1), never level with one, or the two would flicker as the camera moves */
    const outer = new this.T.Mesh(new this.T.PlaneGeometry(W.size * 4, W.size * 4), this.mat(P.grass[2])); outer.rotation.x = -Math.PI / 2; outer.position.y = -W.depth - 3; g.add(outer); this.outer = outer;
    /* trees: a lilac trunk and two stacked canopy blocks, a few colours of leaves */
    const trunks = [], low = [], top = [];
    for (const t of Wd.trees) { const s = t.s, col = this.pick(P.leaves, t.look * 97), th = 30 * s;
      trunks.push([t.x, 0, t.y, 12 * s, th, 12 * s, this.pick(P.trunk, t.look * 13)]);
      low.push([t.x, th, t.y, 46 * s, 30 * s, 46 * s, col]); top.push([t.x, th + 30 * s, t.y, 30 * s, 20 * s, 30 * s, col]); }
    this.treeBox = [low, top]; this.treeIm = [this.many(g, trunks), this.many(g, low), this.many(g, top)].slice(1); /* the canopies, kept to shake a tree */
    /* the town: houses with stepped roofs and a door facing the square, and the well */
    for (const h of Wd.houses) this.house(g, h);
    this.box(g, W.wellR * 2, 16, W.wellR * 2, P.stone[0], 0, 0, 0); this.box(g, W.wellR * 1.4, 2, W.wellR * 1.4, P.water[0], 0, 16, 0);
    this.box(g, 4, 30, 4, P.rail, W.wellR - 4, 16, 0); this.box(g, 4, 30, 4, P.rail, -W.wellR + 4, 16, 0); this.box(g, W.wellR * 2 + 6, 6, 16, P.roof[1], 0, 46, 0);
    /* the bridge: planks across the river with rails on both sides */
    const b = Wd.bridge, planks = [];
    for (let x = -b.len / 2; x < b.len / 2; x += 14) planks.push([b.x + x + 7, 0, b.y, 12, 5, b.w, this.pick(P.plank, x / 14)]);
    planks.push([b.x, 5, b.y - b.w / 2, b.len, 10, 5, P.rail], [b.x, 5, b.y + b.w / 2, b.len, 10, 5, P.rail]); this.many(g, planks);
    /* the cave mouth: a heap of pale rocks round a dark doorway that faces town */
    const cv = new this.T.Group(); cv.position.set(Wd.cave.x, 0, Wd.cave.y); cv.rotation.y = -Wd.cave.face; g.add(cv); const R = W.caveR;
    this.box(cv, R * 1.6, R * 0.9, R * 2, P.stone[0], -R * 0.3, 0, 0); this.box(cv, R * 1.1, R * 0.6, R * 1.4, P.stone[1], -R * 0.4, R * 0.9, 0); this.box(cv, R * 0.6, R * 0.4, R * 0.8, P.stone[0], -R * 0.5, R * 1.5, 0);
    this.box(cv, 6, R * 0.65, R * 0.8, P.cave, R * 0.5, 0, 0); this.box(cv, R * 0.5, R * 0.5, R * 0.6, P.stone[1], R * 0.1, 0, R * 1.1); this.box(cv, R * 0.4, R * 0.4, R * 0.5, P.stone[1], R * 0.2, 0, -R * 1.1);
    this.buildCave(g, Wd); this.wave = null; this.mists = []; this.snow = null; for (const a of Wd.areas || []) { this.buildArea(g, Wd, a); if (a.far) this.cairn(g, a.far); } /* the Seaside and the City (js/areas.js), and each area's far-end cairn */
    for (const w of Wd.ways || []) w.mesh = this.signpost(g, w);
    for (const t of Wd.guards || []) t.obj.mesh = this.guard(g, t.obj); /* the City's spear guards (js/city.js) */
    /* the living things: each keeps its own group, moved by sync() */
    for (const bu of Wd.bushes) bu.mesh = this.bush(g, bu);
    Wd.player.mesh = this.figure(g, { tunic: P.tunic, legs: P.legs, patch: P.patch });
    for (const f of Wd.folk) { const [tu, le] = P.folk[f.look]; f.mesh = this.figure(g, { tunic: tu, legs: le, hat: P.roof[f.look % P.roof.length] }); }
    /* the townsfolk with a trade, dressed by their pieces (tunic, legs, hat, hat_height, beard, apron); the smith gets an anvil beside him */
    for (const t of Wd.town) { const o = t.obj; o.mesh = o.spear ? this.guard(g, o) /* the palace guards: a halberd and a shield (js/palace.js) */ : this.figure(g, { tunic: o.tunic, legs: o.legs, hat: o.hat, hatH: o.hat_height, beard: o.beard ? P.beard : null, apron: o.apron, crown: o.crown, cape: o.cape });
      if (t.key === 'smith') { const a = o.home + Math.PI / 2, ax = o.x + Math.cos(a) * 34, ay = o.y + Math.sin(a) * 34;
        this.box(g, 16, 14, 16, P.anvil, ax, 0, ay); this.box(g, 30, 10, 18, P.anvil, ax, 14, ay); }
      if (o.stall) this.stall(g, o); } /* a city seller's stall behind them (js/city.js) */
    for (const f of Wd.foes) f.mesh = this.foe(g, f);
    for (const it of Wd.items) this.add(it); for (const sh of Wd.shots) this.add(sh); this.bits = [];
    this.sync(Wd);
  },
  /* a market stall behind a seller (the City's, js/city.js): a wooden counter, two posts and a striped awning of the seller's colour (its
     piece's stall), set CFG.CITY_FOLK.stallBack behind them, across the way they face */
  stall(g, o) { const S = CFG.CITY_FOLK, P = CFG.PAL, a = o.home + Math.PI, x = o.x + Math.cos(a) * S.stallBack, y = o.y + Math.sin(a) * S.stallBack, m = new this.T.Group();
    m.position.set(x, 0, y); m.rotation.y = -o.home; g.add(m); const w = S.stallW, d = S.stallD;
    this.box(m, d, 26, w, P.stallWood, 0, 0, 0); this.box(m, d + 4, 4, w + 4, P.stallTop, 0, 26, 0); /* the counter and its top */
    for (const sd of [-1, 1]) this.box(m, 5, S.stallH, 5, P.stallWood, -d / 2, 0, sd * w / 2); /* two posts at the back */
    for (let k = 0; k < 4; k++) this.box(m, d + 14, 5, w / 4 + 1, k % 2 ? '#ffffff' : o.stall, 4, S.stallH, -w / 2 + w / 8 + k * w / 4); /* the striped awning */
    return m; },
  /* a house (the town's, the City's): walls, a stepped roof and a door with two windows on its +x side, which faces away from h.a */
  house(g, h) { const P = CFG.PAL, W = CFG.WORLD, o = new this.T.Group(); o.position.set(h.x, 0, h.y); o.rotation.y = -h.a + Math.PI; g.add(o);
    const wl = this.pick(P.wall, h.look), rf = this.pick(P.roof, h.look);
    this.box(o, W.houseW, W.houseH, W.houseD, wl, 0, 0, 0);
    for (let r = 0; r < 3; r++) this.box(o, W.houseW + 12 - r * 26, 12, W.houseD + 12 - r * 26, rf, 0, W.houseH + r * 12, 0);
    this.box(o, 4, 34, 22, P.door, W.houseW / 2, 0, 0); this.box(o, 4, 14, 14, '#bfe3ff', W.houseW / 2, 34, 26); this.box(o, 4, 14, 14, '#bfe3ff', W.houseW / 2, 34, -26); return o; },
  /* the cave (js/cave.js): floor blocks, rock walls studded with crystals, the daylight of the way out, the chests, the rune stones
     and the boss door. A steady number per cell picks its colour and height, so the same cave looks the same */
  buildCave(g, Wd) { const cv = Wd.cv; if (!cv) return; const C = CFG.CAVE, P = CFG.PAL, c = C.cell, floor = [], rock = [], gems = [];
    for (let j = 0; j < cv.m; j++) for (let i = 0; i < cv.n; i++) { const k = cv.cells[j * cv.n + i]; if (!k) continue; const p = Wd.caveCell(i, j), h = (i * 7 + j * 13 + ((i * j) % 5)), u = ((i * 92821 + j * 68917) % 1000) / 1000;
      if (k === 1) { floor.push([p.x, -CFG.WORLD.depth, p.y, c, CFG.WORLD.depth, c, this.pick(P.cavefloor, h)]); continue; }
      const rh = C.rockH[0] + u * (C.rockH[1] - C.rockH[0]) * (k === 3 ? 1.3 : 1); rock.push([p.x, -CFG.WORLD.depth, p.y, c, rh + CFG.WORLD.depth, c, this.pick(P.rock, h)]);
      if (k === 2 && u < C.crystals) gems.push([p.x + (u - 0.05) * 80, rh, p.y, 12, 20 + u * 60, 12, this.pick(P.crystal, h)]); }
    this.many(g, floor); this.many(g, rock); this.many(g, gems);
    /* the way out: a column of daylight over a pale patch of floor */
    const ex = Wd.exit, gl = this.glowMat(ex.color || '#fff3c4', 0.9); this.box(g, 70, 2, 70, ex.color || '#fff3c4', ex.x, 0, ex.y, gl); this.box(g, 46, 320, 46, ex.color || '#fff3c4', ex.x, 0, ex.y, gl);
    /* chests: a lilac box with brass bands, its lid on a hinge at the back */
    for (const o of Wd.chests) { const m = new this.T.Group(), r = o.radius || 18, lid = new this.T.Group(); m.position.set(o.x, 0, o.y); g.add(m);
      this.box(m, r * 2, r * 1.1, r * 1.4, o.wood || '#c9a7e0', 0, 0, 0); this.box(m, 4, r * 1.12, r * 1.45, o.band || '#f2c95c', -r * 0.5, 0, 0); this.box(m, 4, r * 1.12, r * 1.45, o.band || '#f2c95c', r * 0.5, 0, 0);
      lid.position.set(0, r * 1.1, -r * 0.7); m.add(lid); this.box(lid, r * 2.05, r * 0.5, r * 1.45, o.wood || '#c9a7e0', 0, 0, r * 0.72); this.box(lid, 6, 6, 4, o.band || '#f2c95c', 0, 0, r * 1.45); o.mesh = m; o.lidMesh = lid; }
    /* rune stones: a standing stone with its glyph on each face, glowing once lit */
    for (const o of Wd.runes) { const m = new this.T.Group(), r = o.radius || 16, col = P.glyph[o.glyph]; m.position.set(o.x, 0, o.y); g.add(m);
      this.box(m, r * 1.6, r * 3, r * 1.6, o.stone || '#c9c0dc', 0, 0, 0); this.box(m, r * 1.2, r * 0.5, r * 1.2, o.stone || '#c9c0dc', 0, r * 3, 0);
      o.glyphMesh = this.box(m, r * 1.7, r * 0.9, r * 1.7, col, 0, r * 1.6, 0); o.glyphCol = col; o.mesh = m; }
    /* the boss door: a carved slab across the passage, its three glyphs in a row (render.js makes them glow in the runes' order) */
    const d = Wd.door, dm = new this.T.Group(), w = C.tunnel + c * 2; dm.position.set(d.x, 0, d.y); dm.rotation.y = -d.a; g.add(dm);
    this.box(dm, 24, 110, w, d.stone || '#b7aed0', 0, 0, 0); this.box(dm, 30, 14, w + 10, P.rock[0], 0, 110, 0);
    for (let i = 0; i < 3; i++) this.box(dm, 28, 18, 18, P.glyph[i], 0, 66, (i - 1) * 30);
    d.mesh = dm; },
  /* an area (the Seaside): its ground blocks (grass, sand, wet sand a little lower, the sea sunk below as the river is), the pier's planks
     on posts, the rocks; then the waves' blocks, moved by waves() while the player is there */
  buildArea(g, Wd, a) { if (a.kind === 'city') { this.buildCity(g, Wd, a); return; } if (a.kind === 'desert') { this.buildDesert(g, Wd, a); return; } if (a.kind === 'graveyard') { this.buildGraveyard(g, Wd, a); return; } if (a.kind === 'catacomb') { this.buildCatacomb(g, Wd, a); return; } if (a.kind === 'marsh') { this.buildMarsh(g, Wd, a); return; } if (a.kind === 'pass') { this.buildPass(g, Wd, a); return; } if (a.kind === 'palace') { this.buildHall(g, Wd, a); return; } if (a.kind === 'army') { this.buildField(g, Wd, a); return; } const P = CFG.PAL, W = CFG.WORLD, S = CFG.SEASIDE, K = Wd.SEA, c = a.cell, cells = [];
    for (let j = 0; j < a.m; j++) for (let i = 0; i < a.n; i++) { const k = a.cells[j * a.n + i], x = a.gx0 + (i + 0.5) * c, y = a.gy0 + (j + 0.5) * c, h = (i * 7 + j * 13 + ((i * j) % 5));
      if (k === K.sea) cells.push([x, -W.depth, y, c, W.depth - W.waterDrop, c, this.pick(P.sea, h)]);
      else cells.push([x, -W.depth, y, c, W.depth - (k === K.wet ? 2 : 0), c, this.pick(k === K.grass ? P.grass : k === K.wet ? P.wetSand : P.sand, h)]); }
    this.many(g, cells);
    /* the pier: planks across it from up the sand out over the water, a post at each side every few planks, a low rail at its far end */
    const q = a.pier, planks = []; let k = 0; for (let u = q.u0; u < q.u1; u += 14, k++) { const x = Wd.xAt(a, u + 7); planks.push([x, 0, q.y, 12, 5, S.pierW, this.pick(P.plank, k)]);
      if (k % 5 === 0) for (const sd of [-1, 1]) planks.push([x, -W.waterDrop - 4, q.y + sd * (S.pierW / 2 - 3), 8, W.waterDrop + 14, 8, P.rail]); }
    planks.push([Wd.xAt(a, q.u1 - 3), 5, q.y, 5, 10, S.pierW, P.rail]); this.many(g, planks);
    /* rocks: a pale stone with a smaller one on top */
    const rocks = []; for (const r of a.rocks) { const col = this.pick(P.rockSea, r.look * 7); rocks.push([r.x, 0, r.y, r.r * 2, r.r * 1.1, r.r * 1.8, col], [r.x + r.r * 0.2, r.r * 1.1, r.y - r.r * 0.1, r.r * 1.1, r.r * 0.6, r.r, this.pick(P.rockSea, r.look * 13 + 1)]); }
    this.many(g, rocks);
    /* the waves: foam washing up the sand at the shore, and rows of swells rolling in to it, one block every foam units along the shore */
    const V = CFG.WAVES, v0 = a.gy0 - a.cy, n = Math.ceil((a.gy1 - a.gy0) / V.foam), foam = [], swell = [];
    for (let i = 0; i < n; i++) { foam.push([0, 0, 0, 1, 1, 1, P.foam]); for (let r = 0; r < V.rows; r++) swell.push([0, 0, 0, 1, 1, 1, P.swell]); }
    this.wave = { a, v0, n, foam: this.many(g, foam), swell: this.many(g, swell) }; this.waves(0); },
  /* the Desert (js/desert.js): its ground blocks (sand, dunes raised by their rise, baked flats a little lower with darker cracks), past its
     edges one slab; the rocks framing it, the cacti (a trunk, an arm or two, a pink flower on top) and the bones (a skull and a few ribs) */
  buildDesert(g, Wd, a) { const P = CFG.PAL, W = CFG.WORLD, D = CFG.DESERT, K = Wd.DESK, c = a.cell, cells = [], cracks = [], tops = this.topsOf(a);
    for (let j = 0; j < a.m; j++) for (let i = 0; i < a.n; i++) { const k = a.cells[j * a.n + i], h = (i * 7 + j * 13 + ((i * j) % 5)), x = a.gx0 + (i + 0.5) * c, y = a.gy0 + (j + 0.5) * c;
      if (x < a.x0 - c * 3 || x > a.x1 + c * 3 || y < a.y0 - c * 3 || y > a.y1 + c * 3) continue; /* past its edges: the slab below */
      if (k === K.lake || k === K.salt) { const L = CFG.LAKEBED, lake = k === K.lake, top = lake ? -L.sink : -L.sink * 0.4; tops[j * a.n + i] = top; cells.push([x, -W.depth, y, c, W.depth + top, c, this.pick(lake ? P.lakebed : P.salt, h)]); /* the old lakebed's clay, sunk below the sand, and the salt crust of its shore */
        if (lake) cracks.push([x + (h % 5 - 2) * 5, top, y + (h % 3 - 1) * 6, (h % 2 ? c * 0.9 : 4), 1, (h % 2 ? 4 : c * 0.9), P.lakeCrack], [x - (h % 4) * 3, top, y, (h % 2 ? 4 : c * 0.6), 1, (h % 2 ? c * 0.6 : 4), P.lakeCrack]); /* the clay crazed into plates */
        continue; }
      const top = k === K.flat ? -2 : a.rise[j * a.n + i]; tops[j * a.n + i] = top; cells.push([x, -W.depth, y, c, W.depth + top, c, this.pick(k === K.dune ? P.dune : k === K.flat ? P.flat : P.sand, h)]);
      if (k === K.flat && h % 3 === 0) cracks.push([x + (h % 5 - 2) * 4, -2, y, (h % 2 ? c * 0.8 : 3), 1, (h % 2 ? 3 : c * 0.8), P.crack]); }
    this.many(g, cells); this.many(g, cracks); this.box(g, a.gx1 - a.gx0, W.depth, a.gy1 - a.gy0, P.sand[1], (a.gx0 + a.gx1) / 2, -W.depth * 2 - 1, (a.gy0 + a.gy1) / 2); /* the slab under it all, its top below the cells' bottoms (the flats and the lakebed sink below 0) */
    const rocks = []; for (const r of a.rocks) rocks.push([r.x, 0, r.y, r.r * 2, r.r * 1.2, r.r * 1.8, this.pick(P.desertRock, r.look * 7)], [r.x - r.r * 0.2, r.r * 1.2, r.y + r.r * 0.1, r.r * 1.2, r.r * 0.7, r.r, this.pick(P.desertRock, r.look * 11 + 1)]);
    this.many(g, rocks);
    const cac = [], R = D.cactusR; for (const q of a.cacti) { const hh = R * 5 * q.h, col = this.pick(P.cactus, q.look * 9);
      cac.push([q.x, 0, q.y, R * 1.6, hh, R * 1.6, col], [q.x, hh, q.y, R, R * 0.6, R, P.cactusFlower]);
      for (let k = 0; k < q.arms; k++) { const sd = k ? -1 : 1, ay = hh * (0.35 + k * 0.15); cac.push([q.x + sd * R * 1.4, ay, q.y, R * 1.4, R * 0.9, R * 0.9, col], [q.x + sd * R * 1.9, ay, q.y, R * 0.9, R * 2.2, R * 0.9, col]); } }
    this.many(g, cac);
    const bones = []; for (const b of a.bones) { const cx = Math.cos(b.a), sy = Math.sin(b.a);
      bones.push([b.x, 0, b.y, 12, 10, 12, P.bone], [b.x + cx * 7, 3, b.y + sy * 7, 4, 3, 4, P.boneShade]); /* a skull, its jaw */
      for (let k = 1; k <= 3; k++) bones.push([b.x - cx * (10 + k * 7), 0, b.y - sy * (10 + k * 7), cx * cx > 0.5 ? 3 : 18, 3, cx * cx > 0.5 ? 18 : 3, P.bone]); } /* three ribs behind it */
    this.many(g, bones); if (a.lake) this.lakebed(g, a); },
  /* the Desert's old lakebed (js/desert.js): dead reeds along its old shore, fish skeletons on its clay, a rowboat stranded on its side, and
     the buried chest: a mound of sand over a chest (its piece's wood and bands) that rises out of the clay as it is dug, its lid on a hinge */
  lakebed(g, a) { const P = CFG.PAL, L = CFG.LAKEBED, l = a.lake, s = -L.sink, bits = [];
    for (const r of a.reeds) for (let k = 0; k < 4; k++) bits.push([r.x + (k - 1.5) * 5, -L.sink * 0.4, r.y + ((k * 7 + r.look * 10) % 7 - 3), 2.5, 16 + ((k * 13 + r.look * 40) % 18), 2.5, this.pick(P.reed, k + r.look * 3)]);
    for (const f of a.fish) { const cx = Math.cos(f.a), sy = Math.sin(f.a); bits.push([f.x + cx * 12, s, f.y + sy * 12, 8, 4, 8, P.bone], [f.x - cx * 12, s, f.y - sy * 12, 6, 3, 6, P.boneShade]); /* a skull and a tail */
      for (let k = -1; k <= 1; k++) bits.push([f.x + cx * k * 6, s, f.y + sy * k * 6, cx * cx > 0.5 ? 2 : 12, 2, cx * cx > 0.5 ? 12 : 2, P.bone]); } /* its spine's ribs */
    this.many(g, bits);
    /* the rowboat, its planks greyed by the sun, a thwart across it and an oar beside it */
    const b = new this.T.Group(), n = L.boatLen; b.position.set(l.boat.x, s, l.boat.y); b.rotation.y = -l.boat.a; b.rotation.z = 0.12; g.add(b);
    this.box(b, n * 0.8, 6, 30, P.boat[1], 0, 0, 0); this.box(b, n, 14, 6, P.boat[0], 0, 6, 15); this.box(b, n, 14, 6, P.boat[0], 0, 6, -15); this.box(b, 6, 16, 30, P.boat[1], n * 0.5, 4, 0); this.box(b, 6, 12, 26, P.boat[1], -n * 0.45, 6, 0);
    this.box(b, 6, 4, 30, P.boat[0], 0, 14, 0); this.box(b, n * 0.7, 3, 5, P.boat[0], 10, 0, 34);
    /* the buried chest */
    const o = a.dig; if (!o) return; const r = o.radius || 18, m = new this.T.Group(), lid = new this.T.Group(), wood = o.wood || '#b99ad0', band = o.band || '#d9b35c'; o.sunk = s - r * 1.6;
    m.position.set(o.x, o.sunk, o.y); g.add(m); this.box(m, r * 2, r * 1.1, r * 1.4, wood, 0, 0, 0); this.box(m, 4, r * 1.12, r * 1.45, band, -r * 0.5, 0, 0); this.box(m, 4, r * 1.12, r * 1.45, band, r * 0.5, 0, 0);
    lid.position.set(0, r * 1.1, -r * 0.7); m.add(lid); this.box(lid, r * 2.05, r * 0.5, r * 1.45, wood, 0, 0, r * 0.72); this.box(lid, 6, 6, 4, band, 0, 0, r * 1.45);
    const md = new this.T.Group(); md.position.set(o.x, s, o.y); g.add(md); this.box(md, r * 3.2, r * 0.45, r * 2.6, P.mound, 0, 0, 0); this.box(md, r * 2, r * 0.35, r * 2, P.mound, -r * 0.5, r * 0.45, 0); this.box(md, r, r * 0.3, r * 1.2, P.mound, -r * 0.8, r * 0.8, 0); /* heaped higher at the west end; the chest's tilted east corner pokes out */
    o.mesh = m; o.lidMesh = lid; o.moundMesh = md; o.lid = 0; },
  /* the Graveyard (js/graveyard.js): its ground blocks (mossy grass, the gravel lane a little lower, the plots' bare earth), past its edges
     one slab; the headstones (a slab, a cross or a rounded stone, moss at the foot, a low mound before each), the dead trees (a bare trunk,
     crooked branches), the catacomb's crypt, and the patches of mist, drifted by mistStep() while the player is there */
  buildGraveyard(g, Wd, a) { const P = CFG.PAL, W = CFG.WORLD, G = CFG.GRAVEYARD, K = Wd.GRAVEK, c = a.cell, cells = [], col = { [K.moss]: P.moss, [K.lane]: P.lane, [K.plot]: P.plot };
    for (let j = 0; j < a.m; j++) for (let i = 0; i < a.n; i++) { const k = a.cells[j * a.n + i], h = (i * 7 + j * 13 + ((i * j) % 5)), x = a.gx0 + (i + 0.5) * c, y = a.gy0 + (j + 0.5) * c;
      if (x < a.x0 - c * 3 || x > a.x1 + c * 3 || y < a.y0 - c * 3 || y > a.y1 + c * 3) continue; /* past its edges: the slab below */
      cells.push([x, -W.depth, y, c, W.depth - (k === K.lane ? 1 : 0), c, this.pick(col[k], h)]); }
    this.many(g, cells); this.box(g, a.gx1 - a.gx0, W.depth, a.gy1 - a.gy0, P.moss[1], (a.gx0 + a.gx1) / 2, -W.depth * 2 - 1, (a.gy0 + a.gy1) / 2);
    const st = []; for (const s of a.stones) { const col = this.pick(P.headstone, s.look * 7), lean = s.tilt * 20;
      st.push([s.x, 0, s.y + 24, 26, 4, 36, P.plot[1]], [s.x, 0, s.y + 3.5, 24, 4, 5, P.stoneMoss]); /* the grave's low mound before it, moss at its foot (up to the mound's edge, not under it: two tops level would flicker) */
      if (s.kind === 1) st.push([s.x, 0, s.y, 7, 36, 7, col], [s.x + lean * 0.5, 22, s.y, 24, 7, 7, col]); /* a cross */
      else if (s.kind === 2) st.push([s.x, 0, s.y, 26, 20, 9, col], [s.x + lean * 0.4, 20, s.y, 18, 6, 9, col], [s.x + lean * 0.6, 26, s.y, 10, 3, 9, col]); /* a rounded stone */
      else st.push([s.x, 0, s.y, 22, 28, 7, col], [s.x + lean * 0.5, 28, s.y, 15, 5, 7, col], [s.x - 5, 10, s.y + 3.5, 12, 2, 1, P.cryptDark]); } /* a slab, its line of lettering */
    this.many(g, st);
    const wood = []; for (const t of a.dead) { const hh = 64 * t.h, col = this.pick(P.deadWood, t.look * 5), R = G.deadR;
      wood.push([t.x, 0, t.y, R, hh, R, col], [t.x, 0, t.y, R * 1.5, 6, R * 1.5, col]); /* the trunk on a flared root */
      for (let k = 0; k < 3; k++) { const q = t.a + k * 2.1, cx = Math.cos(q), sy = Math.sin(q), ax = Math.abs(cx) > Math.abs(sy), L = 18 + k * 4, by = hh * (0.55 + k * 0.15);
        wood.push([t.x + cx * L / 2, by, t.y + sy * L / 2, ax ? L : 5, 5, ax ? 5 : L, col], [t.x + cx * L, by, t.y + sy * L, 4, 14 - k * 2, 4, col]); } } /* three crooked branches, each turning up at its end */
    this.many(g, wood);
    this.crypt(g, a.crypt);
    this.mistPatches(g, a, G); },
  /* an area's mist (the Graveyard's, the Marsh's; C its numbers): two flat pale patches each, one over the other, drifting slowly (mistStep) */
  mistPatches(g, a, C) { const P = CFG.PAL, mat = new this.T.MeshLambertMaterial({ color: P.mist, transparent: true, opacity: 0.26, depthWrite: false }), list = [];
    for (const q of a.mist) { const m = new this.T.Group(); m.position.set(q.x, 0, q.y); g.add(m); this.box(m, q.r * 2, 8, q.r * 1.3, P.mist, 0, 4, 0, mat); this.box(m, q.r * 1.2, 8, q.r * 0.8, P.mist, q.r * 0.2, 14, -q.r * 0.1, mat); list.push({ q, m }); }
    this.mists.push({ a, C, list }); },
  /* the Sunken Marsh (js/marsh.js): its ground blocks (peat, mossier patches, bog water sunk below with a shine, the shrine's flagstones a
     little raised), past its edges one slab; lily pads on the water, reeds along the pools (thin stalks with brown heads), willows (a short
     trunk under a drooping mound of leaves with strands hanging to the ground), the drowned shrine (broken mossy pillars round its
     platform, a stone altar and, until taken, the Oldguard Blade standing point-down in it) and the mist */
  buildMarsh(g, Wd, a) { const P = CFG.PAL, W = CFG.WORLD, M = CFG.MARSH, K = Wd.MARSHK, c = a.cell, cells = [], tops = this.topsOf(a), col = { [K.peat]: P.peat, [K.moss]: P.moss, [K.bog]: P.bog, [K.stone]: P.shrine };
    for (let j = 0; j < a.m; j++) for (let i = 0; i < a.n; i++) { const k = a.cells[j * a.n + i], h = (i * 7 + j * 13 + ((i * j) % 5)), x = a.gx0 + (i + 0.5) * c, y = a.gy0 + (j + 0.5) * c;
      if (x < a.x0 - c * 3 || x > a.x1 + c * 3 || y < a.y0 - c * 3 || y > a.y1 + c * 3) continue; /* past its edges: the slab below */
      if (k === K.bog) { tops[j * a.n + i] = -M.sink; cells.push([x, -W.depth, y, c, W.depth - M.sink, c, this.pick(P.bog, h)]); if (h % 11 === 0) cells.push([x + 6, -M.sink, y - 4, 12, 0.6, 5, P.bogShine]); continue; } /* murky water sunk below the peat, a glint on it here and there */
      if (k === K.stone) tops[j * a.n + i] = 3; cells.push([x, -W.depth, y, c - (k === K.stone ? 1 : 0), W.depth + (k === K.stone ? 3 : 0), c - (k === K.stone ? 1 : 0), this.pick(col[k], h)]); } /* flagstones a hair apart, so their joints show */
    this.many(g, cells); this.box(g, a.gx1 - a.gx0, W.depth, a.gy1 - a.gy0, P.peat[1], (a.gx0 + a.gx1) / 2, -W.depth * 2 - 1, (a.gy0 + a.gy1) / 2);
    const bits = []; for (const q of a.pads) bits.push([q.x, -M.sink, q.y, q.r * 2, 1.2, q.r * 1.7, P.lilyPad]);
    for (const r of a.reeds) { const hh = 34 * r.h, n = 3 + Math.floor(r.look * 3); for (let k = 0; k < n; k++) { const dx = Math.cos(k * 2.4 + r.look * 6) * 7, dz = Math.sin(k * 2.4 + r.look * 6) * 7, kh = hh * (0.7 + 0.3 * ((k * 37) % 10) / 10);
      bits.push([r.x + dx, -M.sink, r.y + dz, 2.5, kh + M.sink, 2.5, this.pick(P.reed, k + r.look * 9)]); if (k % 2 === 0) bits.push([r.x + dx, kh - 2, r.y + dz, 4, 9, 4, P.reedTop]); } } /* thin stalks, a brown head on every other */
    for (const t of a.willows) { const hh = 30 * t.h, R = M.willowR, lc = this.pick(P.willow, t.look * 7);
      bits.push([t.x, 0, t.y, R * 0.9, hh, R * 0.9, P.willowWood], [t.x, hh, t.y, R * 4.2, 14, R * 4.2, lc], [t.x, hh + 14, t.y, R * 3.2, 12, R * 3.2, this.pick(P.willow, t.look * 7 + 1)], [t.x, hh + 26, t.y, R * 1.8, 9, R * 1.8, lc]); /* the trunk under a mound of leaves */
      for (let k = 0; k < 8; k++) { const q = k * TAU / 8 + t.look, L = R * 1.95; bits.push([t.x + Math.cos(q) * L, 6 + (k % 3) * 4, t.y + Math.sin(q) * L, 5, hh - 6 - (k % 3) * 4, 5, this.pick(P.willow, k + 2)]); } } /* strands hanging to the ground */
    for (const q of a.pillars) { const hh = 74 * q.h, R = M.pillarR; bits.push([q.x, 3, q.y, R * 2.2, 6, R * 2.2, P.shrine[1]], [q.x, 9, q.y, R * 1.6, hh, R * 1.6, this.pick(P.shrine, q.h * 7)], [q.x + q.tilt * 4, 9 + hh * 0.35, q.y, R * 1.7, 9, R * 1.7, P.shrineMoss]); } /* a base, the snapped column, a band of moss */
    this.many(g, bits);
    const s = a.shrine, al = new this.T.Group(), R = M.altarR; al.position.set(s.x, 3, s.y); g.add(al);
    this.box(al, R * 2.4, 6, R * 1.8, P.shrine[1], 0, 0, 0); this.box(al, R * 1.8, 22, R * 1.3, P.shrine[0], 0, 6, 0); this.box(al, R * 2, 5, R * 1.5, P.shrine[2], 0, 28, 0); this.box(al, R * 1.9, 4, 3, P.shrineMoss, 0, 12, R * 0.66); /* a stepped stone altar, moss on its front */
    const bl = new this.T.Group(); bl.position.set(0, 33, 0); al.add(bl); const gl = this.glowMat('#e8eef5', 0.3); this.box(bl, 4, 46, 9, '#e8eef5', 0, 0, 0, gl); this.box(bl, 6, 4, 26, '#c9a96a', 0, 46, 0); this.box(bl, 5, 14, 5, '#8d7b8f', 0, 50, 0); this.box(bl, 7, 6, 7, '#c9a96a', 0, 64, 0); /* the Oldguard Blade, point-down in the stone: blade, crossguard, grip, pommel */
    s.bladeMesh = bl; bl.visible = !s.open;
    this.mistPatches(g, a, M); },
  /* the Frostpine Pass (js/pass.js): its ground blocks (deep snow rising and falling in soft drifts, the packed track a little lower, the
     ice sunk below with streaks of shine), past its edges one slab; pines (a trunk under four tiers of boughs, snow on each), snowy rocks,
     the ruined watchtower at the back of the lair, and the snow that falls round the player (snowStep) */
  buildPass(g, Wd, a) { const P = CFG.PAL, W = CFG.WORLD, S = CFG.PASS, K = Wd.PASSK, c = a.cell, cells = [], tops = this.topsOf(a);
    for (let j = 0; j < a.m; j++) for (let i = 0; i < a.n; i++) { const k = a.cells[j * a.n + i], h = (i * 7 + j * 13 + ((i * j) % 5)), x = a.gx0 + (i + 0.5) * c, y = a.gy0 + (j + 0.5) * c;
      if (x < a.x0 - c * 3 || x > a.x1 + c * 3 || y < a.y0 - c * 3 || y > a.y1 + c * 3) continue; /* past its edges: the slab below */
      if (k === K.ice) { tops[j * a.n + i] = -S.iceSink; cells.push([x, -W.depth, y, c, W.depth - S.iceSink, c, this.pick(P.ice, h)]); if (h % 7 === 0) cells.push([x + 4, -S.iceSink, y - 6, 18, 0.6, 4, P.iceShine]); continue; } /* sunk a little, a streak of shine here and there */
      const drift = k === K.snow ? S.drift * (0.5 + 0.5 * Math.sin(x * 0.006 + Math.cos(y * 0.004) * 2) * Math.cos(y * 0.005 - x * 0.002)) : 0; /* soft swells of deep snow */
      tops[j * a.n + i] = drift; cells.push([x, -W.depth, y, c, W.depth + drift, c, this.pick(k === K.track ? P.track : P.snow, h)]); }
    this.many(g, cells); this.box(g, a.gx1 - a.gx0, W.depth, a.gy1 - a.gy0, P.snow[1], (a.gx0 + a.gx1) / 2, -W.depth * 2 - 1, (a.gy0 + a.gy1) / 2);
    const bits = [], R = S.pineR;
    for (const t of a.pines) { const hh = 16 * t.h, col = this.pick(P.pine, t.look * 7); bits.push([t.x, 0, t.y, R * 0.8, hh, R * 0.8, P.pineWood]); /* the trunk, */
      for (let k = 0; k < 4; k++) { const w = R * (4 - k * 0.85) * t.h, y0 = hh + k * 17 * t.h; bits.push([t.x, y0, t.y, w, 14 * t.h, w, k % 2 ? col : this.pick(P.pine, t.look * 7 + 1)], [t.x, y0 + 14 * t.h, t.y, w * 0.78, 4, w * 0.78, P.snow[0]]); } /* a tier of boughs, snow on it */
      bits.push([t.x, hh + 68 * t.h, t.y, R * 0.5, 12 * t.h, R * 0.5, P.snow[0]]); } /* a snowy tip */
    for (const q of a.rocks) { const r = q.r; bits.push([q.x, 0, q.y, r * 2, r * 0.9, r * 1.7, this.pick(P.snowRock, q.look * 5)], [q.x + r * 0.2, r * 0.9, q.y - r * 0.1, r * 1.4, r * 0.6, r * 1.2, this.pick(P.snowRock, q.look * 5 + 1)], [q.x + r * 0.15, r * 1.5, q.y - r * 0.1, r * 1.2, 5, r * 1.0, P.snow[0]], [q.x, r * 0.9, q.y + r * 0.35, r * 1.7, 4, r * 0.8, P.snow[2]]); } /* an outcrop, snow on its ledges */
    this.many(g, bits); this.watchtower(g, a.tower);
    /* the falling snow: flakes in a box round the player (moved by snowStep while the player is there) */
    const sg = new this.T.Group(), mat = this.glowMat('#ffffff', 0.6), list = []; g.add(sg); sg.visible = false;
    for (let k = 0; k < S.snow; k++) { const m = this.box(sg, 4, 4, 4, '#ffffff', 0, 0, 0, mat); list.push({ m, x: U.rand(0, S.snowBox[0]), z: U.rand(0, S.snowBox[0]), y: U.rand(0, S.snowBox[1]), ph: U.rand(0, TAU) }); }
    this.snow = { a, g: sg, list }; },
  /* the North Gate's field (js/army.js): its ground (trampled grass, the muddy road sunk a little, mud lower still), the City's north wall
     along its south edge with its two towers and the gate barred, rows of barricades of crossed stakes, and the army's camp at its north end:
     tents, campfires, the Warlord's standard */
  buildField(g, Wd, a) { const P = CFG.PAL, W = CFG.WORLD, F = CFG.FIELD, C = CFG.CITY, K = Wd.FIELDK, c = a.cell, cells = [];
    for (let j = 0; j < a.m; j++) for (let i = 0; i < a.n; i++) { const k = a.cells[j * a.n + i], h = (i * 7 + j * 13 + ((i * j) % 5)), x = a.gx0 + (i + 0.5) * c, y = a.gy0 + (j + 0.5) * c;
      if (x < a.x0 - c * 3 || x > a.x1 + c * 3 || y < a.y0 - c * 3 || y > a.y1 + c * 3) continue; /* past its edges: the slab below */
      cells.push([x, -W.depth, y, c, W.depth - (k === K.road ? 1 : k === K.mud ? 2 : 0), c, this.pick(k === K.road ? P.fieldRoad : k === K.mud ? P.mud : P.field, h)]); }
    this.many(g, cells); this.box(g, a.gx1 - a.gx0, W.depth, a.gy1 - a.gy0, P.field[1], (a.gx0 + a.gx1) / 2, -W.depth * 2 - 1, (a.gy0 + a.gy1) / 2);
    /* the wall: a run of stone across the field's width (its battlements along the top), the two towers, the gate's arch and its bars */
    const stone = [], wy = a.wallY, t = C.wall, len = a.x1 - a.x0 + F.pad; stone.push([a.cx, -W.depth, wy, len, C.wallH + W.depth, t, P.cityWall[0]]);
    for (let u = C.merlon / 2; u < len - C.merlon / 2; u += C.merlon * 2) stone.push([a.cx - len / 2 + u + C.merlon / 2, C.wallH, wy, C.merlon, 12, t + 4, this.pick(P.cityWall, u)]);
    for (const q of a.towers) { stone.push([q.x, -W.depth, q.y, C.tower, C.wallH + 34 + W.depth, C.tower, P.cityWall[1]]); for (let r = 0; r < 3; r++) stone.push([q.x, C.wallH + 34 + r * 12, q.y, C.tower + 10 - r * 30, 12, C.tower + 10 - r * 30, r === 1 ? P.roof[1] : P.cityRoof]); }
    stone.push([a.gate.x, 0, wy - t / 2 - 2, C.gateW, C.wallH * 0.72, 6, P.gateWood]); for (let x = -C.gateW / 2 + 10; x < C.gateW / 2; x += 18) stone.push([a.gate.x + x, 0, wy - t / 2 - 6, 5, C.wallH * 0.72, 5, P.portcullis]); /* the gate, barred */
    for (const y of [0.2, 0.5]) stone.push([a.gate.x, C.wallH * y, wy - t / 2 - 6, C.gateW, 5, 5, P.portcullis]); this.many(g, stone);
    /* the barricades: a rail, and stakes crossed in pairs along it, leaning toward the north */
    for (const b of a.barricades) { const m = new this.T.Group(); m.position.set(b.x, 0, b.y); g.add(m); this.box(m, b.len, 6, 6, P.stake[1], 0, 18, 0);
      for (let s = -b.len / 2; s <= b.len / 2; s += F.stakeGap) for (const sd of [-1, 1]) { const k = this.box(m, 5, 46, 5, this.pick(P.stake, s), s + sd * 5, 0, 0); k.rotation.x = sd * 0.5; k.rotation.z = sd * 0.2; } }
    /* the camp: peaked tents (stepped like the town's roofs, a stripe and a dark doorway on the side toward the gate), campfires, the standard */
    const bits = []; for (const q of a.tents) { const r = q.r, col = this.pick(P.tent, q.look * 5); bits.push([q.x, 0, q.y, r * 2, 22, r * 2.2, col]);
      for (let k = 0; k < 4; k++) bits.push([q.x, 22 + k * 12, q.y, r * 2 - k * 4, 12, r * 2.2 - k * r * 0.5, k === 1 ? P.tentStripe : col]); bits.push([q.x, 0, q.y + r * 1.1, r * 0.6, 30, 2, P.palaceDark]); bits.push([q.x, 70, q.y, 4, 22, 4, P.stake[0]]); }
    for (const q of a.fires) { bits.push([q.x - 10, 0, q.y, 26, 6, 6, P.stake[1]], [q.x, 0, q.y - 10, 6, 6, 26, P.stake[0]]); }
    this.many(g, bits); const fm = this.glowMat(P.fire, 0.9); for (const q of a.fires) { this.box(g, 14, 14, 14, P.fire, q.x, 4, q.y, fm); this.box(g, 7, 10, 7, '#fff3c4', q.x, 14, q.y, fm); }
    const s = a.camp; this.box(g, 8, 190, 8, P.stake[1], s.x, 0, s.y - F.standR); this.box(g, 70, 90, 4, P.standard, s.x + 39, 90, s.y - F.standR); this.box(g, 30, 30, 5, P.tent[0], s.x + 39, 120, s.y - F.standR);
    this.box(g, 16, 16, 16, P.gold, s.x, 190, s.y - F.standR); },
  /* the ruined watchtower of the northern watch (js/pass.js), at (o.x, o.y): a square stone tower, its back wall standing tall, its sides
     broken off lower, its front (south, toward the camera) a stub either side of a dark doorway, snow on every top, fallen blocks about,
     and a bare flagpole beside it where the War Banner flew */
  watchtower(g, o) { const P = CFG.PAL, R = CFG.PASS.towerR, m = new this.T.Group(), t = 18; m.position.set(o.x, 0, o.y); g.add(m);
    this.box(m, R * 2, 4, R * 2, P.towerDark, 0, 0, 0); /* the dark floor inside */
    const wall = (w, h, d, x, z, col) => { this.box(m, w, h, d, col, x, 0, z); this.box(m, w + 2, 5, d + 2, P.snow[0], x, h, z); }; /* a stretch of wall, snow along its top */
    wall(R * 2, 190, t, 0, -R + t / 2, P.tower[0]); /* the back wall, still tall */
    wall(t, 120, R * 1.2, -R + t / 2, -R * 0.4, P.tower[1]); wall(t, 70, R * 0.8, -R + t / 2, R * 0.6, P.tower[2]); /* the west wall, broken lower toward the front */
    wall(t, 150, R, R - t / 2, -R * 0.5, P.tower[2]); wall(t, 45, R, R - t / 2, R * 0.5, P.tower[1]); /* the east wall */
    wall(R * 0.6, 60, t, -R * 0.7, R - t / 2, P.tower[1]); wall(R * 0.6, 85, t, R * 0.7, R - t / 2, P.tower[0]); /* the front: a stub either side of the doorway */
    for (let k = 0; k < 4; k++) this.box(m, 26, 26, 26, P.tower[k % 3], R * 0.95 * Math.cos(k * 1.7 + 0.4) + R * 0.4, 0, R * 1.1 + 14 * (k % 2), null); /* fallen blocks before it */
    for (let k = 0; k < 3; k++) this.box(m, 14, 30 - k * 8, 14, P.tower[(k + 1) % 3], -R * 0.2 + k * 8, 190, -R + t / 2); /* merlons left on the back wall */
    this.box(m, 6, 230, 6, P.pineWood, R + 34, 0, -R * 0.2); this.box(m, 14, 6, 14, P.pineWood, R + 34, 230, -R * 0.2); this.box(m, 3, 40, 3, '#d9d3e4', R + 37, 180, -R * 0.2 + 4); }, /* the bare flagpole, its cut rope */
  /* the Pass's snow falling, while the player is there: each flake falls through its box round the camera's focus and comes round again */
  snowStep(t, on) { const N = this.snow; if (!N) return; N.g.visible = on; if (!on) return; const S = CFG.PASS, B = S.snowBox[0], H = S.snowBox[1], f = this.focus, wrap = (v, n) => ((v % n) + n) % n;
    for (const q of N.list) q.m.position.set(f.x + wrap(q.x - f.x, B) - B / 2 + Math.sin(t * 1.3 + q.ph) * S.sway, H - wrap(q.y + t * S.fall * (0.7 + 0.3 * Math.sin(q.ph)), H), f.y + wrap(q.z - f.y, B) - B / 2); },
  /* the catacomb's entrance (js/graveyard.js): a small stone crypt behind its doorway (the doorway at the piece's spot, facing face), a stepped
     roof, two pillars either side of the dark doorway, steps leading down inside, an old iron grate across it and a skull over it */
  crypt(g, o) { const P = CFG.PAL, R = CFG.GRAVEYARD.cryptR, m = new this.T.Group(); m.position.set(o.x, 0, o.y); m.rotation.y = -o.face; g.add(m);
    this.box(m, R * 2, R * 1.3, R * 1.7, P.crypt[0], -R, 0, 0); this.box(m, R * 2.2, R * 0.18, R * 1.9, P.crypt[1], -R, R * 1.3, 0); this.box(m, R * 1.6, R * 0.25, R * 1.3, P.crypt[0], -R, R * 1.48, 0); this.box(m, R * 0.9, R * 0.2, R * 0.7, P.crypt[1], -R, R * 1.73, 0);
    for (const z of [-1, 1]) { this.box(m, R * 0.3, R * 1.3, R * 0.3, P.crypt[1], R * 0.05, 0, z * R * 0.5); this.box(m, R * 0.4, R * 0.12, R * 0.4, P.crypt[0], R * 0.05, R * 1.18, z * R * 0.5); } /* the pillars, a cap on each */
    this.box(m, 4, R * 0.95, R * 0.7, P.cryptDark, 1, 0, 0); for (let k = 0; k < 3; k++) this.box(m, R * 0.25, R * 0.3 - k * R * 0.1, R * 0.66, P.crypt[1], -k * R * 0.25 - R * 0.15, 0, 0); /* the dark doorway, steps going down into it */
    for (let k = 2; k <= 4; k++) this.box(m, 3, R * 0.95, 3, P.grate, 6, 0, k * R * 0.13); this.box(m, 3, 4, R * 0.3, P.grate, 6, R * 0.45, R * 0.39); this.box(m, 3, 4, R * 0.3, P.grate, 6, R * 0.9, R * 0.39); /* the grate's bars and crossbars, rusted half open: pushed aside past one pillar */
    this.box(m, 6, 12, 12, P.bone, 2, R * 1.02, 0); this.box(m, 7, 3, 3, P.cryptDark, 2, R * 1.08, -3); this.box(m, 7, 3, 3, P.cryptDark, 2, R * 1.08, 3); o.mesh = m; }, /* a skull over the door */
  /* the catacomb (js/catacomb.js): flagstones, stone walls (taller further from the floor, a skull set on top of some), the stair up (worn
     steps rising out of the entrance hall under a pale shaft of daylight), sarcophagi (a long stone coffin, its lid carved with the
     sleeper's shape), candles with glowing flames round the walls, piles of bones, and the King's bone throne */
  buildCatacomb(g, Wd, a) { const P = CFG.PAL, W = CFG.WORLD, K = CFG.CATACOMB, T = Wd.CATAK, c = a.cell, floor = [], wall = [], top = [];
    for (let j = 0; j < a.m; j++) for (let i = 0; i < a.n; i++) { const k = a.cells[j * a.n + i]; if (!k) continue; const x = a.gx0 + (i + 0.5) * c, y = a.gy0 + (j + 0.5) * c, h = (i * 7 + j * 13 + ((i * j) % 5)), u = ((i * 92821 + j * 68917) % 1000) / 1000;
      if (k === T.floor) { floor.push([x, -W.depth, y, c - 1, W.depth, c - 1, this.pick(P.cataFloor, h)]); continue; } /* flagstones, a hair apart so their joints show */
      const wh = K.wallH[0] + u * (K.wallH[1] - K.wallH[0]) * (k === T.deep ? 1.25 : 1); wall.push([x, -W.depth, y, c, wh + W.depth, c, this.pick(P.cataWall, h)]);
      if (k === T.wall && u < 0.12) top.push([x, wh, y, 12, 11, 12, P.bone], [x + 6.2, wh + 4, y - 3, 1, 3, 3, P.cryptDark], [x + 6.2, wh + 4, y + 3, 1, 3, 3, P.cryptDark]); } /* a skull on the wall's top */
    this.many(g, floor); this.many(g, wall); this.many(g, top);
    /* the stair up: steps rising away from the halls, a pale patch and a column of daylight down them */
    const st = a.stair, m = new this.T.Group(), gl = this.glowMat(st.color || '#f1ecff', 0.85); m.position.set(st.x, 0, st.y); m.rotation.y = -st.face; g.add(m);
    for (let k = 0; k < 5; k++) this.box(m, 22, 8 + k * 14, 64, P.cataWall[k % 3], -k * 20, 0, 0); const shaft = new this.T.MeshBasicMaterial({ color: st.color || '#f1ecff', transparent: true, opacity: 0.28, depthWrite: false }); /* the daylight: see-through, so the steps show inside it */
    this.box(m, 60, 2, 70, st.color || '#f1ecff', 8, 0, 0, gl); this.box(m, 44, 220, 56, st.color || '#f1ecff', -30, 0, 0, shaft); st.mesh = m;
    /* sarcophagi */
    const sc = []; for (const s of a.sarcs) { const L = K.sarcR * 2.6, w = K.sarcR * 1.3, lx = s.turn ? w : L, lz = s.turn ? L : w;
      sc.push([s.x, 0, s.y, lx, 22, lz, P.sarc[0]], [s.x, 22, s.y, lx + 4, 6, lz + 4, P.sarc[1]], [s.x, 28, s.y, lx * (s.turn ? 0.45 : 0.7), 5, lz * (s.turn ? 0.7 : 0.45), P.sarc[0]], /* the coffin, its lid, the sleeper carved on it */
        [s.x + (s.turn ? 0 : L * 0.3), 28, s.y + (s.turn ? L * 0.3 : 0), 10, 8, 10, P.sarc[1]]); } this.many(g, sc); /* the carved head */
    /* candles: a pale stub, a glowing flame */
    const fl = this.glowMat(P.flame, 0.95); for (const q of a.candles) { this.box(g, 7, 16 * q.h, 7, P.candle, q.x, 0, q.y); this.box(g, 4, 7, 4, P.flame, q.x, 16 * q.h, q.y, fl); }
    /* piles of bones: a few crossed white sticks and a skull */
    const bn = []; for (const b of a.bones) { const cx = Math.cos(b.a), sy = Math.sin(b.a); bn.push([b.x, 0, b.y, Math.abs(cx) * 22 + 4, 4, Math.abs(sy) * 22 + 4, P.bone], [b.x + 4, 0, b.y - 3, Math.abs(sy) * 18 + 4, 4, Math.abs(cx) * 18 + 4, P.bone]);
      if (b.look < 0.6) bn.push([b.x - 6, 3, b.y + 5, 10, 9, 10, P.bone]); } this.many(g, bn);
    /* the bone throne: a stone seat, a tall back, armrests, skulls along the back's top */
    const t = a.throne, th = new this.T.Group(), R = K.sarcR * 1.6; th.position.set(t.x, 0, t.y); th.rotation.y = -t.face; g.add(th);
    this.box(th, R * 1.6, 8, R * 2.2, P.cataWall[0], 0, 0, 0); this.box(th, R * 1.1, 30, R * 1.4, P.throne, 0, 8, 0); this.box(th, R * 0.35, 120, R * 1.6, P.throne, -R * 0.55, 8, 0);
    for (const z of [-1, 1]) this.box(th, R * 1.1, 20, R * 0.25, P.throne, 0, 38, z * R * 0.6); for (let k = -2; k <= 2; k++) this.box(th, 12, 11, 12, P.bone, -R * 0.55, 128, k * R * 0.32); },
  /* an area's mist drifting, while the player is there */
  mistStep(t, a) { for (const M of this.mists || []) { if (M.a !== a) continue; const G = M.C; for (const { q, m } of M.list) m.position.set(q.x + Math.sin(t * G.mistSpeed + q.ph) * G.mistDrift, 0, q.y + Math.cos(t * G.mistSpeed * 0.7 + q.ph) * G.mistDrift * 0.6); } },
  /* an area's far-end cairn (js/areas.js addFar): a heap of pale stones, smaller up to the top, a pole out of it and a little flag in its piece's colour */
  cairn(g, o) { const P = CFG.PAL, r = CFG.AREAS.cairnR, st = [];
    for (let k = 0; k < 4; k++) { const w = r * 2 * (1 - k * 0.2); st.push([o.x + (k % 2 ? 2 : -2), k * r * 0.5, o.y + (k % 2 ? -1 : 1), w, r * 0.55, w * 0.9, this.pick(P.rockSea, k * 5 + 1)]); }
    st.push([o.x, r * 2, o.y, 3, r * 2.6, 3, P.rail], [o.x + 8, r * 4, o.y, 14, 9, 2, o.flag || P.rail]); this.many(g, st); },
  /* the Palace of Highcrest (js/palace.js) at (o.bx, o.by): a plinth, a long block of pale stone with a gold band and rows of windows,
     a stepped lilac roof, a tower at each front corner with a pointed roof and a gold finial, and the gatehouse standing out in the middle
     of its south face (toward the camera): taller, its own stepped roof and a gold spire, a dark arch with two gilded doors (each on its
     hinge, kept to swing in: sync), steps before it and a royal banner either side */
  palace(g, o) { const P = CFG.PAL, C = CFG.PALACE, m = new this.T.Group(), w = C.w, d = C.d, h = C.h, dw = C.doorW, gw = dw + C.porch * 2, fz = d / 2 + C.porch; m.position.set(o.bx, 0, o.by); g.add(m);
    const bits = [], add = (x, y, z, bw, bh, bd, c) => bits.push([o.bx + x, y, o.by + z, bw, bh, bd, c]);
    add(0, 0, C.porch / 2, w + 30, 8, d + C.porch + 30, P.hallWall[1]); add(0, 8, 0, w, h, d, P.hallWall[0]); add(0, 8 + h * 0.55, 0, w + 6, 7, d + 6, P.gold); /* the plinth, the block, its gold band */
    for (let r = 0; r < 3; r++) add(0, 8 + h + r * 14, 0, w + 14 - r * 70, 14, d + 14 - r * 70, r === 1 ? P.royal : P.palaceRoof); /* the stepped roof */
    for (const sx of [-1, 1]) { for (let k = 0; k < 3; k++) { const x = sx * (gw / 2 + 30 + k * 44); add(x, 30, d / 2 + 0.5, 18, 30, 2, '#bfe3ff'); add(x, 30 + h * 0.5, d / 2 + 0.5, 18, 20, 2, '#bfe3ff'); } /* rows of tall windows */
      add(sx * w / 2, 0, d / 2, 74, h + 50, 74, P.hallWall[2]); for (let r = 0; r < 4; r++) add(sx * w / 2, h + 50 + r * 16, d / 2, 80 - r * 22, 16, 80 - r * 22, r % 2 ? P.royal : P.palaceRoof); add(sx * w / 2, h + 114, d / 2, 5, 22, 5, P.gold); } /* the front towers, their roofs and finials */
    add(0, 0, fz - C.porch, gw, h + 40, C.porch * 2, P.hallWall[2]); add(0, h + 40, fz - C.porch, gw + 8, 7, C.porch * 2 + 8, P.gold); for (let r = 0; r < 4; r++) add(0, h + 47 + r * 14, fz - C.porch, gw - r * 30, 14, C.porch * 2 - r * 12, r % 2 ? P.royal : P.palaceRoof);
    add(0, h + 103, fz - C.porch, 6, 34, 6, P.gold); add(0, 0, fz + 0.5, dw + 16, 104, 2, P.palaceDark); add(0, 104, fz + 0.5, dw + 24, 8, 3, P.gold); /* the gatehouse, its roof and spire; the dark arch and its gold lintel */
    for (let k = 0; k < 3; k++) add(0, 0, fz + 12 + k * 14, dw + 60 - k * 12, 9 - k * 3, 14, P.hallWall[1]); /* the steps */
    for (const sx of [-1, 1]) { add(sx * (gw / 2 - 16), 36, fz + 1, 26, 64, 2, P.royal); add(sx * (gw / 2 - 16), 60, fz + 2, 10, 10, 2, P.gold); } /* the banners either side, a gold star on each */
    this.many(g, bits);
    o.leaves = []; for (const sx of [-1, 1]) { const piv = new this.T.Group(); piv.position.set(sx * dw / 2, 0, fz + 1); m.add(piv); this.box(piv, dw / 2, 96, 5, P.gold, -sx * dw / 4, 0, 0); this.box(piv, dw / 2 - 12, 70, 6, '#f4c95a', -sx * dw / 4, 12, 0); this.box(piv, 6, 6, 8, P.palaceDark, -sx * (dw / 2 - 8), 46, 0); o.leaves.push(piv); }
    if (o.open) { o.swing = 1; o.leaves[0].rotation.y = 1.5; o.leaves[1].rotation.y = -1.5; } o.mesh = m; }, /* a run let in already: the doors stand open */
  /* the Palace's throne hall (js/palace.js): marble flagstones in a check, the rose carpet with a gold edge up the middle, the dais in royal
     purple across the north end; the walls tall at the back (north, west) with banners and windows of light on the north wall, low at the
     near sides so the camera sees in; two rows of tall pillars, braziers with glowing coals, the throne under its canopy, and the open
     doors in the south wall with daylight on the floor */
  buildHall(g, Wd, a) { const P = CFG.PAL, W = CFG.WORLD, C = CFG.PALACE, K = Wd.HALLK, c = a.cell, f = a.floor, cells = [];
    for (let j = 0; j < a.m; j++) for (let i = 0; i < a.n; i++) { const k = a.cells[j * a.n + i]; if (!k) continue; const x = a.gx0 + (i + 0.5) * c, y = a.gy0 + (j + 0.5) * c;
      if (k === K.wall) { const tall = y < f.y0 || x < f.x0; cells.push([x, -W.depth, y, c, W.depth + (tall ? C.wallH : C.lowH), c, this.pick(P.hallWall, i + j)]); if (tall && y < f.y0) cells.push([x, C.wallH, y, c + 2, 6, c + 2, P.gold]); continue; } /* the wall, a gold cornice along the back */
      cells.push([x, -W.depth, y, c - 1, W.depth, c - 1, k === K.carpet ? this.pick(P.hallCarpet, j) : k === K.dais ? P.royal : P.marble[(i + j) % 2]]); }
    for (const sx of [-1, 1]) cells.push([a.cx + sx * C.carpetW / 2, 0, (f.y0 + C.dais + f.y1) / 2, 6, 1, f.y1 - f.y0 - C.dais, P.gold]); cells.push([a.cx, 0, f.y0 + C.dais, f.x1 - f.x0, C.daisH, 6, P.gold]); /* the carpet's gold edges, the dais's step */
    for (const q of a.banners) cells.push([q.x, C.wallH * 0.3, q.y + 1, 44, C.wallH * 0.55, 3, P.royal], [q.x, C.wallH * 0.62, q.y + 2, 14, 14, 2, P.gold], [q.x, C.wallH * 0.3 - 10, q.y + 1, 30, 10, 3, P.royal]); /* banners down the back wall */
    for (let k = -1; k <= 1; k += 2) cells.push([a.cx + k * C.hw / 3, C.wallH * 0.45, f.y0 + 1, 30, C.wallH * 0.4, 2, '#fff4d6']); /* tall windows of light */
    this.many(g, cells); this.box(g, a.gx1 - a.gx0, W.depth, a.gy1 - a.gy0, P.palaceDark, (a.gx0 + a.gx1) / 2, -W.depth * 2 - 1, (a.gy0 + a.gy1) / 2);
    const bits = [], R = C.pillarR; for (const q of a.pillars) bits.push([q.x, 0, q.y, R * 2.2, 10, R * 2.2, P.hallWall[1]], [q.x, 10, q.y, R * 1.5, C.wallH * 0.8, R * 1.5, P.marble[0]], [q.x, 10 + C.wallH * 0.4, q.y, R * 1.6, 6, R * 1.6, P.gold], [q.x, 10 + C.wallH * 0.8, q.y, R * 2.1, 12, R * 2.1, P.gold]);
    for (const q of a.braziers) bits.push([q.x, 0, q.y, 16, 6, 16, P.gold], [q.x, 6, q.y, 7, 30, 7, P.gold], [q.x, 36, q.y, 28, 10, 28, P.gold]); this.many(g, bits); /* a foot, a stem, a wide bowl */
    const coal = this.glowMat(P.flame, 0.95), fire = this.glowMat('#ff9f7a', 0.9); for (const q of a.braziers) { this.box(g, 22, 6, 22, P.flame, q.x, 46, q.y, coal); this.box(g, 12, 14, 12, '#ff9f7a', q.x, 52, q.y, fire); this.box(g, 6, 10, 6, P.flame, q.x + 2, 64, q.y - 2, coal); } /* glowing coals, a flame rising from them */
    /* the throne: a gold seat and armrests on a purple cushion, a tall back, a purple canopy on gold posts over it */
    const t = a.throne, th = new this.T.Group(); th.position.set(t.x, 0, t.y); g.add(th);
    this.box(th, 60, 26, 50, P.gold, 0, 0, 0); this.box(th, 50, 6, 40, P.royal, 0, 26, 4); this.box(th, 60, 90, 10, P.gold, 0, 0, -26); this.box(th, 40, 60, 4, P.royal, 0, 30, -20); for (const sx of [-1, 1]) this.box(th, 8, 18, 46, P.gold, sx * 28, 26, 2);
    for (const sx of [-1, 1]) this.box(th, 6, 140, 6, P.gold, sx * 44, 0, -30); this.box(th, 100, 10, 50, P.royal, 0, 140, -14); this.box(th, 104, 4, 54, P.gold, 0, 150, -14);
    /* the doors out: two gilded leaves standing open in the south wall, daylight on the floor before them */
    const st = a.way, dm = new this.T.Group(), day = st.color || '#fff4d6'; dm.position.set(st.x, 0, st.y); g.add(dm); this.box(dm, C.doorW, 1, 60, day, 0, 0, -10, this.glowMat(day, 0.6));
    for (const sx of [-1, 1]) this.box(dm, 6, 96, C.doorW / 2, P.gold, sx * (C.doorW / 2 + 3), 0, -C.doorW / 4); st.mesh = dm; },
  /* the City (js/city.js): its ground blocks (meadow, dirt roads, cobbled streets, the square, gardens), the walls with battlements, a
     tower at each corner and either side of each gate under a lilac roof, the gates (an arch over an open one; a shut one's doors and
     portcullis, which sink away when it opens), the houses and the fountain in the square */
  buildCity(g, Wd, a) { const P = CFG.PAL, W = CFG.WORLD, C = CFG.CITY, K = Wd.CITYK, c = a.cell, cells = [], col = { [K.meadow]: P.grass, [K.road]: P.path, [K.street]: P.cobble, [K.square]: P.square, [K.yard]: P.yard };
    for (let j = 0; j < a.m; j++) for (let i = 0; i < a.n; i++) { const k = a.cells[j * a.n + i], h = (i * 7 + j * 13 + ((i * j) % 5)), x = a.gx0 + (i + 0.5) * c, y = a.gy0 + (j + 0.5) * c;
      if (x < a.x0 - c || x > a.x1 + c || y < a.y0 - c || y > a.y1 + c) continue; /* past its edges the meadow is one slab (below): only seen, never walked, and far fewer blocks */
      cells.push([x, -W.depth, y, c, W.depth - (k === K.street || k === K.square ? 1 : 0), c, this.pick(col[k], h)]); }
    this.many(g, cells); this.box(g, a.gx1 - a.gx0, W.depth, a.gy1 - a.gy0, P.grass[2], (a.gx0 + a.gx1) / 2, -W.depth * 2 - 1, (a.gy0 + a.gy1) / 2); /* the slab below the cells' bottoms, like every area's: topping at -1 it lay level with the sunk streets and flickered through them */
    /* the walls: each side in two runs either side of its gate, battlements along the top */
    const stone = [], h = a.half, t = C.wall, seg = (x1, y1, x2, y2, k) => { const horiz = y1 === y2, len = Math.abs(horiz ? x2 - x1 : y2 - y1), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, wc = this.pick(P.cityWall, k);
      stone.push([mx, -W.depth, my, horiz ? len : t, C.wallH + W.depth, horiz ? t : len, wc]);
      for (let u = C.merlon / 2; u < len - C.merlon / 2; u += C.merlon * 2) stone.push([horiz ? Math.min(x1, x2) + u + C.merlon / 2 : mx, C.wallH, horiz ? my : Math.min(y1, y2) + u + C.merlon / 2, horiz ? C.merlon : t + 4, 12, horiz ? t + 4 : C.merlon, wc]); };
    const gw = C.gateW / 2; [[a.cx - h, a.cy + h, a.cx - gw, a.cy + h], [a.cx + gw, a.cy + h, a.cx + h, a.cy + h], [a.cx - h, a.cy - h, a.cx - gw, a.cy - h], [a.cx + gw, a.cy - h, a.cx + h, a.cy - h],
      [a.cx - h, a.cy - h, a.cx - h, a.cy - gw], [a.cx - h, a.cy + gw, a.cx - h, a.cy + h], [a.cx + h, a.cy - h, a.cx + h, a.cy - gw], [a.cx + h, a.cy + gw, a.cx + h, a.cy + h]].forEach((q, k) => seg(q[0], q[1], q[2], q[3], k));
    /* the towers, a little taller than the wall, with a stepped roof */
    const roof = []; a.towers.forEach((q, k) => { stone.push([q.x, -W.depth, q.y, C.tower, C.wallH + 34 + W.depth, C.tower, this.pick(P.cityWall, k + 1)]);
      for (let r = 0; r < 3; r++) roof.push([q.x, C.wallH + 34 + r * 12, q.y, C.tower + 10 - r * 30, 12, C.tower + 10 - r * 30, r === 1 ? P.roof[1] : P.cityRoof]); });
    this.many(g, stone); this.many(g, roof);
    /* the gates: an arch across the top of the gap; a shut gate's two wooden doors and its portcullis's bars, kept to sink away when it opens */
    for (const q of a.gates) { const o = new this.T.Group(); o.position.set(q.x, 0, q.y); o.rotation.y = q.nx ? Math.PI / 2 : 0; g.add(o); /* the gap's width along the group's x */
      this.box(o, C.gateW + 8, C.wallH * 0.3, t + 6, this.pick(P.cityWall, 2), 0, C.wallH * 0.72, 0);
      if (!q.open) { const bars = new this.T.Group(); o.add(bars); this.box(bars, C.gateW, C.wallH * 0.72, 8, P.gateWood, 0, 0, -6);
        for (let x = -C.gateW / 2 + 10; x < C.gateW / 2; x += 18) this.box(bars, 5, C.wallH * 0.72, 5, P.portcullis, x, 0, 4);
        for (const y of [0.2, 0.5]) this.box(bars, C.gateW, 5, 5, P.portcullis, 0, C.wallH * y, 4); q.bars = bars; } q.mesh = o; }
    for (const q of a.houses) this.house(g, q);
    if (a.palace) this.palace(g, a.palace); /* the Palace on the north-west block (js/palace.js) */
    /* the fountain: a round-ish stone basin of water, a pillar in the middle with a little bowl that spills */
    const f = a.fountain, r = C.fountain; this.box(g, r * 2, 16, r * 2, P.fountain, f.x, 0, f.y); this.box(g, r * 1.6, 2, r * 1.6, P.water[0], f.x, 16, f.y);
    this.box(g, 12, 44, 12, P.fountain, f.x, 16, f.y); this.box(g, 34, 6, 34, P.fountain, f.x, 54, f.y); this.box(g, 26, 3, 26, P.water[1], f.x, 60, f.y); },
  /* a spear guard (js/city.js): a person in a tabard and a helm, a round shield on the left arm, and a long spear in a group of its own
     at the right hand (upright at rest; drawn back and lowered while a thrust winds up, then jabbed forward: sync) */
  guard(parent, o) { const m = this.figure(parent, { tunic: o.tunic, legs: o.legs, hat: o.hat, hatH: o.hat_height }), sp = new this.T.Group(); sp.position.set(6, 22, 16); m.add(sp);
    this.box(sp, 4, 96, 4, o.spear || '#c9a27c', 0, -16, 0); this.box(sp, 6, 14, 6, o.tip || '#f4f6fb', 0, 80, 0);
    this.box(m.userData.parts.armL, 4, 22, 20, o.shield || '#ff9fc4', 0, -20, -5); this.box(m.userData.parts.armL, 5, 8, 8, '#ffffff', -1, -12, -5); m.userData.spear = sp; return m; },
  /* a step of the waves (after Fishmonger's lake, whose swell is a few sines): the foam runs up the sand and back, each swell rises as it
     rolls in from span out at sea and sinks as it reaches the shore */
  waves(t) { const w = this.wave; if (!w) return; const V = CFG.WAVES, W = CFG.WORLD, a = w.a, o = this.tmp || (this.tmp = new this.T.Object3D()); o.rotation.set(0, 0, 0);
    for (let i = 0; i < w.n; i++) { const v = w.v0 + (i + 0.5) * V.foam, su = World.shoreU(a, v), k = 0.5 + 0.5 * Math.sin(t * V.washSpeed + v * 0.012), L = k * V.wash + 8;
      o.position.set(World.xAt(a, su + 4 - L / 2), (V.foamTop - 2) / 2, a.cy + v); o.scale.set(L, V.foamTop + 2, V.foam * 0.92); /* from below the wet sand to foamTop over the sand, never level with it */ o.updateMatrix(); w.foam.setMatrixAt(i, o.matrix);
      for (let r = 0; r < V.rows; r++) { const ph = (t * V.speed / V.span + r / V.rows + i * 0.013) % 1, rise = Math.sin(ph * Math.PI), u = su + V.span * (1 - ph);
        const hh = rise * V.height, up = hh > V.lip; /* a swell lower than lip over the sea is sunk out of sight, not left a hair over the water to flicker */
        o.position.set(World.xAt(a, u), up ? -W.waterDrop - 0.5 + hh / 2 : -W.waterDrop - 2, a.cy + v); o.scale.set(10 + rise * 10, up ? hh + 1 : 1, V.foam * 0.95); o.updateMatrix(); w.swell.setMatrixAt(i * V.rows + r, o.matrix); } }
    w.foam.instanceMatrix.needsUpdate = true; w.swell.instanceMatrix.needsUpdate = true; },
  /* a signpost: a post with a board pointing the way it leads, a stripe of the place's colour on the board (sea blue, the City's lilac roofs, the Desert's sand, the Graveyard's grey stone, or grass green back to the forest) */
  signpost(parent, o) { const P = CFG.PAL, m = new this.T.Group(); m.position.set(o.x, 0, o.y); m.rotation.y = -o.face; parent.add(m);
    this.box(m, 7, 56, 7, P.sign, 0, 0, 0); this.box(m, 40, 16, 4, P.signBoard, 14, 36, 0); this.box(m, 10, 10, 4, P.signBoard, 38, 39, 0);
    this.box(m, 34, 4, 5, o.to === 'forest' ? P.grass[2] : o.to === 'city' ? P.cityRoof : o.to === 'desert' ? P.dune[1] : o.to === 'graveyard' ? P.headstone[1] : o.to === 'marsh' ? P.willow[0] : o.to === 'frostpine' ? P.pine[0] : o.to === 'northfield' ? P.tentStripe : P.sea[0], 14, 42, 0); return m; },
  bush(parent, b) { const o = new this.T.Group(), P = CFG.PAL, r = b.radius || 20, col = this.pick(P.bush, b.look * 10); parent.add(o); o.position.set(b.x, 0, b.y);
    this.box(o, r * 1.8, r * 1.1, r * 1.6, col, 0, 0, 0); this.box(o, r * 1.2, r * 0.7, r * 1.2, col, r * 0.2, r * 1.1, -r * 0.1);
    for (let k = 0; k < 4; k++) { const a = b.look * TAU + k * 1.7; this.box(o, 5, 5, 5, P.berry, Math.cos(a) * r * 0.9, r * (0.4 + (k % 2) * 0.6), Math.sin(a) * r * 0.8); }
    return o; },
  /* a voxel person facing +x: legs and arms on pivots so they swing as it walks */
  /* a foe, by its kind, facing +x; its colours are its piece's (color, thorn, hood, skin). parts it moves are in userData */
  foe(parent, f) { const o = f.obj, g = new this.T.Group(), body = new this.T.Group(), r = o.radius || 16, c = o.color || '#a8ecc0'; parent.add(g); g.add(body); g.userData.body = body;
    if (f.key === 'thornwolf' || f.key === 'ice-wolf') { const parts = {}, leg = (n, x, z) => { const piv = new this.T.Group(); piv.position.set(x, 14, z); body.add(piv); this.box(piv, 5, 14, 5, c, 0, -14, 0); parts[n] = piv; };
      leg('legL', 11, -6); leg('legR', 11, 6); leg('armL', -11, -6); leg('armR', -11, 6); /* four legs: armL / armR are the hind pair, so pose() swings them too */
      this.box(body, 34, 14, 16, c, 0, 12, 0); this.box(body, 15, 13, 13, c, 20, 18, 0); this.box(body, 9, 6, 8, c, 30, 18, 0); this.box(body, 3, 3, 4, '#4a3a5a', 35, 21, 0);
      this.box(body, 4, 7, 4, c, 16, 31, -4); this.box(body, 4, 7, 4, c, 16, 31, 4); this.box(body, 2, 3, 3, '#4a3a5a', 27, 23, -5); this.box(body, 2, 3, 3, '#4a3a5a', 27, 23, 5);
      this.box(body, 14, 5, 5, c, -22, 22, 0); for (let k = 0; k < 3; k++) this.box(body, 5, 6, 5, o.thorn || o.icicles || '#ff9fc4', -10 + k * 9, 26, 0); /* the tail and the thorns (an ice wolf's icicles) down its back */
      g.userData.parts = parts; }
    else if (f.key === 'goblin') { const m = this.figure(body, { tunic: o.hood || '#ffc6a5', legs: o.legs || '#b7a3c9', hat: o.hood || '#ffc6a5', skin: o.skin || '#c6e8a8' }); m.scale.setScalar(0.85);
      this.box(m, 3, 30, 3, o.bow || '#d6a87c', 14, 18, -16); this.box(m, 2, 26, 2, '#ffffff', 12, 20, -16); /* the bow, strung */
      g.userData.parts = m.userData.parts; }
    else if (f.key === 'frost-troll') { /* a hulking troll: pale blue hide, shaggy white hair and a frosty beard, a broad belly, an icicle club in his right fist, and the
        block of ice he heaves over his head (shown only while he aims a throw) */
      const m = this.figure(body, { tunic: c, legs: o.skin || '#cfe2f5', hat: o.hair || '#f4f8ff', skin: o.skin || '#cfe2f5', beard: o.hair || '#f4f8ff' }); m.scale.setScalar(o.size || 2);
      this.box(m, 15, 9, 22, c, 0, 0, 0); this.box(m, 12, 6, 24, o.hair || '#f4f8ff', -4, 30, 0); /* a broad belly; a shaggy mane over his shoulders */
      const ice = this.glowMat(o.club || '#cfeaff', 0.25); this.box(m.userData.parts.armR, 8, 26, 8, o.club || '#cfeaff', 0, -40, 0, ice); this.box(m.userData.parts.armR, 4, 8, 4, '#ffffff', 0, -48, 0, ice); /* the icicle club */
      const held = new this.T.Group(); held.position.set(0, (o.size || 2) * 66, 0); body.add(held); this.box(held, 40, 34, 40, o.ice || '#e3f4ff', 0, 0, 0, this.glowMat(o.ice || '#e3f4ff', 0.2)); this.box(held, 14, 14, 14, '#ffffff', 10, 22, 8);
      held.visible = false; g.userData.held = held; g.userData.parts = m.userData.parts; }
    else if (f.key === 'north-soldier' || f.key === 'north-archer' || f.key === 'warlord') { /* the Army of the North: a soldier (a white helm, a round shield, a short
        sword), an archer (a fur cap, a bow), the Warlord (plate under a fur mantle, a horned helm, a great axe, a tower shield; size scales him) */
      const lord = f.key === 'warlord', m = this.figure(body, { tunic: o.tunic || c, legs: o.legs || '#4f5f88', hat: o.helm || o.hat || '#eef1f8', skin: o.skin, cape: lord ? o.mantle : null }); m.scale.setScalar(o.size || 1); const P = m.userData.parts;
      if (f.key === 'north-archer') { this.box(P.armL, 30, 3, 3, o.bow || '#b48a6a', 0, -18, 0); this.box(P.armL, 24, 1.5, 1.5, '#ffffff', 0, -13, 0); g.userData.parts = P; }
      else { this.box(m, 22, 4, 22, o.helm || '#eef1f8', -1, 50, 0); this.box(m, 3, 4, 14, '#4a5a80', 10, 42, 0); /* the helm's brim and its visor slit */
        if (lord) { for (const sd of [-1, 1]) { this.box(m, 5, 5, 8, o.horn || '#fff4e0', 0, 54, sd * 13); this.box(m, 4, 9, 4, o.horn || '#fff4e0', 0, 58, sd * 17); } /* horns curving up from the helm */
          this.box(m, 12, 6, 26, o.mantle || '#f4f8ff', -2, 34, 0); this.box(P.armR, 4, 44, 4, '#8f7a96', 0, -40, 0); this.box(P.armR, 5, 16, 18, o.axe || '#eef1f8', 0, -40, 8); } /* the fur mantle; the great axe, its head by the fist */
        else { this.box(P.armR, 3, 22, 3, o.blade || '#f4f6fb', 0, -34, 0); this.box(P.armR, 3, 3, 9, '#8f7a96', 0, -18, 0); } /* the short sword and its guard */
        const sh = new this.T.Group(), sw = lord ? 20 : 15, shh = lord ? 34 : 20; body.add(sh); sh.scale.setScalar(o.size || 1); this.box(sh, sw, shh, 4, o.shield_color || '#c9d3ea', 0, -shh / 2, 0); this.box(sh, sw * 0.4, shh * 0.4, 5, o.boss || o.color || '#5b6f9e', 0, -shh * 0.2, 1); /* the shield and its boss */
        g.userData.shield = sh; g.userData.shieldUp = 0; g.userData.parts = P; } }
    else if (f.key === 'ogre') { const m = this.figure(body, { tunic: c, legs: o.legs || '#a99aae', hat: o.hair || '#8f7a96', skin: o.skin || '#e9c6cf' }); m.scale.setScalar(o.size || 2);
      this.box(m, 15, 8, 22, c, 0, 0, 0); /* a broad belly over the belt */ this.box(m, 2, 6, 2, o.tusk || '#fffaf0', 10, 36, -5); this.box(m, 2, 6, 2, o.tusk || '#fffaf0', 10, 36, 5); /* two tusks jutting up */
      this.box(m.userData.parts.armR, 9, 22, 9, o.club || '#b48a6a', 0, -36, 0); this.box(m.userData.parts.armR, 4, 6, 4, '#8f7a96', 0, -18, 0); /* the club in its right fist */
      g.userData.parts = m.userData.parts; }
    else if (f.key === 'bat') { const parts = {}, wing = (n, z) => { const piv = new this.T.Group(); piv.position.set(0, r * 0.6, z * r * 0.5); body.add(piv); this.box(piv, r * 1.2, 3, r * 1.8, o.wing || '#9fc6ea', 0, 0, z * r * 0.9); parts[n] = piv; };
      this.box(body, r * 1.3, r * 1.2, r * 1.1, c, 0, 0, 0); this.box(body, 4, 6, 4, c, r * 0.3, r * 1.2, -r * 0.35); this.box(body, 4, 6, 4, c, r * 0.3, r * 1.2, r * 0.35); /* a round body and two ears */
      this.box(body, 2, 3, 3, '#4a3a5a', r * 0.66, r * 0.7, -r * 0.25); this.box(body, 2, 3, 3, '#4a3a5a', r * 0.66, r * 0.7, r * 0.25); wing('wingL', -1); wing('wingR', 1); g.userData.wings = parts; }
    else if (f.key === 'golem') { const parts = {}, k = (o.size || 1) * r / 34, cr = o.crystal || '#ffd1e0', limb = (n, x, z, y, w, h) => { const piv = new this.T.Group(); piv.position.set(x, y, z); body.add(piv); this.box(piv, w, h, w, c, 0, -h, 0); this.box(piv, w * 0.7, w * 0.6, w * 0.7, cr, 0, -h - w * 0.3, 0); parts[n] = piv; };
      limb('legL', 0, -16 * k, 30 * k, 22 * k, 30 * k); limb('legR', 0, 16 * k, 30 * k, 22 * k, 30 * k);
      this.box(body, 40 * k, 44 * k, 56 * k, c, 0, 28 * k, 0); this.box(body, 26 * k, 26 * k, 30 * k, c, 6 * k, 72 * k, 0); /* a crystal trunk and a blocky head */
      this.box(body, 3, 6 * k, 6 * k, o.eye || '#fff3a0', 19 * k + 1, 82 * k, -7 * k, this.glowMat(o.eye || '#fff3a0', 0.9)); this.box(body, 3, 6 * k, 6 * k, o.eye || '#fff3a0', 19 * k + 1, 82 * k, 7 * k, this.glowMat(o.eye || '#fff3a0', 0.9));
      for (let i = 0; i < 4; i++) this.box(body, 12 * k, (18 + i * 6) * k, 12 * k, cr, -14 * k + (i % 2) * 8 * k, 72 * k, -18 * k + i * 12 * k); /* crystals growing out of its back */
      limb('armL', 0, -36 * k, 68 * k, 18 * k, 40 * k); limb('armR', 0, 36 * k, 68 * k, 18 * k, 40 * k); g.userData.parts = parts; }
    else if (f.key === 'crab') { const parts = {}, cl = o.claw || '#ff8f8f', claw = (n, z) => { const piv = new this.T.Group(); piv.position.set(r * 0.5, r * 0.6, z * r * 0.75); body.add(piv);
        this.box(piv, r * 0.9, r * 0.45, r * 0.45, cl, r * 0.45, 0, 0); this.box(piv, r * 0.55, r * 0.35, r * 0.6, cl, r * 1.0, r * 0.15, 0); parts[n] = piv; };
      this.box(body, r * 1.3, r * 0.75, r * 2.1, c, 0, r * 0.25, 0); this.box(body, r * 0.9, r * 0.25, r * 1.5, o.shine || '#ffd6cf', 0, r * 1.0, 0); /* a flat, broad shell */
      for (const z of [-1, 1]) { this.box(body, 2, r * 0.5, 2, c, r * 0.5, r * 1.0, z * r * 0.3); this.box(body, 3, 3, 3, '#4a3a5a', r * 0.5, r * 1.5, z * r * 0.3); /* eyes on stalks */
        for (let k = 0; k < 3; k++) this.box(body, 3, r * 0.35, 3, c, (k - 1) * r * 0.4, 0, z * r * 1.15); } /* three legs a side */
      claw('clawL', -1); claw('clawR', 1); g.userData.claws = parts; }
    else if (f.key === 'scorpion') { /* a low, segmented body, two claws in front, six legs, and a tail of segments rising behind it to a stinger, on a pivot so it can rear up over its back */
      const cl = o.claw || c, tl = new this.T.Group(); this.box(body, r * 1.6, r * 0.6, r * 1.2, c, 0, r * 0.25, 0); this.box(body, r * 0.8, r * 0.5, r * 1.0, c, r * 0.9, r * 0.25, 0);
      this.box(body, 3, 3, 3, '#4a3a5a', r * 1.3, r * 0.75, -r * 0.2); this.box(body, 3, 3, 3, '#4a3a5a', r * 1.3, r * 0.75, r * 0.2);
      for (const z of [-1, 1]) { this.box(body, r * 0.9, r * 0.35, r * 0.35, cl, r * 1.5, r * 0.3, z * r * 0.55); this.box(body, r * 0.5, r * 0.35, r * 0.55, cl, r * 2.0, r * 0.35, z * r * 0.55);
        for (let k = 0; k < 3; k++) this.box(body, 3, r * 0.3, 3, c, (k - 1) * r * 0.5, 0, z * r * 0.8); }
      tl.position.set(-r * 0.8, r * 0.5, 0); body.add(tl); for (let k = 0; k < 4; k++) this.box(tl, r * 0.45, r * 0.45, r * 0.45, o.tail || c, -k * r * 0.25, k * r * 0.4, 0);
      this.box(tl, r * 0.35, r * 0.5, r * 0.35, o.tip || '#b46aa8', r * 0.05, r * 1.7, 0); g.userData.tail = tl; }
    else if (f.key === 'dust-wraith') { /* a funnel of dust widening upward, a hood on top with two eyes; the funnel spins */
      const sw = new this.T.Group(); body.add(sw); for (let k = 0; k < 5; k++) { const w = r * (0.5 + k * 0.32); const m = this.box(sw, w, r * 0.42, w, k % 2 ? (o.dust || c) : c, 0, k * r * 0.42, 0); m.rotation.y = k * 0.5; }
      this.box(body, r * 1.4, r * 1.1, r * 1.4, o.hood || c, 0, r * 2.1, 0); this.box(body, 2, 4, 4, o.eye || '#7a5f9a', r * 0.71, r * 2.5, -r * 0.25); this.box(body, 2, 4, 4, o.eye || '#7a5f9a', r * 0.71, r * 2.5, r * 0.25);
      g.userData.swirl = sw; }
    else if (f.key === 'ghost') { /* a pale hooded wisp: a tapering trail of mist under a body and hood, two dark eyes, arms reaching out; its own see-through
        material (sync fades it in and out) */
      const mt = new this.T.MeshLambertMaterial({ color: c, transparent: true, opacity: 0.2, depthWrite: false, emissive: new this.T.Color(c).multiplyScalar(0.3) }), hm = mt.clone(), em = new this.T.MeshLambertMaterial({ color: o.eye || '#6d5b8f', transparent: true, opacity: 0.2 });
      hm.color.set(o.hood || c); for (let k = 0; k < 3; k++) this.box(body, r * (0.5 + k * 0.3), r * 0.5, r * (0.5 + k * 0.3), c, -r * 0.3 + k * 0.1 * r, k * r * 0.5, 0, mt); /* the trail, widening up into the body */
      this.box(body, r * 1.3, r * 1.2, r * 1.3, c, 0, r * 1.5, 0, mt); this.box(body, r * 1.4, r * 1.1, r * 1.4, c, 0, r * 2.6, 0, hm); this.box(body, r * 0.6, r * 0.5, r * 0.2, c, r * 0.7, r * 2.0, -r * 0.75, mt); this.box(body, r * 0.6, r * 0.5, r * 0.2, c, r * 0.7, r * 2.0, r * 0.75, mt);
      this.box(body, 2, 5, 4, o.eye || '#6d5b8f', r * 0.71, r * 3.0, -r * 0.28, em); this.box(body, 2, 5, 4, o.eye || '#6d5b8f', r * 0.71, r * 3.0, r * 0.28, em); g.userData.mats = [mt, hm, em]; }
    else if (f.key === 'ghoul') { const m = this.figure(body, { tunic: o.rags || '#9d93ad', legs: o.legs || '#8a7f99', hat: o.hair || '#7d7290', skin: o.skin || c }); m.rotation.z = -0.3; /* hunched forward */
      for (const n of ['armL', 'armR']) { this.box(m.userData.parts[n], 7, 8, 7, o.skin || c, 0, -24, 0); this.box(m.userData.parts[n], 3, 5, 6, '#fff8ec', 2, -29, 0); } /* long arms, pale claws */
      g.userData.parts = m.userData.parts; }
    else if (f.key === 'skeleton') { const bn = o.bone || '#f4efe6', sh = o.shade || '#d9d0c4', m = this.figure(body, { tunic: bn, legs: sh, hat: sh, skin: bn }); m.scale.setScalar(0.9);
      for (let k = 0; k < 3; k++) this.box(m, 2, 2, 14, '#8f86a6', 7, 14 + k * 5, 0); /* its ribs */ this.box(m, 2, 5, 5, '#4a3a5a', 9.6, 41, -4); this.box(m, 2, 5, 5, '#4a3a5a', 9.6, 41, 4); /* hollow eyes */
      const P = m.userData.parts; this.box(P.armL, 30, 3, 3, o.bow || '#b48a6a', 0, -18, 0); this.box(P.armL, 24, 1.5, 1.5, '#ffffff', 0, -13, 0); /* the bow in its left hand, across the arm: upright once raised */
      g.userData.parts = P; }
    else if (f.key === 'skeleton-king') { /* a tall skeleton in a tattered robe: a gold crown, glowing eyes, a long sceptre topped with a skull in his right hand */
      const bn = o.bone || '#f4efe6', m = this.figure(body, { tunic: c, legs: bn, hat: bn, skin: bn }); m.scale.setScalar(o.size || 1.6);
      this.box(m, 15, 12, 22, c, 0, 4, 0); for (let k = -1; k <= 1; k++) this.box(m, 4, 6, 6, c, 0, 0, k * 8); /* the robe's skirt, ragged at its hem */
      for (let k = 0; k < 3; k++) this.box(m, 2, 2, 12, '#8f86a6', 7, 22 + k * 4, 0); /* ribs showing through the torn robe */
      this.box(m, 22, 5, 22, o.crown || '#ffd86b', -1, 55, 0); for (let k = -1; k <= 1; k++) for (const s of [-1, 1]) this.box(m, 4, 7, 4, o.crown || '#ffd86b', s * 9, 59, k * 8); /* a crown of points */
      const eg = this.glowMat(o.eye || '#9fe8ff', 0.95); this.box(m, 2, 4, 4, o.eye || '#9fe8ff', 9.6, 42, -4, eg); this.box(m, 2, 4, 4, o.eye || '#9fe8ff', 9.6, 42, 4, eg);
      const P = m.userData.parts; this.box(P.armR, 3, 44, 3, '#b9aed0', 0, -34, 0); this.box(P.armR, 9, 9, 9, bn, 0, -40, 0); /* the sceptre and its skull */
      const held = new this.T.Group(); held.position.set(0, (o.size || 1.6) * 70, 0); body.add(held); this.box(held, 30, 6, 6, bn, 0, 0, 0); for (const e of [-1, 1]) this.box(held, 8, 10, 10, bn, e * 15, 0, 0); /* a bone he lifts over his head (shown only while he aims a throw) */
      held.visible = false; g.userData.held = held; g.userData.parts = P; }
    else if (f.key === 'bog-frog') { /* a fat squat frog: a wide body, a pale belly, back legs folded at its sides, a broad head with two gold eyes on top, a throat sac
        that swells while it aims, and its tongue (a long pink strip, shown only while it lashes) */
      const eye = o.eye || '#ffd86b', bl = o.belly || '#e9f3bf'; this.box(body, r * 1.9, r * 0.9, r * 1.7, c, -r * 0.1, 0, 0); this.box(body, r * 1.6, r * 0.25, r * 1.4, bl, 0, 0, 0);
      for (const s of [-1, 1]) { this.box(body, r * 1.1, r * 0.6, r * 0.5, c, -r * 0.5, 0, s * r * 0.95); this.box(body, r * 0.5, r * 0.2, r * 0.6, c, r * 0.35, 0, s * r * 0.8); } /* back legs folded, front feet */
      this.box(body, r * 1.1, r * 0.7, r * 1.5, c, r * 0.6, r * 0.55, 0); for (const s of [-1, 1]) { this.box(body, r * 0.5, r * 0.45, r * 0.5, eye, r * 0.65, r * 1.15, s * r * 0.45); this.box(body, r * 0.2, r * 0.3, r * 0.2, '#4a3a5a', r * 0.9, r * 1.2, s * r * 0.45); }
      for (let k = 0; k < 3; k++) this.box(body, r * 0.25, r * 0.12, r * 0.25, '#6fb56c', -r * 0.5 + k * r * 0.35, r * 0.9, (k - 1) * r * 0.4); /* warts */
      const sac = new this.T.Group(); sac.position.set(r * 0.9, r * 0.35, 0); body.add(sac); this.box(sac, r * 0.6, r * 0.5, r * 0.9, bl, 0, -r * 0.25, 0); sac.scale.setScalar(0.4);
      const tg = new this.T.Group(); tg.position.set(r * 1.1, r * 0.5, 0); g.add(tg); const tm = this.box(tg, 1, 4, 7, o.tongue || '#ff8fb1', 0.5, -2, 0); tg.visible = false; /* a unit long: sync stretches it to the lash */
      g.userData.sac = sac; g.userData.tongue = tg; g.userData.tongueBox = tm; }
    else if (f.key === 'will-o-wisp') { /* a small flame floating: a white core in a pale green flame of stacked blocks, a see-through halo round it; its own materials
        (sync brightens them as it glows up) */
      const fm = new this.T.MeshLambertMaterial({ color: c, transparent: true, opacity: 0.8, emissive: new this.T.Color(c).multiplyScalar(0.5) }), hm = new this.T.MeshBasicMaterial({ color: o.halo || c, transparent: true, opacity: 0.2, depthWrite: false }), cm = this.glowMat(o.core || '#ffffff', 0.9);
      this.box(body, r * 0.8, r * 0.8, r * 0.8, '#fff', 0, r * 0.4, 0, cm); this.box(body, r * 1.4, r * 1.1, r * 1.4, c, 0, r * 0.2, 0, fm); this.box(body, r * 0.9, r * 0.9, r * 0.9, c, 0, r * 1.3, 0, fm); this.box(body, r * 0.45, r * 0.7, r * 0.45, c, 0, r * 2.2, 0, fm); /* the flame, narrowing to a tip */
      const halo = new this.T.Group(); halo.position.set(0, r * 0.9, 0); body.add(halo); this.box(halo, r * 1.5, r * 1.5, r * 1.5, o.halo || c, 0, -r * 0.75, 0, hm); g.userData.mats = [fm, hm]; g.userData.halo = halo; } /* the halo in a group of its own, scaled about the flame's middle */
    else if (f.key === 'crystal-shard') { const m = this.box(body, r * 1.3, r * 2.2, r * 1.3, c, 0, r * 1.5, 0, this.glowMat(c, 0.35)); m.rotation.y = Math.PI / 4; }
    else { this.box(body, r * 2, r * 1.5, r * 2, c, 0, 0, 0); this.box(body, r * 1.3, r * 0.5, r * 1.3, o.shine || '#d8f8e2', -r * 0.1, r * 1.5, 0); /* a wobbling cube with a shine on top */
      this.box(body, 2, r * 0.4, r * 0.3, '#4a3a5a', r + 1, r * 0.8, -r * 0.4); this.box(body, 2, r * 0.4, r * 0.3, '#4a3a5a', r + 1, r * 0.8, r * 0.4); }
    g.position.set(o.x, 0, o.y); return g; },
  /* a puff of little cubes (a foe gone, a hit), drawn only: they fly out, fall and vanish */
  burst(x, y, color, n) { if (!this.ok || !this.root) return; for (let k = 0; k < n; k++) { const m = this.box(this.root, 6, 6, 6, color, 0, 0, 0), a = U.rand(0, TAU), sp = U.rand(60, 160);
      m.position.set(x, 16, y); this.bits.push({ m, vx: Math.cos(a) * sp, vy: U.rand(120, 260), vz: Math.sin(a) * sp, t: U.rand(0.4, 0.7) }); } },
  stepBits(dt) { for (let i = this.bits.length - 1; i >= 0; i--) { const b = this.bits[i]; b.t -= dt; b.vy -= 700 * dt; b.m.position.x += b.vx * dt; b.m.position.y = Math.max(3, b.m.position.y + b.vy * dt); b.m.position.z += b.vz * dt; b.m.scale.setScalar(Math.max(0.01, b.t / 0.7) * 6);
      if (b.t <= 0) { this.root.remove(b.m); this.bits.splice(i, 1); } } },
  figure(parent, look) { const P = CFG.PAL, o = new this.T.Group(), parts = {}; parent.add(o);
    const limb = (name, z, y, h, w, col) => { const piv = new this.T.Group(); piv.position.set(0, y, z); o.add(piv); this.box(piv, w, h, w, col, 0, -h, 0); parts[name] = piv; };
    limb('legL', -5, 16, 16, 8, look.legs); limb('legR', 5, 16, 16, 8, look.legs);
    this.box(o, 13, 20, 20, look.tunic, 0, 16, 0); if (look.patch) { this.box(o, 2, 6, 6, look.patch, 7, 26, 4); this.box(o, 2, 5, 5, look.patch, 7, 19, -5); }
    limb('armL', -13, 34, 16, 6, look.tunic); limb('armR', 13, 34, 16, 6, look.tunic);
    if (look.apron) this.box(o, 2, 18, 14, look.apron, 7, 12, 0);
    this.box(o, 18, 18, 18, look.skin || P.skin, 0, 36, 0); this.box(o, 20, 6, 20, look.hat || P.hair, -1, 52, 0); this.box(o, 6, 10, 20, look.hat || P.hair, -8, 42, 0);
    if (look.hatH) this.box(o, 16, look.hatH, 16, look.hat, -1, 58, 0); /* a tall hat: the baker's */
    if (look.beard) { this.box(o, 4, 10, 16, look.beard, 9.5, 28, 0); this.box(o, 4, 4, 8, look.beard, 9.5, 24, 0); }
    if (look.cape) { this.box(o, 3, 30, 24, look.cape, -8, 4, 0); this.box(o, 6, 5, 24, look.cape, -4, 32, 0); } /* a cape down the back from the shoulders: the Emperor's */
    if (look.crown) { const y = 52 + 6 + (look.hatH || 0); this.box(o, 20, 5, 20, look.crown, -1, y, 0); for (const x of [-9, 7]) for (const z of [-8, 0, 8]) this.box(o, 4, 6, 4, look.crown, x, y + 5, z); this.box(o, 3, 3, 3, '#ff8fb1', 9.2, y + 1, 0); } /* a gold crown of points, a pink jewel at its front */
    this.box(o, 2, 4, 3, '#4a3a5a', 9.5, 43, -4); this.box(o, 2, 4, 3, '#4a3a5a', 9.5, 43, 4); this.box(o, 2, 2, 4, '#ff9fb5', 9.5, 38, -6); this.box(o, 2, 2, 4, '#ff9fb5', 9.5, 38, 6);
    o.userData.parts = parts; return o; },
  /* a thing made during play (a coin, a pebble): its own small group in the world, taken away with remove() */
  add(t) { if (!this.ok || !this.root) return; const P = CFG.PAL, o = new this.T.Group(), r = t.obj.radius || 6; this.root.add(o);
    if (t.key === 'boulder') { const c = t.obj.color || '#dccbf5'; this.box(o, r * 1.8, r * 1.8, r * 1.8, c, 0, -r * 0.6, 0); this.box(o, r * 0.8, r * 0.8, r * 0.8, '#ffd1e0', r * 0.4, r * 0.9, r * 0.3); } /* a block of crystal with a pink facet */
    else if (t.key === 'ice-block') { const c = t.obj.color || '#d6efff'; this.box(o, r * 2, r * 2, r * 2, c, 0, -r, 0, this.glowMat(c, 0.2)); this.box(o, r * 0.8, r * 0.8, r * 0.8, '#ffffff', r * 0.5, r * 0.3, r * 0.5); } /* a tumbling block of ice, a white facet */
    else if (t.key === 'bone') { const c = t.obj.color || '#f4efe6'; this.box(o, 22, 4, 4, c, 0, -2, 0); for (const x of [-11, 11]) for (const z of [-3, 3]) this.box(o, 6, 6, 5, c, x, -3, z); } /* a long bone, knobbed at both ends (it spins as it flies) */
    else if (t.key === 'arrow') { this.box(o, 26, 2, 2, t.obj.color || '#d6a87c', 0, -1, 0); this.box(o, 5, 4, 4, '#ffffff', -12, -2, 0); this.box(o, 4, 3, 3, '#8f86a6', 14, -1.5, 0); } /* a shaft, white fletching, a grey tip, along +x */
    else if (t.key === 'coin') { this.box(o, r * 1.8, r * 1.8, 4, P.coin, 0, 0, 0); this.box(o, r * 0.8, r * 0.8, 5, P.coinEdge, 0, r * 0.5, 0); }
    else { const m = this.itemModel(t.obj); if (m) o.add(m); else this.box(o, r * 2, r * 2, r * 2, t.obj.color || P.pebble, 0, -r, 0); } /* an item: its own model (a pebble has none) */
    t.mesh = o; o.position.set(t.obj.x, 0, t.obj.y); },
  /* an item's own voxel look, made from its piece (T45): a new group, its base at y 0 and centred on its middle, for the ground (and the
     bag's still pictures). Food, fish and quest things by their shape; gear by its slot: a sword from its blade, guard, length, width and
     glow, a ring a band with a stone of its colour, armour a chestpiece, boots a pair. null for a thing with no look (a pebble) */
  itemModel(ob) { const P = CFG.PAL, L = CFG.ITEM_LOOK, o = new this.T.Group(), r = ob.radius || 6, sh = ob.shape;
    if (sh === 'berry') { this.box(o, r * 1.6, r * 1.6, r * 1.6, ob.color || P.berry, 0, 0, 0); this.box(o, r * 0.5, r * 0.6, r * 0.5, '#9fdcb0', 0, r * 1.6, 0); }
    else if (sh === 'gem') { this.box(o, r * 1.2, r * 1.8, r * 1.2, ob.color || P.item, 0, 0, 0); this.box(o, r * 0.6, r * 0.6, r * 0.6, '#ffffff', r * 0.2, r * 1.2, r * 0.2); }
    else if (sh === 'tusk') { const c = ob.color || '#fff4e0'; this.box(o, r * 1.8, r * 0.7, r * 0.7, c, 0, 0, 0); this.box(o, r * 0.7, r * 1.2, r * 0.7, c, r * 0.9, r * 0.5, 0); this.box(o, r * 0.6, r * 0.6, r * 0.8, '#e8c9a8', -r * 1.1, 0, 0); } /* a curved ivory tusk, its root darker */
    else if (sh === 'loaf') { const c = ob.color || P.item; this.box(o, r * 2, r * 1.0, r * 1.3, c, 0, 0, 0); this.box(o, r * 1.6, r * 0.5, r * 1.0, '#e0a868', 0, r * 1.0, 0); } /* a loaf with a browner crust on top */
    else if (sh === 'bun') { const c = ob.color || P.item; this.box(o, r * 1.6, r * 0.9, r * 1.6, c, 0, 0, 0); this.box(o, r * 1.2, r * 0.4, r * 1.2, ob.glaze || '#ffb347', 0, r * 0.9, 0); } /* a round bun, its honey glaze on top */
    else if (sh === 'pie') { const c = ob.color || P.item; this.box(o, r * 2, r * 0.6, r * 2, c, 0, 0, 0); this.box(o, r * 1.6, r * 0.2, r * 1.6, ob.filling || P.berry, 0, r * 0.6, 0);
      this.box(o, r * 1.7, r * 0.15, r * 0.3, c, 0, r * 0.8, 0); this.box(o, r * 0.3, r * 0.15, r * 1.7, c, 0, r * 0.8, 0); } /* a flat pie, berries showing through a crossed crust */
    else if (sh === 'blob') { this.box(o, r * 1.8, r * 1.1, r * 1.8, ob.color || P.item, 0, 0, 0); this.box(o, r * 1.0, r * 0.5, r * 1.0, ob.color || P.item, 0, r * 1.1, 0); }
    else if (sh === 'fish') { const c = ob.color || P.item; this.box(o, r * 2, r * 0.9, r * 0.8, c, 0, 0, 0); this.box(o, r * 0.6, r * 0.9, r * 0.3, c, -r * 1.2, r * 0.1, 0); this.box(o, r * 0.25, r * 0.25, r * 0.85, '#4a3a5a', r * 0.6, r * 0.5, 0); } /* a fish on its belly: body, tail fin, an eye each side */
    else if (sh === 'boot') { const c = ob.color || P.item; this.box(o, r * 0.9, r * 1.6, r * 0.9, c, -r * 0.3, 0, 0); this.box(o, r * 1.6, r * 0.6, r * 0.9, c, r * 0.3, 0, 0); this.box(o, r * 1.0, r * 0.2, r * 1.0, '#6d5b4a', -r * 0.3, r * 1.6, 0); } /* a boot: the leg, the foot, a darker cuff */
    else if (sh === 'flask') { const c = ob.color || P.item; this.box(o, r * 1.4, r * 1.2, r * 1.4, c, 0, 0, 0); this.box(o, r * 0.5, r * 0.7, r * 0.5, '#f4f6fb', 0, r * 1.2, 0); this.box(o, r * 0.6, r * 0.3, r * 0.6, '#c9a27c', 0, r * 1.9, 0); } /* a round flask: the potion, a glass neck, a cork */
    else if (sh === 'book') { const c = ob.color || P.item; this.box(o, r * 1.8, r * 0.5, r * 1.4, c, 0, 0, 0); this.box(o, r * 1.6, r * 0.3, r * 0.2, '#fff6ee', 0, r * 0.1, r * 0.7); this.box(o, r * 0.3, r * 0.6, r * 0.3, '#ffe58a', r * 0.7, r * 0.1, 0); } /* a closed book: the cover, the page edges, a gold clasp */
    else if (sh === 'scabbard') { const c = ob.color || P.item, tr = ob.trim || '#e9c46a'; this.box(o, r * 3.4, r * 0.5, r * 0.6, c, 0, 0, 0); this.box(o, r * 0.5, r * 0.6, r * 0.8, tr, r * 1.7, 0, 0); this.box(o, r * 0.4, r * 0.55, r * 0.75, tr, -r * 1.6, 0, 0); this.box(o, r * 0.3, r * 0.55, r * 0.7, tr, r * 0.2, 0, 0); } /* a long sheath lying flat, brass at its mouth, its tip and a band */
    else if (sh === 'banner') { const c = ob.color || P.item; this.box(o, r * 0.35, r * 0.35, r * 4, '#9a8a8f', 0, 0, 0); this.box(o, r * 2.2, r * 0.25, r * 2.6, c, r * 1.1, r * 0.35, -r * 0.4); this.box(o, r * 0.8, r * 0.3, r * 0.8, ob.trim || '#ffd86b', r * 1.1, r * 0.5, -r * 0.4); } /* a banner lying furled out on its broken pole, its gold star */
    else if (sh === 'scroll') { const c = ob.color || P.item; this.box(o, r * 2.4, r * 0.8, r * 0.8, c, 0, 0, 0); this.box(o, r * 0.3, r * 0.9, r * 0.9, '#d9c9a3', r * 1.2, 0, 0); this.box(o, r * 0.3, r * 0.9, r * 0.9, '#d9c9a3', -r * 1.2, 0, 0); this.box(o, r * 0.6, r * 0.5, r * 0.3, ob.seal || '#5b4a73', 0, r * 0.3, r * 0.4); } /* a rolled scroll, its ends darker, a wax seal on it */
    else if (sh === 'can') { const c = ob.color || P.item; this.box(o, r * 1.1, r * 1.5, r * 1.1, c, 0, 0, 0); this.box(o, r * 1.2, r * 0.2, r * 1.2, '#e0d6c8', 0, r * 1.5, 0); } /* a tin can, its rim paler */
    else if (sh === 'key') { const c = ob.color || P.item; this.box(o, r * 1.1, r * 0.4, r * 1.1, c, -r * 0.9, 0, 0); this.box(o, r * 0.5, r * 0.45, r * 0.5, P.item, -r * 0.9, 0.1, 0);
      this.box(o, r * 1.8, r * 0.35, r * 0.35, c, r * 0.4, 0, 0); this.box(o, r * 0.3, r * 0.35, r * 0.5, c, r * 1.0, 0, r * 0.35); this.box(o, r * 0.3, r * 0.35, r * 0.4, c, r * 0.6, 0, r * 0.3); } /* a key lying flat: its round bow (a hole showing), the shank, two teeth */
    else if (ob.slot === 'weapon') { const len = (ob.length || 30) * L.sword, wd = Math.max(2.5, (ob.width || 5) * L.swordWide), th = Math.max(1.5, wd * 0.35), col = ob.blade || ob.color || P.item,
        tip = Math.max(2.5, len * 0.14), gw = 2.5, all = L.hilt + gw + len + tip, x0 = -all / 2, mat = ob.glow > 0 ? this.glowMat(col, ob.glow) : null, y = th * 0.5;
      this.box(o, L.hilt, th * 1.1, th * 1.1, P.hilt, x0 + L.hilt / 2, y, 0); this.box(o, L.pommel, L.pommel, L.pommel, ob.guard || P.hilt, x0, y - L.pommel * 0.3, 0);
      this.box(o, gw, th * 1.6, wd * 2 + 4, ob.guard || P.hilt, x0 + L.hilt + gw / 2, y - th * 0.3, 0);
      this.box(o, len, th, wd, col, x0 + L.hilt + gw + len / 2, y, 0, mat); this.box(o, tip, th * 0.8, wd * 0.55, col, x0 + L.hilt + gw + len + tip / 2, y, 0, mat); } /* a sword lying flat: grip, pommel, crossguard, blade and its narrower tip; a longer, broader piece makes a bigger one (the greatsword) */
    else if (ob.slot === 'ring') { const h = r * 2 * L.ring, b = h * 0.24, band = ob.band || L.band, st = h * 0.5 * L.stone;
      this.box(o, h, b, b, band, 0, 0, 0); this.box(o, b, h - b * 2, b, band, -h / 2 + b / 2, b, 0); this.box(o, b, h - b * 2, b, band, h / 2 - b / 2, b, 0); this.box(o, h * 0.6, b, b, band, 0, h - b, 0);
      this.box(o, st, st, st * 1.1, ob.color || P.item, 0, h - b * 1.2, 0, this.glowMat(ob.color || P.item, L.stoneGlow)); this.box(o, st * 0.35, st * 0.35, st * 0.35, L.glint, st * 0.2, h - b * 1.2 + st * 0.7, st * 0.4); } /* a ring standing up: a square band, its stone set on top with a glint */
    else if (ob.slot === 'armour') { const c = ob.color || P.item, w = r * 1.8 * L.chest, h = r * 2.2 * L.chest, d = r * 0.8 * L.chest, tr = ob.trim || L.trim;
      this.box(o, d, h * 0.45, w * 0.72, c, 0, 0, 0); this.box(o, d * 1.1, h * 0.5, w, c, 0, h * 0.42, 0); /* a narrow waist under a broad chest */
      for (const z of [-1, 1]) this.box(o, d * 1.3, h * 0.2, w * 0.3, tr, 0, h * 0.8, z * w * 0.55); /* the shoulder plates, standing out past the chest */
      this.box(o, d * 1.16, h * 0.1, w * 0.76, tr, 0, h * 0.06, 0); this.box(o, d * 0.6, h * 0.1, w * 0.36, L.collar, 0, h * 0.87, 0); this.box(o, d * 0.2, h * 0.16, w * 0.16, L.glint, d * 0.5, h * 0.58, w * 0.2); } /* a belt, the collar's dark opening, a glint on the chest */
    else if (ob.slot === 'boots') { const c = ob.color || P.item, tr = ob.trim || L.cuff; for (const z of [-r * L.apart, r * L.apart]) {
      this.box(o, r * 0.8, r * 1.3, r * 0.75, c, -r * 0.35, r * 0.2, z); this.box(o, r * 1.5, r * 0.55, r * 0.75, c, r * 0.0, r * 0.2, z); this.box(o, r * 1.6, r * 0.2, r * 0.8, L.sole, 0, 0, z); this.box(o, r * 0.95, r * 0.25, r * 0.9, tr, -r * 0.35, r * 1.5, z); } } /* a pair of boots side by side: leg, foot, sole and cuff each */
    else if (ob.slot) { const c = ob.color || P.item; this.box(o, r * 1.6, r * 1.1, r * 1.6, c, 0, 0, 0); this.box(o, r * 0.6, r * 0.6, r * 0.6, L.glint, 0, r * 1.1, 0); } /* anything else carried: a parcel of its colour */
    else return null;
    return o; },
  remove(t) { if (t.mesh && t.mesh.parent) t.mesh.parent.remove(t.mesh); t.mesh = null; },
  /* an item's still picture for the bag and the shops (T46): its own model (itemModel) drawn once, not turning, from a fixed three-quarter
     angle (CFG.ICON pitch and yaw) under the stage's own sky light and sun, onto a small square canvas with a clear background, the model
     fitted to fill it (CFG.ICON.pad of room round it). Its own small renderer, made on first use, so the world's picture is untouched.
     Kept per item key, so each is drawn once a run. null when the stage is not up or the thing has no look: the caller draws its square */
  icon(o) { if (!this.ok || this.iconOff || !o || !o.key) return null; const C = this.icons || (this.icons = {}); if (o.key in C) return C[o.key];
    const m = this.itemModel(o); if (!m) return (C[o.key] = null); const T = this.T, I = CFG.ICON, n = I.size;
    if (!this.iconR) { try { this.iconR = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { console.error('Stage: no renderer for item icons, so the bag shows squares:', e); this.iconOff = true; return null; }
      this.iconR.setPixelRatio(1); this.iconR.setSize(n, n, false); this.iconR.setClearColor(0x000000, 0);
      const sc = this.iconScene = new T.Scene(), sun = this.scene.children.find(c => c.isDirectionalLight);
      sc.add(new T.HemisphereLight(this.hemi.color, this.hemi.groundColor, this.hemiBase)); if (sun) { const s = new T.DirectionalLight(sun.color, sun.intensity); s.position.copy(sun.position); sc.add(s); }
      this.iconCam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 4000); }
    const sc = this.iconScene, cam = this.iconCam, box = new T.Box3().setFromObject(m), mid = box.getCenter(new T.Vector3()), p = I.pitch * Math.PI / 180, y = I.yaw * Math.PI / 180;
    sc.add(m); cam.position.set(mid.x + Math.sin(y) * Math.cos(p) * I.dist, mid.y + Math.sin(p) * I.dist, mid.z + Math.cos(y) * Math.cos(p) * I.dist); cam.lookAt(mid); cam.updateMatrixWorld();
    /* the model's box corners as the camera sees them: the frame is the widest of them, square, centred on the model */
    let h = 1, v = new T.Vector3(); for (let k = 0; k < 8; k++) { v.set(k & 1 ? box.max.x : box.min.x, k & 2 ? box.max.y : box.min.y, k & 4 ? box.max.z : box.min.z).applyMatrix4(cam.matrixWorldInverse); h = Math.max(h, Math.abs(v.x), Math.abs(v.y)); }
    h *= I.pad; Object.assign(cam, { left: -h, right: h, top: h, bottom: -h }); cam.updateProjectionMatrix();
    this.iconR.render(sc, cam); sc.remove(m); const cv = document.createElement('canvas'); cv.width = cv.height = n; cv.getContext('2d').drawImage(this.iconR.domElement, 0, 0);
    return (C[o.key] = cv); },
  /* the sword in the player's hand, drawn from its piece: a grip, a crossguard (guard colour), the blade (length, width) and a narrower
     tip, along +x on a pivot at the shoulder; a blade with glow shines in its own colour. The forged swords are longer and broader, so
     they show bigger in the hand; held at rest, a blade points down only as far as clears the ground, and a greatsword rests on the
     shoulder (CFG.STAGE.sword) */
  blade(fig, w) { const P = CFG.PAL, piv = new this.T.Group(), L = w.length || 30, wd = w.width || 5, th = Math.max(3, wd * 0.45), col = w.blade || '#ffffff', tip = Math.max(4, L * 0.12);
    const mat = w.glow > 0 ? this.glowMat(col, w.glow) : null; piv.position.set(4, 28, 12); fig.add(piv);
    this.box(piv, 10, 3.5, 3.5, P.hilt, 5, -1.75, 0); this.box(piv, 3.5, 4, wd * 2 + 6, w.guard || P.hilt, 11, -2, 0);
    this.box(piv, L, th, wd, col, 12.75 + L / 2, -th / 2, 0, mat); this.box(piv, tip, th * 0.8, wd * 0.55, col, 12.75 + L + tip / 2, -th * 0.4, 0, mat);
    const S = CFG.STAGE.sword, reach = L + tip + 13; piv.userData.rest = L >= S.shoulderAt ? S.shoulder : -Math.min(S.restDown, Math.asin(Math.min(1, S.clear / reach)));
    fig.userData.blade = piv; fig.userData.bladeKey = w.key; return piv; },
  /* an area's uneven ground (each cell's top above or below y 0: the Desert's dunes, flats and lakebed, the Marsh's flagstones and bog, the
     Pass's drifts and ice), kept as its blocks are built so figures can stand on it (groundAt) */
  topsOf(a) { const t = new Float32Array(a.n * a.m); this.tops.push({ a, t }); return t; },
  /* how high the ground is at the plane point (x, y): the highest block top within CFG.STAGE.feet.reach of it (the feet's width), so no
     foot sinks into a step; 0 outside the uneven areas */
  groundAt(x, y) { let top = -Infinity; const r = CFG.STAGE.feet.reach;
    for (const { a, t } of this.tops || []) { const c = a.cell; if (x < a.gx0 - r || y < a.gy0 - r || x > a.gx0 + a.n * c + r || y > a.gy0 + a.m * c + r) continue;
      for (const [dx, dy] of [[-r, -r], [r, -r], [-r, r], [r, r]]) { const i = Math.floor((x + dx - a.gx0) / c), j = Math.floor((y + dy - a.gy0) / c); if (i >= 0 && j >= 0 && i < a.n && j < a.m) top = Math.max(top, t[j * a.n + i]); } }
    return top === -Infinity ? 0 : top; },
  /* the worn armour as a vest over the tunic and the worn boots on the feet, in each piece's colour; rebuilt when they change */
  wear(m, gear) { if (!gear) return; const U = m.userData, a = gear.armour, b = gear.boots, sig = (a ? a.key : '') + '|' + (b ? b.key : ''); if (U.wearSig === sig) return; U.wearSig = sig;
    for (const x of U.worn || []) x.parent.remove(x); U.worn = [];
    if (a) U.worn.push(this.box(m, 15, 14, 22, a.color || CFG.PAL.item, 0, 20, 0));
    const B = CFG.STAGE.boot; if (b) for (const leg of [U.parts.legL, U.parts.legR]) U.worn.push(this.box(leg, B.w, B.h, B.d, b.color || CFG.PAL.item, B.x, B.y, 0)); },
  /* each frame: the living things where the world has them, walking, and bushes wobbling */
  sync(Wd) { if (!this.ok || !this.root) return;
    /* a figure stands on the ground under its feet (groundAt: a dune, a drift), its soles a hair above it, bobbing as it walks */
    const pose = (o, ob) => { if (!o) return; o.position.set(ob.x, 0, ob.y); o.rotation.y = -ob.face; const s = ob.moving ? Math.sin(ob.walk) * 0.7 : 0, P = o.userData.parts;
      P.legL.rotation.z = s; P.legR.rotation.z = -s; P.armL.rotation.z = -s * 0.8; P.armR.rotation.z = s * 0.8; o.position.y = this.groundAt(ob.x, ob.y) + CFG.STAGE.feet.lift + (ob.moving ? Math.abs(Math.cos(ob.walk)) * 2 : 0); };
    pose(Wd.player.mesh, Wd.player); for (const f of Wd.folk) pose(f.mesh, f); for (const t of Wd.town) pose(t.obj.mesh, t.obj);
    /* the spear guards: a thrust winding up draws the spear back and lowers it level, the jab drives it forward with the arm out */
    for (const t of Wd.guards || []) { const o = t.obj, m = o.mesh; if (!m) continue; pose(m, o); const sp = m.userData.spear, k = o.thrustT > 0 ? 1 - o.thrustT / o.thrustWarn : 0;
      if (o.jabT > 0) { sp.rotation.z = -Math.PI / 2; sp.position.x = 6 + 40; m.userData.parts.armR.rotation.z = 1.4; }
      else if (o.thrustT > 0) { sp.rotation.z = -Math.PI / 2 * Math.min(1, k * 2); sp.position.x = 6 - 16 * k; m.userData.parts.armR.rotation.z = 0.8; }
      else { sp.rotation.z = 0; sp.position.x = 6; } }
    for (const a of Wd.areas || []) { const o = a.palace; if (o && o.leaves && o.open && (o.swing || 0) < 1) { o.swing = Math.min(1, (o.swing || 0) + 0.02); o.leaves[0].rotation.y = o.swing * 1.5; o.leaves[1].rotation.y = -o.swing * 1.5; } } /* the Palace's doors swinging in once the guards let the player in */
    for (const a of Wd.areas || []) for (const q of a.gates || []) if (q.bars && q.open && q.sink < 1) { q.sink = Math.min(1, q.sink + 0.02); q.bars.position.y = -q.sink * CFG.CITY.wallH; q.bars.visible = q.sink < 1; } /* a gate opening: its doors and bars sink away */
    /* the sword: held low at the side, or sweeping across the swing's arc toward where the player aimed */
    const p = Wd.player, m = p.mesh, wp = p.gear && p.gear.weapon; if (m) { this.wear(m, p.gear);
      if ((wp ? wp.key : null) !== (m.userData.bladeKey || null)) { if (m.userData.blade) m.remove(m.userData.blade); m.userData.blade = null; m.userData.bladeKey = null; if (wp) this.blade(m, wp); }
      const bl = m.userData.blade; if (bl && wp) { if (p.swingT > 0) { const k = 1 - p.swingT / (p.swingDur || wp.swing_time), half = p.swingHalf;
          m.rotation.y = -p.swingFace; bl.rotation.set(0, half - k * half * 2, 0); m.userData.parts.armR.rotation.z = -1.4; } else bl.rotation.set(0, 0.2, bl.userData.rest); } }
    for (const it of Wd.items) if (it.mesh) { it.mesh.position.set(it.obj.x, it.obj.z + 6 + Math.sin(it.obj.spin) * 2, it.obj.y); it.mesh.rotation.y = it.obj.spin; }
    for (const sh of Wd.shots) if (sh.mesh) { const rolls = sh.key === 'boulder'; sh.mesh.position.set(sh.obj.x, rolls ? sh.obj.radius : 22, sh.obj.y); sh.mesh.rotation.y = -sh.obj.dir; if (rolls) sh.mesh.rotation.z = -sh.obj.age * sh.obj.speed / sh.obj.radius; if (sh.key === 'bone') sh.mesh.rotation.y = -sh.obj.dir + sh.obj.age * 16;
      if (sh.key === 'ice-block') { sh.mesh.position.y = 26 + Math.sin(Math.min(1, sh.obj.age / sh.obj.life) * Math.PI) * (sh.obj.arc || 0); sh.mesh.rotation.z = -sh.obj.age * 7; } } /* a block of ice arcs up and down as it tumbles */ /* a boulder rolls along the floor */
    /* the hurt player blinks while safe from another hurt */
    if (m) m.visible = !(p.safeT > 0) || Math.sin(Game.time * CFG.FOE.hurtBlink * 2) > 0;
    /* the foes: a slime squashes and stretches through its hop, a wolf drops low in its crouch (its warning), a hit one swells for a moment */
    for (const f of Wd.foes) { const o = f.obj, g = f.mesh; if (!g) continue; const B = g.userData.body, fl = o.flashT > 0 ? 1 + o.flashT / CFG.FOE.flash * 0.25 : 1;
      g.position.set(o.x, o.z || 0, o.y); g.rotation.y = -o.face;
      if (f.key === 'bat') { const W = g.userData.wings, fl2 = Math.sin(Game.time * 22 + o.spin * 5) * 0.8; W.wingL.rotation.x = fl2; W.wingR.rotation.x = -fl2; B.scale.setScalar(fl); continue; } /* wings beating */
      if (f.key === 'crab') { const C = g.userData.claws, up = o.crouchT > 0 ? 1.1 : o.lungeT > 0 ? 0.15 : 0.15 + Math.sin(Game.time * 5 + o.spin * 3) * 0.12; C.clawL.rotation.z = up; C.clawR.rotation.z = up; /* claws raised high: about to pinch */
        B.rotation.x = o.moving ? Math.sin(o.walk * 5) * 0.1 : 0; B.scale.set(fl, (o.crouchT > 0 ? 1.15 : 1) * fl, fl); continue; }
      if (f.key === 'crystal-shard') { B.rotation.y = Game.time * 6; B.scale.setScalar(fl); continue; } /* spinning as it circles */
      if (f.key === 'scorpion') { const k = o.slamT > 0 ? 1 - o.slamT / o.slamWarn : o.slamAfter > 0 ? 1 : 0; g.userData.tail.rotation.z = -1.1 * k; /* the tail rears up and over its back: about to sting */
        B.rotation.x = o.moving ? Math.sin(o.walk * 6) * 0.08 : 0; B.scale.setScalar(fl); continue; }
      if (f.key === 'dust-wraith') { const wind = o.slamT > 0 ? 1 - o.slamT / o.slamWarn : 0; g.userData.swirl.rotation.y += 0.08 + wind * 0.6; /* the funnel spins, faster and wider as it winds up its gust */
        B.scale.set(fl * (1 + wind * 0.35), fl, fl * (1 + wind * 0.35)); continue; }
      if (f.key === 'ghost') { const k = o.fade === undefined ? o.faint : o.fade; for (const mt of g.userData.mats) mt.opacity = 0.06 + 0.84 * k; /* faint, then solid as it fades in */
        B.rotation.z = Math.sin(Game.time * 3 + o.spin * 2) * 0.1; B.scale.setScalar(fl * (o.fadeT > 0 ? 1 + 0.12 * Math.sin(Game.time * 30) : 1)); continue; } /* it sways; it shivers while fading in */
      if (f.key === 'bog-frog') { const sw = o.aimT > 0 ? 1 - o.aimT / o.aimWarn : 0, tg = g.userData.tongue; g.userData.sac.scale.setScalar(0.4 + sw * 0.9 + (sw ? Math.sin(Game.time * 25) * 0.08 : 0)); /* its throat swells while it aims */
        B.scale.set(fl * (1 + sw * 0.12), fl * (o.aimT > 0 ? 0.82 : o.z > 0 ? 1.15 : 1), fl * (1 + sw * 0.12)); /* it squats low to lash, stretches as it hops */
        tg.visible = o.lashT > 0; if (o.lashT > 0) { const L = (o.lashLen || 100) * Math.min(1, o.lashT / CFG.FOE.lash * 2); g.userData.tongueBox.scale.x = L; g.userData.tongueBox.position.x = L / 2; tg.rotation.y = 0; } continue; } /* the tongue out along its line, then back in */
      if (f.key === 'will-o-wisp') { const k = o.fade === undefined ? o.faint : o.fade, M = g.userData.mats, fk = Math.sin(Game.time * 18 + o.spin * 4) * 0.06;
        M[0].opacity = 0.35 + 0.6 * k; M[0].emissiveIntensity = 0.4 + 1.6 * k; M[1].opacity = 0.06 + 0.32 * k; g.userData.halo.scale.setScalar(0.55 + 0.9 * k); /* dim, then brighter and wider as it glows up */
        B.scale.set(fl * (1 + fk), fl * (1 + k * 0.35 + fk * 2), fl * (1 + fk)); B.rotation.y = Game.time * 2; continue; } /* its flame flickers */
      if (f.key === 'skeleton' || f.key === 'north-archer' || f.key === 'goblin') { const P = g.userData.parts, s = o.moving ? Math.sin(o.walk * 1.6) * 0.7 : 0, up = o.aimT > 0 ? Math.min(1, (1 - o.aimT / o.aimWarn) * 3) : 0; /* the bow raised and drawn: about to loose */
        P.legL.rotation.z = s; P.legR.rotation.z = -s; P.armL.rotation.z = up ? up * 1.55 : -s * 0.8; P.armR.rotation.z = up ? up * 1.35 : s * 0.8; B.scale.setScalar(fl); continue; }
      if (f.key === 'slime') { const sq = o.z > 0 ? 1.2 : 1 - Math.abs(Math.sin(Game.time * 6 + o.spin)) * 0.08; B.scale.set(fl / Math.sqrt(sq), sq * fl, fl / Math.sqrt(sq)); }
      else { const P = g.userData.parts, s = o.moving ? Math.sin(o.walk * 1.6) * 0.7 : 0; if (P) { P.legL.rotation.z = s; P.legR.rotation.z = -s; P.armL.rotation.z = -s * 0.8; P.armR.rotation.z = s * 0.8; }
        /* the ogre's slam: the club rises over its head while the ring shows, then is down in front of it for a moment */
        if (P && (f.key === 'ogre' || f.key === 'golem' || f.key === 'skeleton-king' || f.key === 'frost-troll' || f.key === 'warlord') && (o.slamT > 0 || o.slamAfter > 0)) { const k = o.slamT > 0 ? 1 - o.slamT / o.slamWarn : 0; P.armR.rotation.z = o.slamT > 0 ? 3 * k : 1.5; P.armL.rotation.z = P.armR.rotation.z * 0.6; }
        if (g.userData.held) { const up = o.aimT > 0; g.userData.held.visible = up; if (up) { const k = Math.min(1, (1 - o.aimT / o.aimWarn) * 3); P.armR.rotation.z = 3 * k; P.armL.rotation.z = 3 * k; } } /* the Frost Troll heaving his block of ice, or the Skeleton King a bone, up over his head: about to throw */
        const sh = g.userData.shield; if (sh) { const k = g.userData.shieldUp += ((o.crouchT > 0 || o.lungeT > 0 ? 1 : 0) - g.userData.shieldUp) * 0.3, s = o.size || 1; /* a shield raised before a bash: from the left side up before the face (the warning), down after */
          sh.position.set((2 + 12 * k) * s, (26 + 8 * k) * s, (-15 + 13 * k) * s); sh.rotation.y = -Math.PI / 2 * k; if (P && k > 0.05) P.armL.rotation.z = 1.4 * k; B.scale.setScalar(fl); continue; }
        const low = o.crouchT > 0 ? 0.62 : 1; B.scale.set(fl * (o.crouchT > 0 ? 1.1 : 1), low * fl, fl); B.rotation.z = o.crouchT > 0 ? -0.12 : o.lungeT > 0 ? 0.1 : 0; } }
    /* the cave: open chests' lids up, lit runes glowing, the boss door sinking once open; and in the cave the dark beyond its walls */
    for (const o of Wd.chests) if (o.lidMesh) { o.lid = o.open ? Math.min(1, o.lid + 0.08) : 0; o.lidMesh.rotation.x = -o.lid * 1.9; }
    /* the Desert's buried chest: it rises out of the clay a spadeful at a time (a corner of its lid shows at first), the mound shrinking, and its lid flies up once dug out */
    for (const a of Wd.areas || []) { const o = a.dig; if (!o || !o.mesh) continue; const r = o.radius || 18, k = o.open ? 1 : Math.min(1, (o.depth || 0) / Math.max(1, o.spadefuls || 1)), up = 0.5 + 0.5 * k, s = -CFG.LAKEBED.sink;
      o.mesh.position.y += ((s - r * 1.1 * (1 - up) - r * 0.25 * (1 - up)) - o.mesh.position.y) * 0.15; o.moundMesh.scale.set(1, Math.max(0.05, 1 - k), 1); o.moundMesh.visible = k < 1; o.mesh.rotation.z = 0.28 * (1 - k); /* it lies tilted in the ground, one corner poking out, and settles level once dug out */
      o.lid = o.open ? Math.min(1, o.lid + 0.08) : 0; o.lidMesh.rotation.x = -o.lid * 1.9; }
    for (const o of Wd.runes) if (o.glyphMesh) o.glyphMesh.material = o.lit ? this.glowMat(o.glyphCol, 0.8) : this.mat(o.glyphCol);
    const d = Wd.door; if (d && d.mesh) { if (d.open) d.sink = Math.min(1, d.sink + 0.02); d.mesh.position.y = -d.sink * 124; d.mesh.visible = d.sink < 1; }
    /* the cave's dark beyond its walls; the Graveyard's dusk and the Marsh's green haze: a greyer (greener) sky, the mist drawn nearer and the light dimmer (after Fishmonger's dusk, which greys its sky and fog) */
    const ar = Wd.area && Wd.area(), dark = Wd.inCave() || !!(ar && ar.dark), /* the catacomb is dark beyond its walls too */ S = CFG.STAGE, G = ar && ar.kind === 'graveyard' ? CFG.GRAVEYARD : ar && ar.kind === 'marsh' ? CFG.MARSH : ar && ar.kind === 'pass' ? CFG.PASS : null; /* the Graveyard's dusk, the Marsh's green haze, the Pass's white haze */
    const sky = dark && ar && ar.sky; /* an area's own dark (the throne hall's, js/palace.js) */
    if (dark !== this.dark || G !== this.misty || sky !== this.sky) { this.dark = dark; this.misty = G; this.sky = sky; const col = dark ? (sky || (ar && ar.dark ? CFG.PAL.cataSky : CFG.PAL.caveSky)) : G ? G.sky : S.sky; this.scene.background.set(col); this.scene.fog.color.set(col); if (this.outer) this.outer.visible = !dark;
      this.scene.fog.near = G ? G.fogNear : S.fogNear; this.scene.fog.far = G ? G.fogFar : S.fogFar; this.hemi.intensity = G ? G.light : this.hemiBase; }
    if (G) this.mistStep(Game.time, ar); this.snowStep(Game.time, !!ar && ar.kind === 'pass'); /* the Pass's falling snow */
    for (const a of Wd.areas || []) if (a.shrine && a.shrine.bladeMesh) a.shrine.bladeMesh.visible = !a.shrine.open; /* the Marsh's shrine: its blade gone from the altar once taken */
    for (const t of Wd.shaken) this.shakeTree(t);
    if (this.wave && Wd.area && Wd.area() === this.wave.a) this.waves(Game.time); /* the Seaside's waves, while the player is there */
    for (const b of Wd.bushes) if (b.mesh) { const w = b.wob > 0 ? Math.sin(b.wob * 40) * b.wob * 0.6 : 0; b.mesh.rotation.z = w * 0.4; b.mesh.rotation.x = w * 0.3; b.mesh.scale.y = 1 + Math.abs(w) * 0.3; } },
  /* draws the scene from the fixed isometric camera, looking at focus */
  render(t) { if (!this.ok) return null; const dt = Math.min(0.05, Math.max(0, t - (this.lastT || t))); this.lastT = t; if (this.bits && this.bits.length) this.stepBits(dt); if (this.canvas.width !== Game.W || this.canvas.height !== CFG.H) this.resize(Game.W, CFG.H);
    const C = CFG.STAGE.cam, p = C.pitch * Math.PI / 180, y = C.yaw * Math.PI / 180, f = this.at(this.focus.x, this.focus.y);
    this.cam.position.set(f.x + Math.sin(y) * Math.cos(p) * C.dist, f.y + Math.sin(p) * C.dist, f.z + Math.cos(y) * Math.cos(p) * C.dist); this.cam.lookAt(f); this.cam.updateMatrixWorld();
    this.R.render(this.scene, this.cam); return this.canvas; },
};
