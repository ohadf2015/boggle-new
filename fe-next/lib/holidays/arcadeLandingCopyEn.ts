import type { ArcadeGameCopy, ArcadeLandingCopy } from './arcadeLandingCopyTypes';
import type { ArcadeGameId } from './arcade/games';

const GAMES: Record<ArcadeGameId, ArcadeGameCopy> = {
  latke: {
    name: 'Latke Flip',
    blurb: 'Flip each latke the moment it turns golden. Wait too long and it burns.',
    how: 'Tap a latke when its ring hits the gold band.',
  },
  spin: {
    name: 'Dreidel Spin-Off',
    blurb: 'Flick your dreidel into the ring, ram the others and be the last one spinning. Land on gimel for gelt.',
    how: 'Swipe hard to launch, then tap a rival to ram it.',
  },
  catch: {
    name: 'Sufganiyah Catch',
    blurb: 'Slide the plate to catch falling jelly doughnuts and dodge the burnt latkes.',
    how: 'Slide the plate left and right.',
  },
  presents: {
    name: 'Present Stack',
    blurb: "Drop swinging gifts onto Santa's sleigh and build the tallest tower before it topples.",
    how: 'Tap to drop the gift onto the stack.',
  },
  splat: {
    name: 'Snowball Splat',
    blurb: 'Throw snowballs at the elves and the sneaky gremlin popping out of the snow forts. Just don’t hit the mascot.',
    how: 'Tap or flick where you want to throw.',
  },
  dash: {
    name: 'Sleigh Dash',
    blurb: 'Fly the sleigh over the rooftops, grab the gifts and dodge the owls and chimney smoke.',
    how: 'Hold to fly up, let go to glide down.',
  },
};

const SHARED = {
  dateLocale: 'en-US',
  mascotLabel: 'Tap the mascot',
  seconds: '{n} sec',
  onePhone: 'Pass the phone',
  bigScreen: 'Big screen + phones',
  playOnTv: 'Play on the TV',
  ctaOffHref: '/multiplayer',
  ctaOff: 'Play the word game now',
  relatedTitle: 'More holiday games on LexiClash',
  faqTitle: 'Questions parents and teachers ask',
  games: GAMES,
} as const;

const hanukkahKids: ArcadeLandingCopy = {
  ...SHARED,
  answer:
    'LexiClash has three free Hanukkah games for kids: Dreidel Spin-Off, Latke Flip and Sufganiyah Catch. Each round takes about a minute, they run in any phone, tablet or laptop browser, and kids can play without an account. Play alone, pass one phone around the family, or put Sufganiyah Catch on the TV and let everyone join from their own phone.',
  liveBadge: 'Open now for Hanukkah, until {end}',
  soonBadge: 'Opens with the first candle on {start}',
  offBanner: 'The Hanukkah games come back on {start}. The word game is open all year.',
  offUnknown: 'The Hanukkah games come back next Hanukkah. The word game is open all year.',
  ctaPlay: 'Spin the dreidel',
  ctaGame: 'spin',
  ctaTv: 'Play on the TV with everyone',
  gamesTitle: 'Three Hanukkah games, one minute each',
  gamesBody: 'Tap a game to start. No download, no sign-up.',
  gamesOff: 'Opens with the first candle, {start}',
  holidayHeading: { hanukkah: 'Hanukkah games' },
  stepsTitle: 'How to play with the whole family',
  steps: [
    { title: 'Pick a game', body: 'Every game starts in one tap and lasts about a minute, so even little kids keep up.' },
    { title: 'Add the players', body: 'Choose how many are playing and type their names. Everyone takes a turn on the same phone.' },
    { title: 'Crown the winner', body: 'The podium shows who scored the most. Play again for a rematch, or try the next game.' },
  ],
  related: [
    { href: '/hanukkah-word-game', label: 'Hanukkah word game: light a candle every night' },
    { href: '/christmas-games-for-kids', label: 'Christmas games for kids' },
    { href: '/holiday-classroom-games', label: 'Holiday games for the classroom' },
    { href: '/daily', label: "Today's daily word challenge" },
  ],
  faqs: [
    { q: 'Are these Hanukkah games free?', a: 'Yes. All three games are free in the browser and there is nothing to buy. Signing in is optional and only saves coins for the holiday track.' },
    { q: 'What age are they for?', a: 'They suit kids from about 5 up, because none of them needs reading to play. Younger kids enjoy playing as a team with a grown-up on the same phone.' },
    { q: 'Can we play together on the TV?', a: 'Yes. Open Sufganiyah Catch on the TV or a laptop, choose the big-screen mode, and up to 8 players scan the code and play from their own phones at the same time.' },
    { q: 'Do they work on phones and tablets?', a: 'Yes. They run in any modern browser on phones, tablets and computers. There is no app to install.' },
    { q: 'Is there a Hanukkah word game too?', a: 'Yes. LexiClash itself is a word game, and during Hanukkah every night you play lights a candle on the menorah, with gelt tiles hidden on the board.' },
  ],
  whenQ: 'When can we play the Hanukkah games?',
  whenA: 'The Hanukkah arcade opens on {start}, the first night, and stays open until {end}.',
  whenUnknown: 'The Hanukkah arcade opens every year for the eight nights of Hanukkah.',
  closingTitle: 'One minute, one more round',
  closingBody: 'Spin the dreidel tonight and see who in the family keeps it spinning longest.',
};

