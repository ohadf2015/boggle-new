// @vitest-environment happy-dom
import { describe, it, expect, afterEach } from 'vitest';
import { getAdSenseAccountMeta, getAdSenseClient, isAdSenseConfigured } from '../adSensePolicy';

describe('adSensePolicy — config', () => {
  afterEach(() => {
    delete process.env.NEXT_PUBLIC_ADSENSE_ENABLED;
    delete process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  });

  it('does not default the client to the rejected publisher', () => {
    expect(getAdSenseClient()).toBe('');
  });

  it('allows overriding the client id via env', () => {
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT = 'ca-pub-9999999999999999';
    expect(getAdSenseClient()).toBe('ca-pub-9999999999999999');
  });

  it('is dark (not configured) unless explicitly enabled with a client id', () => {
    expect(isAdSenseConfigured()).toBe(false);
    process.env.NEXT_PUBLIC_ADSENSE_ENABLED = 'true';
    expect(isAdSenseConfigured()).toBe(false);
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT = 'ca-pub-9999999999999999';
    expect(isAdSenseConfigured()).toBe(true);
  });
});

describe('adSensePolicy — account verification meta', () => {
  afterEach(() => {
    delete process.env.NEXT_PUBLIC_ADSENSE_ENABLED;
    delete process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  });

  it('returns empty meta while env names no publisher', () => {
    expect(isAdSenseConfigured()).toBe(false);
    expect(getAdSenseAccountMeta()).toBe('');
  });

  // AdSense rejects a site, not the account — the re-review runs on the same pub.
  it('accepts the previously rejected publisher when env names it (never as a default)', () => {
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT = 'ca-pub-1896836706464880';
    expect(getAdSenseClient()).toBe('ca-pub-1896836706464880');
    expect(getAdSenseAccountMeta()).toBe('ca-pub-1896836706464880');
  });

  it('ignores a malformed publisher id', () => {
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT = 'pub-123';
    expect(getAdSenseAccountMeta()).toBe('');
  });

  it('reflects the env-overridden client id', () => {
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT = 'ca-pub-9999999999999999';
    expect(getAdSenseAccountMeta()).toBe('ca-pub-9999999999999999');
  });
});

describe('adSensePolicy — deployed env var name', () => {
  afterEach(() => {
    delete process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
    delete process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
  });

  // The deployment (Railway) sets NEXT_PUBLIC_ADSENSE_CLIENT_ID, not the
  // NEXT_PUBLIC_ADSENSE_CLIENT this module originally read. The drift was
  // invisible only because both happened to hold the DEFAULT publisher id — so
  // changing the publisher id in the deployment silently did nothing. Accept
  // both names so the deployed override is actually live. Same class as the
  // LEMONSQUEEZY_*_VARIANT_ID drift.
  it('accepts the deployed NEXT_PUBLIC_ADSENSE_CLIENT_ID name', () => {
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID = 'ca-pub-1111111111111111';
    expect(getAdSenseClient()).toBe('ca-pub-1111111111111111');
  });

  it('prefers NEXT_PUBLIC_ADSENSE_CLIENT when both are set', () => {
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT = 'ca-pub-2222222222222222';
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID = 'ca-pub-1111111111111111';
    expect(getAdSenseClient()).toBe('ca-pub-2222222222222222');
  });
});

