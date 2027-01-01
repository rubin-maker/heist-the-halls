// ---------- Game data: everything that needs balancing lives here ----------
const GOAL_BASE = 2e6;

const TYPES = [
  { id:'socks',   name:'Socks',               v:1,   rar:0, s:.62 },
  { id:'sweater', name:'Ugly Christmas Sweater', v:2, rar:0, s:.78 },
  { id:'toy',     name:'Toys',                v:3,   rar:0, s:.85 },
  { id:'brick',   name:'Brick Castle Set',           v:5,   rar:1, s:.95 },
  { id:'console', name:'Game Console',        v:9,   rar:1, s:1.05 },
  { id:'phone',   name:'Smartphone',          v:12,  rar:1, s:.6 },
  { id:'laptop',  name:'Laptop',              v:17,  rar:2, s:.95 },
  { id:'watch',   name:'Luxury Watch',        v:30,  rar:2, s:.55 },
  { id:'diamond', name:'Diamond Jewelry',     v:65,  rar:3, s:.5 },
  { id:'relic',   name:'Rare Collectible',    v:260, rar:4, s:1.3 },
  { id:'mystery', name:'Mystery Box',         v:0,   rar:3, s:1.15 },
];
const RARITY = [
  { name:'Common',    c:'#8d7f8f' },
  { name:'Uncommon',  c:'#1f8a5b' },
  { name:'Rare',      c:'#2f6fd0' },
  { name:'Epic',      c:'#9b3fc4' },
  { name:'Legendary', c:'#e08a00' },
];
const RELICS = ['First-edition fruitcake (1847)','Santa\u2019s original beard','Unopened bean-bag moose','A reindeer\u2019s baby tooth',
  'Signed photo of a snowman','The other partridge','Tinsel from the moon landing','Gold, frankincense AND myrrh combo pack',
  'A tasteful Christmas sweater','The last AA batteries on Earth','Elf union card #0001','A snowman\u2019s backup hat'];
const JACKPOTS = ['A pony. Someone wrapped a pony.','Deed to a small ski resort','A solid gold nutcracker','An entire second Christmas',
  'Grandpa\u2019s crypto password','A cashmere tank cover'];

// weights line up with TYPES
const ZONES = [
  { name:'Maple Cul-de-Sac',     cell:[0,1],  cost:0,      w:[46,30,18,5,1,0,0,0,0,.05,1], loot:4,  tag:'Humble homes. Unlocked doors.' },
  { name:'Candy Cane Court',     cell:[1,0],  cost:350,    w:[22,28,28,14,5,1.5,.4,0,0,.08,1.5], loot:5, tag:'Two-car garages. Two-toy children.' },
  { name:'Snowflake Heights',    cell:[0,-1], cost:3500,   w:[8,14,24,22,14,9,5,1,.1,.12,2], loot:6, tag:'Every kid here has a laptop.' },
  { name:'Silver Bell Estates',  cell:[-1,0], cost:32000,  w:[3,6,14,20,19,16,12,5,1.2,.2,2.5], loot:7, tag:'The snow is imported.' },
  { name:'Billionaires\u2019 Row', cell:[-1,-1], cost:190000, w:[1,2,6,11,16,18,18,14,6,.5,3], loot:8, tag:'The trees have trees.' },
  { name:'Celebrity Gulch',      cell:[1,-1], cost:900000, w:[0,1,3,6,12,18,22,20,10,1.2,4], loot:10, tag:'The paparazzi are also elves.', prestige:1 },
  { name:'North Pole Suburbs',   cell:[-1,1], cost:4e6,    w:[0,0,2,5,9,16,24,24,14,2.5,5], loot:13, tag:'You are robbing Santa\u2019s neighbors.', prestige:2 },
];
const MYSTERY_AVG = 24;
for (const z of ZONES) {
  const t = z.w.reduce((a,b)=>a+b,0);
  z.p = z.w.map(x=>x/t);
  z.avg = z.p.reduce((a,p,i)=>a+p*(TYPES[i].v||MYSTERY_AVG),0);
}