const christmasKids: ArcadeLandingCopy = {
  ...SHARED,
  answer:
    'LexiClash has three free Christmas games for kids: Snowball Splat, Sleigh Dash and Present Stack. Each round takes about a minute and runs in the browser on a phone, tablet or laptop, with no download and no account. Play alone, pass the phone around, or put Snowball Splat or Sleigh Dash on the TV and let up to 8 players join from their own phones.',
  liveBadge: 'Open now for Christmas, until {end}',
  soonBadge: 'The Christmas games open on {start}',
  offBanner: 'The Christmas games come back on {start}. The word game is open all year.',
  offUnknown: 'The Christmas games come back next December. The word game is open all year.',
  ctaPlay: 'Throw the first snowball',
  ctaGame: 'splat',
  ctaTv: 'Play on the TV with everyone',
  gamesTitle: 'Three Christmas games, one minute each',
  gamesBody: 'Tap a game to start. No download, no sign-up.',
  gamesOff: 'Opens {start}',
  holidayHeading: { christmas: 'Christmas games' },
  stepsTitle: 'How to play at a Christmas party',
  steps: [
    { title: 'Open it on the big screen', body: 'Start Snowball Splat or Sleigh Dash on the TV or a laptop and pick the big-screen mode.' },
    { title: 'Everyone scans the code', body: 'Players scan the code with their phones and type a name. Up to 8 can play in one round.' },
    { title: 'Play and crown a winner', body: 'Each round lasts about a minute. The podium shows the winner, and a rematch is one tap away.' },
  ],
  related: [
    { href: '/christmas-word-game', label: 'Christmas word game: a gift for every day you play' },
    { href: '/hanukkah-games-for-kids', label: 'Hanukkah games for kids' },
    { href: '/holiday-classroom-games', label: 'Holiday games for the classroom' },
    { href: '/daily', label: "Today's daily word challenge" },
  ],
  faqs: [
    { q: 'Are these Christmas games free?', a: 'Yes. All three games are free in the browser and there is nothing to buy. Signing in is optional and only saves coins for the holiday track.' },
    { q: 'What age are they for?', a: 'They suit kids from about 5 up, because none of them needs reading to play. Grown-ups get competitive too.' },
    { q: 'Can the whole family play at once?', a: 'Yes. Snowball Splat and Sleigh Dash have a big-screen mode: open the game on the TV or a laptop, and up to 8 players join by scanning the code with their phones.' },
    { q: 'Do they work on phones and tablets?', a: 'Yes. They run in any modern browser on phones, tablets and computers. There is no app to install.' },
    { q: 'Is there a Christmas word game too?', a: 'Yes. LexiClash itself is a word game, and from December 14 every day you play opens a gift on the way to Christmas.' },
  ],
  whenQ: 'When can we play the Christmas games?',
  whenA: 'The Christmas arcade opens on {start} and stays open until {end}.',
  whenUnknown: 'The Christmas arcade opens every year in mid-December.',
  closingTitle: 'Snowballs at the ready',
  closingBody: 'One round takes a minute. The rematch takes the rest of the evening.',
};

