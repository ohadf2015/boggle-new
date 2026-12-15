import { describe, it, expect } from 'vitest';
import { getRandomDefaultName } from '../defaultNames';

describe('getRandomDefaultName', () => {
  it('returns Hebrew name when language=he', () => {
    const samples = new Set<string>();
    for (let i = 0; i < 50; i++) samples.add(getRandomDefaultName('he'));
    const joined = Array.from(samples).join(' ');
    expect(joined).toMatch(/[֐-׿]/);
  });

  it('returns Spanish name when language=es (was falling back to English)', () => {
    const samples = new Set<string>();
    for (let i = 0; i < 50; i++) samples.add(getRandomDefaultName('es'));
    expect(samples.size).toBeGreaterThan(2);
    const joined = Array.from(samples).join(' ');
    // Spanish pool has accented chars or distinctive ES words.
    expect(joined).toMatch(/[áéíóúñü¡¿]|Astuta|Pingüino|Llama|Banana|Pepinillo/i);
  });

  it('returns Japanese name when language=ja', () => {
    for (let i = 0; i < 30; i++) {
      const name = getRandomDefaultName('ja');
      expect(name).toMatch(/[぀-ヿ一-鿿]/);
    }
  });

  it('returns Swedish name when language=sv', () => {
    const samples = new Set<string>();
    for (let i = 0; i < 50; i++) samples.add(getRandomDefaultName('sv'));
    expect(samples.size).toBeGreaterThan(2);
  });

  it('falls back to English for unknown language', () => {
    const name = getRandomDefaultName('xx');
    expect(typeof name).toBe('string');
    expect(name.length).toBeGreaterThan(0);
  });
});
