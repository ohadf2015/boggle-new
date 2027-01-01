import { tierById, type LeaderboardTierId } from '@/lib/ranked/leaderboardTiers';
import { RANK_TIERS } from '@/shared/utils/rankTiers';

const ratingFrom = (name: string) => RANK_TIERS.find((tier) => tier.name === name)!.minRating;
const pointsFrom = (id: LeaderboardTierId) => tierById(id).minScore.toLocaleString('en-US');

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
    title: 'How the LexiClash Leaderboard Actually Works: ELO, Tiers, and Seasons Explained',
    subtitle: 'What happens to your rating after a ranked game, taken from the code that calculates it.',
    category: 'Guide',
    readTime: '6 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'I build LexiClash, ranked play and the rating system included.',
    sections: [
      {
        content: `Every competitive game has a leaderboard, and every leaderboard has a forum thread full of people insisting the rating system is rigged against them.

So when we built ranked play for LexiClash, I wanted a system that could be explained in full. This post is that explanation: the mechanics as they are in the code, with the real numbers.

Fair warning: once you understand how a rating works, it gets harder to blame it.`,
      },
      {
        title: 'Everyone starts at 1000',
        content: `Your LexiClash rating is a single number that estimates your skill. Every new player starts at 1000. That says nothing about how good you are. The system has never seen you play, and it has to start somewhere.

Alongside your rating, the system tracks a second number most players never hear about: your rating deviation, or RD. RD measures how uncertain the system is about you. New players start with an RD of 350, which amounts to "this person could be anyone." It shrinks as you play, down to a floor of 50, which means "we have watched this player for a long time and we are pretty sure."

RD matters in multiplayer rooms, where it affects how far one result can move you. Head-to-head games use something simpler, which comes next.`,
      },
      {
        title: 'Why your first 30 games move you faster',
        content: `In your early games, your rating moves more on purpose. The system is trying to work out where you belong, and bigger steps get it there sooner.

The mechanism is called the K-factor: the maximum number of points a single head-to-head game can move your rating. For your first 30 ranked games, your K-factor is 40. After that, it drops to 32 and stays there. Beat an opponent with the same rating as yours and you gain 20 points as a new player, or 16 once you are past game 30.

This is the same philosophy chess federations use (FIDE gives new players K=40 too). Losing five in a row at the start stings, but each loss also moves your number closer to where it belongs, and a few wins bring it back up just as quickly.`,
      },
      {
        title: 'The math behind a 1v1 game',
        content: `Head-to-head games use classic ELO math, the same formula that has rated chess players since the 1960s.

Before the game, the system computes your expected score: the probability you should win, given both ratings. The formula is 1 divided by (1 plus 10 to the power of ((their rating minus your rating) divided by 400)). In plain English: if your opponent is rated 400 points above you, the system expects you to win about 1 time in 10.

Then the update is simple. Your rating change equals your K-factor multiplied by (your actual result minus your expected result). Win a game you were expected to win 90% of the time? You gain only about 10% of K, because the system learned almost nothing. Win a game you were supposed to lose? You gain most of K, because that result carries real information.

This is why beating a stronger player is worth a lot and beating a much weaker one is worth very little. The size of the change depends on how surprising the result was.`,
      },
      {
        title: 'Multiplayer rooms use a different algorithm entirely',
        content: `You cannot simply run 1v1 ELO on a room full of people. Say twelve people play and you finish 5th. Counting that as "four losses" would hurt your rating even though you beat seven players.

So multiplayer games use the Weng-Lin algorithm (via the openskill library), a proper N-player ranking model in the same family as Microsoft's TrueSkill. Instead of "win or lose," it processes final placements across the whole field at once. Finishing 2nd out of 12 players is correctly read as a strong result. Finishing 2nd out of 3 is read as mediocre. Field size matters, and the math knows it.

In practice, you do not need to take first place every game in a big room. Reliably finishing ahead of most of the field counts in your favor.`,
      },
      {
        title: 'The tier ladder, with real thresholds',
        content: `Your rating maps to a rank tier. These are the exact cutoffs, straight from the code:

Bronze starts at ${ratingFrom('Bronze')}. Silver at ${ratingFrom('Silver')} — which means everyone begins their career at Silver, and dropping below ${ratingFrom('Silver')} sends you to Bronze. Gold at ${ratingFrom('Gold')}. Platinum at ${ratingFrom('Platinum')}. Diamond at ${ratingFrom('Diamond')}. Master at ${ratingFrom('Master')}. And Grandmaster at ${ratingFrom('Grandmaster')}.

Two things worth knowing. First, remember the 400-point rule. By the formula, a Gold player (${ratingFrom('Gold')}) is expected to beat a Bronze player (${ratingFrom('Bronze')}) about nine times out of ten. Second, the system also records your peak rating separately, so a bad week cannot erase the fact that you once touched Diamond.

Do not mix these up with the tier badges on the public leaderboard page. That page ranks people by points, not rating, and its tiers are point totals: Bronze from ${pointsFrom('bronze')} points, Silver from ${pointsFrom('silver')}, Gold from ${pointsFrom('gold')}, and Grandmaster from ${pointsFrom('grandmaster')}.`,
      },
      {
        title: 'What seasons change (and what they do not)',
        content: `A season lasts one calendar month, and what it resets is your points. When the month ends, the season leaderboard is saved and everyone starts the next one from zero. The all-time leaderboard keeps counting.

Your rating is separate, and a new season leaves it alone. You start the month with the same rating, the same RD and the same peak you finished the last one with.

A long break does not change them either. Come back after two months away and your rating is where you left it.`,
      },
      {
        title: 'How to actually climb',
        content: `Everything above, turned into advice:

One, play more games early. Your first 30 games run on the larger K-factor, so they place you faster than later ones will. Do not cherry-pick opponents during that stretch; play everyone and let the math place you.

Two, in multiplayer rooms, fight for every place. Each player you finish ahead of counts for you, so fourth is worth more than sixth even when first is out of reach.

Three, protect your mental game after losses. A head-to-head loss can never cost more than your K-factor, 32 or 40 points, and it costs less against strong opponents. Against someone with the same rating it is half of that. You can win it back in the next game.

Four, remember what the number is. It is an estimate that follows your skill. Get better at finding words and the rating will catch up. We have a strategy guide for that part too.

See you on the ladder.`,
      },
    ],
    backToBlog: 'Back to Blog',
    tryDaily: 'View the Leaderboard',
    practice: 'Play a Ranked Game',
  },
};
