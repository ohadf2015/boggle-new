import { expect, it } from 'vitest';
import { mayNotify } from '../contact';
import { has, pingFakeDb, type Handler } from './pingFakeDb';

const rows = (data: unknown): Handler => () => ({ data, error: null });
const profiles = rows([{ id: 'kid', display_name: 'Kid' }, { id: 'other', display_name: 'Other' }]);
const ask = (handlers: Record<string, Handler>) => mayNotify(pingFakeDb({ profiles, ...handlers }).client, 'other', 'kid');
const seats = (...list: [string, string][]) => rows(list.map(([student_id, classroom_id]) => ({ student_id, classroom_id })));
const friends = (status: string): Handler => (ops) => ({ data: has(ops, 'eq', 'status', status) ? [{ user_id: 'other' }] : [], error: null });

it.each([
  ['two ordinary players', {}, true],
  ['a class student and a stranger', { classroom_memberships: seats(['kid', 'c1']) }, false],
  ['students of two classes', { classroom_memberships: seats(['kid', 'c1'], ['other', 'c2']) }, false],
  ['students of one class', { classroom_memberships: seats(['kid', 'c1'], ['other', 'c1']) }, true],
  ['a class student and a friend', { classroom_memberships: seats(['kid', 'c1']), friends: friends('accepted') }, true],
  ['a blocked pair', { friends: friends('blocked') }, false],
  ['a lookup that failed', { parental_consents: () => ({ data: null, error: { message: 'down' } }) }, false],
] as [string, Record<string, Handler>, boolean][])('%s', async (_name, handlers, expected) => {
  expect(await ask(handlers)).toBe(expected);
});
