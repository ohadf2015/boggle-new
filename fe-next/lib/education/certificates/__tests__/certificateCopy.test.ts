import { describe, expect, it } from 'vitest';
import { EDU_MASCOT } from '@/lib/education/mascotArt';
import { CERTIFICATE_AWARDS, certificateArt, certificateLines } from '../certificateCopy';
import type { Certificate } from '../classCertificates';

const t = (key: string, params?: Record<string, string | number>) => (params ? `${key}|${JSON.stringify(params)}` : key);
const cert = (over: Partial<Certificate>): Certificate => ({ studentId: 's', name: 'Maya', award: 'champion', stat: { kind: 'score', value: 10 }, ...over });

describe('certificateCopy', () => {
  it('given every award, when its art is read, then it is a current edu mascot still', () => {
    const stills = new Set(Object.values(EDU_MASCOT));
    for (const award of CERTIFICATE_AWARDS) expect(stills.has(certificateArt(award))).toBe(true);
  });

  it('given a podium certificate, when its lines are built, then the title is the award and the stat quotes the score', () => {
    expect(certificateLines(cert({}), t, 'en')).toEqual({
      title: 'teacher.certificates.award.champion',
      stat: 'teacher.certificates.stat.score_other|{"count":10}',
    });
  });

  it('given one word found, when the stat line is built, then the singular form is used', () => {
    expect(certificateLines(cert({ award: 'explorer', stat: { kind: 'words', value: 1 } }), t, 'en').stat).toBe(
      'teacher.certificates.stat.words_one|{"count":1}',
    );
  });

  it('given a longest-word and a rare-word certificate, when their lines are built, then each names the word in its own sentence', () => {
    expect(certificateLines(cert({ award: 'longestWord', stat: { kind: 'word', value: 'elephant' } }), t, 'en').stat).toBe(
      'teacher.certificates.stat.longestWord|{"word":"elephant"}',
    );
    expect(certificateLines(cert({ award: 'rareWord', stat: { kind: 'word', value: 'owl' } }), t, 'en').stat).toBe(
      'teacher.certificates.stat.rareWord|{"word":"owl"}',
    );
  });

  it('given a student who only played, when the stat line is built, then it thanks them for playing', () => {
    expect(certificateLines(cert({ award: 'explorer', stat: { kind: 'played' } }), t, 'en').stat).toBe('teacher.certificates.stat.played');
  });
});
