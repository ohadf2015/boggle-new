/**
 * pg_cron calls the HTTP routes for re-engagement email and the daily push, so
 * registering them in-process as well sends every message twice.
 */
import { vi, describe, it, expect, beforeEach } from 'vitest';

const { upsertJobScheduler, removeJobScheduler, schedule } = vi.hoisted(() => ({
  upsertJobScheduler: vi.fn().mockResolvedValue(undefined),
  removeJobScheduler: vi.fn().mockResolvedValue(true),
  schedule: vi.fn((_pattern: string, _fn: () => void, _opts?: unknown) => ({ stop: vi.fn() })),
}));

vi.mock('node-cron', () => ({ default: { schedule }, schedule }));

vi.mock('bullmq', () => ({
  // Class mocks — `new Queue(...)` needs a real constructor (arrow fns can't construct).
  Queue: class {
    upsertJobScheduler = upsertJobScheduler;
    removeJobScheduler = removeJobScheduler;
    add = vi.fn();
    close = vi.fn();
  },
  Worker: class {
    on = vi.fn();
    close = vi.fn();
  },
}));

// Top-level dynamic imports inside registerAllCronJobs — stub to keep the test
// light (handler bodies are never invoked here, only registered).
vi.mock('../../services/wikipediaWordPopulator', () => ({ populateWikipediaWords: vi.fn() }));
vi.mock('../../modules/dictionaryEnrichment', () => ({ runDictionaryEnrichment: vi.fn() }));

import { initCronQueue, registerAllCronJobs } from '../cronQueue';
import { DAILY_WORD_FILL_CRON } from '../../modules/dailyWordFiller';
import { IDLE_GUEST_CLEANUP_CRON } from '../../modules/idleGuestCleanup';

beforeEach(() => {
  vi.clearAllMocks();
});

const PG_CRON_OWNED = ['reengagement-email', 'daily-challenge-reminder'];

describe('jobs pg_cron already triggers', () => {
  it('are not registered in BullMQ, and an old repeatable entry is removed', async () => {
    initCronQueue();
    await registerAllCronJobs();

    const registered = upsertJobScheduler.mock.calls.map((c) => c[0]);
    expect(registered).toContain('auto-promotion');
    for (const name of PG_CRON_OWNED) {
      expect(registered).not.toContain(name);
      expect(removeJobScheduler).toHaveBeenCalledWith(name);
    }
  });

  it('are not scheduled by node-cron: no in-process job runs hourly', async () => {
    const { startAllCronJobs } = await import('../../services/cronScheduler');
    startAllCronJobs();

    const patterns = schedule.mock.calls.map((c) => c[0]);
    expect(patterns).toContain('0 */4 * * *');
    expect(patterns).not.toContain('0 * * * *');
  });
});

describe('daily Word Hunt answers', () => {
  // The quality check once ran only under BullMQ while production used node-cron, so it never ran.
  it('are filled by the same job under both schedulers', async () => {
    initCronQueue();
    await registerAllCronJobs();
    const { startAllCronJobs } = await import('../../services/cronScheduler');
    startAllCronJobs();

    expect(upsertJobScheduler.mock.calls.filter((c) => c[0] === 'fill-daily-words')).toHaveLength(1);
    expect(schedule.mock.calls.map((c) => c[0])).toContain(DAILY_WORD_FILL_CRON);
  });

  it('are no longer picked by the old bank jobs', async () => {
    initCronQueue();
    await registerAllCronJobs();
    const registered = upsertJobScheduler.mock.calls.map((c) => c[0]);
    for (const name of ['daily-word-selector', 'validate-upcoming-daily-words', 'year-ahead-daily-words']) {
      expect(registered).not.toContain(name);
      expect(removeJobScheduler).toHaveBeenCalledWith(name);
    }
  });
});

describe('idle guest cleanup', () => {
  it('runs once a day under both schedulers', async () => {
    initCronQueue();
    await registerAllCronJobs();
    const { startAllCronJobs } = await import('../../services/cronScheduler');
    startAllCronJobs();

    expect(upsertJobScheduler.mock.calls.filter((c) => c[0] === 'idle-guest-cleanup')).toHaveLength(1);
    expect(schedule.mock.calls.filter((c) => c[0] === IDLE_GUEST_CLEANUP_CRON)).toHaveLength(1);
  });
});
