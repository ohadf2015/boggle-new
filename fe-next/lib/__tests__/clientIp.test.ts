import { describe, it, expect } from 'vitest';
import {
  clientIpFromExpress,
  clientIpFromHeaders,
  lastForwardedHop,
  normalizeClientIp,
  readHeader,
} from '../clientIp';

describe('lastForwardedHop', () => {
  it('returns the last hop, not the client-supplied first one', () => {
    expect(lastForwardedHop('9.9.9.9, 1.1.1.1')).toBe('1.1.1.1');
    expect(lastForwardedHop('spoofed, 10.0.0.1, 203.0.113.8')).toBe('203.0.113.8');
  });

  it('handles a single value and trims whitespace', () => {
    expect(lastForwardedHop('  203.0.113.8  ')).toBe('203.0.113.8');
  });

  it('returns null for empty input', () => {
    expect(lastForwardedHop(null)).toBeNull();
    expect(lastForwardedHop('')).toBeNull();
    expect(lastForwardedHop('  ,  , ')).toBeNull();
  });
});

describe('normalizeClientIp', () => {
  it('unwraps IPv6-mapped IPv4 and localhost', () => {
    expect(normalizeClientIp('::ffff:203.0.113.8')).toBe('203.0.113.8');
    expect(normalizeClientIp('::1')).toBe('127.0.0.1');
  });
});

describe('clientIpFromHeaders', () => {
  it('a caller changing the headers they can write stays one address', () => {
    const seen = new Set(Array.from({ length: 1000 }, (_, i) => clientIpFromHeaders(new Headers({
      'x-vercel-forwarded-for': `9.9.${i >> 8}.${i & 255}`,
      'cf-connecting-ip': `9.9.${i >> 8}.${i & 255}`,
      'x-forwarded-for': `9.9.${i >> 8}.${i & 255}`,
      'x-real-ip': '203.0.113.8',
    }))));
    expect([...seen]).toEqual(['203.0.113.8']);
  });

  it('uses x-real-ip before X-Forwarded-For', () => {
    const headers = new Headers({
      'x-forwarded-for': '9.9.9.9, 198.51.100.1',
      'x-real-ip': '203.0.113.8',
    });
    expect(clientIpFromHeaders(headers)).toBe('203.0.113.8');
  });

  it('falls back to the last X-Forwarded-For hop, never the first', () => {
    const headers = new Headers({
      'x-forwarded-for': '9.9.9.9, 10.0.0.1, 203.0.113.8',
    });
    expect(clientIpFromHeaders(headers)).toBe('203.0.113.8');
  });

  it('does not trust a client-supplied cf-connecting-ip over platform headers', () => {
    const headers = new Headers({
      'cf-connecting-ip': '9.9.9.9',
      'x-real-ip': '203.0.113.8',
    });
    expect(clientIpFromHeaders(headers)).toBe('203.0.113.8');
  });

  it('joins multi-value Node headers and takes the last hop', () => {
    const headers = {
      'x-forwarded-for': ['9.9.9.9', '203.0.113.8'],
    };
    expect(clientIpFromHeaders(headers)).toBe('203.0.113.8');
  });

  it('uses the TCP fallback only when no forwarding header is present', () => {
    expect(clientIpFromHeaders(new Headers(), '::ffff:127.0.0.1')).toBe('127.0.0.1');
    expect(clientIpFromHeaders(new Headers({ 'x-real-ip': '203.0.113.8' }), '10.0.0.1')).toBe(
      '203.0.113.8',
    );
    expect(clientIpFromHeaders(new Headers())).toBe('unknown');
  });
});

describe('clientIpFromExpress', () => {
  it('prefers platform headers over req.ip', () => {
    const ip = clientIpFromExpress({
      headers: { 'x-forwarded-for': '9.9.9.9, 203.0.113.8' },
      ip: '10.0.0.1',
      socket: { remoteAddress: '10.0.0.1' },
    });
    expect(ip).toBe('203.0.113.8');
  });

  it('falls back to req.ip, then the socket peer', () => {
    expect(
      clientIpFromExpress({ headers: {}, ip: '::ffff:203.0.113.8' }),
    ).toBe('203.0.113.8');
    expect(
      clientIpFromExpress({ headers: {}, socket: { remoteAddress: '203.0.113.8' } }),
    ).toBe('203.0.113.8');
  });
});

describe('readHeader', () => {
  it('reads from a Fetch Headers object and from a Node header bag', () => {
    expect(readHeader(new Headers({ 'x-real-ip': '1.2.3.4' }), 'x-real-ip')).toBe('1.2.3.4');
    expect(readHeader({ 'x-real-ip': '1.2.3.4' }, 'x-real-ip')).toBe('1.2.3.4');
  });
});
