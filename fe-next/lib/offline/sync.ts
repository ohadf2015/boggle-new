import type { OfflineStore } from './storage';
import { peekQueue, type QueueRow } from './scoreQueue';

export interface SyncSummary {
  accepted: number;
  rejected: number;
  rejectedWordCount: number;
  skipped: number;
}

interface ApiResult {
  id: string;
  accepted: boolean;
  finalScore: number;
  rejectedWords: string[];
  reason?: string;
}

interface ApiResponse {
  results: ApiResult[];
}

const SYNC_ENDPOINT = '/api/scores/sync';
const MAX_ROWS = 1000;
const ROWS_PER_REQUEST = 25;

function buildBatch(rows: QueueRow[]) {
  return rows.map((row) => ({
    id: row.id,
    mode: row.mode,
    payload: row.payload,
    clientCompletedAt: row.created_at,
  }));
}

export async function syncQueueViaApi(store: OfflineStore): Promise<SyncSummary> {
  const summary: SyncSummary = { accepted: 0, rejected: 0, rejectedWordCount: 0, skipped: 0 };
  const queue = await peekQueue(store, MAX_ROWS);
  for (let i = 0; i < queue.length; i += ROWS_PER_REQUEST) {
    if (!(await syncRows(store, queue.slice(i, i + ROWS_PER_REQUEST), summary))) break;
  }
  return summary;
}

/** False when the server can't take more now; the rest waits for the next sync. */
async function syncRows(store: OfflineStore, rows: QueueRow[], summary: SyncSummary): Promise<boolean> {
  let response: Response;
  try {
    response = await fetch(SYNC_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ submissions: buildBatch(rows) }),
    });
  } catch {
    return false;
  }

  // 400 is about these rows, not about the server.
  if (!response.ok) return response.status === 400;

  let data: ApiResponse;
  try {
    data = (await response.json()) as ApiResponse;
  } catch {
    return false;
  }

  const resultsById = new Map<string, ApiResult>();
  for (const r of data.results ?? []) resultsById.set(r.id, r);

  for (const row of rows) {
    const result = resultsById.get(row.id);
    if (!result) {
      summary.skipped++;
      continue;
    }
    summary.rejectedWordCount += result.rejectedWords?.length ?? 0;
    if (result.accepted) {
      await store.sql.run('DELETE FROM score_queue WHERE id = ?', [row.id]);
      summary.accepted++;
    } else if (result.reason === 'puzzle_expired') {
      await store.sql.run('DELETE FROM score_queue WHERE id = ?', [row.id]);
      summary.rejected++;
    } else {
      await store.sql.run(
        'UPDATE score_queue SET attempts = attempts + 1, last_error = ? WHERE id = ?',
        [result.reason ?? 'rejected', row.id],
      );
      summary.rejected++;
    }
  }

  return true;
}
