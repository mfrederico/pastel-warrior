// The Emperor of Highcrest: a tall, grey-bearded ruler in royal purple, a crimson cape and a gold crown, before his throne at the end of
// the throne hall. Talking to him (a "!" over him; group-quest.js) he gives the final challenge: the Army of the North marches on the City,
// and the player is to hold the north gate against its waves and beat its Warlord. His quest is kills of the Warlord (T37 brings the
// army); it shows in the quest log.

// radius is how wide he is; tunic, legs, hat, hat_height, beard, crown and cape dress him; prompt is the tag over him.
// quest_foe and quest_count are what his quest wants beaten, quest_want its words in the quest log, quest_title its line there;
// quest_ask is what he says giving it, then challenge_1 to challenge_3 the lines that follow it, challenge the banner (challenge_size
// its letters); quest_wait is what he says while it is under way; prompt_quest the tag then.
define('emperor', { radius: 16, tunic: '#9d7fe0', legs: '#6f5bb0', hat: '#d9d2e6', hat_height: 4, beard: true, crown: '#ffd86b', cape: '#e8607f', prompt: 'Talk',
  quest_foe: 'warlord', quest_count: 1, quest_want: 'the Warlord of the North beaten', quest_title: 'Hold the north gate',
  quest_ask: 'So. The scroll spoke true. Kneel no longer, champion: I have need of you.',
  challenge_1: 'The Emperor: "The Army of the North marches on Highcrest. Its fires burn on the Frostpine road."',
  challenge_2: 'The Emperor: "Our watch fell when that banner was lost. You brought it home; now raise it over the north gate."',
  challenge_3: 'The Emperor: "Hold the gate against their waves, and strike down their Warlord. Then Highcrest is saved."',
  challenge: 'Hold the north gate!', challenge_size: 40,
  quest_wait: 'The north gate, champion. Hold it, and beat their Warlord.', prompt_quest: 'Kneel' });

// When his quest is taken: the challenge in a few lines, a banner of it, and a fanfare.
when('emperor', 'quest-start', function (e) {
  Events.run('Tell', { text: this.challenge_1 }, this);
  Events.run('Tell', { text: this.challenge_2 }, this);
  Events.run('Tell', { text: this.challenge_3 }, this);
  Events.run('Banner', { text: this.challenge, size: this.challenge_size }, this);
  Events.run('PlaySound', { sound: 'boss' }, this);
});
