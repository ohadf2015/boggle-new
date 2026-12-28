import { describe, it, expect } from 'vitest';
import { isMetaNetworkIp } from '../metaNetwork';

describe('isMetaNetworkIp', () => {
  // Addresses that opened LexiClash invite links right after they were shared, Dec 24-28 2026.
  it.each([
    '31.13.115.11', '31.13.127.5', '66.220.149.19', '173.252.82.24', '173.252.127.34', '57.141.0.46',
    '::ffff:31.13.115.11', '2a03:2880:20ff:1::face:b00c',
  ])('GIVEN %s THEN it is Meta', (ip) => {
    expect(isMetaNetworkIp(ip)).toBe(true);
  });

  // Neighbours just outside the ranges, plus players and hosts seen in the same logs.
  it.each([
    '31.13.63.255', '31.13.128.0', '66.220.160.0', '173.252.128.0', '57.140.24.3', '57.150.0.1',
    '99.228.120.253', '91.197.7.192', '44.243.125.49', '127.0.0.1', '2a03:2881::1',
  ])('GIVEN %s THEN it is not Meta', (ip) => {
    expect(isMetaNetworkIp(ip)).toBe(false);
  });

  it.each(['unknown', '', undefined, null])('GIVEN no usable address (%s) THEN it lets the visitor through', (ip) => {
    expect(isMetaNetworkIp(ip)).toBe(false);
  });
});
