/**
 * Filters $exception events that arrive with no usable payload (cross-origin
 * "Script error.", rejected non-Error values, etc). Keeps event quota clean
 * and prevents noise in PostHog error tracking.
 */

import { filterEmptyException } from '../posthogExceptionFilter';

describe('filterEmptyException', () => {
  it('returns non-exception events unchanged', () => {
    const event = { event: '$pageview', properties: { $current_url: '/x' } };
    expect(filterEmptyException(event as never)).toBe(event);
  });

  it('drops $exception events with empty exception_list', () => {
    const event = {
      event: '$exception',
      properties: { $exception_list: [] },
    };
    expect(filterEmptyException(event as never)).toBeNull();
  });

  it('drops $exception events missing exception_list', () => {
    const event = {
      event: '$exception',
      properties: {},
    };
    expect(filterEmptyException(event as never)).toBeNull();
  });

  it('drops $exception when first entry has null type and null value', () => {
    const event = {
      event: '$exception',
      properties: {
        $exception_list: [{ type: null, value: null }],
      },
    };
    expect(filterEmptyException(event as never)).toBeNull();
  });

  it('drops generic cross-origin "Script error." with no stack', () => {
    const event = {
      event: '$exception',
      properties: {
        $exception_list: [{ type: 'Error', value: 'Script error.', stacktrace: null }],
      },
    };
    expect(filterEmptyException(event as never)).toBeNull();
  });

  it('keeps $exception with real type + message', () => {
    const event = {
      event: '$exception',
      properties: {
        $exception_list: [{ type: 'TypeError', value: 'x is undefined' }],
      },
    };
    expect(filterEmptyException(event as never)).toBe(event);
  });

  it('returns null for null event', () => {
    expect(filterEmptyException(null)).toBeNull();
  });

  // Regression: PostHog recorded 113× "Unable to convert color -1" from
  // custom-pixi-particles internals on /he/blast over 30d. Sentry already
  // suppresses this via ignoreErrors; parity in PostHog keeps noise out.
  it('drops Pixi "Unable to convert color" exceptions', () => {
    const event = {
      event: '$exception',
      properties: {
        $exception_list: [
          { type: 'Error', value: 'Unable to convert color -1' },
        ],
      },
    };
    expect(filterEmptyException(event as never)).toBeNull();
  });

  it('drops variant "Unable to convert color" messages regardless of suffix', () => {
    const event = {
      event: '$exception',
      properties: {
        $exception_list: [
          { type: 'Error', value: 'Unable to convert color NaN' },
        ],
      },
    };
    expect(filterEmptyException(event as never)).toBeNull();
  });

  // Regression: 48× benign Supabase `navigator.locks` AbortError on /he/daily.
  // Lock steal on tab visibility change is expected; not a real error.
  it('drops Supabase navigator.locks AbortError noise', () => {
    const event = {
      event: '$exception',
      properties: {
        $exception_list: [
          {
            type: 'AbortError',
            value: 'The operation was aborted.',
            stacktrace: { frames: [{ filename: 'supabase/auth-js/GoTrueClient' }] },
          },
        ],
      },
    };
    expect(filterEmptyException(event as never)).toBeNull();
  });

  // Regression: 13+ events 30d showed `type='DOMException'` (not 'AbortError')
  // with value containing `Lock broken by another request with the 'steal' option`.
  // Old filter checked type === 'AbortError' only and missed these.
  it('drops Supabase lock-stolen DOMException by message pattern', () => {
    const event = {
      event: '$exception',
      properties: {
        $exception_list: [
          {
            type: 'DOMException',
            value: "AbortError: Lock broken by another request with the 'steal' option.",
            stacktrace: { frames: [{ filename: 'app/layout.tsx' }] },
          },
        ],
      },
    };
    expect(filterEmptyException(event as never)).toBeNull();
  });

  // Regression: 16+ events 30d showed `type='Error'` with value
  // `Lock "lock:sb-hdtmpkicuxvtmvrmtybx-auth-token" was released because another request stole it`.
  it('drops Supabase auth-token lock-released Error by message pattern', () => {
    const event = {
      event: '$exception',
      properties: {
        $exception_list: [
          {
            type: 'Error',
            value: 'Lock "lock:sb-hdtmpkicuxvtmvrmtybx-auth-token" was released because another request stole it',
            stacktrace: { frames: [{ filename: 'app/layout.tsx' }] },
          },
        ],
      },
    };
    expect(filterEmptyException(event as never)).toBeNull();
  });

  // Regression: 1 event 90d showed a JSON-LD `@context` TypeError from an
  // injected browser extension. The app only writes @context into script tags
  // and never calls .toLowerCase() on it. Sentry already suppresses this.
  it('drops JSON-LD @context TypeError from browser extensions', () => {
    const event = {
      event: '$exception',
      properties: {
        $exception_list: [
          {
            type: 'TypeError',
            value: 'undefined is not an object (evaluating \'r["@context"].toLowerCase\')',
          },
        ],
      },
    };
    expect(filterEmptyException(event as never)).toBeNull();
  });

  // Regression: 72 events / 6 users 14d, trending +600%, 100% Chrome (PostHog
  // issue 01a1cbe1). "Object Not Found Matching Id:N, MethodName:update,
  // ParamCount:N" is a known Chromium browser-extension artifact (extension
  // content scripts calling a stale postMessage target after the page they
  // injected into navigates/unmounts) — fires across unrelated pages
  // (/en/teacher/upgrade, /audit, /), never from our own promise chains.
  it('drops "Object Not Found Matching Id" browser-extension noise', () => {
    const event = {
      event: '$exception',
      properties: {
        $exception_list: [
          {
            type: 'UnhandledRejection',
            value: 'Non-Error promise rejection captured with value: Object Not Found Matching Id:1, MethodName:update, ParamCount:4',
          },
        ],
      },
    };
    expect(filterEmptyException(event as never)).toBeNull();
  });

  it('keeps unrelated AbortError (not from Supabase lock)', () => {
    const event = {
      event: '$exception',
      properties: {
        $exception_list: [
          {
            type: 'AbortError',
            value: 'fetch aborted',
            stacktrace: { frames: [{ filename: 'api/route.ts' }] },
          },
        ],
      },
    };
    expect(filterEmptyException(event as never)).toBe(event);
  });
  it('drops the browser refusing to open an audio device', () => {
    const event = {
      event: '$exception',
      properties: {
        $exception_list: [{ type: 'DOMException', value: 'InvalidStateError: Failed to start the audio device' }],
      },
    };
    expect(filterEmptyException(event as never)).toBeNull();
  });

  it('keeps other InvalidStateError failures', () => {
    const event = {
      event: '$exception',
      properties: {
        $exception_list: [{ type: 'DOMException', value: "InvalidStateError: Failed to execute 'transaction' on 'IDBDatabase'" }],
      },
    };
    expect(filterEmptyException(event as never)).toBe(event);
  });
});

