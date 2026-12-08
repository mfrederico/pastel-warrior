// Fog of war: which parts of the forest, the cave and each area (the Seaside) the player has seen. Each is a grid of cells (CFG.FOG.cell world units),
// 1 where seen; the cells within CFG.FOG.reveal of the player clear as they walk, and the town clearing is known from the start.
// The grids go into the saved run as short strings (one bit a cell), so entering town and Continue keep them; a new run starts
// fogged. Rules only: the minimap (js/minimap.js) draws the fog from these grids.
Object.assign(World, {
  fog: null, // { forest, cave, and one per area by its key (seaside) }: each { x0, y0, w, h, cells: Uint8Array, rev } (rev counts the reveals, so the minimap knows to redraw)

  /* a run's grids: the forest's over the whole map, the cave's over its chambers, each area's over its walkable ground; a continued run gets back what it had seen */
  genFog(keep) { const W = CFG.WORLD, F = CFG.FOG, h = W.size / 2;
    const forest = this.fogGrid(-h, -h, W.size, W.size); let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const r of this.rooms) { x0 = Math.min(x0, r.x - r.r); y0 = Math.min(y0, r.y - r.r); x1 = Math.max(x1, r.x + r.r); y1 = Math.max(y1, r.y + r.r); }
    const cave = this.fogGrid(x0 - F.cavePad, y0 - F.cavePad, x1 - x0 + F.cavePad * 2, y1 - y0 + F.cavePad * 2);
    this.fog = { forest, cave }; for (const a of this.areas) this.fog[a.key] = this.fogGrid(a.x0, a.y0, a.x1 - a.x0, a.y1 - a.y0); const s = keep && keep.fog;
    if (s) for (const k in this.fog) this.fogLoad(this.fog[k], s[k]);
    this.fogReveal(forest, 0, 0, W.townR + F.townPad); },
  fogGrid(x0, y0, sw, sh) { const c = CFG.FOG.cell, w = Math.ceil(sw / c), h = Math.ceil(sh / c); return { x0, y0, w, h, cells: new Uint8Array(w * h), rev: 0 }; },

  /* each step: the cells round the player clear, in the grid of the area they are in */
  fogStep() { const p = this.player; if (!this.fog || !p) return; this.fogReveal(this.fogAt(p.x, p.y), p.x, p.y, CFG.FOG.reveal); },
  /* the grid of the place (x, y) is in: an area's, the cave's or the forest's */
  fogAt(x, y) { return this.fog[this.placeOf(x, y)] || this.fog.forest; },
  fogReveal(g, x, y, r) { const c = CFG.FOG.cell, i0 = Math.max(0, Math.floor((x - r - g.x0) / c)), i1 = Math.min(g.w - 1, Math.floor((x + r - g.x0) / c));
    const j0 = Math.max(0, Math.floor((y - r - g.y0) / c)), j1 = Math.min(g.h - 1, Math.floor((y + r - g.y0) / c)); let any = false;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * g.w + i; if (g.cells[k]) continue;
      if (Math.hypot(g.x0 + (i + 0.5) * c - x, g.y0 + (j + 0.5) * c - y) < r) { g.cells[k] = 1; any = true; } }
    if (any) g.rev++; },
  /* the Studio's jump to the big map (and ?at=map): the quests of the quest log's jump, and the way out of town to the bridge, along the
     paths and to the cave mouth seen, as if walked */
  toMap() { this.toQuests(); const g = this.fog.forest, r = CFG.FOG.reveal, v = this.cave;
    for (const q of this.paths) { const n = Math.ceil(Math.hypot(q[2] - q[0], q[3] - q[1]) / r) + 1; for (let i = 0; i <= n; i++) this.fogReveal(g, q[0] + (q[2] - q[0]) * i / n, q[1] + (q[3] - q[1]) * i / n, r); }
    const n = Math.ceil(Math.hypot(v.x, v.y) / r) + 1; for (let i = 0; i <= n; i++) this.fogReveal(g, v.x * i / n, v.y * i / n, r); },
  /* has the player seen the point (x, y) of the forest, the cave or an area? */
  seen(x, y) { if (!this.fog) return true; const g = this.fogAt(x, y), c = CFG.FOG.cell, i = Math.floor((x - g.x0) / c), j = Math.floor((y - g.y0) / c);
    return i >= 0 && j >= 0 && i < g.w && j < g.h && !!g.cells[j * g.w + i]; },

  /* a grid as a short string for the save (8 cells a character, base64), and back; a string for a grid of another size is left out */
  fogSave() { if (!this.fog) return null; const pack = g => { const b = new Uint8Array(Math.ceil(g.cells.length / 8)); g.cells.forEach((v, k) => { if (v) b[k >> 3] |= 1 << (k & 7); });
      let s = ''; for (const v of b) s += String.fromCharCode(v); return g.w + 'x' + g.h + ':' + btoa(s); };
    const out = {}; for (const k in this.fog) out[k] = pack(this.fog[k]); return out; }, /* forest, cave and each area's */
  fogLoad(g, s) { if (typeof s !== 'string') return; const at = s.indexOf(':'); if (s.slice(0, at) !== g.w + 'x' + g.h) return;
    let b; try { b = atob(s.slice(at + 1)); } catch (e) { return; } for (let k = 0; k < g.cells.length; k++) if ((b.charCodeAt(k >> 3) >> (k & 7)) & 1) g.cells[k] = 1; g.rev++; },
});
