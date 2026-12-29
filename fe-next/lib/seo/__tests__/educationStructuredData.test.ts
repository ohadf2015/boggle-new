import { describe, it, expect } from 'vitest';
import { educationCourseJsonLd } from '../educationStructuredData';

// Regression guard: these builders historically used the WRONG domain
// (https://lexiclash.com) which is NOT the canonical site (www.lexiclash.live).
// Two domains for one org fragments the entity graph for AI/search engines.
describe('educationStructuredData — canonical domain', () => {

  it('educationCourseJsonLd provider url uses the canonical domain', () => {
    const schema = educationCourseJsonLd({
      name: 'Test',
      description: 'Test course',
      url: 'https://www.lexiclash.live/en/education/esl-word-games',
      locale: 'en',
    });
    expect(schema.provider.url).toBe('https://www.lexiclash.live');
    expect(schema.provider.url).not.toContain('lexiclash.com');
  });

  it('educationCourseJsonLd includes Offer + CourseInstance so Google Course rich results have zero missing-field errors', () => {
    const schema = educationCourseJsonLd({
      name: 'Vocabulary Building Through Word Games',
      description: 'Self-paced classroom word games.',
      url: 'https://www.lexiclash.live/en/education/games-for-teachers',
      locale: 'en',
    });
    expect(schema['@type']).toBe('Course');
    expect(schema.isAccessibleForFree).toBe(true);
    expect(schema.offers).toMatchObject({
      '@type': 'Offer',
      category: 'Partially Free',
      price: '0',
      priceCurrency: 'USD',
    });
    expect(schema.hasCourseInstance[0]).toMatchObject({
      '@type': 'CourseInstance',
      courseMode: 'Online',
    });
  });
});
