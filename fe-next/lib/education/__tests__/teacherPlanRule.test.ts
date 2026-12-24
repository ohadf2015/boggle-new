import { describe, expect, it } from 'vitest';
import { keeperRowIsLive, readTeacherPlanAccess, teacherPlanAccessFrom } from '../teacherPlanRule';

describe('teacherPlanAccessFrom: who may run LexiClash with a class', () => {
  it('asks a new teacher for the card trial', () => {
    expect(teacherPlanAccessFrom({ proAccess: false, keepsFreePlan: false, isAdmin: false })).toBe('needs_card');
  });

  it('lets Pro, the card trial, gifts and school payments in', () => {
    expect(teacherPlanAccessFrom({ proAccess: true, keepsFreePlan: false })).toBe('pro');
    expect(teacherPlanAccessFrom({ proAccess: true, keepsFreePlan: null })).toBe('pro');
  });

  it('keeps the free plan for teachers from before the change, and for admins', () => {
    expect(teacherPlanAccessFrom({ proAccess: false, keepsFreePlan: true })).toBe('kept_free');
    expect(teacherPlanAccessFrom({ proAccess: false, keepsFreePlan: false, isAdmin: true })).toBe('kept_free');
  });

  it('never decides on a failed read', () => {
    expect(teacherPlanAccessFrom({ proAccess: null, keepsFreePlan: false })).toBeNull();
    expect(teacherPlanAccessFrom({ proAccess: false, keepsFreePlan: null })).toBeNull();
  });
});

describe('keeperRowIsLive: the switch that ends the kept free plan', () => {
  const now = Date.parse('2026-12-24T12:00:00Z');
  it('has no end until one is set', () => {
    expect(keeperRowIsLive({ ends_at: null }, now)).toBe(true);
    expect(keeperRowIsLive({ ends_at: '2027-01-31T00:00:00Z' }, now)).toBe(true);
    expect(keeperRowIsLive({ ends_at: '2026-12-01T00:00:00Z' }, now)).toBe(false);
    expect(keeperRowIsLive(null, now)).toBe(false);
  });
});

it('readTeacherPlanAccess treats anything unexpected as unknown', () => {
  expect(readTeacherPlanAccess('needs_card')).toBe('needs_card');
  expect(readTeacherPlanAccess('free')).toBeNull();
  expect(readTeacherPlanAccess(undefined)).toBeNull();
});
