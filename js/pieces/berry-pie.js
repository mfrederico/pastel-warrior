// Berry pie: a whole pie, pink with heart berries under a lattice crust. Eaten from the bag, it heals the player to full.

// title is its name; slot 'bag' means it is carried, not worn; price is what it costs (the smith pays a share); heal is how much
// health eating it gives back (more than anyone's most health, so it heals to full); stack is how many share one bag slot;
// shape and color are how it looks (filling is the berries); note is the line the bag shows about it.
define('berry-pie', { title: 'Berry Pie', slot: 'bag', price: 9, heal: 999, stack: 3, shape: 'pie', color: '#f0c48c', filling: '#ff8fb1', note: 'eat it: heals to full' });
