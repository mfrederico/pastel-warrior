// The baker: stands at the bakery door on Puddlebrook's square in a tall white hat. Kind-hearted, so a beg often gets a coin.
// The baker's quest: slimes have been at the jelly, so bring 5 gels (talking with a "!" over them gives it; group-quest.js).
// Once it is done the bakery is open: E on the baker opens THE BAKERY, selling healing food (CFG.BAKERY.stock) for gold.
// Once the Bridge Ogre is dead the baker hands over the key to the city (city-key.js), the way into Highcrest beyond the bridge.

// radius is how wide they are; tunic, legs, hat and hat_height dress them; beg_chance, beg_cooldown and coins are how a beg goes;
// thanks, refuse and shoo are what they say to a beg; prompt is the tag over them.
// quest_item and quest_count are what the quest wants brought; reward_gold and reward_fame are what handing it in pays; quest_title is
// its line in the HUD; quest_ask and quest_thanks are what they say giving it and taking it; prompt_quest and prompt_ready are the tag then.
// opens_shop yes: with the quest done, talking opens their shop (shop_title its heading, stock the CFG table it sells: CFG.BAKERY), and
// prompt_done is the tag then; refuse also tells a beggar the oven opens once the gels are brought.
// gift_item is the key item they hand over once gift_after (a foe) is slain: the key to the city once the Bridge Ogre is dead (a "!" over
// them until then); gift_line is what they say handing it over, prompt_gift the tag then (group-quest.js).
define('baker', { radius: 14, tunic: '#fff6ee', legs: '#f4b8a8', hat: '#ffffff', hat_height: 12, apron: '#ffd7e4', beg_chance: 0.7, beg_cooldown: 6, coins: 1, thanks: 'Take a coin, and buy some bread!', refuse: 'My hands are full of dough. Bring me gels and my oven is yours!', shoo: 'Again? Off with you!', prompt: 'Beg',
  quest_item: 'gel', quest_count: 5, reward_gold: 12, reward_fame: 10, quest_title: 'Gels for the baker', quest_ask: 'Bring me 5 slime gels for my jelly buns? Then my oven opens to you.', quest_thanks: 'Wobbly and perfect! Thank you!', prompt_quest: 'Quest', prompt_ready: 'Hand in',
  opens_shop: 'yes', shop_title: 'THE BAKERY', stock: 'BAKERY', prompt_done: 'Bakery', thanks_buy: 'Fresh from the oven!',
  gift_item: 'city-key', gift_after: 'ogre', gift_line: 'The ogre is gone! Here, the key to the city: Highcrest lies beyond the bridge.', prompt_gift: 'Key' });

// When the quest's gels are handed in: coins hop out for the player, the fame, and a happy word.
when('baker', 'quest-done', function (e) {
  Events.run('Drop', { item: 'coin', count: this.reward_gold }, this);
  Events.run('GiveFame', { amount: this.reward_fame }, this);
  Events.run('Say', { text: this.quest_thanks }, this);
  Events.run('PlaySound', { sound: 'fame' }, this);
});

// When the player buys at the bakery: with enough gold and room in the bag (food stacks on its own kind), the gold goes and the food
// is theirs; otherwise the baker names the price, or the bag is full.
when('baker', 'buy', function (e) {
  if (Events.know('player.gold', this) < e.price) { Events.run('Say', { text: 'That one is ' + e.price + ' gold, dear.' }, this); Events.run('PlaySound', { sound: 'shoo' }, this); return; }
  if (e.room === 'no') { Events.run('Say', { text: 'No room in your bag, dear.' }, this); Events.run('PlaySound', { sound: 'full' }, this); return; }
  Events.run('Pay', { amount: e.price }, this);
  Events.run('GiveItem', { item: e.item }, this);
  Events.run('Say', { text: this.thanks_buy }, this);
  Events.run('PlaySound', { sound: 'buy' }, this);
});
