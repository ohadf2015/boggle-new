/**
 * @vitest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GameLabClient } from '../GameLabClient';

const lang = vi.hoisted(() => ({ current: 'en' }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ language: lang.current, t: (k: string) => k }) }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ isAdmin: true }) }));
vi.mock('@/components/towerDefence/WordSiegeTD', () => ({ WordSiegeTD: () => null }));
vi.mock('@/components/party/PartyChaos', () => ({ default: () => null }));

// Admin routes are forced under /he, so <html dir> can disagree with the chosen language.
describe('game lab direction', () => {
  it.each([['en', 'ltr'], ['he', 'rtl']])('follows the %s language', (language, dir) => {
    lang.current = language;
    render(<GameLabClient />);
    expect(screen.getByRole('main').getAttribute('dir')).toBe(dir);
  });
});
