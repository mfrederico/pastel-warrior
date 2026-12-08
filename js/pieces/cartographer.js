// The cartographer: Highcrest's mapmaker in a sky-blue coat and a tall hat, a quill behind the ear, on the City square's west street.
// Her quest: her map of the lands round Highcrest has blank edges, so walk to the far end of every outer area (a cairn marks each:
// cairn.js) and tell her (talking with a "!" over her gives it; group-quest.js). Far ends reached before it is taken count too. Taking
// it opens the north gate; handing it in pays gold and fame.

// radius is how wide they are; tunic, legs, hat, hat_height and apron dress them; prompt is the tag over them.
// quest_places are the areas whose far end she wants charted (their keys: the Seaside now, the Desert, the Graveyard, the Sunken Marsh
// and the Frostpine Pass as they come) and quest_count how many of them; quest_want is what the quest log says it wants; opens_gate is
// the City's gate that opens when the quest is taken; reward_gold and reward_fame are what handing it in pays; quest_title is its line
// in the quest log; quest_ask and quest_thanks are what they say giving it and taking it back; quest_wait is what they say while it is
// under way, done_line once it is done; prompt_quest and prompt_ready are the tag then.
define('cartographer', { radius: 14, tunic: '#9fc7ef', legs: '#6f8fb0', hat: '#4f5f8f', hat_height: 14, apron: '#f5ecd4', prompt: 'Talk',
  quest_places: 'seaside desert graveyard marsh frostpine', quest_count: 5, quest_want: 'Far ends charted', opens_gate: 'north', reward_gold: 50, reward_fame: 35, quest_title: 'Blank edges of the map',
  quest_ask: 'My map has blank edges! Walk to the far end of every land round Highcrest, where the cairns stand. I will open the north gate for you.',
  quest_wait: 'The Seaside, the Desert, the Graveyard, the Marsh and the Pass: every far end, mind.',
  quest_thanks: 'Every edge charted! The finest map in the empire, and your name on it.', done_line: 'Your name is on my map now, explorer.', prompt_quest: 'Quest', prompt_ready: 'Report' });

// When she hears every far end is charted: coins hop out for the player, the fame, her thanks.
when('cartographer', 'quest-done', function (e) {
  Events.run('Drop', { item: 'coin', count: this.reward_gold }, this);
  Events.run('GiveFame', { amount: this.reward_fame }, this);
  Events.run('Say', { text: this.quest_thanks }, this);
  Events.run('PlaySound', { sound: 'fame' }, this);
});
