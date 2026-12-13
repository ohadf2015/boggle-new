import { describe, expect, it } from 'vitest';
import type { LastGamePlayer } from '@/lib/supabase/analyticsLastGame';
import { buildCertificates } from '../classCertificates';

const player = (studentId: string, score: number, found: string[] = [], missed: string[] = [], name = studentId.toUpperCase()): LastGamePlayer => ({
  studentId,
  name,
  score,
  lessonWordsFound: found,
  lessonWordsMissed: missed,
  accuracyPct: found.length + missed.length > 0 ? Math.round((found.length / (found.length + missed.length)) * 100) : null,
});

const FALLBACK = 'Student';
const awards = (certs: ReturnType<typeof buildCertificates>) => Object.fromEntries(certs.map((c) => [c.studentId, c.award]));

describe('buildCertificates: podium set', () => {
  it('given a class of five, when the podium set is built, then only the top three get champion, runner-up and third', () => {
    const players = [player('a', 50), player('b', 40), player('c', 30), player('d', 20), player('e', 10)];
    const certs = buildCertificates({ players, set: 'podium', fallbackName: FALLBACK });
    expect(certs.map((c) => [c.studentId, c.award])).toEqual([
      ['a', 'champion'],
      ['b', 'runnerUp'],
      ['c', 'third'],
    ]);
    expect(certs[0].stat).toEqual({ kind: 'score', value: 50 });
  });

  it('given two students tied on top, when the podium set is built, then both are champions and the next is third', () => {
    const players = [player('a', 50), player('b', 50), player('c', 30), player('d', 20)];
    expect(awards(buildCertificates({ players, set: 'podium', fallbackName: FALLBACK }))).toEqual({ a: 'champion', b: 'champion', c: 'third' });
  });

  it('given a tie for third, when the podium set is built, then every tied student gets a third-place certificate', () => {
    const players = [player('a', 50), player('b', 40), player('c', 30), player('d', 30), player('e', 5)];
    expect(awards(buildCertificates({ players, set: 'podium', fallbackName: FALLBACK }))).toEqual({ a: 'champion', b: 'runnerUp', c: 'third', d: 'third' });
  });

  it('given students who scored nothing, when the podium set is built, then a zero never stands on the podium', () => {
    const players = [player('a', 12), player('b', 0), player('c', 0)];
    expect(awards(buildCertificates({ players, set: 'podium', fallbackName: FALLBACK }))).toEqual({ a: 'champion' });
  });

  it('given unsorted input, when the podium set is built, then it ranks by score and not by input order', () => {
    const players = [player('c', 10), player('a', 90), player('b', 40)];
    expect(buildCertificates({ players, set: 'podium', fallbackName: FALLBACK }).map((c) => c.studentId)).toEqual(['a', 'b', 'c']);
  });
});

