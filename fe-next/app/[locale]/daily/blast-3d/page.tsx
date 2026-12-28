import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { blastIsDaily } from '@/lib/dailyModes';
import { isV2Open } from '@/lib/v2/open';

export const metadata: Metadata = { robots: { index: false, follow: false } };

/**
 * Today's Blast 3D, by a link that keeps working: it leads to the game where it
 * can be played, and to Word Hunt in the other languages or with the 3D games
 * closed (V2_CLOSED=1).
 */
export default async function DailyBlastPage({ params }: { params: Promise<{ locale: string }> }): Promise<never> {
  const { locale } = await params;
  redirect(`/${locale}${isV2Open() && blastIsDaily(locale) ? '/v2?daily=run' : '/daily/word-hunt'}`);
}
