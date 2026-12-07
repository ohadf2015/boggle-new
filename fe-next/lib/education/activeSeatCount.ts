/**
 * Reads the active-seat counts from the database functions in
 * 20261207140000_active_guest_seat_cap.sql. A missing function (migration not
 * applied yet) returns null so callers keep today's row count.
 *
 * The argument is `unknown` on purpose: supabase-js `rpc` is a generic builder,
 * and a hand-written RpcClient is not assignable from SupabaseClient.
 */

type RpcResult = { data: unknown; error: { message?: string } | null };

function rpcOf(
  client: unknown,
): ((fn: string, args: Record<string, unknown>) => PromiseLike<RpcResult>) | null {
  if (!client || typeof client !== 'object') return null;
  const rpc = (client as { rpc?: unknown }).rpc;
  if (typeof rpc !== 'function') return null;
  return rpc as (fn: string, args: Record<string, unknown>) => PromiseLike<RpcResult>;
}

export async function readActiveStudentCounts(
  client: unknown,
  classroomIds: readonly string[],
): Promise<Record<string, number> | null> {
  const rpc = rpcOf(client);
  if (!rpc || classroomIds.length === 0) return null;
  try {
    const { data, error } = await rpc('active_student_counts', {
      p_classroom_ids: [...classroomIds],
    });
    if (error || !Array.isArray(data) || data.length === 0) return null;
    const out: Record<string, number> = {};
    for (const row of data) {
      if (!row || typeof row !== 'object') continue;
      const id = (row as { classroom_id?: unknown }).classroom_id;
      const raw = (row as { active_count?: unknown }).active_count;
      const n = typeof raw === 'number' ? raw : typeof raw === 'string' && Number.isFinite(Number(raw)) ? Number(raw) : null;
      if (typeof id === 'string' && n !== null) out[id] = n;
    }
    return Object.keys(out).length > 0 || data.length === 0 ? out : null;
  } catch {
    return null;
  }
}

export async function readFreeCapSeatCount(
  client: unknown,
  classroomId: string,
): Promise<number | null> {
  const rpc = rpcOf(client);
  if (!rpc || !classroomId) return null;
  try {
    const { data, error } = await rpc('count_free_cap_seats', { p_classroom_id: classroomId });
    if (error) return null;
    if (typeof data === 'number') return data;
    if (typeof data === 'string' && Number.isFinite(Number(data))) return Number(data);
    return null;
  } catch {
    return null;
  }
}
