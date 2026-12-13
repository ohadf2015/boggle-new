import { describe, expect, it } from 'vitest';
import { ROUND_FIXTURE } from '@/components/teacher/rounds/roundFixture';
import { certificateView } from '../certificateView';
import type { Certificate } from '../classCertificates';

const players = [...ROUND_FIXTURE.players, { studentId: 's4', name: 'Leo', score: 40, lessonWordsFound: [], lessonWordsMissed: ['brave'], accuracyPct: 0 }];
const proCerts: Certificate[] = players.map((p) => ({ studentId: p.studentId, name: p.name, award: 'explorer', stat: { kind: 'played' } }));
const base = { players, fallbackName: 'Student' };

describe('certificateView', () => {
  it('given a confirmed free teacher, when the sheet resolves, then the podium shows and the whole class is locked', () => {
    const view = certificateView({ ...base, entitlement: { hasPro: false, known: true, loading: false }, proSet: { status: 'idle' } });
    expect(view.podium.map((c) => c.award)).toEqual(['champion', 'runnerUp', 'third']);
    expect(view).toMatchObject({ locked: true, classSet: null, classFailed: false });
  });

  it('given every student is already on the podium, when a free teacher opens the sheet, then nothing is locked', () => {
    const view = certificateView({ ...base, players: players.slice(0, 2), entitlement: { hasPro: false, known: true, loading: false }, proSet: { status: 'idle' } });
    expect(view).toMatchObject({ locked: false, classSize: 2 });
  });

  it('given the entitlement could not be read, when the sheet resolves, then the free set shows with no lock', () => {
    const view = certificateView({ ...base, entitlement: { hasPro: false, known: false, loading: false }, proSet: { status: 'idle' } });
    expect(view).toMatchObject({ locked: false, classSet: null });
    expect(view.podium).toHaveLength(3);
  });

  it('given the entitlement is still loading, when the sheet resolves, then no lock flashes', () => {
    expect(certificateView({ ...base, entitlement: { hasPro: false, known: false, loading: true }, proSet: { status: 'idle' } }).locked).toBe(false);
  });

  it('given a Pro teacher and the server set, when the sheet resolves, then the whole-class set is the server one', () => {
    const view = certificateView({ ...base, entitlement: { hasPro: true, known: true, loading: false }, proSet: { status: 'ready', certificates: proCerts } });
    expect(view).toMatchObject({ locked: false, classSet: proCerts, classPending: false });
  });

  it('given a Pro teacher whose whole-class read failed, when the sheet resolves, then the free set stays with a retry and no lock', () => {
    const view = certificateView({ ...base, entitlement: { hasPro: true, known: true, loading: false }, proSet: { status: 'error' } });
    expect(view).toMatchObject({ locked: false, classSet: null, classFailed: true });
    expect(view.podium).toHaveLength(3);
  });

  it('given a Pro teacher while the set loads, when the sheet resolves, then it is pending', () => {
    expect(certificateView({ ...base, entitlement: { hasPro: true, known: true, loading: false }, proSet: { status: 'loading' } }).classPending).toBe(true);
  });
});
