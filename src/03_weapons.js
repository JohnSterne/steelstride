/* ---------- weapons ---------- */
const TIERS=['Main gun','Tactical','Heavy'];
const MOUNTN={armL:'Left arm',armR:'Right arm',shoulders:'Shoulders',rear:'Rear drop'};
const MINE_BLINK=120,MINE_SINK=60,MINE_ARM=MINE_BLINK+MINE_SINK;   /* a landed mine blinks 2 s, sinks underground for 1 s, and is armed 3 s after landing */
const RESERVE_SLOW=3; /* main guns at 0 ammo keep firing, but this many times slower */
const WEAPONS=[
 {name:'Autocannon',   tier:0,mount:'armL',ammo:60,cd:15,use:1,kind:'bolt',sa:3,dmg:6, spd:8.5,col:'#ffd45a',len:8, burst:3,gap:12,reserve:true,desc:'Balanced fire rate and damage. Fires in 3-round bursts. Reliable all-rounder. Never runs dry: at 0 ammo it fires at 1/3 of its normal rate.'},
 {name:'Beam Cannon',  tier:0,mount:'armL',ammo:40,cd:42,use:1,kind:'bolt',sa:3,dmg:14,spd:13,col:'#ff5a5a',len:24,reserve:true,desc:'Slow fire rate, heavy damage. Fast red bolt from the left arm. Never runs dry: at 0 ammo it fires at 1/3 of its normal rate.'},
 {name:'Chain Gun',    tier:0,mount:'armL',ammo:150,cd:4, use:1,kind:'bolt',sa:2,dmg:2, spd:10,col:'#fff0b8',len:6,spread:.05,burst:5,gap:3,reserve:true,desc:'Very rapid fire in 5-round bursts, low damage per hit. Lots of ammo. Main guns never run dry: at 0 ammo it keeps firing at 1/3 of its normal rate.'},
 {name:'Swarm Rockets',tier:1,mount:'shoulders',ammo:20,cd:48,use:1,kind:'rocket',dmg:9,blast:30,spd:5.6,desc:'A rocket from each shoulder. Straight flight, no homing. Blasts crack and break blocks.'},
 {name:'Flame Jet',    tier:1,mount:'shoulders',ammo:30,cd:3,use:.125,kind:'flame',dmg:2.4,desc:'Short-range flame stream. Burns ammo slowly, shreds mechs up close and melts through blocks in a second or two.'},
 {name:'Drop Mine',    tier:1,mount:'rear',ammo:15,cd:70,use:1,kind:'mine',dmg:40,blast:70,desc:'Lobbed in an arc to your cursor (up to about 10 tiles), clearing walls, and left where it lands. It blinks for 2 seconds, sinks underground for 1 more, and is armed 3 seconds after landing. Once armed it only blows up when an enemy steps on it. The blast flattens nearby blocks and can set off other mines.'},
 {name:'Seeker Missiles',tier:2,mount:'shoulders',ammo:5,cd:70,use:1,kind:'seeker',dmg:26,blast:46,desc:'Fly straight for 2 tiles, then lock on and home in, arcing over walls. Strong, but only 5.',weak:['Beam Cannon: 2 hits','Autocannon: 2 hits','Chain Gun: 3 hits','Enemy Flame Jet']},
 {name:'Rail Lance',   tier:2,mount:'armR',ammo:10,cd:55,use:1,kind:'lob',charge:1,dmg:38,blast:40,desc:'Hold to charge: the longer you hold, the farther it lands. Arcs over walls and the shell can be shot down.'},
 {name:'Plasma Cannon',tier:2,mount:'armR',ammo:10,cd:50,use:1,kind:'arcbolt',charge:1,dmg:32,spd:9,desc:'Hold to charge: more charge, more damage (up to double). Unlimited range. Phases through walls up to 3 tiles thick and splinters into 3 shards on the far side.'}
];
const SAFE=60,OVER=92,FLAME_SA=1.5;
const OFS={armL:[32,-11],armR:[32,11],shL:[14,-19],shR:[14,19],rear:[-20,0]};

