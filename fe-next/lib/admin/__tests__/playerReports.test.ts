import { describe, it, expect } from 'vitest';
import { isReportStatus, isUuid, personName } from '../playerReports';

describe('playerReports helpers', () => {
  it('prefers display_name over username, and null when there is neither', () => {
    expect(personName({ username: 'u', display_name: 'Display' })).toBe('Display');
    expect(personName({ username: 'u', display_name: ' ' })).toBe('u');
    expect(personName(undefined)).toBeNull();
  });

  it('validates statuses and ids', () => {
    expect(isReportStatus('reviewed')).toBe(true);
    expect(isReportStatus('resolved')).toBe(false);
    expect(isUuid('11111111-1111-4111-8111-111111111111')).toBe(true);
    expect(isUuid('nope')).toBe(false);
  });
});
