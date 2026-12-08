// The berry bush: a round pastel bush in the forest, dotted with pink berries. It rustles when the player walks into it or pokes it.

// radius is how big it is; wobble_time is how long it shakes when disturbed (seconds).
define('bush', { radius: 20, wobble_time: 0.6 });

// When the player walks into it: it rustles.
when('bush', 'touch', function (e) {
  Events.run('Rustle', { time: this.wobble_time }, this);
  Events.run('PlaySound', { sound: 'rustle' }, this);
});

// When the player pokes it (use): it rustles too, and keeps its berries to itself for now.
when('bush', 'use', function (e) {
  Events.run('Rustle', { time: this.wobble_time }, this);
  Events.run('PlaySound', { sound: 'rustle' }, this);
});
