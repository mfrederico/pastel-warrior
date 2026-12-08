// The camp of the Army of the North: its tents across the north end of the field outside Highcrest's north gate, campfires before them and
// the Warlord's standard in the middle. It is the battle itself: it hears when the army musters, when each wave marches out of it, when a
// wave is beaten, when the Warlord rides out, and when the player falls back through the gate and the army regroups. The waves (how many,
// how big) are the game's, in CFG.ARMY.

// muster_line is told as the army musters (the player just come into the field, the Emperor's challenge taken); wave_word and of_word
// make the banner for each wave ("Wave 2 of 3"), banner_size its letters; beaten_line is told when a wave is beaten, beaten_fame what
// that is worth; warlord_banner and warlord_line come when the Warlord rides out; retreat_line is told when the player falls back.
define('war-camp', { muster_line: 'Horns sound in the north. The Army of the North marches on the gate!', wave_word: 'Wave', of_word: 'of', banner_size: 46,
  beaten_line: 'The wave breaks! Hold fast: another forms by the tents.', beaten_fame: 10, warlord_banner: 'The Warlord rides out!', warlord_line: 'The Warlord of the North comes himself, his guard beside him.',
  retreat_line: 'You fall back through the gate. The army regroups in its camp, to come again.' });

// When the army musters: the line, and its horn.
when('war-camp', 'muster', function (e) {
  Events.run('Tell', { text: this.muster_line }, this);
  Events.run('PlaySound', { sound: 'horn' }, this);
});

// When a wave marches out: its banner ("Wave 1 of 3"), and the horn.
when('war-camp', 'wave', function (e) {
  Events.run('Banner', { text: this.wave_word + ' ' + e.n + ' ' + this.of_word + ' ' + e.of, size: this.banner_size }, this);
  Events.run('PlaySound', { sound: 'horn' }, this);
});

// When a wave is beaten: the line, the fame for holding, and a cheer from the walls.
when('war-camp', 'beaten', function (e) {
  Events.run('Tell', { text: this.beaten_line }, this);
  Events.run('GiveFame', { amount: this.beaten_fame }, this);
  Events.run('PlaySound', { sound: 'cheer' }, this);
});

// When the Warlord rides out: his banner and line, and the boss's sting.
when('war-camp', 'warlord', function (e) {
  Events.run('Banner', { text: this.warlord_banner, size: this.banner_size }, this);
  Events.run('Tell', { text: this.warlord_line }, this);
  Events.run('PlaySound', { sound: 'boss' }, this);
});

// When the player falls back through the gate mid-battle: the army regroups.
when('war-camp', 'retreat', function (e) {
  Events.run('Tell', { text: this.retreat_line }, this);
});