describe('buildCertificates: whole-class set', () => {
  it('given a one-student class, when the class set is built, then that student is the champion and gets nothing else', () => {
    const certs = buildCertificates({ players: [player('solo', 30, ['cat'])], set: 'class', fallbackName: FALLBACK });
    expect(certs).toHaveLength(1);
    expect(certs[0]).toMatchObject({ studentId: 'solo', award: 'champion' });
  });

  it('given a class, when the class set is built, then every student gets exactly one certificate', () => {
    const players = Array.from({ length: 25 }, (_, i) => player(`s${i}`, 100 - i, i % 3 ? ['word'] : [], ['miss']));
    const certs = buildCertificates({ players, set: 'class', fallbackName: FALLBACK });
    expect(certs).toHaveLength(25);
    expect(new Set(certs.map((c) => c.studentId)).size).toBe(25);
  });

  it('given the most words were found off the podium, when the class set is built, then that student is Most Words', () => {
    const players = [
      player('a', 90, ['one'], ['x']),
      player('b', 80, ['one'], ['x']),
      player('c', 70, ['one'], ['x']),
      player('d', 20, ['one', 'two', 'three'], ['x']),
      player('e', 10, ['one'], ['x', 'y']),
    ];
    const certs = buildCertificates({ players, set: 'class', fallbackName: FALLBACK });
    expect(certs.find((c) => c.studentId === 'd')).toMatchObject({ award: 'mostWords', stat: { kind: 'words', value: 3 } });
  });

  it('given a podium student holds the longest word, when the class set is built, then nobody else is told they found the longest word', () => {
    const players = [
      player('a', 90, ['extraordinary']),
      player('b', 80, ['cat']),
      player('c', 70, ['dog']),
      player('d', 20, ['elephant']),
      player('e', 10, ['ant']),
    ];
    const certs = buildCertificates({ players, set: 'class', fallbackName: FALLBACK });
    expect(certs.some((c) => c.award === 'longestWord')).toBe(false);
  });

  it('given an off-podium student found the longest word, when the class set is built, then they get Longest Word with that word', () => {
    const players = [
      player('a', 90, ['cat', 'ant']),
      player('b', 80, ['cat', 'ant']),
      player('c', 70, ['cat', 'ant']),
      player('d', 20, ['cat', 'ant']),
      player('e', 10, ['elephant']),
    ];
    const certs = buildCertificates({ players, set: 'class', fallbackName: FALLBACK });
    expect(certs.find((c) => c.studentId === 'e')).toMatchObject({ award: 'longestWord', stat: { kind: 'word', value: 'elephant' } });
  });

  it('given a student found a word no classmate found, when the class set is built, then they are a Rare Word Hunter', () => {
    const players = [
      player('a', 90, ['cat', 'cow', 'horse']),
      player('b', 80, ['cat']),
      player('c', 70, ['cat']),
      player('d', 60, ['cat', 'dog']),
      player('e', 50, ['cat', 'owl']),
      player('f', 40, ['cat']),
    ];
    const certs = buildCertificates({ players, set: 'class', fallbackName: FALLBACK });
    expect(certs.filter((c) => c.award === 'rareWord').map((c) => [c.studentId, c.stat])).toEqual([
      ['d', { kind: 'word', value: 'dog' }],
      ['e', { kind: 'word', value: 'owl' }],
    ]);
    expect(certs.find((c) => c.studentId === 'f')).toMatchObject({ award: 'explorer', stat: { kind: 'words', value: 1 } });
  });

  it('given last game data, when the class set is built, then the biggest accuracy gain off the podium is Most Improved', () => {
    const players = [
      player('a', 90, ['w1'], []),
      player('b', 80, ['w1'], []),
      player('c', 70, ['w1'], []),
      player('d', 20, ['w1'], ['w2']),
      player('e', 10, ['w1'], ['w2']),
    ];
    const previousPlayers = [player('d', 5, [], ['w1', 'w2', 'w3', 'w4']), player('e', 5, ['w1'], ['w2'])];
    const certs = buildCertificates({ players, previousPlayers, set: 'class', fallbackName: FALLBACK });
    expect(certs.find((c) => c.studentId === 'd')).toMatchObject({ award: 'mostImproved', stat: { kind: 'gain', value: 50 } });
  });

  it('given no last game, when the class set is built, then nobody is Most Improved', () => {
    const players = [player('a', 90), player('b', 80), player('c', 70), player('d', 20, ['w1'], ['w2'])];
    expect(buildCertificates({ players, set: 'class', fallbackName: FALLBACK }).some((c) => c.award === 'mostImproved')).toBe(false);
  });

  it('given students with no words and no score, when the class set is built, then they are Word Explorers who played', () => {
    const players = [player('a', 90, ['w']), player('b', 80, ['w']), player('c', 70, ['w']), player('d', 0), player('e', 0)];
    const certs = buildCertificates({ players, set: 'class', fallbackName: FALLBACK });
    expect(certs.find((c) => c.studentId === 'd')).toMatchObject({ award: 'explorer', stat: { kind: 'played' } });
  });

  it('given a tie for most words off the podium, when the class set is built, then both tied students get Most Words', () => {
    const players = [
      player('a', 90),
      player('b', 80),
      player('c', 70),
      player('d', 20, ['w1', 'w2'], ['x']),
      player('e', 10, ['w1', 'w2'], ['x']),
      player('f', 5, ['w1'], ['x', 'w2']),
    ];
    const certs = awards(buildCertificates({ players, set: 'class', fallbackName: FALLBACK }));
    expect([certs.d, certs.e]).toEqual(['mostWords', 'mostWords']);
  });
});

describe('buildCertificates: names', () => {
  it('given a placeholder or empty name, when certificates are built, then the fallback prints instead of the id', () => {
    const players = [player('a', 30, [], [], 'Player_ab12cd34'), player('b', 20, [], [], '  '), player('c', 10, [], [], '0a1b2c3d4e5f6789')];
    const names = buildCertificates({ players, set: 'podium', fallbackName: FALLBACK }).map((c) => c.name);
    expect(names).toEqual([FALLBACK, FALLBACK, FALLBACK]);
  });

  it('given a real name with spaces, when certificates are built, then it is trimmed and kept as written', () => {
    const certs = buildCertificates({ players: [player('a', 30, [], [], '  מאיה כהן ')], set: 'podium', fallbackName: FALLBACK });
    expect(certs[0].name).toBe('מאיה כהן');
  });
});

describe('buildCertificates: names', () => {
  it('given a student whose name is their email prefix, then the certificate carries the fallback, not the prefix', () => {
    const players = [player('a', 50, [], [], 'dana.levi92'), player('b', 40, [], [], 'Omar')];
    const certs = buildCertificates({ players, set: 'podium', fallbackName: FALLBACK });
    expect(certs.map((c) => c.name)).toEqual([FALLBACK, 'Omar']);
  });
});