const BRANCHES = [
  { id:'theft', name:'Manual theft', c:'#e5383b' },
  { id:'auto',  name:'Automation',   c:'#1f8a5b' },
  { id:'sell',  name:'SwipeSleigh & resale', c:'#2f6fd0' },
  { id:'power', name:'Special abilities', c:'#9b3fc4' },
  { id:'ops',   name:'Operations',   c:'#c9670a' },
];

// at:[column,row] in the tree. max = levels. g = cost growth per level.
const UPS = [
  // ---- theft
  { id:'hands', b:'theft', n:'Faster Hands', i:'hand', c:5, g:2.7, max:6, at:[0,1], d:'Pick presents up off the ground faster and from farther away.', f:'Sticky fingers, professionally moisturized.' },
  { id:'shoes', b:'theft', n:'Running Shoes', i:'shoe', c:14, g:3.2, max:4, at:[1,0], req:{hands:1}, d:'Run 24% faster and kick up snow.', f:'Light-up soles. Terrible for stealth.' },
  { id:'bag', b:'theft', n:'Bigger Backpack', i:'sack', c:18, g:3, max:6, at:[1,1], req:{hands:1}, d:'Carry 65% more presents.', f:'Your spine files a complaint.' },
  { id:'crow', b:'theft', n:'Candy Cane Crowbar', i:'crowbar', c:45, g:3.4, max:4, at:[1,2], req:{hands:1}, d:'Break into houses 50% faster.', f:'Pepper-mint condition.' },
  { id:'double', b:'theft', n:'Double Grabbing', i:'hands2', c:160, g:7, max:3, at:[2,1], req:{hands:2}, d:'Grab one extra present at a time.', f:'You had two hands this whole time.' },
  { id:'list1', b:'theft', n:'Stolen Naughty List', i:'scroll', c:260, g:6, max:4, at:[2,2], req:{crow:1}, d:'+35% presents from every break-in.', f:'He checked it twice. You only needed once.' },
  { id:'magnet', b:'theft', n:'Present Magnet', i:'magnet', c:700, g:5, max:4, at:[2,0], req:{shoes:1}, d:'Presents slide toward you from farther away.', f:'Works on ribbon. Science is baffled.' },
  { id:'treex', b:'theft', n:'Entire Tree Extraction', i:'tree', c:3800, g:1, max:1, at:[3,2], req:{list1:1}, d:'Walk up to a decorated tree and rip it out, roots and all.', f:'Lights still on.' },
  { id:'vac', b:'theft', n:'Industrial Gift Vacuum', i:'vacuum', c:12000, g:1, max:1, at:[3,1], req:{double:1,magnet:1}, d:'Strap on a vacuum. Triples grab speed and adds reach.', f:'Rated for one (1) entire Christmas.' },
  { id:'rocket', b:'theft', n:'Rocket Boots', i:'rocket', c:26000, g:4, max:2, at:[3,0], req:{shoes:3}, d:'Run 30% faster with actual flames.', f:'The snow had it coming.' },
  { id:'pocket', b:'theft', n:'Pocket Dimension Sack', i:'portal', c:34000, g:6, max:2, at:[4,1], req:{vac:1,bag:4}, d:'Carry 5x more presents.', f:'Do not put the sack inside the sack.' },
  { id:'house', b:'theft', n:'Whole-House Suction', i:'house', c:90000, g:1, max:1, at:[4,2], req:{treex:1,vac:1}, d:'Vacuum an entire house in one slurp for 3x loot.', f:'The curtains go too.' },

  // ---- automation
  { id:'elf', b:'auto', n:'Helper Elves', i:'elf', c:60, g:1.6, max:10, at:[0,1], d:'Hire an elf who steals presents for you.', f:'Paid entirely in cocoa and grudges.' },
  { id:'espresso', b:'auto', n:'Elf Espresso', i:'cocoa', c:450, g:6, max:3, at:[1,0], req:{elf:2}, d:'Elves work 60% faster.', f:'They no longer blink.' },
  { id:'bot', b:'auto', n:'Robotic Gift Collectors', i:'robot', c:1000, g:1.55, max:8, at:[1,1], req:{elf:3}, d:'Deploy a robot that catapults gifts to HQ.', f:'Beep beep, ho ho.' },
  { id:'ware', b:'auto', n:'Automated Warehouse', i:'warehouse', c:1200, g:5.5, max:5, at:[1,2], req:{elf:2}, d:'4x warehouse space and 20% faster listings.', f:'Smells like pine and tax evasion.' },
  { id:'ml', b:'auto', n:'Machine Yearning', i:'chip', c:9000, g:6, max:2, at:[2,0], req:{bot:2}, d:'Robots collect 70% faster.', f:'They dream of electric sheep plushies.' },
  { id:'van', b:'auto', n:'Autonomous Vans', i:'van', c:9000, g:1.6, max:6, at:[2,1], req:{bot:2}, d:'Self-driving vans loop the neighborhood.', f:'Never uses a turn signal.' },
  { id:'belt', b:'auto', n:'Present Conveyor Belts', i:'belt', c:20000, g:3, max:4, at:[2,2], req:{ware:1,bot:3}, d:'Sky-high belts. All automation runs 15% faster.', f:'Zoning board said no. Belt said yes.' },
  { id:'drone', b:'auto', n:'Gift-Collecting Drones', i:'drone', c:24000, g:1.5, max:10, at:[3,1], req:{van:2}, d:'Drones airlift presents over the rooftops.', f:'Air superiority over the cul-de-sac.' },
  { id:'swarm', b:'auto', n:'Swarm Intelligence', i:'swarm', c:120000, g:3.5, max:2, at:[4,0], req:{drone:3}, d:'Drones collect 50% faster.', f:'They voted. You are still in charge. For now.' },
  { id:'tower', b:'auto', n:'Neighborhood Vacuum Towers', i:'tower', c:90000, g:1.75, max:5, at:[4,1], req:{drone:3,belt:1}, d:'A giant vacuum tower drains a whole neighborhood.', f:'Pets are asked to stay indoors.' },
  { id:'mother', b:'auto', n:'Fully Automated Christmas Extraction', i:'ufo', c:400000, g:1, max:1, at:[5,1], req:{tower:2}, d:'An extraction airship boosts all automation by 60%.', f:'Christmas is now a subscription service.' },

  // ---- resale
  { id:'fast', b:'sell', n:'Faster Listings', i:'bolt', c:26, g:2.9, max:6, at:[0,1], d:'List and sell presents 60% faster.', f:'Copy. Paste. Profit.' },
  { id:'photo', b:'sell', n:'Better Photography', i:'camera', c:70, g:4.4, max:5, at:[1,0], req:{fast:1}, d:'+15% resale price.', f:'Now with a second lamp.' },
  { id:'app', b:'sell', n:'Sell-From-Anywhere App', i:'phone', c:750, g:1, max:1, at:[1,2], req:{fast:2}, d:'Your sack slowly sells itself while you steal.', f:'You have 1,204 unread messages.' },
  { id:'prem', b:'sell', n:'Premium Seller Account', i:'badge', c:2000, g:1, max:1, at:[2,0], req:{photo:2}, d:'+30% resale price and a very official badge.', f:'Top rated. Wanted in nine states.' },
  { id:'auction', b:'sell', n:'Automated Auctions', i:'gavel', c:6500, g:5, max:3, at:[2,1], req:{fast:2,photo:1}, d:'More items spark bidding for 5x their price.', f:'SOLD to grandma_sniper_52.' },
  { id:'bulk', b:'sell', n:'Bulk Shipping', i:'truck', c:9000, g:4.5, max:4, at:[2,2], req:{fast:3}, d:'List and sell 2.2x faster.', f:'The post office knows you by name.' },
  { id:'scarce', b:'sell', n:'Artificial Scarcity', i:'sign', c:26000, g:3.6, max:3, at:[3,1], req:{auction:1}, d:'+20% resale price. \u201cONLY 1 LEFT!\u201d', f:'There are 40,000 left.' },
  { id:'collect', b:'sell', n:'Collector Pricing', i:'gem', c:45000, g:4, max:2, at:[3,0], req:{prem:1}, d:'Rare, epic and legendary finds sell for 50% more.', f:'\u201cVintage.\u201d (Tuesday.)' },
  { id:'gouge', b:'sell', n:'Holiday Price Gouging', i:'tag', c:130000, g:2.8, max:3, at:[4,1], req:{scarce:1,collect:1}, d:'+22% resale price.', f:'It is what the market will bear. And the bear is crying.' },

  // ---- abilities
  { id:'a_speed', b:'power', n:'Super Speed', i:'speed', c:130, g:1, max:1, at:[0,0], d:'Ability: run and grab at double speed for 10s.', f:'Fueled by gingerbread.' },
  { id:'a_freeze', b:'power', n:'Freeze Time', i:'freeze', c:380, g:1, max:1, at:[1,0], req:{a_speed:1}, d:'Ability: stop the world for 8s. Instant break-ins, presents restock.', f:'Everyone\u2019s cocoa stays hot.' },
  { id:'a_double', b:'power', n:'Double Resale Value', i:'x2', c:1200, g:1, max:1, at:[1,1], req:{a_speed:1}, d:'Ability: everything sells for double for 15s.', f:'Limited time offer, forever.' },
  { id:'a_nuke', b:'power', n:'Instant Neighborhood Collection', i:'burst', c:12000, g:1, max:1, at:[2,0], req:{a_freeze:1}, d:'Ability: grab every present in every open neighborhood.', f:'Ding dong. No one is home. Neither are the gifts.' },
  { id:'a_miracle', b:'power', n:'Christmas Miracle', i:'star', c:36000, g:1, max:1, at:[2,1], req:{a_double:1}, d:'Ability: all income x3 for 12s.', f:'Technically still a miracle.' },
  { id:'a_tornado', b:'power', n:'Present Tornado', i:'tornado', c:75000, g:1, max:1, at:[3,0], req:{a_nuke:1}, d:'Ability: a tornado rampages through town, sucking up gifts for 12s.', f:'Category: Merry.' },
  { id:'cool', b:'power', n:'Shorter Naps', i:'clock', c:5000, g:5.5, max:3, at:[2,2], req:{a_double:1}, d:'Abilities recharge 18% faster.', f:'Sleep is for the nice list.' },
  { id:'dur', b:'power', n:'Extra Batteries', i:'battery', c:12000, g:5, max:3, at:[3,1], req:{a_miracle:1}, d:'Abilities last 25% longer.', f:'Batteries WERE included.' },

  // ---- operations
  { id:'z1', b:'ops', n:'Unlock Candy Cane Court', i:'key', zone:1, max:1, at:[0,1] },
  { id:'z2', b:'ops', n:'Unlock Snowflake Heights', i:'key', zone:2, max:1, at:[1,1], req:{z1:1} },
  { id:'z3', b:'ops', n:'Unlock Silver Bell Estates', i:'key', zone:3, max:1, at:[2,1], req:{z2:1} },
  { id:'z4', b:'ops', n:'Unlock Billionaires\u2019 Row', i:'key', zone:4, max:1, at:[3,1], req:{z3:1} },
  { id:'z5', b:'ops', n:'Unlock Celebrity Gulch', i:'key', zone:5, max:1, at:[4,1], req:{z4:1}, prestige:1 },
  { id:'z6', b:'ops', n:'Unlock North Pole Suburbs', i:'key', zone:6, max:1, at:[5,1], req:{z5:1}, prestige:2 },
  { id:'luck', b:'ops', n:'Lucky Mistletoe', i:'mistletoe', c:350, g:5.5, max:4, at:[1,0], req:{z1:1}, d:'Golden presents and rare finds show up 45% more often.', f:'Hang it over someone else\u2019s gifts.' },
  { id:'restock', b:'ops', n:'Fake Delivery Notices', i:'mail', c:1100, g:5.5, max:4, at:[1,2], req:{z1:1}, d:'Houses and yards restock 30% faster.', f:'\u201cSorry we missed you! Please buy more.\u201d' },
  { id:'night', b:'ops', n:'Night Shift', i:'moon', c:3000, g:5, max:3, at:[2,0], req:{luck:1}, d:'Earn more, for longer, while the game is closed.', f:'Crime never sleeps. It does nap.' },
  { id:'radar', b:'ops', n:'Festive Radar', i:'radar', c:14000, g:5, max:2, at:[2,2], req:{restock:1}, d:'Bonus events last 35% longer and pay 25% more.', f:'Tracks sleighs, sales and snacks.' },

  // ---- prestige-only toys
  { id:'mech', b:'ops', n:'Reindeer Mech', i:'mech', c:150000, g:1, max:1, at:[3,2], req:{radar:1}, prestige:1, d:'Pilot a stomping reindeer mech. Triple grab speed, double sack.', f:'Its nose is a targeting laser.' },
  { id:'hole', b:'ops', n:'Black Hole Stocking', i:'portal', c:600000, g:3, max:3, at:[4,2], req:{mech:1}, prestige:1, d:'A tiny singularity. All automation +60%.', f:'Hung by the chimney with extreme care.' },
  { id:'laser', b:'ops', n:'Orbital Tinsel Laser', i:'laser', c:2.5e6, g:3, max:3, at:[5,2], req:{hole:1}, prestige:2, d:'Lasers wrap things in tinsel from space. +75% resale price.', f:'Visible from the North Pole. That is the point.' },
];
const UP = {};
for (const u of UPS) {
  if (u.zone !== undefined) { const z = ZONES[u.zone]; u.c = z.cost; u.g = 1; u.d = 'Open a wealthier neighborhood with better loot.'; u.f = z.tag; }
  UP[u.id] = u;
}

