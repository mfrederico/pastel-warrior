// The boss door: a slab of carved stone across the passage to the boss chamber. Its three glyphs glow one after another, in the order
// the rune stones must be pressed; when they are, it sinks into the floor.

// glyph_time is how long each of its glyphs glows (seconds); shake is how hard the ground shakes as it opens; stone is how it looks.
define('cavedoor', { glyph_time: 0.8, shake: 6, stone: '#b7aed0' });

// When the runes are pressed in the right order: the door sinks into the floor with a rumble.
when('cavedoor', 'open', function (e) {
  Events.run('OpenDoor', {}, this);
  Events.run('Shake', { amount: this.shake }, this);
  Events.run('PlaySound', { sound: 'door' }, this);
});
