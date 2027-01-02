// The people, the needs, the traits, the thought traps. Everyone here is invented.
const F = { female: true };
export const CAST = {
  odessa: { n: 'Miss Odessa', full: 'Odessa Bright', av: 'ruth', ...F, h: 1.62, role: 'Forty-one years on this street', home: 'odessa' },
  tone: { n: 'Tone', full: 'Anthony "Tone" Mercer', av: 'w3', role: 'Barber. Everybody\'s big brother' },
  pastor: { n: 'Pastor Grant', full: 'Pastor Ellis Grant', av: 'ellis', role: 'New Hope Church' },
  tasha: { n: 'Tasha', full: 'Tasha Coleman', av: 'tasha', ...F, role: 'Your ministry partner. Safety lead' },
  walt: { n: 'Walt', full: 'Walter Dean Hill', av: 'walter', role: 'Lives in the blue tent. Army, 1983 to 1991' },
  slim: { n: 'Slim', full: 'Curtis "Slim" Avery', av: 'slim', role: 'Lives in the green tent' },
  jo: { n: 'Ms. Jo', full: 'Joanne Pruitt', av: 'stranger', ...F, h: 1.64, role: 'Runs the camp kitchen' },
  skye: { n: 'Skye', full: 'Skye Larkin', av: 'renee', ...F, h: 1.66, role: 'Nineteen. Aged out of foster care' },
  malik: { n: 'Malik', full: 'Malik Boyd', av: 'dre', role: 'Makes beats. Twenty-three' },
  jaylen: { n: 'Jaylen', full: 'Jaylen Price', av: 'jaylen', role: 'Coaches the little ones' },
  haddad: { n: 'Mr. Haddad', full: 'Sami Haddad', av: 'w7', role: 'Owns Mercy Food Mart' },
  denise: { n: 'Denise', full: 'Denise Okoro', av: 'okafor', ...F, role: 'Case manager, Carver Commons' },
  imani: { n: 'Nurse Imani', full: 'Imani Wells, RN', av: 'nurse', ...F, role: 'Clinic nurse, Carver Commons' },
  keisha: { n: 'Keisha', full: 'Keisha Barnes', av: 'w6', ...F, role: 'Nia\'s mom. Works doubles' },
  nia: { n: 'Nia', full: 'Nia Barnes', av: 'nia', ...F, h: 1.38, kid: 1, role: 'Nine. Wants to be a vet' },
  micah: { n: 'Micah', full: 'Micah', av: 'micah', h: 1.42, kid: 1, role: 'Ten. Never loses at tag' },
  danny: { n: 'Danny', full: 'Daniel Reyes', av: 'danny', role: 'Redfield State. Home soon' },
  chaplain: { n: 'Chaplain Whitfield', full: 'Chaplain Lorraine Whitfield', av: 'judge', ...F, role: 'Redfield State' },
  officer: { n: 'Officer Bell', full: 'Officer Bell', av: 'cop', role: 'Front gate, Redfield State' },
  boone: { n: 'Boone', full: 'Hank Boone', av: 'boone', role: 'Boone Concrete. Hires second chances' },
  carol: { n: 'Carol', full: 'Carol Whitcomb', av: 'carol', ...F, h: 1.66, role: 'Leads a visiting church team' },
  ray: { n: 'Ray', full: 'Ray', av: 'w5', role: 'Having a hard day' },
  loretta: { n: 'Sister Loretta', full: 'Loretta James', av: 'loretta', ...F, role: 'New Hope choir. Prays for you by name' },
  // walkers
  v1: { n: 'Visitor', av: 'w2', ...F, extra: 1 }, v2: { n: 'Visitor', av: 'w1', extra: 1 }, a1: { n: 'Neighbor', av: 'w8', ...F, extra: 1 }, a2: { n: 'Neighbor', av: 'worker', ...F, extra: 1 }, a3: { n: 'Neighbor', av: 'pike', ...F, extra: 1 }, a4: { n: 'Neighbor', av: 'alvarez', ...F, extra: 1 }, a5: { n: 'Neighbor', av: 'lottie', ...F, h: 1.62, extra: 1 },
  p1: { n: 'Brother in the circle', av: 'w1', extra: 1 }, p2: { n: 'Brother in the circle', av: 'marcus', extra: 1 }, p3: { n: 'Brother in the circle', av: 'luis', extra: 1 }, p4: { n: 'Brother in the circle', av: 'kyle', extra: 1 }, p5: { n: 'Brother in the circle', av: 'w5', extra: 1 }
};
export const PLAYERS = [['marcus', 0, 'Marcus'], ['tish', 1, 'Tish'], ['luis', 0, 'Luis'], ['priya', 1, 'Priya'], ['sam', 0, 'Sam'], ['bea', 1, 'Bea'], ['kyle', 0, 'Kyle'], ['w4', 1, 'Anna'], ['clerk', 0, 'Vince'], ['w8', 1, 'Simone'], ['w1', 0, 'Greg'], ['w2', 1, 'Rachel']];

