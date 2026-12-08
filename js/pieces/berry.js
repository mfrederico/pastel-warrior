// A heart berry: a plump pink berry that drops from foes and shaken trees now and then. Walk over it and it goes in the bag;
// eaten from the bag screen it heals (js/pieces/group-food.js holds the eating, js/pieces/group-item.js the picking up).

// title is its name; slot 'bag' means it is carried, not worn; price is what it costs (the smith pays a share); heal is how much
// health eating it gives back; stack is how many share one bag slot (how big it lies on the ground is every item's radius, in group-item.js); magnet is how near
// the player must come before it rolls to them; shape and color are how it looks; note is the line the bag shows about it.
define('berry', { title: 'Heart Berry', slot: 'bag', price: 1, heal: 1, stack: 5, magnet: 70, shape: 'berry', color: '#ff8fb1', note: 'eat it: heals 1 heart' });
