// The smith: stands at the forge beside an anvil, in a leather apron. Sells the Twig Sword and simple gear (CFG.SHOP.stock), buys
// what the player brings to sell in town, and (later) forges bigger swords.

// radius is how wide they are; tunic, legs, hat and apron dress them; sell_share is the part of an item's price paid when the
// player sells it; prompt is the tag over them.
define('smith', { radius: 16, tunic: '#ffc6a5', legs: '#8f86a6', hat: '#6d5b8f', apron: '#a77b5c', sell_share: 0.5, prompt: 'Shop' });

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

// When the player sells an item (in town, from the bag): the item goes and the smith pays sell_share of its price. A thing with no
// price (a quest item, such as the ogre tusk) the smith will not take.
when('smith', 'sell', function (e) {
  if (e.price <= 0) { Events.run('Say', { text: 'I have no use for that.' }, this); Events.run('PlaySound', { sound: 'shoo' }, this); return; }
  Events.run('TakeItem', { slot: e.slot }, this);
  Events.run('GiveGold', { amount: Math.floor(e.price * this.sell_share) }, this);
  Events.run('Say', { text: 'A fair trade.' }, this);
  Events.run('PlaySound', { sound: 'coin' }, this);
});
