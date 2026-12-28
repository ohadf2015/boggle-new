import { BlockList, isIP } from 'node:net';
import { normalizeClientIp } from '../../lib/clientIp';

/**
 * Meta's own network (AS32934). When a link is shared on Facebook, Messenger or
 * Instagram, checkers on it open the link in a real browser within seconds, with
 * an ordinary phone or desktop user agent, so only the address tells them apart.
 * People reach us from their own network, the Facebook and Instagram in-app
 * browsers included. A range missing here only means a checker gets through.
 */
const META_RANGES: ReadonlyArray<readonly [network: string, prefix: number]> = [
  ['31.13.64.0', 18],
  ['57.141.0.0', 16],
  ['57.144.0.0', 14],
  ['66.220.144.0', 20],
  ['69.63.176.0', 20],
  ['69.171.224.0', 19],
  ['74.119.76.0', 22],
  ['129.134.0.0', 17],
  ['157.240.0.0', 17],
  ['157.240.192.0', 18],
  ['163.70.128.0', 17],
  ['173.252.64.0', 18],
  ['204.15.20.0', 22],
  ['2620:0:1c00::', 40],
  ['2a03:2880::', 32],
];

const metaNetwork = new BlockList();
for (const [network, prefix] of META_RANGES) {
  metaNetwork.addSubnet(network, prefix, isIP(network) === 6 ? 'ipv6' : 'ipv4');
}

export function isMetaNetworkIp(ip: string | null | undefined): boolean {
  const address = normalizeClientIp(ip ?? '');
  const family = isIP(address);
  if (!family) return false;
  return metaNetwork.check(address, family === 6 ? 'ipv6' : 'ipv4');
}