const classroom: ArcadeLandingCopy = {
  ...SHARED,
  answer:
    'For a free holiday game the whole class can play, open a LexiClash holiday game on the board and have students join from their phones by scanning the code. Up to 8 students play in each one-minute round, so the class can play in rotating teams. There are Christmas games (Snowball Splat, Sleigh Dash) and a Hanukkah game (Sufganiyah Catch). Students need no accounts or email addresses.',
  liveBadge: 'Open now, until {end}',
  soonBadge: 'Opens on {start}',
  offBanner: 'The holiday games come back on {start}. The classroom word games are open all year.',
  offUnknown: 'The holiday games come back next December. The classroom word games are open all year.',
  ctaPlay: 'Put a game on the board',
  ctaTv: 'Put a game on the board',
  ctaOff: 'See the classroom word game',
  ctaOffHref: '/education/classroom-game',
  gamesTitle: 'Games that work on a classroom board',
  gamesBody: 'Games marked "big screen + phones" run on the board while students play from their phones. The others work as pass-the-device games for small groups.',
  gamesOff: 'Opens {start}',
  holidayHeading: { christmas: 'Christmas games', hanukkah: 'Hanukkah games' },
  stepsTitle: 'Running it in a 15-minute slot',
  steps: [
    { title: 'Open the game on the board', body: 'Pick a big-screen game and choose the TV mode. A join code and QR code appear on screen.' },
    { title: 'First team scans in', body: 'Up to 8 students scan the code and type a first name. Nobody needs an account or an email.' },
    { title: 'Play a one-minute round', body: 'Everyone plays on their own phone while the class watches the board. The podium names the winner.' },
    { title: 'Rotate teams', body: 'The next group scans in for a rematch. Six rounds cover a class of about 45 in under 15 minutes.' },
  ],
  related: [
    { href: '/education/classroom-game', label: 'Classroom word game with a class code' },
    { href: '/word-games-for-the-classroom', label: 'Word games for the classroom' },
    { href: '/christmas-games-for-kids', label: 'Christmas games for kids' },
    { href: '/hanukkah-games-for-kids', label: 'Hanukkah games for kids' },
  ],
  faqTitle: 'Questions teachers ask',
  faqs: [
    { q: 'Do students need accounts?', a: 'No. Students scan the code on the board and type a name. There are no accounts, emails or downloads.' },
    { q: 'How many students can play at once?', a: 'Up to 8 per round on the big-screen games. With a bigger class, rotate teams: each round takes about a minute.' },
    { q: 'What if students do not have phones?', a: 'Every game also has a pass-the-device mode. Put a tablet or laptop at each table and groups take turns on the same device.' },
    { q: 'Is it free for schools?', a: 'Yes. The holiday games are free, with nothing to buy.' },
    { q: 'Is there something more educational to play?', a: 'Yes. The LexiClash classroom word game runs a whole class at once with one class code.' },
  ],
  whenQ: 'When are the holiday games available?',
  whenA: 'They are open from {start} until {end}.',
  whenUnknown: 'They open every December for the holiday season.',
  closingTitle: 'The last lesson before break, sorted',
  closingBody: 'Open a game on the board, and the class does the rest.',
};

export const ARCADE_COPY_EN: Record<string, ArcadeLandingCopy> = {
  'hanukkah-games-for-kids': hanukkahKids,
  'christmas-games-for-kids': christmasKids,
  'holiday-classroom-games': classroom,
};