// name, icon, points lost per hour, what low looks like
export const NEEDS = {
  hunger: ['Hunger', 'food', 5.2, 'Hungry'], bladder: ['Bladder', 'drop', 7, 'Needs a bathroom'], energy: ['Energy', 'bed', 5, 'Tired'], hygiene: ['Hygiene', 'shower', 3.6, 'Needs a shower'],
  social: ['Social', 'social', 2.6, 'Lonely'], fun: ['Fun', 'ball', 3.4, 'Worn thin'], spirit: ['Spirit', 'spirit', 2.8, 'Running on empty'], peace: ['Peace', 'leaf', 1.2, 'Carrying too much']
};
export const SKILLS = { listen: ['Listening', 'Open questions, reflecting, silence'], dignity: ['Dignity', 'Doing with, not for'], street: ['Street wisdom', 'Safety, limits, reading a room'], prayer: ['Prayer', 'Praying with your eyes open'], cook: ['Hospitality', 'Food, tables, open doors'], create: ['Creative bridge', 'Music, murals, whatever is in your hands'], organize: ['Partnership', 'Working with who is already here'] };
export const TRAITS = {
  listener: ['Good Listener', 'Conversations build trust faster.', 'ask'], prayerful: ['Prayerful', 'Spirit drains slower.', 'spirit'], night: ['Night Owl', 'Energy drains slower after dark.', 'moon'], cook: ['Cook', 'Meals fill people up more.', 'food'],
  beenthere: ['Been There', 'You have a record or a recovery story. Hard rooms open up sooner.', 'key'], organized: ['Organized', 'Projects finish faster.', 'check'], outgoing: ['Outgoing', 'Being with people fills you up.', 'social'], steady: ['Steady', 'Hard moments take less out of you.', 'shield']
};
export const HANDS = { clippers: ['Clippers', 'cut'], skillet: ['A skillet', 'food'], mic: ['A microphone', 'mic'], ball: ['A basketball', 'ball'], wrench: ['A wrench', 'work'], brush: ['A paintbrush', 'brush'] };

export const ITEMS = { water: ['Water', '💧', 1], socks: ['Clean socks', '🧦', 3], kit: ['Hygiene kit', '🧼', 5], snack: ['Soft snacks', '🍌', 2], groceries: ['Bag of groceries', '🛍️', 18], coffee: ['Hot coffee', '☕', 2], card: ['Resource cards', '📇', 0], meal: ['Home-cooked plate', '🍲', 0], pack: ['Care kit', '🎒', 0], naloxone: ['Naloxone', '✚', 0], bus: ['Bus pass', '🎫', 4], net: ['Basketball nets', '🏀', 20], phone: ['Prepaid phone', '📱', 30] };

