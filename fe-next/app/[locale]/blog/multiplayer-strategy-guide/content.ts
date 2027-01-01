export type LocaleContent = {
  title: string;
  subtitle: string;
  category: string;
  readTime: string;
  authorName: string;
  authorBio: string;
  sections: Array<{ title?: string; content: string }>;
  backToBlog: string;
  tryDaily: string;
  practice: string;
};

export const contentByLocale: Record<string, LocaleContent> = {
  en: {
    title: 'The Multiplayer Strategy Guide: How to Actually Win Word Battles',
    subtitle: 'Multiplayer is a different sport from solo play. Here is the playbook: what scores, what to skip, and how room size changes the plan.',
    category: 'Strategy',
    readTime: '10 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'Founder of LexiClash. Writes about word games, vocabulary and language learning.',
    sections: [
      {
        content: `Multiplayer word battles look like solo practice with an audience. Same letters, same clock, same swiping. Then the round starts, somebody's score jumps by 200, and your carefully planned hunt for the perfect word falls apart.

Practice mode rewards finding good words. Multiplayer rewards finding good words while other people are raiding the same grid, and in smaller rooms it also pays extra attention to who got there first. A big vocabulary helps, but a player who submits steadily will often beat a player who knows more words and sits on them.

I am, by nature, a sitter. I like to admire a word before I play it. So this guide is partly advice to myself: how scoring works in LexiClash, what that means for your first minute, and how to change your plan when the room gets bigger.`,
      },
      {
        title: 'Understand what you are actually competing over',
        content: `In a LexiClash multiplayer room, everyone plays the same grid, at the same time, against the same clock. From two players up to 50 players, one shared board, zero mercy.

That single fact changes everything. You are not only playing the grid. You are playing everyone else's speed on the grid. What happens when two people find the same word depends on the room. In a classic game with up to seven players, the first finder gets full points and anyone who finds it later gets half the base score. In rooms with eight or more, everybody who finds the word gets full points.

So the real question of every round is not only "what is the best word on this board?" It is also "what will everyone else find, and can I get mine in first while ALSO finding the ones they will miss?"`,
      },
      {
        title: 'Bank the obvious words immediately',
        content: `The simplest strategy in the game is also one of the best: submit every obvious word the instant you see it. THE. CAT. DOG. RUN. Get them in during the opening seconds and move on.

The temptation is to hoard. You spot a 6-letter word, then keep it "in reserve" while you hunt for something better. Terrible idea. A word you have not submitted is worth exactly zero points, and in a small room somebody else may find it while you are admiring it. Then your 100-point word is worth 50.

It helps to know the numbers. Base scoring climbs steeply by length: 3 letters is 10 points, 4 is 20, 5 is 50, 6 is 100, 7 is 200, and 8 or more is a 500-point jackpot. So long words matter a lot. Three quick 4-letter words earn 60 points, and one 7-letter word earns 200. If you can already see the long word, play it right away. What loses games is staring at the board for a long word that may not exist while easy points sit there unclaimed.

A good rule: if a word is obvious to you, it is probably obvious to everyone. Submit it NOW, then go hunting.`,
      },
      {
        title: 'Combos reward a steady rhythm',
        content: `Every word you submit in quick succession builds your combo level, and the combo adds points to each word that follows.

The bonus is flat, and it grows with word length. At combo level 5, a 3-letter word gets 1 extra point, a 5-letter word gets 5, and a 7-letter word gets 10. In a classic game the level that counts for scoring stops growing at 15, so a very long streak is nice to look at but does not keep adding more.

The chain has a timer. After your first word you have about seven seconds to find the next one, and the window grows by a second with each word, up to twelve. Miss it and the next word starts a new chain.

Put those together and the combo turns out to be a helper, not the main source of points. Spamming tiny words keeps the chain alive but earns tiny bonuses. Word length is still where the big scores come from. What I like to do is alternate: a quick short word to keep the chain going while my eyes work on the next longer one. And if a 7-letter word costs you the combo, take the 7-letter word. Its 200 points are worth far more than the bonus you lose.`,
      },
      {
        title: 'Play the clock, not just the board',
        content: `Every multiplayer round is a time-boxed sprint, and the players who treat it that way win.

My pacing framework has three parts. The opening stretch is for banking obvious words at maximum speed, no thinking, just harvesting. The long middle is where you do the real work: longer words, combo building, and working the grid systematically. I like corners first, then edges, then center. A corner tile touches only 3 neighbors, so there are few paths to check and you can finish with it quickly. The closing stretch is cleanup: grab any short word you see, keep the combo warm, and never, ever stop submitting.

The easiest mistake to make is going quiet in the last thirty seconds. You feel finished, so you watch the timer. But ten points for a 3-letter word are still ten points, and a close game can come down to one or two of them. Play until the board locks.`,
      },
      {
        title: 'Read the room (literally)',
        content: `Room size changes the correct strategy, and it is easy to forget to adjust.

In a small classic room, up to seven players, being first matters. A word someone else already found pays you only half its base score, so bank the obvious ones early. Unusual words matter here too. With four to seven players, a word that no more than 30% of the room found earns a rarity bonus at the end of the round. With two or three players the bonus can't trigger, because one finder is already a bigger share than that. From four players up, it is a good reason to look in awkward corners for the weird 4-letter words (JINX, QUAY, WHEY) that are easy to skip over.

In a big room with eight or more players, both of those rules switch off. Everyone gets full points for a word no matter who found it first, and there is no rarity bonus. Nobody can take a word away from you, so play your own board: keep a steady pace, take the common words, and give the long ones the time they deserve.

Rare letters are useful in any room. Q, Z, X, and J fit into so few words that a quick check of their neighborhoods either finds something fast or rules the area out.

And watch for fire rounds. In some classic rounds an earthquake hits late in the game. You get a short warning, the whole board is replaced with new letters, and for a short time every word scores double. Finish the word you are on during the warning, because its letters are about to disappear. Then scan the new board from scratch and submit whatever you see.`,
      },
      {
        title: 'The mental game is real',
        content: `Multiplayer adds something practice mode never does: an audience and a live score feed. Watching someone else's score tick past yours mid-round is genuinely unsettling, and it is easy to start rushing and sending nonsense.

Two things to try. First, stop watching the live standings during the round. Every glance at the leaderboard is a glance away from the grid. Check at the end. Second, have a reset ritual for bad starts. Mine is embarrassingly simple: one breath, find the easiest word on the board, submit it. A broken combo feels terrible, but the next word starts a new one.

Also: play the rematch. Losing to the same strong player a few times is a good way to learn, as long as you look at what they did. After the round, go through the words they found and you missed. Was it a plural? An -ER ending? A corner you never checked? Pick one of those and look for it in the next round.`,
      },
      {
        title: 'Steal this pre-game routine',
        content: `Everything above, compressed into a short checklist:

One, give your eyes a moment. When the grid appears, do not touch anything for a few seconds. Look over the whole board, including the edges, before you start tracing. In a small room keep this very short, because the easy words pay more to whoever gets them first.

Two, line up your first three words during that look. Opening with a plan beats opening with panic.

Three, scan for rare letters first, then suffixes (-ING, -ED, -TION, -NESS), then common pairs (TH, CH, SH, STR). An order like that gives your eyes a job, which beats wandering around the board.

Four, decide your pace based on room size: in a small room, grab the easy words before the others do and then look for unusual ones. In a big room, ignore the crowd and play the best board you can.

Then go take someone's crown.`,
      },
    ],
    backToBlog: 'Back to Blog',
    tryDaily: 'Create a Multiplayer Room',
    practice: 'Warm Up in Practice Mode',
  },
};
