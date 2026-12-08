// The scholar: a thin old reader of Highcrest in an ink-blue gown and a tall scholar's cap, spectacles on her nose, on the City
// square's south side, by the street in from the south gate. She reads the ancient tongues. Her quest: bring her writing older than
// the City (talking with a "!" over her gives it; group-quest.js); the sealed scroll from the Skeleton King's bones is such a
// writing. Handing it in, she reads it aloud,
// the City hears of it (big fame), and she gives the player her family ring. She keeps the scroll to study; her quest done is the
// reading done.

// radius is how wide they are; tunic, legs, hat, hat_height and apron dress them; prompt is the tag over them.
// quest_item and quest_count are what the quest wants brought; reward_fame is the fame the reading brings; reward_item is the ring she
// gives; quest_title is its line in the quest log; quest_ask is what she says giving it; reading is the scroll's words (a banner,
// banner_size its letters), read_line how she reads them out, gift_words what she says giving the ring; quest_wait is what she says while it is under way, done_line once it
// is done; prompt_quest and prompt_ready are the tag then.
define('scholar', { radius: 14, tunic: '#7f8fd6', legs: '#5b5f8f', hat: '#3f3f6b', hat_height: 18, apron: '#f3e6c8', prompt: 'Talk',
  quest_item: 'sealed-scroll', quest_count: 1, reward_fame: 100, reward_item: 'family-ring', quest_title: 'Words older than the City',
  quest_ask: 'I read the old tongues. Bring me any writing older than the City, and I will read it to you.',
  quest_wait: 'Old writing, friend: in crypts, under kings. Bring it to me.',
  reading: 'The bearer of this scroll is destined for greatness.', banner_size: 34,
  read_line: 'She breaks the black seal and reads: "The bearer of this scroll is destined for greatness."',
  gift_words: 'Destined! Then take my family ring. It has sharpened the minds of my house for nine generations.',
  done_line: 'Destined for greatness... I have read nothing like it in forty years.', prompt_quest: 'Quest', prompt_ready: 'Read it' });

// When the scroll is handed in: she reads it out (the words over her and in the message lines), a banner of them, the City's fame,
// and her family ring into the bag.
when('scholar', 'quest-done', function (e) {
  Events.run('Tell', { text: this.read_line }, this);
  Events.run('Banner', { text: this.reading, size: this.banner_size }, this);
  Events.run('GiveFame', { amount: this.reward_fame }, this);
  Events.run('GiveItem', { item: this.reward_item }, this);
  Events.run('Say', { text: this.gift_words }, this);
  Events.run('PlaySound', { sound: 'fame' }, this);
});
