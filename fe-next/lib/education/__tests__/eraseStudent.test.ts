import { beforeEach, describe, expect, it, vi } from 'vitest';
import { eraseClassStudents, eraseStudent } from '../eraseStudent';

const deleteUser = vi.fn();
const rpc = vi.fn();
let members: { student_id: string }[] = [];
const admin = {
  rpc,
  auth: { admin: { deleteUser } },
  from: () => ({ select: () => ({ eq: () => ({ neq: async () => ({ data: members, error: null }) }) }) }),
} as never;

describe('eraseStudent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    deleteUser.mockResolvedValue({ error: null });
  });

  it('deletes the account of a guest nobody else holds', async () => {
    rpc.mockResolvedValue({ data: 'account', error: null });
    expect(await eraseStudent(admin, 'c', 't', 's')).toEqual({ ok: true, scope: 'account' });
    expect(rpc).toHaveBeenCalledWith('erase_class_student', { p_classroom_id: 'c', p_teacher_id: 't', p_student_id: 's' });
    expect(deleteUser).toHaveBeenCalledWith('s');
  });

  it.each([
    ['class', null],
    ['not_found', null],
    [null, null],
    [null, { message: 'boom' }],
  ])('never deletes an account on %s / %o', async (data, error) => {
    rpc.mockResolvedValue({ data, error });
    await eraseStudent(admin, 'c', 't', 's');
    expect(deleteUser).not.toHaveBeenCalled();
  });

  it('reports a failed account delete instead of claiming success', async () => {
    rpc.mockResolvedValue({ data: 'account', error: null });
    deleteUser.mockResolvedValue({ error: { message: 'still referenced', status: 400 } });
    expect(await eraseStudent(admin, 'c', 't', 's')).toEqual({ ok: false, error: 'still referenced' });
  });

  it('fails the whole class when one student is left', async () => {
    members = [{ student_id: 'a' }, { student_id: 'b' }];
    rpc.mockImplementation(async (_: string, p: { p_student_id: string }) => (p.p_student_id === 'b' ? { data: null, error: { message: 'boom' } } : { data: 'class', error: null }));
    expect(await eraseClassStudents(admin, 'c', 't')).toEqual({ ok: false, error: 'boom' });
  });
});
