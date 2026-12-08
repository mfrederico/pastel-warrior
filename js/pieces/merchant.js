// The merchant: a plump trader of Highcrest in a plum coat and a tall velvet hat, by the City square's south-east corner. His quest:
// goblins robbed his cart on the forest road and took his ledger, so get it back (a goblin may carry it: goblin.js; talking with a "!"
// over him gives it; group-quest.js). Handing it in pays gold and fame.

// radius is how wide they are; tunic, legs, hat, hat_height and apron dress them; prompt is the tag over them.
// quest_item and quest_count are what the quest wants brought; reward_gold and reward_fame are what handing it in pays; quest_title is
// its line in the quest log; quest_ask and quest_thanks are what they say giving it and taking it; quest_wait is what they say while it
// is under way, done_line once it is done; prompt_quest and prompt_ready are the tag then.
define('merchant', { radius: 16, tunic: '#b48ad6', legs: '#6d5b8f', hat: '#7a4f8f', hat_height: 16, apron: '#ffe58a', prompt: 'Talk',
  quest_item: 'stolen-ledger', quest_count: 1, reward_gold: 60, reward_fame: 15, quest_title: 'The stolen ledger',
  quest_ask: 'Goblins robbed my cart in the forest and took my ledger! One of them has it. Get it back?', quest_wait: 'My ledger! The goblins in the forest have it.',
  quest_thanks: 'My ledger, every page! Here, for your trouble.', done_line: 'Business is good again. Come by any time.', prompt_quest: 'Quest', prompt_ready: 'Hand in' });

// When the ledger is handed in: coins hop out for the player (a merchant pays well), the fame, his thanks.
when('merchant', 'quest-done', function (e) {
  Events.run('Drop', { item: 'coin', count: this.reward_gold }, this);
  Events.run('GiveFame', { amount: this.reward_fame }, this);
  Events.run('Say', { text: this.quest_thanks }, this);
  Events.run('PlaySound', { sound: 'fame' }, this);
});
