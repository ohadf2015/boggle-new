import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { getImageProps } from 'next/image';
import { generatePageMetadata } from '@/lib/seo/generatePageMetadata';
import { hasSupabaseSessionCookie } from '@/lib/auth/hasSessionCookie';
import { ACADEMY_MAP_SIZES, academyMapSrc } from '@/components/student/academy/academyMapArt';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return generatePageMetadata({ seoKey: 'education', path: '/student', locale, noIndex: true });
}

import StudentPageClient from './PageClient';

export const dynamic = 'force-dynamic';

const MAP_ART = [
  ['portrait', '(orientation: portrait)'],
  ['landscape', '(orientation: landscape)'],
] as const;

export default async function StudentPage() {
  // The map is the LCP but mounts only after auth and class reads; fetch it meanwhile.
  const signedIn = hasSupabaseSessionCookie((await cookies()).getAll().map((c) => c.name));
  return (
    <>
      {signedIn &&
        MAP_ART.map(([art, media]) => (
          <link
            key={art}
            rel="preload"
            as="image"
            imageSrcSet={getImageProps({ src: academyMapSrc(art), alt: '', fill: true, sizes: ACADEMY_MAP_SIZES }).props.srcSet}
            imageSizes={ACADEMY_MAP_SIZES}
            media={media}
          />
        ))}
      <StudentPageClient />
    </>
  );
}