const ABILITIES = [
  { id:'speed',   up:'a_speed',   n:'Super speed',  i:'speed',   dur:10, cd:45,  c:'#2f6fd0' },
  { id:'freeze',  up:'a_freeze',  n:'Freeze time',  i:'freeze',  dur:8,  cd:70,  c:'#3aa6c9' },
  { id:'double',  up:'a_double',  n:'Double value', i:'x2',      dur:15, cd:80,  c:'#1f8a5b' },
  { id:'nuke',    up:'a_nuke',    n:'Grab it all',  i:'burst',   dur:0,  cd:75,  c:'#e5383b' },
  { id:'miracle', up:'a_miracle', n:'Miracle',      i:'star',    dur:12, cd:110, c:'#e08a00' },
  { id:'tornado', up:'a_tornado', n:'Tornado',      i:'tornado', dur:12, cd:90,  c:'#9b3fc4' },
];

const EVENTS = [
  { id:'santa',   n:'Santa restocks!',        t:'Replacement presents are falling from the sky. How thoughtful.', dur:18, good:1 },
  { id:'bidding', n:'Bidding war!',           t:'Two grandmas want the same socks. Sales pay x3.', dur:20, good:1 },
  { id:'party',   n:'Neighborhood party!',    t:'Everyone is dancing. Nobody is watching. Break-in loot x3.', dur:28, good:1 },
  { id:'blizzard',n:'Blizzard!',              t:'You run slower, but snowed-in shoppers pay +60%.', dur:22 },
  { id:'malf',    n:'Warehouse malfunction!', t:'The warehouse is launching presents everywhere. Catch them!', dur:16, good:1 },
  { id:'strike',  n:'Elf strike!',            t:'The elves want better cocoa. Visit the picket line to settle.', dur:30 },
  { id:'frenzy',  n:'Holiday shopping frenzy!', t:'Resale prices tripled!', dur:20, good:1 },
  { id:'deer',    n:'Golden reindeer loose!', t:'Catch it for a jackpot.', dur:26, good:1 },
];

