// The guard captain: Highcrest's captain of the watch, in a navy tabard and a plumed steel helm, by the City square's south-west
// corner. The captain's quest: scorpions in the Desert beyond the west gate have been stinging the patrols, so bring 5 scorpion
// stingers (talking with a "!" over them gives it; group-quest.js). Taking it opens the west gate. Handing them in pays gold and fame.

// radius is how wide they are; tunic, legs, hat, hat_height and apron dress them; prompt is the tag over them.
// quest_item and quest_count are what the quest wants brought; reward_gold and reward_fame are what handing it in pays; quest_title is
// its line in the quest log; quest_ask and quest_thanks are what they say giving it and taking it; quest_wait is what they say while it
// is under way, done_line once it is done; prompt_quest and prompt_ready are the tag then; opens_gate is the City's gate that opens
// when the quest is taken (the way to the Desert).
define('guard-captain', { radius: 15, tunic: '#5f6fa8', legs: '#8f9cc4', hat: '#e4e8f2', hat_height: 12, apron: '#ffd27f', prompt: 'Talk',
  quest_item: 'scorpion-stinger', quest_count: 5, opens_gate: 'west', reward_gold: 40, reward_fame: 25, quest_title: 'Stingers for the watch',
  quest_ask: 'Scorpions in the Desert past the west gate sting my patrols. Bring me 5 stingers!', quest_wait: 'Five stingers, soldier. The Desert lies west.',
  quest_thanks: 'Five stingers! The watch salutes you.', done_line: 'The patrols walk easier, thanks to you.', prompt_quest: 'Quest', prompt_ready: 'Hand in' });

// When the stingers are handed in: coins hop out for the player, the fame, a salute.
when('guard-captain', 'quest-done', function (e) {
  Events.run('Drop', { item: 'coin', count: this.reward_gold }, this);
  Events.run('GiveFame', { amount: this.reward_fame }, this);
  Events.run('Say', { text: this.quest_thanks }, this);
  Events.run('PlaySound', { sound: 'fame' }, this);
});
