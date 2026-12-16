import { describe, it, expect } from 'vitest';
import {
  ARRIVAL_SESSION_KEY,
  PROMO_MAX_SHOWS,
  isClassroomReferral,
  readPromoHistory,
  recordPromoConverted,
  recordPromoShown,
  resolveClassroomArrival,
  shouldOpenClassroomPromo,
  type PromoGateInput,
} from '../classroomArrival';

function memStore() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m };
}

describe('isClassroomReferral', () => {
  it.each([
    ['https://classroom.google.com/', ''],
    ['https://classroom.google.com/u/0/c/abc', ''],
    ['', '?utm_source=google_classroom'],
    ['', '?utm_source=Classroom'],
  ])('Given referrer %s and query %s, then it is a Classroom visit', (ref, search) => {
    expect(isClassroomReferral(ref, search)).toBe(true);
  });

  it.each([
    ['https://www.google.com/', ''],
    ['https://evilclassroom.google.com.example.com/', ''],
    ['not a url', '?utm_source=whatsapp'],
    ['', ''],
  ])('Given referrer %s and query %s, then it is not', (ref, search) => {
    expect(isClassroomReferral(ref, search)).toBe(false);
  });
});

describe('resolveClassroomArrival', () => {
  it('Given a Classroom referrer on a game page, then the visit counts and is stored for the session', () => {
    const session = memStore();
    expect(resolveClassroomArrival({ referrer: 'https://classroom.google.com/', search: '', pathname: '/sv/multiplayer', session })).toBe(true);
    expect(session.m.get(ARRIVAL_SESSION_KEY)).toBe('1');
    // Later navigation keeps the landing answer even without the referrer.
    expect(resolveClassroomArrival({ referrer: '', search: '', pathname: '/sv/daily', session })).toBe(true);
  });

  it('Given a Classroom referrer that lands on an education page, then it is not a game-side arrival', () => {
    const session = memStore();
    expect(resolveClassroomArrival({ referrer: 'https://classroom.google.com/', search: '', pathname: '/en/student', session })).toBe(false);
    expect(resolveClassroomArrival({ referrer: 'https://classroom.google.com/', search: '', pathname: '/en', session })).toBe(false);
  });

  it('Given no storage, then it still answers from the landing', () => {
    expect(resolveClassroomArrival({ referrer: 'https://classroom.google.com/', search: '', pathname: '/en', session: null })).toBe(true);
  });
});

describe('shouldOpenClassroomPromo', () => {
  const base: PromoGateInput = {
    arrived: true,
    pathname: '/sv/multiplayer',
    isTeacher: false,
    quietZone: false,
    modalOpen: false,
    cookieBarOpen: false,
    shownThisSession: false,
    totalShows: 0,
    converted: false,
  };

  it('Given a Classroom visitor on a game page with nothing else open, then it opens', () => {
    expect(shouldOpenClassroomPromo(base)).toBe(true);
  });

  it.each<[string, Partial<PromoGateInput>]>([
    ['not from Classroom', { arrived: false }],
    ['a signed-in teacher', { isTeacher: true }],
    ['on an education page', { pathname: '/sv/teacher' }],
    ['during a game or lobby', { quietZone: true }],
    ['while another modal is open', { modalOpen: true }],
    ['while the cookie bar is up', { cookieBarOpen: true }],
    ['already shown this visit', { shownThisSession: true }],
    ['shown the maximum times', { totalShows: PROMO_MAX_SHOWS }],
    ['after tapping through once', { converted: true }],
  ])('Given %s, then it stays closed', (_label, patch) => {
    expect(shouldOpenClassroomPromo({ ...base, ...patch })).toBe(false);
  });
});

describe('promo history', () => {
  it('counts shows across visits and marks the session', () => {
    const session = memStore();
    const local = memStore();
    expect(recordPromoShown(session, local)).toBe(1);
    expect(readPromoHistory(session, local)).toEqual({ shownThisSession: true, totalShows: 1, converted: false });
    expect(recordPromoShown(memStore(), local)).toBe(2);
    recordPromoConverted(local);
    expect(readPromoHistory(memStore(), local).converted).toBe(true);
  });
});
