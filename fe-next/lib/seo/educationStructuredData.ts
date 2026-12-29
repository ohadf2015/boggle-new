// Canonical site is www.lexiclash.live (matches metadataBase + lib/seo/educationJsonLd.ts).
// Using a second domain here previously fragmented the org entity for AI/search.
const BASE_URL = 'https://www.lexiclash.live';

export function educationCourseJsonLd(args: { name: string; description: string; url: string; locale: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    '@id': `${args.url}#course`,
    name: args.name,
    description: args.description,
    url: args.url,
    provider: { '@type': 'Organization', name: 'LexiClash', url: BASE_URL },
    inLanguage: args.locale,
    isAccessibleForFree: true,
    // Google Course rich results flag a missing offers/hasCourseInstance pair
    // as an error. Self-paced play is free for anyone; a teacher-led class needs Teacher Pro.
    offers: {
      '@type': 'Offer',
      category: 'Partially Free',
      price: '0',
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
    },
    hasCourseInstance: [
      {
        '@type': 'CourseInstance',
        courseMode: 'Online',
        courseWorkload: 'PT5M',
      },
    ],
  };
}
