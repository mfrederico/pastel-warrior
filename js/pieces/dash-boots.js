// Dash Boots: peach boots with little wings. Tap a direction twice quickly and the wearer dashes a short way, out of harm.

// title is its name; slot is where it is worn; price is its worth; speed_bonus is how much faster the player walks; dash_speed is how fast a dash goes; dash_time is how long it lasts (seconds); color is how it looks.
define('dash-boots', { title: 'Dash Boots', slot: 'boots', price: 30, speed_bonus: 20, dash_speed: 760, dash_time: 0.16, color: '#ffc6a5' });

// When the player double-taps a direction: a dash that way.
when('dash-boots', 'dash', function (e) {
  Events.run('Dash', { speed: this.dash_speed, time: this.dash_time }, this);
  Events.run('PlaySound', { sound: 'swing' }, this);
});
