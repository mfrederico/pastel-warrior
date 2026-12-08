// Wind Greaves: mint boots with silver wings from Highcrest's armoury, a step up from the Dash Boots: the wearer walks faster, and a
// double-tap of a direction dashes further.

// title is its name; slot is where it is worn; price is what the armourer asks; speed_bonus is how much faster the player walks;
// dash_speed is how fast a dash goes; dash_time is how long it lasts (seconds); color is how it looks.
define('wind-greaves', { title: 'Wind Greaves', slot: 'boots', price: 55, speed_bonus: 70, dash_speed: 860, dash_time: 0.18, color: '#b8ecd4' });

// When the player double-taps a direction: a dash that way.
when('wind-greaves', 'dash', function (e) {
  Events.run('Dash', { speed: this.dash_speed, time: this.dash_time }, this);
  Events.run('PlaySound', { sound: 'swing' }, this);
});