const PERMS = [
  { id:'p_money',  n:'Old Money',       i:'cash',   c:1, max:3, d:'Start each Christmas with cash: $500, $5K, then $50K.' },
  { id:'p_hands',  n:'Muscle Memory',   i:'hand',   c:1, max:3, d:'Grab speed and sack size +50%.' },
  { id:'p_elves',  n:'Loyal Elves',     i:'elf',    c:2, max:3, d:'Start with 2 free elves, and all automation +20%.' },
  { id:'p_price',  n:'Veteran Seller',  i:'badge',  c:2, max:5, d:'Resale prices +30%.' },
  { id:'p_luck',   n:'Golden Touch',    i:'star',   c:2, max:3, d:'Golden presents and jackpots are twice as common.' },
  { id:'p_time',   n:'Time Dilation',   i:'clock',  c:3, max:2, d:'Abilities recharge 20% faster.' },
  { id:'p_sleep',  n:'Professional Napper', i:'moon', c:2, max:2, d:'Offline earnings doubled.' },
  { id:'p_skin',   n:'General\u2019s Gold Uniform', i:'medal', c:4, max:1, d:'A solid gold helmet. Income +25% from pure confidence.' },
];

// Who he is and who sent him. Shown the first time you press Play, or from the Intro button.
const INTRO = [
  { pic:'badge',  t:'Meet Sergeant Swipe', d:'He looks like a burglar, but he is a soldier on a mission.' },
  { pic:'flag',   t:'The Grabistan Gift Force', d:'That is his army. Grabistan is a tiny country where nobody ever gets presents.' },
  { pic:'scroll', t:'His orders', d:'General Grabb sent him here to do two things: take every present, and stop Santa.' },
];
const LINES = {
  grab: ['Hey! That\u2019s Timmy\u2019s!','Is that MY brick castle?','Honey? HONEY?','I had the receipt!','Not the air fryer!','Those are just decorative!','I\u2019m telling Santa!','Take the fruitcake. Please.'],
  house:['WHERE is the piano?!','The cat was in that box!','We JUST wrapped those!','They took the stockings too!','At least they left the socks. Oh.'],
  idle: ['Lovely night for it.','Is that a tank?','Whose army is that?','Is that the flag of Grabistan?','HOA will hear about this.','Merry Chr\u2014 wait.','Why are there so many vans?','I love this neighborhood.','Did that drone just wave?'],
  freeze:['\u2026','(frozen)'],
  kids: ['WAAAAAH!','MOMMYYYY!','You\u2019re not Santa!','I was GOOD this year!','It had my NAME on it!','He took my BRICK CASTLE!','That was from GRANDMA!','WAAAH! WAAAAAH!','I\u2019m telling the INTERNET!','My therapist will hear about this!','Not the PUPPY one!','I ate all my BROCCOLI!'],
  santa:['Ho ho OW!','Is that a SNOWBALL?','Grabistan isn\u2019t even on my route!','Right down my collar!','My good coat!','Nice arm! OW!','Seven?! How many ARE there?','EIGHT! I\u2019m telling Mrs. Claus!'],
  party:['WOOOO!','This is my song!','Conga line!'],
};
const HQ_STAGES = [
  { at:0,     n:'A tent and a dream' },
  { at:60,    n:'Suspicious garage' },
  { at:900,   n:'Actual warehouse' },
  { at:7000,  n:'Fortified compound' },
  { at:40000, n:'Forward operating base' },
  { at:180000,n:'Tank division' },
  { at:650000,n:'Anti-Santa command' },
];
