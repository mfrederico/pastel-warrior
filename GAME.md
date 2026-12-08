# pastel warrior

**Slug:** `pastel-warrior` · **Template:** empty 2.5D (play on a flat plane, drawn in three.js from a fixed isometric camera: a floor, a sky and light, nothing else yet: build it from the brief) · **Created:** 2026-12-08

## Brief

A 2.5D voxel game, drawn in 3D from a fixed isometric camera over a flat plane, played with WASD or the arrow keys, the mouse to aim and click and a click to move where you point, where you dodge and survive, shoot, fight up close, collect things, explore, solve puzzles and build things.

**How it plays.** WASD to move, the mouse to aim. A roguelike that saves your progress. It must have an inventory, and the inventory is limited. You gather weapons, armour and magic items such as rings, boots and more.

**Art direction.** A pastel world, generated anew each run. It starts in an outdoor forest.

**World and story.** enemies will
  try to fight you for their right, but in the beginning you have to start by begging enough to gather gold to
  buy a sword, to then go run quests for townsfolk, such as killing ogres under the bridge, and looting them and
  bringing back quest items for the townsfolk to gain fame and noteriety.  gathering enough elements to build
  larger swords and finding magic items in caves and boss drops.

## How it plays

_Chosen when the game was summoned: these are costly to change later, so they lead the design._

- **Seen:** In 2.5D: the play is on a flat plane, drawn in 3D from a fixed isometric camera. Screen directions move the player (up is away from the camera).
- **What the player does:** dodge and survive, shoot, fight up close, collect, explore, solve puzzles, build.
- **Played with:** Keyboard (WASD or the arrows), Mouse aim (point and click to act), Click to move (click where to go).

### Controls: actions, not keys

Game code asks for an action (`move`, `fire`…), never for a key or a button. One table maps each action to its
binding on each way to play: `CFG.CONTROLS` in js/config.js for a kit game, the Input Map in project.godot for a Godot game.
Another device later (a gamepad for a console release, a remapping screen) is new bindings in that table, not new code.

| action | keyboard | mouse aim | click to move |
|---|---|---|---|
| `move`: move | WASD / arrows | · | click the ground: walk there |
| `fire`: shoot | Space / J | left click | click a target |
| `aim`: aim | · | point | · |
| `attack`: attack | L | right click | click an enemy |
| `use`: place / use | E | · | click the thing |
| `pause`: pause | Esc / P | · | · |

_A · is an action that way to play does without (it happens by itself, or another action covers it)._

## Design

_The design doc the planner writes: the fantasy (what the player is and does), the core loop, what makes a run end, what
the player collects or builds, the enemies and how each one threatens, the levels or waves, the sounds and music the
game needs (a list of SFX keys and theme names), what sells it (the hook, the screenshot, the price point)._

## Acceptance criteria

_Checkable claims the reviewer tests the build against. One per line, each true or false._

- [ ] `../../studio/bin/lint` reports nothing to fix. (check: lint)
- [ ] The game loads with no console errors and a 60 s soak with `?soak=60&fast=4` reports `ok: true`. (check: soak)
- [ ] Title, play and game over screens exist and are reachable with the keyboard and by touch. (check: read)
- [ ] The score, the best score and the settings survive a reload. (check: read)
- [ ] Every action in "How it plays" works on each way to play listed there, and game code reads actions (the bindings table), never keys directly. (check: read)
- [ ] The camera stays isometric and fixed in angle; screen-up moves the player away from it. (check: shot)

## Tasks

_The build plan: ordered tasks, each small enough for one agent turn, each with its own acceptance line._

## Log

_One line per build or review round: date, what was done, what the soak said._
