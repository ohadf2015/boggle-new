import React from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

let lang = 'en';
vi.mock('../../../contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (_k: string, d?: string) => d ?? _k, language: lang }),
}));
vi.mock('../../gift/GiftNotificationBadge', () => ({ GiftNotificationBadge: () => null }));
vi.mock('../../QuickLanguageSwitcher', () => ({ QuickLanguageSwitcher: () => null }));
vi.mock('@/components/CookieConsent', () => ({ ManageCookiesButton: () => null }));
vi.mock('@/components/android-install/GetAppMenuRow', () => ({ default: () => null }));

import { DrawerNavSections } from '../drawer/DrawerNavSections';

const props = {
  closeMenu: () => {}, isAuthenticated: false, isAdmin: false,
  teacherEntry: { href: '/education', labelKey: 'x', isTeacher: false } as never,
  friendsBadgeCount: 0, missions: [], completedCount: 0, isGrandSlam: false,
  notificationsSlot: null, onReportBug: () => {},
};

describe('drawer boggle landing links', () => {
  it('shows both on en and neither elsewhere, keeping FAQ and About', () => {
    lang = 'en';
    const en = render(<DrawerNavSections {...props} />).container;
    expect(en.querySelector('a[href="/en/play-boggle-online-free"]')).toBeTruthy();
    expect(en.querySelector('a[href="/en/online-word-games-with-friends"]')).toBeTruthy();
    expect(en.querySelector('a[href="/en/faq"]')).toBeTruthy();
    lang = 'he';
    const he = render(<DrawerNavSections {...props} />).container;
    expect(he.querySelector('a[href*="play-boggle-online-free"]')).toBeNull();
    expect(he.querySelector('a[href*="online-word-games-with-friends"]')).toBeNull();
    expect(he.querySelector('a[href="/he/faq"]')).toBeTruthy();
  });
});
