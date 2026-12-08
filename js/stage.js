// The 2.5D stage (three.js, vendored in js/vendor): the game is played on a flat plane (world.js: x east, y south), and drawn
// in 3D from a fixed isometric camera (orthographic, CFG.STAGE.cam: pitch and yaw), as Ninja Mirage and Centipede's overworld
// are. A renderer draws into its own canvas, which Render copies onto the kit's canvas each frame, so the HUD and the screens
// draw on top as in any kit game. It starts empty: a sky, a floor and light. Stage.at(x, y) is a plane point in 3D.
// The builder adds the game's things here (with Models.make for the 3D cast, Poses for their moves: ../../kit/AGENTS.md).
const Stage = {
  ok: false,
  ready(fn) { if (window.THREE) fn(); else window.addEventListener('three-ready', fn, { once: true }); },
  focus: { x: 0, y: 0 }, // the plane point the camera looks at (the game moves it to follow the player)
  /* the renderer, the isometric camera, a sky light and a sun. Without WebGL, ok stays false and Render draws a plain backdrop */
  init() {
    const T = THREE; this.T = T;
    try { this.canvas = document.createElement('canvas'); this.R = new T.WebGLRenderer({ canvas: this.canvas, antialias: true }); }
    catch (e) { console.error('Stage: no WebGL in this browser, so the 3D stage is off:', e); return false; }
    this.R.setPixelRatio(1);
    const sc = this.scene = new T.Scene(); sc.background = new T.Color(CFG.STAGE.sky); sc.fog = new T.Fog(CFG.STAGE.sky, CFG.STAGE.fogNear, CFG.STAGE.fogFar);
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 8000); // sized in resize(): CFG.STAGE.cam.view world units from top to bottom
    sc.add(new T.HemisphereLight('#c9d6ff', '#3a3550', 1.6));
    const sun = new T.DirectionalLight('#ffffff', 1.8); sun.position.set(300, 600, 200); sc.add(sun);
    const floor = new T.Mesh(new T.PlaneGeometry(CFG.STAGE.floor, CFG.STAGE.floor), new T.MeshLambertMaterial({ color: CFG.STAGE.ground })); floor.rotation.x = -Math.PI / 2; sc.add(floor);
    const grid = new T.GridHelper(CFG.STAGE.floor, CFG.STAGE.floor / 50, '#6a6390', '#4a4568'); grid.position.y = 0.5; sc.add(grid);
    this.resize(Game.W, CFG.H); this.ok = true; return true;
  },
  resize(w, h) { if (!this.R) return; this.R.setSize(w, h, false); const v = CFG.STAGE.cam.view / 2, a = w / h;
    Object.assign(this.cam, { left: -v * a, right: v * a, top: v, bottom: -v }); this.cam.updateProjectionMatrix(); },
  /* a point of the plane (world.js x, y) as a 3D position: x east, y south (three's +z), at height h */
  at(x, y, h = 0) { return new this.T.Vector3(x, h, y); },
  /* draws the scene from the fixed isometric camera, looking at focus */
  render(t) { if (!this.ok) return null; if (this.canvas.width !== Game.W || this.canvas.height !== CFG.H) this.resize(Game.W, CFG.H);
    const C = CFG.STAGE.cam, p = C.pitch * Math.PI / 180, y = C.yaw * Math.PI / 180, f = this.at(this.focus.x, this.focus.y);
    this.cam.position.set(f.x + Math.sin(y) * Math.cos(p) * C.dist, f.y + Math.sin(p) * C.dist, f.z + Math.cos(y) * Math.cos(p) * C.dist); this.cam.lookAt(f);
    this.R.render(this.scene, this.cam); return this.canvas; },
};
