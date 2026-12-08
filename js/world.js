// The game's things and rules: nothing yet. This game started empty; the builder puts here what the brief describes (the
// player, what they do, what they meet). Pure simulation on a flat plane (x east, y south, in world units; Stage.at turns a
// point into 3D): no drawing here (render.js, stage.js) and no screens (main.js). Height, if the game needs it, is a field.
// World.reset() starts a run; World.update(dt) steps it; World.bot(dt) plays it for soak tests.
const World = {
  t: 0,
  reset() { this.t = 0; },
  update(dt) { this.t += dt; },
  bot(dt) {},
};
