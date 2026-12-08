import type { getSupabaseAdmin } from '@/lib/email';

export type Db = NonNullable<ReturnType<typeof getSupabaseAdmin>>;
