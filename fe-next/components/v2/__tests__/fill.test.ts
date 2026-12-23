import { expect, it } from 'vitest';
import { fill } from '../strings';

it('has a form for one and a form for the rest', () => {
  expect([0, 1, 2].map((n) => fill('{n} tile|{n} tiles', { n }))).toEqual(['0 tiles', '1 tile', '2 tiles']);
  expect(fill('{n} behind {name}', { n: 1, name: 'Zoe' })).toBe('1 behind Zoe');
});
