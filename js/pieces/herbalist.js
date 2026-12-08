// The herbalist: an old herb-woman of Highcrest in moss green with a wide straw hat, by the City square's north side. Her quest: the
// marsh lilies that grow only in the Sunken Marsh, for a remedy, so bring 3 (talking with a "!" over her gives it; group-quest.js).
// Taking it opens the City's north gate (the road to the Marsh forks off past it); handing them in pays gold and fame.

// radius is how wide they are; tunic, legs, hat, hat_height and apron dress them; prompt is the tag over them.
// quest_item and quest_count are what the quest wants brought; reward_gold and reward_fame are what handing it in pays; quest_title is
// its line in the quest log; quest_ask and quest_thanks are what they say giving it and taking it; quest_wait is what they say while it
// is under way, done_line once it is done; prompt_quest and prompt_ready are the tag then; opens_gate is the City's gate that opens
// when the quest is taken.
define('herbalist', { radius: 14, tunic: '#a8d8a0', legs: '#7fa88a', hat: '#f2dc9b', hat_height: 6, apron: '#e9d3f5', prompt: 'Talk',
  quest_item: 'marsh-lily', quest_count: 3, opens_gate: 'north', reward_gold: 30, reward_fame: 20, quest_title: 'Lilies for a remedy',
  quest_ask: 'My remedy wants marsh lilies, and they grow only in the Sunken Marsh. Bring me 3?', quest_wait: 'Three marsh lilies, dear. Mind the bog.',
  quest_thanks: 'Pale as moonlight! The remedy will be strong.', done_line: 'The sick are on their feet again. Bless you.', prompt_quest: 'Quest', prompt_ready: 'Hand in' });

// When the lilies are handed in: coins hop out for the player, the fame, a blessing.
when('herbalist', 'quest-done', function (e) {
  Events.run('Drop', { item: 'coin', count: this.reward_gold }, this);
  Events.run('GiveFame', { amount: this.reward_fame }, this);
  Events.run('Say', { text: this.quest_thanks }, this);
  Events.run('PlaySound', { sound: 'fame' }, this);
});
