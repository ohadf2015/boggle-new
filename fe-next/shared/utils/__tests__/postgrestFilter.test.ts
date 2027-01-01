import { expect, it } from 'vitest';
import { orContains } from '../postgrestFilter';

it.each([
  ['alice', '"%alice%"'],
  ['a,b.eq.(c)', '"%a,b.eq.(c)%"'],
  ['50%_', '"%50\\\\%\\\\_%"'],
  ['a"b', '"%a\\"b%"'],
])('quotes %s', (term, expected) => {
  expect(orContains(term)).toBe(expected);
});
