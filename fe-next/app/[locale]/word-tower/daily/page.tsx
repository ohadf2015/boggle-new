import type { Metadata } from 'next';
import { WordTowerV2PageClient } from '../PageClient';

// Daily run URLs are user-specific and time-based — keep out of the index.
// The game mode itself (/word-tower) is public and indexable.
export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Word Tower Daily',
  robots: { index: false, follow: false },
};

// Word Tower's own daily climb, outside the daily challenge: no daily chrome.
export default function WordTowerV2DailyPage() {
  return <WordTowerV2PageClient daily />;
}
