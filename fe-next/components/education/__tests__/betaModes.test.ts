import { describe, it, expect } from 'vitest';
import { catalogueEntry, catalogueModes } from '../ClassroomModeCatalogueData';
import { CLASSROOM_MODE_COUNT } from '@/lib/education/proFeatures';

describe('beta classroom modes', () => {
  it('stay out of public lists and counts', () => {
    expect(catalogueModes().map((m) => m.id)).not.toContain('word-siege');
    expect(CLASSROOM_MODE_COUNT).toBe(catalogueModes().length);
  });
  it('are listed for admins and still resolve once selected', () => {
    expect(catalogueModes(true).map((m) => m.id)).toContain('word-siege');
    expect(catalogueEntry('word-siege')?.beta).toBe(true);
  });
});
