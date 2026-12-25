import { describe, it, expect } from 'vitest';
import { WASM_STREAMING_COMPILE_FAILED, THIRD_PARTY_SCRIPT_NOISE, THIRD_PARTY_SCRIPT_URLS, EXPECTED_CLIENT_NOISE, isStaleAssetLinkRejection } from '../benignErrorPatterns';

/**
 * PixiJS lazily loads its basis-transcoder WASM. When the browser rejects
 * `WebAssembly.instantiateStreaming` (bad MIME type, non-200 asset response,
 * etc.) Pixi logs "wasm streaming compile failed: ..." and AUTOMATICALLY falls
 * back to `WebAssembly.instantiate(arrayBuffer)`, which succeeds — the page
 * renders fine. These console.errors are pure noise.
 *
 * Sentry historically only filtered the "Unexpected response MIME type" variant
 * (JAVASCRIPT-NEXTJS-14J/14K/14M). Production then surfaced a new variant,
 * "HTTP status code is not ok" (JAVASCRIPT-NEXTJS-14N), which leaked through.
 * The pattern must match ALL streaming-compile-failed variants — it is safe to
 * broaden because the paired "falling back to ArrayBuffer instantiation" and
 * "failed to asynchronously prepare wasm" lines are already filtered, so a
 * genuine wasm failure is already invisible regardless.
 */
describe('WASM_STREAMING_COMPILE_FAILED', () => {
  it('matches the MIME-type variant (14J/14K/14M)', () => {
    expect(
      WASM_STREAMING_COMPILE_FAILED.test(
        "wasm streaming compile failed: TypeError: Failed to execute 'compile' on 'WebAssembly': Incorrect response MIME type. Expected 'application/wasm'.",
      ),
    ).toBe(true);
  });

  it('matches the "HTTP status code is not ok" variant (14N)', () => {
    expect(
      WASM_STREAMING_COMPILE_FAILED.test(
        "wasm streaming compile failed: TypeError: Failed to execute 'compile' on 'WebAssembly': HTTP status code is not ok",
      ),
    ).toBe(true);
  });

  it('does NOT match unrelated errors', () => {
    expect(WASM_STREAMING_COMPILE_FAILED.test('TypeError: Cannot read properties of null')).toBe(
      false,
    );
  });
});

/**
 * Next.js internally injects `<link rel="prefetch"|"stylesheet">` elements for
 * route/chunk prefetching. When one fails to load, Next's internal promise
 * rejects with the raw DOM `error` Event instead of an Error — Sentry can't
 * parse a message from that, so it surfaces as `<unknown>`
 * (JAVASCRIPT-NEXTJS-1R3). The synchronous capture-phase `error` listener in
 * ChunkErrorRecovery already handles recovery for the same underlying asset
 * failure; this promise rejection is a redundant signal that's pure Sentry
 * noise and should be dropped in beforeSend.
 */
describe('isStaleAssetLinkRejection', () => {
  it('matches a raw Event rejection whose target is a <link> element', () => {
    const target = { tagName: 'LINK', href: 'https://example.com/_next/static/css/1.css' };
    const reason = { type: 'error', target } as unknown as Event;
    expect(isStaleAssetLinkRejection(reason)).toBe(true);
  });

  it('matches a raw Event rejection whose target is a <script> element', () => {
    const target = { tagName: 'SCRIPT', src: 'https://example.com/_next/static/chunks/1.js' };
    const reason = { type: 'error', target } as unknown as Event;
    expect(isStaleAssetLinkRejection(reason)).toBe(true);
  });

  it('does NOT match a raw Event whose target is an unrelated element', () => {
    const target = { tagName: 'DIV' };
    const reason = { type: 'error', target } as unknown as Event;
    expect(isStaleAssetLinkRejection(reason)).toBe(false);
  });

  it('does NOT match a real Error', () => {
    expect(isStaleAssetLinkRejection(new Error('boom'))).toBe(false);
  });

  it('does NOT match a plain string reason', () => {
    expect(isStaleAssetLinkRejection('some rejection reason')).toBe(false);
  });

  it('does NOT match null/undefined', () => {
    expect(isStaleAssetLinkRejection(null)).toBe(false);
    expect(isStaleAssetLinkRejection(undefined)).toBe(false);
  });
});

describe('THIRD_PARTY_SCRIPT_NOISE', () => {
  it.each([
    'TypeError: a.Vc is not a function',
    'TypeError: window.setDgResult is not a function',
    "TypeError: Argument 1 ('shader') to WebGL2RenderingContext.shaderSource must be an instance of WebGLShader",
    'Error invoking postMessage: Java object is gone',
    'SecurityError: The request was denied.',
    'malformed JSON response: <html lang="en" dir=ltr><meta charset=utf-8><title>Error 400 (Bad Request)!!1</title>',
  ])('matches %s', (msg) => {
    expect(THIRD_PARTY_SCRIPT_NOISE.some((re) => re.test(msg))).toBe(true);
  });

  it('does not swallow first-party errors', () => {
    expect(THIRD_PARTY_SCRIPT_NOISE.some((re) => re.test('TypeError: x.foo is not a function'))).toBe(false);
    expect(THIRD_PARTY_SCRIPT_NOISE.some((re) => re.test('SyntaxError: malformed JSON in /api/streak'))).toBe(false);
  });
});

describe('THIRD_PARTY_SCRIPT_URLS', () => {
  const denied = (url: string) => THIRD_PARTY_SCRIPT_URLS.some((re) => re.test(url));

  it('denies frames from the Google Identity Services client', () => {
    expect(denied('https://accounts.google.com/gsi/client')).toBe(true);
  });

  it('denies the same frames after RewriteFrames renamed them', () => {
    expect(denied('app:///gsi/client')).toBe(true);
  });

  it('keeps our own chunks', () => {
    expect(denied('app:///_next/static/chunks/23388.98f755de3d41c170.js')).toBe(false);
    expect(denied('https://www.lexiclash.live/_next/static/chunks/gsi-button.js')).toBe(false);
  });
});

describe('EXPECTED_CLIENT_NOISE', () => {
  const matches = (msg: string) => EXPECTED_CLIENT_NOISE.some((re) => re.test(msg));

  it.each([
    '[rrweb] dropped 479 node(s) with unresolved parent at emit',
    'Failed to find Server Action "7f3a". This request might be from an older or newer deployment.',
    '[SOCKET.IO] Socket error event: {"code":"SOCIAL_RESTRICTED"}',
    '[SOCKET.IO] Socket error event: {"code":"GAME_ALREADY_EXISTS"}',
    'CanvasRenderer: filter "t" is not supported in Canvas2D and will be skipped.',
  ])('matches %s', (msg) => {
    expect(matches(msg)).toBe(true);
  });

  it('drops shader compiler warnings but keeps shader errors', () => {
    const warning = 'THREE.WebGLProgram: Program Info Log: (210,66-102): warning X4122: sum of 0.996094 and -2.98545e-017 cannot be represented accurately in double precision';
    expect(matches(warning)).toBe(true);
    expect(matches(`${warning}\n(12,4): error X3000: syntax error`)).toBe(false);
    expect(matches('THREE.WebGLProgram: Shader Error 1282 - VALIDATE_STATUS false')).toBe(false);
  });

  it('does not match other socket errors', () => {
    expect(matches('[SOCKET.IO] Socket error event: {"code":"INTERNAL"}')).toBe(false);
  });
});
