/**
 * Reads the active-seat counts from the database functions in
 * 20261207140000_active_guest_seat_cap.sql. A missing function (migration not
 * applied yet) returns null so callers keep today's row count.
 */

type RpcClient = {
  rpc?: (
    fn: string,
    args: Record<string, unknown>,
  ) => Promise<{ data: unknown; error: { message?: string } | null }>;
};

export async function readActiveStudentCounts(
  client: RpcClient | null | undefined,
  classroomIds: readonly string[],
): Promise<Record<string, number> | null> {
  if (!client || typeof client.rpc !== 'function' || classroomIds.length === 0) return null;
  try {
    const { data, error } = await client.rpc('active_student_counts', {
      p_classroom_ids: [...classroomIds],
    });
    if (error || !Array.isArray(data) || data.length === 0) return null;
    const out: Record<string, number> = {};
    for (const row of data) {
      if (!row || typeof row !== 'object') continue;
      const id = (row as { classroom_id?: unknown }).classroom_id;
      const n = (row as { active_count?: unknown }).active_count;
      if (typeof id === 'string' && typeof n === 'number') out[id] = n;
    }
    return Object.keys(out).length > 0 || data.length === 0 ? out : null;
  } catch {
    return null;
  }
}

export async function readFreeCapSeatCount(
  client: RpcClient | null | undefined,
  classroomId: string,
): Promise<number | null> {
  if (!client || typeof client.rpc !== 'function' || !classroomId) return null;
  try {
    const { data, error } = await client.rpc('count_free_cap_seats', { p_classroom_id: classroomId });
    if (error || typeof data !== 'number') return null;
    return data;
  } catch {
    return null;
  }
}
