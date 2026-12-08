// The northern soldier: a footman of the Army of the North in a steel-blue coat and a white helm, a round shield on his left arm and a short
// sword. The waves march from the camp on the north gate. Up close he stops and raises his shield (his warning: it comes up before his
// face while a line shows where he will drive), then bashes forward along that line: step out of it. While the shield is up, every blow
// glances off it (the enemies' group blocks it); strike him as the bash ends.

// brain march: he walks at the player (or on to the gate); radius is how big he is; max_hp is his health; speed is how fast he walks; sight
// is how near the player must come before he turns on them; leash is how far from the gate he follows; think is the seconds between two of
// his timers (each may start a bash); bash_range is how near he must be to bash; raise_time is how long his shield is up first (seconds);
// bash_speed and bash_time are the bash's speed and length; shield means blows glance off while it is up, block_line what shows then;
// damage is what his bash takes; knock is how hard a hit throws him back; fame is what he is worth; xp is the experience his first kill
// gives (each later kill of his kind gives less, CFG.XP); coin_chance and coins are his drop; tunic, legs, helm, shield_color, boss and
// blade are how he looks; color is the puff when he falls.
define('north-soldier', { brain: 'march', radius: 16, max_hp: 16, speed: 90, sight: 620, leash: 3000, think: 1.7, bash_range: 170, raise_time: 0.7, bash_speed: 460, bash_time: 0.32,
  shield: true, block_line: 'Blocked!', damage: 6, knock: 170, fame: 6, xp: 14, coin_chance: 0.5, coins: 3,
  tunic: '#8fa3c8', legs: '#6f7fa6', helm: '#eef1f8', shield_color: '#c9d3ea', boss: '#5b6f9e', blade: '#f4f6fb', color: '#c9d3ea' });

// Each time his timer comes round while he hunts: near enough, he raises his shield and bashes at where the player stands.
when('north-soldier', 'timer', function (e) {
  if (e.dist > this.bash_range) return;
  Events.run('Lunge', { crouch: this.raise_time, speed: this.bash_speed, time: this.bash_time }, this);
  Events.run('PlaySound', { sound: 'shield' }, this);
});

// When he touches the player (a bash that lands, a shove): his shield's rim, and he springs back.
when('north-soldier', 'touch', function (e) {
  Events.run('Harm', { amount: this.damage }, this);
  Events.run('Knock', { force: this.knock }, this);
});

// When he falls: his shield clatters down, and maybe a few coins.
when('north-soldier', 'die', function (e) {
  Events.run('PlaySound', { sound: 'clatter' }, this);
  if (Math.random() < this.coin_chance) Events.run('Drop', { item: 'coin', count: this.coins }, this);
});
