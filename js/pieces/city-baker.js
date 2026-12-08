// The city baker: keeps a stall on Highcrest's square, east of the fountain, in a tall cream hat and a mint apron. Sells richer food
// than Puddlebrook's bakery (CFG.CITY_BAKERY.stock: the meat pie and the elixir among it). No quest: E opens the stall at once.

// radius is how wide they are; tunic, legs, hat, hat_height and apron dress them; stall is the colour of their stall's awning; prompt is
// the tag over them; shop_title is the shop's heading and stock the CFG table whose stock it sells (CFG.CITY_BAKERY); hello is what they
// say when the player walks up, thanks_buy what they say after a sale.
define('city-baker', { radius: 14, tunic: '#fff1d6', legs: '#c9a27c', hat: '#fff8e8', hat_height: 16, apron: '#b8ecd4', stall: '#9fdcb0', prompt: 'Buy food',
  shop_title: 'THE HIGHCREST OVEN', stock: 'CITY_BAKERY', hello: 'Pies and potions, fresh today!', thanks_buy: 'Mind, it is hot!' });

// When the player speaks to them: a greeting and the stall opens.
when('city-baker', 'use', function (e) {
  Events.run('Say', { text: this.hello }, this);
  Events.run('OpenShop', {}, this);
  Events.run('PlaySound', { sound: 'talk' }, this);
});

// When the player buys at the stall: with enough gold and room in the bag (food stacks on its own kind), the gold goes and the food is
// theirs; otherwise the baker names the price, or the bag is full.
when('city-baker', 'buy', function (e) {
  if (Events.know('player.gold', this) < e.price) { Events.run('Say', { text: 'That one is ' + e.price + ' gold, traveller.' }, this); Events.run('PlaySound', { sound: 'shoo' }, this); return; }
  if (e.room === 'no') { Events.run('Say', { text: 'Your bag is full, traveller.' }, this); Events.run('PlaySound', { sound: 'full' }, this); return; }
  Events.run('Pay', { amount: e.price }, this);
  Events.run('GiveItem', { item: e.item }, this);
  Events.run('Say', { text: this.thanks_buy }, this);
  Events.run('PlaySound', { sound: 'buy' }, this);
});
