// The Palace of Highcrest: a great hall of pale stone under a lilac roof on the City's north-west block, a corner tower at each end, a
// gatehouse with tall gilded doors in the middle of its south face, royal banners either side. Its guards keep the doors shut until they
// let the player in (js/pieces/palace-guard.js); then the doors stand open, and E at them goes in to the throne hall.

// radius is how near its doors E reaches; prompt is the tag over them; shut_line is what the player is told at the shut doors, open_line
// when they swing open, in_line on going in.
define('palace', { radius: 40, prompt: 'Enter', shut_line: 'The great doors are shut. The palace guards keep them: talk to them.',
  open_line: 'The great gilded doors of the Palace swing open.', in_line: 'You step into the throne hall of Highcrest. At its far end, on the dais, the Emperor waits.' });

// When the player uses the doors: in, if they stand open; else the player is told to see the guards.
when('palace', 'use', function (e) {
  if (Events.know('self.open', this) !== 'yes') { Events.run('Tell', { text: this.shut_line }, this); Events.run('PlaySound', { sound: 'clank' }, this); return; }
  Events.run('Tell', { text: this.in_line }, this);
  Events.run('PlaySound', { sound: 'door' }, this);
  Events.run('TakeWay', {}, this);
});

// When the guards open the doors: a line and the grinding of the great hinges.
when('palace', 'open', function (e) {
  Events.run('Tell', { text: this.open_line }, this);
  Events.run('PlaySound', { sound: 'gate' }, this);
});
