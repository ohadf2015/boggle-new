import { FRIENDS_ANSWER } from '@/components/seo/PlayBoggleWithFriendsSection';
import { TWO_PLAYER_FAQ } from './RoundSetupSection';

export const faqs = [
  {
    q: 'How do I play Boggle online with others?',
    a: FRIENDS_ANSWER,
  },
  {
    q: 'What is Boggle online?',
    a: 'People say “Boggle online” for browser versions of the classic letter-grid word game: you get a grid of random letters and race a timer to find as many words as possible by connecting adjacent letters. LexiClash is an independent, free Boggle-style game with no download — solo against AI bots, or real-time multiplayer where everyone plays the same grid at once.',
  },
  {
    q: 'Can I play Boggle online free with no download?',
    a: 'You can play LexiClash, a Boggle-style letter-grid game, completely free with no download and no signup. Just visit lexiclash.live and start playing instantly in your browser on any device — phone, tablet, or desktop.',
  },
  {
    q: 'Is this like real Boggle?',
    a: "Close. Like Boggle, you find words by linking letters that touch, across, down or diagonally. Classic Boggle uses a 4×4 tray and a 3-minute sand timer; LexiClash rooms use 5×5, 6×6 or 7×7 boards and rounds from 1 to 3 minutes, and add real-time multiplayer, combo scoring, daily challenges and boss battles, all free.",
  },
  {
    q: 'Can I play with friends online?',
    a: 'Yes. Create a room in Multiplayer, then share the 6-character code, the QR, or the share button. Friends join from any browser. No download and no account. One room holds up to 50 players.',
  },
  TWO_PLAYER_FAQ,
  {
    q: 'Is there a Boggle With Friends I can play in the browser?',
    a: "Boggle With Friends is the official app. If you want the same idea without installing anything, LexiClash runs in the browser: make a room, send the link, and everyone plays the same board at once. It's free with ads, with no in-app purchases and no pay-to-win boosts, and nobody waits for a turn.",
  },
  {
    q: 'What are the best Boggle alternatives online?',
    a: 'LexiClash, our game, is a free Boggle alternative. It has the same letter-grid word-finding plus multiplayer battles, daily challenges, adventure mode with boss fights, and brain training drills. It is free with ads, needs no download, and comes in 6 languages. If you want the official app, that is Boggle With Friends.',
  },
  {
    q: 'Does it work on mobile without downloading an app?',
    a: "Yes! LexiClash works in your mobile browser — no app download needed. It's optimized for touch screens and works on iOS and Android. You can also install it as a Progressive Web App (PWA) from your browser for an app-like experience.",
  },
  {
    q: 'Can students play Boggle online free in a classroom?',
    a: 'They can play LexiClash, a Boggle-style game that runs in the browser. The teacher shares a link or QR code, and up to 50 students play on the same word grid at once, for vocabulary practice, spelling drills, and ESL classes. Students join a class game free, with no account. A teacher can look around and try a sample game, then starts a 7-day Teacher Pro trial with a card before the first class. After that it is $9 a month.',
  },
  {
    q: 'Is there a Boggle-style game unblocked at school?',
    a: "LexiClash runs in a normal browser tab with nothing to install, so it opens on school Chromebooks unless your school's filter blocks lexiclash.live. If it is blocked, ask the teacher or IT to allow the site; teachers can run a whole class from one room.",
  },
  {
    q: 'Is there a free Boggle app?',
    a: 'Yes. Boggle With Friends is the official free app: it has ads and in-app purchases, 1M+ Android installs, and a 499.5 MB iPhone download (store listings read on 1 Jan 2027). LexiClash is a separate Boggle-style game you can play without an app: free with ads, no in-app purchases. Open lexiclash.live in the browser and the grid starts.',
  },
];

export const faqJsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.q,
    acceptedAnswer: { '@type': 'Answer', text: faq.a },
  })),
});

export const howToJsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  name: 'How to Play LexiClash, a Free Boggle-Style Game',
  description: 'Start playing a free online Boggle-style game in 3 simple steps — no download or account required.',
  totalTime: 'PT1M',
  step: [
    { '@type': 'HowToStep', name: 'Open LexiClash', text: 'Visit lexiclash.live in any browser — works on phone, tablet, and desktop. No download or signup needed.', url: 'https://www.lexiclash.live/en/quick-play' },
    { '@type': 'HowToStep', name: 'Choose Your Mode', text: 'Pick Solo (vs AI bots), Multiplayer (a room of up to 50), Daily Challenge (same puzzle worldwide), or Adventure Mode (boss battles).' },
    { '@type': 'HowToStep', name: 'Find Words & Score', text: 'Swipe or click to connect adjacent letters and form words. Longer words and fast combos score more points. Compete on the global leaderboard!' },
  ],
});

export const softwareAppJsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'LexiClash',
  url: 'https://www.lexiclash.live',
  applicationCategory: 'GameApplication',
  operatingSystem: 'Any',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  featureList: [
    'Real-time multiplayer up to 50 players',
    'No download required — play in browser',
    'Daily Word Wheel puzzle',
    '6 language support (EN, HE, SV, JA, ES, RU)',
    '5x5, 6x6, 7x7 grid sizes',
    'Adventure mode with boss battles',
    'Combo scoring system',
  ],
  browserRequirements: 'Requires a modern web browser',
  inLanguage: ['en', 'he', 'sv', 'ja', 'es', 'ru'],
});
