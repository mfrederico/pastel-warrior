// The armourer: keeps a stall on Highcrest's square, west of the fountain, in a steel-grey cap and a leather apron. Sells the City's
// better gear (CFG.ARMOURY.stock): a stronger armour, a ring and a pair of boots, a tier above the smith's. No quest: E opens the stall.

// radius is how wide they are; tunic, legs, hat, hat_height, beard and apron dress them; stall is the colour of their stall's awning;
// prompt is the tag over them; shop_title is the shop's heading and stock the CFG table whose stock it sells (CFG.ARMOURY); hello is
// what they say when the player walks up, thanks_buy what they say after a sale; ask_item is the thing they know about when the player
// carries it (the scabbard dug out of the Desert's lakebed), ask_line what they say about it, the first time it is shown.
define('armourer', { radius: 16, tunic: '#c9cfe0', legs: '#6d6a8f', hat: '#8f9cc4', hat_height: 8, beard: 'yes', apron: '#a77b5c', stall: '#b9c8f0', prompt: 'Armoury',
  shop_title: 'THE ARMOURY', stock: 'ARMOURY', hello: 'City steel, the best there is.', thanks_buy: 'It will serve you well.',
  ask_item: 'odd-scabbard', ask_line: 'That scabbard is Oldguard work! Its sword went down with the old shrine in the Sunken Marsh.' });

// When the player speaks to them carrying the scabbard for the first time: they say where its sword lies (and the stall stays shut this
// once). Otherwise a greeting and the stall opens.
when('armourer', 'use', function (e) {
  if (Events.know('self.ask', this) === 'yes' && !this.told) { this.told = true; Events.run('Say', { text: this.ask_line }, this); Events.run('PlaySound', { sound: 'talk' }, this); return; }
  Events.run('Say', { text: this.hello }, this);
  Events.run('OpenShop', {}, this);
  Events.run('PlaySound', { sound: 'talk' }, this);
});

// When the player buys: with enough gold and room in the bag, the gold goes and the gear is theirs (worn at once when its slot is
// empty); otherwise the armourer names the price, or the bag is full.
when('armourer', 'buy', function (e) {
  if (Events.know('player.gold', this) < e.price) { Events.run('Say', { text: 'That is ' + e.price + ' gold. Come back richer.' }, this); Events.run('PlaySound', { sound: 'shoo' }, this); return; }
  if (e.room === 'no') { Events.run('Say', { text: 'No room in your bag for it.' }, this); Events.run('PlaySound', { sound: 'full' }, this); return; }
  Events.run('Pay', { amount: e.price }, this);
  Events.run('GiveItem', { item: e.item }, this);
  Events.run('Say', { text: this.thanks_buy }, this);
  Events.run('PlaySound', { sound: 'buy' }, this);
});
