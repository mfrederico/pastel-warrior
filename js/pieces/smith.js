// The smith: stands at the forge beside an anvil, in a leather apron. Sells the Twig Sword (and, later, forges bigger ones).

// radius is how wide they are; tunic, legs, hat and apron dress them; sword_price is the gold the Twig Sword costs;
// sell_share is the part of an item's worth paid when the player sells it (later); prompt is the tag over them.
define('smith', { radius: 16, tunic: '#ffc6a5', legs: '#8f86a6', hat: '#6d5b8f', apron: '#a77b5c', sword_price: 8, sell_share: 0.5, prompt: 'Shop' });

// When the player speaks to them: the shop opens.
when('smith', 'use', function (e) {
  Events.run('OpenShop', {}, this);
  Events.run('PlaySound', { sound: 'talk' }, this);
});

// When the player buys in the shop: with enough gold, the gold goes and the sword is theirs; otherwise the smith names the price.
when('smith', 'buy', function (e) {
  if (Events.know('player.armed', this) === 'yes') { Events.run('Say', { text: 'You have a sword already.' }, this); return; }
  if (Events.know('player.gold', this) < e.price) { Events.run('Say', { text: 'That is ' + e.price + ' gold, friend.' }, this); Events.run('PlaySound', { sound: 'shoo' }, this); return; }
  Events.run('Pay', { amount: e.price }, this);
  Events.run('GiveWeapon', { item: e.item }, this);
  Events.run('Say', { text: 'Mind the pointy end!' }, this);
  Events.run('PlaySound', { sound: 'buy' }, this);
});
