import { describe, it, expect } from 'vitest';
import { contentByLocale } from '../content';
import { MAX_PLAYERS_PER_ROOM } from '@/shared/constants/gameConstants';

describe('multiplayer strategy guide room size', () => {
  it('states the real room limit, not an old smaller one', () => {
    // Given the English guide text
    const text = contentByLocale.en.sections.map((s) => s.content).join('\n');
    // When a reader looks for how many players a room holds
    // Then the guide names the real limit and never the old "two to twenty"
    expect(text).toContain(`${MAX_PLAYERS_PER_ROOM} players`);
    expect(text).not.toMatch(/two to twenty/i);
  });
});
