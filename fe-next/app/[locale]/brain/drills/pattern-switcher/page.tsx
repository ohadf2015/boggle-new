import { redirect } from 'next/navigation';
import { APP_SCREEN_ROBOTS } from '@/lib/seo/appScreens';

// A loading boundary above this page answers 200 before the redirect or 404 runs.
export const metadata = { robots: APP_SCREEN_ROBOTS };

// Pattern Switcher was retired in Brain Drills v2 (19 lifetime runs, almost
// no return plays). Old links land on the hub instead of a 404.
export default async function PatternSwitcherPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect(`/${locale}/brain`);
}
