// Elixir: a little round flask of glowing lilac, sold at the city baker's stall. Drunk from the bag, it heals to full.

// title is its name; slot 'bag' means it is carried, not worn; price is what it costs (the smith pays a share); heal is how much health
// drinking it gives back (more than anyone's most health, so it heals to full); stack is how many share one bag slot; shape and color
// are how it looks; note is the line the bag shows about it.
define('elixir', { title: 'Elixir', slot: 'bag', price: 14, heal: 999, stack: 2, shape: 'flask', color: '#d8b6ff', note: 'drink it: heals to full' });

// When it is drunk (and the player was not already full): a sparkle of lilac round them, on top of the heal every food gives.
when('elixir', 'eat', function (e) {
  if (e.full) return;
  Events.run('Burst', { count: 10, color: this.color }, Events.find('player', {}, this)[0]);
});
