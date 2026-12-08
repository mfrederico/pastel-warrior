// The smith: stands at the forge beside an anvil, in a leather apron. Sells the Twig Sword and simple gear (CFG.SHOP.stock), buys
// what the player brings to sell in town, and forges bigger swords from elements and gold (CFG.FORGE.recipes).

// radius is how wide they are; tunic, legs, hat and apron dress them; sell_share is the part of an item's price paid when the
// player sells it; prompt is the tag over them; sparks and spark are the cubes that fly off the anvil when a sword is forged, and
// shake how hard the hammer shakes the screen; shop_title is the shop's heading, stock the CFG table whose stock it sells (CFG.SHOP),
// forges yes gives its shop the FORGE tab.
define('smith', { radius: 16, tunic: '#ffc6a5', legs: '#8f86a6', hat: '#6d5b8f', apron: '#a77b5c', sell_share: 0.5, prompt: 'Shop', sparks: 18, spark: '#ffd27f', shake: 4, shop_title: "THE SMITH'S FORGE", stock: 'SHOP', forges: 'yes' });

// When the player speaks to them: the shop opens.
when('smith', 'use', function (e) {
  Events.run('OpenShop', {}, this);
  Events.run('PlaySound', { sound: 'talk' }, this);
});

// When the player buys in the shop: with enough gold and room in the bag, the gold goes and the item is theirs (worn at once
// when its slot is empty); otherwise the smith names the price, or the bag is full.
when('smith', 'buy', function (e) {
  if (Events.know('player.gold', this) < e.price) { Events.run('Say', { text: 'That is ' + e.price + ' gold, friend.' }, this); Events.run('PlaySound', { sound: 'shoo' }, this); return; }
  if (Events.know('player.room', this) === 'no') { Events.run('Say', { text: 'Your bag is full, friend.' }, this); Events.run('PlaySound', { sound: 'full' }, this); return; }
  Events.run('Pay', { amount: e.price }, this);
  Events.run('GiveItem', { item: e.item }, this);
  Events.run('Say', { text: 'Wear it well!' }, this);
  Events.run('PlaySound', { sound: 'buy' }, this);
});

// When the player sells an item from the bag (anywhere in the town or the City, or beside a smith or an armourer): the item goes and
// the smith pays sell_share of its price, told on the bag screen (the player may be far from the forge). A thing with no price (a quest
// item, such as the ogre tusk) the smith will not take. Away from any town (away 'yes') nothing is sold: the player is told to go to town.
when('smith', 'sell', function (e) {
  if (e.away === 'yes') { Events.run('Tell', { text: 'Go to a town to sell' }, this); Events.run('PlaySound', { sound: 'shoo' }, this); return; }
  if (e.price <= 0) { Events.run('Tell', { text: 'The smith has no use for that.' }, this); Events.run('PlaySound', { sound: 'shoo' }, this); return; }
  Events.run('TakeItem', { slot: e.slot }, this);
  const paid = Math.floor(e.price * this.sell_share);
  Events.run('GiveGold', { amount: paid }, this);
  Events.run('Tell', { text: 'Sold for ' + paid + ' gold. A fair trade.' }, this);
  Events.run('PlaySound', { sound: 'coin' }, this);
});

// When the player asks for a sword at the forge: with every element and the gold the recipe wants, and room for the old blade, the
// smith forges it (the elements and gold go, the new sword is put in hand) with sparks off the anvil; otherwise says what is missing.
when('smith', 'forge', function (e) {
  if (e.missing) { Events.run('Say', { text: 'For the ' + e.title + ' I need ' + e.missing + ' more.' }, this); Events.run('PlaySound', { sound: 'shoo' }, this); return; }
  if (e.room === 'no') { Events.run('Say', { text: 'Make room in your bag for your old blade.' }, this); Events.run('PlaySound', { sound: 'full' }, this); return; }
  Events.run('Forge', { sword: e.sword }, this);
  Events.run('Burst', { count: this.sparks, color: this.spark }, this);
  Events.run('Shake', { amount: this.shake }, this);
  Events.run('Say', { text: 'The ' + e.title + ' is yours. Swing it well!' }, this);
});
