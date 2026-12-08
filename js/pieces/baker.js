// The baker: stands at the bakery door on Puddlebrook's square in a tall white hat. Kind-hearted, so a beg often gets a coin.
// The baker's quest: slimes have been at the jelly, so bring 5 gels (talking with a "!" over them gives it; group-quest.js).

// radius is how wide they are; tunic, legs, hat and hat_height dress them; beg_chance, beg_cooldown and coins are how a beg goes;
// thanks, refuse and shoo are what they say to a beg; prompt is the tag over them.
// quest_item and quest_count are what the quest wants brought; reward_gold and reward_fame are what handing it in pays; quest_title is
// its line in the HUD; quest_ask and quest_thanks are what they say giving it and taking it; prompt_quest and prompt_ready are the tag then.
define('baker', { radius: 14, tunic: '#fff6ee', legs: '#f4b8a8', hat: '#ffffff', hat_height: 12, apron: '#ffd7e4', beg_chance: 0.7, beg_cooldown: 6, coins: 1, thanks: 'Take a coin, and buy some bread!', refuse: 'My hands are full of dough.', shoo: 'Again? Off with you!', prompt: 'Beg',
  quest_item: 'gel', quest_count: 5, reward_gold: 12, reward_fame: 10, quest_title: 'Gels for the baker', quest_ask: 'Bring me 5 slime gels for my jelly buns?', quest_thanks: 'Wobbly and perfect! Thank you!', prompt_quest: 'Quest', prompt_ready: 'Hand in' });

// When the quest's gels are handed in: coins hop out for the player, the fame, and a happy word.
when('baker', 'quest-done', function (e) {
  Events.run('Drop', { item: 'coin', count: this.reward_gold }, this);
  Events.run('GiveFame', { amount: this.reward_fame }, this);
  Events.run('Say', { text: this.quest_thanks }, this);
  Events.run('PlaySound', { sound: 'fame' }, this);
});