// from "Flip the Script: 10 Thought Traps That Burn Out Good People"
export const TRAPS = {
  savior: ['The Savior Trap', 'If I don\'t fix this, nobody will.', 'Jesus is the Savior. I get to be part of what He is already doing.', 'John 15:5'],
  score: ['The Scoreboard', 'Only three people came. We failed.', 'I\'m called to be faithful. Every number is a person.', '1 Corinthians 4:2'],
  all: ['All-or-Nothing', 'He relapsed. It was all a waste.', 'Change is a process. Love is never wasted.', 'Galatians 6:9'],
  mind: ['The Mind-Reader', 'They don\'t want me here.', 'I don\'t know that until I ask and listen.', 'James 1:19'],
  fortune: ['The Fortune-Teller', 'Nothing will ever change on this street.', 'I can plan wisely and trust God with tomorrow.', 'Proverbs 22:3'],
  label: ['The Label', 'Those people always do this.', 'This is one person, made in the image of God. What\'s their name?', 'Genesis 1:27'],
  imposter: ['The Imposter', 'With my past, who am I to do this?', 'What I survived may be the very thing that lets me sit with somebody.', '2 Corinthians 5:17'],
  should: ['The Should', 'If I had real faith, I wouldn\'t need rest.', 'Jesus told tired workers to come away and rest.', 'Mark 6:31'],
  spot: ['The Spotlight', 'People need to see this. Get the camera.', 'Love doesn\'t need an audience. Names before photos.', 'Matthew 6:1'],
  bitter: ['Bitterness', 'They used me. I\'m done with everybody.', 'I can name the hurt, set a limit, and still forgive.', 'Ephesians 4:31-32']
};

export const MODULES = [
  ['The Calling', 'Luke 4:18', 'You were sent here. Start by noticing.'], ['The Heart', 'Matthew 20:28', 'Lead with a towel, not a title.'], ['Dignity', 'Micah 6:8', 'People, not projects.'], ['The Outreach', 'James 1:19', 'Plan it right. Then sit down.'],
  ['Neighbors and Partners', 'Jeremiah 29:7', 'Love what\'s already there.'], ['Safety', 'Matthew 10:16', 'Wise and gentle, both.'], ['The People', 'Matthew 25:35-36', 'Every number is a person.'], ['The Long Haul', 'Galatians 6:9', 'They remember who came back.']
];

