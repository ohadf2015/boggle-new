import { describe, it, expect } from 'vitest';
import { roundEventsEnabled, startsBehindGate, coachClockHeld } from '../roundGates';

describe('roundEventsEnabled', () => {
  it('keeps earthquake/fire-round out of a first-ever game', () => {
    // A brand-new player learning the board should not have it replaced mid-round.
    expect(roundEventsEnabled('solo-bots', true)).toBe(false);
  });
  it('runs events for returning players', () => {
    expect(roundEventsEnabled('solo-bots', false)).toBe(true);
    expect(roundEventsEnabled('challenge', false)).toBe(true);
  });
  it('never runs events in practice', () => {
    expect(roundEventsEnabled('practice', false)).toBe(false);
  });
  it('an Earthquake round always shakes, even as a first game', () => {
    expect(roundEventsEnabled('solo-bots', true, false, true)).toBe(true);
  });
});

describe('startsBehindGate', () => {
  it('timed rounds wait for the player', () => {
    expect(startsBehindGate('solo-bots')).toBe(true);
    expect(startsBehindGate('challenge')).toBe(true);
  });
  it('practice is untimed and starts straight away', () => {
    expect(startsBehindGate('practice')).toBe(false);
    expect(startsBehindGate('challenge', true)).toBe(false);
  });

  it('a search lander (shortCoach) starts with the clock running, no Start card', () => {
    expect(startsBehindGate('challenge', false, true)).toBe(false);
    expect(coachClockHeld(false, 0)).toBe(false);
  });

  it('a coached round has no earthquake and holds the clock until one real word', () => {
    expect(roundEventsEnabled('challenge', false, true)).toBe(false);
    expect(coachClockHeld(true, 0)).toBe(true);
    expect(coachClockHeld(true, 1)).toBe(false);
    expect(coachClockHeld(false, 0)).toBe(false);
  });
});
