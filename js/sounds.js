// The game's own sounds until the producer designs them: SFX.FALLBACK, key -> layers, for every key the game plays. A key
// designed in the SFX editor (js/sfx.js) wins over its entry here; sfx.js is the producer's file and is never touched.
// A layer is { w: wave or 'noise', f0 -> f1 (Hz sweep; for noise the filter), d (s), v (0..1), t (ms delay), lfo, depth, crush }.
// Each sound is a few layers: a body (the tone), a click or noise for the attack, and sometimes a tail, so it lands punchy.
// Keep a sound to 4 layers or fewer: SFX has 16 voices and a fight plays several sounds at once.
Object.assign(SFX.FALLBACK, {
  // ---- the player's blows and shots ----
  swing: [{ w: 'noise', f0: 900, f1: 3200, d: 0.12, v: 0.35 }, { w: 'triangle', f0: 320, f1: 140, d: 0.08, v: 0.2 }], // a whoosh
  shoot: [{ w: 'square', f0: 620, f1: 260, d: 0.05, v: 0.15 }, { w: 'noise', f0: 2400, f1: 900, d: 0.05, v: 0.2 }], // the sling's snap
  bolt: [{ w: 'sawtooth', f0: 900, f1: 1800, d: 0.14, v: 0.16, lfo: 30, depth: 120 }, { w: 'sine', f0: 1500, f1: 2600, d: 0.18, v: 0.2, t: 20 }], // a magic zip
  crit: [{ w: 'square', f0: 180, f1: 60, d: 0.12, v: 0.4, crush: 1 }, { w: 'noise', f0: 3000, f1: 400, d: 0.14, v: 0.45 }, { w: 'triangle', f0: 1400, f1: 2100, d: 0.1, v: 0.25, t: 40 }], // a crunch and a sparkle
  whiff: [{ w: 'noise', f0: 1600, f1: 4000, d: 0.1, v: 0.2 }, { w: 'sine', f0: 700, f1: 1100, d: 0.08, v: 0.12, t: 30 }], // a swing that the bat flits away from
  thud: [{ w: 'sine', f0: 160, f1: 60, d: 0.08, v: 0.35 }, { w: 'noise', f0: 1200, f1: 300, d: 0.05, v: 0.2 }], // a pebble or arrow strikes
  zap: [{ w: 'square', f0: 1200, f1: 300, d: 0.1, v: 0.15 }, { w: 'noise', f0: 5000, f1: 1500, d: 0.08, v: 0.25 }], // a bolt strikes
  // ---- hitting and killing foes ----
  hit: [{ w: 'square', f0: 240, f1: 80, d: 0.08, v: 0.3 }, { w: 'noise', f0: 2200, f1: 500, d: 0.06, v: 0.35 }, { w: 'sine', f0: 110, f1: 50, d: 0.1, v: 0.35 }], // a smack
  kill: [{ w: 'noise', f0: 2000, f1: 120, d: 0.3, v: 0.45 }, { w: 'sine', f0: 140, f1: 35, d: 0.3, v: 0.55 }, { w: 'triangle', f0: 880, f1: 1320, d: 0.12, v: 0.2, t: 120 }], // a pop and a little ding
  splat: [{ w: 'sine', f0: 380, f1: 90, d: 0.16, v: 0.4, lfo: 22, depth: 60 }, { w: 'noise', f0: 900, f1: 200, d: 0.14, v: 0.3 }], // a slime bursts
  squeak: [{ w: 'sine', f0: 1800, f1: 2600, d: 0.06, v: 0.25 }, { w: 'sine', f0: 2400, f1: 1300, d: 0.1, v: 0.22, t: 60 }], // a bat's last squeak
  yelp: [{ w: 'sawtooth', f0: 700, f1: 1100, d: 0.06, v: 0.2 }, { w: 'sawtooth', f0: 1000, f1: 380, d: 0.2, v: 0.22, t: 50 }], // a thornwolf's yelp
  squawk: [{ w: 'square', f0: 520, f1: 760, d: 0.07, v: 0.2, crush: 1 }, { w: 'square', f0: 680, f1: 240, d: 0.18, v: 0.2, t: 70 }], // a goblin's squawk
  shatter: [{ w: 'noise', f0: 6000, f1: 2500, d: 0.2, v: 0.3 }, { w: 'triangle', f0: 2600, f1: 2200, d: 0.12, v: 0.2 }, { w: 'triangle', f0: 3300, f1: 2900, d: 0.1, v: 0.15, t: 50 }], // crystal breaks
  crunch: [{ w: 'noise', f0: 2600, f1: 700, d: 0.12, v: 0.4, crush: 1 }, { w: 'square', f0: 300, f1: 110, d: 0.1, v: 0.2 }, { w: 'triangle', f0: 1300, f1: 1700, d: 0.06, v: 0.15, t: 70 }], // a crab's shell cracks
  // ---- foes' attacks ----
  snip: [{ w: 'square', f0: 1500, f1: 2200, d: 0.03, v: 0.18 }, { w: 'noise', f0: 5000, f1: 3000, d: 0.04, v: 0.25, t: 60 }, { w: 'square', f0: 1700, f1: 2500, d: 0.03, v: 0.16, t: 120 }], // a crab clacks its claws: snip-snip
  lunge: [{ w: 'sawtooth', f0: 140, f1: 260, d: 0.18, v: 0.25, lfo: 40, depth: 30 }, { w: 'noise', f0: 700, f1: 2000, d: 0.15, v: 0.25 }], // a snarl and a leap
  arrow: [{ w: 'noise', f0: 3000, f1: 5000, d: 0.12, v: 0.2 }, { w: 'triangle', f0: 900, f1: 600, d: 0.04, v: 0.15 }], // a twang and a hiss
  slam: [{ w: 'sine', f0: 90, f1: 28, d: 0.5, v: 0.7 }, { w: 'noise', f0: 600, f1: 80, d: 0.4, v: 0.5 }, { w: 'square', f0: 70, f1: 40, d: 0.2, v: 0.3, crush: 1 }], // the ground shakes
  crash: [{ w: 'noise', f0: 900, f1: 100, d: 0.3, v: 0.5 }, { w: 'sine', f0: 120, f1: 40, d: 0.25, v: 0.5 }], // a boulder breaks
  boss: [{ w: 'sawtooth', f0: 110, f1: 55, d: 0.7, v: 0.35, lfo: 6, depth: 8 }, { w: 'square', f0: 165, f1: 82, d: 0.7, v: 0.2, t: 60 }, { w: 'noise', f0: 400, f1: 60, d: 0.6, v: 0.35 }], // a roar
  travel: [{ w: 'noise', f0: 500, f1: 1800, d: 0.5, v: 0.25 }, { w: 'sine', f0: 330, f1: 495, d: 0.3, v: 0.2, t: 120 }, { w: 'sine', f0: 495, f1: 660, d: 0.3, v: 0.18, t: 300 }], // a gust of air and a rising two-note: off to another place
  // ---- the player ----
  hurt: [{ w: 'square', f0: 440, f1: 120, d: 0.22, v: 0.35, crush: 1 }, { w: 'noise', f0: 1800, f1: 300, d: 0.1, v: 0.3 }], // ouch
  die: [{ w: 'sawtooth', f0: 330, f1: 40, d: 1.2, v: 0.45 }, { w: 'triangle', f0: 494, f1: 60, d: 1.2, v: 0.3, t: 150 }, { w: 'noise', f0: 500, f1: 60, d: 0.8, v: 0.25 }], // a long fall
  eat: [{ w: 'noise', f0: 1400, f1: 700, d: 0.06, v: 0.3 }, { w: 'noise', f0: 1200, f1: 600, d: 0.06, v: 0.3, t: 110 }, { w: 'sine', f0: 520, f1: 780, d: 0.18, v: 0.25, t: 200 }], // munch, munch, mm
  well: [{ w: 'sine', f0: 900, f1: 450, d: 0.12, v: 0.3 }, { w: 'sine', f0: 1100, f1: 550, d: 0.12, v: 0.25, t: 90 }, { w: 'triangle', f0: 523, f1: 1047, d: 0.4, v: 0.25, t: 180 }], // splashes, then a rising glow
  mend: [{ w: 'sine', f0: 660, f1: 990, d: 0.2, v: 0.15 }, { w: 'sine', f0: 990, f1: 1320, d: 0.2, v: 0.1, t: 80 }], // the ring heals a little: soft, it comes often
  levelup: [{ w: 'square', f0: 523, f1: 523, d: 0.1, v: 0.2 }, { w: 'square', f0: 659, f1: 659, d: 0.1, v: 0.2, t: 100 }, { w: 'square', f0: 784, f1: 784, d: 0.1, v: 0.2, t: 200 }, { w: 'triangle', f0: 1047, f1: 1568, d: 0.45, v: 0.35, t: 300 }], // an arpeggio up
  train: [{ w: 'triangle', f0: 392, f1: 784, d: 0.15, v: 0.3 }, { w: 'noise', f0: 2000, f1: 600, d: 0.06, v: 0.2 }, { w: 'sine', f0: 784, f1: 784, d: 0.2, v: 0.2, t: 120 }], // a point spent: a grunt of effort and a ding
  full: [{ w: 'square', f0: 220, f1: 200, d: 0.09, v: 0.2 }, { w: 'square', f0: 180, f1: 160, d: 0.14, v: 0.2, t: 110 }], // uh-uh: no room
  shoo: [{ w: 'sawtooth', f0: 300, f1: 180, d: 0.12, v: 0.18 }, { w: 'noise', f0: 900, f1: 500, d: 0.15, v: 0.15, t: 40 }], // a no
  // ---- coins, items, the bag ----
  coin: [{ w: 'square', f0: 988, f1: 988, d: 0.06, v: 0.15 }, { w: 'square', f0: 1319, f1: 1319, d: 0.16, v: 0.18, t: 60 }], // ka-ching
  beg: [{ w: 'square', f0: 988, f1: 988, d: 0.05, v: 0.12 }, { w: 'square', f0: 1319, f1: 1319, d: 0.12, v: 0.14, t: 50 }, { w: 'triangle', f0: 660, f1: 880, d: 0.15, v: 0.2, t: 120 }], // a coin and a thank you
  pickup: [{ w: 'triangle', f0: 520, f1: 1040, d: 0.12, v: 0.35 }, { w: 'triangle', f0: 780, f1: 1560, d: 0.12, v: 0.3, t: 70 }, { w: 'noise', f0: 3000, f1: 1500, d: 0.04, v: 0.15 }], // a bright bloop
  drop: [{ w: 'triangle', f0: 600, f1: 220, d: 0.1, v: 0.3 }, { w: 'sine', f0: 140, f1: 70, d: 0.08, v: 0.3, t: 60 }], // put down on the ground
  equip: [{ w: 'noise', f0: 4000, f1: 2000, d: 0.06, v: 0.25 }, { w: 'triangle', f0: 1200, f1: 900, d: 0.08, v: 0.25 }, { w: 'triangle', f0: 1600, f1: 1600, d: 0.1, v: 0.18, t: 70 }], // a clink of gear
  buy: [{ w: 'square', f0: 784, f1: 784, d: 0.06, v: 0.15 }, { w: 'square', f0: 1047, f1: 1047, d: 0.06, v: 0.15, t: 60 }, { w: 'square', f0: 1568, f1: 1568, d: 0.14, v: 0.15, t: 120 }], // a till
  forge: [{ w: 'square', f0: 1800, f1: 1600, d: 0.08, v: 0.25, crush: 1 }, { w: 'square', f0: 1800, f1: 1600, d: 0.08, v: 0.25, crush: 1, t: 160 }, { w: 'noise', f0: 3000, f1: 300, d: 0.4, v: 0.3, t: 320 }, { w: 'triangle', f0: 1047, f1: 1047, d: 0.5, v: 0.2, t: 320 }], // clang, clang, hiss
  dig: [{ w: 'noise', f0: 1400, f1: 300, d: 0.14, v: 0.4 }, { w: 'sine', f0: 140, f1: 70, d: 0.1, v: 0.3 }, { w: 'noise', f0: 3000, f1: 1200, d: 0.08, v: 0.2, t: 90 }], // a spade bites into dry clay, sand sprays
  chest: [{ w: 'sawtooth', f0: 120, f1: 220, d: 0.2, v: 0.2 }, { w: 'triangle', f0: 784, f1: 1568, d: 0.3, v: 0.25, t: 180 }, { w: 'triangle', f0: 1047, f1: 2093, d: 0.3, v: 0.2, t: 260 }], // a creak and a glitter
  // ---- people, quests, fame ----
  talk: [{ w: 'triangle', f0: 340, f1: 420, d: 0.06, v: 0.22 }, { w: 'triangle', f0: 400, f1: 320, d: 0.08, v: 0.2, t: 70 }], // a murmur
  quest: [{ w: 'triangle', f0: 587, f1: 587, d: 0.12, v: 0.25 }, { w: 'triangle', f0: 880, f1: 880, d: 0.25, v: 0.25, t: 120 }], // a quest is taken
  fame: [{ w: 'square', f0: 523, f1: 523, d: 0.1, v: 0.18 }, { w: 'square', f0: 784, f1: 784, d: 0.1, v: 0.18, t: 110 }, { w: 'square', f0: 1047, f1: 1047, d: 0.3, v: 0.2, t: 220 }, { w: 'noise', f0: 6000, f1: 3000, d: 0.3, v: 0.1, t: 220 }], // a fanfare
  win: [{ w: 'square', f0: 523, f1: 523, d: 0.15, v: 0.2 }, { w: 'square', f0: 659, f1: 659, d: 0.15, v: 0.2, t: 150 }, { w: 'square', f0: 784, f1: 784, d: 0.15, v: 0.2, t: 300 }, { w: 'triangle', f0: 1047, f1: 1047, d: 0.8, v: 0.35, t: 450 }], // the hero's tune
  // ---- the world ----
  rustle: [{ w: 'noise', f0: 2500, f1: 1200, d: 0.18, v: 0.22, lfo: 18, depth: 600 }, { w: 'noise', f0: 1800, f1: 900, d: 0.12, v: 0.15, t: 80 }], // leaves
  thrust: [{ w: 'noise', f0: 1200, f1: 3800, d: 0.1, v: 0.35 }, { w: 'square', f0: 260, f1: 90, d: 0.09, v: 0.22, t: 40 }, { w: 'triangle', f0: 1900, f1: 1500, d: 0.08, v: 0.12, t: 60 }], // a spear guard's jab: a whoosh, a thud and a glint
  halt: [{ w: 'square', f0: 220, f1: 200, d: 0.16, v: 0.22 }, { w: 'square', f0: 180, f1: 150, d: 0.2, v: 0.22, t: 160 }, { w: 'noise', f0: 600, f1: 300, d: 0.06, v: 0.15 }], // a guard's two-note "Halt!"
  clank: [{ w: 'noise', f0: 2600, f1: 800, d: 0.12, v: 0.35 }, { w: 'square', f0: 140, f1: 110, d: 0.18, v: 0.25, crush: 1 }, { w: 'triangle', f0: 880, f1: 830, d: 0.25, v: 0.12, t: 30 }], // a shut gate's bars rattling
  growl: [{ w: 'sawtooth', f0: 95, f1: 70, d: 0.45, v: 0.35, lfo: 9, depth: 10 }, { w: 'noise', f0: 500, f1: 200, d: 0.4, v: 0.3 }], // the ogre warns you off its bridge
  unseal: [{ w: 'sawtooth', f0: 80, f1: 150, d: 0.5, v: 0.22, lfo: 10, depth: 18 }, { w: 'sine', f0: 70, f1: 35, d: 0.25, v: 0.45, t: 450 }, { w: 'triangle', f0: 523, f1: 1047, d: 0.4, v: 0.25, t: 550 }], // the bridge's way creaks open, then a bright note
  tail: [{ w: 'noise', f0: 3000, f1: 5000, d: 0.25, v: 0.18, lfo: 40, depth: 800 }, { w: 'triangle', f0: 300, f1: 520, d: 0.3, v: 0.15 }], // a scorpion's tail rearing: a dry rattle rising
  sting: [{ w: 'square', f0: 1400, f1: 400, d: 0.06, v: 0.2 }, { w: 'noise', f0: 4200, f1: 1200, d: 0.08, v: 0.3 }, { w: 'sine', f0: 220, f1: 90, d: 0.12, v: 0.3, t: 20 }], // the sting snaps down
  poison: [{ w: 'sine', f0: 300, f1: 180, d: 0.18, v: 0.25, lfo: 18, depth: 40 }, { w: 'noise', f0: 600, f1: 300, d: 0.1, v: 0.12 }], // a sickly gulp: poison bites
  whirl: [{ w: 'noise', f0: 400, f1: 2400, d: 0.9, v: 0.25, lfo: 6, depth: 600 }, { w: 'sine', f0: 140, f1: 320, d: 0.9, v: 0.12 }], // a dust wraith spinning up
  gust: [{ w: 'noise', f0: 3000, f1: 300, d: 0.45, v: 0.4 }, { w: 'sine', f0: 180, f1: 60, d: 0.25, v: 0.3 }], // its gust bursting (and its end, a hiss of sand)
  drink: [{ w: 'sine', f0: 500, f1: 900, d: 0.08, v: 0.2 }, { w: 'sine', f0: 700, f1: 1200, d: 0.08, v: 0.18, t: 90 }], // a sip of water
  gate: [{ w: 'noise', f0: 600, f1: 200, d: 0.7, v: 0.25, lfo: 14, depth: 300 }, { w: 'square', f0: 90, f1: 60, d: 0.6, v: 0.2, crush: 1 }, { w: 'sine', f0: 55, f1: 30, d: 0.3, v: 0.5, t: 650 }], // a City gate's chains grinding as its bars sink, then a thud
  chart: [{ w: 'triangle', f0: 660, f1: 660, d: 0.12, v: 0.25 }, { w: 'triangle', f0: 880, f1: 880, d: 0.12, v: 0.25, t: 110 }, { w: 'sine', f0: 1320, f1: 1320, d: 0.3, v: 0.2, t: 220 }], // three rising notes: a far end charted
  // ---- the Graveyard's foes ----
  moan: [{ w: 'sine', f0: 220, f1: 330, d: 0.8, v: 0.22, lfo: 5, depth: 25 }, { w: 'sine', f0: 330, f1: 247, d: 0.6, v: 0.14, t: 250, lfo: 4, depth: 20 }, { w: 'noise', f0: 500, f1: 900, d: 0.8, v: 0.06 }], // a ghost fading in: a low, wavering oo-oo
  chill: [{ w: 'noise', f0: 5000, f1: 1800, d: 0.3, v: 0.25 }, { w: 'sine', f0: 1600, f1: 700, d: 0.3, v: 0.18 }], // a ghost's touch: an icy hiss
  wail: [{ w: 'sine', f0: 660, f1: 1500, d: 0.6, v: 0.2, lfo: 7, depth: 40 }, { w: 'noise', f0: 2000, f1: 4000, d: 0.5, v: 0.1 }], // a ghost laid to rest: a wail rising away
  snarl: [{ w: 'sawtooth', f0: 140, f1: 110, d: 0.4, v: 0.28, lfo: 22, depth: 18 }, { w: 'noise', f0: 900, f1: 400, d: 0.35, v: 0.22 }], // a ghoul crouching to leap
  rake: [{ w: 'noise', f0: 4000, f1: 1500, d: 0.07, v: 0.35 }, { w: 'noise', f0: 3600, f1: 1200, d: 0.07, v: 0.3, t: 70 }, { w: 'sine', f0: 200, f1: 90, d: 0.12, v: 0.3 }], // its claws: two quick scratches
  groan: [{ w: 'sawtooth', f0: 120, f1: 60, d: 0.55, v: 0.28, lfo: 6, depth: 10 }, { w: 'noise', f0: 600, f1: 150, d: 0.4, v: 0.2 }], // a ghoul falling
  creak: [{ w: 'sawtooth', f0: 300, f1: 420, d: 0.45, v: 0.14, lfo: 30, depth: 40 }, { w: 'noise', f0: 1800, f1: 2400, d: 0.3, v: 0.08 }], // a skeleton's bow drawn: the wood creaks
  rattle: [{ w: 'noise', f0: 3500, f1: 1500, d: 0.05, v: 0.3 }, { w: 'square', f0: 900, f1: 700, d: 0.04, v: 0.15, t: 60 }, { w: 'noise', f0: 3000, f1: 1200, d: 0.05, v: 0.28, t: 120 }, { w: 'square', f0: 700, f1: 500, d: 0.05, v: 0.15, t: 190 }], // a skeleton falling apart: bones clattering
  // ---- the Sunken Marsh ----
  croak: [{ w: 'square', f0: 140, f1: 90, d: 0.18, v: 0.22, lfo: 30, depth: 25 }, { w: 'square', f0: 150, f1: 100, d: 0.16, v: 0.2, t: 200, lfo: 30, depth: 25 }], // a bog frog squatting to lash: a two-part croak
  lash: [{ w: 'noise', f0: 900, f1: 2600, d: 0.12, v: 0.22 }, { w: 'sine', f0: 300, f1: 900, d: 0.12, v: 0.16 }, { w: 'noise', f0: 1200, f1: 500, d: 0.1, v: 0.14, t: 130 }], // its tongue whipping out and back
  hum: [{ w: 'sine', f0: 300, f1: 900, d: 0.9, v: 0.16, lfo: 7, depth: 20 }, { w: 'triangle', f0: 600, f1: 1800, d: 0.9, v: 0.08 }], // a will-o'-wisp glowing up: a rising hum
  sizzle: [{ w: 'noise', f0: 4000, f1: 2000, d: 0.3, v: 0.22 }, { w: 'sine', f0: 1200, f1: 700, d: 0.2, v: 0.1 }], // a wisp's burn
  pop: [{ w: 'sine', f0: 900, f1: 200, d: 0.1, v: 0.25 }, { w: 'noise', f0: 3000, f1: 1500, d: 0.08, v: 0.12 }], // a wisp put out
  shing: [{ w: 'triangle', f0: 1400, f1: 2200, d: 0.5, v: 0.2 }, { w: 'sine', f0: 2800, f1: 2700, d: 0.8, v: 0.1, t: 60 }, { w: 'noise', f0: 5000, f1: 3000, d: 0.15, v: 0.1 }], // a sword drawn from the stone: a ringing shing
  // ---- the Frostpine Pass ----
  heave: [{ w: 'sawtooth', f0: 90, f1: 140, d: 0.5, v: 0.26, lfo: 9, depth: 10 }, { w: 'noise', f0: 2500, f1: 4500, d: 0.4, v: 0.1, t: 150 }], // the Frost Troll heaving a block of ice up: a straining grunt, the ice creaking
  crack: [{ w: 'noise', f0: 7000, f1: 1500, d: 0.18, v: 0.35 }, { w: 'square', f0: 120, f1: 50, d: 0.35, v: 0.3 }, { w: 'triangle', f0: 2400, f1: 1800, d: 0.3, v: 0.12, t: 60 }], // his club slamming the ice: a sharp crack and a thud
  roar: [{ w: 'sawtooth', f0: 95, f1: 70, d: 0.9, v: 0.35, lfo: 7, depth: 14 }, { w: 'square', f0: 140, f1: 100, d: 0.8, v: 0.18, t: 80 }, { w: 'noise', f0: 600, f1: 200, d: 0.8, v: 0.25 }], // his roar calling the wolves
  // ---- the Army of the North ----
  shield: [{ w: 'square', f0: 260, f1: 180, d: 0.08, v: 0.22 }, { w: 'noise', f0: 2600, f1: 900, d: 0.12, v: 0.2 }, { w: 'triangle', f0: 520, f1: 500, d: 0.3, v: 0.12, t: 40 }], // a shield swung up: a thud and a ring of steel
  block: [{ w: 'square', f0: 1800, f1: 1500, d: 0.05, v: 0.2 }, { w: 'triangle', f0: 2400, f1: 2300, d: 0.35, v: 0.16, t: 10 }, { w: 'noise', f0: 4000, f1: 2000, d: 0.06, v: 0.2 }], // a blow glancing off a shield: a clang
  horn: [{ w: 'sawtooth', f0: 147, f1: 147, d: 0.9, v: 0.22, lfo: 5, depth: 3 }, { w: 'sawtooth', f0: 220, f1: 220, d: 0.7, v: 0.14, t: 200 }, { w: 'sine', f0: 110, f1: 105, d: 1.0, v: 0.2 }], // a war horn from the camp
  cheer: [{ w: 'noise', f0: 900, f1: 1500, d: 0.7, v: 0.18, lfo: 9, depth: 300 }, { w: 'triangle', f0: 523, f1: 523, d: 0.15, v: 0.16, t: 150 }, { w: 'triangle', f0: 784, f1: 784, d: 0.3, v: 0.18, t: 300 }], // a cheer from the walls
  clatter: [{ w: 'noise', f0: 3000, f1: 800, d: 0.2, v: 0.25 }, { w: 'square', f0: 400, f1: 200, d: 0.06, v: 0.15, t: 60 }, { w: 'square', f0: 300, f1: 150, d: 0.06, v: 0.12, t: 160 }], // a soldier's shield clattering down
  // ---- the catacomb and the Skeleton King ----
  summon: [{ w: 'sawtooth', f0: 90, f1: 60, d: 0.9, v: 0.3, lfo: 5, depth: 12 }, { w: 'sine', f0: 180, f1: 360, d: 0.8, v: 0.18, t: 200, lfo: 9, depth: 30 }, { w: 'noise', f0: 3000, f1: 1200, d: 0.5, v: 0.15, t: 400 }], // the King calling his dead: a deep rising chant, then bones clattering up
  whirl: [{ w: 'noise', f0: 1400, f1: 2600, d: 0.25, v: 0.18, lfo: 24, depth: 300 }, { w: 'sine', f0: 500, f1: 700, d: 0.2, v: 0.1 }], // a bone thrown, spinning through the air
  clack: [{ w: 'square', f0: 1200, f1: 800, d: 0.04, v: 0.22 }, { w: 'noise', f0: 3000, f1: 1500, d: 0.08, v: 0.25, t: 30 }], // a bone striking: a hard clack
  drain: [{ w: 'sine', f0: 900, f1: 400, d: 0.35, v: 0.16, lfo: 12, depth: 30 }, { w: 'sine', f0: 450, f1: 600, d: 0.3, v: 0.12, t: 150 }], // the Ring of the Dead King drinking a slain foe's life
  door: [{ w: 'sawtooth', f0: 90, f1: 140, d: 0.35, v: 0.2, lfo: 12, depth: 15 }, { w: 'sine', f0: 80, f1: 40, d: 0.2, v: 0.4, t: 300 }], // a creak and a thump
  rune: [{ w: 'sine', f0: 880, f1: 880, d: 0.35, v: 0.25, lfo: 7, depth: 12 }, { w: 'sine', f0: 1320, f1: 1320, d: 0.35, v: 0.18, t: 90 }], // a stone hums
  // ---- fishing off the pier ----
  cast: [{ w: 'noise', f0: 1200, f1: 3800, d: 0.22, v: 0.25 }, { w: 'triangle', f0: 900, f1: 300, d: 0.25, v: 0.15, t: 40 }], // the line whips out
  splash: [{ w: 'noise', f0: 1800, f1: 400, d: 0.18, v: 0.3 }, { w: 'sine', f0: 520, f1: 180, d: 0.1, v: 0.25 }], // the bobber lands: a plip
  bite: [{ w: 'sine', f0: 300, f1: 140, d: 0.08, v: 0.4 }, { w: 'noise', f0: 900, f1: 300, d: 0.08, v: 0.25 }, { w: 'sine', f0: 300, f1: 140, d: 0.08, v: 0.35, t: 110 }], // the bobber dips twice: bloop-bloop
  hook: [{ w: 'square', f0: 500, f1: 900, d: 0.06, v: 0.2 }, { w: 'noise', f0: 3000, f1: 1200, d: 0.05, v: 0.2 }, { w: 'triangle', f0: 700, f1: 1100, d: 0.1, v: 0.18, t: 50 }], // a sharp tug: hooked
  snap: [{ w: 'noise', f0: 6000, f1: 1500, d: 0.08, v: 0.45 }, { w: 'square', f0: 1400, f1: 200, d: 0.16, v: 0.22 }, { w: 'sine', f0: 200, f1: 90, d: 0.25, v: 0.2, t: 60 }], // the line twangs and breaks
  catch: [{ w: 'noise', f0: 2000, f1: 500, d: 0.15, v: 0.3 }, { w: 'triangle', f0: 660, f1: 660, d: 0.1, v: 0.25, t: 80 }, { w: 'triangle', f0: 990, f1: 990, d: 0.18, v: 0.25, t: 180 }], // a splash and a happy two-note
  rare: [{ w: 'noise', f0: 2000, f1: 500, d: 0.15, v: 0.3 }, { w: 'triangle', f0: 660, f1: 990, d: 0.12, v: 0.25, t: 80 }, { w: 'triangle', f0: 990, f1: 1320, d: 0.14, v: 0.25, t: 200 }, { w: 'sine', f0: 1980, f1: 2640, d: 0.3, v: 0.18, t: 340 }], // a splash, a rising run and a sparkle
  junk: [{ w: 'noise', f0: 1500, f1: 400, d: 0.12, v: 0.25 }, { w: 'square', f0: 180, f1: 120, d: 0.14, v: 0.22, crush: 1, t: 60 }], // a splash and a dull clunk
  plop: [{ w: 'sine', f0: 600, f1: 220, d: 0.12, v: 0.3 }, { w: 'triangle', f0: 400, f1: 300, d: 0.15, v: 0.15, t: 120 }], // a little plop: it got away
  // ---- the menus ----
  tab: [{ w: 'square', f0: 660, f1: 520, d: 0.04, v: 0.15 }], // a soft tick
  start: [{ w: 'triangle', f0: 440, f1: 880, d: 0.15, v: 0.3 }, { w: 'triangle', f0: 660, f1: 1320, d: 0.2, v: 0.25, t: 100 }],
  wave: [{ w: 'triangle', f0: 750, f1: 750, d: 0.2, v: 0.2 }, { w: 'triangle', f0: 1000, f1: 1000, d: 0.25, v: 0.2, t: 120 }],
});