// real-world missions that go with each chapter. a = the assignment, w = how to do it wisely
export const FIELD = [
  ['Walk one block. Name three beautiful things before one broken thing.', 'Daylight. Take a friend. Phone in your pocket.'], ['Do one thing this week nobody will ever thank you for. Tell no one.', 'Sweep, wash, carry, cover a shift.'], ['Take one thing you do FOR somebody. This week, do it WITH them.', 'Ask first: "Want to do this together?"'], ['Have one real conversation. Two follow-up questions before you say anything about yourself.', 'Public place, eye level, phone away.'],
  ['Visit one person already serving your neighborhood. Ask, "How can I support what you\'re already doing?"', 'Go to learn, not to pitch.'], ['Write your safety plan: who knows where you are, when you check in, when you leave.', 'Never go alone.'], ['Learn one new name. Write it down. Use it next time.', 'Names before photos.'], ['Take one full day off. No ministry calls. Tell your people ahead of time.', 'Mark 6:31.']
];
export const LINKS = { umu: 'https://www.carljamal.com/urban-missionary-university', course: 'https://www.carljamal.com/challenge-page/urban-missionary-101', training: 'https://www.carljamal.com/training', book: 'https://www.carljamal.com/books', site: 'https://www.carljamal.com', field: 'https://www.carljamal.com/in-the-field' };
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// where everybody is, hour by hour: [from hour, spot, what they are doing]. The first entry also covers the hours before it.
export const DAYPLAN = {
  odessa: [[0, 'odin', 'off'], [7, 'odporch', 'sit'], [12, 'odtable', 'eat'], [13, 'odporch', 'sit'], [20, 'odin', 'sit'], [22, 'odin', 'off']],
  tone: [[0, 'barberfront', 'off'], [8.5, 'barbercut', 'cut'], [12.5, 'barberfront', 'phone'], [13.2, 'barbercut', 'cut'], [18.5, 'courtside', 'stand'], [21, 'barberfront', 'off']],
  pastor: [[0, 'chsteps', 'off'], [7.5, 'chbroom', 'sweep'], [10, 'chtable', 'write'], [13, 'chsteps', 'stand'], [16, 'corner', 'stand'], [18, 'chtable', 'write'], [21, 'chsteps', 'off']],
  tasha: [[0, 'chaisle', 'off'], [8, 'chtable2', 'box'], [12, 'cmtable', 'eat'], [14, 'chtable2', 'box'], [17, 'courtside2', 'stand'], [21.5, 'chaisle', 'off']],
  walt: [[0, 'camp3', 'off'], [6.5, 'camp1', 'sit'], [11, 'cmtable2', 'eat'], [13, 'parkbench2', 'sit'], [16.5, 'camp1', 'sit'], [23, 'camp3', 'off']],
  slim: [[0, 'camp4', 'off'], [9, 'camp5', 'stand'], [13, 'busstop2', 'phone'], [16, 'camp2', 'sit'], [23.5, 'camp4', 'off']],
  jo: [[0, 'camp4', 'off'], [7, 'campkitchen', 'cook'], [11.5, 'camp6', 'stand'], [16, 'campkitchen', 'cook'], [20, 'camp6', 'stand'], [22.5, 'camp4', 'off']],
  skye: [[0, 'cmseat', 'off'], [9, 'cmseat', 'phone'], [13, 'storefront2', 'stand'], [16, 'parkpath', 'phone'], [18.5, 'busbench', 'sit'], [23, 'cmseat', 'off']],
  malik: [[0, 'boothdesk', 'off'], [11, 'storefront', 'phone'], [13.5, 'boothdesk', 'type'], [18, 'courtside3', 'stand'], [20, 'boothdesk', 'type'], [24, 'boothdesk', 'off']],
  jaylen: [[0, 'courtA', 'off'], [9, 'courtA', 'ball'], [12.5, 'storefront3', 'stand'], [15, 'courtA', 'ball'], [21, 'courtA', 'off']],
  haddad: [[0, 'storekeep', 'off'], [6.5, 'storekeep', 'stand'], [22.5, 'storekeep', 'off']],
  denise: [[0, 'cmdesk', 'off'], [8, 'cmdesk', 'stand'], [17.5, 'cmdesk', 'off']],
  imani: [[0, 'clinic', 'off'], [8.5, 'clinic', 'write'], [17, 'clinic', 'off']],
  keisha: [[0, 'playground2', 'off'], [7, 'busstop', 'stand'], [9, 'storecust', 'off'], [15.5, 'playground2', 'stand'], [19, 'cookout', 'stand'], [20.5, 'playground2', 'off']],
  nia: [[0, 'playground', 'off'], [15, 'playground', 'stand'], [17, 'courtB', 'stand'], [19, 'picnic2', 'sit'], [20.5, 'playground', 'off']],
  micah: [[0, 'courtB', 'off'], [15, 'courtC', 'stand'], [18, 'playground3', 'stand'], [20, 'courtB', 'off']],
  loretta: [[0, 'chseat1', 'off'], [10, 'chseat1', 'sit'], [12, 'odporch3', 'stand'], [15, 'chseat1', 'off']],
  boone: [[0, 'storecust', 'off'], [6.5, 'storecust', 'stand'], [7.6, 'storecust', 'off'], [12, 'barberwait', 'sit'], [13, 'storecust', 'off']],
  a1: [[0, 'cmfront', 'off'], [8, 'busstop3', 'phone'], [9, 'cmfront', 'off'], [17.5, 'storeaisle', 'stand'], [19, 'cmfront', 'off']], a2: [[0, 'school', 'off'], [7.5, 'school', 'stand'], [15.5, 'busbench', 'sit'], [17, 'school', 'off']],
  a3: [[0, 'storefront2', 'off'], [10, 'parkpath', 'stand'], [12, 'storeaisle', 'stand'], [13.5, 'barberwait2', 'off']], a4: [[0, 'busstop3', 'off'], [7, 'busstop3', 'phone'], [9, 'cmseat2', 'write'], [12, 'busstop3', 'off'], [17, 'busbench2', 'phone'], [18.5, 'busstop3', 'off']], a5: [[0, 'chseat3', 'off'], [9, 'storefront', 'stand'], [10.5, 'chseat3', 'sit'], [13, 'chseat3', 'off']]
};