describe('filterEmptyException: scripts we do not ship', () => {
  const exception = (type: string, value: string, filenames: string[]) => ({
    event: '$exception',
    properties: {
      $exception_list: [{ type, value, stacktrace: { frames: filenames.map((filename) => ({ filename })) } }],
    },
  });
  const ourChunk = 'https://www.lexiclash.live/_next/static/chunks/80564.88ebc2d484b17990.js';
  const gsi = 'https://accounts.google.com/gsi/client?hl=en';

  it('drops an error thrown inside Google sign-in', () => {
    expect(filterEmptyException(exception('Error', 'pa', [ourChunk, gsi, gsi]) as never)).toBeNull();
  });

  it('keeps our own error even when Google sign-in called into our code', () => {
    const event = exception('TypeError', 'x is undefined', [gsi, ourChunk]);
    expect(filterEmptyException(event as never)).toBe(event);
  });

  it.each([
    ['ReferenceError', "Can't find variable: __firefox__"],
    ['TypeError', "undefined is not an object (evaluating 'window.__firefox__.reader')"],
    ['TypeError', "undefined is not an object (evaluating 'window.ethereum.selectedAddress = undefined')"],
    ['Error', 'Na'],
  ])('drops %s "%s" thrown by a script the browser injected into the page', (type, value) => {
    expect(filterEmptyException(exception(type, value, ['https://www.lexiclash.live/en/student']) as never)).toBeNull();
  });

  it('keeps the same messages when our bundle threw them', () => {
    const event = exception('Error', 'Na', [ourChunk]);
    expect(filterEmptyException(event as never)).toBe(event);
  });
});
