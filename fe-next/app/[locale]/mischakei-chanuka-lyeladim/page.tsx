import type { Metadata } from 'next';
import ArcadeLanding from '@/components/holidays/landing/ArcadeLanding';
import { arcadeLandingBySlug, arcadeLandingMetadata } from '@/lib/holidays/arcadeLanding';

export const revalidate = 3600;

const PAGE = arcadeLandingBySlug('mischakei-chanuka-lyeladim');

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return arcadeLandingMetadata(PAGE, locale);
}

export default function Page() {
  return <ArcadeLanding page={PAGE} now={new Date()} />;
}
